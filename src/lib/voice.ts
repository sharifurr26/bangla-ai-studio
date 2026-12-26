export interface VoiceOption {
  voiceURI: string
  name: string
  lang: string
  localService: boolean
  isBengali: boolean
  raw: SpeechSynthesisVoice
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  )
}

export function isBengaliVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = (voice.lang || '').toLowerCase()
  const name = (voice.name || '').toLowerCase()
  return (
    lang.startsWith('bn') ||
    lang.includes('bangla') ||
    lang.includes('bengali') ||
    name.includes('bengali') ||
    name.includes('bangla') ||
    name.includes('বাংলা')
  )
}

export function getAvailableVoices(): VoiceOption[] {
  if (!isSpeechSynthesisSupported()) return []
  const rawVoices = window.speechSynthesis.getVoices()
  return rawVoices
    .map((voice) => ({
      voiceURI: voice.voiceURI,
      name: voice.name,
      lang: voice.lang,
      localService: voice.localService,
      isBengali: isBengaliVoice(voice),
      raw: voice,
    }))
    .sort((a, b) => {
      if (a.isBengali !== b.isBengali) return a.isBengali ? -1 : 1
      return a.name.localeCompare(b.name)
    })
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return
  window.speechSynthesis.cancel()
}

export interface SpeakOptions {
  text: string
  lang: 'bn' | 'en'
  voiceURI?: string
  rate: number
  pitch: number
  onStart?: () => void
  onEnd?: () => void
  onError?: (message: string) => void
}

export function speakPreview(options: SpeakOptions): void {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.('এই ব্রাউজারে Web Speech API সমর্থিত নয়।')
    return
  }

  const trimmed = options.text.trim()
  if (!trimmed) {
    options.onError?.('প্রিভিউ শোনার জন্য কোনো লেখা নেই।')
    return
  }

  stopSpeaking()

  const utterance = new SpeechSynthesisUtterance(trimmed)
  utterance.lang = options.lang === 'bn' ? 'bn-BD' : 'en-US'
  utterance.rate = Math.min(1.8, Math.max(0.5, options.rate))
  utterance.pitch = Math.min(1.5, Math.max(0.6, options.pitch))

  if (options.voiceURI) {
    const match = window.speechSynthesis
      .getVoices()
      .find((v) => v.voiceURI === options.voiceURI)
    if (match) {
      utterance.voice = match
      utterance.lang = match.lang || utterance.lang
    }
  }

  utterance.onstart = () => options.onStart?.()
  utterance.onend = () => options.onEnd?.()
  utterance.onerror = (event) => {
    if (event.error === 'interrupted' || event.error === 'canceled') {
      options.onEnd?.()
      return
    }
    options.onError?.('ভয়েস প্রিভিউ চালু করা যায়নি। আপনার ডিভাইসে ভয়েস প্যাক আছে কিনা দেখুন।')
  }

  window.speechSynthesis.speak(utterance)
}

export function isMicRecordingSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  )
}

export function getSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return ''
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ]
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type
  }
  return ''
}
