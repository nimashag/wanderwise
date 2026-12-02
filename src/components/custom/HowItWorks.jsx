import { MessageSquareHeart, Wand2, Map } from 'lucide-react'
import Reveal from './Reveal.jsx'

const STEPS = [
  {
    icon: MessageSquareHeart,
    title: 'Tell us your taste',
    body: 'Share your destination, dates, budget and the kind of experiences you love. A few taps is all it takes.',
  },
  {
    icon: Wand2,
    title: 'AI composes the plan',
    body: 'Our engine curates stays, dining and experiences into a seamless day-by-day itinerary made for you.',
  },
  {
    icon: Map,
    title: 'Travel with ease',
    body: 'Review, refine and save your trip. Every detail is organized so you can simply arrive and enjoy.',
  },
]

const SIDE_IMAGE =
  'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80'

function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-secondary/40">
      {/* Decorative floating gold glow */}
      <div className="animate-float pointer-events-none absolute -right-24 top-10 -z-0 size-72 rounded-full bg-gold/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:px-8">
        {/* Left: image panel */}
        <Reveal className="relative">
          <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-black/25">
            <img
              src={SIDE_IMAGE}
              alt="A traveler overlooking a scenic valley at sunrise"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.visibility = 'hidden'
                e.currentTarget.parentElement.style.background =
                  'linear-gradient(135deg, var(--primary), oklch(0.4 0.06 165))'
              }}
              className="h-[460px] w-full object-cover transition-transform duration-[1.2s] ease-out hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
          {/* Floating glass stat card */}
          <div className="glass absolute -bottom-6 -right-4 rounded-2xl px-6 py-4 sm:right-6">
            <p className="font-serif text-3xl font-semibold text-foreground">98%</p>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Travelers loved their plan
            </p>
          </div>
        </Reveal>

        {/* Right: steps */}
        <div>
          <Reveal>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Effortless by design
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Three steps to a perfect trip
            </h2>
          </Reveal>

          <div className="mt-8 flex flex-col gap-4">
            {STEPS.map((step, i) => (
              <Reveal
                key={step.title}
                delay={i * 120}
                className="glass group relative flex items-start gap-4 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-gold group-hover:text-accent-foreground">
                  <step.icon className="size-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-sm font-semibold text-gold">0{i + 1}</span>
                    <h3 className="font-serif text-lg font-semibold text-foreground">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
