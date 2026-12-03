export function SetupNotice() {
  return (
    <div className="admin-auth">
      <div className="admin-auth__card admin-auth__card--wide">
        <p className="admin-kicker">AP / ADMIN</p>
        <h1>Admin is not connected.</h1>
        <p className="admin-auth__copy">
          The public site is working with its built-in content. To enable editing and the contact
          form, connect a Supabase project:
        </p>

        <ol className="admin-steps">
          <li>
            Create a free project at{' '}
            <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">
              supabase.com/dashboard
            </a>
            .
          </li>
          <li>
            Open <strong>SQL Editor</strong> and run the contents of{' '}
            <code>supabase/schema.sql</code>.
          </li>
          <li>
            In <strong>Authentication → Providers → Email</strong>, disable new user sign-ups. In{' '}
            <strong>Users</strong>, add your own email.
          </li>
          <li>
            Add your user to the admin table:
            <pre>{`insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com'
on conflict do nothing;`}</pre>
          </li>
          <li>
            Add the two variables to <code>.env.local</code> (local) and to your Vercel project
            (production):
            <pre>{`VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key`}</pre>
          </li>
          <li>
            Restart the dev server or redeploy, then open <code>/admin</code> again.
          </li>
        </ol>

        <p className="admin-auth__copy">
          Full instructions, including the exact Supabase redirect URLs, are in{' '}
          <code>README-ADMIN.md</code>.
        </p>

        <a className="admin-textlink" href="/">
          ← Back to the site
        </a>
      </div>
    </div>
  )
}
