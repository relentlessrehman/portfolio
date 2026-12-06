import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_PATH = path.resolve(
  __dirname,
  '../src/content/data/github-activity.json',
)

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function formatShortDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return `${MONTHS[month - 1]} ${day}, ${year}`
}

function parseAttr(attrs, name) {
  const match = attrs.match(new RegExp(`${name}="([^"]+)"`))
  return match ? match[1] : null
}

function parseTooltipCount(text) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (/^No contributions/i.test(clean)) return 0
  const match = clean.match(/^([\d,]+)\s+contribution/i)
  return match ? Number(match[1].replace(/,/g, '')) : 0
}

function formatDaysGrid(days) {
  const rows = []
  for (let i = 0; i < days.length; i += 14) {
    rows.push('    ' + days.slice(i, i + 14).join(', '))
  }
  return rows.join(',\n')
}

async function fetchContributions(username) {
  const res = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions`,
    {
      headers: {
        'User-Agent': 'portfolio-github-sync',
        Accept: 'text/html',
      },
    },
  )
  if (!res.ok) {
    throw new Error(
      `Failed to fetch GitHub contributions (${res.status} ${res.statusText})`,
    )
  }
  const html = await res.text()

  const tooltipCounts = new Map()
  for (const match of html.matchAll(
    /<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/g,
  )) {
    const forId = parseAttr(match[1], 'for')
    if (forId) {
      tooltipCounts.set(forId, parseTooltipCount(match[2]))
    }
  }

  const entries = []
  for (const match of html.matchAll(/<td\b([^>]*)>/g)) {
    const attrs = match[1]
    const date = parseAttr(attrs, 'data-date')
    const id = parseAttr(attrs, 'id')
    if (!date || !id) continue
    const count = tooltipCounts.get(id) ?? 0
    entries.push({ date, count })
  }

  if (entries.length < 300) {
    throw new Error(
      `Unexpected contributions HTML: parsed only ${entries.length} days`,
    )
  }

  entries.sort((a, b) => a.date.localeCompare(b.date))

  const h2Match = html.match(
    /<h2[^>]*>[\s\S]*?([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year[\s\S]*?<\/h2>/i,
  )
  const sum = entries.reduce((acc, e) => acc + e.count, 0)
  const totalContributions = h2Match
    ? Number(h2Match[1].replace(/,/g, ''))
    : sum

  let longestStreakDays = 0
  let currentStreak = 0
  let peakDayCount = 0
  let peakIsoDate = entries[0].date

  for (const entry of entries) {
    if (entry.count > 0) {
      currentStreak += 1
      if (currentStreak > longestStreakDays) longestStreakDays = currentStreak
    } else {
      currentStreak = 0
    }
    if (entry.count > peakDayCount) {
      peakDayCount = entry.count
      peakIsoDate = entry.date
    }
  }

  return {
    startDate: entries[0].date,
    endDate: entries[entries.length - 1].date,
    totalContributions,
    longestStreakDays,
    peakDayCount,
    peakDayDate: formatShortDate(peakIsoDate),
    days: entries.map((e) => e.count),
  }
}

async function fetchPublicRepos(username, fallback) {
  const headers = {
    'User-Agent': 'portfolio-github-sync',
    Accept: 'application/vnd.github+json',
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      { headers },
    )
    if (!res.ok) return fallback
    const data = await res.json()
    return typeof data.public_repos === 'number' ? data.public_repos : fallback
  } catch {
    return fallback
  }
}

async function main() {
  const existing = JSON.parse(await readFile(DATA_PATH, 'utf8'))
  const username = existing.username || 'rehmanoncloud9'

  const [contrib, publicRepos] = await Promise.all([
    fetchContributions(username),
    fetchPublicRepos(username, existing.publicRepos),
  ])

  const nextJson = `{
  "username": ${JSON.stringify(username)},
  "startDate": ${JSON.stringify(contrib.startDate)},
  "endDate": ${JSON.stringify(contrib.endDate)},
  "totalContributions": ${contrib.totalContributions},
  "publicRepos": ${publicRepos},
  "longestStreakDays": ${contrib.longestStreakDays},
  "peakDayCount": ${contrib.peakDayCount},
  "peakDayDate": ${JSON.stringify(contrib.peakDayDate)},
  "days": [
${formatDaysGrid(contrib.days)}
  ]
}
`

  const prevJson = await readFile(DATA_PATH, 'utf8')
  if (prevJson === nextJson) {
    console.log(
      `GitHub activity already up to date (${contrib.totalContributions} contributions through ${contrib.endDate}).`,
    )
    return
  }

  await writeFile(DATA_PATH, nextJson, 'utf8')
  console.log(
    `Updated ${DATA_PATH}: ${contrib.totalContributions} contributions (${contrib.startDate} to ${contrib.endDate}), ${publicRepos} public repos, ${contrib.longestStreakDays}d streak, peak ${contrib.peakDayCount} on ${contrib.peakDayDate}.`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
