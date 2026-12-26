import { useState } from 'react'
import {
  ArrowRight,
  Check,
  Copy,
  Image as ImageIcon,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import type { Scene, VideoProject } from '../../types/studio'
import { SAMPLE_VISUALS } from '../../data/templates'
import { compressImageFile } from '../../lib/imageUtils'
import { sectionLabel, toBengaliNumber } from '../../lib/format'

interface StepVisualsProps {
  project: VideoProject
  onChange: (updater: (prev: VideoProject) => VideoProject) => void
  onNext: () => void
  onBack: () => void
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void
}

export function StepVisuals({
  project,
  onChange,
  onNext,
  onBack,
  onNotify,
}: StepVisualsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)

  const updateScene = (sceneId: string, patch: Partial<Scene>) => {
    onChange((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s) => (s.id === sceneId ? { ...s, ...patch } : s)),
    }))
  }

  const handleUploadImage = async (sceneId: string, file: File | undefined) => {
    if (!file) return
    setUploadingId(sceneId)
    try {
      const compressed = await compressImageFile(file, 960, 0.74)
      updateScene(sceneId, {
        imageUrl: compressed,
        imageLabel: file.name,
      })
      onNotify('success', 'ছবিটি সফলভাবে কম্প্রেস করে এই দৃশ্যে যুক্ত করা হয়েছে।')
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'ছবি আপলোড করতে সমস্যা হয়েছে।'
      )
    } finally {
      setUploadingId(null)
    }
  }

  const handleCopyPrompt = async (sceneId: string, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopiedId(sceneId)
      onNotify('success', 'AI ইমেজ প্রম্পট কপি হয়েছে!')
      setTimeout(() => setCopiedId((prev) => (prev === sceneId ? null : prev)), 2000)
    } catch {
      onNotify('info', 'প্রম্পটটি ম্যানুয়ালি সিলেক্ট করে কপি করুন।')
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="studio-card p-4 sm:p-5 space-y-1.5">
        <h2 className="font-bold text-lg text-[var(--text-primary)] flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-[var(--brand-primary)]" />
          <span>দৃশ্যভিত্তিক ছবি ও AI প্রম্পট</span>
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          প্রতিটি দৃশ্যে নিজের ফোন থেকে ছবি আপলোড করুন অথবা নিচের নমুনা ছবি বেছে নিন। আপলোড করা ছবি অটোমেটিক কম্প্রেস হয়ে দ্রুত সেভ হয়।
        </p>
      </div>

      {project.scenes.length === 0 ? (
        <div className="studio-card p-8 text-center">
          <p className="text-[var(--text-secondary)]">আগে অন্তত একটি দৃশ্য তৈরি করুন।</p>
        </div>
      ) : (
        <div className="space-y-4">
          {project.scenes.map((scene, index) => (
            <article key={scene.id} className="studio-card overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Preview area */}
                <div className="lg:col-span-5 bg-[var(--bg-surface-muted)] p-4 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)]">
                  <div
                    className={`relative rounded-xl overflow-hidden shadow-md bg-[#122623] w-full ${
                      project.aspectRatio === '9:16'
                        ? 'max-w-[200px] aspect-[9/16]'
                        : 'aspect-video'
                    }`}
                  >
                    {scene.imageUrl ? (
                      <img
                        src={scene.imageUrl}
                        alt={scene.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-4 text-white/80 text-center"
                        style={{ backgroundColor: scene.backdropColor }}
                      >
                        <ImageIcon className="w-8 h-8 mb-2 opacity-70" />
                        <span className="text-xs">কোনো ছবি যুক্ত করা হয়নি</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 p-2.5 flex flex-col justify-between">
                      <span className="self-start px-2 py-0.5 rounded-full bg-[var(--brand-primary)]/90 text-white text-[10px] font-semibold">
                        {sectionLabel(scene.section, project.language)}
                      </span>
                      <p className="text-[10px] sm:text-[11px] text-white font-medium line-clamp-2 bg-black/55 px-2 py-1 rounded-md">
                        {scene.text}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-2 truncate max-w-full">
                    দৃশ্য {toBengaliNumber(index + 1)} · {scene.imageLabel || 'ব্যাকড্রপ রঙ'}
                  </p>
                </div>

                {/* Controls area */}
                <div className="lg:col-span-7 p-4 sm:p-5 space-y-4">
                  <div>
                    <h3 className="font-bold text-base text-[var(--text-primary)]">
                      {toBengaliNumber(index + 1)}. {scene.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-0.5">
                      {scene.text}
                    </p>
                  </div>

                  {/* Upload & Remove */}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="btn-primary text-xs sm:text-sm min-h-[42px] cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>
                        {uploadingId === scene.id
                          ? 'প্রসেস হচ্ছে...'
                          : 'ফোন থেকে ছবি আপলোড'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          handleUploadImage(scene.id, e.target.files?.[0])
                          e.target.value = ''
                        }}
                        className="hidden"
                      />
                    </label>
                    {scene.imageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updateScene(scene.id, { imageUrl: undefined, imageLabel: undefined })
                        }
                        className="btn-secondary text-xs min-h-[42px] text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ছবি সরান</span>
                      </button>
                    )}
                  </div>

                  {/* Built-in sample assets picker */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      অথবা রেডিমেড নমুনা ছবি বেছে নিন:
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {SAMPLE_VISUALS.map((asset) => {
                        const selected = scene.imageUrl === asset.url
                        return (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() =>
                              updateScene(scene.id, {
                                imageUrl: asset.url,
                                imageLabel: asset.labelBn,
                              })
                            }
                            className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                              selected
                                ? 'border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary-soft)]'
                                : 'border-transparent hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <img
                              src={asset.url}
                              alt={asset.labelBn}
                              className="w-full h-full object-cover"
                            />
                            {selected && (
                              <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[var(--brand-primary)] text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* AI Image Prompt Box */}
                  <div className="studio-card-muted p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                        AI ইমেজ প্রম্পট (বিনামূল্যের এক্সটার্নাল টুলের জন্য)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(scene.id, scene.imagePrompt)}
                        className="btn-ghost text-xs min-h-[30px] px-2 text-[var(--brand-primary)] font-semibold"
                      >
                        {copiedId === scene.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> কপি হয়েছে
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> কপি
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={scene.imagePrompt}
                      onChange={(e) =>
                        updateScene(scene.id, { imagePrompt: e.target.value })
                      }
                      className="studio-input text-xs min-h-[56px] leading-relaxed"
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 pt-2">
        <button type="button" onClick={onBack} className="btn-secondary">
          আগের ধাপ
        </button>
        <button id="visuals-next-btn" type="button" onClick={onNext} className="btn-primary">
          <span>ভয়েস ও অডিও</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
