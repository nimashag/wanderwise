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
        <span className="glass flex size-11 items-center justify-center rounded-xl text-gold">
          <BedDouble className="size-5" />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Curated stays</p>
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Where to stay</h2>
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
