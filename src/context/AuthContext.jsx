import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { toast } from 'sonner'
import { useGoogleLogin } from '@react-oauth/google'
import { AuthContext } from './auth-context'

const STORAGE_KEY = 'user'

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)
  // Optional callback to run right after a successful sign-in (e.g. generate a
  // trip once the user authenticates from the CreateTrip flow).
  const [onSignedIn, setOnSignedIn] = useState(null)

  // Keep other tabs in sync when the user signs in/out.
  useEffect(() => {
    function sync(event) {
      if (event.key === STORAGE_KEY) setUser(readStoredUser())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const login = useGoogleLogin({
    flow: 'implicit',
    scope: 'openid email profile',
    onSuccess: async (tokenInfo) => {
      setIsSigningIn(true)
      try {
        const { data } = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenInfo.access_token}` },
        })
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
        setUser(data)
        setDialogOpen(false)
        toast.success(`Signed in as ${data.email}`)

        if (typeof onSignedIn === 'function') {
          await onSignedIn(data)
          setOnSignedIn(null)
        }
      } catch (error) {
        console.error('Could not load Google user profile:', error)
        toast.error('Google sign-in succeeded, but your profile could not be loaded.')
      } finally {
        setIsSigningIn(false)
      }
    },
    onError: (error) => {
      setIsSigningIn(false)
      console.error('Google login error:', error)
      toast.error('Google sign-in failed. Please try again.')
    },
  })

  // Open the sign-in dialog. Optionally pass a callback to run after sign-in.
  const requestSignIn = useCallback((callback) => {
    setOnSignedIn(() => (typeof callback === 'function' ? callback : null))
    setDialogOpen(true)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
    toast.success('Signed out')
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
