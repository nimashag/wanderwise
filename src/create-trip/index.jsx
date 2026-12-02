import { useState } from 'react'
import { ArrowRight, CalendarDays, Coins, LoaderCircle, MapPin, Sparkles, UsersRound } from 'lucide-react'
import DestinationAutocomplete from '@/components/custom/DestinationAutocomplete'
import Reveal from '@/components/custom/Reveal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AI_PROMPT, SelectBudgetOptions, SelectTravelsList } from '@/constants/options'
import { GenerateAITrip } from '@/service/AIModal'
import { toast } from 'sonner'
import { doc, setDoc } from "firebase/firestore";
import { db } from '@/service/firebaseConfig'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'

// Cinematic banner image behind the page header, in the same style as the home hero.
const HERO_IMAGE =
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=2400&q=80'

// Extract the trip JSON from the model's response. Gemini sometimes wraps the
// JSON in ```json fences and/or adds a sentence of prose before/after it, which
// breaks a naive JSON.parse. We strip code fences, then slice from the first
// "{" to the last "}" so stray prose is ignored.
function parseTripJson(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('The AI returned an empty response. Please try again.')
  }

  const withoutFences = rawText
    .replace(/```(?:json)?/gi, '')
    .trim()

  const start = withoutFences.indexOf('{')
  const end = withoutFences.lastIndexOf('}')

  if (start === -1 || end === -1 || end <= start) {
    throw new Error('The AI response was not valid trip data. Please try again.')
  }

  return JSON.parse(withoutFences.slice(start, end + 1))
}

function CreateTrip() {
  const navigate = useNavigate()
  const { user, isSignedIn, requestSignIn } = useAuth()
  const [destination, setDestination] = useState(null)
  const [formData, setFormData] = useState({
    location: null,
    noOfDays: '',
    budget: '',
    travelers: '',
  })
  const [loading, setLoading] = useState(false)

  const handleInputChange = (name, value) => {
    setFormData((currentData) => ({ ...currentData, [name]: value }))
  }

  function handleDestinationSelect(option) {
    setDestination(option)
    handleInputChange('location', option?.value ?? null)
  }

  function validateForm() {
    const days = Number(formData.noOfDays)
    if (!formData.location) {
      toast.error('Please select a destination.')
      return false
    }
    if (!Number.isInteger(days) || days < 1 || days >= 5) {
      toast.error('Trip length must be between 1 and 4 days.')
      return false
    }
    if (!formData.budget) {
      toast.error('Please choose a budget.')
      return false
    }
    if (!formData.travelers) {
      toast.error('Please choose who is traveling.')
      return false
    }
    return true
  }

  async function generateTrip() {
    if (!validateForm()) return

    const days = Number(formData.noOfDays)

    // console.log('Trip details:', {
    //   destination: destination?.label ?? formData.location.formatted_address ?? formData.location.description,
    //   location: formData.location,
    //   days,
    //   budget: formData.budget,
    //   travelers: formData.travelers,
    // })
    const location = destination?.label ?? formData.location.formatted_address ?? formData.location.description
    const FINAL_PROMPT = AI_PROMPT
      .replaceAll('{location}', location)
      .replaceAll('{days}', days)
      .replaceAll('{travelers}', formData.travelers)
      .replaceAll('{budget}', formData.budget)

    console.log('FINAL_PROMPT:', FINAL_PROMPT)
    toast.info('Generating your trip...')
    setLoading(true)

    try {
      const result = await GenerateAITrip(FINAL_PROMPT)
      console.log('Generated trip:', result)
      const docID = await SaveAiTrip(result)
      console.log('Trip saved to Firestore.')
      toast.success('Your trip was generated successfully.')
      navigate(`/view-trip/${docID}`)
    } catch (error) {
      // Log the Firestore error code explicitly — it's the quickest way to tell
      // apart permission-denied vs missing-db vs quota in a deployed build.
      console.error('Trip generation or save failed:', { code: error?.code, message: error?.message, error })
      const isQuotaError = error?.status === 429
        || error?.code === 429
        || /429|RESOURCE_EXHAUSTED/.test(error?.message ?? '')
      const isFirestoreDatabaseMissing = error?.code === 'not-found'
        || /database.*\(default\).*not found/i.test(error?.message ?? '')
      const isPermissionDenied = error?.code === 'permission-denied'

      toast.error(
        isFirestoreDatabaseMissing
          ? 'Firestore is not set up yet. Create the (default) database in the Firebase Console, then try again.'
          : isPermissionDenied
            ? 'Saving was blocked by Firestore security rules. Make sure you are signed in and the rules are published.'
            : isQuotaError
              ? 'Gemini quota reached. Check your AI Studio rate limits and billing, then try again later.'
              : error instanceof Error ? error.message : 'Could not generate or save your trip.',
      )
    } finally {
      setLoading(false)
    }
  }

  const onGenerateTrip = (event) => {
    event.preventDefault()
    if (!validateForm()) return
    // Require sign-in before generating; resume generation once authenticated.
    if (!isSignedIn) {
      requestSignIn(generateTrip)
      return
    }
    generateTrip()
  }

  const SaveAiTrip =async(TripData)=>{
    // Add a new document in collection "AITrips"
    const tripData = parseTripJson(TripData)
    const docID=Date.now().toString()

    if (!user?.email) {
      throw new Error('You must be signed in to save a trip.')
    }

    console.log('Saving trip to Firestore…', { docID, userEmail: user.email })
    await setDoc(doc(db, "AITrips", docID), {
      userSelection:formData,
      tripData,
      userEmail:user.email,
      id:docID,
});
    console.log('setDoc resolved for', docID)
    return docID
  }

  return (
    <main className="relative min-h-[calc(100vh-5rem)] overflow-hidden">
      {/* Full-page cinematic background image, fixed while the form scrolls over it */}
      <div className="fixed inset-0 -z-10">
        <img
          src={HERO_IMAGE}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden'
          }}
        />
        {/* Light overlays: a soft white wash keeps the whole page bright and airy
            while the image stays visible behind the glass card */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/60 to-white/75" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,rgba(255,255,255,0.35)_100%)]" />
        {/* Floating gold glows for a touch of warmth */}
        <div className="animate-float pointer-events-none absolute -right-20 top-24 size-80 rounded-full bg-gold/20 blur-3xl" />
        <div className="animate-float pointer-events-none absolute -left-16 bottom-24 size-96 rounded-full bg-primary/10 blur-3xl [animation-delay:1.5s]" />
      </div>

      <div className="relative mx-auto max-w-3xl px-4 pb-24 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-gold backdrop-blur-md">
            <Sparkles className="size-3.5" />
            Your next adventure
          </span>
          <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-foreground drop-shadow-sm sm:text-5xl lg:text-6xl">
            Journeys designed
            <span className="mt-1 block italic text-gold">around you</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-foreground/70 sm:text-lg">
            Tell us a little about where you’re going and what you enjoy. We’ll
            shape a flawless, personalized itinerary around your plans.
          </p>
        </Reveal>

        <Reveal
          as="section"
          delay={120}
          className="glass mx-auto max-w-2xl rounded-[2rem] p-6 shadow-2xl shadow-black/20 sm:p-9 lg:p-10"
        >
          <div className="space-y-10">
            <div>
              <div className="mb-4 flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
                  <MapPin className="size-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-sm font-semibold text-gold">01</span>
                    <h2 className="font-serif text-xl font-semibold tracking-tight text-foreground">
                      Where would you like to go?
                    </h2>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Search for a city or destination.
                  </p>
                </div>
              </div>
              {import.meta.env.VITE_GOOGLE_PLACE_API_KEY ? (
                <DestinationAutocomplete
                  apiKey={import.meta.env.VITE_GOOGLE_PLACE_API_KEY}
                  onSelect={handleDestinationSelect}
                />
              ) : (
                <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  Google Places API key is missing. Add
                  VITE_GOOGLE_PLACE_API_KEY to .env.local and restart the dev
                  server.
                </p>
              )}
              {destination && (
                <p className="mt-3 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-muted-foreground">
                  Selected destination:{" "}
                  <span className="font-medium text-foreground">
                    {destination.label}
                  </span>
                </p>
              )}
            </div>

            <div className="h-px bg-border/60" />

            <div>
              <div className="mb-4 flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
                  <CalendarDays className="size-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-sm font-semibold text-gold">02</span>
                    <h2 className="font-serif text-xl font-semibold tracking-tight text-foreground">
                      How long is your trip?
                    </h2>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Enter the number of days you’ll be away (1–4 days).
                  </p>
                </div>
              </div>
              <Input
                className="h-14 rounded-xl border-border/70 bg-background/80 px-4 text-base shadow-sm backdrop-blur placeholder:text-muted-foreground focus-visible:border-gold focus-visible:ring-4 focus-visible:ring-gold/20"
                placeholder="For example, 3 days"
                type="number"
                min={1}
                max={4}
                aria-label="Number of trip days"
                onChange={(e) => handleInputChange("noOfDays", e.target.value)}
              />
            </div>

            <div className="h-px bg-border/60" />

            <div>
              <div className="mb-4 flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
                  <Coins className="size-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-sm font-semibold text-gold">03</span>
                    <h2 className="font-serif text-xl font-semibold tracking-tight text-foreground">
                      What’s your budget?
                    </h2>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Your budget is for activities and dining.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {SelectBudgetOptions.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={formData.budget === item.title}
                    onClick={() => handleInputChange("budget", item.title)}
                    className={`group rounded-2xl border p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${formData.budget === item.title ? "border-gold bg-gold/10 ring-2 ring-gold/30" : "border-border/70 bg-background/70 hover:border-gold/40"}`}
                  >
                    <span className={`mb-3 flex size-12 items-center justify-center rounded-xl text-2xl transition-colors ${formData.budget === item.title ? "bg-gold text-accent-foreground" : "bg-primary/10 group-hover:bg-gold group-hover:text-accent-foreground"}`}>
                      {item.icon}
                    </span>
                    <h3 className="font-serif text-base font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {item.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="h-px bg-border/60" />

            <div>
              <div className="mb-4 flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
                  <UsersRound className="size-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-sm font-semibold text-gold">04</span>
                    <h2 className="font-serif text-xl font-semibold tracking-tight text-foreground">
                      Who’s coming along?
                    </h2>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Choose the option that best describes your group.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SelectTravelsList.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={formData.travelers === item.people}
                    onClick={() => handleInputChange("travelers", item.people)}
                    className={`group flex items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${formData.travelers === item.people ? "border-gold bg-gold/10 ring-2 ring-gold/30" : "border-border/70 bg-background/70 hover:border-gold/40"}`}
                  >
                    <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-2xl transition-colors ${formData.travelers === item.people ? "bg-gold text-accent-foreground" : "bg-primary/10 group-hover:bg-gold group-hover:text-accent-foreground"}`}>
                      {item.icon}
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end border-t border-border/60 pt-8">
              <Button
                onClick={onGenerateTrip}
                disabled={loading}
                size="lg"
                className="h-12 w-full gap-2 rounded-full bg-gold px-8 text-sm font-semibold tracking-wide text-accent-foreground shadow-xl shadow-black/20 transition-transform hover:bg-gold/90 hover:-translate-y-0.5 sm:w-auto sm:min-w-56"
              >
                {loading
                  ? <><LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Generating and saving trip…</>
                  : <>Generate my journey <ArrowRight className="size-4" /></>}
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </main>
  );
}

export default CreateTrip
