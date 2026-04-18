import { useEffect, useState } from 'react'
import { useDraw } from '@/hooks/useDraw'
import { useAuth } from '@/hooks/useAuth'
import { matchScores } from '@/lib/drawEngine'

function TierBadge({ tier }) {
  if (!tier || tier === 'none') return null
  const map = {
    '5': { label: '5 match 🏆', class: 'bg-gold-400/15 text-gold-400 border border-gold-400/30' },
    '4': { label: '4 match ⭐', class: 'bg-brand-500/15 text-brand-400 border border-brand-500/30' },
    '3': { label: '3 match', class: 'bg-zinc-700/50 text-zinc-300 border border-zinc-600' },
  }
  const m = map[tier]
  return <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${m.class}`}>{m.label}</span>
}

function DrawCard({ draw, entry }) {
  const matched = entry?.match_tier && entry.match_tier !== 'none'

  return (
    <div className={`card space-y-4 ${matched ? 'border-brand-500/40' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            {new Date(draw.draw_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="badge-active">{draw.status}</span>
            {draw.jackpot_rollover > 0 && (
              <span className="badge-gold">Jackpot £{draw.jackpot_rollover.toFixed(2)}</span>
            )}
          </div>
        </div>
        {entry && <TierBadge tier={entry.match_tier} />}
      </div>

      {/* Drawn numbers */}
      <div>
        <p className="text-xs text-zinc-600 mb-2">Drawn numbers</p>
        <div className="flex gap-2">
          {(draw.drawn_numbers || []).map((n, i) => {
            const isMatch = entry?.user_scores?.includes(n)
            return (
              <div key={i} className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors
                ${isMatch ? 'bg-brand-500 text-white' : 'bg-zinc-800 border border-zinc-700 text-zinc-300'}`}>
                {n}
              </div>
            )
          })}
        </div>
      </div>

      {/* User's scores for this draw */}
      {entry?.user_scores && (
        <div>
          <p className="text-xs text-zinc-600 mb-2">Your scores at draw time</p>
          <div className="flex gap-2">
            {entry.user_scores.map((n, i) => {
              const isMatch = draw.drawn_numbers?.includes(n)
              return (
                <div key={i} className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-medium
                  ${isMatch ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40' : 'bg-zinc-800 text-zinc-500'}`}>
                  {n}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Prize */}
      {entry?.prize_amount > 0 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-gold-400/10 border border-gold-400/20">
          <span className="text-sm text-zinc-300">Prize won</span>
          <div className="flex items-center gap-2">
            <span className="font-bold text-gold-400">£{entry.prize_amount.toFixed(2)}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${entry.payout_status === 'paid' ? 'bg-brand-500/15 text-brand-400' : 'bg-zinc-700 text-zinc-400'}`}>
              {entry.payout_status}
            </span>
          </div>
        </div>
      )}

      {/* Pool info */}
      <p className="text-xs text-zinc-600">
        Prize pool: £{draw.prize_pool_total?.toFixed(2) || '—'}
      </p>
    </div>
  )
}

export default function DrawHistory() {
  const { user } = useAuth()
  const { draws, loading, getMyEntries } = useDraw()
  const [entries, setEntries] = useState({})
  const [entriesLoading, setEntriesLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getMyEntries(user.id).then(({ data }) => {
      if (data) {
        const map = {}
        data.forEach(e => { map[e.draw_id] = e })
        setEntries(map)
      }
      setEntriesLoading(false)
    })
  }, [user])

  const loading_ = loading || entriesLoading

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="page-container max-w-2xl space-y-6">

        <div className="animate-fade-up">
          <h1 className="text-3xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Draw history</h1>
          <p className="text-zinc-400 mt-1 text-sm">Monthly draws · your matched numbers are highlighted in green</p>
        </div>

        {/* Prize tier guide */}
        <div className="grid grid-cols-3 gap-3 animate-fade-up stagger-1">
          {[
            { tier: '5-match', pct: '40%', note: 'Jackpot (rolls over)' },
            { tier: '4-match', pct: '35%', note: 'Split equally' },
            { tier: '3-match', pct: '25%', note: 'Split equally' },
          ].map(t => (
            <div key={t.tier} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-center space-y-0.5">
              <p className="text-xs font-medium text-zinc-300">{t.tier}</p>
              <p className="text-lg font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>{t.pct}</p>
              <p className="text-xs text-zinc-600">{t.note}</p>
            </div>
          ))}
        </div>

        {/* Draws */}
        <div className="space-y-4 animate-fade-up stagger-2">
          {loading_ ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="h-48 rounded-2xl bg-zinc-900 animate-pulse" />
            ))
          ) : draws.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center mx-auto text-3xl mb-3">🎰</div>
              <p className="text-zinc-400">No draws published yet. Check back soon!</p>
            </div>
          ) : (
            draws.map(draw => (
              <DrawCard key={draw.id} draw={draw} entry={entries[draw.id]} />
            ))
          )}
        </div>

      </div>
    </div>
  )
}
