import { useEffect, useRef, useState } from 'react'
import { Search, MapPin, X, Loader2, ExternalLink } from 'lucide-react'
import { searchPlacesLive } from '../lib/placeSearch.js'
import { naverMapUrl } from '../lib/naver.js'
import { LinkButton, inputClass } from './ui.jsx'

// Search box with a live dropdown of places, plus a "Search on Naver Map" button.
// onSelect(place) gets { name, koreanName, address }.
// actions(query) can render extra buttons next to the Naver button.
export default function PlaceSearch({ onSelect, actions, placeholder = 'e.g. Gyeongbokgung or 경복궁' }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [open, setOpen] = useState(false)
  const inputRef = useRef(null)

  // Search ~0.4s after the user stops typing; cancel older requests.
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      setStatus('idle')
      return
    }
    const controller = new AbortController()
    setStatus('loading')
    const timer = setTimeout(async () => {
      try {
        const places = await searchPlacesLive(q, controller.signal)
        setResults(places)
        setStatus('done')
      } catch (e) {
        if (e.name !== 'AbortError') setStatus('error')
      }
    }, 400)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const choose = (place) => {
    setOpen(false)
    onSelect({ name: place.name, koreanName: place.koreanName, address: place.address })
  }

  const hasQuery = query.trim().length > 0
  const showDropdown = open && query.trim().length >= 2

  return (
    <div>
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={inputRef}
          type="text"
          enterKeyHint="search"
          className={`${inputClass} pl-10 pr-10`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
            if (e.key === 'Enter') e.preventDefault() // don't submit the surrounding form
          }}
          placeholder={placeholder}
          aria-label="Search places"
          autoComplete="off"
        />
        {hasQuery && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:text-navy-900"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
          {status === 'loading' && (
            <p className="flex items-center gap-2 px-3 py-3 text-sm text-slate-500">
              <Loader2 size={16} className="animate-spin" /> Searching…
            </p>
          )}
          {status === 'error' && (
            <p className="px-3 py-3 text-sm text-red-600">Live search is not available right now. Use Search on Naver Map below.</p>
          )}
          {status === 'done' && results.length === 0 && (
            <p className="px-3 py-3 text-sm text-slate-500">No places found. Try the English or Korean name, or search on Naver Map.</p>
          )}
          {status === 'done' && results.length > 0 && (
            <ul role="listbox" aria-label="Place suggestions" className="max-h-80 overflow-y-auto">
              {results.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected="false"
                    onClick={() => choose(p)}
                    className="flex w-full items-start gap-3 border-b border-slate-100 px-3 py-2.5 text-left last:border-0 hover:bg-emerald-50"
                  >
                    <MapPin size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">
                        {p.name}{' '}
                        {p.koreanName && p.koreanName !== p.name && (
                          <span className="font-normal text-slate-500" lang="ko">
                            {p.koreanName}
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {[p.type, p.address].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3 py-1.5">
            <span className="text-[11px] text-slate-500">Live results: © OpenStreetMap contributors</span>
            <button type="button" onClick={() => setOpen(false)} className="text-xs font-semibold text-slate-500 hover:text-navy-900">
              Close
            </button>
          </div>
        </div>
      )}

      <div className={`mt-3 grid gap-3 ${actions ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <LinkButton
          href={hasQuery ? naverMapUrl(query) : undefined}
          aria-disabled={!hasQuery}
          onClick={(e) => !hasQuery && e.preventDefault()}
          className={!hasQuery ? 'pointer-events-none opacity-50' : ''}
        >
          <ExternalLink size={16} /> Search on Naver Map
        </LinkButton>
        {actions?.(query)}
      </div>
    </div>
  )
}
