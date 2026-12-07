# KOREA 2027

Personal travel planner for the Korea trip, 13–17 January 2027.
Simple, mobile-first website: React + Vite + Tailwind CSS. All data is saved in the browser (localStorage). No login, no backend, no database.

## Sections

| Tab | What it does |
| --- | --- |
| **Home** | Countdown, trip dates, destinations / visited count, trip progress, next activity, KRW + MYR budget and spending |
| **Itinerary** | Day 1–5 vertical timeline. Add, edit, delete and reorder (▲▼) activities, mark them visited, open them in Naver Map, set a theme for each day. Times are shown in 12-hour format (e.g. 9:00 AM – 11:30 AM) |
| **Budget** | Separate KRW and MYR budgets and expenses. **No currency conversion.** Each expense keeps the currency it was entered in |
| **Destinations** | Live place search, a "Search on Naver Map" button, and your saved places list |

### Place search (live)
The search box in **Itinerary → Add destination** and on the **Destinations** page shows a live dropdown of places as you type, in English or Korean.
- Results come from **Photon** (photon.komoot.io), a free, open-source search service built on **OpenStreetMap** data. No API key, no account, no server needed. Code: `src/lib/placeSearch.js`.
- Picking a result fills in the English name, Korean name and address.
- OpenStreetMap is good for well-known places but may be missing small shops or cafés. For those, use **Search on Naver Map** (opens `https://map.naver.com/p/search/<keyword>`, or the Naver Map app on iPhone), then type the details in.
- Why not Google or Naver? Google Places needs an API key **and** a billing account with a credit card. Naver's place search needs a secret key and a server.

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

## Data and privacy
Everything is stored in **this browser only** (localStorage keys start with `korea2027.`). Data does not sync between your phone and laptop, and clearing Safari website data deletes it.
