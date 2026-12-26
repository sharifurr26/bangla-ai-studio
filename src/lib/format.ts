import type { Language, SceneSection } from '../types/studio'

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']

export function toBengaliNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit)
}

export function formatSeconds(seconds: number, lang: Language = 'bn'): string {
  const safe = Math.max(0, Math.round(seconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  const raw = `${mins}:${String(secs).padStart(2, '0')}`
  return lang === 'bn' ? toBengaliNumber(raw) : raw
}

export function formatDurationLabel(seconds: number, lang: Language = 'bn'): string {
  const safe = Math.max(1, Math.round(seconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  if (lang === 'en') {
    if (mins === 0) return `${secs}s`
    if (secs === 0) return `${mins}m`
    return `${mins}m ${secs}s`
  }
  if (mins === 0) return `${toBengaliNumber(secs)} সেকেন্ড`
  if (secs === 0) return `${toBengaliNumber(mins)} মিনিট`
  return `${toBengaliNumber(mins)} মিনিট ${toBengaliNumber(secs)} সে.`
}

export function countWords(text: string): number {
  const cleaned = text.trim()
  if (!cleaned) return 0
  return cleaned.split(/\s+/).filter(Boolean).length
}

/**
 * Estimates spoken narration duration in seconds.
 * Bengali educational narration averages ~115 words/min;
 * English educational narration averages ~135 words/min.
 */
export function estimateNarrationSeconds(text: string, lang: Language): number {
  const words = countWords(text)
  if (words === 0) return 4
  const wordsPerMinute = lang === 'bn' ? 115 : 135
  return Math.max(4, Math.round((words / wordsPerMinute) * 60))
}

export function formatRelativeDate(iso: string, lang: Language = 'bn'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000)

  if (lang === 'en') {
    if (diffSec < 60) return 'Just now'
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  if (diffSec < 60) return 'এইমাত্র'
  if (diffSec < 3600) return `${toBengaliNumber(Math.floor(diffSec / 60))} মিনিট আগে`
  if (diffSec < 86400) return `${toBengaliNumber(Math.floor(diffSec / 3600))} ঘণ্টা আগে`
  if (diffSec < 604800) return `${toBengaliNumber(Math.floor(diffSec / 86400))} দিন আগে`
  return date.toLocaleDateString('bn-BD', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function sectionLabel(section: SceneSection, lang: Language = 'bn'): string {
  if (lang === 'en') {
    if (section === 'intro') return 'Introduction'
    if (section === 'body') return 'Main Explanation'
    return 'Conclusion'
  }
  if (section === 'intro') return 'ভূমিকা'
  if (section === 'body') return 'মূল ব্যাখ্যা'
  return 'উপসংহার'
}

export function makeId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}
