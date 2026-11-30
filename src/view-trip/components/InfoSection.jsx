import { CalendarDays, Coins, MapPin, UsersRound } from 'lucide-react'
import { Button } from '@/components/ui/button'

function pill(icon, label) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-md">
      {icon}
      {label}
    </span>
  )
}

function InfoSection({ trip }) {
  const selection = trip?.userSelection ?? {}
  const destination =
    selection.location?.formatted_address ??
    selection.location?.description ??
    'Your destination'

  const days = selection.noOfDays ? `${selection.noOfDays} Day${Number(selection.noOfDays) > 1 ? 's' : ''}` : null

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/60 shadow-xl shadow-slate-900/10">
      {/* Gradient banner (no external image dependency) */}
      <div className="relative h-64 w-full bg-gradient-to-br from-blue-700 via-cyan-600 to-teal-500 sm:h-80">
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 size-72 rounded-full bg-cyan-200/20 blur-3xl" />

        <div className="absolute inset-0 flex flex-col justify-end gap-5 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            {pill(<MapPin className="size-4" />, destination)}
            {days && pill(<CalendarDays className="size-4" />, days)}
            {selection.budget && pill(<Coins className="size-4" />, `${selection.budget} budget`)}
            {selection.travelers && pill(<UsersRound className="size-4" />, selection.travelers)}
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-5xl">
              {destination}
            </h1>
            <Button
              variant="outline"
              className="shrink-0 border-white/40 bg-white/20 text-white backdrop-blur-md hover:bg-white/30 hover:text-white"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: 'My WanderWise trip', url: window.location.href }).catch(() => {})
                } else {
                  navigator.clipboard?.writeText(window.location.href)
                }
              }}
            >
              Share trip
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default InfoSection
