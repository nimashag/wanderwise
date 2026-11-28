import { useEffect, useRef, useState } from 'react'

let placesLibraryPromise

function loadPlacesLibrary(apiKey) {
  if (!placesLibraryPromise) {
    placesLibraryPromise = new Promise((resolve, reject) => {
      if (window.google?.maps?.importLibrary) {
        resolve(window.google.maps.importLibrary('places'))
        return
      }

      const script = document.createElement('script')
      const params = new URLSearchParams({ key: apiKey, v: 'weekly', loading: 'async' })
      script.src = `https://maps.googleapis.com/maps/api/js?${params}`
      script.async = true
      script.defer = true
      script.onload = () => resolve(window.google.maps.importLibrary('places'))
      script.onerror = () => reject(new Error('Google Maps could not be loaded. Check your API key and Maps Platform settings.'))
      document.head.appendChild(script)
    }).catch((error) => {
      placesLibraryPromise = undefined
      throw error
    })
  }

  return placesLibraryPromise
}

function DestinationAutocomplete({ apiKey, onSelect }) {
  const [input, setInput] = useState('')
  const [places, setPlaces] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [error, setError] = useState('')
  const requestId = useRef(0)

  useEffect(() => {
    let active = true
    loadPlacesLibrary(apiKey)
      .then((library) => {
        if (active) setPlaces(library)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message)
      })

    return () => {
      active = false
    }
  }, [apiKey])

  useEffect(() => {
    if (!places || input.trim().length < 2) {
      setSuggestions([])
      return undefined
    }

    const currentRequestId = ++requestId.current
    const timeoutId = window.setTimeout(async () => {
      try {
        const { suggestions: results = [] } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: input.trim(),
        })
        if (currentRequestId === requestId.current) {
          setSuggestions(results.map((item) => item.placePrediction).filter(Boolean))
          setError('')
        }
      } catch {
        if (currentRequestId === requestId.current) {
          setSuggestions([])
          setError('Could not search destinations. Check that Places API (New) is enabled for this key.')
        }
      }
    }, 250)

    return () => window.clearTimeout(timeoutId)
  }, [input, places])

  async function chooseDestination(prediction) {
    setInput(prediction.text.toString())
    setSuggestions([])
    setError('')

    try {
      const place = prediction.toPlace()
      await place.fetchFields({ fields: ['formattedAddress', 'location'] })
      onSelect({
        name: prediction.text.toString(),
        address: place.formattedAddress,
        placeId: prediction.placeId,
        location: place.location
          ? { lat: place.location.lat(), lng: place.location.lng() }
          : null,
      })
    } catch {
      onSelect({ name: prediction.text.toString(), placeId: prediction.placeId })
    }
  }

  return (
    <div className="relative w-full">
      <input
        type="text"
        value={input}
        onChange={(event) => {
          setInput(event.target.value)
          onSelect(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setSuggestions([])
        }}
        placeholder="Search for a city or destination..."
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0}
        className="h-[52px] w-full rounded-xl border border-border bg-background px-4 text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15"
      />
      {suggestions.length > 0 && (
        <ul className="absolute z-50 mt-2 max-h-72 w-full overflow-auto rounded-xl border border-border bg-background p-1 shadow-lg" role="listbox">
          {suggestions.map((prediction) => (
            <li key={prediction.placeId} role="option" aria-selected="false">
              <button
                type="button"
                onClick={() => chooseDestination(prediction)}
                className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-foreground transition hover:bg-muted focus:bg-muted focus:outline-none"
              >
                {prediction.text.toString()}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  )
}

export default DestinationAutocomplete
