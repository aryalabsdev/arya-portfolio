/**
 * Project archive. Add a new entry here (and its media folder) to publish a
 * project — no layout or component changes are required.
 *
 * Status values:
 *  - "completed-study"  A finished learning / concept project
 *  - "live"             Public and running
 *  - "in-progress"      Still being built
 *  - "coming-soon"      Announced, case study intentionally sealed
 */

export type ProjectStatus = 'completed-study' | 'live' | 'in-progress' | 'coming-soon'

export interface ProjectImage {
  src: string
  alt: string
  caption: string
}

export interface ProjectCaseStudy {
  overview: string
  motivation: string
  whatBuilt: string[]
  features: string[]
  challenges: string
  currentStatus: string
  futureWork: string
}

export interface Project {
  slug: string
  title: string
  shortDescription: string
  fullDescription: string
  thumbnail: string | null
  gallery: ProjectImage[]
  video: string | null
  technologies: string[]
  category: string
  status: ProjectStatus
  statusLabel: string
  githubUrl: string | null
  liveUrl: string | null
  featured: boolean
  completionDate: string | null
  caseStudy: ProjectCaseStudy
  /** Sealed entry: teaser only, no interface screenshot is published. */
  comingSoon?: boolean
}

export const statusText: Record<ProjectStatus, string> = {
  'completed-study': 'Learning project · Completed',
  live: 'Live · Public project',
  'in-progress': 'In progress',
  'coming-soon': 'In progress · Coming soon',
}

