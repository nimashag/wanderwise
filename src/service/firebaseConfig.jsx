// Firebase initialization. Config values come from Vite env vars (see
// .env.example). The Firebase web config is not secret — access is controlled
// by Firestore security rules — but keeping it in env keeps all config in one
// place and consistent with the other keys.
import { initializeApp } from 'firebase/app'
import { initializeFirestore } from 'firebase/firestore'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

export const app = initializeApp(firebaseConfig)

// Use initializeFirestore (not getFirestore) so we can control the transport.
// Firestore's default streaming transport (WebChannel/QUIC) is sometimes
// silently blocked or buffered behind CDNs, proxies, or on some hosts (e.g. a
// Vercel deployment) — which makes writes hang forever with no error.
//
// We FORCE long-polling rather than auto-detect: auto-detection first probes
// the streaming transport, and on hosts where that transport is silently
// buffered (not refused) the probe itself can hang, so the fallback never
// kicks in and setDoc() never resolves. Forcing long-polling skips the probe
// and uses plain HTTP from the first request, which completes reliably.
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
})

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
