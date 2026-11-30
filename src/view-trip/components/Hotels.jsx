import { BedDouble } from 'lucide-react'
import HotelCard from './HotelCard'

function Hotels({ trip, destination }) {
  const hotels =
    trip?.tripData?.hotel_options ??
    trip?.tripData?.hotels ??
    trip?.tripData?.hotelOptions ??
    []

  if (!Array.isArray(hotels) || hotels.length === 0) return null

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <BedDouble className="size-5" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Where to stay</h2>
          <p className="text-sm text-muted-foreground">Hand-picked hotel recommendations for your trip.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {hotels.map((hotel, index) => (
          <HotelCard key={hotel.hotel_name ?? hotel.hotelName ?? index} hotel={hotel} destination={destination} />
        ))}
      </div>
    </section>
  )
}

export default Hotels
