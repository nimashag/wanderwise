# WanderWise Cloud Functions

Optional server-side **Gemini proxy** so the Gemini API key never ships to the
browser. The frontend only uses this when `VITE_USE_AI_PROXY=true`; otherwise it
calls Gemini directly as before.

## What's here

- `generateTrip` — an HTTPS **callable** function. Requires the caller to be
  signed in (Firebase Auth), takes `{ prompt }`, returns `{ text }` (the raw
  generated trip text the UI already knows how to parse).

## Deploy (one-time setup)

> Requires the Firebase **Blaze** (pay-as-you-go) plan — Cloud Functions aren't
> available on the free Spark plan. There's a generous free tier within Blaze.

1. Install the Firebase CLI if you don't have it:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. From the project root, install function deps:
   ```bash
   cd functions
   npm install
   cd ..
   ```
3. Store your Gemini key as a secret (not in code):
   ```bash
   firebase functions:secrets:set GEMINI_API_KEY
   ```
   Paste your Gemini key when prompted.
4. Deploy:
   ```bash
   firebase deploy --only functions
   ```

## Turn it on in the frontend

Add this to `.env.local`, then restart `npm run dev` / rebuild:

```
VITE_USE_AI_PROXY=true
```

With the flag **off or absent**, nothing changes — the app keeps calling Gemini
directly. With it **on**, trip generation goes through this function and the
Gemini key stays server-side.

## Local testing (optional)

```bash
firebase emulators:start --only functions
```
