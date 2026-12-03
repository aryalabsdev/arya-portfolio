# BRIEF — Arya Parekh / Monochrome Lab Portfolio

Approved scope: the detailed user brief plus the follow-up decisions (no BYEOL or
OpenJarvis entries; Ultron is an honest "In progress / Coming soon" project entry;
real contact details supplied by Arya).

## Current direction (supersedes the sections below where they differ)

The portfolio was rebuilt as a **lab-style monochrome experience** rather than a
conventional cinematic scroll page:

- A black boot screen with a live clock, terminal log, synthesized typing and a
  typed `Arya Parekh`, followed by an ENTER gate.
- An Apple first-boot-style `hello` in white script on black, then the greeting in
  Hindi, Japanese, Korean, Mandarin and French (Gujarati excluded), then the
  homepage. The sequence replays on every refresh and has a skip control.
- A homepage framed by a fixed technical HUD: oversized hero, terminal about,
  tabbed capabilities, project archive with hover previews, philosophy spread,
  contact and footer. `Ctrl/⌘ K` opens a command menu.
- Custom cursor, ticker, live session code, scroll percentage and a synthesized
  sound toggle. Audio stays optional and muted state is remembered.
- Strict monochrome palette (`#080808`, `#101010`, `#FFFFFF`, `#F3F3F0`,
  `#888888`, `#292929`), no gradients, emojis, colour accents or generic SaaS
  styling. Project screenshots are displayed in grayscale.
- Scroll-reveal animations remain reversible in both directions; there are no
  particle or dissolve effects.

Everything below about honest content, project scope, accessibility, SEO and the
"never modify `TodoApp/` or `Ultron/`" rule still applies.


## Goal
Build a production-quality, long-lived personal portfolio for Arya Parekh: a pure
monochrome, cinematic scroll experience with a lightweight procedural 3D scene,
editorial typography, honest case studies based on real supplied projects, and a
centralised content structure that can grow for years.

## In scope
- Vite + React + TypeScript single-page portfolio in its own `Portfolio/` folder.
  Existing `TodoApp/` and `Ultron/` folders are never modified.
- Cinematic desktop scroll: Lenis smooth scroll + GSAP ScrollTrigger reveals,
  split-text masks, parallax, controlled section transitions.
- Lazy-loaded React Three Fiber scene (procedural architectural portal, no external
  model/texture files): pointer + scroll reactive camera/object motion.
- Static CSS fallback when WebGL is unavailable, on mobile, or with reduced motion.
- Sections: hero, about, capabilities, skills, project archive, philosophy,
  contact, footer. The former Experiments / "Things worth trying" section was
  removed at the owner's request. Accessible sticky nav with mobile menu.
- Case-study overlay for each project with overview, motivation, what was built,
  verified features, stack, real screenshots, challenges, status, future work.
- Projects: Netflix UI Clone and Seoul Spoon (captured from the supplied ZIP),
  ThinkEdu (captured from the live public site), plus Ultron as a sealed
  "In progress / Coming soon" entry with an original concept teaser that is
  explicitly labelled as not an interface screenshot. The Study Cafe To-Do App
  was removed at the owner's request. One clearly labelled reserved slot for
  future work.
- A scroll-driven, fixed architectural backdrop (hairlines, rings, beam,
  direction-change sweep and progress rule) adds continuous, reversible motion
  through the whole page without WebGL. Text masks and section headers also
  reverse when scrolling back up. Two large wireframe entities drift and rotate
  with the scroll in the background. The former scroll-up particle dissolve and
  dust burst were removed at the owner's request.
- An Apple-style intro plays on every page load. The current flow is the boot
  screen → typed name → ENTER → handwritten `hello` → five further greetings
  (Hindi, Japanese, Korean, Mandarin, French; Gujarati excluded by request) →
  homepage. It is timer-driven, has a skip control and Escape exit, and honours
  reduced motion. See "Current direction" above.
- About now includes an explicit profile (Gujarat, diploma in IT, age, language
  fluency/learning status), and a dedicated Skills section covers Microsoft
  Office tools, languages and development tools.
- Project screenshots are cropped without browser scrollbars; gallery images
  open an enlarged viewer, and ThinkEdu's archive row links directly to
  https://thinkedu.io.
- Central content files: `src/content/site.ts`, `src/content/projects.ts`.
  Adding a project requires only a new data entry plus media folder.
- SEO: titles, descriptions, Open Graph, semantic landmarks, keyboard access,
  image alt text, robots.txt, build-time sitemap from `SITE_URL`.

## Out of scope
- Invented employers, clients, awards, testimonials, revenue, project features or
  project screenshots.
- BYEOL / OpenJarvis entries (explicitly excluded by the user).
- Admin dashboard, paid services, cloud CMS, analytics, tracking.
- Publishing/deployment (local repository is the deliverable).

## Tech stack
- React 19, TypeScript, Vite 8 (matching locally installed tooling).
- GSAP + ScrollTrigger, Lenis.
- three + @react-three/fiber (no heavy helper libraries; no external 3D assets).
- Plain CSS design system + locally installed OFL fonts (Inter Tight, Instrument
  Serif, JetBrains Mono, Dancing Script).
