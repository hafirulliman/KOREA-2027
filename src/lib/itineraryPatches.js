// Small one-time corrections to the shared itinerary. Unlike ITINERARY_VERSION,
// these do not replace the itinerary: they only change the From / To text of the
// transport items listed, and only if those rides still read exactly as they did
// before (an item you edited yourself is left alone). Visited ticks, fees, order
// and everything else stay as they are.

// Station exits added to every subway ride. Line numbers are kept.
// "masuk" = the exit to go in by, "keluar" = the exit to come out by.
// Transfer stations have no exit (you change lines inside the station).
const HOTEL = 'Exit terdekat hotel'

export const STATION_EXITS = {
  id: 'station-exits-v1',
  items: {
    'd1-09': [
      { from: ['Jongno 3-ga (Line 3)', 'Jongno 3-ga (Line 3, masuk Exit 4 / 6)'], to: ['Chungmuro', 'Chungmuro (tukar ke Line 4)'] },
      { from: ['Chungmuro (Line 4)', 'Chungmuro (Line 4)'], to: ['Myeongdong', `Myeongdong (keluar ${HOTEL})`] },
    ],
    'd2-02': [
      { from: ['Myeongdong (Line 4)', `Myeongdong (Line 4, masuk ${HOTEL})`], to: ['Dongdaemun', 'Dongdaemun (tukar ke Line 1)'] },
      { from: ['Dongdaemun (Line 1)', 'Dongdaemun (Line 1)'], to: ['Cheongnyangni', 'Cheongnyangni (tak keluar, ikut papan tanda ITX)'] },
    ],
    'd2-10': [
      { from: ['Cheongnyangni (Line 1)', 'Cheongnyangni (Line 1)'], to: ['Dongdaemun', 'Dongdaemun (tukar ke Line 4)'] },
      { from: ['Dongdaemun (Line 4)', 'Dongdaemun (Line 4)'], to: ['Dongdaemun History & Culture Park', 'Dongdaemun History & Culture Park (keluar Exit ?, semak)'] },
    ],
    'd2-12': [
      { from: ['Dongdaemun History & Culture Park (Line 4)', 'Dongdaemun History & Culture Park (Line 4, masuk Exit ?, semak)'], to: ['Myeongdong', `Myeongdong (keluar ${HOTEL})`] },
    ],
    'd3-06': [
      { from: ['Myeongdong (Line 4)', `Myeongdong (Line 4, masuk ${HOTEL})`], to: ['Chungmuro', 'Chungmuro (tukar ke Line 3)'] },
      { from: ['Chungmuro (Line 3)', 'Chungmuro (Line 3)'], to: ['Gyodae', 'Gyodae (tukar ke Line 2)'] },
      { from: ['Gyodae (Line 2)', 'Gyodae (Line 2)'], to: ['Gangnam / Yeoksam', 'Yeoksam (keluar Exit 6)'] },
    ],
    'd3-08': [
      { from: ['Gangnam (Line 2)', 'Yeoksam (Line 2, masuk Exit 6)'], to: ['Dongdaemun History & Culture Park (Exit 13)', 'Dongdaemun History & Culture Park (keluar Exit 14)'] },
    ],
    'd3-10': [
      { from: ['Dongdaemun History & Culture Park (Line 4)', 'Dongdaemun History & Culture Park (Line 4, masuk Exit 14)'], to: ['Myeongdong', `Myeongdong (keluar ${HOTEL})`] },
    ],
    'd4-01': [
      { from: ['Myeongdong (Line 4)', `Myeongdong (Line 4, masuk ${HOTEL})`], to: ['Chungmuro', 'Chungmuro (tukar ke Line 3)'] },
      { from: ['Chungmuro (Line 3)', 'Chungmuro (Line 3)'], to: ['Gyeongbokgung', 'Gyeongbokgung (keluar Exit 5)'] },
    ],
    'd4-04': [
      { from: ['Gyeongbokgung (Line 3)', 'Gyeongbokgung (Line 3, masuk Exit 2, semak)'], to: ['Anguk', 'Anguk (keluar Exit 2)'] },
    ],
    'd4-06': [
      { from: ['Anguk (Line 3)', 'Anguk (Line 3, masuk Exit 2)'], to: ['Chungmuro', 'Chungmuro (tukar ke Line 4)'] },
      { from: ['Chungmuro (Line 4)', 'Chungmuro (Line 4)'], to: ['Hyehwa', 'Hyehwa (keluar Exit 2)'] },
    ],
    'd4-08': [
      { from: ['Hyehwa (Line 4)', 'Hyehwa (Line 4, masuk Exit 2)'], to: ['Dongdaemun History & Culture Park', 'Dongdaemun History & Culture Park (tukar ke Line 2)'] },
      { from: ['Dongdaemun History & Culture Park (Line 2)', 'Dongdaemun History & Culture Park (Line 2)'], to: ['Konkuk Univ.', 'Konkuk Univ. (tukar ke Line 7)'] },
      { from: ['Konkuk Univ. (Line 7)', 'Konkuk Univ. (Line 7)'], to: ['Jayang', 'Jayang (keluar Exit 2)'] },
    ],
    'd4-10': [
      { from: ['Jayang (Line 7)', 'Jayang (Line 7, masuk Exit 2)'], to: ['Konkuk Univ.', 'Konkuk Univ. (tukar ke Line 2)'] },
      { from: ['Konkuk Univ. (Line 2)', 'Konkuk Univ. (Line 2)'], to: ['City Hall (Exit 5)', 'City Hall (keluar Exit 5)'] },
    ],
    'd5-02': [
      { from: ['Euljiro 1-ga (Line 2, arah Wangsimni)', 'Euljiro 1-ga (Line 2, arah Wangsimni, masuk Exit 5 / 6)'], to: ['Seongsu', 'Seongsu (keluar Exit 4)'] },
    ],
    'd5-05': [
      { from: ['Seongsu (Line 2, arah Jamsil)', 'Seongsu (Line 2, arah Jamsil, masuk Exit 4)'], to: ['Samseong', 'Samseong (keluar Exit 6, terus ke COEX)'] },
    ],
    'd5-07': [
      { from: ['Samseong (Line 2)', 'Samseong (Line 2, masuk Exit 6)'], to: ['Hapjeong', 'Hapjeong (keluar Exit ?, semak)'] },
    ],
    'd5-09': [
      { from: ['Hapjeong (Line 2)', 'Hapjeong (Line 2, masuk Exit ?, semak)'], to: ['Euljiro 1-ga', 'Euljiro 1-ga (keluar Exit 7 ke Lotte, semak)'] },
    ],
  },
}

