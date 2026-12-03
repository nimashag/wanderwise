# WanderWise

WanderWise is an AI-powered trip planner built as a React single-page web application. A signed-in user enters a destination, trip length, budget, and travel group. Google Gemini generates a trip plan with hotel suggestions and a day-by-day itinerary. The app saves the plan in Firebase Cloud Firestore so the user can view its details later or find it in **My Trips**.

## Features

- Create trip plans for a selected destination, duration, budget, and group size (the current form supports trips of 1–4 days).
- Generate hotel suggestions and daily activities with Google Gemini.
- Search destinations with Google Places Autocomplete.
- Show place photos using Google Places, with Wikipedia.
- Sign in and out with Google through Firebase Authentication.
- Save, list, view, and delete trips stored in Firestore.
- Restrict access to saved trips using Firestore security rules.

## High Level System Architecture

<img width="1671" height="790" alt="WanderWise AI Trip Planner Architecture" src="https://github.com/user-attachments/assets/24f770df-06b8-4ec6-a418-40d57e47e73c" />

## Demo Video

https://github.com/user-attachments/assets/bac36cac-f28f-46a7-9189-4b1cc771f2d8

## Technology stack

- **Frontend:** React 19, Vite, React Router
- **UI and styling:** Tailwind CSS, shadcn/ui-style reusable components, Lucide icons
- **Authentication and database:** Firebase Authentication and Cloud Firestore
- **AI:** Google Gemini (`gemini-3.1-flash-lite`)
- **Location search and photos:** Google Maps JavaScript API / Places API, with Wikipedia and Openverse photo fallbacks


## How trip creation works

1. The user completes the trip form. If they are not signed in, the app asks them to sign in with Google and then resumes generation.
2. The frontend builds a prompt from the selected destination, duration, budget, and travelers.
3. The frontend sends the prompt to Gemini directly, unless the optional Cloud Function proxy is enabled.
4. The returned JSON trip plan is parsed by the frontend and saved in the `AITrips` Firestore collection with the user's selection and email.
5. The app opens the new trip's detail page. **My Trips** queries saved plans for the signed-in user's email.

## Prerequisites

- Node.js 18 or newer and npm
- A Firebase project with Google sign-in enabled in Firebase Authentication
- A Cloud Firestore **(default)** database with the rules in `firestore.rules` published
- A Google Maps Platform key with the APIs required for the Places autocomplete and photo features enabled
- A Google AI Studio Gemini API key (unless using the Cloud Function proxy)

## Setup

1. Install the frontend dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root and add the values described in [Environment variables](#environment-variables). The repository does not include an `.env.example` file.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Environment variables

Vite exposes variables prefixed with `VITE_` to browser code. Set the Firebase web app configuration values for your Firebase project.

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Yes | Firebase web app API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Firebase Authentication domain |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Yes | Firebase storage bucket configuration |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Yes | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Yes | Firebase web app ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | No | Firebase measurement ID; not needed for the core app flow |
| `VITE_GOOGLE_PLACE_API_KEY` | For Places features | Google Maps / Places API key used for destination autocomplete and place photos |
| `VITE_GOOGLE_GEMINI_AI_API_KEY` | Direct Gemini mode | Gemini API key used by the browser when the proxy is disabled |
| `VITE_USE_AI_PROXY` | No | Set to `true` to send generation requests through the deployed Firebase callable function |

The Firebase web configuration identifies the Firebase project and is intended for client applications; Firestore security rules control access to trip documents. Google Maps and Gemini keys used in browser mode are client-side configuration, so configure appropriate restrictions and quotas in their provider consoles. In proxy mode, the Gemini key is stored as a Cloud Functions secret instead of a Vite variable.

## Firestore data and access

Trip documents are stored in the `AITrips` collection. A document includes:

- `userSelection`: the trip form selections
- `tripData`: the parsed Gemini itinerary and hotel suggestions
- `userEmail`: the email associated with the trip owner
- `id`: the trip document ID

The rules in `firestore.rules` allow a signed-in user to create a trip with their own authenticated email and read, update, or delete only documents whose `userEmail` matches their authenticated email. Publish these rules to the Firebase project before using trip storage.


## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module replacement |
| `npm run build` | Build the production frontend into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Main project structure

```text
src/
  components/custom/   App-specific layout and interface components
  components/ui/       Reusable UI primitives, including button, dialog, and input
  context/             Firebase authentication context and hook
  create-trip/         Trip creation form and generation flow
  my-trips/            Saved trips list
  view-trip/           Individual trip details, hotels, and itinerary
  service/             Firebase setup, Gemini integration, and prompt
  lib/                 Google Maps loader and shared helpers
functions/
  index.js             Optional Firebase callable function for Gemini
firestore.rules        Firestore ownership and access rules
```
