import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Sparkles, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'

const HERO_SLIDES = [
  {
    name: 'Swiss Alps',
    country: 'Switzerland',
    image:
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=2400&q=80',
    alt: 'Snow-capped peaks of the Swiss Alps at dawn',
  },
  {
    name: 'Kyoto',
    country: 'Japan',
    image:
      'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=2400&q=80',
    alt: 'A pagoda and traditional streets in Kyoto, Japan',
  },
  // {
  //   name: 'Maldives',
  //   country: 'Indian Ocean',
  //   image:
  //     'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=2400&q=80',
  //   alt: 'A palm-fringed white-sand beach and turquoise water in the Maldives',
  // },
  {
    name: 'Sydney',
    country: 'Australia',
    image: '/sydney.png',
    alt: 'The Sydney Opera House on the harbour, Australia',
  },
]

const SLIDE_INTERVAL = 6000

function Hero() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setActive((cur) => (cur + 1) % HERO_SLIDES.length)
    }, SLIDE_INTERVAL)
    return () => clearInterval(id)
  }, [])

  const current = HERO_SLIDES[active]

  return (
    <section className="relative isolate min-h-[92vh] w-full overflow-hidden">
      {/* Rotating background banner */}
      {HERO_SLIDES.map((slide, i) => (
        <img
          key={slide.name}
          src={slide.image}
          alt={slide.alt}
          aria-hidden={i !== active}
          className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-[1500ms] ease-out ${
            i === active ? 'animate-kenburns opacity-100' : 'opacity-0'
          }`}
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden'
          }}
        />
      ))}
      {/* Cinematic overlays, weighted to the left for left-aligned text */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/45 to-black/20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

      <div className="mx-auto flex min-h-[92vh] max-w-7xl flex-col justify-center gap-7 px-4 py-28 sm:px-6 lg:px-8">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-gold backdrop-blur-md">
          <Sparkles className="size-3.5" />
          AI-crafted luxury travel
        </span>

        <h1 className="max-w-3xl font-serif text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-7xl md:text-8xl">
          Journeys designed
          <span className="mt-1 block italic text-gold">around you</span>
        </h1>

        <p className="max-w-xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
          WanderWise turns a single idea into a flawless, personalized itinerary,
          hand-picked stays, curated experiences, and every detail arranged. Effortless
          travel, tailored to your taste.
        </p>

        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link to="/create-trip">
            <Button
              size="lg"
              className="h-12 gap-2 rounded-full bg-gold px-8 text-sm font-semibold tracking-wide text-accent-foreground shadow-xl shadow-black/30 transition-transform hover:bg-gold/90 hover:-translate-y-0.5"
            >
              Plan my journey
              <ArrowRight className="size-4" />
            </Button>
          </Link>
          <Link to="/create-trip">
            <Button
              size="lg"
              variant="outline"
              className="h-12 rounded-full border-white/40 bg-white/5 px-8 text-sm font-semibold tracking-wide text-white backdrop-blur-md hover:bg-white/15 hover:text-white"
            >
              Explore destinations
            </Button>
          </Link>
        </div>

        {/* Trust strip */}
        <div className="mt-6 flex items-center gap-3 text-sm text-white/85">
          <span className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-4 fill-gold text-gold" />
            ))}
          </span>
          <span className="h-4 w-px bg-white/25" />
          <span>Loved by 20,000+ discerning travelers</span>
        </div>
      </div>

      {/* Current destination rail, bottom-right */}
      <div className="absolute bottom-10 right-6 z-10 flex flex-col items-end gap-4 sm:right-10 lg:right-12">
        <div className="glass-dark flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-white">
          <MapPin className="size-3.5 text-gold" />
          <span className="transition-all duration-500">
            {current.name}, {current.country}
          </span>
        </div>
        <div className="flex flex-col items-end gap-2">
          {HERO_SLIDES.map((slide, i) => (
            <button
              key={slide.name}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${slide.name}`}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === active ? 'w-10 bg-gold' : 'w-5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom fade into page */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  )
}

export default Hero
