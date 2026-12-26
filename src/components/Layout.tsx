import type { ReactNode } from 'react'
import {
  Clapperboard,
  FolderKanban,
  HelpCircle,
  Home,
  LayoutTemplate,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react'
import type { AppRoute, ThemeMode } from '../types/studio'

interface LayoutProps {
  route: AppRoute
  onNavigate: (route: AppRoute) => void
  theme: ThemeMode
  onToggleTheme: () => void
  projectCount: number
  children: ReactNode
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'হোম', icon: Home },
  { id: 'create', label: 'তৈরি করুন', icon: Clapperboard },
  { id: 'projects', label: 'প্রোজেক্ট', icon: FolderKanban },
  { id: 'templates', label: 'টেমপ্লেট', icon: LayoutTemplate },
  { id: 'help', label: 'সহায়তা', icon: HelpCircle },
]

export function Layout({
  route,
  onNavigate,
  theme,
  onToggleTheme,
  projectCount,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top sticky header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            id="brand-home-btn"
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer group min-h-[44px]"
          >
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
              style={{
                backgroundColor: 'var(--brand-primary)',
                color: theme === 'dark' ? '#0b1916' : '#ffffff',
              }}
            >
              <Clapperboard className="w-5 h-5" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-bold text-base sm:text-lg tracking-tight text-[var(--text-primary)]">
                বাংলা AI Studio
              </span>
              <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">
                বিনামূল্যে শিক্ষামূলক ভিডিও স্টুডিও
              </span>
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="প্রধান মেনু">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = route === item.id
              return (
                <button
                  key={item.id}
                  id={`desktop-nav-${item.id}`}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary-ink)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.id === 'projects' && projectCount > 0 && (
                    <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                      {projectCount}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1.5">
            <button
              id="header-admin-btn"
              type="button"
              onClick={() => onNavigate('admin')}
              title="অ্যাডমিন ও পরিকল্পনা"
              aria-label="অ্যাডমিন ও পরিকল্পনা"
              className={`w-10 h-10 rounded-xl inline-flex items-center justify-center border transition-colors cursor-pointer ${
                route === 'admin'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary-ink)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'লাইট থিম চালু করুন' : 'ডার্ক থিম চালু করুন'}
              aria-label={theme === 'dark' ? 'লাইট থিম চালু করুন' : 'ডার্ক থিম চালু করুন'}
              className="w-10 h-10 rounded-xl inline-flex items-center justify-center border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full mx-auto max-w-6xl px-4 pt-5 sm:pt-7 pb-safe-nav">
        {children}
      </main>

      {/* Desktop footer */}
      <footer className="hidden md:block border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--text-muted)]">
          <p>
            বাংলা AI Studio — সম্পূর্ণ বিনামূল্যে ও ওপেন-সোর্স। আপনার সব প্রোজেক্ট আপনার ব্রাউজারেই সুরক্ষিত থাকে।
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('help')}
              className="hover:text-[var(--text-primary)] cursor-pointer"
            >
              সহায়তা ও গাইড
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="hover:text-[var(--text-primary)] cursor-pointer"
            >
              অ্যাডমিন ও প্ল্যান
            </button>
          </div>
        </div>
      </footer>

      {/* Android / Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md bottom-nav-safe"
        aria-label="মোবাইল নেভিগেশন"
      >
        <div className="grid grid-cols-5 px-1 pt-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = route === item.id
            return (
              <button
                key={item.id}
                id={`mobile-nav-${item.id}`}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 min-h-[54px] rounded-xl transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--brand-primary)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className={`px-3 py-1 rounded-full transition-colors ${
                    active ? 'bg-[var(--brand-primary-soft)]' : ''
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.4 : 2} />
                </span>
                <span className="text-[11px] leading-none">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
