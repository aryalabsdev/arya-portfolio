import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter-tight'
import '@fontsource/dancing-script/600.css'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './styles/global.css'
import './styles/lab.css'
import App from './App'

/** The admin bundle stays out of the public page entirely. */
const AdminApp = lazy(() => import('./admin/AdminApp'))

const path = window.location.pathname.replace(/\/+$/, '')
const isAdmin = path === '/admin'

const container = document.getElementById('root')

if (container) {
  createRoot(container).render(
    <StrictMode>
      {isAdmin ? (
        <Suspense
          fallback={
            <div className="admin-auth">
              <div className="admin-auth__card">
                <p className="admin-kicker">AP / ADMIN</p>
                <h1>Loading…</h1>
              </div>
            </div>
          }
        >
          <AdminApp />
        </Suspense>
      ) : (
        <App />
      )}
    </StrictMode>,
  )
}
