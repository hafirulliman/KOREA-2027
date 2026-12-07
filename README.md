# KOREA 2027

Personal travel planner for the Korea trip, 13–17 January 2027.
Simple, mobile-first website: React + Vite + Tailwind CSS. All data is saved in the browser (localStorage). No login, no backend, no database.

## Sections

| Tab | What it does |
| --- | --- |
| **Home** | Countdown, trip dates, destinations / visited count, trip progress, next activity, KRW + MYR budget and spending |
| **Itinerary** | Day 1–5 vertical timeline. Add, edit and delete activities, drag ⠿ to reorder, mark them visited, open them in Naver Map, set a theme for each day. Times are shown in 12-hour format (e.g. 9:00 AM – 11:30 AM). Optional **Fee** per activity (amount, KRW or MYR, category), added to the Budget automatically. **Add transportation** between places: one or more rides (Subway / Bus / Train, from → to, drag to reorder rides) and an optional transport fee |
| **Budget** | Separate KRW and MYR budgets and expenses. **No currency conversion.** Each expense keeps the currency it was entered in. Fees from the Itinerary appear here automatically: place fees and **transport fees** are listed and totalled separately in the spending breakdown; edit them in the Itinerary |
| **Info** | **Checklist**: packing list to tick off (add, delete, drag ⠿ to reorder). **Important info**: editable cards for hotel address, flights and booking numbers, with a large-text view to show a taxi driver, plus tap-to-call emergency numbers (112, 119, 1330) |

### Naver Map
Each itinerary activity has an **Open in Naver Map** button (`https://map.naver.com/p/search/<Korean name>`). On iPhone it opens the Naver Map app if installed.

### Drag & drop
Reordering uses a small built-in component (`src/components/Sortable.jsx`) based on pointer events, so it works with a finger on iPhone as well as a mouse. Only the ⠿ handle starts a drag, so normal scrolling is not affected.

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

- Trip dates, expense categories, starting itinerary, checklist, info cards, emergency numbers: `src/data/trip.js`

## Data and privacy
Everything is stored in **this browser only** (localStorage keys start with `korea2027.`). Data does not sync between your phone and laptop, and clearing Safari website data deletes it.
