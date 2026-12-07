import { useEffect, useState } from 'react'
import { Volume2, RotateCcw, AlertTriangle, Loader2 } from 'lucide-react'
import { PHRASE_CATEGORIES } from '../data/phrases.js'
import { speechSupported, findKoreanVoice, onVoicesChanged, speakKorean, stopSpeaking } from '../lib/speech.js'
import { Card } from '../components/ui.jsx'

// 'checking' | 'ok' | 'no-korean' | 'unsupported'
function useVoiceStatus() {
  const [status, setStatus] = useState(() => (speechSupported() ? 'checking' : 'unsupported'))

  useEffect(() => {
    if (!speechSupported()) return
    const check = () => findKoreanVoice() && setStatus('ok')
    check()
    const unsubscribe = onVoicesChanged(check)
    // Voices can load late; if none after a moment, report no Korean voice.
    const timer = setTimeout(() => setStatus((s) => (s === 'checking' ? (findKoreanVoice() ? 'ok' : 'no-korean') : s)), 1500)
    return () => {
      unsubscribe()
      clearTimeout(timer)
    }
  }, [])

  return status
}

export default function Phrases() {
  const [categoryId, setCategoryId] = useState(PHRASE_CATEGORIES[0].id)
  const [playing, setPlaying] = useState(null) // key of phrase currently speaking
  const [played, setPlayed] = useState(null) // key of last phrase played (shows Replay)
  const [error, setError] = useState('')
  const voiceStatus = useVoiceStatus()

  const category = PHRASE_CATEGORIES.find((c) => c.id === categoryId)

  // Stop audio when leaving the page
  useEffect(() => stopSpeaking, [])

  const play = (key, text) => {
    setError('')
    const ok = speakKorean(text, {
      onStart: () => setPlaying(key),
      onEnd: () => setPlaying((p) => (p === key ? null : p)),
      onError: (err) => {
        setPlaying(null)
        setError(`Could not play audio (${err}). Check that your phone is not on silent mode.`)
      },
    })
    if (ok) {
      setPlayed(key)
      setPlaying(key)
    } else {
      setError('Audio is not supported in this browser.')
    }
  }

  return (
    <div>
      {voiceStatus === 'unsupported' && (
        <Notice>Audio playback is not supported in this browser. You can still read the phrases.</Notice>
      )}
      {voiceStatus === 'no-korean' && (
        <Notice>
          No Korean voice found on this device, so audio may sound wrong or not play. On iPhone: Settings → Accessibility → Spoken Content → Voices →
          Korean, then download a voice.
        </Notice>
      )}
      {error && <Notice>{error}</Notice>}

      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {PHRASE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategoryId(c.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              c.id === categoryId ? 'border-navy-900 bg-navy-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:text-navy-900'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {category.phrases.map((p, i) => {
          const key = `${category.id}-${i}`
          const isPlaying = playing === key
          const wasPlayed = played === key
          return (
            <Card key={key} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xl font-bold leading-snug" lang="ko">
                  {p.ko}
                </p>
                <p className="mt-0.5 text-sm italic text-emerald-700">{p.rom}</p>
                <p className="mt-1 text-sm text-slate-600">{p.ms}</p>
              </div>
              <button
                type="button"
                onClick={() => play(key, p.ko)}
                disabled={voiceStatus === 'unsupported'}
                aria-label={wasPlayed ? `Replay ${p.rom}` : `Play ${p.rom}`}
                className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
                  isPlaying ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {isPlaying ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : wasPlayed ? (
                  <RotateCcw size={20} />
                ) : (
                  <Volume2 size={20} />
                )}
              </button>
            </Card>
          )
        })}
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">Tap the speaker to hear the phrase. Tap again to replay.</p>
    </div>
  )
}

function Notice({ children }) {
  return (
    <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      <AlertTriangle size={16} className="mt-0.5 shrink-0" />
      <p>{children}</p>
    </div>
  )
}
