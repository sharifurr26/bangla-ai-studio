import {
  Download,
  FileText,
  Image as ImageIcon,
  Layers,
  Mic,
  Save,
} from 'lucide-react'
import type { AudioTrackMeta, CreatorStep, VideoProject } from '../types/studio'
import { StepSetupScript } from '../components/creator/StepSetupScript'
import { StepScenes } from '../components/creator/StepScenes'
import { StepVisuals } from '../components/creator/StepVisuals'
import { StepVoice } from '../components/creator/StepVoice'
import { StepExport } from '../components/creator/StepExport'
import { formatDurationLabel, toBengaliNumber } from '../lib/format'

interface CreatorPageProps {
  project: VideoProject
  activeStep: CreatorStep
  audioBlob: Blob | null
  audioUrl: string | null
  onStepChange: (step: CreatorStep) => void
  onChange: (updater: (prev: VideoProject) => VideoProject) => void
  onAttachAudio: (blob: Blob | null, meta: AudioTrackMeta | undefined) => void
  onManualSave: () => void
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void
}

const STEPS: Array<{ id: CreatorStep; label: string; icon: typeof FileText }> = [
  { id: 'script', label: 'স্ক্রিপ্ট', icon: FileText },
  { id: 'scenes', label: 'দৃশ্য', icon: Layers },
  { id: 'visuals', label: 'ছবি', icon: ImageIcon },
  { id: 'voice', label: 'ভয়েস', icon: Mic },
  { id: 'export', label: 'এক্সপোর্ট', icon: Download },
]

export function CreatorPage({
  project,
  activeStep,
  audioBlob,
  audioUrl,
  onStepChange,
  onChange,
  onAttachAudio,
  onManualSave,
  onNotify,
}: CreatorPageProps) {
  const totalSec = project.scenes.reduce((sum, s) => sum + Math.max(1, s.duration), 0)

  return (
    <div className="space-y-5">
      {/* Project Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] truncate">
            {project.title || 'নতুন ভিডিও প্রোজেক্ট'}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 flex flex-wrap items-center gap-2">
            <span>{project.language === 'bn' ? 'বাংলা' : 'English'}</span>
            <span>·</span>
            <span>{project.aspectRatio}</span>
            <span>·</span>
            <span>{toBengaliNumber(project.scenes.length)}টি দৃশ্য</span>
            {totalSec > 0 && (
              <>
                <span>·</span>
                <span>{formatDurationLabel(totalSec, 'bn')}</span>
              </>
            )}
          </p>
        </div>

        <button
          id="manual-save-btn"
          type="button"
          onClick={onManualSave}
          className="btn-secondary text-sm min-h-[40px] shrink-0 self-start sm:self-auto"
        >
          <Save className="w-4 h-4 text-[var(--brand-primary)]" />
          <span>প্রোজেক্ট সেভ করুন</span>
        </button>
      </div>

      {/* 5-step mobile-friendly tab strip */}
      <div
        className="studio-card p-1.5 overflow-x-auto"
        role="tablist"
        aria-label="ভিডিও তৈরির ধাপসমূহ"
      >
        <div className="grid grid-cols-5 min-w-[340px] gap-1">
          {STEPS.map((step, idx) => {
            const Icon = step.icon
            const active = activeStep === step.id
            return (
              <button
                key={step.id}
                id={`step-tab-${step.id}`}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onStepChange(step.id)}
                className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 py-2.5 min-h-[48px] rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--brand-primary)] text-white dark:text-[#0b1916]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  <span className="hidden sm:inline">{toBengaliNumber(idx + 1)}. </span>
                  {step.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Active Step Body */}
      {activeStep === 'script' && (
        <StepSetupScript
          project={project}
          onChange={onChange}
          onNext={() => onStepChange('scenes')}
          onNotify={onNotify}
        />
      )}
      {activeStep === 'scenes' && (
        <StepScenes
          project={project}
          onChange={onChange}
          onBack={() => onStepChange('script')}
          onNext={() => onStepChange('visuals')}
        />
      )}
      {activeStep === 'visuals' && (
        <StepVisuals
          project={project}
          onChange={onChange}
          onBack={() => onStepChange('scenes')}
          onNext={() => onStepChange('voice')}
          onNotify={onNotify}
        />
      )}
      {activeStep === 'voice' && (
        <StepVoice
          project={project}
          audioBlob={audioBlob}
          audioUrl={audioUrl}
          onChange={onChange}
          onAttachAudio={onAttachAudio}
          onBack={() => onStepChange('visuals')}
          onNext={() => onStepChange('export')}
          onNotify={onNotify}
        />
      )}
      {activeStep === 'export' && (
        <StepExport
          project={project}
          audioBlob={audioBlob}
          onChange={onChange}
          onBack={() => onStepChange('voice')}
          onNotify={onNotify}
        />
      )}
    </div>
  )
}
