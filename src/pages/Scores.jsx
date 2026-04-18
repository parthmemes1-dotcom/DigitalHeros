import { useState } from 'react'
import { useScores } from '@/hooks/useScores'

function ScoreRow({ score, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const level = score.score >= 36 ? { label: 'Excellent', color: 'text-brand-400' }
    : score.score >= 28 ? { label: 'Good', color: 'text-brand-500' }
    : score.score >= 20 ? { label: 'Average', color: 'text-zinc-400' }
    : { label: 'Below par', color: 'text-zinc-500' }

  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors">
      {/* Score bubble */}
      <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center shrink-0">
        <span className="text-lg font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>{score.score}</span>
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-zinc-200">
          {new Date(score.played_on).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        <p className={`text-xs ${level.color}`}>{level.label}</p>
      </div>

      {/* Stableford bar */}
      <div className="hidden sm:block w-32">
        <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${(score.score / 45) * 100}%` }}
          />
        </div>
        <p className="text-xs text-zinc-600 mt-1 text-right">{score.score}/45</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {confirming ? (
          <>
            <button onClick={() => onDelete(score.id)} className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded-lg border border-red-500/30 hover:border-red-500/50 transition-colors">
              Confirm
            </button>
            <button onClick={() => setConfirming(false)} className="text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1">
              Cancel
            </button>
          </>
        ) : (
          <>
            <button onClick={() => onEdit(score)} className="btn-ghost text-xs px-3 py-1.5">Edit</button>
            <button onClick={() => setConfirming(true)} className="btn-ghost text-xs px-3 py-1.5 text-red-500 hover:text-red-400">Delete</button>
          </>
        )}
      </div>
    </div>
  )
}

function ScoreForm({ initial, onSave, onCancel, loading }) {
  const today = new Date().toISOString().split('T')[0]
  const [score, setScore] = useState(initial?.score ?? '')
  const [date, setDate] = useState(initial?.played_on ?? today)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    const n = parseInt(score, 10)
    if (isNaN(n) || n < 1 || n > 45) return setError('Score must be between 1 and 45')
    const result = await onSave({ score: n, playedOn: date })
    if (result?.error) setError(result.error)
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 border-brand-500/30">
      <h3 className="font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>
        {initial ? 'Edit score' : 'Add score'}
      </h3>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Stableford score</label>
          <input
            className="input"
            type="number"
            min="1"
            max="45"
            placeholder="e.g. 32"
            value={score}
            onChange={e => setScore(e.target.value)}
            required
            autoFocus
          />
        </div>
        <div>
          <label className="label">Date played</label>
          <input
            className="input"
            type="date"
            value={date}
            max={today}
            onChange={e => setDate(e.target.value)}
            required
          />
        </div>
      </div>

      {score && !isNaN(parseInt(score)) && (
        <div className="p-3 rounded-xl bg-zinc-800 flex items-center gap-3">
          <div className="h-2 flex-1 rounded-full bg-zinc-700 overflow-hidden">
            <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(Math.min(parseInt(score)||0, 45) / 45) * 100}%` }} />
          </div>
          <span className="text-sm text-zinc-400 shrink-0">{parseInt(score) || 0}/45</span>
        </div>
      )}

      <div className="flex gap-3">
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving…' : (initial ? 'Update score' : 'Add score')}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary px-5">Cancel</button>
      </div>
    </form>
  )
}

export default function Scores() {
  const { scores, loading, addScore, updateScore, deleteScore } = useScores()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleAdd = async (data) => {
    setSaving(true)
    const result = await addScore(data)
    setSaving(false)
    if (!result?.error) setShowForm(false)
    return result
  }

  const handleEdit = async (data) => {
    setSaving(true)
    const result = await updateScore(editing.id, data)
    setSaving(false)
    if (!result?.error) setEditing(null)
    return result
  }

  const handleDelete = async (id) => {
    await deleteScore(id)
  }

  const canAdd = scores.length < 5

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="page-container max-w-2xl space-y-6">

        {/* Header */}
        <div className="flex items-end justify-between animate-fade-up">
          <div>
            <h1 className="text-3xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Golf scores</h1>
            <p className="text-zinc-400 mt-1 text-sm">
              {scores.length}/5 scores · Stableford format · 1 per date
            </p>
          </div>
          {!showForm && !editing && (
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary text-sm"
              disabled={!canAdd}
              title={!canAdd ? 'Edit or remove an existing score to add a new one' : ''}
            >
              + Add score
            </button>
          )}
        </div>

        {/* Slots indicator */}
        <div className="flex gap-2 animate-fade-up stagger-1">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-1.5 rounded-full transition-colors ${i < scores.length ? 'bg-brand-500' : 'bg-zinc-800'}`}
            />
          ))}
        </div>

        {/* Add form */}
        {showForm && !editing && (
          <div className="animate-fade-up">
            <ScoreForm
              onSave={handleAdd}
              onCancel={() => setShowForm(false)}
              loading={saving}
            />
          </div>
        )}

        {/* Edit form */}
        {editing && (
          <div className="animate-fade-up">
            <ScoreForm
              initial={editing}
              onSave={handleEdit}
              onCancel={() => setEditing(null)}
              loading={saving}
            />
          </div>
        )}

        {/* Score list */}
        <div className="space-y-3 animate-fade-up stagger-2">
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-zinc-900 animate-pulse" />
            ))
          ) : scores.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center mx-auto text-3xl">⛳</div>
              <p className="text-zinc-400">No scores yet. Add your first Stableford score to enter draws.</p>
              {!showForm && (
                <button onClick={() => setShowForm(true)} className="btn-primary mx-auto">Add first score</button>
              )}
            </div>
          ) : (
            scores.map(s => (
              <ScoreRow
                key={s.id}
                score={s}
                onEdit={(s) => { setEditing(s); setShowForm(false) }}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>

        {/* Info box */}
        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1 animate-fade-up stagger-3">
          <p className="text-xs font-medium text-zinc-400">How scores work</p>
          <ul className="text-xs text-zinc-600 space-y-1 list-disc list-inside">
            <li>Enter up to 5 Stableford scores (range 1–45)</li>
            <li>Only one score allowed per date — edit existing entries to update</li>
            <li>Adding a 6th score automatically removes the oldest</li>
            <li>Your scores are used as your draw numbers each month</li>
          </ul>
        </div>

      </div>
    </div>
  )
}
