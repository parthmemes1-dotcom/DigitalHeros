import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

function CharityCard({ charity }) {
  return (
    <Link to={`/charities/${charity.id}`} className="card group hover:border-zinc-600 transition-all duration-200 space-y-4 block">
      {charity.image_url && (
        <div className="h-40 rounded-xl overflow-hidden bg-zinc-800">
          <img src={charity.image_url} alt={charity.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
      )}
      {!charity.image_url && (
        <div className="h-40 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-700 flex items-center justify-center text-4xl">💚</div>
      )}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-zinc-200 group-hover:text-zinc-100 transition-colors" style={{ fontFamily: 'Syne, sans-serif' }}>{charity.name}</h3>
          {charity.is_featured && <span className="badge-gold shrink-0">Featured</span>}
        </div>
        <p className="text-sm text-zinc-500 line-clamp-2">{charity.description}</p>
        {charity.upcoming_events?.length > 0 && (
          <p className="text-xs text-brand-400">{charity.upcoming_events.length} upcoming event{charity.upcoming_events.length > 1 ? 's' : ''}</p>
        )}
      </div>
    </Link>
  )
}

export default function Charities() {
  const [charities, setCharities] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    supabase.from('charities').select('*').order('is_featured', { ascending: false }).order('name')
      .then(({ data }) => { setCharities(data || []); setLoading(false) })
  }, [])

  const filtered = charities.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description?.toLowerCase().includes(search.toLowerCase())
  )

  const featured = filtered.filter(c => c.is_featured)
  const rest = filtered.filter(c => !c.is_featured)

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="page-container space-y-10">

        <div className="max-w-xl animate-fade-up space-y-3">
          <h1 className="text-4xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>
            Charities we support
          </h1>
          <p className="text-zinc-400">Every subscription contributes. Choose the cause that matters to you.</p>
        </div>

        <input
          type="search"
          className="input max-w-sm animate-fade-up stagger-1"
          placeholder="Search charities…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="h-72 rounded-2xl bg-zinc-900 animate-pulse" />)}
          </div>
        ) : (
          <>
            {featured.length > 0 && (
              <div className="space-y-4 animate-fade-up stagger-2">
                <p className="text-xs text-zinc-600 uppercase tracking-widest">Featured</p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featured.map(c => <CharityCard key={c.id} charity={c} />)}
                </div>
              </div>
            )}
            {rest.length > 0 && (
              <div className="space-y-4 animate-fade-up stagger-3">
                {featured.length > 0 && <p className="text-xs text-zinc-600 uppercase tracking-widest">All charities</p>}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rest.map(c => <CharityCard key={c.id} charity={c} />)}
                </div>
              </div>
            )}
            {filtered.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-zinc-500">No charities found for "{search}"</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
