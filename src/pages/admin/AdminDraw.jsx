import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { randomDraw, algorithmicDraw, matchScores, calculatePrizes } from '@/lib/drawEngine'

export default function AdminDraw() {
  const [drawType, setDrawType]     = useState('random')
  const [algoMode, setAlgoMode]     = useState('frequent')
  const [simulated, setSimulated]   = useState(null)
  const [allScores, setAllScores]   = useState([])
  const [subscriberCount, setSubscriberCount] = useState(0)
  const [pricePerSub, setPricePerSub] = useState(9.99)
  const [charityPct, setCharityPct] = useState(10)
  const [publishing, setPublishing] = useState(false)
  const [published, setPublished]   = useState(null)
  const [draws, setDraws]           = useState([])
  const [rollover, setRollover]     = useState(0)

  useEffect(() => {
    // Fetch active subscriber scores
    supabase.from('profiles').select('id').eq('subscription_status', 'active').then(({ data }) => {
      setSubscriberCount(data?.length || 0)
    })
    supabase.from('scores').select('user_id, score').then(({ data }) => {
      if (!data) return
      const grouped = {}
      data.forEach(r => {
        if (!grouped[r.user_id]) grouped[r.user_id] = []
        grouped[r.user_id].push(r.score)
      })
      setAllScores(Object.values(grouped))
    })
    // Fetch latest unpublished rollover
    supabase.from('draws').select('jackpot_rollover').eq('status', 'published').order('draw_date', { ascending: false }).limit(1).then(({ data }) => {
      setRollover(data?.[0]?.jackpot_rollover || 0)
    })
    // Recent draws
    supabase.from('draws').select('*').order('draw_date', { ascending: false }).limit(5).then(({ data }) => {
      setDraws(data || [])
    })
  }, [])

  const totalPool = subscriberCount * pricePerSub * (1 - charityPct / 100)

  const simulate = () => {
    const numbers = drawType === 'random'
      ? randomDraw()
      : algorithmicDraw(allScores, algoMode)

    // Simulate matches against all user scores
    let tier5 = 0, tier4 = 0, tier3 = 0
    for (const scores of allScores) {
      const { tier } = matchScores(scores, numbers)
      if (tier === '5') tier5++
      else if (tier === '4') tier4++
      else if (tier === '3') tier3++
    }

    const prizes = calculatePrizes(totalPool, rollover, { tier5, tier4, tier3 })
    setSimulated({ numbers, tier5, tier4, tier3, prizes })
  }

  const publish = async () => {
    if (!simulated) return
    setPublishing(true)
    const { data, error } = await supabase.from('draws').insert({
      draw_date: new Date().toISOString().split('T')[0],
      drawn_numbers: simulated.numbers,
      draw_type: drawType,
      status: 'published',
      prize_pool_total: totalPool + rollover,
      jackpot_rollover: simulated.prizes.newRollover,
    }).select().single()

    if (!error && data) {
      // Snapshot each active user's scores into draw_entries
      const { data: profiles } = await supabase
        .from('profiles').select('id').eq('subscription_status', 'active')

      if (profiles) {
        for (const p of profiles) {
          const { data: scores } = await supabase
            .from('scores').select('score').eq('user_id', p.id).order('played_on', { ascending: false }).limit(5)
          if (!scores) continue
          const userScores = scores.map(s => s.score)
          const { tier } = matchScores(userScores, simulated.numbers)
          const prize = tier === '5' ? simulated.prizes.tier5 : tier === '4' ? simulated.prizes.tier4 : tier === '3' ? simulated.prizes.tier3 : 0
          await supabase.from('draw_entries').insert({
            draw_id: data.id, user_id: p.id,
            user_scores: userScores, match_tier: tier || 'none',
            prize_amount: prize, payout_status: prize > 0 ? 'pending' : 'paid',
          })
        }
      }
      setPublished(data)
    }
    setPublishing(false)
  }

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-2xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Draw management</h1>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Config */}
        <div className="card space-y-5">
          <h2 className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>Configure draw</h2>

          <div>
            <label className="label">Draw type</label>
            <div className="flex gap-3">
              {['random', 'algorithmic'].map(t => (
                <button key={t} onClick={() => setDrawType(t)}
                  className={`flex-1 py-2.5 rounded-xl text-sm capitalize border transition-colors
                    ${drawType === t ? 'border-brand-500/60 bg-brand-500/10 text-brand-400' : 'border-zinc-700 text-zinc-500 hover:border-zinc-600'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {drawType === 'algorithmic' && (
            <div>
              <label className="label">Weight mode</label>
              <div className="flex gap-3">
                {[{ v: 'frequent', l: 'Most frequent' }, { v: 'rare', l: 'Most rare' }].map(o => (
                  <button key={o.v} onClick={() => setAlgoMode(o.v)}
                    className={`flex-1 py-2 rounded-xl text-sm border transition-colors
                      ${algoMode === o.v ? 'border-brand-500/60 bg-brand-500/10 text-brand-400' : 'border-zinc-700 text-zinc-500 hover:border-zinc-600'}`}>
                    {o.l}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <label className="label">Price/subscriber (£)</label>
              <input className="input" type="number" step="0.01" value={pricePerSub}
                onChange={e => setPricePerSub(parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="label">Charity cut (%)</label>
              <input className="input" type="number" min="10" max="100" value={charityPct}
                onChange={e => setCharityPct(parseInt(e.target.value))} />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-800 space-y-1.5 text-sm">
            <div className="flex justify-between text-zinc-400"><span>Active subscribers</span><span className="text-zinc-200">{subscriberCount}</span></div>
            <div className="flex justify-between text-zinc-400"><span>Prize pool (this draw)</span><span className="text-zinc-200">£{totalPool.toFixed(2)}</span></div>
            <div className="flex justify-between text-zinc-400"><span>Jackpot rollover</span><span className="text-gold-400">£{rollover.toFixed(2)}</span></div>
            <div className="flex justify-between text-zinc-400 font-medium border-t border-zinc-700 pt-1.5"><span>Total effective pool</span><span className="text-zinc-100">£{(totalPool + rollover).toFixed(2)}</span></div>
          </div>

          <button onClick={simulate} className="btn-primary w-full">Run simulation</button>
        </div>

        {/* Simulation result */}
        <div className="card space-y-5">
          <h2 className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>Simulation result</h2>

          {!simulated ? (
            <div className="py-12 text-center text-zinc-600 text-sm">Run a simulation to preview the draw</div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="label">Drawn numbers</p>
                <div className="flex gap-2 mt-1">
                  {simulated.numbers.map((n, i) => (
                    <div key={i} className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-500/40 flex items-center justify-center font-bold text-brand-300">
                      {n}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {[
                  { label: '5-match winners', count: simulated.tier5, prize: simulated.prizes.tier5 },
                  { label: '4-match winners', count: simulated.tier4, prize: simulated.prizes.tier4 },
                  { label: '3-match winners', count: simulated.tier3, prize: simulated.prizes.tier3 },
                ].map(r => (
                  <div key={r.label} className="flex justify-between py-2 border-b border-zinc-800">
                    <span className="text-zinc-400">{r.label}</span>
                    <span className="text-zinc-200">{r.count} × £{r.prize.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2">
                  <span className="text-zinc-400">New jackpot rollover</span>
                  <span className="text-gold-400 font-medium">£{simulated.prizes.newRollover.toFixed(2)}</span>
                </div>
              </div>

              {published ? (
                <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-400 text-sm text-center">
                  ✓ Draw published successfully!
                </div>
              ) : (
                <button onClick={publish} disabled={publishing} className="btn-primary w-full">
                  {publishing ? 'Publishing…' : 'Publish this draw'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recent draws */}
      <div className="card space-y-4">
        <h2 className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>Recent draws</h2>
        {draws.length === 0 ? (
          <p className="text-zinc-600 text-sm">No draws yet.</p>
        ) : (
          <div className="space-y-2">
            {draws.map(d => (
              <div key={d.id} className="flex items-center justify-between py-2.5 border-b border-zinc-800 text-sm">
                <span className="text-zinc-400">{new Date(d.draw_date).toLocaleDateString('en-GB')}</span>
                <div className="flex gap-1.5">
                  {(d.drawn_numbers || []).map((n, i) => (
                    <span key={i} className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center text-xs text-zinc-300 font-medium">{n}</span>
                  ))}
                </div>
                <span className={`badge-${d.status === 'published' ? 'active' : 'inactive'}`}>{d.status}</span>
                <span className="text-zinc-500">£{d.prize_pool_total?.toFixed(2) || '0.00'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
