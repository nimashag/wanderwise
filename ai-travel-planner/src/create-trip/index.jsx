import { useState } from 'react'
import { ArrowRight, CalendarDays, Coins, UsersRound } from 'lucide-react'
import DestinationAutocomplete from '@/components/custom/DestinationAutocomplete'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SelectBudgetOptions, SelectTravelsList } from '@/constants/options'

function CreateTrip() {
  const [destination, setDestination] = useState(null)

  function handleDestinationSelect(option) {
    setDestination(option)
    if (option) console.log(option)
  }

  return (
    <main className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-gradient-to-b from-sky-50/70 via-background to-background dark:from-slate-950/40">
      <div className="pointer-events-none absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-cyan-300/10 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <span className="mb-4 inline-flex items-center rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Your next adventure
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Let’s plan a trip that feels like <span className="bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-500 bg-clip-text text-transparent">you</span>
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            Tell us a little about where you’re going and what you enjoy. We’ll help shape a trip around your plans.
          </p>
        </div>

        <section className="mx-auto max-w-3xl rounded-3xl border border-border/70 bg-card/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-8 lg:p-10">
          <div className="space-y-9">
            <div>
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">1</span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">Where would you like to go?</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Search for a city or destination.</p>
                </div>
              </div>
              {import.meta.env.VITE_GOOGLE_PLACE_API_KEY ? (
                <DestinationAutocomplete
                  apiKey={import.meta.env.VITE_GOOGLE_PLACE_API_KEY}
                  onSelect={handleDestinationSelect}
                />
              ) : (
                <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  Google Places API key is missing. Add VITE_GOOGLE_PLACE_API_KEY to .env.local and restart the dev server.
                </p>
              )}
              {destination && (
                <p className="mt-3 rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
                  Selected destination: <span className="font-medium text-foreground">{destination.label}</span>
                </p>
              )}
            </div>

            <div>
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><CalendarDays className="size-4" /></span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">How long is your trip?</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Enter the number of days you’ll be away.</p>
                </div>
              </div>
              <Input
                className="h-14 rounded-xl bg-background px-4 text-base shadow-sm placeholder:text-muted-foreground focus-visible:border-blue-600 focus-visible:ring-4 focus-visible:ring-blue-600/15"
                placeholder="For example, 5 days"
                type="number"
                min={1}
                aria-label="Number of trip days"
              />
            </div>

            <div>
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Coins className="size-4" /></span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">What’s your budget?</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Your budget is for activities and dining.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {SelectBudgetOptions.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border/80 bg-background p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.02] sm:p-5">
                    <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-muted text-2xl">{item.icon}</span>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-1 text-sm leading-5 text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><UsersRound className="size-4" /></span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">Who’s coming along?</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Choose the option that best describes your group.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SelectTravelsList.map((item) => (
                  <div key={item.id} className="flex items-start gap-4 rounded-2xl border border-border/80 bg-background p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.02] sm:p-5">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl">{item.icon}</span>
                    <div>
                      <h3 className="font-semibold text-foreground">{item.title}</h3>
                      <p className="mt-1 text-sm leading-5 text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end border-t border-border/70 pt-6">
              <Button className="h-12 w-full rounded-xl text-base font-semibold shadow-md shadow-primary/15 sm:w-auto sm:min-w-52">
                Generate Trip
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default CreateTrip
