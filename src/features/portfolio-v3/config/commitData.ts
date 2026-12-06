import githubActivity from '#/content/data/github-activity.json'

function parseLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export const PORTFOLIO_GITHUB_USERNAME = githubActivity.username
export const PORTFOLIO_COMMIT_END_DATE = parseLocalDate(githubActivity.endDate)
export const PORTFOLIO_CONTRIBUTION_TOTAL = githubActivity.totalContributions
export const PORTFOLIO_GITHUB_STATS = {
  publicRepos: githubActivity.publicRepos,
  totalContributionsYear: githubActivity.totalContributions,
  longestStreakDays: githubActivity.longestStreakDays,
  peakDayCount: githubActivity.peakDayCount,
  peakDayDate: githubActivity.peakDayDate,
} as const

export const PORTFOLIO_COMMIT_DAYS: Array<number> = githubActivity.days

const SPRINT_LABELS: Record<string, string> = {
  '2025-11': 'CarRent (C++/Qt)',
  '2025-12': 'CarRent (C++/Qt)',
  '2026-01': 'NUST SEECS Systems Coursework',
  '2026-02': 'NUST SEECS Systems Coursework',
  '2026-03': 'Stayza Architecture & Schema',
  '2026-04': 'Stayza Launch Sprint',
  '2026-05': 'Raabta AI & Crime Management',
  '2026-06': 'Academic File Organizer & SmartGo',
  '2026-07': 'Stayza 8-City PostGIS Rollout',
  '2026-08': 'Madad C++ Retrieval Engine',
  '2026-09': 'CampusFlow & Fractal Lab',
  '2026-10': 'SnapType MIT Open-Source Release',
  '2026-11': 'LimitTrack & Learn-your-own-x',
  '2026-12': 'DukaanOS, Password Lab & Portfolio',
}

export function getSprintLabel(date: Date): string {
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  return SPRINT_LABELS[key] ?? 'Active Engineering & Open Source'
}
