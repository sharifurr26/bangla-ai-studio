import { AlertCircle, Clock, FileText, Info, Sparkles, SplitSquareVertical } from 'lucide-react'
import type {
  AspectRatio,
  Language,
  VideoDuration,
  VideoProject,
} from '../../types/studio'
import {
  countWords,
  estimateNarrationSeconds,
  formatDurationLabel,
  toBengaliNumber,
} from '../../lib/format'
import {
  generateLocalEducationalScript,
  parseScriptIntoScenes,
} from '../../lib/scriptGenerator'

interface StepSetupScriptProps {
  project: VideoProject
  onChange: (updater: (prev: VideoProject) => VideoProject) => void
  onNext: () => void
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void
}

const DURATION_OPTIONS: VideoDuration[] = [1, 3, 5]

export function StepSetupScript({
  project,
  onChange,
  onNext,
  onNotify,
}: StepSetupScriptProps) {
  const words = countWords(project.scriptText)
  const estimatedSec = estimateNarrationSeconds(project.scriptText, project.language)

  const handleGenerateScript = () => {
    if (!project.topic.trim()) {
      onNotify('error', 'প্রথমে ভিডিওর বিষয় (বাংলা বা ইংরেজিতে) লিখুন।')
      return
    }

    const result = generateLocalEducationalScript({
      topic: project.topic,
      language: project.language,
      durationMinutes: project.durationMinutes,
    })

    onChange((prev) => ({
      ...prev,
      title:
        prev.title === 'নতুন শিক্ষামূলক ভিডিও' || !prev.title.trim()
          ? prev.topic.trim().slice(0, 50)
          : prev.title,
      scriptText: result.scriptText,
      scriptSource: 'local-template',
      scenes: result.scenes,
    }))

    onNotify(
      'success',
      `লোকাল টেমপ্লেট দিয়ে ${toBengaliNumber(result.scenes.length)}টি দৃশ্যে শিক্ষামূলক স্ক্রিপ্ট তৈরি হয়েছে।`
    )
  }

  const handleDivideIntoScenes = () => {
    if (!project.scriptText.trim()) {
      onNotify('error', 'দৃশ্যে ভাগ করার আগে স্ক্রিপ্ট তৈরি করুন বা লিখুন।')
      return
    }
    const scenes = parseScriptIntoScenes(
      project.scriptText,
      project.topic || project.title,
      project.language,
      project.scenes
    )
    onChange((prev) => ({
      ...prev,
      scenes,
    }))
    onNotify('success', `স্ক্রিপ্টটি ${toBengaliNumber(scenes.length)}টি দৃশ্যে ভাগ করা হয়েছে।`)
    onNext()
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Honest transparent notice */}
      <div
        className="rounded-xl p-4 flex items-start gap-3 border border-[var(--border-subtle)]"
        style={{ backgroundColor: 'var(--status-info-bg)', color: 'var(--status-info)' }}
      >
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm leading-relaxed">
          <strong>স্বচ্ছ তথ্য:</strong> কোনো এক্সটার্নাল AI API সংযুক্ত না থাকায় স্ক্রিপ্ট জেনারেটরটি বর্তমানে <strong>ফ্রি লোকাল টেমপ্লেট ইঞ্জিন</strong> ব্যবহার করে ভূমিকা, মূল ব্যাখ্যা ও উপসংহার সাজিয়ে দেয়। আপনি যেকোনো অংশ নিজের মতো করে এডিট করতে পারবেন।
        </p>
      </div>

      {/* Topic & Settings Card */}
      <section className="studio-card p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="creator-title-input"
            className="block text-sm font-bold text-[var(--text-primary)]"
          >
            প্রোজেক্টের নাম
          </label>
          <input
            id="creator-title-input"
            type="text"
            value={project.title}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="যেমন: বাংলাদেশের নদী ও প্রকৃতি"
            className="studio-input"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="creator-topic-input"
            className="block text-sm font-bold text-[var(--text-primary)]"
          >
            ভিডিওর বিষয় (বাংলা বা ইংরেজি)
          </label>
          <input
            id="creator-topic-input"
            type="text"
            value={project.topic}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, topic: e.target.value }))
            }
            placeholder="যেমন: সৌরজগৎ কীভাবে কাজ করে / How photosynthesis works"
            className="studio-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Duration selector */}
          <div className="space-y-2">
            <span className="block text-sm font-bold text-[var(--text-primary)]">
              ভিডিওর দৈর্ঘ্য
            </span>
            <div className="grid grid-cols-3 gap-2">
              {DURATION_OPTIONS.map((dur) => {
                const active = project.durationMinutes === dur
                return (
                  <button
                    key={dur}
                    id={`duration-btn-${dur}`}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, durationMinutes: dur }))
                    }
                    className={`min-h-[44px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--brand-primary)] text-white dark:text-[#0b1916] border-transparent'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    {toBengaliNumber(dur)} মিনিট
                  </button>
                )
              })}
            </div>
          </div>

          {/* Language selector */}
          <div className="space-y-2">
            <span className="block text-sm font-bold text-[var(--text-primary)]">
              স্ক্রিপ্টের ভাষা
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'bn', label: 'বাংলা' },
                  { id: 'en', label: 'English' },
                ] as Array<{ id: Language; label: string }>
              ).map((opt) => {
                const active = project.language === opt.id
                return (
                  <button
                    key={opt.id}
                    id={`lang-btn-${opt.id}`}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, language: opt.id }))
                    }
                    className={`min-h-[44px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--brand-primary)] text-white dark:text-[#0b1916] border-transparent'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Aspect Ratio selector */}
          <div className="space-y-2">
            <span className="block text-sm font-bold text-[var(--text-primary)]">
              ভিডিও ফরম্যাট
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: '16:9', label: '16:9 লম্বা' },
                  { id: '9:16', label: '9:16 রিলস' },
                ] as Array<{ id: AspectRatio; label: string }>
              ).map((opt) => {
                const active = project.aspectRatio === opt.id
                return (
                  <button
                    key={opt.id}
                    id={`ratio-btn-${opt.id.replace(':', '-')}`}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, aspectRatio: opt.id }))
                    }
                    className={`min-h-[44px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--brand-primary)] text-white dark:text-[#0b1916] border-transparent'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            id="generate-script-btn"
            type="button"
            onClick={handleGenerateScript}
            className="btn-primary flex-1 text-base"
          >
            <Sparkles className="w-5 h-5" />
            <span>টেমপ্লেট দিয়ে স্ক্রিপ্ট তৈরি করুন</span>
          </button>
        </div>
      </section>

      {/* Editable Script Editor */}
      <section className="studio-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--brand-primary)]" />
            <h2 className="font-bold text-lg text-[var(--text-primary)]">
              স্ক্রিপ্ট এডিটর
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span>শব্দ: <strong>{toBengaliNumber(words)}</strong></span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              আনুমানিক সময়: <strong>{words > 0 ? formatDurationLabel(estimatedSec, 'bn') : '০ সে.'}</strong>
            </span>
          </div>
        </div>

        <textarea
          id="script-editor-textarea"
          rows={10}
          value={project.scriptText}
          onChange={(e) =>
            onChange((prev) => ({
              ...prev,
              scriptText: e.target.value,
              scriptSource: 'user-custom',
            }))
          }
          placeholder={`[ভূমিকা]\nআজ আমরা জানব...\n\n[মূল ব্যাখ্যা]\nবিষয়টির মূল ধারণা হলো...\n\n[উপসংহার]\nসবশেষে বলা যায়...`}
          className="studio-input min-h-[240px] resize-y leading-relaxed"
        />

        <div className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            প্রতিটি অনুচ্ছেদের মাঝে একটি খালি লাইন রাখুন এবং চাইলে <code>[ভূমিকা]</code>, <code>[মূল ব্যাখ্যা]</code> বা <code>[উপসংহার]</code> শিরোনাম দিন—এতে দৃশ্যগুলো স্বয়ংক্রিয়ভাবে সুন্দরভাবে ভাগ হয়ে যাবে।
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
          <button
            id="divide-scenes-btn"
            type="button"
            onClick={handleDivideIntoScenes}
            className="btn-accent"
          >
            <SplitSquareVertical className="w-4 h-4" />
            <span>স্ক্রিপ্টকে দৃশ্যে ভাগ করে পরবর্তী ধাপে যান</span>
          </button>
        </div>
      </section>
    </div>
  )
}
