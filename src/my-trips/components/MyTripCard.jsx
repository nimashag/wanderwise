import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Coins, LoaderCircle, Trash2, UsersRound } from 'lucide-react'
import PlaceImage from '@/components/custom/PlaceImage'
import { countryCodeFromDestination, flagUrlFromCode } from '@/lib/countries'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

function MyTripCard({ trip, onDelete }) {
  const selection = trip?.userSelection ?? {}
  const destination =
    selection.location?.formatted_address ??
    selection.location?.description ??
    selection.location ??
    'Your trip'

  const hasDestination = typeof destination === 'string' && destination !== 'Your trip'
  // Show the country flag as the card image; fall back to a scenic photo when
  // the country can't be resolved from the destination string.
  const photoQuery = hasDestination ? `${destination} skyline landmarks` : undefined
  const flagUrl = flagUrlFromCode(countryCodeFromDestination(destination), 320)

  const days = selection.noOfDays
    ? `${selection.noOfDays} Day${Number(selection.noOfDays) > 1 ? 's' : ''}`
    : null

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // The whole card is a link, so keep the delete click from navigating.
  const openConfirm = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setConfirmOpen(true)
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await onDelete(trip.id)
      // On success the card unmounts; no need to reset state.
    } catch {
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <Link
      to={`/view-trip/${trip.id}`}
      className="glass group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/15"
    >
      <div className="relative h-44 w-full overflow-hidden bg-muted">
        {flagUrl ? (
          <img
            src={flagUrl}
            alt={`Flag of ${destination}`}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          /* No flag match — fall back to a scenic destination photo */
          <PlaceImage query={photoQuery} alt={destination} fallbackEmoji="🌍" />
        )}

        <button
          type="button"
          onClick={openConfirm}
          aria-label={`Delete trip to ${destination}`}
          className="absolute right-2.5 top-2.5 flex size-9 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-sm transition hover:bg-red-600/90 focus-visible:opacity-100 group-hover:opacity-100"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-1 font-serif text-lg font-semibold tracking-tight text-foreground">
          {destination}
        </h3>

        <div className="mt-auto flex flex-wrap gap-2 text-xs text-muted-foreground">
          {days && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/70 px-2.5 py-1 font-medium">
              <CalendarDays className="size-3.5 text-gold" />
              {days}
            </span>
          )}
          {selection.budget && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/70 px-2.5 py-1 font-medium">
              <Coins className="size-3.5 text-gold" />
              {selection.budget}
            </span>
          )}
          {selection.travelers && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/70 px-2.5 py-1 font-medium">
              <UsersRound className="size-3.5 text-gold" />
              {selection.travelers}
            </span>
          )}
        </div>
      </div>

      {/* Delete confirmation. Stop propagation so clicks inside don't navigate. */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
        >
          <DialogHeader>
            <DialogTitle>Delete this trip?</DialogTitle>
            <DialogDescription>
              Your trip to <span className="font-medium text-foreground">{destination}</span> will be permanently
              removed. This can't be undone.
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
    </Link>
  )
}

export default MyTripCard
