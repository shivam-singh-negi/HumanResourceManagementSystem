import { NavLink, Outlet } from 'react-router-dom'

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-md px-3 py-2 text-sm font-medium transition',
          isActive
            ? 'bg-slate-900 text-white'
            : 'text-slate-700 hover:bg-slate-200 hover:text-slate-900',
        ].join(' ')
      }
      end={to === '/'}
    >
      {label}
    </NavLink>
  )
}

export function Layout() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg bg-slate-900 text-sm font-semibold text-white">
              HR
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-900">
                HRMS Lite
              </div>
              <div className="text-xs text-slate-500">
                Employee + Attendance Management
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <NavItem to="/" label="Dashboard" />
            <NavItem to="/employees" label="Employees" />
            <NavItem to="/attendance" label="Attendance" />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-slate-500">
          © {new Date().getFullYear()} HRMS Lite
        </div>
      </footer>
    </div>
  )
}

