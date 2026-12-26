import type { AspectRatio, ExportSettings, Language, Scene } from '../types/studio'
import { sectionLabel } from './format'

export interface ExportFormatInfo {
  supported: boolean
  mimeType: string
  extension: 'mp4' | 'webm'
  label: string
  isMp4: boolean
}

/**
 * Strictly inspects browser MediaRecorder support.
 * Only reports MP4 if the browser genuinely supports recording an MP4 container.
 * Otherwise falls back transparently to WebM.
 */
export function detectExportFormat(): ExportFormatInfo {
  if (
    typeof window === 'undefined' ||
    typeof MediaRecorder === 'undefined' ||
    typeof HTMLCanvasElement === 'undefined'
  ) {
    return {
      supported: false,
      mimeType: '',
      extension: 'webm',
      label: 'অসমর্থিত',
      isMp4: false,
    }
  }

  const canvasProto = HTMLCanvasElement.prototype as unknown as {
    captureStream?: () => MediaStream
  }
  if (typeof canvasProto.captureStream !== 'function') {
    return {
      supported: false,
      mimeType: '',
      extension: 'webm',
      label: 'অসমর্থিত',
      isMp4: false,
    }
  }

  const mp4Candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4;codecs=avc1',
    'video/mp4',
  ]
  for (const mime of mp4Candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return {
        supported: true,
        mimeType: mime,
        extension: 'mp4',
        label: 'MP4',
        isMp4: true,
      }
    }
  }

  const webmCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ]
  for (const mime of webmCandidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return {
        supported: true,
        mimeType: mime,
        extension: 'webm',
        label: 'WebM',
        isMp4: false,
      }
    }
  }

  return {
    supported: false,
    mimeType: '',
    extension: 'webm',
    label: 'অসমর্থিত',
    isMp4: false,
  }
}

export function getExportDimensions(
  aspectRatio: AspectRatio,
  preferResolution: '720p' | '1080p'
): { width: number; height: number } {
  if (aspectRatio === '9:16') {
    return preferResolution === '1080p'
      ? { width: 1080, height: 1920 }
      : { width: 720, height: 1280 }
  }
  return preferResolution === '1080p'
    ? { width: 1920, height: 1080 }
    : { width: 1280, height: 720 }
}

