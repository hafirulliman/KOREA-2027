// Opens Naver Map search results for a keyword. This is a plain link,
// not an API call: no keys, no scraping.
export function naverMapUrl(query) {
  return `https://map.naver.com/p/search/${encodeURIComponent((query || '').trim())}`
}

// Search keyword for a place: its name.
export function placeQuery(place) {
  return place.name?.trim() || ''
}
