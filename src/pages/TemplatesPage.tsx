import { useState } from 'react'
import { Clock, Layers } from 'lucide-react'
import type { VideoTemplate } from '../types/studio'
import { VIDEO_TEMPLATES } from '../data/templates'
import { toBengaliNumber } from '../lib/format'

interface TemplatesPageProps {
  onUseTemplate: (template: VideoTemplate) => void
}

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'সবগুলো' },
  { id: 'science', label: 'বিজ্ঞান' },
  { id: 'history', label: 'ভূগোল ও ঐতিহ্য' },
  { id: 'study', label: 'শিক্ষা ও দক্ষতা' },
  { id: 'tech', label: 'প্রযুক্তি' },
]

export function TemplatesPage({ onUseTemplate }: TemplatesPageProps) {
  const [category, setCategory] = useState('all')

  const filtered = VIDEO_TEMPLATES.filter((t) =>
    category === 'all' ? true : t.category === category
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          শিক্ষামূলক টেমপ্লেট
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          যেকোনো টেমপ্লেট বেছে নিয়ে মুহূর্তেই আপনার নিজের স্ক্রিপ্ট, ছবি ও ভয়েস দিয়ে কাস্টমাইজ করুন।
        </p>
      </div>

      {/* Category Chips */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`min-h-[40px] px-4 rounded-full text-sm font-semibold transition-colors cursor-pointer border ${
                active
                  ? 'bg-[var(--brand-primary)] text-white dark:text-[#0b1916] border-transparent'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
              }`}
            >
              {cat.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((tpl) => {
          const totalSec = tpl.scenes.reduce((s, item) => s + item.duration, 0)
          return (
            <article key={tpl.id} className="studio-card overflow-hidden flex flex-col">
              <div className="aspect-video relative bg-[var(--bg-surface-muted)] overflow-hidden">
                <img
                  src={tpl.thumbnailUrl}
                  alt={tpl.titleBn}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs font-semibold">
                    {tpl.categoryLabelBn}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs font-semibold">
                    {tpl.aspectRatio}
                  </span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">{tpl.titleBn}</h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {tpl.descriptionBn}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" />
                      {toBengaliNumber(tpl.scenes.length)}টি দৃশ্য
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      আনুমানিক {toBengaliNumber(totalSec)} সেকেন্ড
                    </span>
                    <span>ভাষা: {tpl.language === 'bn' ? 'বাংলা' : 'English'}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="btn-primary w-full"
                >
                  এই টেমপ্লেট দিয়ে শুরু করুন
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