export async function preloadSceneImages(
  scenes: Scene[]
): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>()
  const uniqueUrls = Array.from(
    new Set(scenes.map((s) => s.imageUrl).filter((u): u is string => Boolean(u)))
  )

  await Promise.all(
    uniqueUrls.map(async (url) => {
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image()
          image.crossOrigin = 'anonymous'
          image.onload = () => resolve(image)
          image.onerror = () => reject(new Error(`Failed to load ${url}`))
          image.src = url
        })
        map.set(url, img)
      } catch {
        // Fallback to clean gradient backdrop if image fails
      }
    })
  )

  return map
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  zoom = 1,
  offsetX = 0
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const canvasRatio = width / Math.max(1, height)

  let drawW = width
  let drawH = height

  if (imgRatio > canvasRatio) {
    drawH = height * zoom
    drawW = drawH * imgRatio
  } else {
    drawW = width * zoom
    drawH = drawW / imgRatio
  }

  const dx = (width - drawW) / 2 + offsetX
  const dy = (height - drawH) / 2
  ctx.drawImage(img, dx, dy, drawW, drawH)
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const lines: string[] = []
  let current = words[0]

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`
    if (ctx.measureText(test).width <= maxWidth) {
      current = test
    } else {
      lines.push(current)
      current = words[i]
    }
  }
  lines.push(current)
  return lines
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

export interface FrameRenderContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  scenes: Scene[]
  images: Map<string, HTMLImageElement>
  timeSec: number
  totalDurationSec: number
  settings: ExportSettings
  language: Language
  aspectRatio: AspectRatio
}

export function renderVideoFrame(params: FrameRenderContext): number {
  const {
    ctx,
    width,
    height,
    scenes,
    images,
    timeSec,
    totalDurationSec,
    settings,
    language,
    aspectRatio,
  } = params

  if (scenes.length === 0) {
    ctx.fillStyle = '#0f5c4d'
    ctx.fillRect(0, 0, width, height)
    return 0
  }

  // Locate active scene
  let elapsed = 0
  let sceneIndex = scenes.length - 1
  let localTime = 0
  for (let i = 0; i < scenes.length; i++) {
    const dur = Math.max(1, scenes[i].duration)
    if (timeSec < elapsed + dur || i === scenes.length - 1) {
      sceneIndex = i
      localTime = Math.max(0, Math.min(dur, timeSec - elapsed))
      break
    }
    elapsed += dur
  }

  const scene = scenes[sceneIndex]
  const prevScene = sceneIndex > 0 ? scenes[sceneIndex - 1] : null
  const sceneDur = Math.max(1, scene.duration)
  const sceneProgress = localTime / sceneDur
  const transitionDur = Math.min(0.75, sceneDur * 0.25)
  const inTransition = prevScene !== null && localTime < transitionDur && settings.transition !== 'cut'
  const transT = inTransition ? localTime / transitionDur : 1

  const drawSceneBackground = (
    target: Scene,
    alpha: number,
    zoomAmount: number,
    shiftX: number
  ) => {
    ctx.save()
    ctx.globalAlpha = alpha

    const img = target.imageUrl ? images.get(target.imageUrl) : undefined
    if (img && img.naturalWidth > 0) {
      ctx.fillStyle = target.backdropColor || '#132a2c'
      ctx.fillRect(0, 0, width, height)
      drawImageCover(ctx, img, width, height, zoomAmount, shiftX)
    } else {
      const grad = ctx.createLinearGradient(0, 0, width, height)
      grad.addColorStop(0, target.backdropColor || '#0f5c4d')
      grad.addColorStop(1, '#101b19')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
    }
    ctx.restore()
  }

  // Clear canvas
  ctx.fillStyle = '#0f1615'
  ctx.fillRect(0, 0, width, height)

  // Draw transition frame
  if (inTransition && prevScene) {
    if (settings.transition === 'fade') {
      drawSceneBackground(prevScene, 1, 1.04, 0)
      drawSceneBackground(scene, transT, 1.0 + sceneProgress * 0.04, 0)
    } else if (settings.transition === 'slide') {
      const ease = 1 - Math.pow(1 - transT, 3)
      drawSceneBackground(prevScene, 1, 1.03, -width * ease)
      drawSceneBackground(scene, 1, 1.0 + sceneProgress * 0.04, width * (1 - ease))
    } else if (settings.transition === 'zoom') {
      const ease = 1 - Math.pow(1 - transT, 3)
      drawSceneBackground(prevScene, 1 - ease * 0.6, 1.04 + ease * 0.08, 0)
      drawSceneBackground(scene, ease, 1.12 - ease * 0.1, 0)
    }
  } else {
    const subtleZoom = settings.transition === 'zoom' ? 1.0 + sceneProgress * 0.07 : 1.0 + sceneProgress * 0.03
    drawSceneBackground(scene, 1, subtleZoom, 0)
  }

  // Editorial vignette gradient for crisp subtitle legibility
  const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.25)
  topGrad.addColorStop(0, 'rgba(8, 16, 14, 0.58)')
  topGrad.addColorStop(1, 'rgba(8, 16, 14, 0)')
  ctx.fillStyle = topGrad
  ctx.fillRect(0, 0, width, height * 0.25)

  const bottomGrad = ctx.createLinearGradient(0, height * 0.48, 0, height)
  bottomGrad.addColorStop(0, 'rgba(8, 16, 14, 0)')
  bottomGrad.addColorStop(1, 'rgba(8, 16, 14, 0.84)')
  ctx.fillStyle = bottomGrad
  ctx.fillRect(0, height * 0.48, width, height * 0.52)

  // Scale reference for 16:9 vs 9:16
  const baseUnit = aspectRatio === '9:16' ? width : height
  const padX = Math.round(width * 0.055)
  const padY = Math.round(height * 0.05)

  // Section badge & watermark
  if (settings.showSectionLabel) {
    const label = sectionLabel(scene.section, language)
    const fontSize = Math.round(baseUnit * 0.032)
    ctx.font = `600 ${fontSize}px "Hind Siliguri", "Noto Sans Bengali", "Inter", sans-serif`
    const textW = ctx.measureText(label).width
    const pillPadX = Math.round(fontSize * 0.85)
    const pillH = Math.round(fontSize * 1.9)
    const pillW = textW + pillPadX * 2

    ctx.fillStyle = 'rgba(15, 92, 77, 0.92)'
    drawRoundRect(ctx, padX, padY, pillW, pillH, pillH / 2)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillText(label, padX + pillPadX, padY + pillH / 2 + 1)
  }

  // Subtle brand mark top-right
  const brandFontSize = Math.round(baseUnit * 0.026)
  ctx.font = `600 ${brandFontSize}px "Hind Siliguri", "Noto Sans Bengali", "Inter", sans-serif`
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillText('বাংলা AI Studio', width - padX, padY + Math.round(baseUnit * 0.03))

  // Subtitles overlay
  if (settings.showSubtitles && scene.text.trim()) {
    const sizeMultiplier =
      settings.subtitleSize === 'sm' ? 0.036 : settings.subtitleSize === 'lg' ? 0.052 : 0.044
    const subFontSize = Math.round(baseUnit * sizeMultiplier)
    const lineHeight = Math.round(subFontSize * 1.42)
    const maxTextWidth = width - padX * 2 - Math.round(subFontSize * 1.6)

    ctx.font = `600 ${subFontSize}px "Hind Siliguri", "Noto Sans Bengali", "Inter", sans-serif`
    const allLines = wrapTextLines(ctx, scene.text, maxTextWidth)

    // For long scenes, paginate subtitles so each chunk stays crisp and readable on mobile
    const maxLinesPerCard = aspectRatio === '9:16' ? 5 : 3
    const chunkCount = Math.max(1, Math.ceil(allLines.length / maxLinesPerCard))
    const activeChunk = Math.min(chunkCount - 1, Math.floor(sceneProgress * chunkCount))
    const visibleLines = allLines.slice(
      activeChunk * maxLinesPerCard,
      (activeChunk + 1) * maxLinesPerCard
    )

    const boxPadX = Math.round(subFontSize * 0.9)
    const boxPadY = Math.round(subFontSize * 0.65)
    const boxW = Math.min(
      width - padX * 2,
      Math.max(...visibleLines.map((l) => ctx.measureText(l).width)) + boxPadX * 2
    )
    const boxH = visibleLines.length * lineHeight + boxPadY * 2
    const boxX = (width - boxW) / 2
    const boxY =
      settings.subtitlePosition === 'center'
        ? (height - boxH) / 2
        : height - padY - boxH - (settings.showProgressBar ? Math.round(height * 0.025) : 0)

    ctx.save()
    ctx.fillStyle = 'rgba(10, 18, 16, 0.78)'
    drawRoundRect(ctx, boxX, boxY, boxW, boxH, Math.round(subFontSize * 0.45))
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.lineWidth = Math.max(1, Math.round(baseUnit * 0.002))
    ctx.stroke()

    ctx.fillStyle = '#faf9f5'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    visibleLines.forEach((line, i) => {
      const ly = boxY + boxPadY + lineHeight * i + lineHeight / 2
      ctx.fillText(line, width / 2, ly)
    })
    ctx.restore()
  }

  // Timeline progress bar
  if (settings.showProgressBar && totalDurationSec > 0) {
    const barH = Math.max(4, Math.round(height * 0.008))
    const progress = Math.min(1, Math.max(0, timeSec / totalDurationSec))
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'
    ctx.fillRect(0, height - barH, width, barH)
    ctx.fillStyle = '#d9822b'
    ctx.fillRect(0, height - barH, width * progress, barH)
  }

  return sceneIndex
}

export interface VideoExportOptions {
  scenes: Scene[]
  aspectRatio: AspectRatio
  language: Language
  settings: ExportSettings
  /** Optional real uploaded or microphone-recorded narration audio */
  audioBlob?: Blob | null
  signal?: AbortSignal
  onProgress?: (percent: number, currentSceneIndex: number, elapsedSec: number) => void
}

export interface VideoExportResult {
  blob: Blob
  mimeType: string
  extension: 'mp4' | 'webm'
  durationSec: number
  includedAudio: boolean
}

export async function exportVideoWithCanvas(
  options: VideoExportOptions
): Promise<VideoExportResult> {
  const format = detectExportFormat()
  if (!format.supported) {
    throw new Error(
      'এই ব্রাউজারে Canvas/MediaRecorder ভিডিও এক্সপোর্ট সমর্থিত নয়। অনুগ্রহ করে সর্বশেষ Chrome বা Android Chrome ব্যবহার করুন।'
    )
  }

  if (options.scenes.length === 0) {
    throw new Error('এক্সপোর্ট করার জন্য অন্তত একটি দৃশ্য প্রয়োজন।')
  }

  const { width, height } = getExportDimensions(
    options.aspectRatio,
    options.settings.preferResolution
  )

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Canvas 2D কনটেক্সট চালু করা যায়নি।')
  }

  const images = await preloadSceneImages(options.scenes)
  const totalDurationSec = options.scenes.reduce(
    (sum, s) => sum + Math.max(1, s.duration),
    0
  )

  const fps = options.settings.fps
  const canvasStream = canvas.captureStream(fps)
  const combinedStream = new MediaStream()
  canvasStream.getVideoTracks().forEach((track) => combinedStream.addTrack(track))

  let audioCtx: AudioContext | null = null
  let audioSource: AudioBufferSourceNode | null = null
  let includedAudio = false

  if (options.audioBlob) {
    try {
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (AudioCtxCtor) {
        audioCtx = new AudioCtxCtor()
        const arrayBuf = await options.audioBlob.arrayBuffer()
        const decoded = await audioCtx.decodeAudioData(arrayBuf)
        const dest = audioCtx.createMediaStreamDestination()
        audioSource = audioCtx.createBufferSource()
        audioSource.buffer = decoded
        audioSource.connect(dest)
        dest.stream.getAudioTracks().forEach((track) => combinedStream.addTrack(track))
        includedAudio = true
      }
    } catch {
      // Proceed cleanly without audio if decoding fails
      includedAudio = false
    }
  }

  const chunks: BlobPart[] = []
  let recorder: MediaRecorder

  try {
    recorder = new MediaRecorder(combinedStream, {
      mimeType: format.mimeType,
      videoBitsPerSecond: options.settings.preferResolution === '1080p' ? 4_000_000 : 2_200_000,
    })
  } catch {
    recorder = new MediaRecorder(combinedStream)
  }

  const actualMime = recorder.mimeType || format.mimeType || 'video/webm'
  const actualExtension: 'mp4' | 'webm' = actualMime.includes('mp4') ? 'mp4' : 'webm'

  return new Promise<VideoExportResult>((resolve, reject) => {
    let rafId = 0
    let finished = false

    const cleanup = () => {
      finished = true
      if (rafId) cancelAnimationFrame(rafId)
      try {
        audioSource?.stop()
      } catch {
        // Already stopped
      }
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {})
      }
      canvasStream.getTracks().forEach((t) => t.stop())
    }

    const abortHandler = () => {
      if (finished) return
      if (recorder.state !== 'inactive') {
        recorder.stop()
      }
      cleanup()
      reject(new Error('ভিডিও এক্সপোর্ট বাতিল করা হয়েছে।'))
    }

    options.signal?.addEventListener('abort', abortHandler, { once: true })

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data)
    }

    recorder.onerror = () => {
      options.signal?.removeEventListener('abort', abortHandler)
      cleanup()
      reject(new Error('ভিডিও রেকর্ড করার সময় একটি ত্রুটি ঘটেছে।'))
    }

    recorder.onstop = () => {
      options.signal?.removeEventListener('abort', abortHandler)
      if (options.signal?.aborted) return
      cleanup()
      const blob = new Blob(chunks, { type: actualMime })
      resolve({
        blob,
        mimeType: actualMime,
        extension: actualExtension,
        durationSec: totalDurationSec,
        includedAudio,
      })
    }

    // Render opening frame before starting recorder
    renderVideoFrame({
      ctx,
      width,
      height,
      scenes: options.scenes,
      images,
      timeSec: 0,
      totalDurationSec,
      settings: options.settings,
      language: options.language,
      aspectRatio: options.aspectRatio,
    })

    recorder.start(250)
    if (audioSource && audioCtx) {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {})
      }
      audioSource.start(0)
    }

    const startTime = performance.now()

    const tick = (now: number) => {
      if (finished || options.signal?.aborted) return
      const elapsedSec = (now - startTime) / 1000
      const clamped = Math.min(totalDurationSec, elapsedSec)

      const activeIdx = renderVideoFrame({
        ctx,
        width,
        height,
        scenes: options.scenes,
        images,
        timeSec: clamped,
        totalDurationSec,
        settings: options.settings,
        language: options.language,
        aspectRatio: options.aspectRatio,
      })

      const pct = Math.min(100, Math.round((clamped / totalDurationSec) * 100))
      options.onProgress?.(pct, activeIdx, clamped)

      if (elapsedSec >= totalDurationSec) {
        if (recorder.state !== 'inactive') {
          recorder.stop()
        }
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
  })
}
