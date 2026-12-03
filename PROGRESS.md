# Progress

- [x] Inspect repository and supplied ZIP
- [x] Clarify project set and contact details with user
- [x] Write brief and acceptance criteria
- [x] M1 Structure + content model + genuine screenshot capture
- [x] M2 Design system + static sections
- [x] M3 Motion (Lenis, GSAP, split text, backdrop)
- [x] M4 Lazy 3D scene + fallbacks
- [x] M5 Project overlay + case studies
- [x] M6 SEO, build, browser QA, fixes, final report
- [x] Revision: remove Study Cafe To-Do App
- [x] Revision: add ThinkEdu from live site; sealed Ultron teaser
- [x] Revision: profile details + dedicated Skills section
- [x] Revision: reversible animations, cropped screenshots, lightbox, live link
- [x] Revision: remove Experiments section and ThinkCafe project
- [x] Revision: remove scroll-up particle dissolve and dust burst
- [x] Revision: keep drifting wireframe background entities
- [x] Revision: intro plays on every refresh
- [x] Revision: replace the old cinematic intro with a black boot screen + typed
      name + ENTER gate and an Apple-style six-language `hello`
- [x] Revision: rebuild the homepage as a lab-style layout with fixed HUD,
      command menu, ticker, hover previews and custom cursor
- [x] Revision: synthesized Web Audio feedback with a persisted mute toggle
- [x] Revision: force project imagery to grayscale so colour captures never break
      the monochrome rule
- [x] Revision: clear the work preview on scroll, make the command menu fit on
      desktop and mobile, remove the colliding hero axis ornament
- [x] Revision: raise all muted text to a WCAG AA contrast ratio

## Verification log (final)

- `npm run build` — type-check and Vite build pass (Three.js chunk warning only).
- `npm audit --omit=dev` — 0 vulnerabilities.
- Lighthouse on the production preview — **Accessibility 100, Best Practices 100,
  SEO 100**.
- Boot: full-screen click unlocks audio, the log and typing complete, ENTER opens
  the greeting; `SKIP` works from the first frame and `Escape` exits.
- Hello: all six languages observed in order (EN → HI → JA → KO → ZH → FR), body
  scroll stays locked, the curtain lifts and focus moves to `main`.
- Reload always starts at scroll 0 with the boot screen; replay from the footer
  resets the stage and returns to the top.
- Command menu opens from the HUD button and `Ctrl/⌘ K`, traps focus, closes on
  Escape and unlocks the page; all nine commands fit without scrolling at desktop
  and at 390 px.
- Work rows: hover preview appears above 900 px and is hidden on scroll; each of
  the four dialogs opens, the gallery lightbox works with Escape, and focus
  returns to the trigger.
- Links: ThinkEdu opens `https://thinkedu.io` in a new tab; contact links are
  limited to the supplied email, GitHub and LinkedIn. No console errors.
- Active HUD section tracks scrolling, including PHILOSOPHY and CONTACT; the
  footer clears the fixed bottom HUD at 100% scroll.
- 390 px and 820 px layouts checked with a temporary iframe harness: no
  horizontal overflow, HUD/nav, hero, tabs, rows, contact and footer all render.

### Test harness note

The automation browser used for this session renders at roughly 3 frames per
second, so the animation clock advances in large jumps and mid-animation
screenshots can lag. Sequence state, focus, layout boxes, computed styles and
final rendered frames were verified through DOM inspection and screenshots;
60 fps smoothness could not be measured there.

## Admin panel + contact form

- [x] A1 Schema, Supabase client, env handling, content fallback layer
- [x] A2 Public site reads live content; contact form
- [x] A3 Admin shell, magic-link login, protected layout
- [x] A4 Projects CRUD + image upload
- [x] A5 Skills/capabilities, profile/about, links editors
- [x] A6 Messages inbox + seed-from-current-content
- [x] A7 Docs, Vercel config, security pass, build/QA

### A1 verification

- `npm install @supabase/supabase-js` — added 9 packages, 0 vulnerabilities.
- `npm run build` — type-check and Vite build pass.
- `supabase/schema.sql` includes tables, constraints, indexes, updated-at
  triggers, RLS for `site_content` / `projects` / `messages`, the `admins`
  allow-list, `is_admin()` and the `project-media` storage policies.
- `.env.example` contains placeholders only; `.gitignore` keeps `.env.*` ignored
  while allowing the example file.
- Public reads fall back to bundled content when env vars are missing or a query
  fails; a configured-but-empty projects table correctly returns no projects.

### A2–A7 verification

- `src/content/SiteProvider.tsx` feeds `useSite()` / `useProjects()` to the boot
  screen, HUD, hero, about, stack, work, philosophy, contact, footer, command menu
  and project dialog. Bundled content renders first paint; live content replaces
  it when available.
- `ContactForm` validates client-side, includes a honeypot, and exposes idle,
  sending, success and error states. Without Supabase it disables submit and
  offers the email address instead.
- `/admin` is a lazy-loaded route selected in `src/main.tsx`; the public bundle
  does not import the admin code. `/admin` is not linked from public navigation.
- Admin auth uses Supabase magic links (`shouldCreateUser: false`) and verifies
  `public.is_admin()` before loading any editor.
- Projects: list, add, edit, delete, reorder, publish/hide, cover and gallery
  upload to `project-media`, full case-study fields, URL validation.
- Site content: name, hero, about/profile, capabilities, skills, philosophy,
  contact copy, email, GitHub and LinkedIn, plus an advanced JSON escape hatch.
- Messages: inbox with unread state, mark read/unread, mailto reply and delete.
- Overview seed imports the four bundled projects and the default site copy only
  when those areas are empty.
- `README-ADMIN.md` documents Supabase, auth redirects, Vercel env vars and
  troubleshooting; `vercel.json` adds the SPA rewrite and asset caching.
- `npm run build` passes; `npm audit --omit=dev` reports 0 vulnerabilities.

### Verification limit

No Supabase project or Vercel account was available in this session. Live
database reads/writes, magic-link delivery, storage uploads and production
deployment were not executed. The fallback path, setup notice, admin login
screen, editor rendering and build were verified locally.

