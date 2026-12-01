# WanderWise

An AI-powered trip planner. Describe where you're going, how long, your budget,
and who's coming, and WanderWise generates a day-by-day itinerary with hotel
suggestions, complete with real place photos. Trips are saved to your account so
you can revisit them from **My Trips**.

Built with React 19, Vite, Tailwind CSS, Firebase (Firestore), Google Gemini,
and the Google Maps / Places API.

## Features

- **AI trip generation** — Gemini builds a structured itinerary + hotel list.
- **Destination autocomplete** — Google Places (New) search.
- **Real place photos** — place name → Places photo reference → photo URL, with
  Wikipedia / Openverse fallbacks.
- **Google sign-in** — persists across reloads; trips are tied to your account.
- **My Trips** — your saved trips, queried from Firestore by email.

## Prerequisites

- Node.js 18+ and npm
- A Firebase project with a Firestore **(default)** database
- Google Cloud API keys (see env vars below)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in your own values
npm run dev
```

Open the URL Vite prints (default http://localhost:5173).

## Environment variables

Create `.env.local` (git-ignored) from `.env.example`. All vars are prefixed
with `VITE_` so Vite exposes them to the client.

| Variable | Purpose |
| --- | --- |
| `VITE_GOOGLE_PLACE_API_KEY` | Google Maps / Places API (New) — autocomplete + place photos. Requires a billing-enabled key with **Places API (New)** and **Maps JavaScript API** enabled. |
| `VITE_GOOGLE_GEMINI_AI_API_KEY` | Google Gemini API key (Google AI Studio) — AI trip generation. |
| `VITE_GOOGLE_AUTH_CLIENT_ID` | Google OAuth 2.0 client ID — "Sign in with Google". |
| `VITE_FIREBASE_API_KEY` | Firebase web API key. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain. |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID. |
| `VITE_FIREBASE_APP_ID` | Firebase app ID. |
| `VITE_FIREBASE_MEASUREMENT_ID` | Firebase Analytics measurement ID (optional). |

> The Firebase web config values are not secret — they identify the project to
> the client. Access is enforced by Firestore security rules, not by hiding
> these values.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR. |
| `npm run build` | Build for production into `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |

## Project structure

```
src/
  components/custom/   App-specific components (Header, auth, PlaceImage, …)
  components/ui/       Reusable UI primitives (button, dialog, input)
  context/             Auth provider + useAuth hook
  create-trip/         Trip creation form
  my-trips/            Saved trips listing
  view-trip/           Single trip view (hero, hotels, itinerary)
  service/             Firebase + Gemini integration
  lib/                 Helpers (Google Maps loader, country flags, utils)
```
