import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminReports() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase.from('profiles').select('id, subscription_status, charity_pct, subscription_plan'),
      supabase.from('draws').select('prize_pool_total, jackpot_rollover').eq('status', 'published'),
      supabase.from('draw_entries').select('prize_amount, payout_status, match_tier'),
    ]).then(([profiles, draws, entries]) => {
      const p = profiles.data || []
      const d = draws.data || []
      const e = entries.data || []
      const active = p.filter(u => u.subscription_status === 'active')
      const monthlyRevenue = active.reduce((s, u) => s + (u.subscription_plan === 'yearly' ? 99.99/12 : 9.99), 0)
      const charityTotal = active.reduce((s, u) => s + (u.subscription_plan === 'yearly' ? 99.99/12 : 9.99) * (u.charity_pct/100), 0)
      const prizeTotal = d.reduce((s, r) => s + (r.prize_pool_total || 0), 0)
      const paidOut = e.filter(r => r.payout_status === 'paid' && r.prize_amount > 0).reduce((s, r) => s + r.prize_amount, 0)
      const pending = e.filter(r => r.payout_status === 'pending' && r.prize_amount > 0).reduce((s, r) => s + r.prize_amount, 0)
      setStats({ totalUsers: p.length, activeUsers: active.length, monthlyRevenue, charityTotal, prizeTotal, paidOut, pending, drawCount: d.length, entryCount: e.length })
      setLoading(false)
    })
  }, [])

  const cards = stats ? [
    { label: 'Total users', value: stats.totalUsers, accent: '' },
    { label: 'Active subscribers', value: stats.activeUsers, accent: 'text-brand-400' },
    { label: 'Est. monthly revenue', value: `£${stats.monthlyRevenue.toFixed(2)}`, accent: 'text-brand-400' },
    { label: 'Total charity contributed', value: `£${stats.charityTotal.toFixed(2)}`, accent: 'text-brand-300' },
    { label: 'Total prize pools', value: `£${stats.prizeTotal.toFixed(2)}`, accent: 'text-gold-400' },
    { label: 'Prizes paid out', value: `£${stats.paidOut.toFixed(2)}`, accent: '' },
    { label: 'Prizes pending', value: `£${stats.pending.toFixed(2)}`, accent: 'text-zinc-400' },
    { label: 'Draws published', value: stats.drawCount, accent: '' },
  ] : []

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Reports & analytics</h1>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-24 rounded-2xl bg-zinc-900 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map(c => (
            <div key={c.label} className="card space-y-1">
              <p className="text-xs text-zinc-500">{c.label}</p>
              <p className={`text-2xl font-bold ${c.accent || 'text-zinc-100'}`} style={{ fontFamily: 'Syne, sans-serif' }}>{c.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
