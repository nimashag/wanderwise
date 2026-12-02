import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'

const DESTINATIONS = [
  {
    name: 'Santorini',
    country: 'Greece',
    image:
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Amalfi Coast',
    country: 'Italy',
    image:
      'https://images.unsplash.com/photo-1612698093158-e07ac200d44e?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Kyoto',
    country: 'Japan',
    image:
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Swiss Alps',
    country: 'Switzerland',
    image:
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Bali',
    country: 'Indonesia',
    image:
      'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Paris',
    country: 'France',
    image:
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Maldives',
    country: 'Indian Ocean',
    image:
      'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Dubai',
    country: 'UAE',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Marrakech',
    country: 'Morocco',
    image:
      'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'New York',
    country: 'USA',
    image:
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=900&q=80',
  },
]

function Card({ destination }) {
  return (
    <Link
      to="/create-trip"
      className="group relative block h-72 w-56 shrink-0 overflow-hidden rounded-3xl shadow-lg shadow-black/20 sm:h-80 sm:w-64"
    >
      <img
        src={destination.image}
        alt={`${destination.name}, ${destination.country}`}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.visibility = 'hidden'
          e.currentTarget.parentElement.style.background =
            'linear-gradient(135deg, var(--primary), oklch(0.4 0.06 165))'
        }}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <span className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-gold">
          <MapPin className="size-3" />
          {destination.country}
        </span>
        <h3 className="font-serif text-xl font-semibold text-white">{destination.name}</h3>
      </div>
    </Link>
  )
}

function DestinationCarousel() {
  // Duplicate the list so the -50% loop is seamless.
  const loop = [...DESTINATIONS, ...DESTINATIONS]

  return (
    <section className="py-24">
      <div className="mx-auto mb-10 max-w-2xl px-4 text-center sm:px-6">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Signature escapes
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Wander through the world's finest
        </h2>
      </div>

      {/* Full-bleed marquee with fade edges */}
      <div className="marquee-paused group relative w-full overflow-hidden">
        {/* Edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent sm:w-40" />

        <div
          className="animate-marquee flex w-max gap-5 px-2.5"
          style={{ '--marquee-duration': '60s' }}
        >
          {loop.map((d, i) => (
            <Card key={`${d.name}-${i}`} destination={d} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default DestinationCarousel
