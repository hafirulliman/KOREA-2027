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

- Trip dates, expense categories, starting checklist, info cards, emergency numbers: `src/data/trip.js`
- Trip itinerary (13–17 Jan 2027): `src/data/itinerary.js`. It replaced the shared itinerary once. To replace it again after editing the file, change `ITINERARY_VERSION`; edits made in the app are then overwritten.

## Shared live trip (Firebase)

Two registered phones share one trip and see each other's changes live. It uses **Firebase Realtime Database** and **Anonymous Authentication**. There is no login screen and no extra server.

Without the Firebase settings below, the app still works in "this phone only" mode (localStorage).

### Environment variables

Set these in Vercel (**Project → Settings → Environment Variables**), then redeploy. For local development, copy `.env.example` to `.env.local`.

| Name | Where to find it |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase Console → Project settings → Your apps → Web app → `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | same place → `authDomain` |
| `VITE_FIREBASE_DATABASE_URL` | same place → `databaseURL` (or Realtime Database → Data, the URL at the top) |
| `VITE_FIREBASE_PROJECT_ID` | same place → `projectId` |
| `VITE_FIREBASE_APP_ID` | same place → `appId` |

These are public identifiers, not secrets: every Firebase website sends them to the browser. **Do not** put a service account or private key anywhere in this project.

### Security

Access is controlled by `database.rules.json`. Paste it into Firebase Console → Realtime Database → **Rules** → **Publish**.

- Nobody can read or write anything by default. There is no public access.
- `/trip` can be read and written only by a signed-in user whose UID is in `/members` with the value `true`.
- `/members` cannot be written from the app. Only the owner can add a phone, in the Firebase Console, so a new visitor never gets access by themselves.
- A phone can only check its own membership. It cannot list the members.
- The whole trip cannot be deleted from the app.

### Registering a phone

1. Open the website on the phone. It shows **This phone is not registered yet** and a **Device ID** (its anonymous UID).
2. In Firebase Console → Realtime Database → **Data**, add under `members` a child whose key is that Device ID and whose value is `true`.
3. The phone opens the trip by itself.

A registered phone shows its Device ID in **Info → Important info → This phone**.

If Safari's website data is cleared (or the site is unused for a long time), the phone gets a new Device ID. Register the new one and delete the old one. Adding the site to the Home Screen helps keep it.

### First time: moving the existing data

The first registered phone sees **Set up the shared trip**. Tapping **Copy this phone's data to the shared trip** uploads its saved data once. A database transaction makes sure it cannot happen twice. The phone's own copy is kept as a backup.

If another phone also has older items that are not in the shared trip, it offers **Add to trip** once. That adds only the missing items, never duplicates, and does not change anything already shared.

### Sync details

- Every change sends only the fields that changed. If two phones edit different fields of the same item at the same time, both changes are kept.
- The header shows **Saved / Saving… / Offline**. When offline, changes are kept and sent automatically when the connection returns, as long as the page stays open.

## Data and privacy
With Firebase configured, the trip is stored in your Firebase Realtime Database and shared by the registered phones only. Without Firebase, everything is stored in **this browser only** (localStorage keys start with `korea2027.`), and clearing Safari website data deletes it.
