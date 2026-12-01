import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore'
import { Compass, LoaderCircle, Luggage, MapPinOff } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/service/firebaseConfig'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth-context'
import MyTripCard from './components/MyTripCard'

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
      <div className="flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center gap-4 text-muted-foreground">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm">Loading your trips…</p>
      </div>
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
      <div className="flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center gap-5 px-4 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          {status === 'empty' ? <Luggage className="size-8" /> : <MapPinOff className="size-8" />}
        </span>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{copy.title}</h1>
          <p className="max-w-md text-sm text-muted-foreground">{copy.body}</p>
        </div>
        {status === 'signedout' ? (
          <Button className="rounded-full px-6" onClick={() => requestSignIn()}>
            Sign in
          </Button>
        ) : (
          <Link to="/create-trip">
            <Button className="rounded-full px-6">
              <Compass className="mr-2 size-4" />
              Plan a new trip
            </Button>
          </Link>
        )}
      </div>
    )
  }

  return (
    <main className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-gradient-to-b from-sky-50/70 via-background to-background dark:from-slate-950/40">
      <div className="pointer-events-none absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-cyan-300/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">My Trips</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            All the adventures you've planned, in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <MyTripCard key={trip.id} trip={trip} onDelete={handleDelete} />
          ))}
        </div>
      </div>
    </main>
  )
}

export default MyTrips
