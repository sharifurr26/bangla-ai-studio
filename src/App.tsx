import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  AppRoute,
  AudioTrackMeta,
  CreatorStep,
  ThemeMode,
  VideoProject,
  VideoTemplate,
} from './types/studio'
import { applyTheme, getInitialTheme } from './lib/theme'
import {
  createBlankProject,
  createProjectFromTemplate,
  duplicateProject,
  getActiveProjectId,
  loadProjects,
  saveProjects,
  setActiveProjectId,
} from './lib/storage'
import { makeId } from './lib/format'
import { Layout } from './components/Layout'
import { Toast, type ToastMessage } from './components/Toast'
import { HomePage } from './pages/HomePage'
import { CreatorPage } from './pages/CreatorPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { TemplatesPage } from './pages/TemplatesPage'
import { HelpPage } from './pages/HelpPage'
import { AdminPage } from './pages/AdminPage'

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme())
  const [route, setRoute] = useState<AppRoute>('home')
  const [creatorStep, setCreatorStep] = useState<CreatorStep>('script')

  const [projects, setProjects] = useState<VideoProject[]>(() => loadProjects())
  const [activeProjectId, setActiveId] = useState<string | null>(() => {
    const saved = getActiveProjectId()
    const initialList = loadProjects()
    if (saved && initialList.some((p) => p.id === saved)) return saved
    return initialList[0]?.id ?? null
  })

  // Session-only real narration audio tracks keyed by projectId
  const [audioBlobs, setAudioBlobs] = useState<Record<string, Blob>>({})
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({})
  const audioUrlsRef = useRef<Record<string, string>>({})

  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    audioUrlsRef.current = audioUrls
  }, [audioUrls])

  useEffect(() => {
    return () => {
      Object.values(audioUrlsRef.current).forEach((url) => URL.revokeObjectURL(url))
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const notify = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    setToast({ id: makeId('toast'), type, message })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
    }, 4200)
  }, [])

  // Persist projects to LocalStorage safely on change
  const isFirstRender = useRef(true)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const result = saveProjects(projects)
    if (!result.ok && result.error === 'quota') {
      const id = window.setTimeout(() => {
        notify(
          'error',
          'ব্রাউজারের LocalStorage জায়গা পূর্ণ হয়ে গেছে! পুরোনো প্রোজেক্ট বা বড় ছবি মুছে জায়গা খালি করুন।'
        )
      }, 0)
      return () => window.clearTimeout(id)
    }
  }, [projects, notify])

  useEffect(() => {
    setActiveProjectId(activeProjectId)
  }, [activeProjectId])

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null

  const handleCreateNew = () => {
    const fresh = createBlankProject()
    setProjects((prev) => [fresh, ...prev])
    setActiveId(fresh.id)
    setCreatorStep('script')
    navigate('create')
    notify('info', 'নতুন ভিডিও প্রোজেক্ট চালু হয়েছে।')
  }

  const handleOpenProject = (projectId: string) => {
    const exists = projects.some((p) => p.id === projectId)
    if (!exists) return
    setActiveId(projectId)
    setCreatorStep('script')
    navigate('create')
  }

  const handleUseTemplate = (template: VideoTemplate) => {
    const created = createProjectFromTemplate(template)
    setProjects((prev) => [created, ...prev])
    setActiveId(created.id)
    setCreatorStep('scenes')
    navigate('create')
    notify('success', `"${template.titleBn}" টেমপ্লেট দিয়ে নতুন প্রোজেক্ট তৈরি হয়েছে।`)
  }

  const handleUpdateActiveProject = useCallback(
    (updater: (prev: VideoProject) => VideoProject) => {
      if (!activeProjectId) return
      setProjects((prev) =>
        prev.map((item) => {
          if (item.id !== activeProjectId) return item
          const next = updater(item)
          return { ...next, updatedAt: new Date().toISOString() }
        })
      )
    },
    [activeProjectId]
  )

  const handleAttachAudio = (blob: Blob | null, meta: AudioTrackMeta | undefined) => {
    if (!activeProjectId) return

    setAudioUrls((prev) => {
      const old = prev[activeProjectId]
      if (old) URL.revokeObjectURL(old)
      const copy = { ...prev }
      if (blob) {
        copy[activeProjectId] = URL.createObjectURL(blob)
      } else {
        delete copy[activeProjectId]
      }
      return copy
    })

    setAudioBlobs((prev) => {
      const copy = { ...prev }
      if (blob) {
        copy[activeProjectId] = blob
      } else {
        delete copy[activeProjectId]
      }
      return copy
    })

    handleUpdateActiveProject((proj) => ({
      ...proj,
      audioMeta: meta,
    }))
  }

  const handleManualSave = () => {
    const res = saveProjects(projects)
    if (res.ok) {
      notify('success', 'আপনার প্রোজেক্ট ডিভাইসে সফলভাবে সংরক্ষিত হয়েছে।')
    } else if (res.error === 'quota') {
      notify('error', 'স্টোরেজ পূর্ণ! কিছু পুরোনো প্রোজেক্ট বা ছবি মুছে আবার চেষ্টা করুন।')
    } else {
      notify('error', 'প্রোজেক্ট সেভ করতে সমস্যা হয়েছে।')
    }
  }

  const handleRenameProject = (projectId: string, newTitle: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, title: newTitle, updatedAt: new Date().toISOString() }
          : p
      )
    )
    notify('success', 'প্রোজেক্টের নাম পরিবর্তন করা হয়েছে।')
  }

  const handleDuplicateProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId)
    if (!target) return
    const copy = duplicateProject(target)
    setProjects((prev) => [copy, ...prev])
    notify('success', 'প্রোজেক্টের কপি তৈরি হয়েছে।')
  }

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projectId)
      if (activeProjectId === projectId) {
        setActiveId(next[0]?.id ?? null)
      }
      return next
    })
    setAudioUrls((prev) => {
      if (prev[projectId]) URL.revokeObjectURL(prev[projectId])
      const copy = { ...prev }
      delete copy[projectId]
      return copy
    })
    setAudioBlobs((prev) => {
      const copy = { ...prev }
      delete copy[projectId]
      return copy
    })
    notify('info', 'প্রোজেক্টটি মুছে ফেলা হয়েছে।')
  }

  const handleImportProjects = (incoming: VideoProject[]) => {
    setProjects((prev) => {
      const existingIds = new Set(prev.map((p) => p.id))
      const uniqueIncoming = incoming.map((proj) =>
        existingIds.has(proj.id) ? { ...proj, id: makeId('proj') } : proj
      )
      return [...uniqueIncoming, ...prev]
    })
    notify('success', `${incoming.length}টি প্রোজেক্ট সফলভাবে ইমপোর্ট হয়েছে।`)
  }

  // Ensure clicking "Create" always shows a usable project
  const ensuredProject =
    activeProject ?? (route === 'create' ? projects[0] ?? null : null)

  return (
    <Layout
      route={route}
      onNavigate={(nextRoute) => {
        if (nextRoute === 'create' && !activeProject) {
          if (projects.length > 0) {
            setActiveId(projects[0].id)
          } else {
            const fresh = createBlankProject()
            setProjects([fresh])
            setActiveId(fresh.id)
          }
        }
        navigate(nextRoute)
      }}
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      projectCount={projects.length}
    >
      {route === 'home' && (
        <HomePage
          projects={projects}
          onCreateNew={handleCreateNew}
          onOpenProject={handleOpenProject}
          onUseTemplate={handleUseTemplate}
          onNavigate={navigate}
        />
      )}

      {route === 'create' && (
        ensuredProject ? (
          <CreatorPage
            project={ensuredProject}
            activeStep={creatorStep}
            audioBlob={audioBlobs[ensuredProject.id] ?? null}
            audioUrl={audioUrls[ensuredProject.id] ?? null}
            onStepChange={setCreatorStep}
            onChange={handleUpdateActiveProject}
            onAttachAudio={handleAttachAudio}
            onManualSave={handleManualSave}
            onNotify={notify}
          />
        ) : (
          <div className="studio-card p-8 text-center space-y-4">
            <p className="text-[var(--text-secondary)]">নতুন একটি ভিডিও প্রোজেক্ট শুরু করুন।</p>
            <button type="button" onClick={handleCreateNew} className="btn-primary">
              ভিডিও তৈরি করুন
            </button>
          </div>
        )
      )}

      {route === 'projects' && (
        <ProjectsPage
          projects={projects}
          onCreateNew={handleCreateNew}
          onOpenProject={handleOpenProject}
          onRenameProject={handleRenameProject}
          onDuplicateProject={handleDuplicateProject}
          onDeleteProject={handleDeleteProject}
          onImportProjects={handleImportProjects}
          onNotify={notify}
        />
      )}

      {route === 'templates' && (
        <TemplatesPage onUseTemplate={handleUseTemplate} />
      )}

      {route === 'help' && <HelpPage />}

      {route === 'admin' && <AdminPage />}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </Layout>
  )
}

export default App
