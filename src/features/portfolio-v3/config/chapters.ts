import type {
  PhoneMode,
  SceneIndex,
  VerificationTier,
} from '#/components/three/types'

export interface BeatConfig {
  id: string
  num: string
  sec?: string
  bg: string
  fg: string
  ac: string
  ac2: string
  scene: SceneIndex
  pose: number
  tier?: VerificationTier
  phone?: PhoneMode
  triggersSearch?: boolean
}

export interface ChapterItem {
  beatIndex: number
  id: string
  num: string
  name: string
}

export const BEATS: Array<BeatConfig> = [
  {
    id: 'b0',
    num: '00',
    sec: 'Introduction',
    bg: '#080605',
    fg: '#f6f1ec',
    ac: '#e07a47',
    ac2: '#9a3c16',
    scene: -1,
    pose: 0,
  },
  {
    id: 'b3',
    num: '01',
    sec: 'Selected Work',
    bg: '#f6f7fb',
    fg: '#071638',
    ac: '#4648d4',
    ac2: '#006c49',
    scene: -1,
    pose: 0,
    tier: 1,
  },
  {
    id: 'b6',
    num: '01',
    bg: '#061b1e',
    fg: '#f4f1ea',
    ac: '#ff6b35',
    ac2: '#2dd4bf',
    scene: -1,
    pose: 0,
    phone: 'now',
  },
  {
    id: 'b9',
    num: '01',
    bg: '#0c0e13',
    fg: '#e4e8f0',
    ac: '#ff3b5c',
    ac2: '#38bdf8',
    scene: -1,
    pose: 0,
    triggersSearch: true,
  },
  {
    id: 'b11',
    num: '02',
    sec: 'Other Builds',
    bg: '#0b0c10',
    fg: '#e8ecf4',
    ac: '#f97316',
    ac2: '#10b981',
    scene: -1,
    pose: 0,
  },
  {
    id: 'experience',
    num: '03',
    sec: 'Experience',
    bg: '#f4f1ea',
    fg: '#14151a',
    ac: '#4338ca',
    ac2: '#0f766e',
    scene: -1,
    pose: 0,
  },
  {
    id: 'b1',
    num: '04',
    sec: 'Engineering',
    bg: '#080f1e',
    fg: '#eef4ff',
    ac: '#f59e0b',
    ac2: '#38bdf8',
    scene: -1,
    pose: 0,
  },
  {
    id: 'b12',
    num: '05',
    sec: 'Writing',
    bg: '#f4f1ea',
    fg: '#14151a',
    ac: '#4338ca',
    ac2: '#0f766e',
    scene: -1,
    pose: 0,
  },
  {
    id: 'b13',
    num: '06',
    sec: 'Expertise',
    bg: '#090d1a',
    fg: '#f1f5f9',
    ac: '#a3e635',
    ac2: '#38bdf8',
    scene: -1,
    pose: 0,
  },
  {
    id: 'about',
    num: '07',
    sec: 'About',
    bg: '#f6f7fb',
    fg: '#071638',
    ac: '#4648d4',
    ac2: '#006c49',
    scene: -1,
    pose: 0,
  },
  {
    id: 'contact',
    num: '08',
    sec: 'Contact',
    bg: '#08090d',
    fg: '#f2f2f5',
    ac: '#f18a50',
    ac2: '#ffd36a',
    scene: -1,
    pose: 0,
  },
]

export const CHAPTERS: Array<ChapterItem> = BEATS.flatMap((beat, beatIndex) =>
  beat.sec
    ? [{ beatIndex, id: beat.id, num: beat.num, name: beat.sec }]
    : [],
)

export const STAYZA_TIERS: Array<{
  tier: VerificationTier
  title: string
  description: string
}> = [
  {
    tier: 1,
    title: 'Address Checked',
    description:
      'Owners verify their CNIC and property address before listing.',
  },
  {
    tier: 2,
    title: 'Video Verified',
    description:
      'Time-stamped walkthroughs confirm rooms match what students see online.',
  },
  {
    tier: 3,
    title: 'Inspected',
    description:
      'Physical on-site check completed with structured amenity notes.',
  },
]

export interface MadadSlideItem {
  course: string
  location: string
  title: string
  keywords: string
}

export const MADAD_SAMPLE_DB: Array<MadadSlideItem> = [
  {
    course: 'CS220 Database Systems',
    location: 'Lecture 9 · slide 14',
    title: 'Third normal form (3NF) removes transitive dependencies',
    keywords: 'third normal form 3nf database normalization dependency',
  },
  {
    course: 'CS220 Database Systems',
    location: 'Lecture 9 · slide 18',
    title: 'BCNF tightens key determinants when 3NF allows overlap',
    keywords: 'bcnf boyce codd normal form database determinant',
  },
  {
    course: 'CS250 Data Structures',
    location: 'Lecture 12 · slide 6',
    title: 'FNV-1a hashing distributes byte keys cleanly across buckets',
    keywords: 'hash fnv 1a buckets indexing collision data structures',
  },
  {
    course: 'CS250 Data Structures',
    location: 'Lecture 14 · slide 22',
    title: 'B+ trees keep sorted range scans fast on block storage',
    keywords: 'btree b+ tree range scan database index disk',
  },
  {
    course: 'CS272 Artificial Intelligence',
    location: 'Lecture 7 · slide 11',
    title: 'Vector similarity pairs cosine ranking with lexical BM25 scores',
    keywords: 'vector cosine similarity bm25 hybrid semantic search',
  },
  {
    course: 'CS330 Operating Systems',
    location: 'Lecture 5 · slide 19',
    title: 'Page faults swap cold virtual frames cleanly under memory load',
    keywords: 'page fault virtual memory operating system swap frame',
  },
]

export const MADAD_QUICK_QUERIES = [
  'third normal form',
  'bm25',
  'hash',
  'page faults',
] as const
