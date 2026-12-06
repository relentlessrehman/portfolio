import { content } from '#/content'
import type {
  FolderProject,
  ProjectFolderGroup,
} from '#/components/ui/3d-folder'

interface FolderItemSeed {
  slug: string
  image?: string
  metric?: string
}

function buildFolderProject(seed: FolderItemSeed, accent: string): FolderProject {
  const p = content.projects.find((item) => item.slug === seed.slug)
  if (!p) {
    throw new Error(`Project slug not found for folder: ${seed.slug}`)
  }
  return {
    id: p.slug,
    slug: p.slug,
    title: p.name,
    subtitle: p.tagline,
    status: p.status,
    tech: p.techStack,
    image: seed.image ?? p.cover?.src,
    metric: seed.metric,
    liveUrl: p.links.live,
    githubUrl: p.links.github,
    accent,
  }
}

export const PROJECT_FOLDER_GROUPS: Array<ProjectFolderGroup> = [
  {
    id: 'flagship',
    title: 'Flagship Platforms',
    eyebrow: '01 · Core',
    description: 'Production marketplaces, offline mobile apps, and retrieval engines.',
    accent: '#38bdf8',
    projects: [
      buildFolderProject(
        {
          slug: 'stayza',
          image: '/film/stayza-home-1440.webp',
          metric: '8 cities · 260 campuses',
        },
        '#38bdf8',
      ),
      buildFolderProject(
        {
          slug: 'campusflow',
          image: '/film/campusflow-now-900.webp',
          metric: '156 tests · Offline SQLite',
        },
        '#38bdf8',
      ),
      buildFolderProject(
        {
          slug: 'madad',
          metric: '11,221 C++ self-checks',
        },
        '#38bdf8',
      ),
    ],
  },
  {
    id: 'ai-fintech',
    title: 'AI & FinTech Systems',
    eyebrow: '02 · Applied AI',
    description: 'Urdu voice workflows, hash-chained ledgers, and booking agents.',
    accent: '#f59e0b',
    projects: [
      buildFolderProject(
        {
          slug: 'dukaanos',
          metric: 'Urdu Voice · SHA-256 Ledger',
        },
        '#f59e0b',
      ),
      buildFolderProject(
        {
          slug: 'raabta-ai',
          metric: 'Flutter · FastAPI · Firebase',
        },
        '#f59e0b',
      ),
    ],
  },
  {
    id: 'security-tooling',
    title: 'Security & DevTools',
    eyebrow: '03 · Workbench',
    description: 'Local Web Crypto security labs and developer productivity apps.',
    accent: '#10b981',
    projects: [
      buildFolderProject(
        {
          slug: 'password-security-lab',
          metric: 'Three.js · Web Crypto',
        },
        '#10b981',
      ),
      buildFolderProject(
        {
          slug: 'limittrack',
          metric: 'AI Reset Countdowns · MIT',
        },
        '#10b981',
      ),
      buildFolderProject(
        {
          slug: 'snaptype',
          image: '/og/snaptype.png',
          metric: 'Windows · 20 Shortcuts · MIT',
        },
        '#10b981',
      ),
    ],
  },
  {
    id: 'desktop-graphics',
    title: 'Desktop & Graphics',
    eyebrow: '04 · Native',
    description: 'C++/Qt engines, Python automation, SQLite indexing, and fractals.',
    accent: '#818cf8',
    projects: [
      buildFolderProject(
        {
          slug: 'course-files-organizer',
          metric: '6-Signal OCR Classifier',
        },
        '#818cf8',
      ),
      buildFolderProject(
        {
          slug: 'fractal-lab',
          metric: 'Audio-Reactive Fractals',
        },
        '#818cf8',
      ),
      buildFolderProject(
        {
          slug: 'carrent',
          metric: 'Qt / C++ Dual-Mode',
        },
        '#818cf8',
      ),
      buildFolderProject(
        {
          slug: 'crime-management-system',
          metric: 'JavaFX · Hibernate · MariaDB',
        },
        '#818cf8',
      ),
    ],
  },
]
