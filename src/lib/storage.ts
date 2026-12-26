import type { ExportSettings, VideoProject, VideoTemplate } from '../types/studio'
import { makeId } from './format'
import { VIDEO_TEMPLATES } from '../data/templates'

const PROJECTS_STORAGE_KEY = 'bangla_ai_studio_projects_v1'
const LAST_OPEN_KEY = 'bangla_ai_studio_active_project_v1'

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  transition: 'fade',
  showSubtitles: true,
  subtitleSize: 'md',
  subtitlePosition: 'bottom',
  showSectionLabel: true,
  showProgressBar: true,
  fps: 24,
  preferResolution: '720p',
}

export function createProjectFromTemplate(template: VideoTemplate): VideoProject {
  const now = new Date().toISOString()
  const scenes = template.scenes.map((scene) => ({
    ...scene,
    id: makeId('scene'),
  }))
  const scriptText = scenes.map((s) => `[${s.title}]\n${s.text}`).join('\n\n')
  return {
    id: makeId('proj'),
    title: template.titleBn,
    topic: template.topic,
    language: template.language,
    durationMinutes: template.durationMinutes,
    aspectRatio: template.aspectRatio,
    scriptText,
    scriptSource: 'local-template',
    scenes,
    voice: {
      voiceURI: '',
      rate: 0.95,
      pitch: 1.0,
    },
    exportSettings: { ...DEFAULT_EXPORT_SETTINGS },
    createdAt: now,
    updatedAt: now,
  }
}

export function createBlankProject(): VideoProject {
  const now = new Date().toISOString()
  return {
    id: makeId('proj'),
    title: 'নতুন শিক্ষামূলক ভিডিও',
    topic: '',
    language: 'bn',
    durationMinutes: 1,
    aspectRatio: '16:9',
    scriptText: '',
    scriptSource: 'local-template',
    scenes: [],
    voice: {
      voiceURI: '',
      rate: 0.95,
      pitch: 1.0,
    },
    exportSettings: { ...DEFAULT_EXPORT_SETTINGS },
    createdAt: now,
    updatedAt: now,
  }
}

function getSeedProjects(): VideoProject[] {
  const firstTemplate = VIDEO_TEMPLATES[0]
  if (!firstTemplate) return []
  return [createProjectFromTemplate(firstTemplate)]
}

export interface StorageSaveResult {
  ok: boolean
  error?: 'quota' | 'unknown'
}

export function loadProjects(): VideoProject[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY)
    if (!raw) {
      const seeds = getSeedProjects()
      window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(seeds))
      return seeds
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function saveProjects(projects: VideoProject[]): StorageSaveResult {
  if (typeof window === 'undefined') return { ok: false, error: 'unknown' }
  try {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects))
    return { ok: true }
  } catch (err) {
    if (
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22)
    ) {
      return { ok: false, error: 'quota' }
    }
    return { ok: false, error: 'unknown' }
  }
}

export function getActiveProjectId(): string | null {
  try {
    return window.localStorage.getItem(LAST_OPEN_KEY)
  } catch {
    return null
  }
}

export function setActiveProjectId(id: string | null): void {
  try {
    if (id) {
      window.localStorage.setItem(LAST_OPEN_KEY, id)
    } else {
      window.localStorage.removeItem(LAST_OPEN_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

export function getStorageUsageBytes(): { usedBytes: number; approxLimitBytes: number } {
  const approxLimitBytes = 5 * 1024 * 1024 // ~5 MB typical mobile browser LocalStorage quota
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY) ?? ''
    const usedBytes = new Blob([raw]).size
    return { usedBytes, approxLimitBytes }
  } catch {
    return { usedBytes: 0, approxLimitBytes }
  }
}

export function duplicateProject(project: VideoProject): VideoProject {
  const now = new Date().toISOString()
  return {
    ...project,
    id: makeId('proj'),
    title: `${project.title} (কপি)`,
    scenes: project.scenes.map((scene) => ({ ...scene, id: makeId('scene') })),
    createdAt: now,
    updatedAt: now,
  }
}
