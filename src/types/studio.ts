export type Language = 'bn' | 'en'
export type VideoDuration = 1 | 3 | 5
export type AspectRatio = '16:9' | '9:16'
export type SceneSection = 'intro' | 'body' | 'conclusion'
export type TransitionType = 'fade' | 'slide' | 'zoom' | 'cut'
export type AppRoute = 'home' | 'create' | 'projects' | 'templates' | 'help' | 'admin'
export type CreatorStep = 'script' | 'scenes' | 'visuals' | 'voice' | 'export'
export type ThemeMode = 'light' | 'dark'

export interface Scene {
  id: string
  section: SceneSection
  title: string
  text: string
  /** Duration in seconds */
  duration: number
  /** Image URL (either /samples/... or compressed data:image/jpeg;base64,...) */
  imageUrl?: string
  imageLabel?: string
  /** Suggested English prompt for external free/open AI image tools */
  imagePrompt: string
  /** Subtle background accent color used when no image is assigned */
  backdropColor: string
}

export interface VoiceSettings {
  voiceURI: string
  rate: number
  pitch: number
}

export interface ExportSettings {
  transition: TransitionType
  showSubtitles: boolean
  subtitleSize: 'sm' | 'md' | 'lg'
  subtitlePosition: 'bottom' | 'center'
  showSectionLabel: boolean
  showProgressBar: boolean
  fps: 24 | 30
  preferResolution: '720p' | '1080p'
}

export interface AudioTrackMeta {
  name: string
  durationSec: number
  mimeType: string
  /** Note: Raw Blob URLs are session-only unless stored as small data URL */
  source: 'uploaded' | 'recorded'
}

export interface VideoProject {
  id: string
  title: string
  topic: string
  language: Language
  durationMinutes: VideoDuration
  aspectRatio: AspectRatio
  /** Full editable script text */
  scriptText: string
  /** Clearly indicates how the script was created */
  scriptSource: 'local-template' | 'user-custom'
  scenes: Scene[]
  voice: VoiceSettings
  exportSettings: ExportSettings
  createdAt: string
  updatedAt: string
  /** Optional audio metadata persisted without large binary blobs */
  audioMeta?: AudioTrackMeta
}

export interface VideoTemplate {
  id: string
  titleBn: string
  titleEn: string
  category: 'science' | 'history' | 'tech' | 'health' | 'study'
  categoryLabelBn: string
  topic: string
  language: Language
  durationMinutes: VideoDuration
  aspectRatio: AspectRatio
  thumbnailUrl: string
  descriptionBn: string
  scenes: Omit<Scene, 'id'>[]
}

export interface SampleVisualAsset {
  id: string
  labelBn: string
  labelEn: string
  url: string
  tags: string[]
}

export interface FuturePlan {
  id: string
  nameBn: string
  priceLabelBn: string
  creditsLabelBn: string
  featuresBn: string[]
  status: 'planned-disabled'
  recommended?: boolean
}
