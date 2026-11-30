import { useEffect, useState } from 'react'
import { loadGoogleMapsLibrary } from '@/lib/googleMaps'

const API_KEY = import.meta.env.VITE_GOOGLE_PLACE_API_KEY

// Cache resolved image URLs by query so the same place isn't fetched twice.
const photoCache = new Map()

// --- Source 1: Google Places Photos (requires a billed key) ------------------
// Real photos of the actual place/hotel. The Maps Demo Key cannot serve photos,
// so this returns null with a demo key and we fall through to the sources below.
// Once a billing-enabled key is in place, this starts working with no code change.
async function fromGooglePlaces(query) {
  if (!API_KEY) return null

  const { Place } = await loadGoogleMapsLibrary(API_KEY, 'places')
  const { places } = await Place.searchByText({
    textQuery: query,
    fields: ['photos'],
    maxResultCount: 1,
  })

  const photo = places?.[0]?.photos?.[0]
  return photo ? photo.getURI({ maxWidth: 800, maxHeight: 600 }) : null
}

// --- Source 2: Wikipedia -----------------------------------------------------
// Keyless fallback. Best for notable landmarks, parks, temples, famous hotels.
async function fromWikipedia(query) {
  const endpoint = 'https://en.wikipedia.org/w/api.php'

  const searchParams = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: query,
    srlimit: '1',
    format: 'json',
    origin: '*',
  })
  const searchRes = await fetch(`${endpoint}?${searchParams}`)
  const searchData = await searchRes.json()
  const title = searchData?.query?.search?.[0]?.title
  if (!title) return null

  const imageParams = new URLSearchParams({
    action: 'query',
    prop: 'pageimages',
    piprop: 'thumbnail',
    pithumbsize: '800',
    titles: title,
    format: 'json',
    origin: '*',
  })
  const imageRes = await fetch(`${endpoint}?${imageParams}`)
  const imageData = await imageRes.json()
  const pages = imageData?.query?.pages ?? {}
  return Object.values(pages)[0]?.thumbnail?.source ?? null
}

// --- Source 3: Openverse -----------------------------------------------------
// Keyless, CORS-enabled Creative Commons image search (Wikimedia/Flickr).
// Catches places Wikipedia misses (smaller hotels, markets, etc.).
async function fromOpenverse(query) {
  const params = new URLSearchParams({
    q: query,
    page_size: '1',
    mature: 'false',
  })
  const res = await fetch(`https://api.openverse.org/v1/images/?${params}`)
  if (!res.ok) return null
  const data = await res.json()
  return data?.results?.[0]?.thumbnail ?? data?.results?.[0]?.url ?? null
}

// Try each source in order; first hit wins. A failing source is skipped.
async function fetchPlaceImage(query) {
  if (photoCache.has(query)) return photoCache.get(query)

  const sources = [fromGooglePlaces, fromWikipedia, fromOpenverse]

  let url = null
  for (const source of sources) {
    try {
      url = await source(query)
    } catch {
      url = null
    }
    if (url) break
  }

  photoCache.set(query, url)
  return url
}

function PlaceImage({ query, alt, fallbackEmoji = '📍', className = '' }) {
  const [src, setSrc] = useState(() => photoCache.get(query) ?? null)
  const [state, setState] = useState(() => (photoCache.get(query) ? 'ready' : 'loading'))

  useEffect(() => {
    let active = true

    if (!query) {
      setState('error')
      return undefined
    }

    if (photoCache.has(query)) {
      const cached = photoCache.get(query)
      setSrc(cached)
      setState(cached ? 'ready' : 'error')
      return undefined
    }

    setState('loading')
    fetchPlaceImage(query)
      .then((url) => {
        if (!active) return
        setSrc(url)
        setState(url ? 'ready' : 'error')
      })
      .catch(() => {
        if (active) setState('error')
      })

    return () => {
      active = false
    }
  }, [query])

  const base =
    'relative size-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900'

  if (state === 'ready' && src) {
    return (
      <div className={`${base} ${className}`}>
        <img
          src={src}
          alt={alt ?? query}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setState('error')}
        />
      </div>
    )
  }

  if (state === 'loading') {
    return <div className={`${base} animate-pulse ${className}`} aria-hidden="true" />
  }

  return (
    <div className={`${base} flex items-center justify-center text-4xl ${className}`} aria-hidden="true">
      {fallbackEmoji}
    </div>
  )
}

export default PlaceImage
