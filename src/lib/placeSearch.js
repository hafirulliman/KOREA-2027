// Live place search using Photon (https://photon.komoot.io): a free,
// open-source geocoder built on OpenStreetMap data. No API key, no account,
// callable straight from the browser. Please keep usage light (fair use):
// the search box waits until you stop typing before it searches.

const ENDPOINT = 'https://photon.komoot.io/api/'
const KOREA_BBOX = '124.5,33,131.9,38.7' // only places in South Korea
const SEOUL = { lat: '37.5665', lon: '126.978' } // results near Seoul rank higher

const HANGUL = /[가-힣]/

// Tourist places are shown first; bus stops, schools etc. last.
const HIGH_PRIORITY = new Set([
  'castle', 'palace', 'attraction', 'museum', 'tower', 'marketplace', 'theme_park', 'zoo', 'aquarium',
  'viewpoint', 'monument', 'memorial', 'park', 'islet', 'island', 'mall', 'department_store', 'gallery', 'temple',
])
const LOW_PRIORITY = new Set(['bus_stop', 'platform', 'stop_position', 'stop', 'school', 'construction', 'industrial'])

const TYPE_LABELS = {
  castle: 'Palace / historic site',
  attraction: 'Attraction',
  marketplace: 'Market',
  station: 'Station',
  bus_stop: 'Bus stop',
  restaurant: 'Restaurant',
  cafe: 'Café',
  fast_food: 'Fast food',
  hotel: 'Hotel',
  guest_house: 'Guest house',
  hostel: 'Hostel',
  museum: 'Museum',
  mall: 'Shopping mall',
  department_store: 'Department store',
  theme_park: 'Theme park',
  park: 'Park',
  aerodrome: 'Airport',
  place_of_worship: 'Place of worship',
  viewpoint: 'Viewpoint',
  islet: 'Island',
  island: 'Island',
  tower: 'Tower',
  administrative: 'Area',
  neighbourhood: 'Neighbourhood',
  suburb: 'Area',
  quarter: 'Area',
  city: 'City',
  town: 'Town',
  village: 'Village',
}

function typeLabel(value) {
  if (!value || value === 'yes') return ''
  return TYPE_LABELS[value] || value.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
}

function addressOf(p) {
  const street = [p.street, p.housenumber].filter(Boolean).join(' ')
  return [p.city || p.county || p.state, p.district, street].filter(Boolean).join(' ')
}

async function fetchLang(query, lang, signal) {
  const params = new URLSearchParams({ q: query, limit: '8', lang, bbox: KOREA_BBOX, ...SEOUL })
  const res = await fetch(`${ENDPOINT}?${params}`, { signal })
  if (!res.ok) throw new Error(`Search failed (${res.status})`)
  const data = await res.json()
  return data.features || []
}

// Returns [{ id, name, koreanName, address, type }]
export async function searchPlacesLive(query, signal) {
  const q = query.trim()
  if (q.length < 2) return []

  // Same search twice: English names + local (Korean) names and address.
  const [english, korean] = await Promise.all([fetchLang(q, 'en', signal), fetchLang(q, 'default', signal)])

  const key = (f) => `${f.properties.osm_type}${f.properties.osm_id}`
  const koreanById = new Map(korean.map((f) => [key(f), f.properties]))
  const merged = []
  const seen = new Set()

  for (const f of [...english, ...korean]) {
    const id = key(f)
    if (seen.has(id) || !f.properties.name) continue
    seen.add(id)
    const en = english.find((e) => key(e) === id)?.properties
    const ko = koreanById.get(id)
    const main = en || ko
    const koName = ko?.name && HANGUL.test(ko.name) ? ko.name : ''
    merged.push({
      id,
      name: main.name,
      koreanName: koName,
      address: addressOf(ko || main),
      type: typeLabel(main.osm_value),
      rank: HIGH_PRIORITY.has(main.osm_value) ? 0 : LOW_PRIORITY.has(main.osm_value) ? 2 : 1,
    })
  }

  // Keep the API's relevance order within each group (sort is stable).
  return merged.sort((a, b) => a.rank - b.rank).slice(0, 8)
}
