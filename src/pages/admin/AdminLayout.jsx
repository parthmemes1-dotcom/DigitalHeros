import { NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/admin/users',     label: 'Users',     icon: '👥' },
  { to: '/admin/draw',      label: 'Draw',      icon: '🎰' },
  { to: '/admin/charities', label: 'Charities', icon: '💚' },
  { to: '/admin/winners',   label: 'Winners',   icon: '🏆' },
  { to: '/admin/reports',   label: 'Reports',   icon: '📊' },
]

export default function AdminLayout() {
  return (
    <div className="min-h-screen pt-16 flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-zinc-800 bg-zinc-950 fixed top-16 bottom-0 left-0 flex flex-col">
        <div className="p-4 border-b border-zinc-800">
          <p className="text-xs text-zinc-600 uppercase tracking-widest">Admin panel</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors
                ${isActive ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}`
              }
            >
              <span>{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-zinc-800">
          <NavLink to="/dashboard" className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors">← Back to app</NavLink>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-56 min-h-screen">
        <Outlet />
      </main>
    </div>
  )
}
