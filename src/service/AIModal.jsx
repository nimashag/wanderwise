// Gemini trip generator.
//
// Two paths, selected at runtime:
//   • Default (current behavior): call Gemini directly from the browser using
//     VITE_GOOGLE_GEMINI_AI_API_KEY.
//   • Optional proxy: if VITE_USE_AI_PROXY is set, call the deployed Cloud
//     Function instead, so the Gemini key stays server-side and never ships to
//     the browser. Falls back to nothing — if the flag is off, this file
//     behaves exactly as before.
import { GoogleGenAI, ThinkingLevel } from '@google/genai'
import { httpsCallable, getFunctions } from 'firebase/functions'
import { app } from '@/service/firebaseConfig'
import { GEMINI_MODEL, SYSTEM_INSTRUCTION, buildContents } from '@/service/tripPrompt'

const USE_PROXY = import.meta.env.VITE_USE_AI_PROXY === 'true'

// --- Optional server-side path ----------------------------------------------
async function generateViaProxy(prompt) {
  const functions = getFunctions(app)
  const callable = httpsCallable(functions, 'generateTrip')
  const { data } = await callable({ prompt })
  // The function returns the raw generated text, same shape the UI parses.
  return data?.text ?? ''
}

// --- Default direct path (unchanged behavior) -------------------------------
async function generateDirect(prompt) {
  const ai = new GoogleGenAI({
    apiKey: import.meta.env.VITE_GOOGLE_GEMINI_AI_API_KEY,
  })

  const config = {
    thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
    systemInstruction: [{ text: SYSTEM_INSTRUCTION }],
  }

  const contents = buildContents(prompt)

  const response = await ai.models.generateContentStream({
    model: GEMINI_MODEL,
    config,
    contents,
  })

  let generatedText = ''
  for await (const chunk of response) {
    const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text
    if (text) generatedText += text
  }

  return generatedText
}

async function main(prompt) {
  return USE_PROXY ? generateViaProxy(prompt) : generateDirect(prompt)
}

export { main as GenerateAITrip }
