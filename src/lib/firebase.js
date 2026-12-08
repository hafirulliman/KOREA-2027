// Firebase connection. Values come from environment variables (set in Vercel),
// never hard-coded here. Note: these web config values are NOT secrets – every
// Firebase website ships them to the browser. Access is protected by the
// Realtime Database Security Rules (database.rules.json), not by hiding these.
import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getDatabase, connectDatabaseEmulator } from 'firebase/database'

const env = import.meta.env

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
}

// Without configuration the app keeps working in "this phone only" mode (localStorage).
export const firebaseEnabled = Boolean(config.apiKey && config.databaseURL && config.projectId)

export let auth = null
export let db = null

if (firebaseEnabled) {
  const app = initializeApp(config)
  auth = getAuth(app) // remembers the anonymous session on this phone (IndexedDB)
  db = getDatabase(app)

  // Local testing only (Firebase Emulator Suite). Never set in Vercel.
  if (env.VITE_FIREBASE_EMULATOR === 'true') {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectDatabaseEmulator(db, '127.0.0.1', 9000)
  }
}