- No Tailwind, no UI kit, no component copy-paste from template sites.

## Acceptance criteria
1. `npm install` and `npm run build` complete with no errors.
2. `npm run dev` serves the site; the boot screen reaches ENTER, the six
   greetings play, and the homepage shows the lab HUD with the hero name
   "ARYA PAREKH" and the supporting line from the brief.
3. All nav links scroll to their sections; keyboard focus and Escape close the
   project overlay, command menu and mobile menu.
4. Four real project case studies open with genuine captured screenshots; Ultron
   is visibly marked in progress / coming soon and has no fake visuals.
5. Contact links point only to the user-supplied email, GitHub and LinkedIn URLs.
6. Layout verified at desktop, tablet and mobile widths; no horizontal overflow.
7. With reduced motion or WebGL unavailable, content is complete and the static
   fallback renders; no console errors in either mode.
8. `npm audit --omit=dev` has no high/critical findings; no secrets in the repo.

## Risks and assumptions
- Screenshots come from locally running the supplied source; where a project has a
  demo-only form or placeholder content, that is described honestly.
- Sitemap needs a real deployment origin; it is generated from `SITE_URL` at build
  time and documented rather than inventing a domain.
- 3D is desktop-only by design to protect performance on ordinary hardware.

## Milestones
- M1 Structure + content model + genuine screenshot capture.
- M2 Design system + static sections (all content, accessible, responsive).
- M3 Motion: Lenis, GSAP reveals, split text, parallax.
- M4 Lazy 3D scene + WebGL/reduced-motion/mobile fallbacks.
- M5 Project overlay + case studies (experiments section later removed).
- M6 SEO, sitemap, build, browser QA, fixes and final report.

## Revision: Admin panel + contact form (approved)

### Goal
Add a working contact form and a private `/admin` panel so Arya can edit the
live content, add projects, add skills and read messages, using Supabase.

### In scope
- Contact form in the CONTACT section above the footer: name, email, optional
  subject, message; saves to the admin inbox.
- Supabase Postgres for content, projects and messages; Storage for images.
- Admin panel: projects CRUD + reorder + publish/hide + image upload; skills and
  capabilities; profile/about/philosophy; contact links; messages inbox.
- Magic-link login. Public signup disabled; `public.admins` allow-list plus RLS.
- Bundled content remains the fallback when Supabase is not configured or a
  request fails; the form and admin show a setup notice instead of crashing.
- "Seed from current content" action for the four existing projects and copy.
- `supabase/schema.sql`, `.env.example`, Vercel SPA rewrite and setup docs.

### Out of scope
- Creating the user's Supabase or Vercel accounts.
- Email notifications, multi-user roles, rich-text editing, analytics.
- Redesigning the public site or touching `TodoApp/` / `Ultron/`.

### Tech stack
- Existing React 19 + TypeScript + Vite, plus `@supabase/supabase-js`.
- Supabase Auth (magic link), Postgres (RLS), Storage.
- Vercel static hosting with `vercel.json` SPA rewrite.

### Data model
- `site_content` — one JSON row merged over the bundled content.
- `projects` — text fields, links, technologies, images, case study, order,
  published flag.
- `messages` — name, email, subject, message, read, created_at.
- Storage bucket `project-media` (public read, admin write).
- `admins` allow-list + `is_admin()` used by every write policy.

### Acceptance criteria
1. Without Supabase env vars, `npm run build` passes, the site renders bundled
   content, and the form/admin show setup notices with no console errors.
2. With Supabase configured, `/admin` sends a magic link; only the allowed admin
   loads the panel and signed-out users see the login screen.
3. Admin can add, edit, reorder, hide and delete a project, upload an image, and
   see the change on the homepage after refresh.
4. Admin can edit skills/capabilities, profile/about and contact links, and see
   the changes after refresh.
5. The contact form validates required fields and email format, shows success and
   error states, and inserts exactly one row; the honeypot blocks bots.
6. Messages inbox lists newest first and supports mark-read and delete.
7. Anonymous users can insert a message but cannot read messages or write
   content; only the authenticated admin can.
8. No keys or passwords in the repo; `.env.example` holds placeholders only.
9. Layouts verified at 390px, 820px and desktop; admin and form are keyboard
   accessible and Lighthouse accessibility is at least 95.
10. `npm run build` and `npm audit --omit=dev` are clean.

### Milestones
- A1 Schema, Supabase client, env handling, content fallback layer.
- A2 Public site reads live content; contact form.
- A3 Admin shell, magic-link login, protected layout.
- A4 Projects CRUD + image upload.
- A5 Skills/capabilities, profile/about, links editors.
- A6 Messages inbox + seed-from-current-content.
- A7 Docs, Vercel config, security pass, build/QA.

### Risks and assumptions
- Arya must create the Supabase project, run the schema, create the admin user and
  set env vars; these steps are documented and no keys are shared in chat.
- The form stores messages; it does not send email notifications.
- Admin changes need internet; offline visitors see bundled content.
- New uploads live in Storage; the four existing images stay in `public/`.
- The admin route is not linked in the public navigation.

