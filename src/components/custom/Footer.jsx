import { Link } from 'react-router-dom'
import { Compass, Mail, MapPin, Sparkles } from 'lucide-react'

const QUICK_LINKS = [
  { label: 'Plan a trip', to: '/create-trip' },
  { label: 'My Trips', to: '/my-trips' },
  { label: 'Home', to: '/' },
]

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer-surface relative isolate overflow-hidden text-white">
      {/* Subtle gold glow for warmth + a cool violet one for night-sky depth */}
      <div className="animate-float pointer-events-none absolute -left-24 -top-16 size-72 rounded-full bg-gold/10 blur-3xl" />
      <div className="animate-float pointer-events-none absolute -right-24 bottom-0 size-96 rounded-full bg-indigo-500/10 blur-3xl [animation-delay:1.5s]" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex w-fit items-center gap-2.5" aria-label="WanderWise home">
              <img src="/logo.png" alt="" className="size-10 rounded-xl object-contain" />
              <span className="font-serif text-2xl font-semibold tracking-tight text-white">
                Wander<span className="text-gold">wise</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              AI-crafted luxury travel. We turn a single idea into a flawless,
              personalized itinerary, so you can simply arrive and enjoy.
            </p>
            <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-gold backdrop-blur-md">
              <Sparkles className="size-3.5" />
              Journeys designed around you
            </span>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-[0.16em] text-gold">
              Explore
            </h3>
            <ul className="mt-4 space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact / CTA */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-[0.16em] text-gold">
              Get in touch
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-gold" />
                <a href="mailto:hello@wanderwise.app" className="transition-colors hover:text-gold">
                  hello@wanderwise.app
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 shrink-0 text-gold" />
                <span>Anywhere you wander</span>
              </li>
            </ul>
            <Link
              to="/create-trip"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold tracking-wide text-accent-foreground shadow-lg shadow-black/25 transition-transform hover:-translate-y-0.5 hover:bg-gold/90"
            >
              <Compass className="size-4" />
              Start planning
            </Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/60 sm:flex-row">
          <p>&copy; {year} WanderWise. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Crafted for discerning travelers
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
