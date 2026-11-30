import { useEffect, useState } from 'react'

const API_KEY = import.meta.env.VITE_GOOGLE_PLACE_API_KEY

// Desired photo dimensions for the Places Photo API.
const PHOTO_MAX_WIDTH = 800
const PHOTO_MAX_HEIGHT = 600

// Cache resolved image URLs by query so the same place isn't fetched twice.
const photoCache = new Map()

// --- Source 1: Google Places Photos (requires a billed key) ------------------
// Real photos of the actual place/hotel using the Places API (New).
//
// Flow:
//   1. Text Search the place name -> the first result exposes a `photos` array.
//   2. Each photo carries a `name` (the photo reference, e.g.
//      "places/ABC/photos/XYZ"), which is the modern equivalent of the classic
//      `photo_reference`.
//   3. Build the Places Photo media URL from that reference and return it so the
//      <img> tag can render the real photo.
//
// The Places API (New) supports browser CORS, so this works directly from the
// frontend once a billing-enabled key with the "Places API (New)" is in place.
async function fromGooglePlaces(query) {
  if (!API_KEY) return null

  const searchRes = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': API_KEY,
      // Only ask for the photo reference to keep the response small.
      'X-Goog-FieldMask': 'places.photos.name',
    },
    body: JSON.stringify({ textQuery: query, maxResultCount: 1 }),
  })

  if (!searchRes.ok) return null

  const searchData = await searchRes.json()
  // `photoName` is the photo reference, e.g. "places/ABC123/photos/XYZ789".
  const photoName = searchData?.places?.[0]?.photos?.[0]?.name
  if (!photoName) return null

  // Build the Places Photo media URL. `skipHttpRedirect=true` makes the API
  // return JSON containing the final image URI instead of a 302 redirect, which
  // is friendlier for fetch() from the browser.
  const photoParams = new URLSearchParams({
    maxWidthPx: String(PHOTO_MAX_WIDTH),
    maxHeightPx: String(PHOTO_MAX_HEIGHT),
    skipHttpRedirect: 'true',
    key: API_KEY,
  })
  const photoRes = await fetch(`https://places.googleapis.com/v1/${photoName}/media?${photoParams}`)
  if (!photoRes.ok) return null

  const photoData = await photoRes.json()
  return photoData?.photoUri ?? null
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
