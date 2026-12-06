/**
 * IndexNow submission helper (Bing, Yandex, Seznam, Naver).
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs --dry-run /projects/stayza /writing/building-stayza
 *   INDEXNOW_KEY=... node scripts/submit-indexnow.mjs /projects/stayza
 *
 * Requirements:
 *   1. Set INDEXNOW_KEY (8-128 hex/alphanumeric characters).
 *   2. Place the matching verification file at public/<INDEXNOW_KEY>.txt containing only the key.
 *   3. Pass only genuinely added, updated, or removed URL paths (never bulk-spam unchanged URLs).
 */
import { access, readFile } from 'node:fs/promises'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const paths = args.filter((arg) => !arg.startsWith('--'))

if (paths.length === 0) {
  console.error(
    'Usage: node scripts/submit-indexnow.mjs [--dry-run] <path1> [path2 ...]',
  )
  process.exit(1)
}

const seo = JSON.parse(
  await readFile(
    new URL('../src/content/data/seo.json', import.meta.url),
    'utf8',
  ),
)
const origin = new URL(seo.url)
const key = process.env.INDEXNOW_KEY?.trim()

if (!key && !dryRun) {
  console.error(
    'Missing INDEXNOW_KEY environment variable. Aborting without external request.',
  )
  process.exit(1)
}

const urlList = paths.map((entry) =>
  entry.startsWith('http') ? entry : new URL(entry, origin).href,
)

if (key) {
  const keyFile = new URL(`../public/${key}.txt`, import.meta.url)
  try {
    await access(keyFile)
  } catch {
    console.error(
      `Verification file public/${key}.txt not found. Deploy that file before submitting.`,
    )
    if (!dryRun) process.exit(1)
  }
}

const payload = {
  host: origin.host,
  key: key ?? '<INDEXNOW_KEY>',
  keyLocation: new URL(`/${key ?? '<INDEXNOW_KEY>'}.txt`, origin).href,
  urlList,
}

if (dryRun) {
  console.log('IndexNow dry-run payload:')
  console.log(JSON.stringify(payload, null, 2))
  process.exit(0)
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(15000),
})

console.log(`IndexNow response: HTTP ${response.status}`)
if (!response.ok) {
  console.error(await response.text())
  process.exit(1)
}
