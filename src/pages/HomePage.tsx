import {
  ArrowRight,
  Clapperboard,
  Clock,
  FolderKanban,
  HelpCircle,
  LayoutTemplate,
  Mic,
  Smartphone,
  Video,
} from 'lucide-react'
import type { AppRoute, VideoProject, VideoTemplate } from '../types/studio'
import { formatDurationLabel, formatRelativeDate, toBengaliNumber } from '../lib/format'
import { VIDEO_TEMPLATES } from '../data/templates'

interface HomePageProps {
  projects: VideoProject[]
  onCreateNew: () => void
  onOpenProject: (projectId: string) => void
  onUseTemplate: (template: VideoTemplate) => void
  onNavigate: (route: AppRoute) => void
}

export function HomePage({
  projects,
  onCreateNew,
  onOpenProject,
  onUseTemplate,
  onNavigate,
}: HomePageProps) {
  const recentProjects = projects.slice(0, 3)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero section */}
      <section className="studio-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-5">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[var(--text-primary)] leading-[1.18]">
                সহজ বাংলায় শিক্ষামূলক ভিডিও তৈরি করুন, সরাসরি আপনার ফোনে
              </h1>
              <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                বাংলা AI Studio হলো সম্পূর্ণ বিনামূল্যের ওপেন-সোর্স ভিডিও স্টুডিও। কোনো পেইড API বা ক্রেডিট কার্ড ছাড়াই স্ক্রিপ্ট লিখুন, দৃশ্য সাজান, ছবি ও ভয়েস যুক্ত করে ভিডিও এক্সপোর্ট করুন।
              </p>
            </div>

            {/* Primary requested CTA buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                id="home-create-video-btn"
                type="button"
                onClick={onCreateNew}
                className="btn-primary text-base justify-between px-5"
              >
                <span className="inline-flex items-center gap-2">
                  <Clapperboard className="w-5 h-5" />
                  <span>ভিডিও তৈরি করুন</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                id="home-my-projects-btn"
                type="button"
                onClick={() => onNavigate('projects')}
                className="btn-secondary text-base justify-between px-5"
              >
                <span className="inline-flex items-center gap-2">
                  <FolderKanban className="w-5 h-5" />
                  <span>আমার প্রোজেক্ট ({toBengaliNumber(projects.length)})</span>
                </span>
                <ArrowRight className="w-4 h-4 opacity-60" />
              </button>
              <button
                id="home-templates-btn"
                type="button"
                onClick={() => onNavigate('templates')}
                className="btn-secondary text-base justify-start px-5"
              >
                <LayoutTemplate className="w-5 h-5 text-[var(--brand-primary)]" />
                <span>টেমপ্লেট লাইব্রেরি</span>
              </button>
              <button
                id="home-help-btn"
                type="button"
                onClick={() => onNavigate('help')}
                className="btn-secondary text-base justify-start px-5"
              >
                <HelpCircle className="w-5 h-5 text-[var(--brand-accent)]" />
                <span>সহায়তা ও গাইড</span>
              </button>
            </div>
          </div>

          {/* Editorial visual preview side */}
          <div className="lg:col-span-5 relative min-h-[220px] sm:min-h-[260px] lg:min-h-full bg-[#102521]">
            <img
              src="./samples/bangladesh-river.jpg"
              alt="বাংলাদেশের নদী ও প্রকৃতির শিক্ষামূলক দৃশ্য"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d1c19]/90 via-[#0d1c19]/25 to-transparent flex flex-col justify-end p-5 sm:p-6">
              <div className="rounded-xl bg-[#0d1c19]/80 backdrop-blur-sm border border-white/15 p-3.5 text-white space-y-1.5">
                <div className="flex items-center justify-between text-xs text-emerald-200 font-medium">
                  <span>ভূমিকা · ১৬:৯ ফরম্যাট</span>
                  <span>০:১২ / ১:০০</span>
                </div>
                <p className="text-sm font-medium leading-snug text-white/95">
                  “বাংলাদেশকে বলা হয় নদীমাতৃক দেশ। শত শত নদী জালের মতো ছড়িয়ে আছে আমাদের সবুজ ভূমির বুকে।”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Honest capability summary row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="studio-card p-5 space-y-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--brand-primary-soft)] text-[var(--brand-primary-ink)]">
            <Smartphone className="w-5 h-5" />
          </div>
          <h2 className="font-bold text-base text-[var(--text-primary)]">অ্যান্ড্রয়েড ফোনের জন্য তৈরি</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            দ্রুত লোডিং, বড় টাচ বাটন, ডার্ক/লাইট থিম এবং ১৬:৯ ও ৯:১৬ দুই ফরম্যাটেই সহজ ব্যবহারযোগ্য ইন্টারফেস।
          </p>
        </div>

        <div className="studio-card p-5 space-y-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--brand-accent-soft)] text-[var(--brand-accent)]">
            <Mic className="w-5 h-5" />
          </div>
          <h2 className="font-bold text-base text-[var(--text-primary)]">স্বচ্ছ ভয়েস ও স্ক্রিপ্ট ইঞ্জিন</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            কোনো AI API না থাকলে লোকাল টেমপ্লেট দিয়েই স্ক্রিপ্ট তৈরি হয়। ভয়েস প্রিভিউয়ে Web Speech API এবং ভিডিওতে নিজের রেকর্ড করা বা আপলোড করা অডিও ব্যবহার করা যায়।
          </p>
        </div>

        <div className="studio-card p-5 space-y-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--brand-primary-soft)] text-[var(--brand-primary-ink)]">
            <Video className="w-5 h-5" />
          </div>
          <h2 className="font-bold text-base text-[var(--text-primary)]">সরাসরি ব্রাউজারে ভিডিও এক্সপোর্ট</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Canvas ও MediaRecorder ব্যবহার করে ছবি, সাবটাইটেল, ট্রানজিশন ও অডিও একত্র করে সমর্থিত MP4 বা WebM ভিডিও সরাসরি ডাউনলোড করুন।
          </p>
        </div>
      </section>

      {/* Recent Projects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">সাম্প্রতিক প্রোজেক্ট</h2>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="btn-ghost text-sm text-[var(--brand-primary)] font-semibold"
          >
            সবগুলো দেখুন <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {recentProjects.length === 0 ? (
          <div className="studio-card-muted p-6 text-center space-y-3">
            <p className="text-[var(--text-secondary)]">এখনো কোনো প্রোজেক্ট তৈরি করা হয়নি।</p>
            <button type="button" onClick={onCreateNew} className="btn-primary text-sm">
              প্রথম ভিডিও তৈরি করুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentProjects.map((project) => {
              const totalSec = project.scenes.reduce((sum, s) => sum + s.duration, 0)
              const cover = project.scenes.find((s) => s.imageUrl)?.imageUrl
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="studio-card overflow-hidden text-left group hover:border-[var(--brand-primary)] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-video w-full bg-[var(--bg-surface-muted)] relative overflow-hidden">
                    {cover ? (
                      <img
                        src={cover}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#14332d] text-white/80">
                        <Clapperboard className="w-8 h-8" />
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-xs font-medium">
                      {project.aspectRatio}
                    </span>
                  </div>
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <h3 className="font-bold text-base text-[var(--text-primary)] line-clamp-1">
                        {project.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] line-clamp-1">
                        {project.topic || 'বিষয় নির্বাচন করা হয়নি'}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {totalSec > 0 ? formatDurationLabel(totalSec, 'bn') : `${toBengaliNumber(project.durationMinutes)} মিনিট`}
                      </span>
                      <span>{formatRelativeDate(project.updatedAt, 'bn')}</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Featured Templates */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">দ্রুত শুরুর টেমপ্লেট</h2>
          <button
            type="button"
            onClick={() => onNavigate('templates')}
            className="btn-ghost text-sm text-[var(--brand-primary)] font-semibold"
          >
            আরও দেখুন <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VIDEO_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className="studio-card overflow-hidden flex flex-col">
              <div className="aspect-video bg-[var(--bg-surface-muted)] relative overflow-hidden">
                <img
                  src={tpl.thumbnailUrl}
                  alt={tpl.titleBn}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[11px] font-medium">
                  {tpl.categoryLabelBn}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-[var(--text-primary)] leading-snug">
                    {tpl.titleBn}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                    {tpl.descriptionBn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="btn-secondary w-full text-sm min-h-[40px]"
                >
                  ব্যবহার করুন
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
