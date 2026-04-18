import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminUsers() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')

  useEffect(() => { fetchUsers() }, [])

  const fetchUsers = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('profiles')
      .select('*, charities(name)')
      .order('created_at', { ascending: false })
    setUsers(data || [])
    setLoading(false)
  }

  const toggleRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin'
    await supabase.from('profiles').update({ role: newRole }).eq('id', user.id)
    await fetchUsers()
  }

  const filtered = users.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.id.toLowerCase().includes(search.toLowerCase())
  )

  const stats = {
    total: users.length,
    active: users.filter(u => u.subscription_status === 'active').length,
    admins: users.filter(u => u.role === 'admin').length,
  }

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Users</h1>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total users', value: stats.total },
          { label: 'Active subscribers', value: stats.active, accent: 'text-brand-400' },
          { label: 'Admins', value: stats.admins, accent: 'text-gold-400' },
        ].map(s => (
          <div key={s.label} className="card">
            <p className="text-xs text-zinc-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.accent || 'text-zinc-100'}`} style={{ fontFamily: 'Syne, sans-serif' }}>{s.value}</p>
          </div>
        ))}
      </div>

      <input className="input max-w-sm" placeholder="Search by name or ID…" value={search} onChange={e => setSearch(e.target.value)} />

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800">
              <th className="text-left px-5 py-3 text-xs text-zinc-500 font-medium">User</th>
              <th className="text-left px-5 py-3 text-xs text-zinc-500 font-medium">Status</th>
              <th className="text-left px-5 py-3 text-xs text-zinc-500 font-medium">Plan</th>
              <th className="text-left px-5 py-3 text-xs text-zinc-500 font-medium">Charity</th>
              <th className="text-left px-5 py-3 text-xs text-zinc-500 font-medium">Role</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-5 py-4"><div className="h-4 bg-zinc-800 rounded animate-pulse" /></td></tr>
              ))
            ) : filtered.map(u => (
              <tr key={u.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                <td className="px-5 py-4">
                  <p className="font-medium text-zinc-200">{u.full_name || 'Unnamed'}</p>
                  <p className="text-xs text-zinc-600 font-mono">{u.id.slice(0, 8)}…</p>
                </td>
                <td className="px-5 py-4">
                  <span className={u.subscription_status === 'active' ? 'badge-active' : 'badge-inactive'}>
                    {u.subscription_status || 'inactive'}
                  </span>
                </td>
                <td className="px-5 py-4 text-zinc-400 capitalize">{u.subscription_plan || '—'}</td>
                <td className="px-5 py-4 text-zinc-400">{u.charities?.name || '—'}</td>
                <td className="px-5 py-4">
                  <span className={u.role === 'admin' ? 'badge-gold' : 'badge-inactive'}>{u.role || 'user'}</span>
                </td>
                <td className="px-5 py-4 text-right">
                  <button onClick={() => toggleRole(u)} className="btn-ghost text-xs px-3 py-1.5">
                    {u.role === 'admin' ? 'Demote' : 'Make admin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && !loading && (
          <p className="text-zinc-600 text-sm p-8 text-center">No users found</p>
        )}
      </div>
    </div>
  )
}
