// Korean text-to-speech using the browser's built-in SpeechSynthesis API.
// Free, no API key. Quality depends on the voices installed on the device.

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

export function findKoreanVoice() {
  if (!speechSupported()) return null
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang === 'ko-KR') ||
    voices.find((v) => v.lang?.toLowerCase().replace('_', '-').startsWith('ko')) ||
    null
  )
}

// Calls back whenever the voice list loads/changes (Chrome loads it asynchronously).
export function onVoicesChanged(callback) {
  if (!speechSupported()) return () => {}
  const synth = window.speechSynthesis
  synth.addEventListener?.('voiceschanged', callback)
  return () => synth.removeEventListener?.('voiceschanged', callback)
}

// Speaks Korean text. Returns false if speech isn't available at all.
export function speakKorean(text, { rate = 0.9, onStart, onEnd, onError } = {}) {
  if (!speechSupported()) return false
  const synth = window.speechSynthesis
  synth.cancel() // stop anything already playing so replay starts fresh

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ko-KR'
  utterance.rate = rate
  const voice = findKoreanVoice()
  if (voice) {
    try {
      utterance.voice = voice
    } catch {
      // keep lang = ko-KR and let the browser pick a voice
    }
  }

  utterance.onstart = () => onStart?.()
  utterance.onend = () => onEnd?.()
  utterance.onerror = (e) => {
    // 'interrupted'/'canceled' happen when the user taps another phrase – not a real error
    if (e.error === 'interrupted' || e.error === 'canceled') onEnd?.()
    else onError?.(e.error)
  }

  synth.speak(utterance)
  return true
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel()
}
