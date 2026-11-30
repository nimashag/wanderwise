import { Link } from 'react-router-dom'
import { CalendarDays, Coins, UsersRound } from 'lucide-react'
import PlaceImage from '@/components/custom/PlaceImage'
import { countryCodeFromDestination, flagUrlFromCode } from '@/lib/countries'

function MyTripCard({ trip }) {
  const selection = trip?.userSelection ?? {}
  const destination =
    selection.location?.formatted_address ??
    selection.location?.description ??
    selection.location ??
    'Your trip'

  const hasDestination = typeof destination === 'string' && destination !== 'Your trip'
  // Show the country flag as the card image; fall back to a scenic photo when
  // the country can't be resolved from the destination string.
  const photoQuery = hasDestination ? `${destination} skyline landmarks` : undefined
  const flagUrl = flagUrlFromCode(countryCodeFromDestination(destination), 320)

  const days = selection.noOfDays
    ? `${selection.noOfDays} Day${Number(selection.noOfDays) > 1 ? 's' : ''}`
    : null

  return (
    <Link
      to={`/view-trip/${trip.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
    >
      <div className="relative h-44 w-full overflow-hidden bg-muted">
        {flagUrl ? (
          <img
            src={flagUrl}
            alt={`Flag of ${destination}`}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          /* No flag match — fall back to a scenic destination photo */
          <PlaceImage query={photoQuery} alt={destination} fallbackEmoji="🌍" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-1 text-base font-semibold tracking-tight text-foreground">
          {destination}
        </h3>

        <div className="mt-auto flex flex-wrap gap-2 text-xs text-muted-foreground">
          {days && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-medium">
              <CalendarDays className="size-3.5" />
              {days}
            </span>
          )}
          {selection.budget && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-medium">
              <Coins className="size-3.5" />
              {selection.budget}
            </span>
          )}
          {selection.travelers && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-medium">
              <UsersRound className="size-3.5" />
              {selection.travelers}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

export default MyTripCard
