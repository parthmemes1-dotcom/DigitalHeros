import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.password !== form.confirm) return setError('Passwords do not match')
    if (form.password.length < 8) return setError('Password must be at least 8 characters')
    setLoading(true)
    const { error } = await signUp({ email: form.email, password: form.password, fullName: form.fullName })
    setLoading(false)
    if (error) return setError(error.message)
    setDone(true)
  }

  if (done) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card max-w-md w-full text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center mx-auto">
          <span className="text-brand-400 text-xl">✓</span>
        </div>
        <h2 className="text-xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Check your inbox</h2>
        <p className="text-zinc-400 text-sm">We sent a confirmation link to <strong className="text-zinc-200">{form.email}</strong>. Click it to activate your account.</p>
        <Link to="/login" className="btn-primary w-full">Go to sign in</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-md space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>Create your account</h1>
          <p className="text-zinc-400 text-sm">Play golf. Support charity. Win prizes.</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
          )}

          <div>
            <label className="label">Full name</label>
            <input className="input" type="text" placeholder="Jane Smith" value={form.fullName} onChange={update('fullName')} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={update('email')} required />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" placeholder="Min. 8 characters" value={form.password} onChange={update('password')} required />
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input className="input" type="password" placeholder="Repeat password" value={form.confirm} onChange={update('confirm')} required />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>

          <p className="text-center text-sm text-zinc-500">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
