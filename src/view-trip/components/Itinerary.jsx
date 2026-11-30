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
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <CalendarRange className="size-5" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Your itinerary</h2>
          <p className="text-sm text-muted-foreground">A day-by-day plan crafted around your trip.</p>
        </div>
      </div>

      <div className="relative space-y-10 before:absolute before:left-[15px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-gradient-to-b before:from-blue-600 before:via-cyan-500 before:to-teal-400 sm:before:left-[19px]">
        {days.map((day, index) => (
          <div key={day.label ?? index} className="relative pl-10 sm:pl-14">
            {/* Timeline node */}
            <span className="absolute left-0 top-0 flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-teal-500 text-sm font-bold text-white shadow-md sm:size-10">
              {index + 1}
            </span>

            <div className="mb-4">
              <h3 className="text-lg font-semibold tracking-tight text-foreground">{day.label}</h3>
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