export const PATCHES = [STATION_EXITS]

const legList = (legs) =>
  Array.isArray(legs) ? legs : legs && typeof legs === 'object' ? Object.keys(legs).sort((a, b) => a - b).map((k) => legs[k]) : []

// New rides for one item, or null if the item does not match (edited or not listed).
export function patchLegs(patch, id, legs) {
  const spec = patch.items[id]
  const list = legList(legs)
  if (!spec || list.length !== spec.length) return null
  const unchanged = spec.every((s, i) => list[i] && list[i].from === s.from[0] && list[i].to === s.to[0])
  return unchanged ? list.map((l, i) => ({ ...l, from: spec[i].from[1], to: spec[i].to[1] })) : null
}

// Itinerary as the pages use it (array of days) → patched copy (the same array if nothing matched).
export function patchItinerary(patch, itinerary) {
  let changed = false
  const next = itinerary.map((d) => ({
    ...d,
    items: d.items.map((item) => {
      const legs = item.type === 'transport' ? patchLegs(patch, item.id, item.legs) : null
      if (!legs) return item
      changed = true
      return { ...item, legs }
    }),
  }))
  return changed ? next : itinerary
}

// Database tree (/trip) → patched copy, marked as done so it never runs again.
export function patchTree(patch, trip) {
  const days = {}
  for (const [dayKey, day] of Object.entries(trip.days || {})) {
    const items = {}
    for (const [id, item] of Object.entries(day?.items || {})) {
      const legs = item?.type === 'transport' ? patchLegs(patch, id, item.legs) : null
      items[id] = legs ? { ...item, legs } : item
    }
    days[dayKey] = { ...day, items }
  }
  return { ...trip, days, meta: { ...trip.meta, patches: { ...(trip.meta.patches || {}), [patch.id]: true } } }
}
