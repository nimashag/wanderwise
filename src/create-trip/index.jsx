import { useState } from 'react'
import { CalendarDays, Coins, LoaderCircle, UsersRound } from 'lucide-react'
import DestinationAutocomplete from '@/components/custom/DestinationAutocomplete'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AI_PROMPT, SelectBudgetOptions, SelectTravelsList } from '@/constants/options'
import { GenerateAITrip } from '@/service/AIModal'
import { toast } from 'sonner'
import { doc, setDoc } from "firebase/firestore";
import { db } from '@/service/firebaseConfig'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'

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
    <main className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-gradient-to-b from-sky-50/70 via-background to-background dark:from-slate-950/40">
      <div className="pointer-events-none absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-cyan-300/10 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <span className="mb-4 inline-flex items-center rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Your next adventure
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Let’s plan a trip that feels like{" "}
            <span className="bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-500 bg-clip-text text-transparent">
              you
            </span>
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            Tell us a little about where you’re going and what you enjoy. We’ll
            help shape a trip around your plans.
          </p>
        </div>

        <section className="mx-auto max-w-3xl rounded-3xl border border-border/70 bg-card/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-8 lg:p-10">
          <div className="space-y-9">
            <div>
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                  1
                </span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Where would you like to go?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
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
                <p className="mt-3 rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
                  Selected destination:{" "}
                  <span className="font-medium text-foreground">
                    {destination.label}
                  </span>
                </p>
              )}
            </div>

            <div>
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CalendarDays className="size-4" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    How long is your trip?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Enter the number of days you’ll be away (1–4 days).
                  </p>
                </div>
              </div>
              <Input
                className="h-14 rounded-xl bg-background px-4 text-base shadow-sm placeholder:text-muted-foreground focus-visible:border-blue-600 focus-visible:ring-4 focus-visible:ring-blue-600/15"
                placeholder="For example, 3 days"
                type="number"
                min={1}
                max={4}
                aria-label="Number of trip days"
                onChange={(e) => handleInputChange("noOfDays", e.target.value)}
              />
            </div>

            <div>
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Coins className="size-4" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    What’s your budget?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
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
                    className={`rounded-2xl border p-4 text-left transition-colors hover:border-primary/40 hover:bg-primary/[0.02] sm:p-5 ${formData.budget === item.title ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border/80 bg-background"}`}
                  >
                    <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-muted text-2xl">
                      {item.icon}
                    </span>
                    <h3 className="font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-5 text-muted-foreground">
                      {item.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-4 flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UsersRound className="size-4" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Who’s coming along?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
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
                    className={`flex items-start gap-4 rounded-2xl border p-4 text-left transition-colors hover:border-primary/40 hover:bg-primary/[0.02] sm:p-5 ${formData.travelers === item.people ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border/80 bg-background"}`}
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl">
                      {item.icon}
                    </span>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-5 text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end border-t border-border/70 pt-6">
              <Button
                onClick={onGenerateTrip}
                disabled={loading}
                className="h-12 w-full rounded-xl text-base font-semibold shadow-md shadow-primary/15 sm:w-auto sm:min-w-52"
              >
                {loading && <LoaderCircle className="mr-2 size-4 animate-spin" aria-hidden="true" />}
                {loading ? 'Generating and saving trip…' : 'Generate Trip'}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default CreateTrip
