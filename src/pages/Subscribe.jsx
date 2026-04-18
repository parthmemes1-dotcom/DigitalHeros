import { useState } from 'react'
import { useSubscription } from '@/hooks/useSubscription'
import { useAuth } from '@/hooks/useAuth'

const plans = [
  {
    id: 'monthly',
    label: 'Monthly',
    price: '£9.99',
    period: '/month',
    prizeContrib: '£7.99',
    charityContrib: '£1.00',
    features: ['Enter every monthly draw', 'Support your chosen charity', 'Full score tracking', 'Cancel anytime'],
  },
  {
    id: 'yearly',
    label: 'Yearly',
    price: '£99.99',
    period: '/year',
    prizeContrib: '£7.99',
    charityContrib: '£1.00',
    badge: 'Save 17%',
    features: ['Everything in Monthly', '2 months free', 'Priority winner verification', 'Lock in your rate'],
  },
]

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-brand-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}

export default function Subscribe() {
  const { isSubscribed, profile } = useAuth()
  const { subscribe, loading, error } = useSubscription()
  const [selected, setSelected] = useState('monthly')

  if (isSubscribed) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card max-w-md w-full text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center mx-auto">
          <span className="text-brand-400 text-xl">✓</span>
        </div>
        <h2 className="text-xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>You're already subscribed</h2>
        <p className="text-zinc-400 text-sm">Your <strong className="text-zinc-200">{profile?.subscription_plan}</strong> plan is active. Manage it in Settings.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="page-container max-w-3xl space-y-10">

        {/* Heading */}
        <div className="text-center space-y-3 animate-fade-up">
          <h1 className="text-4xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>
            Play. Give. Win.
          </h1>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Your subscription powers your draw entry, funds charity, and puts cash in the pot. Pick your plan below.
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid md:grid-cols-2 gap-6 animate-fade-up stagger-1">
          {plans.map(plan => (
            <button
              key={plan.id}
              onClick={() => setSelected(plan.id)}
              className={`card text-left space-y-5 transition-all duration-200 cursor-pointer relative
                ${selected === plan.id
                  ? 'border-brand-500/60 bg-brand-500/5 ring-1 ring-brand-500/30'
                  : 'hover:border-zinc-600'
                }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="badge-gold px-3 py-1 text-xs font-semibold">{plan.badge}</span>
                </div>
              )}

              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>{plan.label}</p>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>{plan.price}</span>
                    <span className="text-sm text-zinc-500">{plan.period}</span>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
                  ${selected === plan.id ? 'border-brand-500 bg-brand-500' : 'border-zinc-600'}`}>
                  {selected === plan.id && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </div>

              {/* Breakdown */}
              <div className="p-3 rounded-xl bg-zinc-800/60 space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Prize pool contribution</span>
                  <span className="text-zinc-200 font-medium">{plan.prizeContrib}/mo</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Charity contribution (10%)</span>
                  <span className="text-zinc-200 font-medium">{plan.charityContrib}/mo</span>
                </div>
              </div>

              <ul className="space-y-2">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
                    <CheckIcon />
                    {f}
                  </li>
                ))}
              </ul>
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center animate-fade-in">
            {error}
          </div>
        )}

        {/* CTA */}
        <div className="text-center space-y-3 animate-fade-up stagger-2">
          <button
            onClick={() => subscribe(selected)}
            disabled={loading}
            className="btn-primary px-10 py-4 text-base animate-pulse-glow"
          >
            {loading ? 'Redirecting to checkout…' : `Subscribe ${selected === 'yearly' ? 'yearly' : 'monthly'} →`}
          </button>
          <p className="text-xs text-zinc-600">Secure payment via Razorpay · Cancel anytime · No hidden fees</p>
        </div>

        {/* How it works */}
        <div className="grid grid-cols-3 gap-6 pt-4 border-t border-zinc-800 animate-fade-up stagger-3">
          {[
            { n: '01', title: 'Subscribe', desc: 'Pick monthly or yearly. Pay securely via Razorpay.' },
            { n: '02', title: 'Enter scores', desc: 'Add up to 5 Stableford scores. These become your draw numbers.' },
            { n: '03', title: 'Win & give', desc: 'Each month, matches win prizes. 10%+ always goes to your charity.' },
          ].map(step => (
            <div key={step.n} className="space-y-2 text-center">
              <p className="text-xs font-mono text-zinc-600">{step.n}</p>
              <p className="font-bold text-zinc-200 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{step.title}</p>
              <p className="text-xs text-zinc-500">{step.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
