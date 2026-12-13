// Trip settings. Change the dates here if the trip moves.
export const TRIP = {
  name: 'KOREA TRIP 2027',
  startDate: '2027-01-13',
  endDate: '2027-01-17',
}

export const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Accommodation', 'Attractions', 'Other']

// Categories for a place's fee in the itinerary (transport has its own fee).
export const PLACE_FEE_CATEGORIES = ['Food', 'Shopping', 'Attractions', 'Other']

// The trip itinerary (13–17 Jan 2027) lives in itinerary.js.
export { ITINERARY as SEED_ITINERARY, ITINERARY_VERSION } from './itinerary.js'

// Ids of the old sample itinerary. Old saved copies of it are never added to the shared trip again.
export const OLD_SAMPLE_IDS = ['seed-1', 'seed-2', 'seed-3', 'seed-4', 'seed-5']

// Starting packing checklist (January in Seoul can drop below −10°C).
export const SEED_CHECKLIST = [
  'Passport (valid 6+ months)',
  'K-ETA / entry approval (check if required)',
  'Flight tickets / boarding pass',
  'Hotel booking confirmation',
  'Travel insurance',
  'Cash (KRW) + travel card',
  'T-money card',
  'eSIM / SIM card / pocket Wi-Fi',
  'Power adapter (Type C / F) + power bank',
  'Winter jacket',
  'Thermal wear (inner)',
  'Gloves, scarf & beanie',
  'Warm socks + comfortable shoes',
  'Lip balm & moisturiser',
  'Personal medicine',
].map((text, i) => ({ id: `check-${i + 1}`, text, done: false }))

// Starting "Important info" cards. All editable.
export const SEED_INFO = [
  { id: 'info-hotel', title: 'Hotel name & address (Korean)', details: '' },
  { id: 'info-flight-out', title: 'Flight to Korea', details: '' },
  { id: 'info-flight-back', title: 'Flight home', details: '' },
  { id: 'info-booking', title: 'Booking numbers', details: '' },
]

// Fixed emergency numbers in Korea (tap to call)
export const EMERGENCY_NUMBERS = [
  { label: 'Police', number: '112' },
  { label: 'Fire & Ambulance', number: '119' },
  { label: 'Korea Travel Hotline (24h, English)', number: '1330' },
]
