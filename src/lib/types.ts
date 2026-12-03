import { site } from '../content/site'
import {
  statusText,
  type Project,
  type ProjectCaseStudy,
  type ProjectImage,
  type ProjectStatus,
} from '../content/projects'

/** Deeply mutable version of the bundled site content, with literal strings widened. */
type Mutable<T> = T extends readonly (infer U)[]
  ? Mutable<U>[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T extends string
      ? string
      : T

export type SiteContent = Mutable<typeof site>

/** Bundled content is both the offline fallback and the seed source. */
export const defaultSiteContent = site as unknown as SiteContent

export const PROJECT_STATUSES: ProjectStatus[] = [
  'completed-study',
  'live',
  'in-progress',
  'coming-soon',
]

export function isProjectStatus(value: unknown): value is ProjectStatus {
  return typeof value === 'string' && PROJECT_STATUSES.includes(value as ProjectStatus)
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringOr(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
}

/** Accept https URLs and site-relative media paths; reject javascript: and similar. */
export function safeMediaUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (!raw) return null
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw
  try {
    const url = new URL(raw)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

/** Project links must be absolute http(s) URLs. */
export function safeExternalUrl(value: unknown): string | null {
  const url = safeMediaUrl(value)
  return url && (url.startsWith('http://') || url.startsWith('https://')) ? url : null
}

/** Merge a stored JSON object over the bundled content, key by key. */
function mergeValue<T>(base: T, patch: unknown): T {
  if (Array.isArray(base)) {
    return (Array.isArray(patch) ? patch : base) as T
  }
  if (isRecord(base)) {
    if (!isRecord(patch)) return base
    const next: Record<string, unknown> = { ...base }
    for (const key of Object.keys(base)) {
      if (key in patch) {
        next[key] = mergeValue((base as Record<string, unknown>)[key], patch[key])
      }
    }
    return next as T
  }
  return (typeof patch === typeof base ? patch : base) as T
}

export function mergeSiteContent(patch: unknown): SiteContent {
  return mergeValue(defaultSiteContent, patch)
}

export interface ProjectRow {
  id: string
  slug: string
  title: string
  short_description: string | null
  full_description: string | null
  category: string | null
  status: string | null
  status_label: string | null
  live_url: string | null
  github_url: string | null
  technologies: string[] | null
  featured: boolean | null
  published: boolean | null
  sort_order: number | null
  thumbnail_url: string | null
  gallery: unknown
  video_url: string | null
  completion_date: string | null
  case_study: unknown
  created_at: string
  updated_at: string
}

const EMPTY_CASE_STUDY: ProjectCaseStudy = {
  overview: '',
  motivation: '',
  whatBuilt: [],
  features: [],
  challenges: '',
  currentStatus: '',
  futureWork: '',
}

function normalizeGallery(value: unknown): ProjectImage[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!isRecord(item)) return []
    const src = safeMediaUrl(item.src)
    if (!src) return []
    return [
      {
        src,
        alt: stringOr(item.alt),
        caption: stringOr(item.caption),
      },
    ]
  })
}

function normalizeCaseStudy(value: unknown): ProjectCaseStudy {
  if (!isRecord(value)) return EMPTY_CASE_STUDY
  return {
    overview: stringOr(value.overview),
    motivation: stringOr(value.motivation),
    whatBuilt: stringArray(value.whatBuilt),
    features: stringArray(value.features),
    challenges: stringOr(value.challenges),
    currentStatus: stringOr(value.currentStatus),
    futureWork: stringOr(value.futureWork),
  }
}

/** Map a database row to the shape the portfolio components already use. */
export function mapProjectRow(row: ProjectRow): Project | null {
  const slug = stringOr(row.slug).trim()
  const title = stringOr(row.title).trim()
  if (!slug || !title) return null

  const status = isProjectStatus(row.status) ? row.status : 'completed-study'

  return {
    slug,
    title,
    shortDescription: stringOr(row.short_description),
    fullDescription: stringOr(row.full_description),
    thumbnail: safeMediaUrl(row.thumbnail_url),
    gallery: normalizeGallery(row.gallery),
    video: safeMediaUrl(row.video_url),
    technologies: stringArray(row.technologies),
    category: stringOr(row.category),
    status,
    statusLabel: stringOr(row.status_label) || statusText[status],
    githubUrl: safeMediaUrl(row.github_url),
    liveUrl: safeMediaUrl(row.live_url),
    featured: Boolean(row.featured),
    completionDate: row.completion_date,
    caseStudy: normalizeCaseStudy(row.case_study),
    comingSoon: status === 'coming-soon',
  }
}

export interface MessageInput {
  name: string
  email: string
  subject: string
  message: string
}

export interface MessageRow {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  read: boolean
  created_at: string
}

export const MESSAGE_LIMITS = {
  name: 120,
  email: 254,
  subject: 160,
  message: 5000,
} as const

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function validateMessage(input: MessageInput): string | null {
  const name = input.name.trim()
  const email = input.email.trim()
  const subject = input.subject.trim()
  const message = input.message.trim()

  if (!name) return 'Please add your name.'
  if (name.length > MESSAGE_LIMITS.name) return 'That name is too long.'
  if (!email || !EMAIL_PATTERN.test(email)) return 'Please add a valid email address.'
  if (email.length > MESSAGE_LIMITS.email) return 'That email address is too long.'
  if (subject.length > MESSAGE_LIMITS.subject) return 'That subject is too long.'
  if (!message) return 'Please write a message.'
  if (message.length > MESSAGE_LIMITS.message) return 'That message is too long.'

  return null
}

/** URL-safe slug used for new projects and storage paths. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}
