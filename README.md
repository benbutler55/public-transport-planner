# Public Transport Planner

A UK public transport route analysis tool. Enter any UK town or city to get AI-powered proposals for new bus routes, tram lines, cycle paths, and rail connections — grounded in real road network data and traffic counts.

## How it works

1. Enter a UK town or city name
2. The backend fetches:
   - Road network and existing transport infrastructure from OpenStreetMap (Overpass API)
   - Traffic volume data from the DfT Road Traffic Statistics API (AADF counts)
3. An analysis pipeline identifies high-traffic corridors with poor public transport coverage and areas more than 400m from any stop
4. Claude AI (claude-sonnet-4-6) interprets the analysis and proposes 3–5 concrete new routes
5. Proposed routes are displayed as colour-coded polylines on the map with a rationale panel

## Tech stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS, deployed to GitHub Pages
- **Backend**: Node.js + Express + TypeScript, deployed to Railway/Render
- **Map**: Google Maps JavaScript API + Places Autocomplete
- **AI**: Anthropic Claude API (claude-sonnet-4-6)
- **Data**: Overpass API (OSM), DfT Road Traffic Statistics API

## Route colours

| Type | Colour |
|------|--------|
| Bus | Green |
| Tram / Light Rail | Blue |
| Cycle path | Orange |
| Rail | Red |

## Setup

### Prerequisites

- Node.js 22+
- A Google Cloud project with **Maps JavaScript API** and **Places API (New)** enabled
- An Anthropic API key

### GCP setup

1. Create a GCP project at [console.cloud.google.com](https://console.cloud.google.com/)
2. Enable **Maps JavaScript API** and **Places API (New)**
3. Create an API key, restricted to:
   - HTTP referrers: your GitHub Pages domain and `localhost:5173`
   - APIs: Maps JavaScript API + Places API (New)
4. Link a billing account and set a budget alert (the $200/month free credit covers personal use)

### Local development

```bash
# Backend
cd backend
cp .env.example .env          # fill in ANTHROPIC_API_KEY
npm install
npm run dev                   # runs on port 3001

# Frontend (new terminal)
cd frontend
cp .env.example .env          # fill in VITE_GOOGLE_MAPS_API_KEY
npm install
npm run dev                   # runs on port 5173
```

Open [http://localhost:5173](http://localhost:5173).

### Environment variables

**backend/.env**
```
ANTHROPIC_API_KEY=...
PORT=3001
CORS_ORIGINS=http://localhost:5173,https://benbutler55.github.io
```

**frontend/.env**
```
VITE_GOOGLE_MAPS_API_KEY=...
VITE_BACKEND_URL=http://localhost:3001
```

### Deployment

- **Frontend**: Auto-deployed to GitHub Pages on push to `main` (via GitHub Actions). Set `VITE_GOOGLE_MAPS_API_KEY` and `VITE_BACKEND_URL` as Actions secrets.
- **Backend**: Deploy to Railway or Render. Set `ANTHROPIC_API_KEY` and `CORS_ORIGINS` as environment variables.
