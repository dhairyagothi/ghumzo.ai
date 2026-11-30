# GHUMZO

![logo](./frontend/public/ghumzo.png)


### Plan India your way — by voice, chat, or both.

Ghumzo is a voice-first travel planning prototype for Indian travellers. It turns a natural conversation into a structured trip brief, creates multiple budget-aware packages, lets the traveller choose travel, stay, food, activities and itinerary options, and provides a review page plus booking checklist before any provider link is opened.

> **Product principle:** Ghumzo suggests. The traveller chooses. Providers confirm.

![website](./docs/screenshots/website.png)



<p align="center">
  <a href="#try-the-demo">Try the demo</a> ·
  <a href="#run-with-docker">Run with Docker</a> ·
  <a href="#product-flow">Product flow</a> ·
  <a href="#project-structure">Project structure</a>
</p>

## Contents

- [What Ghumzo does](#what-ghumzo-does)
- [Try the demo](#try-the-demo)
- [Product flow](#product-flow)
- [Key screens](#key-screens)
- [Run with Docker](#run-with-docker)
- [Run locally](#run-locally)
- [Voice experience](#voice-experience)
- [Routes](#routes)
- [Project structure](#project-structure)
- [Environment variables](#environment-variables)
- [Prototype boundaries](#prototype-boundaries)
- [Verification](#verification)
- [Submission checklist](#submission-checklist)

## What Ghumzo does

Ghumzo makes trip planning feel like talking to a helpful travel companion instead of filling out a long booking form.

- Accepts a natural spoken or typed trip request.
- Extracts route, destination, duration, travellers, budget and interests.
- Asks one focused follow-up question at a time.
- Reads questions aloud in voice mode and listens for the response.
- Suggests cities while the traveller types a location.
- Collects mood, pace, transport, stay, food, activities and special requirements.
- Creates multiple packages with different budget and comfort trade-offs.
- Lets travellers choose a package or build one from individual options.
- Shows named demo travel and hotel options with timings, dates, prices and source labels.
- Opens a dedicated package review page before checkout.
- Creates a booking checklist with provider/search links after confirmation.

## Try the demo

The main demonstration is a Delhi → Manali trip for four travellers.

Say:

> “I want to go to Manali from Delhi with three friends for five days. We like mountains, adventure and local food. Our total budget is thirty thousand rupees.”

Then:

1. Open `/planner`.
2. Select **Plan by speaking**.
3. Answer the follow-up questions.
4. Review Budget Explorer, Smart Balanced and Comfort Plus.
5. Open package details or choose **Create my own trip**.
6. Select travel, stay, food, activities and itinerary options.
7. Click **Go with this plan**.
8. Review `/package-review/[packageId]`.
9. Confirm the package and complete the booking checklist.

## Product flow

```text
Voice or text request → Progressive trip brief → Ghumzo packages
→ Package details or build-your-own canvas → Dedicated review page
→ Traveller confirmation → Booking checklist and provider links
```

### Ghumzo packages

- **Budget Explorer:** economical transport, simple stays and low-cost sightseeing.
- **Smart Balanced:** a mix of comfort, value and one adventure day.
- **Comfort Plus:** higher-comfort stays, transport and local transfers.

### Create your own trip

The custom canvas has Travel, Stay, Food, Activities and Itinerary tabs. Each tab contains named option cards. A detail modal shows price, timing, location, provider/source and conditions. Selections are reviewed together before continuing.

## Key screens

### Voice onboarding

One question is shown at a time. Voice mode speaks the question, opens the microphone, transcribes the response and continues after a short pause.

![Voice onboarding screenshot — add image here](docs/screenshots/onboarding.png)

### Package canvas

Package cards show different budget/comfort trade-offs and detail popups.

![Package canvas screenshot — add image here](docs/screenshots/packages.png)

### Package review

The review page shows travel operator, route, dates, timings, hotel name, nights, rooms, occupancy, food direction, activities and a day-wise itinerary.

![Package review screenshot — add image here](docs/screenshots/review.png)

### Booking checklist

After confirmation, Ghumzo creates separate tasks for travel, stay, food and activities. Each task has a checkbox, a provider/search link and a verification instruction.

![Booking checklist screenshot — add image here](docs/screenshots/checklist.png)

## Run with Docker

Docker is the recommended evaluation path. No secret key is required.

From the repository root:

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000), [the planner](http://localhost:3000/planner), or [saved trips](http://localhost:3000/my-trips).

Stop the stack:

```bash
docker compose down
```

The Docker setup builds the Next.js standalone production server, exposes port `3000`, starts without `.env`, includes a homepage healthcheck and restarts unless stopped.

## Run locally

Requirements: Node.js 20+, npm, and Chrome or Edge for browser speech recognition.

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:3000/planner](http://localhost:3000/planner).

Production mode:

```bash
npm run build
npm start
```

## Voice experience

### Speech-to-text

The prototype uses browser `SpeechRecognition` / `webkitSpeechRecognition` as the zero-setup fallback, with optional Sarvam transcription through `/api/voice/transcribe` when `SARVAM_API_KEY` is configured. Transcripts can be reviewed before submission, and onboarding voice mode auto-submits after a short silence.

### Text-to-speech

Questions and Ghumzo responses use browser `speechSynthesis`, with English India and Hindi India modes where compatible voices are available.

### Tesseract note

Tesseract is OCR for extracting text from images. It is not a speech-to-text engine, so it is intentionally not used for microphone transcription.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Ghumzo landing page |
| `/planner` | Voice and chat trip planner |
| `/package-review/budget` | Budget package review |
| `/package-review/balanced` | Balanced package review |
| `/package-review/comfort` | Comfort package review |
| `/package-review/custom` | Custom package review |
| `/my-trips` | Browser-saved trips |
| `/explore` | Destination discovery |
| `/packages` | Curated packages |
| `/results/[tripId]` | Offer comparison |
| `/trip/[tripId]` | Trip dashboard |
| `/api/voice/transcribe` | Optional voice transcription |
| `/api/voice/speak` | Optional server voice output |

## Project structure

```text
Ghumzo-challenge/
├── docker-compose.yml
├── README.md
└── frontend/
    ├── Dockerfile
    ├── .dockerignore
    ├── .env.example
    ├── package.json
    ├── public/
    └── src/
        ├── app/
        │   ├── planner/
        │   ├── package-review/[packageId]/
        │   ├── api/voice/
        │   └── ...routes
        ├── components/planner/
        │   ├── GhumzoPlanner.jsx
        │   ├── TripOnboarding.jsx
        │   ├── PackageSelectionCanvas.jsx
        │   ├── PackageReview.jsx
        │   ├── Recommendations.jsx
        │   ├── Itinerary.jsx
        │   └── VoiceButton.jsx
        └── Lib/
            ├── plannerEngine.js
            ├── parseTripRequest.js
            ├── travelData.js
            ├── voice.js
            └── storage.js
```

## Environment variables

The app runs in demo mode with no environment variables. Optional placeholders are documented in [`frontend/.env.example`](frontend/.env.example).

```env
SARVAM_API_KEY=your_sarvam_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

Never commit `.env`, `.env.local`, API keys or provider credentials. Local environment files are excluded by `.dockerignore`.

## Prototype boundaries

This is a functional frontend prototype, not a live booking marketplace.

- Prices, schedules and availability are illustrative demo values.
- Provider inventory is not guaranteed.
- Booking links open provider/search websites; the prototype does not take payment.
- A service is not marked booked until a real provider confirms it.
- Hotel, restaurant and activity choices remain traveller decisions.
- Browser speech recognition varies by browser and device.
- Local storage is used for saved trips; there is no production database yet.

## Verification

Run the production build:

```bash
cd frontend
npm run build
```

On a machine with Docker installed:

```bash
docker compose config
docker compose up --build
```

Then check `http://localhost:3000` and `http://localhost:3000/planner`.


## Product principle

**The AI suggests. The search layer verifies. The traveller chooses.**

Ghumzo makes travel planning conversational while keeping every important decision visible, editable and in the traveller’s hands.
