import { CalendarRange } from 'lucide-react'
import PlaceCard from './PlaceCard'

// Gemini output varies. Normalize the itinerary into:
// [{ label: 'Day 1', theme: '...', activities: [...] }]
function normalizeItinerary(tripData) {
  if (!tripData) return []
  const raw = tripData.itinerary ?? tripData.Itinerary ?? tripData.travel_plan ?? null
  if (!raw) return []

  // Case 1: array of day objects
  if (Array.isArray(raw)) {
    return raw.map((day, index) => ({
      label: day.day ?? day.title ?? `Day ${index + 1}`,
      theme: day.theme ?? day.plan ?? '',
      activities: day.activities ?? day.places ?? day.plan ?? [],
    }))
  }

  // Case 2: object keyed day_1, day_2, ...
  return Object.entries(raw)
    .sort(([a], [b]) => {
      const na = Number(a.replace(/\D/g, '')) || 0
      const nb = Number(b.replace(/\D/g, '')) || 0
      return na - nb
    })
    .map(([key, value], index) => {
      const num = key.replace(/[^0-9]/g, '') || index + 1
      const activities = Array.isArray(value)
        ? value
        : value.activities ?? value.places ?? value.plan ?? []
      return {
        label: `Day ${num}`,
        theme: value?.theme ?? value?.title ?? '',
        activities: Array.isArray(activities) ? activities : [],
      }
    })
}

function Itinerary({ trip, destination }) {
  const days = normalizeItinerary(trip?.tripData)

  if (days.length === 0) return null

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="glass flex size-11 items-center justify-center rounded-xl text-gold">
          <CalendarRange className="size-5" />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Day by day</p>
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Your itinerary</h2>
        </div>
      </div>

      <div className="relative space-y-10 before:absolute before:left-[17px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-gradient-to-b before:from-gold before:via-gold/60 before:to-primary/40 sm:before:left-[21px]">
        {days.map((day, index) => (
          <div key={day.label ?? index} className="relative pl-12 sm:pl-16">
            {/* Timeline node */}
            <span className="absolute left-0 top-0 flex size-9 items-center justify-center rounded-full bg-gold font-serif text-sm font-semibold text-accent-foreground shadow-lg shadow-black/20 ring-4 ring-background/70 sm:size-11">
              {index + 1}
            </span>

            <div className="mb-4">
              <h3 className="font-serif text-lg font-semibold tracking-tight text-foreground sm:text-xl">{day.label}</h3>
              {day.theme && <p className="text-sm text-muted-foreground">{day.theme}</p>}
            </div>

            <div className="space-y-4">
              {day.activities.map((place, placeIndex) => (
                <PlaceCard key={place.place_name ?? place.placeName ?? placeIndex} place={place} destination={destination} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Itinerary
