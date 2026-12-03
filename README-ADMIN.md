# Admin + contact form setup

The site works with no backend. Everything in `src/content/` is bundled and is
shown when Supabase is not configured. This guide switches on the live backend:
the contact inbox and the private editor at `/admin`.

You only need a free Supabase account and a free Vercel account. No credit card
is required for either at the time of writing.

> **Security in one line:** the Supabase anon key is public and safe to ship.
> Row Level Security in `supabase/schema.sql` is the actual boundary. Never put
> the `service_role` key in this project or in Vercel.

---

## 1. Create the Supabase project

1. Open <https://supabase.com/dashboard> and sign in.
2. Choose **New project**.
3. Pick an organisation, a project name (for example `arya-portfolio`), a strong
   database password (store it in a password manager), and the region closest to
   you.
4. Wait for provisioning to finish.

Direct link after login: <https://supabase.com/dashboard/projects>

## 2. Run the schema

1. In the project, open **SQL Editor** from the left sidebar.
2. Choose **New query**.
3. Open `supabase/schema.sql` from this repository, copy the whole file, paste it
   into the editor and press **Run**.
4. It should finish without errors. It creates:
   - `public.admins` — the allow-list of people who may edit.
   - `public.is_admin()` — the function every write policy uses.
   - `public.site_content` — one JSON row containing edited site copy.
   - `public.projects` — project entries.
   - `public.messages` — contact form submissions.
   - the public `project-media` storage bucket and its policies.
5. The file is idempotent: running it again is safe and will not delete content.

Direct link: <https://supabase.com/dashboard/project/_/sql/new>

## 3. Turn off public sign-ups

Public sign-up would let strangers create accounts. The admin allow-list would
still block them from editing, but there is no reason to allow the accounts.

1. Open **Authentication → Providers** (or **Sign In / Providers**).
2. Open the **Email** provider.
3. Keep **Enable Email provider** on.
4. Turn **Allow new users to sign up** off.
5. Save.

Direct link: <https://supabase.com/dashboard/project/_/auth/providers>

## 4. Create your admin user

1. Open **Authentication → Users**.
2. Choose **Add user → Create new user**.
3. Enter your own email address and a strong password. Confirm the user
   (auto-confirm / email confirmed) so magic links work immediately.
4. Copy the user's UUID, or use the SQL below.

Direct link: <https://supabase.com/dashboard/project/_/auth/users>

## 5. Allow that user to edit

In **SQL Editor**, run this with **your** email address:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com'
on conflict do nothing;
```

Verify:

```sql
select a.user_id, u.email
from public.admins a
join auth.users u on u.id = a.user_id;
```

If the second query returns your email, you are the admin. If it returns nothing,
the email did not match a user — check step 4.

## 6. Configure auth redirect URLs

Magic links must be allowed to return to `/admin`.

1. Open **Authentication → URL Configuration**.
2. Set **Site URL** to your production root, for example
   `https://your-project.vercel.app`.
3. Under **Redirect URLs**, add every origin you use, exactly:

   ```
   http://localhost:5173/admin
   https://your-project.vercel.app/admin
   https://your-domain.example/admin
   ```

   Add the custom domain only when you have one. Preview deployments
   (`https://<deployment>.vercel.app/admin`) need their own entry if you want to
   sign in there; production is usually enough.
4. Save.

Direct link: <https://supabase.com/dashboard/project/_/auth/url-configuration>

The app sends `emailRedirectTo: window.location.origin + '/admin'`, so a missing
entry here is the usual cause of a link that lands on the homepage or fails.

## 7. Add the two environment variables locally

1. In Supabase, open **Project Settings → API** (or **API Keys**).
2. Copy **Project URL** and the **anon / public** key. Do not copy
   `service_role`.
3. In the `Portfolio` folder, create `.env.local` (it is git-ignored):

   ```bash
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```

   `.env.example` contains the same keys with placeholders.
4. Stop and restart `npm run dev`. Vite only reads env files at startup.

Direct link: <https://supabase.com/dashboard/project/_/settings/api>

## 8. Sign in and import your current content

1. Open <http://127.0.0.1:5173/admin>.
2. Enter the admin email from step 4 and choose **Send sign-in link**.
3. Open the email and follow the link. It returns to `/admin` and signs you in.
4. On **Overview**, choose **Import current content**. This copies the four
   bundled projects and the current site copy into the database.
   - It only fills empty areas. Running it twice will not duplicate projects or
     overwrite edited copy.
5. Edit a field, save, refresh the public site, and confirm the change appears.
6. Send a test message from the public contact form and confirm it appears under
   **Messages**.

The import is optional. You can start from an empty archive and add projects by
hand instead.

## 9. Deploy to Vercel

1. Push this folder to a Git repository (GitHub, GitLab or Bitbucket), or use the
   Vercel CLI. The repository has no remote yet.
2. Open <https://vercel.com/new>, import the repository, and select the
   `Portfolio` directory if the repository contains other folders.
