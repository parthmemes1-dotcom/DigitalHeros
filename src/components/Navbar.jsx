import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

const Logo = () => (
  <Link to="/" className="flex items-center gap-2.5">
    <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
      <span className="text-white font-bold text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>DH</span>
    </div>
    <span className="font-bold text-zinc-100 tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
      Digital Heroes
    </span>
  </Link>
)

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const activeClass = 'text-zinc-100 font-medium'
  const inactiveClass = 'text-zinc-400 hover:text-zinc-200'

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
      <div className="page-container">
        <div className="flex items-center justify-between h-16">
          <Logo />

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            <NavLink to="/charities" className={({ isActive }) => isActive ? activeClass : inactiveClass + ' transition-colors'}>
              Charities
            </NavLink>
            {user && (
              <>
                <NavLink to="/dashboard" className={({ isActive }) => isActive ? activeClass : inactiveClass + ' transition-colors'}>
                  Dashboard
                </NavLink>
                <NavLink to="/scores" className={({ isActive }) => isActive ? activeClass : inactiveClass + ' transition-colors'}>
                  Scores
                </NavLink>
                <NavLink to="/draws" className={({ isActive }) => isActive ? activeClass : inactiveClass + ' transition-colors'}>
                  Draws
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin/users" className={({ isActive }) =>
                    (isActive ? activeClass : inactiveClass) + ' transition-colors text-gold-400 hover:text-gold-300'
                  }>
                    Admin
                  </NavLink>
                )}
              </>
            )}
          </nav>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/settings" className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 text-xs font-semibold">
                    {profile?.full_name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <span>{profile?.full_name?.split(' ')[0] ?? 'Account'}</span>
                </Link>
                <button onClick={handleSignOut} className="btn-ghost text-sm">
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
                <Link to="/register" className="btn-primary text-sm px-4 py-2">Get started</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 text-zinc-400 hover:text-zinc-100"
            onClick={() => setMobileOpen(v => !v)}
            aria-label="Toggle menu"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={`block h-0.5 bg-current transition-all ${mobileOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
              <span className={`block h-0.5 bg-current transition-all ${mobileOpen ? 'opacity-0' : ''}`} />
              <span className={`block h-0.5 bg-current transition-all ${mobileOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
            </div>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-zinc-800 py-4 space-y-3 animate-fade-in">
            <NavLink to="/charities" onClick={() => setMobileOpen(false)} className="block text-sm text-zinc-400 hover:text-zinc-100 py-1">Charities</NavLink>
            {user ? (
              <>
                <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className="block text-sm text-zinc-400 hover:text-zinc-100 py-1">Dashboard</NavLink>
                <NavLink to="/scores" onClick={() => setMobileOpen(false)} className="block text-sm text-zinc-400 hover:text-zinc-100 py-1">Scores</NavLink>
                <NavLink to="/draws" onClick={() => setMobileOpen(false)} className="block text-sm text-zinc-400 hover:text-zinc-100 py-1">Draws</NavLink>
                {isAdmin && <NavLink to="/admin/users" onClick={() => setMobileOpen(false)} className="block text-sm text-gold-400 py-1">Admin</NavLink>}
                <button onClick={handleSignOut} className="block text-sm text-zinc-500 hover:text-zinc-300 py-1">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block text-sm text-zinc-400 hover:text-zinc-100 py-1">Sign in</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="block text-sm text-brand-400 py-1">Get started →</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
