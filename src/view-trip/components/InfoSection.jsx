import { CalendarDays, Coins, MapPin, Share2, UsersRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import PlaceImage from '@/components/custom/PlaceImage'
import { countryCodeFromDestination, flagUrlFromCode } from '@/lib/countries'

function Chip({ icon, label }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white backdrop-blur-md">
      {icon}
      {label}
    </span>
  )
}

function InfoSection({ trip }) {
  const selection = trip?.userSelection ?? {}
  const destination =
    selection.location?.formatted_address ??
    selection.location?.description ??
    'Your destination'

  const hasDestination = destination !== 'Your destination'
  // Lead with a scenic shot of the place, not a flag or map.
  const photoQuery = hasDestination ? `${destination} skyline landmarks` : undefined
  // Small flag accent beside the title (shown only when we can resolve the country).
  const flagUrl = flagUrlFromCode(countryCodeFromDestination(destination), 80)

  const days = selection.noOfDays
    ? `${selection.noOfDays} Day${Number(selection.noOfDays) > 1 ? 's' : ''}`
    : null

  const share = () => {
    if (navigator.share) {
      navigator.share({ title: 'My WanderWise trip', url: window.location.href }).catch(() => {})
    } else {
      navigator.clipboard?.writeText(window.location.href)
    }
  }

  return (
    <section className="group relative h-72 w-full overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-blue-700 via-cyan-600 to-teal-500 shadow-xl shadow-slate-900/10 sm:h-80 lg:h-[26rem]">
      {/* Full-bleed scenic photo of the destination */}
      <PlaceImage
        query={photoQuery}
        alt={destination}
        fallbackEmoji="🌍"
        className="absolute inset-0 bg-transparent"
      />

      {/* Scrim: strong dark base for legibility on bright photos, fading up.
          A faint top overlay keeps the Share button readable too. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/30 to-transparent" />

      {/* Top row: Share action */}
      <div className="absolute inset-x-0 top-0 flex justify-end p-5 sm:p-6">
        <Button
          variant="outline"
          className="gap-2 rounded-full border-white/30 bg-white/15 text-white backdrop-blur-md hover:bg-white/25 hover:text-white"
          onClick={share}
        >
          <Share2 className="size-4" />
          Share trip
        </Button>
      </div>

      {/* Bottom content: title (with flag accent) + detail chips */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6 sm:p-8 lg:p-10">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur-md">
          <MapPin className="size-3.5" />
          Your trip
        </span>

        <div className="flex items-center gap-3">
          {flagUrl && (
            <img
              src={flagUrl}
              alt={`Flag of ${destination}`}
              className="h-9 w-auto shrink-0 rounded-md shadow-md ring-1 ring-white/30 sm:h-11 lg:h-12"
            />
          )}
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white drop-shadow-md sm:text-4xl lg:text-5xl">
            {destination}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {days && <Chip icon={<CalendarDays className="size-4" />} label={days} />}
          {selection.budget && <Chip icon={<Coins className="size-4" />} label={`${selection.budget} budget`} />}
          {selection.travelers && <Chip icon={<UsersRound className="size-4" />} label={selection.travelers} />}
        </div>
      </div>
    </section>
  )
}

export default InfoSection
