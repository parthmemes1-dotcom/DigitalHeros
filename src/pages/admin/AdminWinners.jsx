import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminWinners() {
  const [winners, setWinners] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('pending')

  useEffect(() => { fetchWinners() }, [])

  const fetchWinners = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('draw_entries')
      .select('*, profiles(full_name, id), draws(draw_date, drawn_numbers)')
      .gt('prize_amount', 0)
      .order('created_at', { ascending: false })
    setWinners(data || [])
    setLoading(false)
  }

  const markPaid = async (id) => {
    await supabase.from('draw_entries').update({ payout_status: 'paid' }).eq('id', id)
    await fetchWinners()
  }

  const filtered = winners.filter(w =>
    filter === 'all' ? true : w.payout_status === filter
  )

  const tierLabel = { '5': '🏆 5-match', '4': '⭐ 4-match', '3': '3-match' }

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Winners</h1>

      <div className="flex gap-2">
        {['pending', 'paid', 'all'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm capitalize border transition-colors
              ${filter === f ? 'border-brand-500/60 bg-brand-500/10 text-brand-400' : 'border-zinc-700 text-zinc-500 hover:border-zinc-600'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          [...Array(3)].map((_, i) => <div key={i} className="h-24 rounded-2xl bg-zinc-900 animate-pulse" />)
        ) : filtered.length === 0 ? (
          <p className="text-zinc-600 text-sm py-8 text-center">No {filter} winners found.</p>
        ) : filtered.map(w => (
          <div key={w.id} className="card flex items-center gap-5">
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-zinc-200">{w.profiles?.full_name || 'Unknown'}</p>
                <span className="text-xs text-zinc-600 font-mono">{w.profiles?.id?.slice(0, 8)}…</span>
                <span className="badge-gold">{tierLabel[w.match_tier] || w.match_tier}</span>
              </div>
              <p className="text-xs text-zinc-500">
                Draw: {new Date(w.draws?.draw_date).toLocaleDateString('en-GB')} ·
                Scores: {w.user_scores?.join(', ')} ·
                Drawn: {w.draws?.drawn_numbers?.join(', ')}
              </p>
              {w.proof_url && (
                <a href={w.proof_url} target="_blank" rel="noopener noreferrer"
                  className="text-xs text-brand-400 hover:text-brand-300 underline">
                  View proof upload
                </a>
              )}
            </div>
            <div className="text-right shrink-0 space-y-2">
              <p className="text-xl font-bold text-gold-400" style={{ fontFamily: 'Syne, sans-serif' }}>
                £{w.prize_amount.toFixed(2)}
              </p>
              {w.payout_status === 'pending' ? (
                <button onClick={() => markPaid(w.id)} className="btn-primary text-xs px-4 py-2">
                  Mark paid
                </button>
              ) : (
                <span className="badge-active">Paid</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
