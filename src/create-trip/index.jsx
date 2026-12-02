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
  const [formData, setFormData] = useState({ location: null, noOfDays: '', budget: '', travelers: '' })
  const [loading, setLoading] = useState(false)

  const handleInputChange = (name, value) => setFormData((current) => ({ ...current, [name]: value }))

  function handleDestinationSelect(option) {
    setDestination(option)
    handleInputChange('location', option?.value ?? null)
  }

  function validateForm() {
    const days = Number(formData.noOfDays)
    if (!formData.location) { toast.error('Please select a destination.'); return false }
    if (!Number.isInteger(days) || days < 1 || days >= 5) { toast.error('Trip length must be between 1 and 4 days.'); return false }
    if (!formData.budget) { toast.error('Please choose a budget.'); return false }
    if (!formData.travelers) { toast.error('Please choose who is traveling.'); return false }
    return true
  }

  async function generateTrip() {
    if (!validateForm()) return
    const days = Number(formData.noOfDays)
    const location = destination?.label ?? formData.location.formatted_address ?? formData.location.description
    const prompt = AI_PROMPT.replaceAll('{location}', location).replaceAll('{days}', days).replaceAll('{travelers}', formData.travelers).replaceAll('{budget}', formData.budget)
    toast.info('Generating your trip...')
    setLoading(true)
    try {
      const result = await GenerateAITrip(prompt)
      const docID = await saveAiTrip(result)
      toast.success('Your trip was generated successfully.')
      navigate(`/view-trip/${docID}`)
    } catch (error) {
      error.tripStage ??= 'generate'
      console.error('Trip generation or save failed:', { stage: error.tripStage, code: error?.code, message: error?.message, error })
      const quota = error?.status === 429 || error?.code === 429 || /429|RESOURCE_EXHAUSTED/.test(error?.message ?? '')
      toast.error(error?.code === 'permission-denied' ? 'Saving was blocked by Firestore security rules. Check the published rules and sign-in.' : quota ? 'Gemini quota reached. Check your AI Studio rate limits and billing.' : error.tripStage === 'save' ? 'Your trip was generated, but Firestore could not save it. Check the connection and Firestore rules, then try again.' : error instanceof Error ? error.message : 'Could not generate or save your trip.')
    } finally {
      setLoading(false)
    }
  }

  const onGenerateTrip = (event) => {
    event.preventDefault()
    if (!validateForm()) return
    if (!isSignedIn) { requestSignIn(generateTrip); return }
    generateTrip()
  }

  async function saveAiTrip(rawTrip) {
    const tripData = parseTripJson(rawTrip)
    const docID = Date.now().toString()
    if (!user?.email) throw new Error('You must be signed in to save a trip.')
    try {
      await setDoc(doc(db, 'AITrips', docID), { userSelection: formData, tripData, userEmail: user.email, id: docID })
    } catch (error) {
      error.tripStage = 'save'
      throw error
    }
    return docID
  }

  return (
    <main className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-gradient-to-b from-sky-50/70 via-background to-background dark:from-slate-950/40">
      <div className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section className="mx-auto max-w-3xl rounded-3xl border bg-card p-6 shadow-xl">
          <h1 className="mb-6 text-3xl font-bold">Plan your trip</h1>
          {import.meta.env.VITE_GOOGLE_PLACE_API_KEY ? <DestinationAutocomplete apiKey={import.meta.env.VITE_GOOGLE_PLACE_API_KEY} onSelect={handleDestinationSelect} /> : <p>Google Places API key is missing.</p>}
          <Input className="mt-4" type="number" min={1} max={4} aria-label="Number of trip days" placeholder="Number of days" onChange={(event) => handleInputChange('noOfDays', event.target.value)} />
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SelectBudgetOptions.map((item) => <button key={item.title} type="button" onClick={() => handleInputChange('budget', item.title)} className="rounded-xl border p-4 text-left"><span>{item.icon}</span><h2>{item.title}</h2><p>{item.desc}</p></button>)}
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SelectTravelsList.map((item) => <button key={item.people} type="button" onClick={() => handleInputChange('travelers', item.people)} className="rounded-xl border p-4 text-left"><span>{item.icon}</span><h2>{item.title}</h2><p>{item.desc}</p></button>)}
          </div>
          <Button onClick={onGenerateTrip} disabled={loading} className="mt-6">{loading ? <><LoaderCircle className="mr-2 size-4 animate-spin" />Generating trip...</> : 'Generate Trip'}</Button>
        </section>
      </div>
    </main>
  )
}

export default CreateTrip
