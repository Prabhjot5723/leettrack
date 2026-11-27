import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

// Left menu. Uses theme colours only, so it follows light / dark mode.
const icon = (d) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const ICONS = {
  dashboard: icon(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>),
  questions: icon(<><path d="M9 6h12M9 12h12M9 18h12" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>),
  progress: icon(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>),
  profile: icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
}
const LINKS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/questions', label: 'Questions', icon: 'questions' },
  { to: '/progress', label: 'Progress', icon: 'progress' },
  { to: '/profile', label: 'Profile', icon: 'profile' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const name = user?.username || user?.name || ''
  const shown = name ? name.charAt(0).toUpperCase() + name.slice(1) : ''

  return (
    <>
      <aside className="hidden md:flex w-56 shrink-0 flex-col sticky top-0 h-screen bg-base-card border-r border-base-border">
        <div className="flex items-center gap-2.5 px-4 py-4">
          <span className="grid place-items-center w-7 h-7 rounded-lg bg-accent text-white text-xs font-bold">{'{}'}</span>
          <span className="font-semibold text-ink">LeetTrack</span>
        </div>
        <nav className="flex-1 px-2 pt-2 space-y-1">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ' +
                (isActive
                  ? 'bg-accent-muted text-accent font-medium'
                  : 'text-ink-muted hover:text-ink hover:bg-base')
              }
            >
              {ICONS[l.icon]}
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-base-border px-4 py-4 text-sm">
          <p className="text-ink-faint text-xs">Signed in as</p>
          <p className="text-ink font-medium mt-0.5 truncate">{shown}</p>
          <button type="button" onClick={logout} className="mt-3 text-xs text-ink-muted underline hover:text-ink">
            Log out
          </button>
        </div>
      </aside>

      {/* phone: bottom bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex bg-base-card border-t border-base-border">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              'flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] ' +
              (isActive ? 'text-accent' : 'text-ink-muted')
            }
          >
            {ICONS[l.icon]}
            {l.label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
