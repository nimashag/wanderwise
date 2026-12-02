import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteDoc, doc, getDoc } from 'firebase/firestore'
import { ArrowLeft, Compass, Lock, LoaderCircle, MapPinOff, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/service/firebaseConfig'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/auth-context'
import Reveal from '@/components/custom/Reveal'
import InfoSection from '../components/InfoSection'
import Hotels from '../components/Hotels'
import Itinerary from '../components/Itinerary'

// Cinematic background image for the trip view, matching the luxury theme.
const BG_IMAGE =
  'https://images.unsplash.com/photo-1484950763426-56b5bf172dbb?q=80&w=2400&auto=format&fit=crop'

function ViewTrip() {
  const { user, isSignedIn, requestSignIn } = useAuth()
  const { tripId } = useParams()
  const navigate = useNavigate()
  const [trip, setTrip] = useState(null)
  // 'loading' | 'ready' | 'notfound' | 'denied' | 'error'
  const [status, setStatus] = useState('loading')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const selection = trip?.userSelection ?? {}
  const destination =
    selection.location?.description ??
    selection.location?.formatted_address ??
    ''

  // Only the owner can delete (rules enforce it too, this just hides the UI).
  const isOwner = Boolean(user?.email && trip?.userEmail && user.email === trip.userEmail)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteDoc(doc(db, 'AITrips', tripId))
      toast.success('Trip deleted')
      navigate('/my-trips')
    } catch (error) {
      console.error('Failed to delete trip:', error)
      toast.error('Could not delete this trip. Please try again.')
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  useEffect(() => {
    let active = true

    async function fetchTrip() {
      setStatus('loading')
      try {
        const snapshot = await getDoc(doc(db, 'AITrips', tripId))
        if (!active) return

        if (snapshot.exists()) {
          setTrip(snapshot.data())
          setStatus('ready')
        } else {
          setStatus('notfound')
        }
      } catch (error) {
        if (!active) return
        console.error('Failed to load trip:', error)
        // Firestore rules reject reads of trips you don't own.
        if (error?.code === 'permission-denied') {
          setStatus('denied')
        } else {
          toast.error('Could not load this trip. Please try again.')
          setStatus('error')
        }
      }
    }

    if (tripId) fetchTrip()

    return () => {
      active = false
    }
    // Re-fetch when auth changes so signing in can unlock an owned trip.
  }, [tripId, isSignedIn])

  if (status === 'loading') {
    return (
      <ThemedBackground>
        <div className="flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center gap-4 text-muted-foreground">
          <LoaderCircle className="size-8 animate-spin text-gold" />
          <p className="text-sm">Loading your trip…</p>
        </div>
      </ThemedBackground>
    )
  }

  if (status === 'denied') {
    return (
      <ThemedBackground>
        <div className="flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center gap-5 px-4 text-center">
          <span className="glass flex size-16 items-center justify-center rounded-2xl text-gold">
            <Lock className="size-8" />
          </span>
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">This trip is private</h1>
            <p className="max-w-md text-sm text-muted-foreground">
              {isSignedIn
                ? "This trip belongs to another account, so you can't view it."
                : 'Sign in with the account that created this trip to view it.'}
            </p>
          </div>
          {isSignedIn ? (
            <Link to="/create-trip">
              <Button className="gap-2 rounded-full bg-gold px-6 text-accent-foreground hover:bg-gold/90">
                <Compass className="size-4" />
                Plan a new trip
              </Button>
            </Link>
          ) : (
            <Button className="rounded-full bg-gold px-6 text-accent-foreground hover:bg-gold/90" onClick={() => requestSignIn()}>
              Sign in
            </Button>
          )}
        </div>
      </ThemedBackground>
    )
  }

  if (status === 'notfound' || status === 'error') {
    const isNotFound = status === 'notfound'
    return (
      <ThemedBackground>
        <div className="flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center gap-5 px-4 text-center">
          <span className="glass flex size-16 items-center justify-center rounded-2xl text-gold">
            <MapPinOff className="size-8" />
          </span>
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
              {isNotFound ? 'Trip not found' : 'Something went wrong'}
            </h1>
            <p className="max-w-md text-sm text-muted-foreground">
              {isNotFound
                ? "We couldn't find a trip with this link. It may have been removed or the link is incorrect."
                : 'We ran into a problem loading this trip. Please try again in a moment.'}
            </p>
          </div>
          <Link to="/create-trip">
            <Button className="gap-2 rounded-full bg-gold px-6 text-accent-foreground hover:bg-gold/90">
              <Compass className="size-4" />
              Plan a new trip
            </Button>
          </Link>
        </div>
      </ThemedBackground>
    )
  }

  return (
    <ThemedBackground>
      <div className="relative mx-auto max-w-5xl space-y-12 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/create-trip"
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Plan another trip
          </Link>

          {isOwner && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-full border-destructive/30 bg-background/60 text-destructive backdrop-blur hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 className="size-4" />
              <span className="hidden sm:inline">Delete trip</span>
            </Button>
          )}
        </div>

        <Reveal><InfoSection trip={trip} /></Reveal>
        <Reveal delay={100}><Hotels trip={trip} destination={destination} /></Reveal>
        <Reveal delay={150}><Itinerary trip={trip} destination={destination} /></Reveal>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this trip?</DialogTitle>
            <DialogDescription>
              {destination ? (
                <>
                  Your trip to <span className="font-medium text-foreground">{destination}</span> will be
                  permanently removed. This can't be undone.
                </>
              ) : (
                "This trip will be permanently removed. This can't be undone."
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={deleting} onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
              {deleting && <LoaderCircle className="mr-2 size-4 animate-spin" />}
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ThemedBackground>
  )
}

// Shared luxury background: a full-page fixed image under a soft white wash,
// so every state of this page matches the create-trip theme.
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

export default ViewTrip
