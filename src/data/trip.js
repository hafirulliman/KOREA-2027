// Trip settings. Change the dates here if the trip moves.
export const TRIP = {
  name: 'KOREA TRIP 2027',
  startDate: '2027-01-13',
  endDate: '2027-01-17',
}

export const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Accommodation', 'Attractions', 'Other']

// Starting itinerary used only the first time the site is opened (or after
// clearing browser data). After that, everything comes from localStorage.
export const SEED_ITINERARY = [
  {
    day: 1,
    title: 'Seoul Heritage & Traditional Streets',
    items: [
      {
        id: 'seed-1',
        name: 'Gyeongbokgung Palace',
        koreanName: '경복궁',
        address: '서울 종로구 사직로 161',
        time: '09:00',
        endTime: '11:30',
        description: 'Main royal palace of the Joseon dynasty. Watch the changing of the guard at Gwanghwamun Gate.',
        notes: '',
        visited: false,
      },
      {
        id: 'seed-2',
        name: 'Bukchon Hanok Village',
        koreanName: '북촌한옥마을',
        address: '서울 종로구 계동길 37',
        time: '11:45',
        endTime: '13:00',
        description: 'Traditional Korean hanok houses on hillside alleys between two palaces.',
        notes: 'Residential area – keep quiet.',
        visited: false,
      },
      {
        id: 'seed-3',
        name: 'Insadong',
        koreanName: '인사동',
        address: '서울 종로구 인사동길',
        time: '13:15',
        endTime: '14:45',
        description: 'Street of tea houses, crafts, galleries and souvenir shops.',
        notes: '',
        visited: false,
      },
      {
        id: 'seed-4',
        name: 'Ikseon-dong Hanok Street',
        koreanName: '익선동 한옥거리',
        address: '서울 종로구 익선동',
        time: '15:00',
        endTime: '16:30',
        description: 'Narrow hanok alleys turned into cafés and small shops.',
        notes: '',
        visited: false,
      },
      {
        id: 'seed-5',
        name: 'Gwangjang Market',
        koreanName: '광장시장',
        address: '서울 종로구 창경궁로 88',
        time: '17:00',
        endTime: '19:00',
        description: 'Historic market famous for bindaetteok, kimbap and street food.',
        notes: 'Check halal-friendly stalls.',
        visited: false,
      },
    ],
  },
  { day: 2, title: '', items: [] },
  { day: 3, title: '', items: [] },
  { day: 4, title: '', items: [] },
  { day: 5, title: '', items: [] },
]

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
