import { useState } from 'react'
import { CalendarDays, Coins, LoaderCircle, UsersRound } from 'lucide-react'
import DestinationAutocomplete from '@/components/custom/DestinationAutocomplete'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AI_PROMPT, SelectBudgetOptions, SelectTravelsList } from '@/constants/options'
import { GenerateAITrip } from '@/service/AIModal'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios'
import { doc, setDoc } from "firebase/firestore";
import { db } from '@/service/firebaseConfig'
import { useNavigate } from 'react-router-dom'

function CreateTrip() {
  const navigate = useNavigate()
  const [destination, setDestination] = useState(null)
  const [formData, setFormData] = useState({
    location: null,
    noOfDays: '',
    budget: '',
    travelers: '',
  })
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)

  const handleInputChange = (name, value) => {
    setFormData((currentData) => ({ ...currentData, [name]: value }))
  }

  function handleDestinationSelect(option) {
    setDestination(option)
    handleInputChange('location', option?.value ?? null)
  }

  async function getUserProfile(tokenInfo) {
    const response = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        Authorization: `Bearer ${tokenInfo.access_token}`,
      },
    })

    console.log('User profile:', response.data)
    localStorage.setItem('user', JSON.stringify(response.data))
    setOpenDialog(false)
    toast.success(`Signed in as ${response.data.email}`)
    return response.data
  }

  const login = useGoogleLogin({
    flow: 'implicit',
    scope: 'openid email profile',
    onSuccess: async (tokenInfo) => {
      console.log('Google login successful:', tokenInfo)
      setIsSigningIn(true)
      try {
        await getUserProfile(tokenInfo)
        await generateTrip()
      } catch (error) {
        console.error('Could not get Google user profile:', error)
        toast.error('Google sign-in succeeded, but the user profile could not be loaded.')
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
  
  async function generateTrip() {
    const days = Number(formData.noOfDays)
    if (!formData.location) {
      const message = 'Please select a destination.'
      toast.error(message)
      return
    }
    if (!Number.isInteger(days) || days < 1 || days >= 5) {
      const message = 'Trip length must be between 1 and 4 days.'
      toast.error(message)
      return
    }
    if (!formData.budget) {
      const message = 'Please choose a budget.'
      toast.error(message)
      return
    }
    if (!formData.travelers) {
      const message = 'Please choose who is traveling.'
      toast.error(message)
      return
    }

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
      console.error('Trip generation or save failed:', error)
      const isQuotaError = error?.status === 429
        || error?.code === 429
        || /429|RESOURCE_EXHAUSTED/.test(error?.message ?? '')
      const isFirestoreDatabaseMissing = error?.code === 'not-found'
        || /database.*\(default\).*not found/i.test(error?.message ?? '')

      toast.error(
        isFirestoreDatabaseMissing
          ? 'Firestore is not set up yet. Create the (default) database in the Firebase Console, then try again.'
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
    setOpenDialog(true)
  }

  const SaveAiTrip =async(TripData)=>{
    // Add a new document in collection "AITrips"
    const user = JSON.parse(localStorage.getItem('user'))
    const jsonText = TripData
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
    const tripData = JSON.parse(jsonText)
    const docID=Date.now().toString()
    await setDoc(doc(db, "AITrips", docID), {
      userSelection:formData,
      tripData,
      userEmail:user.email,
      id:docID,
});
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

            <Dialog open={openDialog} onOpenChange={setOpenDialog}>
              <DialogContent className="gap-6 rounded-3xl border border-border bg-background p-8 shadow-2xl sm:max-w-[448px]">
                <DialogHeader className="items-center gap-3 text-center">
                  <img src="/logo.png" alt="WanderWise" className="mb-1 h-14 w-14 rounded-2xl object-cover" />
                  <DialogTitle className="text-2xl font-normal tracking-tight">
                    Sign in
                  </DialogTitle>
                  <DialogDescription className="text-[15px] leading-6">
                    Continue to <span className="font-medium text-foreground">WanderWise</span> to generate your trip.
                  </DialogDescription>
                </DialogHeader>
                <Button
                  onClick={login}
                  disabled={isSigningIn}
                  variant="outline"
                  className="h-12 w-full justify-center gap-3 rounded-full border-[#747775] bg-white text-[15px] font-medium text-[#1f1f1f] hover:bg-gray-50 hover:text-[#1f1f1f] dark:bg-white dark:text-[#1f1f1f] dark:hover:bg-gray-100"
                >
                  <FcGoogle className="size-5" />
                  {isSigningIn ? 'Signing in…' : 'Continue with Google'}
                </Button>
                <p className="text-center text-xs leading-5 text-muted-foreground">
                  By continuing, you agree to our <a href="/terms" className="font-medium text-foreground underline underline-offset-4">Terms of Service</a> and <a href="/privacy" className="font-medium text-foreground underline underline-offset-4">Privacy Policy</a>.
                </p>
              </DialogContent>
            </Dialog>

          </div>
        </section>
      </div>
    </main>
  );
}

export default CreateTrip
