import { ExternalLink, MapPin, Star } from 'lucide-react'
import PlaceImage from '@/components/custom/PlaceImage'

function HotelCard({ hotel, destination }) {
  const name = hotel.hotel_name ?? hotel.hotelName ?? hotel.name ?? 'Hotel'
  const address = hotel.address ?? hotel.hotel_address ?? ''
  const price = hotel.price ?? hotel.Price ?? ''
  const rating = hotel.rating ?? hotel.Rating ?? ''
  const description = hotel.description ?? hotel.descriptions ?? ''

  const mapsQuery = encodeURIComponent(`${name} ${address}`)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`

  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noreferrer"
      className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-slate-900/10"
    >
      <div className="relative h-44 w-full overflow-hidden">
        <PlaceImage query={destination ? `${name}, ${destination}` : name} alt={name} fallbackEmoji="🏨" />
        {rating && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <Star className="size-3 fill-yellow-400 text-yellow-400" />
            {rating}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-snug text-foreground">{name}</h3>
          <ExternalLink className="mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        {address && (
          <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            <span className="line-clamp-2">{address}</span>
          </p>
        )}
        {description && (
          <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{description}</p>
        )}
        {price && (
          <p className="mt-auto pt-2 text-sm font-semibold text-primary">{price}</p>
        )}
      </div>
    </a>
  )
}

export default HotelCard
