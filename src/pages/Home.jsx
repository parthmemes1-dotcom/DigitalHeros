import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

function HeroStat({ value, label }) {
  return (
    <div className="text-center">
      <p className="text-3xl md:text-4xl font-bold text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>{value}</p>
      <p className="text-sm text-zinc-500 mt-1">{label}</p>
    </div>
  )
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="card-glass space-y-3 group hover:border-zinc-700 transition-colors">
      <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center text-xl group-hover:bg-brand-500/25 transition-colors">
        {icon}
      </div>
      <h3 className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>{title}</h3>
      <p className="text-sm text-zinc-500 leading-relaxed">{desc}</p>
    </div>
  )
}

function HowStep({ n, title, desc }) {
  return (
    <div className="flex gap-5">
      <div className="shrink-0 w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
        <span className="text-sm font-bold text-zinc-400" style={{ fontFamily: 'Syne, sans-serif' }}>{n}</span>
      </div>
      <div className="pt-1 space-y-1">
        <p className="font-bold text-zinc-200" style={{ fontFamily: 'Syne, sans-serif' }}>{title}</p>
        <p className="text-sm text-zinc-500">{desc}</p>
      </div>
    </div>
  )
}

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="pt-16">

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background gradient blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/8 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-600/6 rounded-full blur-3xl" />
        </div>

        <div className="page-container py-20 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-8">

            {/* Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 text-xs text-zinc-400 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              Monthly draws · Real charity impact · Real prizes
            </div>

            {/* Headline */}
            <div className="animate-fade-up stagger-1 space-y-4">
              <h1 className="text-5xl md:text-7xl font-black text-zinc-100 leading-none tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
                Golf that
                <span className="block text-transparent bg-clip-text" style={{
                  backgroundImage: 'linear-gradient(135deg, #1D9E75, #4db791)',
                }}>
                  gives back.
                </span>
              </h1>
              <p className="text-xl text-zinc-400 max-w-xl mx-auto leading-relaxed">
                Enter your Stableford scores, power a monthly prize draw, and automatically support a charity you believe in.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up stagger-2">
              {user ? (
                <>
                  <Link to="/dashboard" className="btn-primary px-8 py-4 text-base">Go to dashboard →</Link>
                  <Link to="/scores" className="btn-secondary px-8 py-4 text-base">Add scores</Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn-primary px-8 py-4 text-base animate-pulse-glow">
                    Start playing — it's free to join
                  </Link>
                  <Link to="/charities" className="btn-ghost text-sm">Browse charities →</Link>
                </>
              )}
            </div>

            {/* Hero stats */}
            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-zinc-800/60 animate-fade-up stagger-3">
              <HeroStat value="£0" label="To join — subscribe to play" />
              <HeroStat value="10%+" label="Always goes to charity" />
              <HeroStat value="Monthly" label="Prize draws" />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 border-t border-zinc-800/60">
        <div className="page-container">
          <div className="max-w-2xl mx-auto space-y-12">
            <div className="text-center space-y-3">
              <p className="text-xs text-zinc-600 uppercase tracking-widest">How it works</p>
              <h2 className="section-title">Simple as 1, 2, 3</h2>
            </div>
            <div className="space-y-8">
              <HowStep n="01" title="Subscribe" desc="Choose monthly or yearly. A portion of every subscription goes to the prize pool, and at least 10% goes straight to your chosen charity." />
              <HowStep n="02" title="Enter your Stableford scores" desc="Log up to 5 recent golf scores (range 1–45). These become your personal draw numbers each month. Only one score per date allowed." />
              <HowStep n="03" title="The monthly draw" desc="Each month, 5 numbers are drawn. Match 3, 4, or all 5 of your scores to win your share of the prize pool. A 5-match jackpot rolls over if unclaimed." />
            </div>
            <div className="text-center">
              <Link to={user ? '/subscribe' : '/register'} className="btn-primary px-8 py-3">
                {user ? 'Subscribe now →' : 'Get started →'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 border-t border-zinc-800/60 bg-zinc-900/30">
        <div className="page-container space-y-12">
          <div className="text-center space-y-3">
            <p className="text-xs text-zinc-600 uppercase tracking-widest">Why Digital Heroes</p>
            <h2 className="section-title">More than a golf app</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard icon="🏆" title="Real prize draws" desc="Algorithm or random-powered monthly draws with transparent pool splits. Jackpot rolls over if unclaimed." />
            <FeatureCard icon="💚" title="Charity built in" desc="At least 10% of every subscription goes to your chosen charity — automatically, every month. Increase it anytime." />
            <FeatureCard icon="⛳" title="Stableford scoring" desc="Simple 1–45 score entry. Your scores become your draw numbers. No handicap faff required." />
            <FeatureCard icon="📊" title="Score tracking" desc="Keep your latest 5 scores in a rolling log. See your progression month by month." />
            <FeatureCard icon="🔒" title="Secure payments" desc="Stripe-powered subscriptions. PCI-compliant. Cancel anytime with one click." />
            <FeatureCard icon="🌍" title="Pick your cause" desc="Browse our charity directory and support the cause you care about. Switch anytime." />
          </div>
        </div>
      </section>

      {/* Prize pool breakdown */}
      <section className="py-24 border-t border-zinc-800/60">
        <div className="page-container max-w-2xl space-y-10">
          <div className="text-center space-y-3">
            <p className="text-xs text-zinc-600 uppercase tracking-widest">Prize pool</p>
            <h2 className="section-title">Transparent distribution</h2>
            <p className="text-zinc-500 text-sm">Every pound in the pool is split automatically across three match tiers.</p>
          </div>
          <div className="space-y-4">
            {[
              { tier: '5-number match', pct: 40, note: 'Jackpot — rolls over if unclaimed', accent: 'bg-gold-400' },
              { tier: '4-number match', pct: 35, note: 'Split equally among winners', accent: 'bg-brand-500' },
              { tier: '3-number match', pct: 25, note: 'Split equally among winners', accent: 'bg-brand-700' },
            ].map(row => (
              <div key={row.tier} className="card space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-zinc-200 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{row.tier}</p>
                    <p className="text-xs text-zinc-600 mt-0.5">{row.note}</p>
                  </div>
                  <span className="text-2xl font-black text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>{row.pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div className={`h-full rounded-full ${row.accent} transition-all`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <section className="py-24 border-t border-zinc-800/60 bg-brand-500/5">
        <div className="page-container text-center space-y-6">
          <h2 className="text-4xl font-black text-zinc-100" style={{ fontFamily: 'Syne, sans-serif' }}>
            Ready to play?
          </h2>
          <p className="text-zinc-400 max-w-md mx-auto">Join Digital Heroes, enter the draw, and make every round of golf count for something bigger.</p>
          <Link to={user ? '/subscribe' : '/register'} className="btn-primary px-10 py-4 text-base inline-flex animate-pulse-glow">
            {user ? 'Subscribe now →' : 'Create your account →'}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/60 py-8">
        <div className="page-container flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-600">
          <p>© {new Date().getFullYear()} Digital Heroes · digitalheroes.co.in</p>
          <div className="flex gap-6">
            <Link to="/charities" className="hover:text-zinc-400 transition-colors">Charities</Link>
            <Link to="/register" className="hover:text-zinc-400 transition-colors">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
