# Arya Parekh — Monochrome Lab Portfolio

A production-ready personal portfolio built with React 19, TypeScript, Vite 8,
GSAP ScrollTrigger, Lenis and a lazy-loaded React Three Fiber scene. The
interface is deliberately monochrome: black surfaces, white type, hairline rules
and a single muted grey. It is content-driven, so projects and copy are edited as
data rather than by rewriting layouts.

## The experience

1. **Boot screen.** A black terminal powers up with a live clock, a short
   identity log, synthesized key sounds and `Arya Parekh` typed one character at
   a time. A full-screen click unlocks audio; ENTER opens the greeting.
2. **Hello.** An Apple first-boot-style `hello` is written in white script on
   black, followed by the same greeting in Hindi, Japanese, Korean, Mandarin and
   French. The overlay lifts like a curtain onto the homepage.
3. **Lab homepage.** A fixed technical HUD frames an oversized hero, a terminal
   about panel, tabbed capabilities, a project archive with hover previews, a
   philosophy spread, contact details and a replay control in the footer.

The intro replays on every refresh and never depends on storage. `SKIP` is
available from the first frame, and `Escape` exits at any point. Sound can be
muted from the boot screen, the HUD and the footer; the choice is remembered.

## Run locally

```bash
cd Portfolio
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

Node 20.19+ is required (Vite 8). The site runs with no accounts or API keys; all
media and fonts are local. The optional Supabase backend adds a contact inbox and
a private editor.

## Admin panel and contact form (optional)

The contact form and `/admin` editor can run on Supabase's free tier. Setup is
documented step by step in **[README-ADMIN.md](./README-ADMIN.md)**:

1. Create a Supabase project and run `supabase/schema.sql`.
2. Disable public sign-ups, create your user, and add it to `public.admins`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local`.
4. Open `/admin`, request a magic link, and import the current content.
5. Deploy to Vercel and add `https://your-domain/admin` to the Supabase redirect
   URLs.

The admin can add, edit, delete, reorder and publish projects; upload images;
edit profile, about, capabilities, skills, philosophy and contact copy; and read
the contact inbox. Public pages fall back to the bundled content whenever env
vars are absent or a query fails, so the site never depends on the backend to
render.

## Where to edit content

| File | Contains |
| --- | --- |
| `src/content/site.ts` | Identity, profile, hero, about, capabilities, skills, philosophy, contact links, navigation |
| `src/content/projects.ts` | Project archive and full case studies |
| `public/media/projects/<slug>/` | Cover and gallery images for a project |
| `public/media/og-cover.jpg` | Social preview image |

To add a project:

1. Add an entry to the `projects` array in `src/content/projects.ts`.
2. Put a real cover image in `public/media/projects/<slug>/cover.jpg`.
3. Add gallery entries with descriptive `alt` text.
4. Leave `githubUrl` / `liveUrl` as `null` until a real link exists.
5. Set `status` honestly: `completed-study`, `live`, `in-progress` or
   `coming-soon`. `coming-soon` renders a typographic placeholder and never
   invents an image.

The reserved archive slot lives in `site.work.reserved`; it is not a project.

## Architecture

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Stage machine (`boot` → `hello` → `site`), scroll locking, replay, page composition |
| `src/components/BootSequence.tsx` | Boot screen, typing, log and ENTER gate |
| `src/components/Hello.tsx` | Six-language greeting and curtain |
| `src/components/Hud.tsx` | Fixed navigation, live clock, scroll readout, sound and menu buttons |
| `src/components/CommandMenu.tsx` | `Ctrl/⌘ K` menu with section jumps, links and replay |
| `src/components/Work.tsx` | Project rows and desktop hover preview |
| `src/components/ProjectDialog.tsx` | Accessible case-study dialog, gallery and lightbox |
| `src/components/Sections.tsx` | About, stack, philosophy, contact and footer |
| `src/components/ContactForm.tsx` | Validated contact form with honeypot and status states |
| `src/content/SiteProvider.tsx` | Loads live content once, falls back to bundled content |
| `src/admin/` | Lazy-loaded admin bundle: login, dashboard, projects, site editor, inbox |
| `src/lib/supabase.ts` | Client created only when both env vars exist |
| `src/lib/content.ts` | Public reads, fallback rules and message submission |
| `supabase/schema.sql` | Tables, RLS, admin allow-list and storage policies |
| `src/lib/audio.ts` | Web Audio key/tick/enter sounds plus mute persistence |
| `src/styles/lab.css` | Boot, hello and homepage styling |
| `src/styles/global.css` | Base layer, backdrop, typography, sculpture and overlays |

GSAP and Lenis are used for reversible, scroll-linked reveals — animations play
both down and up. There are no particle or dissolve effects. The 3D sculpture is
progressive enhancement: it is code-split, desktop-only, pauses offscreen, caps
DPR at 1.5, and is replaced by a static CSS sculpture on mobile, with reduced
motion, or without WebGL.

## Accessibility and QA

- Skip control and Escape exit the intro; the menu and project dialogs trap
  focus, close on Escape and restore focus to their trigger.
- The site is fully keyboard reachable, and the command menu opens with
  `Ctrl/⌘ K`.
- Project images are forced to grayscale, so the colour screenshots used as
  source material never break the monochrome design.
- Lighthouse on the production preview: **Accessibility 100, Best Practices 100,
  SEO 100**. `npm audit --omit=dev` reports 0 vulnerabilities.
- Layouts were verified at 390 px, 820 px and desktop widths with no horizontal
  overflow.

## Screenshots and honesty

Every screenshot in the archive was captured from the real project running
locally or from the live public site, then cropped to remove browser chrome and
scrollbars. Case-study galleries open a keyboard-accessible enlarged viewer with
arrow-key navigation.

- **Netflix UI Clone and Seoul Spoon** — extracted from the supplied source,
  served locally and captured in Chromium.
- **ThinkEdu** — captured from the live public site `https://thinkedu.io`. Only
  publicly visible information is described.
- **Ultron** — listed as *In progress / Coming soon* with an original monochrome
  concept teaser. It is explicitly labelled as a teaser, not an interface
  screenshot.

No employer, client, award, testimonial, revenue, employment history or project
feature was invented. Demo content inside the source projects is described as
concept content and is never presented as Arya's own information.

## SEO and deployment

- Page title, description, Open Graph/Twitter metadata, Person JSON-LD, semantic
  landmarks, labels, alt text and keyboard-accessible dialogs are in place.
- `vercel.json` rewrites all paths to `index.html` so `/admin` survives hard
  refreshes, and caches hashed assets for a year.
- Because no deployment domain was supplied, the sitemap origin is configured at
  build time:

  ```bash
  SITE_URL=https://your-real-domain.example npm run build
  ```

  This writes a populated `dist/sitemap.xml` and an absolute `Sitemap:` line in
  `dist/robots.txt`. Without `SITE_URL`, the sitemap is an explicitly empty
  placeholder rather than a fabricated URL.

## Known limits

- Only ThinkEdu has a supplied public URL; links for the other entries are
  deliberately omitted.
- Source-project screenshots are desktop captures; no mobile captures were
  provided or fabricated.
- ThinkEdu's internal implementation and exact contribution scope were not
  available for inspection, so its case study only describes the public site.
- Apple's proprietary hello font cannot be bundled; Dancing Script 600 is used as
  the closest free approximation. Hindi, Japanese, Korean and Mandarin use native
  system font stacks.
- Profile details (Gujarat, diploma in IT, age, language levels) are published at
  the owner's explicit request.
