import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Reveal from './Reveal.jsx'

const DESTINATIONS = [
  {
    name: 'Santorini',
    country: 'Greece',
    tag: 'Island escape',
    image:
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
    span: 'lg:col-span-2 lg:row-span-2',
  },
  {
    name: 'Kyoto',
    country: 'Japan',
    tag: 'Culture & calm',
    image:
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
    span: '',
  },
  {
    name: 'Amalfi Coast',
    country: 'Italy',
    tag: 'Coastal luxury',
    image:
      'https://images.unsplash.com/photo-1612698093158-e07ac200d44e?auto=format&fit=crop&w=900&q=80',
    span: '',
  },
  {
    name: 'Marrakech',
    country: 'Morocco',
    tag: 'Desert & souks',
    image:
      'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=900&q=80',
    span: '',
  },
  {
    name: 'Swiss Alps',
    country: 'Switzerland',
    tag: 'Mountain retreat',
    image:
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=80',
    span: '',
  },
]

function FeaturedDestinations() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Curated for you
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Destinations worth the journey
          </h2>
        </div>
        <Link
          to="/create-trip"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
        >
          Design a trip anywhere
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </Reveal>

      <div className="mt-10 grid auto-rows-[220px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DESTINATIONS.map((d, i) => (
          <Reveal
            key={d.name}
            as={Link}
            delay={i * 90}
            to="/create-trip"
            className={`group relative block overflow-hidden rounded-3xl ${d.span}`}
          >
            <img
              src={d.image}
              alt={`${d.name}, ${d.country}`}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.visibility = 'hidden'
                e.currentTarget.parentElement.style.background =
                  'linear-gradient(135deg, var(--primary), oklch(0.5 0.08 165))'
              }}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <span className="text-xs font-medium uppercase tracking-wide text-gold">
                {d.tag}
              </span>
              <h3 className="font-serif text-2xl font-semibold text-white">{d.name}</h3>
              <p className="text-sm text-white/70">{d.country}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export default FeaturedDestinations
