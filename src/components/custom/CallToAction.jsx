import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Reveal from './Reveal.jsx'

const CTA_IMAGE =
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2200&q=80'

function CallToAction() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <Reveal className="group relative isolate overflow-hidden rounded-[2.5rem] px-6 py-24 text-center shadow-2xl shadow-black/30 sm:px-12">
        <img
          src={CTA_IMAGE}
          alt=""
          aria-hidden="true"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden'
          }}
          className="absolute inset-0 -z-20 h-full w-full scale-105 object-cover transition-transform duration-[2s] ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/90 via-black/70 to-black/85" />

        {/* Floating gold accents */}
        <div className="animate-float pointer-events-none absolute left-10 top-10 -z-0 size-24 rounded-full bg-gold/30 blur-2xl" />
        <div className="animate-float pointer-events-none absolute bottom-12 right-14 -z-0 size-32 rounded-full bg-gold/20 blur-3xl [animation-delay:1.5s]" />

        <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-white/90 backdrop-blur-md">
          Start in under a minute
        </span>
        <h2 className="mx-auto mt-5 max-w-2xl font-serif text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
          Your next unforgettable journey starts here
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-white/80">
          Let WanderWise handle the planning. You focus on the memories.
        </p>
        <Link to="/create-trip" className="mt-8 inline-block">
          <Button
            size="lg"
            className="h-12 gap-2 rounded-full bg-gold px-8 text-sm font-semibold tracking-wide text-accent-foreground shadow-lg shadow-black/25 hover:bg-gold/90"
          >
            Start planning free
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </Reveal>
    </section>
  )
}

export default CallToAction
