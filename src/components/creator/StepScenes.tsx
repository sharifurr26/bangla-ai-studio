import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react'
import type { Scene, SceneSection, VideoProject } from '../../types/studio'
import {
  estimateNarrationSeconds,
  formatDurationLabel,
  makeId,
  sectionLabel,
  toBengaliNumber,
} from '../../lib/format'
import { SAMPLE_VISUALS } from '../../data/templates'

interface StepScenesProps {
  project: VideoProject
  onChange: (updater: (prev: VideoProject) => VideoProject) => void
  onNext: () => void
  onBack: () => void
}

export function StepScenes({ project, onChange, onNext, onBack }: StepScenesProps) {
  const totalSec = project.scenes.reduce((sum, s) => sum + Math.max(1, s.duration), 0)

  const syncScriptText = (scenes: Scene[]) =>
    scenes.map((s) => `[${s.title}]\n${s.text}`).join('\n\n')

  const updateScene = (sceneId: string, patch: Partial<Scene>, autoDuration = false) => {
    onChange((prev) => {
      const nextScenes = prev.scenes.map((scene) => {
        if (scene.id !== sceneId) return scene
        const updated = { ...scene, ...patch }
        if (autoDuration && patch.text !== undefined) {
          updated.duration = estimateNarrationSeconds(patch.text, prev.language)
        }
        return updated
      })
      return {
        ...prev,
        scenes: nextScenes,
        scriptText: syncScriptText(nextScenes),
      }
    })
  }

  const moveScene = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= project.scenes.length) return
    onChange((prev) => {
      const copy = [...prev.scenes]
      const temp = copy[index]
      copy[index] = copy[target]
      copy[target] = temp
      return {
        ...prev,
        scenes: copy,
        scriptText: syncScriptText(copy),
      }
    })
  }

  const deleteScene = (sceneId: string) => {
    onChange((prev) => {
      const nextScenes = prev.scenes.filter((s) => s.id !== sceneId)
      return {
        ...prev,
        scenes: nextScenes,
        scriptText: syncScriptText(nextScenes),
      }
    })
  }

  const addScene = () => {
    const newScene: Scene = {
      id: makeId('scene'),
      section: 'body',
      title: project.language === 'bn' ? `নতুন দৃশ্য ${project.scenes.length + 1}` : `Scene ${project.scenes.length + 1}`,
      text:
        project.language === 'bn'
          ? 'এখানে এই দৃশ্যের শিক্ষামূলক বিবরণ লিখুন...'
          : 'Write your educational narration for this scene...',
      duration: 10,
      imageUrl: SAMPLE_VISUALS[2].url,
      imageLabel: SAMPLE_VISUALS[2].labelBn,
      imagePrompt: `Clean educational illustration for "${project.topic || 'lesson topic'}", warm teal and terracotta editorial style, no text`,
      backdropColor: '#1a3834',
    }
    onChange((prev) => {
      const nextScenes = [...prev.scenes, newScene]
      return {
        ...prev,
        scenes: nextScenes,
        scriptText: syncScriptText(nextScenes),
      }
    })
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Summary */}
      <div className="studio-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-lg text-[var(--text-primary)]">
            দৃশ্য তালিকা ও টেক্সট এডিটর
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] flex flex-wrap items-center gap-2 mt-0.5">
            <span>মোট দৃশ্য: <strong>{toBengaliNumber(project.scenes.length)}টি</strong></span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
              মোট সময়: <strong>{formatDurationLabel(totalSec, 'bn')}</strong>
            </span>
          </p>
        </div>
        <button id="add-scene-btn" type="button" onClick={addScene} className="btn-secondary text-sm">
          <Plus className="w-4 h-4" />
          <span>নতুন দৃশ্য যোগ করুন</span>
        </button>
      </div>

      {project.scenes.length === 0 ? (
        <div className="studio-card p-8 text-center space-y-3">
          <p className="text-[var(--text-secondary)]">
            এখনো কোনো দৃশ্য তৈরি হয়নি। আগের ধাপে গিয়ে স্ক্রিপ্ট তৈরি করুন অথবা নিচের বাটনে চাপ দিয়ে দৃশ্য যোগ করুন।
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={onBack} className="btn-secondary text-sm">
              স্ক্রিপ্ট ধাপে ফিরুন
            </button>
            <button type="button" onClick={addScene} className="btn-primary text-sm">
              দৃশ্য যোগ করুন
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {project.scenes.map((scene, index) => (
            <article key={scene.id} className="studio-card p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[var(--brand-primary)] text-white dark:text-[#0b1916] font-bold text-sm">
                    {toBengaliNumber(index + 1)}
                  </span>
                  <select
                    aria-label="দৃশ্যের ধরন"
                    value={scene.section}
                    onChange={(e) =>
                      updateScene(scene.id, { section: e.target.value as SceneSection })
                    }
                    className="studio-input min-h-[38px] py-1 px-2.5 text-xs font-semibold w-auto"
                  >
                    <option value="intro">{sectionLabel('intro', 'bn')}</option>
                    <option value="body">{sectionLabel('body', 'bn')}</option>
                    <option value="conclusion">{sectionLabel('conclusion', 'bn')}</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveScene(index, -1)}
                    title="উপরে নিন"
                    aria-label="উপরে নিন"
                    className="btn-ghost p-2 min-h-[36px] disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === project.scenes.length - 1}
                    onClick={() => moveScene(index, 1)}
                    title="নিচে নিন"
                    aria-label="নিচে নিন"
                    className="btn-ghost p-2 min-h-[36px] disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteScene(scene.id)}
                    title="দৃশ্য মুছে ফেলুন"
                    aria-label="দৃশ্য মুছে ফেলুন"
                    className="btn-ghost p-2 min-h-[36px] text-red-600 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8 space-y-1">
                  <label className="text-xs font-semibold text-[var(--text-muted)]">
                    দৃশ্যের শিরোনাম
                  </label>
                  <input
                    type="text"
                    value={scene.title}
                    onChange={(e) => updateScene(scene.id, { title: e.target.value })}
                    className="studio-input min-h-[40px] py-1.5 text-sm font-semibold"
                  />
                </div>
                <div className="sm:col-span-4 space-y-1">
                  <label className="text-xs font-semibold text-[var(--text-muted)]">
                    সময়কাল (সেকেন্ড)
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={120}
                    value={scene.duration}
                    onChange={(e) =>
                      updateScene(scene.id, {
                        duration: Math.min(120, Math.max(3, Number(e.target.value) || 5)),
                      })
                    }
                    className="studio-input min-h-[40px] py-1.5 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--text-muted)]">
                  নরেশন ও সাবটাইটেল লেখা
                </label>
                <textarea
                  rows={3}
                  value={scene.text}
                  onChange={(e) => updateScene(scene.id, { text: e.target.value }, true)}
                  className="studio-input text-sm leading-relaxed resize-y"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Footer Nav */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button type="button" onClick={onBack} className="btn-secondary">
          আগের ধাপ
        </button>
        <button
          id="scenes-next-btn"
          type="button"
          onClick={onNext}
          disabled={project.scenes.length === 0}
          className="btn-primary"
        >
          <span>ছবি ও ভিজ্যুয়াল</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
