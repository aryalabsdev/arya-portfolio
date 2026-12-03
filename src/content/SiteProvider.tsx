import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { projects as fallbackProjects, type Project } from './projects'
import { fetchPublicContent } from '../lib/content'
import { defaultSiteContent, type SiteContent } from '../lib/types'

interface SiteContextValue {
  site: SiteContent
  projects: Project[]
  connected: boolean
  loading: boolean
}

const SiteContext = createContext<SiteContextValue>({
  site: defaultSiteContent,
  projects: fallbackProjects,
  connected: false,
  loading: true,
})

/**
 * Loads live content once per page load. The bundled content is shown
 * immediately, so the boot sequence and first paint never wait on the network.
 */
export function SiteProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<SiteContextValue>({
    site: defaultSiteContent,
    projects: fallbackProjects,
    connected: false,
    loading: true,
  })

  useEffect(() => {
    let cancelled = false

    fetchPublicContent()
      .then((next) => {
        if (cancelled) return
        setValue({ ...next, loading: false })
      })
      .catch(() => {
        if (cancelled) return
        setValue((current) => ({ ...current, loading: false }))
      })

    return () => {
      cancelled = true
    }
  }, [])

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite(): SiteContent {
  return useContext(SiteContext).site
}

export function useProjects(): Project[] {
  return useContext(SiteContext).projects
}

export function useSiteStatus(): Pick<SiteContextValue, 'connected' | 'loading'> {
  const { connected, loading } = useContext(SiteContext)
  return { connected, loading }
}
