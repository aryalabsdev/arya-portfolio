import { projects as defaultProjects, type Project } from '../content/projects'
import { supabase } from './supabase'
import {
  defaultSiteContent,
  mapProjectRow,
  mergeSiteContent,
  validateMessage,
  type MessageInput,
  type ProjectRow,
  type SiteContent,
} from './types'

export { defaultSiteContent }

/**
 * All public reads fall back to the bundled content when Supabase is not
 * configured or a request fails. A configured-but-empty projects table returns
 * an empty list on purpose: that means the admin hid or deleted everything.
 */
async function readSiteContent(): Promise<{ content: SiteContent; ok: boolean }> {
  if (!supabase) return { content: defaultSiteContent, ok: false }

  const { data, error } = await supabase
    .from('site_content')
    .select('content')
    .eq('id', 'main')
    .maybeSingle()

  if (error) {
    if (import.meta.env.DEV) console.warn('site content fallback:', error.message)
    return { content: defaultSiteContent, ok: false }
  }

  return {
    content: data?.content ? mergeSiteContent(data.content) : defaultSiteContent,
    ok: true,
  }
}

async function readPublishedProjects(): Promise<{ projects: Project[]; ok: boolean }> {
  if (!supabase) return { projects: defaultProjects, ok: false }

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) {
    if (import.meta.env.DEV) console.warn('projects fallback:', error.message)
    return { projects: defaultProjects, ok: false }
  }

  return {
    projects: (data ?? [])
      .map((row) => mapProjectRow(row as ProjectRow))
      .filter((project): project is Project => project !== null),
    ok: true,
  }
}

export async function fetchSiteContent(): Promise<SiteContent> {
  return (await readSiteContent()).content
}

export async function fetchPublishedProjects(): Promise<Project[]> {
  return (await readPublishedProjects()).projects
}

export interface PublicContent {
  site: SiteContent
  projects: Project[]
  connected: boolean
}

export async function fetchPublicContent(): Promise<PublicContent> {
  if (!supabase) {
    return { site: defaultSiteContent, projects: defaultProjects, connected: false }
  }

  const [siteResult, projectResult] = await Promise.all([
    readSiteContent(),
    readPublishedProjects(),
  ])

  return {
    site: siteResult.content,
    projects: projectResult.projects,
    // A configured but unreachable backend keeps the form offline instead of
    // promising delivery that cannot happen.
    connected: siteResult.ok && projectResult.ok,
  }
}

export async function sendMessage(
  input: MessageInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const problem = validateMessage(input)
  if (problem) return { ok: false, error: problem }

  if (!supabase) {
    return {
      ok: false,
      error: 'The contact form is not connected yet. Please email me directly.',
    }
  }

  const { error } = await supabase.from('messages').insert({
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim() || null,
    message: input.message.trim(),
  })

  if (error) {
    if (import.meta.env.DEV) console.warn('message insert failed:', error.message)
    return {
      ok: false,
      error: 'The message could not be sent. Please try again or email me directly.',
    }
  }

  return { ok: true }
}
