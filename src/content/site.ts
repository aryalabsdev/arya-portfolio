/**
 * Single source of truth for non-project content.
 * Edit here to update the portfolio without touching components.
 */

export const site = {
  name: 'Arya Parekh',
  shortName: 'AP',
  url: '', // Set VITE_SITE_URL when deploying; used by the generated sitemap.
  title: 'Arya Parekh — Developer, AI Agent Builder & Independent Creator',
  description:
    'The portfolio of Arya Parekh, an independent developer building AI agents, automation systems, websites and applications with Python, JavaScript and AI-assisted workflows.',
  hero: {
    eyebrow: 'Independent developer · AI agents · automation',
    lineOne: 'ARYA PAREKH',
    lineTwo: "BUILDING WHAT'S NEXT.",
    support:
      'Independent developer exploring AI, software, automation and digital experiences.',
    scroll: 'Scroll to explore',
    index: 'INDEX / 001',
  },
  about: {
    label: '01 — About',
    titleTop: 'NOT JUST WRITING CODE.',
    titleBottom: 'BUILDING IDEAS INTO REALITY.',
    lead:
      'I am an independent builder interested in intelligent software, AI agents, automation systems, websites and applications.',
    paragraphs: [
      'My work sits where engineering, tools and product thinking meet. I build with Python and JavaScript, experiment with agent architecture and skills, connect APIs, and turn rough ideas into interfaces people can actually use.',
      'I use AI-assisted development as part of the workflow — not as a substitute for understanding. The important part is knowing what should be built, choosing the right pieces, connecting them well and solving the problems that appear along the way.',
    ],
    profile: {
      from: 'Gujarat, India',
      education: 'Currently pursuing a diploma in Information Technology',
      age: '17',
      languages: 'English, Hindi and Gujarati (fluent) · Japanese, Korean, Mandarin and French (learning)',
    },
    interests: [
      'Python development',
      'AI agent engineering',
      'Agent skills & tool integrations',
      'JavaScript & modern web',
      'AI-assisted application building',
      'Automation workflows',
      'Product experimentation',
      'Interface design',
    ],
    now: [
      'Exploring agent memory, tools and provider integrations',
      'Building small, useful products with AI-assisted workflows',
      'Refining front-end craft and interaction detail',
    ],
  },
  capabilities: {
    label: '02 — Capabilities',
    title: 'A PRACTICAL SET OF TOOLS.',
    note: 'Capabilities are described honestly and updated as the work evolves.',
    groups: [
      {
        number: '01',
        title: 'AI & Agent Development',
        items: [
          'Python-based AI projects',
          'Agent architecture experimentation',
          'Tool and skill integrations',
          'API integrations',
          'Automation workflows',
          'Conversational interfaces',
        ],
      },
      {
        number: '02',
        title: 'Web Development',
        items: [
          'HTML and CSS',
          'JavaScript',
          'Responsive web interfaces',
          'Modern frontend development',
          'Vue.js, where applicable',
        ],
      },
      {
        number: '03',
        title: 'Product Building',
        items: [
          'AI-assisted development',
          'Rapid prototyping',
          'Application development',
          'UI implementation',
          'Frontend and backend integration',
          'Debugging and iteration',
        ],
      },
    ],
  },
  skills: {
    label: '03 — Skills & Tools',
    title: 'THE TOOLS I WORK WITH.',
    note: 'A clear view of the tools and languages I use, without inflated proficiency claims.',
    groups: [
      {
        number: '01',
        title: 'Office & Productivity',
        items: ['Microsoft Word', 'Microsoft Excel', 'Microsoft PowerPoint'],
      },
      {
        number: '02',
        title: 'Languages',
        items: [
          'English — fluent',
          'Hindi — fluent',
          'Gujarati — fluent',
          'Japanese — learning',
          'Korean — learning',
          'Mandarin — learning',
          'French — learning',
        ],
      },
      {
        number: '03',
        title: 'Development',
        items: [
          'Python',
          'JavaScript',
          'HTML & CSS',
          'Git & GitHub',
          'AI-assisted workflows',
        ],
      },
    ],
  },
  work: {
    label: '04 — Project Archive',
    title: 'WORK, IN ITS CURRENT STATE.',
    note: 'Each entry distinguishes finished studies from work still in progress.',
    reserved: {
      index: '—',
      title: 'Reserved for future work',
      text: 'An open archive slot. New case studies will be added here as projects are built and verified.',
    },
  },
  philosophy: {
    label: '05 — Philosophy',
    titleTop: 'THE TOOLS CHANGE.',
    titleBottom: "THE ABILITY TO BUILD DOESN'T.",
    paragraphs: [
      'Modern development is less about typing lines and more about understanding what needs to exist. The tools keep changing; the ability to frame a problem, choose an approach and deliver something that works does not.',
      'I combine engineering fundamentals with AI-assisted implementation — using models and tools to move faster while staying responsible for the architecture, the decisions and the result.',
    ],
    principles: [
      {
        number: '01',
        title: 'Understand the problem',
        text: 'Define the outcome before choosing the technology.',
      },
      {
        number: '02',
        title: 'Use the right tool',
        text: 'Keep the stack small and appropriate to the task.',
      },
      {
        number: '03',
        title: 'Deliver something real',
        text: 'Working software beats an unfinished idea.',
      },
    ],
  },
  contact: {
    label: '06 — Contact',
    titleTop: 'HAVE AN IDEA?',
    titleBottom: "LET'S BUILD IT.",
    text: 'Open to conversations about software, AI agents, automation and digital products.',
  },
  // Only verified, user-supplied links belong here. Empty arrays are intentional.
  links: {
    email: 'aryaparekh118@gmail.com',
    github: 'https://github.com/aryalabsdev',
    linkedin: 'https://www.linkedin.com/in/arya-parekh-48606140a/',
    other: [] as { label: string; url: string }[],
  },
  nav: [
    { label: 'About', id: 'about' },
    { label: 'Capabilities', id: 'capabilities' },
    { label: 'Skills', id: 'skills' },
    { label: 'Work', id: 'work' },
    { label: 'Contact', id: 'contact' },
  ],
} as const

export type NavItem = (typeof site.nav)[number]