3. Use these settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Install command:** `npm install`
4. Under **Environment Variables**, add both variables for **Production**,
   **Preview** and **Development**:

   ```
   VITE_SUPABASE_URL
   VITE_SUPABASE_ANON_KEY
   ```

   Use the same public URL and anon key as `.env.local`.
5. Deploy.
6. Copy the production URL, then go back to Supabase **Authentication → URL
   Configuration** and add `https://<your-production-domain>/admin` to the
   redirect list. Update **Site URL** too if needed.
7. Open `https://<your-production-domain>/admin` and sign in again.

`vercel.json` already rewrites every path to `index.html`, so `/admin` works on a
hard refresh and deep link. It also sets a long cache on hashed assets.

Direct links: <https://vercel.com/new> · <https://vercel.com/dashboard>

### Optional: custom domain

Add the domain in **Vercel → Project → Settings → Domains**, then add
`https://your-domain.example/admin` to the Supabase redirect list. Magic links
will not work on the new domain until you do.

## 10. What each admin screen does

| Screen | What you can change |
| --- | --- |
| **Overview** | Import bundled content, see counts and the import state |
| **Projects** | Add, edit, delete, reorder, publish/hide; upload cover and gallery images; edit the full case study |
| **Site content** | Name, hero support line, about and profile text, capabilities, skills, philosophy, contact copy, email, GitHub and LinkedIn |
| **Messages** | Read, mark read/unread, reply by email, delete |

Notes:

- There is **no autosave**. Use the save button at the bottom of each editor.
- Public pages read content once at page load. Refresh to see saved edits.
- Images upload to the public `project-media` bucket, maximum 5 MB each. Uploads
  require the signed-in admin; public visitors can only read.
- Multi-line list fields use **one item per line**.
- **Advanced JSON** on the site editor exposes fields not shown in the form. Use
  it carefully; the form and JSON edit the same object.
- Hidden projects remain in the database and in the admin list, but not on the
  homepage.

## Data model

```
site_content (id = 'main', content jsonb)
  └─ merged key-by-key over src/content/site.ts

projects (rows)
  ├─ published = true → shown on the homepage in sort_order
  └─ case_study jsonb → dialog content

messages (rows)
  └─ anon INSERT only, read = false; admin SELECT/UPDATE/DELETE
```

Public read fallbacks:

| Situation | Result |
| --- | --- |
| No env vars | Bundled content, form shows a setup note |
| Query fails / schema missing | Bundled content, console warning in development |
| Configured and empty `site_content` | Bundled copy |
| Configured and empty `projects` | Empty archive (deliberate) |

## Security checklist

- [ ] `service_role` key is **not** in `.env.local`, Vercel, or any source file.
- [ ] Public sign-ups are disabled in Supabase.
- [ ] `public.admins` contains only your user.
- [ ] RLS is enabled on every table (the schema does this).
- [ ] The `project-media` bucket is public for reads only; writes require admin.
- [ ] `.env.local` stays ignored by Git.
- [ ] Magic-link redirect URLs list only your own domains.

The anon key is designed to be shipped to browsers. If you ever suspect the
`service_role` key leaked, rotate it immediately in Supabase **Project Settings →
API**.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `/admin` says **Admin is not connected** | `VITE_SUPABASE_*` missing in the running environment. Restart the dev server or redeploy after adding them. |
| **Not authorised** after sign-in | The user exists but is not in `public.admins`. Run step 5 and refresh. |
| No sign-in email arrives | Check spam. Confirm the user exists and sign-ups being off did not block creation. Supabase rate-limits repeated magic links; wait a minute. |
| Link opens the homepage, or `code`/`token` error | The exact `/admin` URL is missing from **Redirect URLs**, or **Site URL** is wrong. Add it, then request a new link. |
| `permission denied for table …` | The schema was not run, or the signed-in user is not in `public.admins`. Re-run `schema.sql`; it is idempotent. |
| Contact form says **FORM OFFLINE** | Env vars are missing or the page was built without them. Rebuild/redeploy. |
| Contact form fails after sending | Check the SQL editor for the `messages` table and its check constraints. The error text is in the browser console in development. |
| Image upload fails | Confirm you are signed in as an admin, the file is an image under 5 MB, and the `project-media` bucket exists. |
| `/admin` 404s on Vercel | `vercel.json` is missing from the deployment root, or the project root directory is wrong. Redeploy with the file present. |
| Vercel build cannot find env vars | Add them to the correct environment (Production/Preview) and redeploy; Vite inlines them at build time. |
| Old content still shows | The public page reads once per load. Refresh; if it persists, check that the save succeeded and the row has `id = 'main'`. |

## Verification status

The public fallback path, contact form states, admin shell, editors, CRUD code
and production build were checked locally **without** a provisioned Supabase
project. Live database reads/writes, magic-link delivery, storage uploads and
Vercel deployment require the account steps above and were not executed here.
