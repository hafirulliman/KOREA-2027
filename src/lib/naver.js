// Opens Naver Map search results for a keyword. This is a plain link,
// not an API call: no keys, no scraping.
export function naverMapUrl(query) {
  return `https://map.naver.com/p/search/${encodeURIComponent((query || '').trim())}`
}

// Best search keyword for a place: Korean name finds the right result most often.
export function placeQuery(place) {
  return place.koreanName?.trim() || place.name?.trim() || place.address?.trim() || ''
}
