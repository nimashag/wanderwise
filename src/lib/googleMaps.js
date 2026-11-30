// Shared Google Maps JS API loader. Ensures the script is injected once and the
// requested library is returned. Reused by autocomplete and place photos.

let scriptPromise
const libraryPromises = {}

function loadGoogleMaps(apiKey) {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      if (window.google?.maps?.importLibrary) {
        resolve()
        return
      }

      if (window.google?.maps) {
        reject(new Error('Google Maps was already loaded without the library loader. Refresh the page and try again.'))
        return
      }

      const script = document.createElement('script')
      const callbackName = '__wanderwiseGoogleMapsReady'
      const params = new URLSearchParams({
        key: apiKey,
        v: 'weekly',
        loading: 'async',
        callback: callbackName,
      })
      script.src = `https://maps.googleapis.com/maps/api/js?${params}`
      script.async = true
      script.defer = true
      window[callbackName] = () => {
        delete window[callbackName]
        if (typeof window.google?.maps?.importLibrary !== 'function') {
          reject(new Error('Google Maps loaded without its library loader. Check the Maps JavaScript API configuration.'))
          return
        }
        resolve()
      }
      script.onerror = () => {
        delete window[callbackName]
        reject(new Error('Google Maps could not be loaded. Check your API key and Maps Platform settings.'))
      }
      document.head.appendChild(script)
    }).catch((error) => {
      scriptPromise = undefined
      throw error
    })
  }

  return scriptPromise
}

// Load a specific Maps library (e.g. 'places', 'maps'), cached per library name.
export function loadGoogleMapsLibrary(apiKey, library) {
  if (!libraryPromises[library]) {
    libraryPromises[library] = loadGoogleMaps(apiKey)
      .then(() => window.google.maps.importLibrary(library))
      .catch((error) => {
        libraryPromises[library] = undefined
        throw error
      })
  }

  return libraryPromises[library]
}
