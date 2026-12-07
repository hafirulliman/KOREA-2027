# KOREA 2027

Personal travel planner for the Korea trip, 13–17 January 2027.
Simple, mobile-first website: React + Vite + Tailwind CSS. All data is saved in the browser (localStorage). No login, no backend, no database.

## Sections

| Tab | What it does |
| --- | --- |
| **Home** | Countdown, trip dates, destinations / visited count, trip progress, next activity, KRW + MYR budget and spending |
| **Itinerary** | Day 1–5 vertical timeline. Add, edit, delete and reorder (▲▼) activities, mark them visited, open them in Naver Map, set a theme for each day |
| **Phrases** | 7 categories of Korean phrases (Hangul, romanization, Malay). The speaker button plays the phrase with the browser's built-in Korean voice (ko-KR); tap again to replay |
| **Budget** | Separate KRW and MYR budgets and expenses. **No currency conversion.** Each expense keeps the currency it was entered in |
| **Destinations** | Search box with suggestions from a built-in list of popular places, a "Search on Naver Map" button, and your saved places list |

### About Naver search
The official Naver place search API needs a Client ID **and Client Secret** and can't be called straight from a browser, so it would need a server.
This site doesn't use it. Instead:
- Suggestions come from a **built-in list** of about 40 popular places (`src/data/places.js`). They are labelled as such, not as live Naver results.
- **Search on Naver Map** opens `https://map.naver.com/p/search/<keyword>`. On iPhone this opens the Naver Map app if it's installed.
- Use **Add manually** to save any place you found on Naver Map.

### Korean audio
Uses the free browser `SpeechSynthesis` API. If a device has no Korean voice, the page shows a notice.
On iPhone: Settings → Accessibility → Spoken Content → Voices → Korean. Audio does not play when the phone's silent switch is on.

## Run locally

```bash
npm install
npm run dev
```
Open the URL it prints (http://localhost:5173). To test on your iPhone on the same Wi-Fi, run `npm run dev -- --host` and open the "Network" URL on the phone.

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. On vercel.com, choose **Add New → Project** and import the repository.
3. Vercel detects **Vite** automatically (build command `npm run build`, output folder `dist`). Click **Deploy**.

Or use the CLI: `npx vercel` (preview) and then `npx vercel --prod`.

## Where to change things

- Trip dates, expense categories, starting itinerary: `src/data/trip.js`
- Phrases: `src/data/phrases.js`
- Built-in place suggestions: `src/data/places.js`

## Data and privacy
Everything is stored in **this browser only** (localStorage keys start with `korea2027.`). Data does not sync between your phone and laptop, and clearing Safari website data deletes it.
