import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore'
import { Compass, LoaderCircle, Luggage, MapPinOff, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/service/firebaseConfig'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth-context'
import Reveal from '@/components/custom/Reveal'
import MyTripCard from './components/MyTripCard'

// Cinematic background image for the trips view, matching the luxury theme.
const BG_IMAGE =
  'https://images.unsplash.com/photo-1484950763426-56b5bf172dbb?q=80&w=2400&auto=format&fit=crop'

function MyTrips() {
  const { user, requestSignIn } = useAuth()
  const [trips, setTrips] = useState([])
  // 'loading' | 'ready' | 'empty' | 'signedout' | 'error'
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true

    async function fetchTrips() {
      if (!user?.email) {
        setStatus('signedout')
        return
      }

      setStatus('loading')
      try {
        const tripsQuery = query(
          collection(db, 'AITrips'),
          where('userEmail', '==', user.email),
        )
        const snapshot = await getDocs(tripsQuery)
        if (!active) return

        const results = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        // Newest first — doc IDs are Date.now() timestamps.
        results.sort((a, b) => Number(b.id) - Number(a.id))

        setTrips(results)
        setStatus(results.length ? 'ready' : 'empty')
      } catch (error) {
        if (!active) return
        console.error('Failed to load trips:', error)
        toast.error('Could not load your trips. Please try again.')
        setStatus('error')
      }
    }

    fetchTrips()

    return () => {
      active = false
    }
  }, [user])

  const handleDelete = useCallback(async (tripId) => {
    try {
      await deleteDoc(doc(db, 'AITrips', tripId))
      setTrips((current) => {
        const next = current.filter((trip) => trip.id !== tripId)
        if (next.length === 0) setStatus('empty')
        return next
      })
      toast.success('Trip deleted')
    } catch (error) {
      console.error('Failed to delete trip:', error)
      toast.error('Could not delete this trip. Please try again.')
      throw error
    }
  }, [])

  if (status === 'loading') {
    return (
      <ThemedBackground>
        <div className="flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center gap-4 text-muted-foreground">
          <LoaderCircle className="size-8 animate-spin text-gold" />
          <p className="text-sm">Loading your trips…</p>
        </div>
      </ThemedBackground>
    )
  }

  if (status === 'signedout' || status === 'empty' || status === 'error') {
    const copy = {
      signedout: {
        title: 'Sign in to see your trips',
        body: 'Your saved trips are tied to your Google account. Sign in to view and build your collection.',
      },
      empty: {
        title: 'No trips yet',
        body: "You haven't saved any trips yet. Plan your first adventure and it'll show up here.",
      },
      error: {
        title: 'Something went wrong',
        body: 'We ran into a problem loading your trips. Please try again in a moment.',
      },
    }[status]

    return (
      <ThemedBackground>
        <div className="flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center gap-5 px-4 text-center">
          <span className="glass flex size-16 items-center justify-center rounded-2xl text-gold">
            {status === 'empty' ? <Luggage className="size-8" /> : <MapPinOff className="size-8" />}
          </span>
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">{copy.title}</h1>
            <p className="max-w-md text-sm text-muted-foreground">{copy.body}</p>
          </div>
          {status === 'signedout' ? (
            <Button className="rounded-full bg-gold px-6 text-accent-foreground hover:bg-gold/90" onClick={() => requestSignIn()}>
              Sign in
            </Button>
          ) : (
            <Link to="/create-trip">
              <Button className="gap-2 rounded-full bg-gold px-6 text-accent-foreground hover:bg-gold/90">
                <Compass className="size-4" />
                Plan a new trip
              </Button>
            </Link>
          )}
        </div>
      </ThemedBackground>
    )
  }

  return (
    <ThemedBackground>
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <Reveal className="mb-10 flex flex-col items-center gap-3 text-center sm:mb-12">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold shadow-sm shadow-black/10">
            <Sparkles className="size-3.5" />
            Your collection
          </span>
          <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-foreground drop-shadow-sm sm:text-5xl lg:text-6xl">
            My Trips
          </h1>
          <p className="max-w-xl text-pretty text-base leading-relaxed text-foreground/70 sm:text-lg">
            All the adventures you've planned, in one place.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip, index) => (
            <Reveal key={trip.id} delay={index * 80}>
              <MyTripCard trip={trip} onDelete={handleDelete} />
            </Reveal>
          ))}
        </div>
      </div>
    </ThemedBackground>
  )
}

// Shared luxury background: a full-page fixed image under a soft white wash,
// so every state of this page matches the create-trip and view-trip theme.
function ThemedBackground({ children }) {
  return (
    <main className="relative min-h-[calc(100vh-5rem)] overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <img
          src={BG_IMAGE}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/70 to-white/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,rgba(255,255,255,0.35)_100%)]" />
        <div className="animate-float pointer-events-none absolute -right-20 top-24 size-80 rounded-full bg-gold/15 blur-3xl" />
        <div className="animate-float pointer-events-none absolute -left-16 bottom-24 size-96 rounded-full bg-primary/10 blur-3xl [animation-delay:1.5s]" />
      </div>
      <div className="relative">{children}</div>
    </main>
  )
}

export default MyTrips
