import {
  statusText,
  type Project,
  type ProjectImage,
  type ProjectStatus,
} from '../content/projects'
import {
  mapProjectRow,
  safeExternalUrl,
  safeMediaUrl,
  slugify,
  type ProjectRow,
} from '../lib/types'

export interface ProjectFormState {
  title: string
  slug: string
  category: string
  status: ProjectStatus
  statusLabel: string
  shortDescription: string
  fullDescription: string
  liveUrl: string
  githubUrl: string
  technologies: string
  featured: boolean
  published: boolean
  sortOrder: string
  thumbnailUrl: string
  videoUrl: string
  completionDate: string
  gallery: ProjectImage[]
  overview: string
  motivation: string
  whatBuilt: string
  features: string
  challenges: string
  currentStatus: string
  futureWork: string
}

export function rowToForm(row: ProjectRow | null, defaultOrder: number): ProjectFormState {
  const project = row ? mapProjectRow(row) : null
  const caseStudy = project?.caseStudy

  return {
    title: project?.title ?? '',
    slug: project?.slug ?? '',
    category: project?.category ?? '',
    status: project?.status ?? 'completed-study',
    statusLabel: project?.statusLabel ?? '',
    shortDescription: project?.shortDescription ?? '',
    fullDescription: project?.fullDescription ?? '',
    liveUrl: project?.liveUrl ?? '',
    githubUrl: project?.githubUrl ?? '',
    technologies: project?.technologies.join('\n') ?? '',
    featured: project?.featured ?? false,
    published: row ? Boolean(row.published) : true,
    sortOrder: String(row?.sort_order ?? defaultOrder),
    thumbnailUrl: project?.thumbnail ?? '',
    videoUrl: project?.video ?? '',
    completionDate: project?.completionDate ?? '',
    gallery: project?.gallery.map((image) => ({ ...image })) ?? [],
    overview: caseStudy?.overview ?? '',
    motivation: caseStudy?.motivation ?? '',
    whatBuilt: caseStudy?.whatBuilt.join('\n') ?? '',
    features: caseStudy?.features.join('\n') ?? '',
    challenges: caseStudy?.challenges ?? '',
    currentStatus: caseStudy?.currentStatus ?? '',
    futureWork: caseStudy?.futureWork ?? '',
  }
}

export function splitLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function joinList(value: string): string[] {
  return value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export interface ProjectPayload {
  slug: string
  title: string
  short_description: string
  full_description: string
  category: string
  status: ProjectStatus
  status_label: string
  live_url: string | null
  github_url: string | null
  technologies: string[]
  featured: boolean
  published: boolean
  sort_order: number
  thumbnail_url: string | null
  gallery: ProjectImage[]
  video_url: string | null
  completion_date: string | null
  case_study: {
    overview: string
    motivation: string
    whatBuilt: string[]
    features: string[]
    challenges: string
    currentStatus: string
    futureWork: string
  }
}

export function formToPayload(form: ProjectFormState): ProjectPayload {
  const title = form.title.trim()
  if (!title) throw new Error('Add a project title.')

  const slug = slugify(form.slug || title)
  if (!slug) throw new Error('The slug needs at least one letter or number.')

  const validateLink = (label: string, value: string) => {
    const raw = value.trim()
    if (!raw) return null
    const safe = safeExternalUrl(raw)
    if (!safe) throw new Error(`${label} must start with http:// or https://`)
    return safe
  }

  const validateImage = (label: string, value: string) => {
    const raw = value.trim()
    if (!raw) return null
    const safe = safeMediaUrl(raw)
    if (!safe) throw new Error(`${label} is not a valid image URL.`)
    return safe
  }

  const gallery = form.gallery
    .filter((image) => image.src.trim())
    .map((image) => {
      const src = validateImage('A gallery image', image.src)
      if (!src) throw new Error('A gallery image is missing a URL.')
      return { src, alt: image.alt.trim(), caption: image.caption.trim() }
    })

  return {
    slug,
    title,
    short_description: form.shortDescription.trim(),
    full_description: form.fullDescription.trim(),
    category: form.category.trim(),
    status: form.status,
    status_label: form.statusLabel.trim() || statusText[form.status],
    live_url: validateLink('Live URL', form.liveUrl),
    github_url: validateLink('GitHub URL', form.githubUrl),
    technologies: joinList(form.technologies),
    featured: form.featured,
    published: form.published,
    sort_order: Math.max(0, Number.parseInt(form.sortOrder, 10) || 0),
    thumbnail_url: validateImage('Thumbnail URL', form.thumbnailUrl),
    gallery,
    video_url: validateImage('Video URL', form.videoUrl),
    completion_date: form.completionDate.trim() || null,
    case_study: {
      overview: form.overview.trim(),
      motivation: form.motivation.trim(),
      whatBuilt: splitLines(form.whatBuilt),
      features: splitLines(form.features),
      challenges: form.challenges.trim(),
      currentStatus: form.currentStatus.trim(),
      futureWork: form.futureWork.trim(),
    },
  }
}

/** Used by the one-time seed action. */
export function projectToRow(project: Project, index: number): Omit<ProjectRow, 'id' | 'created_at' | 'updated_at'> {
  return {
    slug: project.slug,
    title: project.title,
    short_description: project.shortDescription,
    full_description: project.fullDescription,
    category: project.category,
    status: project.status,
    status_label: project.statusLabel,
    live_url: project.liveUrl,
    github_url: project.githubUrl,
    technologies: project.technologies,
    featured: project.featured,
    published: true,
    sort_order: index,
    thumbnail_url: project.thumbnail,
    gallery: project.gallery,
    video_url: project.video,
    completion_date: project.completionDate,
    case_study: project.caseStudy,
  }
}
