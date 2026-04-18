import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'

export default function CharityDetail() {
  const { id } = useParams()
  const { user, profile } = useAuth()
  const [charity, setCharity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selecting, setSelecting] = useState(false)
  const [selected, setSelected] = useState(false)

  useEffect(() => {
    supabase.from('charities').select('*').eq('id', id).single()
      .then(({ data }) => { setCharity(data); setLoading(false) })
  }, [id])

  useEffect(() => {
    if (profile?.charity_id === id) setSelected(true)
  }, [profile, id])

  const selectCharity = async () => {
    if (!user) return
    setSelecting(true)
    await supabase.from('profiles').update({ charity_id: id }).eq('id', user.id)
    setSelected(true)
    setSelecting(false)
  }

  if (loading) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!charity) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <div className="text-center space-y-3">
        <p className="text-zinc-400">Charity not found.</p>
        <Link to="/charities" className="text-brand-400 hover:text-brand-300">← Back to charities</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="page-container max-w-2xl space-y-8">

        {/* Back */}
        <Link to="/charities" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1 animate-fade-in">
          ← All charities
        </Link>

        {/* Hero image */}
        {charity.image_url && (
          <div className="h-64 rounded-2xl overflow-hidden bg-zinc-800 animate-fade-up">
            <img src={charity.image_url} alt={charity.name} className="w-full h-full object-cover" />
          </div>
        )}
        {!charity.image_url && (
          <div className="h-64 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-700 flex items-center justify-center text-6xl animate-fade-up">
            💚
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-4 animate-fade-up stagger-1">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>{charity.name}</h1>
              {charity.is_featured && <span className="badge-gold">Featured</span>}
            </div>
          </div>

          {user ? (
            selected ? (
              <div className="flex items-center gap-2 shrink-0">
                <span className="badge-active text-sm px-3 py-1.5">✓ Your charity</span>
                <Link to="/settings" className="btn-ghost text-sm">Change</Link>
              </div>
            ) : (
              <button onClick={selectCharity} disabled={selecting} className="btn-primary shrink-0 text-sm">
                {selecting ? 'Selecting…' : 'Support this charity'}
              </button>
            )
          ) : (
            <Link to="/register" className="btn-primary shrink-0 text-sm">Join to support</Link>
          )}
        </div>

        {/* Description */}
        {charity.description && (
          <div className="animate-fade-up stagger-2">
            <p className="text-zinc-300 leading-relaxed">{charity.description}</p>
          </div>
        )}

        {/* Upcoming events */}
        {charity.upcoming_events?.length > 0 && (
          <div className="card space-y-4 animate-fade-up stagger-3">
            <h2 className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>Upcoming events</h2>
            <ul className="space-y-2">
              {charity.upcoming_events.map((ev, i) => (
                <li key={i} className="flex items-start gap-3 py-2 border-b border-zinc-800 last:border-0">
                  <span className="text-brand-500 mt-0.5 text-lg">⛳</span>
                  <span className="text-sm text-zinc-300">{ev}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* How contributions work */}
        <div className="p-4 rounded-xl bg-brand-500/5 border border-brand-500/20 space-y-2 animate-fade-up stagger-4">
          <p className="text-sm font-medium text-brand-400">How your contribution works</p>
          <p className="text-sm text-zinc-400">
            At least 10% of your monthly subscription goes directly to {charity.name}. You can increase this percentage anytime in your settings. Contributions are processed monthly with your subscription renewal.
          </p>
        </div>

      </div>
    </div>
  )
}
