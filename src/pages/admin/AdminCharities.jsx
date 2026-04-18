import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

function CharityForm({ initial, onSave, onCancel, loading }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
    image_url: initial?.image_url || '',
    is_featured: initial?.is_featured || false,
    upcoming_events: initial?.upcoming_events || [],
  })
  const [eventInput, setEventInput] = useState('')
  const [error, setError] = useState(null)

  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const addEvent = () => {
    if (!eventInput.trim()) return
    setForm(f => ({ ...f, upcoming_events: [...f.upcoming_events, eventInput.trim()] }))
    setEventInput('')
  }

  const removeEvent = (i) => setForm(f => ({
    ...f,
    upcoming_events: f.upcoming_events.filter((_, idx) => idx !== i),
  }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (!form.name.trim()) return setError('Name is required')
    const result = await onSave(form)
    if (result?.error) setError(result.error)
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 border-brand-500/30">
      <h3 className="font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>
        {initial ? 'Edit charity' : 'Add charity'}
      </h3>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
      )}

      <div>
        <label className="label">Name</label>
        <input className="input" type="text" placeholder="Charity name" value={form.name} onChange={update('name')} required />
      </div>

      <div>
        <label className="label">Description</label>
        <textarea className="input h-24 resize-none" placeholder="Brief description…" value={form.description} onChange={update('description')} />
      </div>

      <div>
        <label className="label">Image URL</label>
        <input className="input" type="url" placeholder="https://…" value={form.image_url} onChange={update('image_url')} />
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={form.is_featured}
          onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))}
          className="w-4 h-4 accent-brand-500"
        />
        <span className="text-sm text-zinc-300">Featured charity (shown on homepage)</span>
      </label>

      <div>
        <label className="label">Upcoming events</label>
        <div className="flex gap-2">
          <input
            className="input flex-1"
            type="text"
            placeholder="e.g. Charity Golf Day — 12 July 2025"
            value={eventInput}
            onChange={e => setEventInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addEvent())}
          />
          <button type="button" onClick={addEvent} className="btn-secondary px-4 text-sm shrink-0">Add</button>
        </div>
        {form.upcoming_events.length > 0 && (
          <ul className="mt-2 space-y-1">
            {form.upcoming_events.map((ev, i) => (
              <li key={i} className="flex items-center justify-between text-sm text-zinc-400 bg-zinc-800 px-3 py-2 rounded-lg">
                <span>{ev}</span>
                <button type="button" onClick={() => removeEvent(i)} className="text-zinc-600 hover:text-red-400 ml-2 transition-colors">✕</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex gap-3">
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving…' : (initial ? 'Update charity' : 'Add charity')}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary px-5">Cancel</button>
      </div>
    </form>
  )
}

export default function AdminCharities() {
  const [charities, setCharities] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  useEffect(() => { fetchCharities() }, [])

  const fetchCharities = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('charities')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('name')
    setCharities(data || [])
    setLoading(false)
  }

  const handleAdd = async (form) => {
    setSaving(true)
    const { error } = await supabase.from('charities').insert(form)
    setSaving(false)
    if (error) return { error: error.message }
    await fetchCharities()
    setShowForm(false)
  }

  const handleEdit = async (form) => {
    setSaving(true)
    const { error } = await supabase.from('charities').update(form).eq('id', editing.id)
    setSaving(false)
    if (error) return { error: error.message }
    await fetchCharities()
    setEditing(null)
  }

  const handleDelete = async (id) => {
    await supabase.from('charities').delete().eq('id', id)
    setConfirmDelete(null)
    await fetchCharities()
  }

  const toggleFeatured = async (charity) => {
    await supabase.from('charities').update({ is_featured: !charity.is_featured }).eq('id', charity.id)
    await fetchCharities()
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Charities</h1>
        {!showForm && !editing && (
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Add charity</button>
        )}
      </div>

      {showForm && !editing && (
        <div className="animate-fade-up">
          <CharityForm onSave={handleAdd} onCancel={() => setShowForm(false)} loading={saving} />
        </div>
      )}

      {editing && (
        <div className="animate-fade-up">
          <CharityForm initial={editing} onSave={handleEdit} onCancel={() => setEditing(null)} loading={saving} />
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-zinc-900 animate-pulse" />
          ))
        ) : charities.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-zinc-500 text-sm">No charities yet. Add one above.</p>
          </div>
        ) : (
          charities.map(c => (
            <div key={c.id} className="card flex items-center gap-5">
              {/* Image / placeholder */}
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 shrink-0 flex items-center justify-center">
                {c.image_url
                  ? <img src={c.image_url} alt={c.name} className="w-full h-full object-cover" />
                  : <span className="text-xl">💚</span>}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-zinc-200 truncate">{c.name}</p>
                  {c.is_featured && <span className="badge-gold shrink-0">Featured</span>}
                </div>
                <p className="text-xs text-zinc-500 truncate mt-0.5">{c.description || 'No description'}</p>
                {c.upcoming_events?.length > 0 && (
                  <p className="text-xs text-brand-500 mt-0.5">{c.upcoming_events.length} event{c.upcoming_events.length !== 1 ? 's' : ''}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => toggleFeatured(c)}
                  className={`btn-ghost text-xs px-3 py-1.5 ${c.is_featured ? 'text-gold-400' : 'text-zinc-500'}`}
                  title={c.is_featured ? 'Unfeature' : 'Feature'}
                >
                  {c.is_featured ? '★' : '☆'}
                </button>
                <button
                  onClick={() => { setEditing(c); setShowForm(false) }}
                  className="btn-ghost text-xs px-3 py-1.5"
                >
                  Edit
                </button>
                {confirmDelete === c.id ? (
                  <>
                    <button onClick={() => handleDelete(c.id)} className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded-lg border border-red-500/30 hover:border-red-500/50 transition-colors">
                      Confirm
                    </button>
                    <button onClick={() => setConfirmDelete(null)} className="text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1">
                      Cancel
                    </button>
                  </>
                ) : (
                  <button onClick={() => setConfirmDelete(c.id)} className="btn-ghost text-xs px-3 py-1.5 text-red-500 hover:text-red-400">
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