export const projects: Project[] = [
  {
    slug: 'netflix-ui-clone',
    title: 'Netflix UI Clone',
    shortDescription:
      'A streaming-interface study built in HTML, CSS and JavaScript with movie rows, detail overlays and multilingual copy.',
    fullDescription:
      'A front-end practice project that recreates the shape of a streaming service landing page. It is an educational exercise, not a Netflix product: sign-in and email fields are demo-only and no user data is collected.',
    thumbnail: '/media/projects/netflix-ui-clone/cover.jpg',
    gallery: [
      {
        src: '/media/projects/netflix-ui-clone/cover.jpg',
        alt: 'Netflix UI Clone hero with poster wall, headline and demo sign-in button',
        caption: 'Hero and poster wall',
      },
      {
        src: '/media/projects/netflix-ui-clone/trending.jpg',
        alt: 'Trending Now row with numbered title cards and carousel arrows',
        caption: 'Trending row and title cards',
      },
      {
        src: '/media/projects/netflix-ui-clone/reasons.jpg',
        alt: 'More reasons to join grid with feature cards and the FAQ heading',
        caption: 'Feature grid and FAQ',
      },
      {
        src: '/media/projects/netflix-ui-clone/detail.jpg',
        alt: 'Movie detail overlay opened from the trending row',
        caption: 'Title detail overlay',
      },
    ],
    video: null,
    technologies: ['HTML', 'CSS', 'JavaScript'],
    category: 'Frontend study',
    status: 'completed-study',
    statusLabel: statusText['completed-study'],
    githubUrl: null,
    liveUrl: null,
    featured: true,
    completionDate: null,
    caseStudy: {
      overview:
        'A single-page interface study of a familiar streaming product, captured again from the running local page with a cleaner set of views covering the hero, carousel, feature grid and detail overlay.',
      motivation:
        'Practice layout, typography, responsive structure and everyday JavaScript interactions using a well-known interface as the reference.',
      whatBuilt: [
        'A dark hero section with headline, call to action and poster backdrop',
        'A horizontally scrollable trending row with arrow controls',
        'A title detail overlay with tags, description and keyboard/backdrop close',
        'A reasons grid and an expandable FAQ section',
        'A language selector that swaps interface copy between supported languages',
      ],
      features: [
        'Arrow-driven carousel scrolling',
        'Detail overlay with Escape and backdrop dismissal',
        'FAQ accordion behaviour',
        'Language switching for on-page text',
        'Demo-only email inputs — no accounts or storage',
      ],
      challenges:
        'Keeping a large static page consistent across sections and making the interface interactions behave predictably without a framework.',
      currentStatus:
        'Finished as a learning project. It is not affiliated with Netflix and has no real sign-in, streaming or data collection.',
      futureWork:
        'If revisited: replace placeholder data with a small content model, tighten accessibility on the carousel and refine the responsive layout.',
    },
  },
  {
    slug: 'seoul-spoon',
    title: 'Seoul Spoon',
    shortDescription:
      'A restaurant concept website for a Korean dining experience, with a cinematic hero, signature menu, interior tour and reservation layout.',
    fullDescription:
      'A visually driven one-page restaurant site built with HTML and CSS. It uses large photography, a video tour and structured content sections. Guest reviews, prices and contact details shown in the source are illustrative concept content.',
    thumbnail: '/media/projects/seoul-spoon/cover.jpg',
    gallery: [
      {
        src: '/media/projects/seoul-spoon/cover.jpg',
        alt: 'Seoul Spoon restaurant website hero with Korean interior photograph',
        caption: 'Hero and navigation',
      },
      {
        src: '/media/projects/seoul-spoon/about.jpg',
        alt: 'Seoul Spoon about section with restaurant exterior photograph',
        caption: 'About section',
      },
      {
        src: '/media/projects/seoul-spoon/menu.jpg',
        alt: 'Seoul Spoon signature menu cards with dish names and prices',
        caption: 'Signature menu section',
      },
    ],
    video: null,
    technologies: ['HTML', 'CSS'],
    category: 'Web design study',
    status: 'completed-study',
    statusLabel: statusText['completed-study'],
    githubUrl: null,
    liveUrl: null,
    featured: true,
    completionDate: null,
    caseStudy: {
      overview:
        'A restaurant concept site that leans on photography and spaced, editorial sections. Captures were taken from the locally served page.',
      motivation:
        'Explore image-led layout, content hierarchy and the pacing of a long single-page experience.',
      whatBuilt: [
        'Header navigation and full-width photographic hero',
        'About and restaurant-interior sections',
        'A local video tour section',
        'A signature menu card grid',
        'Sample guest reviews, opening hours and a reservation form layout',
      ],
      features: [
        'Large-scale hero typography over imagery',
        'Two-column editorial sections',
        'Card grid for menu items',
        'Structured reservation form fields',
      ],
      challenges:
        'Keeping a long page visually coherent and ensuring text stays legible over photography.',
      currentStatus:
        'Finished as a concept study. The reservation form is presentational only and the reviews are sample content.',
      futureWork:
        'Optimise the large source images, replace sample reviews with real content and add actual form handling before any real use.',
    },
  },
  {
    slug: 'thinkedu',
    title: 'ThinkEdu',
    shortDescription:
      'A public learning platform for practical computer skills, with a 24-course library, notes, quizzes, certificates and a learn–practice–use method.',
    fullDescription:
      'ThinkEdu is a live, publicly accessible learning website focused on practical computer skills. The material here documents only what can be verified on the public site: its course library, category structure, learning method, resources and certificate workflow.',
    thumbnail: '/media/projects/thinkedu/cover.jpg',
    gallery: [
      {
        src: '/media/projects/thinkedu/cover.jpg',
        alt: 'ThinkEdu homepage hero with the headline Practical Computer Skills for the Real World',
        caption: 'Public homepage — hero',
      },
      {
        src: '/media/projects/thinkedu/categories.jpg',
        alt: 'ThinkEdu homepage section listing skill categories such as office, business, design and web',
        caption: 'Skill categories',
      },
      {
        src: '/media/projects/thinkedu/method.jpg',
        alt: 'The ThinkEdu method section showing Learn, Practice and Use steps',
        caption: 'Learn · Practice · Use',
      },
      {
        src: '/media/projects/thinkedu/toolkit.jpg',
        alt: 'ThinkEdu toolkit section with notes, blog, learn and earn, sign in and certificate options',
        caption: 'Learning toolkit',
      },
      {
        src: '/media/projects/thinkedu/catalog.jpg',
        alt: 'ThinkEdu All Courses page with category filters and the first course cards',
        caption: 'Course library — 24 courses',
      },
      {
        src: '/media/projects/thinkedu/catalog-grid.jpg',
        alt: 'ThinkEdu course cards grid with course names and view course buttons',
        caption: 'Course cards',
      },
    ],
    video: null,
    technologies: [],
    category: 'Learning platform',
    status: 'live',
    statusLabel: statusText.live,
    githubUrl: null,
    liveUrl: 'https://thinkedu.io',
    featured: true,
    completionDate: null,
    caseStudy: {
      overview:
        'A live education site built around short, practical computer-skills courses. The screenshots were captured directly from thinkedu.io and its public All Courses page.',
      motivation:
        'Make digital skills approachable: clear lessons, useful practice and hands-on projects framed as “Learn · Practice · Grow”.',
      whatBuilt: [
        'A homepage hero with course and method calls to action',
        'Four skill categories: office and productivity, business and accounting, design and creativity, web and technology',
        'A public library of 24 courses with category filters',
        'A three-step method presented as Learn it, Try it, Use it',
        'A toolkit linking notes, the blog, learn and earn, sign in, certificate issue and verification',
        'Blog, quiz and certificate-related pages',
      ],
      features: [
        'Public course catalogue with category filters',
        'Course cards with descriptions and view-course links',
        'Beginner-friendly framing and hands-on positioning',
        'Certificate issue and verification entry points',
        'Quiz and blog sections',
      ],
      challenges:
        'Only the public interface was available for inspection, so implementation details and the exact scope of contribution are not claimed here.',
      currentStatus:
        'Live and publicly accessible at thinkedu.io at the time of capture. No private accounts, dashboards or student data were accessed.',
      futureWork:
        'If more project material is supplied, add verified details about the architecture, course authoring workflow and the specific contribution.',
    },
  },
  {
    slug: 'ultron',
    title: 'Ultron',
    shortDescription:
      'An AI assistant project in development. The public case study is sealed — something is being built.',
    fullDescription:
      'Ultron is an ongoing project. Its archive entry uses an original concept teaser instead of a fabricated interface screenshot. The case study stays sealed until the work can be inspected and documented honestly.',
    thumbnail: '/media/projects/ultron/teaser.svg',
    gallery: [
      {
        src: '/media/projects/ultron/teaser.svg',
        alt: 'Original monochrome concept teaser for Ultron, clearly not an interface screenshot',
        caption: 'Concept teaser — no interface screenshots published yet',
      },
    ],
    video: null,
    technologies: [],
    category: 'AI agent system',
    status: 'coming-soon',
    statusLabel: statusText['coming-soon'],
    githubUrl: null,
    liveUrl: null,
    featured: false,
    completionDate: null,
    comingSoon: true,
    caseStudy: {
      overview:
        'A sealed archive slot. The teaser is an original graphic made for this portfolio; it is not a screenshot of the project.',
      motivation:
        'Show that something is being built without presenting unfinished work as finished.',
      whatBuilt: [
        'This entry records the project status only. No features are claimed here.',
      ],
      features: [],
      challenges: 'Case study, verified captures and status will be prepared when the project is ready to document.',
      currentStatus:
        'In progress / coming soon. No interface screenshots, demo links or completed-feature claims are published.',
      futureWork:
        'Inspect the running project, capture genuine screenshots and replace this teaser with a verified case study.',
    },
  },
]

export function getProject(slug: string | null): Project | undefined {
  if (!slug) return undefined
  return projects.find((project) => project.slug === slug)
}
