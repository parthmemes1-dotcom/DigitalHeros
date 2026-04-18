import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useScores } from '@/hooks/useScores'
import { useDraw } from '@/hooks/useDraw'
import { supabase } from '@/lib/supabase'

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="card space-y-1">
      <p className="text-xs text-zinc-500 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-bold ${accent || 'text-zinc-100'}`} style={{ fontFamily: 'Syne, sans-serif' }}>{value}</p>
      {sub && <p className="text-xs text-zinc-500">{sub}</p>}
    </div>
  )
}

function ScorePip({ score }) {
  const color = score >= 36 ? 'bg-brand-500' : score >= 28 ? 'bg-brand-600' : score >= 20 ? 'bg-zinc-600' : 'bg-zinc-700'
  return (
    <div className={`flex flex-col items-center gap-1 flex-1`}>
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
        <span className="text-sm font-bold text-white">{score.score}</span>
      </div>
      <span className="text-xs text-zinc-500">{new Date(score.played_on).toLocaleDateString('en-GB', { day:'numeric', month:'short' })}</span>
    </div>
  )
}

export default function Dashboard() {
  const { user, profile } = useAuth()
  const { scores, loading: scoresLoading } = useScores()
  const { getLatestDraw, draws, loading: drawLoading } = useDraw()
  const [winnings, setWinnings] = useState({ total: 0, pending: 0 })
  const [drawEntries, setDrawEntries] = useState([])

  const latestDraw = getLatestDraw()

  useEffect(() => {
    if (!user) return
    supabase
      .from('draw_entries')
      .select('prize_amount, payout_status, match_tier')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (!data) return
        const total = data.reduce((s, e) => s + (e.prize_amount || 0), 0)
        const pending = data.filter(e => e.payout_status === 'pending' && e.prize_amount > 0).reduce((s, e) => s + e.prize_amount, 0)
        setWinnings({ total, pending })
        setDrawEntries(data)
      })
  }, [user])

  const renewalDate = profile?.subscription_renewal
    ? new Date(profile.subscription_renewal).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  const subStatusColor = {
    active: 'text-brand-400',
    inactive: 'text-zinc-500',
    lapsed: 'text-red-400',
  }[profile?.subscription_status] || 'text-zinc-500'

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="page-container space-y-8">

        {/* Header */}
        <div className="animate-fade-up">
          <h1 className="text-3xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>
            Hey, {profile?.full_name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-zinc-400 mt-1">Here's your overview for this month.</p>
        </div>

        {/* Subscription banner if not active */}
        {profile?.subscription_status !== 'active' && (
          <div className="animate-fade-up stagger-1 p-4 rounded-2xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-between gap-4">
            <div>
              <p className="text-gold-400 font-medium text-sm">You're not subscribed yet</p>
              <p className="text-zinc-400 text-sm mt-0.5">Subscribe to enter monthly draws and support charity.</p>
            </div>
            <Link to="/subscribe" className="btn-primary shrink-0 text-sm px-4 py-2">Subscribe now</Link>
          </div>
        )}

        {/* Stat grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-up stagger-2">
          <StatCard
            label="Subscription"
            value={profile?.subscription_status || '—'}
            sub={renewalDate ? `Renews ${renewalDate}` : 'Not active'}
            accent={subStatusColor}
          />
          <StatCard
            label="Total won"
            value={`£${winnings.total.toFixed(2)}`}
            sub={winnings.pending > 0 ? `£${winnings.pending.toFixed(2)} pending` : 'All paid out'}
            accent="text-gold-400"
          />
          <StatCard
            label="Draws entered"
            value={drawEntries.length}
            sub="Lifetime entries"
          />
          <StatCard
            label="Charity %"
            value={`${profile?.charity_pct || 10}%`}
            sub={profile?.charities?.name || 'No charity selected'}
            accent="text-brand-400"
          />
        </div>

        {/* Scores + Draw side by side */}
        <div className="grid md:grid-cols-2 gap-6">

          {/* Scores */}
          <div className="card space-y-4 animate-fade-up stagger-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Your scores</h2>
              <Link to="/scores" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">Manage →</Link>
            </div>

            {scoresLoading ? (
              <div className="flex gap-2">{[...Array(5)].map((_, i) => (
                <div key={i} className="flex-1 h-10 rounded-xl bg-zinc-800 animate-pulse" />
              ))}</div>
            ) : scores.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-zinc-500 text-sm">No scores yet.</p>
                <Link to="/scores" className="text-brand-400 text-sm hover:text-brand-300">Add your first score →</Link>
              </div>
            ) : (
              <div className="flex gap-2">
                {scores.map(s => <ScorePip key={s.id} score={s} />)}
                {[...Array(5 - scores.length)].map((_, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-10 h-10 rounded-xl border-2 border-dashed border-zinc-700 flex items-center justify-center">
                      <span className="text-zinc-600 text-lg">+</span>
                    </div>
                    <span className="text-xs text-zinc-700">empty</span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-zinc-600">Rolling last 5 scores · Stableford format (1–45)</p>
          </div>

          {/* Latest draw */}
          <div className="card space-y-4 animate-fade-up stagger-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Latest draw</h2>
              <Link to="/draws" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">All draws →</Link>
            </div>

            {drawLoading ? (
              <div className="space-y-2">{[...Array(3)].map((_, i) => (
                <div key={i} className="h-8 rounded-xl bg-zinc-800 animate-pulse" />
              ))}</div>
            ) : !latestDraw ? (
              <p className="text-zinc-500 text-sm py-4 text-center">No draws published yet.</p>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-zinc-500">
                  {new Date(latestDraw.draw_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <div className="flex gap-2">
                  {(latestDraw.drawn_numbers || []).map((n, i) => (
                    <div key={i} className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                      <span className="text-sm font-bold text-zinc-200">{n}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge-${latestDraw.status === 'published' ? 'active' : 'inactive'}`}>
                    {latestDraw.status}
                  </span>
                  {latestDraw.jackpot_rollover > 0 && (
                    <span className="badge-gold">Rollover £{latestDraw.jackpot_rollover.toFixed(2)}</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Charity section */}
        {profile?.charities && (
          <div className="card flex items-center justify-between gap-4 animate-fade-up stagger-5">
            <div className="space-y-1">
              <p className="text-xs text-zinc-500 uppercase tracking-wider">Supporting</p>
              <p className="font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>{profile.charities.name}</p>
              <p className="text-sm text-zinc-400">{profile.charity_pct}% of your subscription goes here</p>
            </div>
            <Link to="/settings" className="btn-secondary text-sm px-4 py-2 shrink-0">Change</Link>
          </div>
        )}

      </div>
    </div>
  )
}
