import { useState } from 'react'
import DestinationAutocomplete from '@/components/custom/DestinationAutocomplete'

function CreateTrip() {
  const [destination, setDestination] = useState(null)

  return (
    <div className='sm:px-10 md:px-32 lg:px-56 xl:px-10 px-5 mt-10 justify-center text-center'>
      <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Tell us your travel preferences, and we'll craft a personalized itinerary just for you!
      </h2>
      <p className="text-lg text-muted-foreground sm:text-xl mt-5">
        Just provide some basic information about your trip, and our AI-powered platform will generate a customized travel plan that suits your interests and needs.
      </p>

      <div className="mt-16 flex flex-col items-center justify-center gap-6">
          <h2 className="text-xl font-semibold text-foreground sm:text-xl">
            What is your destination of choice?
          </h2>
          <div className="w-full max-w-xl text-left">
            {import.meta.env.VITE_GOOGLE_PLACE_API_KEY ? (
              <DestinationAutocomplete
                apiKey={import.meta.env.VITE_GOOGLE_PLACE_API_KEY}
                onSelect={setDestination}
              />
            ) : (
              <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                Google Places API key is missing. Add VITE_GOOGLE_PLACE_API_KEY to .env.local and restart the dev server.
              </p>
            )}
            {destination && (
              <p className="mt-3 text-sm text-muted-foreground">
                Selected: <span className="font-medium text-foreground">{destination.name}</span>
              </p>
            )}
          </div>
      </div>
    </div>
  )
}

export default CreateTrip
