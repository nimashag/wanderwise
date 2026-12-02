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
// Firestore's default streaming transport (WebChannel) can be blocked or
// buffered behind some CDNs/proxies, which makes writes hang with no error.
//
// Use AUTO-DETECT long-polling: Firestore probes the streaming transport and
// transparently falls back to long-polling when it's blocked. Forcing
// long-polling unconditionally (experimentalForceLongPolling) can itself hang
// on hosts where the long-poll endpoint is throttled, so auto-detect is the
// safer default for deployed environments like Vercel.
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
})

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
