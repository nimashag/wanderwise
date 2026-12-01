import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth'
import { auth, googleProvider } from '@/service/firebaseConfig'
import { AuthContext } from './auth-context'

// Mirror the signed-in user into localStorage so isSignedIn is correct on the
// very first paint (before Firebase re-hydrates its own session).
const STORAGE_KEY = 'user'

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? null
  } catch {
    return null
  }
}

// Normalize a Firebase user into the simple shape the app uses everywhere.
function toAppUser(firebaseUser) {
  if (!firebaseUser) return null
  return {
    uid: firebaseUser.uid,
    name: firebaseUser.displayName,
    email: firebaseUser.email,
    picture: firebaseUser.photoURL,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)
  // Callback to run once right after a successful sign-in (e.g. generate a trip
  // after the user authenticates from the CreateTrip flow).
  const pendingAction = useRef(null)

  // Track the Firebase session. Firebase persists it across reloads itself, so
  // this fires on load and on every sign-in / sign-out.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      const appUser = toAppUser(firebaseUser)
      setUser(appUser)
      if (appUser) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appUser))
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    })
    return unsubscribe
  }, [])

  const login = useCallback(async () => {
    setIsSigningIn(true)
    try {
      const { user: firebaseUser } = await signInWithPopup(auth, googleProvider)
      const appUser = toAppUser(firebaseUser)
      setDialogOpen(false)
      toast.success(`Signed in as ${appUser.email}`)

      if (typeof pendingAction.current === 'function') {
        const action = pendingAction.current
        pendingAction.current = null
        await action(appUser)
      }
    } catch (error) {
      // Popup closed / cancelled is not an error worth alarming the user about.
      if (error?.code !== 'auth/popup-closed-by-user' && error?.code !== 'auth/cancelled-popup-request') {
        console.error('Google sign-in failed:', error)
        toast.error('Google sign-in failed. Please try again.')
      }
    } finally {
      setIsSigningIn(false)
    }
  }, [])

  // Open the sign-in dialog. Optionally pass a callback to run after sign-in.
  const requestSignIn = useCallback((callback) => {
    pendingAction.current = typeof callback === 'function' ? callback : null
    setDialogOpen(true)
  }, [])

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth)
      toast.success('Signed out')
    } catch (error) {
      console.error('Sign-out failed:', error)
      toast.error('Could not sign out. Please try again.')
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isSignedIn: Boolean(user),
      isSigningIn,
      login,
      signOut,
      requestSignIn,
      dialogOpen,
      setDialogOpen,
    }),
    [user, isSigningIn, login, signOut, requestSignIn, dialogOpen],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
