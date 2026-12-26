import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Film,
  Info,
  Pause,
  Play,
  Square,
  Subtitles,
} from 'lucide-react'
import type { TransitionType, VideoProject } from '../../types/studio'
import {
  detectExportFormat,
  exportVideoWithCanvas,
  getExportDimensions,
  preloadSceneImages,
  renderVideoFrame,
} from '../../lib/videoExporter'
import { formatDurationLabel, formatSeconds, toBengaliNumber } from '../../lib/format'

interface StepExportProps {
  project: VideoProject
  audioBlob: Blob | null
  onChange: (updater: (prev: VideoProject) => VideoProject) => void
  onBack: () => void
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void
}

const TRANSITIONS: Array<{ id: TransitionType; label: string }> = [
  { id: 'fade', label: 'ফেড (Fade)' },
  { id: 'slide', label: 'স্লাইড (Slide)' },
  { id: 'zoom', label: 'জুম (Zoom)' },
  { id: 'cut', label: 'কাট (Cut)' },
]

export function StepExport({
  project,
  audioBlob,
  onChange,
  onBack,
  onNotify,
}: StepExportProps) {
  const formatInfo = useMemo(() => detectExportFormat(), [])
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const rafRef = useRef<number | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const [isPlayingPreview, setIsPlayingPreview] = useState(false)
  const [previewTime, setPreviewTime] = useState(0)
  const [imagesReady, setImagesReady] = useState(0)

  const [exporting, setExporting] = useState(false)
  const [progressPct, setProgressPct] = useState(0)
  const [exportSceneIdx, setExportSceneIdx] = useState(0)
  const [exportError, setExportError] = useState<string | null>(null)

  const [exportedVideo, setExportedVideo] = useState<{
    url: string
    extension: 'mp4' | 'webm'
    mimeType: string
    sizeMb: string
    includedAudio: boolean
    filename: string
  } | null>(null)

  const totalDurationSec = project.scenes.reduce(
    (sum, s) => sum + Math.max(1, s.duration),
    0
  )

  const previewDims = useMemo(() => {
    return project.aspectRatio === '9:16'
      ? { width: 450, height: 800 }
      : { width: 800, height: 450 }
  }, [project.aspectRatio])

  useEffect(() => {
    let active = true
    preloadSceneImages(project.scenes).then((loaded) => {
      if (!active) return
      imagesRef.current = loaded
      setImagesReady((n) => n + 1)
    })
    return () => {
      active = false
    }
  }, [project.scenes])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      abortRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    return () => {
      if (exportedVideo?.url) {
        URL.revokeObjectURL(exportedVideo.url)
      }
    }
  }, [exportedVideo])

  // Render single preview frame whenever state changes
  useEffect(() => {
    const canvas = previewCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    renderVideoFrame({
      ctx,
      width: previewDims.width,
      height: previewDims.height,
      scenes: project.scenes,
      images: imagesRef.current,
      timeSec: previewTime,
      totalDurationSec,
      settings: project.exportSettings,
      language: project.language,
      aspectRatio: project.aspectRatio,
    })
  }, [
    previewDims,
    project.scenes,
    project.exportSettings,
    project.language,
    project.aspectRatio,
    previewTime,
    totalDurationSec,
    imagesReady,
  ])

  // Live preview playback loop
  useEffect(() => {
    if (!isPlayingPreview || totalDurationSec <= 0) return
    const startWall = performance.now() - previewTime * 1000

    const loop = (now: number) => {
      const next = (now - startWall) / 1000
      if (next >= totalDurationSec) {
        setPreviewTime(0)
        setIsPlayingPreview(false)
        return
      }
      setPreviewTime(next)
      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlayingPreview, totalDurationSec])

  const updateExport = (patch: Partial<VideoProject['exportSettings']>) => {
    onChange((prev) => ({
      ...prev,
      exportSettings: { ...prev.exportSettings, ...patch },
    }))
  }

  const handleStartExport = async () => {
    if (project.scenes.length === 0) {
      onNotify('error', 'এক্সপোর্ট করার জন্য অন্তত একটি দৃশ্য প্রয়োজন।')
      return
    }
    setIsPlayingPreview(false)
    setExportError(null)
    setProgressPct(0)
    setExportSceneIdx(0)
    setExporting(true)

    if (exportedVideo?.url) {
      URL.revokeObjectURL(exportedVideo.url)
      setExportedVideo(null)
    }

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const result = await exportVideoWithCanvas({
        scenes: project.scenes,
        aspectRatio: project.aspectRatio,
        language: project.language,
        settings: project.exportSettings,
        audioBlob,
        signal: controller.signal,
        onProgress: (pct, sceneIdx) => {
          setProgressPct(pct)
          setExportSceneIdx(sceneIdx)
        },
      })

      const url = URL.createObjectURL(result.blob)
      const safeName = (project.title || 'bangla-ai-studio-video')
        .trim()
        .replace(/[^\p{L}\p{N}_-]+/gu, '-')
        .slice(0, 48)
      const filename = `${safeName || 'video'}.${result.extension}`
      const sizeMb = (result.blob.size / (1024 * 1024)).toFixed(2)

      setExportedVideo({
        url,
        extension: result.extension,
        mimeType: result.mimeType,
        sizeMb,
        includedAudio: result.includedAudio,
        filename,
      })
      onNotify(
        'success',
        `${result.extension.toUpperCase()} ভিডিও সফলভাবে তৈরি হয়েছে! এখন ডাউনলোড করতে পারবেন।`
      )
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'ভিডিও এক্সপোর্ট করতে সমস্যা হয়েছে।'
      setExportError(message)
      onNotify('error', message)
    } finally {
      setExporting(false)
      abortRef.current = null
    }
  }

  const handleCancelExport = () => {
    abortRef.current?.abort()
  }

  const targetDims = getExportDimensions(
    project.aspectRatio,
    project.exportSettings.preferResolution
  )

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Honest codec / format notice */}
      <div
        className="rounded-xl p-4 flex items-start gap-3 border border-[var(--border-subtle)]"
        style={{
          backgroundColor: !formatInfo.supported
            ? 'var(--status-danger-bg)'
            : formatInfo.isMp4
              ? 'var(--status-success-bg)'
              : 'var(--status-info-bg)',
          color: !formatInfo.supported
            ? 'var(--status-danger)'
            : formatInfo.isMp4
              ? 'var(--status-success)'
              : 'var(--status-info)',
        }}
      >
        {formatInfo.supported ? (
          <Info className="w-5 h-5 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
        )}
        <div className="text-xs sm:text-sm leading-relaxed space-y-0.5">
          {!formatInfo.supported ? (
            <p>
              এই ব্রাউজারে Canvas/MediaRecorder ভিডিও এক্সপোর্ট সমর্থিত নয়। অনুগ্রহ করে সর্বশেষ Google Chrome বা Android Chrome ব্যবহার করুন।
            </p>
          ) : formatInfo.isMp4 ? (
            <p>
              <strong>MP4 এনকোডার পাওয়া গেছে:</strong> আপনার ব্রাউজার সরাসরি <strong>MP4</strong> (<code>{formatInfo.mimeType}</code>) ভিডিও এক্সপোর্ট সমর্থন করে।
            </p>
          ) : (
            <p>
              <strong>স্বচ্ছ ফরম্যাট তথ্য:</strong> এই ব্রাউজারে সরাসরি MP4 এনকোডার পাওয়া যায়নি। তাই এটি সমর্থিত <strong>WebM</strong> (<code>{formatInfo.mimeType}</code>) ফরম্যাটে এক্সপোর্ট হবে।
            </p>
          )}
          <p>
            অডিও স্ট্যাটাস:{' '}
            <strong>
              {audioBlob
                ? `যুক্ত আছে (${project.audioMeta?.name || 'ভয়েসওভার ট্র্যাক'}) — এক্সপোর্ট ভিডিওতে মিশবে`
                : 'কোনো রেকর্ড/আপলোডকৃত অডিও নেই (শুধু ভিজ্যুয়াল ও সাবটাইটেল এক্সপোর্ট হবে)'}
            </strong>
          </p>
        </div>
      </div>

      {/* Live Canvas Preview Player */}
      <section className="studio-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-lg text-[var(--text-primary)] flex items-center gap-2">
            <Film className="w-5 h-5 text-[var(--brand-primary)]" />
            <span>লাইভ ভিডিও প্রিভিউ</span>
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">
            {targetDims.width}×{targetDims.height} · {formatDurationLabel(totalDurationSec, 'bn')}
          </span>
        </div>

        <div className="bg-[#0e1514] rounded-xl p-3 sm:p-4 flex items-center justify-center">
          <canvas
            ref={previewCanvasRef}
            width={previewDims.width}
            height={previewDims.height}
            className={`rounded-lg shadow-xl max-h-[420px] w-auto h-auto max-w-full ${
              project.aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-video'
            }`}
          />
        </div>

        {/* Scrubber & Play button */}
        <div className="flex items-center gap-3">
          <button
            id="preview-play-toggle-btn"
            type="button"
            disabled={project.scenes.length === 0 || exporting}
            onClick={() => setIsPlayingPreview((p) => !p)}
            className="btn-secondary min-h-[42px] px-4 shrink-0"
          >
            {isPlayingPreview ? (
              <>
                <Pause className="w-4 h-4" /> পজ
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> প্রিভিউ
              </>
            )}
          </button>
          <input
            aria-label="প্রিভিউ টাইমলাইন"
            type="range"
            min={0}
            max={Math.max(1, totalDurationSec)}
            step={0.1}
            value={previewTime}
            onChange={(e) => {
              setIsPlayingPreview(false)
              setPreviewTime(Number(e.target.value))
            }}
            className="flex-1 cursor-pointer"
          />
          <span className="text-xs font-mono text-[var(--text-secondary)] shrink-0">
            {formatSeconds(previewTime, 'bn')} / {formatSeconds(totalDurationSec, 'bn')}
          </span>
        </div>
      </section>

      {/* Export Controls */}
      <section className="studio-card p-5 sm:p-6 space-y-5">
        <h3 className="font-bold text-base text-[var(--text-primary)] flex items-center gap-2">
          <Subtitles className="w-5 h-5 text-[var(--brand-accent)]" />
          <span>ট্রানজিশন, সাবটাইটেল ও কোয়ালিটি</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="transition-select" className="text-xs font-bold text-[var(--text-primary)]">
              দৃশ্য ট্রানজিশন
            </label>
            <select
              id="transition-select"
              value={project.exportSettings.transition}
              onChange={(e) =>
                updateExport({ transition: e.target.value as TransitionType })
              }
              className="studio-input text-sm"
            >
              {TRANSITIONS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="res-select" className="text-xs font-bold text-[var(--text-primary)]">
              রেজুলেশন
            </label>
            <select
              id="res-select"
              value={project.exportSettings.preferResolution}
              onChange={(e) =>
                updateExport({ preferResolution: e.target.value as '720p' | '1080p' })
              }
              className="studio-input text-sm"
            >
              <option value="720p">720p HD (ফোনের জন্য দ্রুত)</option>
              <option value="1080p">1080p Full HD</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sub-size-select" className="text-xs font-bold text-[var(--text-primary)]">
              সাবটাইটেলের আকার
            </label>
            <select
              id="sub-size-select"
              value={project.exportSettings.subtitleSize}
              onChange={(e) =>
                updateExport({ subtitleSize: e.target.value as 'sm' | 'md' | 'lg' })
              }
              className="studio-input text-sm"
            >
              <option value="sm">ছোট</option>
              <option value="md">মাঝারি (প্রস্তাবিত)</option>
              <option value="lg">বড়</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="fps-select" className="text-xs font-bold text-[var(--text-primary)]">
              ফ্রেম রেট (FPS)
            </label>
            <select
              id="fps-select"
              value={project.exportSettings.fps}
              onChange={(e) =>
                updateExport({ fps: Number(e.target.value) as 24 | 30 })
              }
              className="studio-input text-sm"
            >
              <option value={24}>24 FPS (মসৃণ ও হালকা)</option>
              <option value={30}>30 FPS</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={project.exportSettings.showSubtitles}
              onChange={(e) => updateExport({ showSubtitles: e.target.checked })}
              className="w-4 h-4 accent-[var(--brand-primary)]"
            />
            <span>সাবটাইটেল দেখান</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={project.exportSettings.showSectionLabel}
              onChange={(e) => updateExport({ showSectionLabel: e.target.checked })}
              className="w-4 h-4 accent-[var(--brand-primary)]"
            />
            <span>ভূমিকা/ব্যাখ্যা ব্যাজ</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={project.exportSettings.showProgressBar}
              onChange={(e) => updateExport({ showProgressBar: e.target.checked })}
              className="w-4 h-4 accent-[var(--brand-primary)]"
            />
            <span>নিচে প্রগ্রেস বার</span>
          </label>
        </div>

        {/* Export Button & Live Progress */}
        {exporting ? (
          <div className="studio-card-muted p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-bold text-[var(--text-primary)]">
                ভিডিও রেন্ডার হচ্ছে... ({toBengaliNumber(progressPct)}%)
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                দৃশ্য {toBengaliNumber(exportSceneIdx + 1)} / {toBengaliNumber(project.scenes.length)}
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: 'var(--brand-primary)',
                }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>রেন্ডার চলাকালীন এই ট্যাবটি খোলা রাখুন (রিয়েল-টাইম রেকর্ডিং)।</span>
              <button
                type="button"
                onClick={handleCancelExport}
                className="btn-secondary min-h-[36px] text-xs px-3 text-red-600"
              >
                <Square className="w-3.5 h-3.5 fill-current" /> বাতিল
              </button>
            </div>
          </div>
        ) : (
          <button
            id="start-export-btn"
            type="button"
            disabled={!formatInfo.supported || project.scenes.length === 0}
            onClick={handleStartExport}
            className="btn-primary w-full text-base min-h-[50px]"
          >
            <Download className="w-5 h-5" />
            <span>
              {formatInfo.supported
                ? `${formatInfo.label} ভিডিও তৈরি করুন (${formatDurationLabel(totalDurationSec, 'bn')})`
                : 'এই ব্রাউজারে এক্সপোর্ট অসমর্থিত'}
            </span>
          </button>
        )}

        {exportError && (
          <p
            className="text-sm font-medium p-3 rounded-xl"
            style={{
              backgroundColor: 'var(--status-danger-bg)',
              color: 'var(--status-danger)',
            }}
          >
            {exportError}
          </p>
        )}
      </section>

      {/* Finished Video Result & Download */}
      {exportedVideo && (
        <section
          className="studio-card p-5 sm:p-6 space-y-4 border-2"
          style={{ borderColor: 'var(--brand-primary)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-lg text-[var(--text-primary)] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[var(--brand-primary)]" />
              <span>আপনার ভিডিও প্রস্তুত!</span>
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--brand-primary-soft)] text-[var(--brand-primary-ink)]">
              {exportedVideo.extension.toUpperCase()} · {exportedVideo.sizeMb} MB
              {exportedVideo.includedAudio ? ' · অডিওসহ' : ' · অডিও ছাড়া'}
            </span>
          </div>

          <video
            controls
            src={exportedVideo.url}
            className="w-full max-h-[420px] rounded-xl bg-black"
          />

          <a
            id="download-exported-video-link"
            href={exportedVideo.url}
            download={exportedVideo.filename}
            className="btn-accent w-full text-base min-h-[48px] no-underline"
          >
            <Download className="w-5 h-5" />
            <span>ডাউনলোড করুন ({exportedVideo.filename})</span>
          </a>
        </section>
      )}

      <div className="flex items-center justify-between gap-3 pt-2">
        <button type="button" onClick={onBack} className="btn-secondary">
          আগের ধাপ
        </button>
      </div>
    </div>
  )
}
