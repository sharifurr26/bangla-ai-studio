import { useRef, useState } from 'react'
import {
  Clapperboard,
  Clock,
  Copy,
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react'
import type { VideoProject } from '../types/studio'
import { formatDurationLabel, formatRelativeDate, toBengaliNumber } from '../lib/format'
import { getStorageUsageBytes } from '../lib/storage'
import { ConfirmModal } from '../components/ConfirmModal'

interface ProjectsPageProps {
  projects: VideoProject[]
  onCreateNew: () => void
  onOpenProject: (projectId: string) => void
  onRenameProject: (projectId: string, newTitle: string) => void
  onDuplicateProject: (projectId: string) => void
  onDeleteProject: (projectId: string) => void
  onImportProjects: (incoming: VideoProject[]) => void
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void
}

export function ProjectsPage({
  projects,
  onCreateNew,
  onOpenProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onImportProjects,
  onNotify,
}: ProjectsPageProps) {
  const [query, setQuery] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<VideoProject | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filtered = projects.filter((p) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      p.title.toLowerCase().includes(q) ||
      p.topic.toLowerCase().includes(q)
    )
  })

  const { usedBytes, approxLimitBytes } = getStorageUsageBytes()
  const usedKb = Math.round(usedBytes / 1024)
  const limitMb = (approxLimitBytes / (1024 * 1024)).toFixed(0)
  const usedPct = Math.min(100, Math.round((usedBytes / approxLimitBytes) * 100))

  const startRename = (project: VideoProject) => {
    setEditingId(project.id)
    setDraftTitle(project.title)
  }

  const commitRename = (projectId: string) => {
    const cleaned = draftTitle.trim()
    if (cleaned) {
      onRenameProject(projectId, cleaned)
    }
    setEditingId(null)
  }

  const handleExportBackup = () => {
    try {
      const blob = new Blob([JSON.stringify(projects, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `bangla-ai-studio-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      onNotify('success', 'সব প্রোজেক্টের JSON ব্যাকআপ ডাউনলোড হয়েছে।')
    } catch {
      onNotify('error', 'ব্যাকআপ তৈরি করতে সমস্যা হয়েছে।')
    }
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      if (!Array.isArray(parsed)) {
        throw new Error('অবৈধ ফাইল ফরম্যাট')
      }
      const valid = parsed.filter(
        (item): item is VideoProject =>
          Boolean(item && typeof item.id === 'string' && typeof item.title === 'string' && Array.isArray(item.scenes))
      )
      if (valid.length === 0) {
        onNotify('error', 'ফাইলটিতে কোনো বৈধ প্রোজেক্ট পাওয়া যায়নি।')
        return
      }
      onImportProjects(valid)
    } catch {
      onNotify('error', 'ব্যাকআপ ফাইলটি পড়া যায়নি। সঠিক JSON ফাইল নির্বাচন করুন।')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            আমার প্রোজেক্ট
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            সব প্রোজেক্ট আপনার ব্রাউজারের LocalStorage-এ সংরক্ষিত থাকে। পেজ রিফ্রেশ করলেও হারিয়ে যাবে না।
          </p>
        </div>
        <button
          id="projects-create-new-btn"
          type="button"
          onClick={onCreateNew}
          className="btn-primary shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>নতুন ভিডিও</span>
        </button>
      </div>

      {/* Search & Backup Bar */}
      <div className="studio-card p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="projects-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="প্রোজেক্ট বা বিষয় খুঁজুন..."
            className="studio-input pl-10"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            disabled={projects.length === 0}
            className="btn-secondary text-sm min-h-[42px]"
          >
            <Download className="w-4 h-4" />
            <span>ব্যাকআপ</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary text-sm min-h-[42px]"
          >
            <Upload className="w-4 h-4" />
            <span>ইমপোর্ট</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {/* Local Storage Meter */}
      <div className="studio-card-muted px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          ডিভাইস স্টোরেজ ব্যবহার: <strong>{toBengaliNumber(usedKb)} KB</strong> / আনুমানিক{' '}
          {toBengaliNumber(limitMb)} MB ({toBengaliNumber(usedPct)}%)
        </span>
        <div className="w-full sm:w-48 h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${usedPct}%`,
              backgroundColor: usedPct > 80 ? '#b91c1c' : 'var(--brand-primary)',
            }}
          />
        </div>
      </div>

      {/* Project Grid */}
      {filtered.length === 0 ? (
        <div className="studio-card p-10 text-center space-y-3">
          <Clapperboard className="w-10 h-10 mx-auto text-[var(--text-muted)]" />
          <p className="text-base font-medium text-[var(--text-primary)]">
            {query.trim() ? 'খুঁজে পাওয়া যায়নি' : 'এখনো কোনো প্রোজেক্ট নেই'}
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            {query.trim()
              ? 'অন্য কোনো শব্দ দিয়ে খুঁজে দেখুন।'
              : 'নতুন ভিডিও তৈরি করে আপনার প্রথম বাংলা শিক্ষামূলক প্রোজেক্ট শুরু করুন।'}
          </p>
          {!query.trim() && (
            <button type="button" onClick={onCreateNew} className="btn-primary mt-2">
              ভিডিও তৈরি করুন
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project) => {
            const totalSec = project.scenes.reduce((sum, s) => sum + s.duration, 0)
            const cover = project.scenes.find((s) => s.imageUrl)?.imageUrl
            const isEditing = editingId === project.id

            return (
              <div key={project.id} className="studio-card overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="aspect-video w-full bg-[var(--bg-surface-muted)] relative overflow-hidden cursor-pointer group"
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#14332d] text-white/80">
                      <Clapperboard className="w-9 h-9" />
                    </div>
                  )}
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 text-white text-[11px] font-medium">
                    {project.language === 'bn' ? 'বাংলা' : 'English'}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/70 text-white text-[11px] font-medium">
                    {project.aspectRatio}
                  </span>
                </button>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(project.id)
                            if (e.key === 'Escape') setEditingId(null)
                          }}
                          autoFocus
                          className="studio-input text-sm py-1.5 min-h-[38px]"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(project.id)}
                          className="btn-primary text-xs px-3 min-h-[38px]"
                        >
                          সেভ
                        </button>
                      </div>
                    ) : (
                      <h2 className="font-bold text-base text-[var(--text-primary)] line-clamp-1">
                        {project.title}
                      </h2>
                    )}
                    <p className="text-xs text-[var(--text-muted)] line-clamp-1">
                      {project.topic || 'বিষয় এখনো নির্ধারিত নয়'}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {totalSec > 0
                          ? formatDurationLabel(totalSec, 'bn')
                          : `${toBengaliNumber(project.durationMinutes)} মিনিট`}
                      </span>
                      <span>·</span>
                      <span>{toBengaliNumber(project.scenes.length)}টি দৃশ্য</span>
                      <span>·</span>
                      <span>{formatRelativeDate(project.updatedAt, 'bn')}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => onOpenProject(project.id)}
                      className="btn-primary text-xs flex-1 min-h-[40px] px-3"
                    >
                      এডিট করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => startRename(project)}
                      title="নাম পরিবর্তন করুন"
                      aria-label="নাম পরিবর্তন করুন"
                      className="btn-secondary min-h-[40px] w-10 p-0"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateProject(project.id)}
                      title="কপি তৈরি করুন"
                      aria-label="কপি তৈরি করুন"
                      className="btn-secondary min-h-[40px] w-10 p-0"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      title="মুছে ফেলুন"
                      aria-label="মুছে ফেলুন"
                      className="btn-secondary min-h-[40px] w-10 p-0 hover:!border-red-500 hover:!text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="প্রোজেক্ট মুছে ফেলবেন?"
        description={`"${deleteTarget?.title ?? ''}" প্রোজেক্টটি আপনার ডিভাইস থেকে স্থায়ীভাবে মুছে যাবে।`}
        confirmLabel="হ্যাঁ, মুছে ফেলুন"
        cancelLabel="না, থাকুক"
        danger
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteProject(deleteTarget.id)
            setDeleteTarget(null)
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
