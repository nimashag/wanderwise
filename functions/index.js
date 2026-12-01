// Firebase Cloud Function: generateTrip
//
// Holds the Gemini API key server-side so it never ships to the browser. The
// frontend calls this callable function (when VITE_USE_AI_PROXY=true) instead
// of calling Gemini directly.
//
// Deploy notes:
//   • Requires the Blaze (pay-as-you-go) plan.
//   • Set the Gemini key as a secret before deploying:
//       firebase functions:secrets:set GEMINI_API_KEY
//   • Deploy:  firebase deploy --only functions
const { onCall, HttpsError } = require('firebase-functions/v2/https')
const { defineSecret } = require('firebase-functions/params')
const { GoogleGenAI } = require('@google/genai')

const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY')

const GEMINI_MODEL = 'gemini-3.1-flash-lite'

const SYSTEM_INSTRUCTION =
  'Generate Travel Plan for Location: Las Vegas, for 3 Days for Couple with a Cheap budget, Give me a Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating,Time t travel each of the location for 3 days with each day plan with best time to visit in JSON format'

exports.generateTrip = onCall(
  { secrets: [GEMINI_API_KEY] },
  async (request) => {
    // Require the caller to be signed in (matches the app's auth model).
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'You must be signed in to generate a trip.')
    }

    const prompt = request.data?.prompt
    if (!prompt || typeof prompt !== 'string') {
      throw new HttpsError('invalid-argument', 'A prompt string is required.')
    }

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY.value() })

    const contents = [
      { role: 'user', parts: [{ text: SYSTEM_INSTRUCTION }] },
      { role: 'user', parts: [{ text: prompt }] },
    ]

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        config: { systemInstruction: [{ text: SYSTEM_INSTRUCTION }] },
        contents,
      })

      const text = response?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
      return { text }
    } catch (error) {
      console.error('Gemini generation failed:', error)
      throw new HttpsError('internal', 'Trip generation failed. Please try again.')
    }
  },
)
