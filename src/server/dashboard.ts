import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import { getAdminSupabaseClient } from './supabase'
import {
  getDashboardPassword,
  getDashboardSecurityAnswer,
  getDashboardSecurityQuestion,
  getDashboardSessionSecret,
  isDashboardConfigured,
} from './env'

export interface ContactMessageRow {
  id: string
  name: string
  email: string
  message: string
  created_at: string
}

export interface DashboardData {
  contactMessages: Array<ContactMessageRow>
  topPages: Array<{ path: string; views: number }>
  totalViews: number
}

export type DashboardResult =
  | { ok: true; data: DashboardData }
  | { ok: false; reason: 'not-configured' | 'unauthorized' }

const DASHBOARD_COOKIE_NAME = 'dashboard'
const DASHBOARD_SESSION_MAX_AGE = 60 * 60 * 24 * 30

interface DashboardSessionPayload {
  authenticated: boolean
  exp: number
}

function signSessionPayload(payloadB64: string, secret: string): string {
  return createHmac('sha256', hash(secret)).update(payloadB64).digest('base64url')
}

function writeDashboardSessionCookie(): void {
  const secret = getDashboardSessionSecret()
  if (!secret) return
  const payload: DashboardSessionPayload = {
    authenticated: true,
    exp: Date.now() + DASHBOARD_SESSION_MAX_AGE * 1000,
  }
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sigB64 = signSessionPayload(payloadB64, secret)
  setCookie(DASHBOARD_COOKIE_NAME, `${payloadB64}.${sigB64}`, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: DASHBOARD_SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === 'production',
  })
}

function isDashboardSessionAuthenticated(): boolean {
  const secret = getDashboardSessionSecret()
  const raw = getCookie(DASHBOARD_COOKIE_NAME)
  if (!secret || !raw) return false
  const parts = raw.split('.')
  if (parts.length !== 2) return false
  const [payloadB64, sigB64] = parts
  if (!payloadB64 || !sigB64) return false

  const expectedSig = signSessionPayload(payloadB64, secret)
  if (!secureEqual(sigB64, expectedSig)) return false

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as Partial<DashboardSessionPayload>
    return (
      parsed.authenticated === true &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    )
  } catch {
    return false
  }
}

function hash(value: string): Buffer {
  return createHash('sha256').update(value).digest()
}

/** Constant-time compare, hashed first so differing lengths don't leak via timing. */
function secureEqual(candidate: string, expected: string): boolean {
  return timingSafeEqual(hash(candidate), hash(expected))
}

function normalize(value: string): string {
  return value.trim().toLowerCase()
}

/** Question text only - safe to send to an unauthenticated client. Answers never leave the server. */
export const getDashboardSecurityQuestions = createServerFn({ method: 'GET' }).handler(
  (): { question1: string; question2: string } | null => {
    const question1 = getDashboardSecurityQuestion(1)
    const question2 = getDashboardSecurityQuestion(2)
    if (!question1 || !question2) return null
    return { question1, question2 }
  },
)

export const dashboardSignIn = createServerFn({ method: 'POST' })
  .validator((input: { password: string; answer1: string; answer2: string }) => input)
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const expectedPassword = getDashboardPassword()
    const expectedAnswer1 = getDashboardSecurityAnswer(1)
    const expectedAnswer2 = getDashboardSecurityAnswer(2)
    if (
      !expectedPassword ||
      !expectedAnswer1 ||
      !expectedAnswer2 ||
      !getDashboardSessionSecret()
    ) {
      return { ok: false }
    }

    const passwordOk = secureEqual(data.password, expectedPassword)
    const answer1Ok = secureEqual(normalize(data.answer1), normalize(expectedAnswer1))
    const answer2Ok = secureEqual(normalize(data.answer2), normalize(expectedAnswer2))
    if (!passwordOk || !answer1Ok || !answer2Ok) return { ok: false }

    writeDashboardSessionCookie()
    return { ok: true }
  })

export const dashboardSignOut = createServerFn({ method: 'POST' }).handler(() => {
  deleteCookie(DASHBOARD_COOKIE_NAME, { path: '/' })
})

/**
 * Reads the signed session cookie set by dashboardSignIn - no token needs to
 * be sent from the client, the browser just carries the cookie automatically.
 */
export const getDashboardData = createServerFn({ method: 'POST' }).handler(
  async (): Promise<DashboardResult> => {
    if (!isDashboardConfigured()) return { ok: false, reason: 'not-configured' }

    if (!isDashboardSessionAuthenticated()) return { ok: false, reason: 'unauthorized' }

    const admin = getAdminSupabaseClient()!
    const [{ data: messages }, { data: events }] = await Promise.all([
      admin
        .from('contact_messages')
        .select('id, name, email, message, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
      admin
        .from('page_events')
        .select('path')
        .order('created_at', { ascending: false })
        .limit(2000),
    ])

    const counts = new Map<string, number>()
    for (const event of events ?? []) {
      counts.set(event.path, (counts.get(event.path) ?? 0) + 1)
    }
    const topPages = [...counts.entries()]
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 20)

    return {
      ok: true,
      data: {
        contactMessages: messages ?? [],
        topPages,
        totalViews: events?.length ?? 0,
      },
    }
  },
)
