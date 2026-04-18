import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useSubscription } from '@/hooks/useSubscription'
import { supabase } from '@/lib/supabase'

export default function Settings() {
  const { user, profile, refreshProfile } = useAuth()
  const { cancelSubscription, updateCharityPct, updateCharity } = useSubscription()
  const [charities, setCharities] = useState([])
  const [charityPct, setCharityPct] = useState(profile?.charity_pct || 10)
  const [selectedCharity, setSelectedCharity] = useState(profile?.charity_id || '')
  const [saving, setSaving] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    supabase.from('charities').select('id,name').order('name').then(({ data }) => {
      if (data) setCharities(data)
    })
  }, [])

  useEffect(() => {
    setCharityPct(profile?.charity_pct || 10)
    setSelectedCharity(profile?.charity_id || '')
  }, [profile])

  const saveSettings = async () => {
    setSaving(true)
    setMsg(null)
    const [r1, r2] = await Promise.all([
      updateCharityPct(charityPct),
      updateCharity(selectedCharity),
    ])
    setSaving(false)
    if (r1?.error || r2?.error) return setMsg({ type: 'error', text: r1?.error || r2?.error })
    setMsg({ type: 'success', text: 'Settings saved!' })
    await refreshProfile()
  }

  const handleCancel = async () => {
    setCancelling(true)
    const { error } = await cancelSubscription()
    setCancelling(false)
    setConfirmCancel(false)
    if (error) return setMsg({ type: 'error', text: error })
    setMsg({ type: 'success', text: 'Subscription cancelled. Access continues until end of billing period.' })
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="page-container max-w-xl space-y-8">

        <div className="animate-fade-up">
          <h1 className="text-3xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Settings</h1>
          <p className="text-zinc-400 mt-1 text-sm">Manage your account, charity, and subscription.</p>
        </div>

        {msg && (
          <div className={`p-3 rounded-xl text-sm ${msg.type === 'error' ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-brand-500/10 border border-brand-500/20 text-brand-400'}`}>
            {msg.text}
          </div>
        )}

        {/* Account */}
        <div className="card space-y-4 animate-fade-up stagger-1">
          <h2 className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>Account</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <span className="text-zinc-500">Name</span>
              <span className="text-zinc-200">{profile?.full_name || '—'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <span className="text-zinc-500">Email</span>
              <span className="text-zinc-200">{user?.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <span className="text-zinc-500">Plan</span>
              <span className="text-zinc-200 capitalize">{profile?.subscription_plan || '—'}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-500">Status</span>
              <span className={`font-medium capitalize ${profile?.subscription_status === 'active' ? 'text-brand-400' : 'text-zinc-500'}`}>
                {profile?.subscription_status || 'inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Charity settings */}
        <div className="card space-y-4 animate-fade-up stagger-2">
          <h2 className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>Charity</h2>

          <div>
            <label className="label">Selected charity</label>
            <select
              className="input"
              value={selectedCharity}
              onChange={e => setSelectedCharity(e.target.value)}
            >
              <option value="">— Choose a charity —</option>
              {charities.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Charity contribution: <strong className="text-zinc-200">{charityPct}%</strong></label>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={charityPct}
              onChange={e => setCharityPct(parseInt(e.target.value))}
              className="w-full accent-brand-500"
            />
            <div className="flex justify-between text-xs text-zinc-600 mt-1">
              <span>10% (minimum)</span>
              <span>100%</span>
            </div>
          </div>

          <button onClick={saveSettings} disabled={saving} className="btn-primary w-full">
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </div>

        {/* Cancel subscription */}
        {profile?.subscription_status === 'active' && (
          <div className="card space-y-4 border-red-500/20 animate-fade-up stagger-3">
            <h2 className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>Danger zone</h2>
            {!confirmCancel ? (
              <button onClick={() => setConfirmCancel(true)} className="btn-secondary text-red-400 border-red-500/30 hover:border-red-500/60 text-sm w-full">
                Cancel subscription
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-zinc-400">Are you sure? You'll lose access to draws at the end of your billing period.</p>
                <div className="flex gap-3">
                  <button onClick={handleCancel} disabled={cancelling} className="flex-1 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/20 transition-colors">
                    {cancelling ? 'Cancelling…' : 'Yes, cancel'}
                  </button>
                  <button onClick={() => setConfirmCancel(false)} className="flex-1 btn-secondary text-sm">Keep subscription</button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
