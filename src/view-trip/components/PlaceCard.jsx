import { Clock, MapPin, Star, Ticket } from 'lucide-react'
import PlaceImage from '@/components/custom/PlaceImage'

function PlaceCard({ place, destination }) {
  const name = place.place_name ?? place.placeName ?? place.name ?? 'Place'
  const details = place.place_details ?? place.placeDetails ?? place.details ?? ''
  const pricing = place.ticket_pricing ?? place.ticketPricing ?? ''
  const rating = place.rating ?? ''
  const travelTime = place.time_to_travel ?? place.timeToTravel ?? place.time_travel ?? ''
  const bestTime = place.best_time_to_visit ?? place.bestTimeToVisit ?? ''

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`

  return (
    <div className="group flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-slate-900/5 sm:flex-row">
      <a
        href={mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl sm:h-32 sm:w-44"
      >
        <PlaceImage query={destination ? `${name}, ${destination}` : name} alt={name} fallbackEmoji="📍" />
      </a>

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-semibold leading-snug text-foreground">{name}</h4>
          {rating && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
              <Star className="size-3 fill-yellow-400 text-yellow-400" />
              {rating}
            </span>
          )}
        </div>

        {details && <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{details}</p>}

        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-xs text-muted-foreground">
          {bestTime && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-primary" />
              {bestTime}
            </span>
          )}
          {travelTime && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-primary" />
              {travelTime}
            </span>
          )}
          {pricing && (
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="size-3.5 text-primary" />
              {pricing}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default PlaceCard
