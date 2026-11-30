// Minimal country name -> ISO 3166-1 alpha-2 code lookup, used to pull a flag
// image for a destination. Covers common names and a few aliases. Falls back to
// null when no match is found so callers can skip the flag gracefully.

const NAME_TO_CODE = {
  afghanistan: 'af',
  albania: 'al',
  algeria: 'dz',
  argentina: 'ar',
  australia: 'au',
  austria: 'at',
  bangladesh: 'bd',
  belgium: 'be',
  brazil: 'br',
  canada: 'ca',
  chile: 'cl',
  china: 'cn',
  colombia: 'co',
  croatia: 'hr',
  czechia: 'cz',
  'czech republic': 'cz',
  denmark: 'dk',
  egypt: 'eg',
  finland: 'fi',
  france: 'fr',
  germany: 'de',
  greece: 'gr',
  'hong kong': 'hk',
  hungary: 'hu',
  iceland: 'is',
  india: 'in',
  indonesia: 'id',
  iran: 'ir',
  iraq: 'iq',
  ireland: 'ie',
  israel: 'il',
  italy: 'it',
  japan: 'jp',
  jordan: 'jo',
  kenya: 'ke',
  'south korea': 'kr',
  korea: 'kr',
  malaysia: 'my',
  maldives: 'mv',
  mexico: 'mx',
  morocco: 'ma',
  nepal: 'np',
  netherlands: 'nl',
  'new zealand': 'nz',
  norway: 'no',
  pakistan: 'pk',
  peru: 'pe',
  philippines: 'ph',
  poland: 'pl',
  portugal: 'pt',
  qatar: 'qa',
  romania: 'ro',
  russia: 'ru',
  'saudi arabia': 'sa',
  singapore: 'sg',
  'south africa': 'za',
  spain: 'es',
  'sri lanka': 'lk',
  sweden: 'se',
  switzerland: 'ch',
  taiwan: 'tw',
  thailand: 'th',
  turkey: 'tr',
  'türkiye': 'tr',
  uae: 'ae',
  'united arab emirates': 'ae',
  uk: 'gb',
  'united kingdom': 'gb',
  england: 'gb',
  scotland: 'gb',
  usa: 'us',
  'united states': 'us',
  'united states of america': 'us',
  vietnam: 'vn',
}

// Given a destination string (e.g. "Paris, France", "Colombo, Sri Lanka" or
// "Australia"), try to resolve an ISO country code. The country usually sits in
// the last comma segment, but we check every segment (and the whole string) so
// city-level destinations still resolve. As a last resort we scan for any known
// country name appearing anywhere in the text.
export function countryCodeFromDestination(destination) {
  if (!destination || typeof destination !== 'string') return null

  const normalized = destination.trim().toLowerCase()
  const segments = normalized.split(',').map((s) => s.trim())

  // 1. Exact match on any comma segment, country-last segments first.
  for (const segment of [...segments].reverse()) {
    if (segment && NAME_TO_CODE[segment]) return NAME_TO_CODE[segment]
  }

  // 2. Exact match on the whole string (single-word destinations).
  if (NAME_TO_CODE[normalized]) return NAME_TO_CODE[normalized]

  // 3. Fallback: a known country name appears somewhere in the text.
  for (const name of Object.keys(NAME_TO_CODE)) {
    if (normalized.includes(name)) return NAME_TO_CODE[name]
  }

  return null
}

// Build a flag image URL from flagcdn.com for a given ISO country code.
export function flagUrlFromCode(code, width = 320) {
  if (!code) return null
  return `https://flagcdn.com/w${width}/${code}.png`
}
