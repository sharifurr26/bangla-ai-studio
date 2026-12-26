import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Info,
  Mic,
  Play,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react'
import type { AudioTrackMeta, VideoProject } from '../../types/studio'
import {
  getAvailableVoices,
  getSupportedAudioMimeType,
  isMicRecordingSupported,
  isSpeechSynthesisSupported,
  speakPreview,
  stopSpeaking,
  type VoiceOption,
} from '../../lib/voice'
import { getAudioFileDuration } from '../../lib/imageUtils'
import { formatDurationLabel, toBengaliNumber } from '../../lib/format'

interface StepVoiceProps {
  project: VideoProject
  audioBlob: Blob | null
  audioUrl: string | null
  onChange: (updater: (prev: VideoProject) => VideoProject) => void
  onAttachAudio: (blob: Blob | null, meta: AudioTrackMeta | undefined) => void
  onNext: () => void
  onBack: () => void
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void
}

export function StepVoice({
  project,
  audioBlob,
  audioUrl,
  onChange,
  onAttachAudio,
  onNext,
  onBack,
  onNotify,
}: StepVoiceProps) {
  const ttsSupported = isSpeechSynthesisSupported()
  const micSupported = isMicRecordingSupported()

  const [voices, setVoices] = useState<VoiceOption[]>([])
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<BlobPart[]>([])
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!ttsSupported) return

    const load = () => {
      const list = getAvailableVoices()
      setVoices(list)
      if (list.length > 0 && !project.voice.voiceURI) {
        const preferred =
          project.language === 'bn'
            ? list.find((v) => v.isBengali)
            : list.find((v) => v.lang.toLowerCase().startsWith('en'))
        if (preferred) {
          onChange((prev) => ({
            ...prev,
            voice: { ...prev.voice, voiceURI: preferred.voiceURI },
          }))
        }
      }
    }

    load()
    window.speechSynthesis.addEventListener?.('voiceschanged', load)
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', load)
      stopSpeaking()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ttsSupported])

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  const bengaliVoices = voices.filter((v) => v.isBengali)
  const hasBengaliVoice = bengaliVoices.length > 0

  const handlePreviewText = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeaking()
      setSpeakingId(null)
      return
    }
    speakPreview({
      text,
      lang: project.language,
      voiceURI: project.voice.voiceURI,
      rate: project.voice.rate,
      pitch: project.voice.pitch,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId(null),
      onError: (msg) => {
        setSpeakingId(null)
        onNotify('error', msg)
      },
    })
  }

  const handleUploadAudio = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|webm)$/i.test(file.name)) {
      onNotify('error', 'অনুগ্রহ করে MP3, WAV, M4A, OGG বা WebM অডিও ফাইল নির্বাচন করুন।')
      return
    }
    try {
      const durationSec = await getAudioFileDuration(file)
      onAttachAudio(file, {
        name: file.name,
        durationSec,
        mimeType: file.type || 'audio/mpeg',
        source: 'uploaded',
      })
      onNotify('success', 'অডিও ফাইলটি ভিডিও এক্সপোর্টের জন্য যুক্ত হয়েছে!')
    } catch {
      onAttachAudio(file, {
        name: file.name,
        durationSec: 0,
        mimeType: file.type || 'audio/mpeg',
        source: 'uploaded',
      })
      onNotify('info', 'অডিও ফাইল যুক্ত হয়েছে (সময়কাল নির্ণয় করা যায়নি)।')
    }
  }

  const startMicRecording = async () => {
    if (!micSupported) {
      onNotify('error', 'এই ব্রাউজারে মাইক্রোফোন রেকর্ডিং সমর্থিত নয়।')
      return
    }
    try {
      stopSpeaking()
      setSpeakingId(null)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mimeType = getSupportedAudioMimeType()
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)
      recorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data)
      }

      recorder.onstop = async () => {
        if (timerRef.current) {
          window.clearInterval(timerRef.current)
          timerRef.current = null
        }
        stream.getTracks().forEach((t) => t.stop())
        const finalMime = recorder.mimeType || mimeType || 'audio/webm'
        const blob = new Blob(chunksRef.current, { type: finalMime })
        const dur = recordSeconds
        onAttachAudio(blob, {
          name: `নিজের-ভয়েসওভার-${new Date().toLocaleTimeString('en-GB', { hour12: false }).replace(/:/g, '-')}.webm`,
          durationSec: dur,
          mimeType: finalMime,
          source: 'recorded',
        })
        setIsRecording(false)
        onNotify('success', 'আপনার ভয়েস রেকর্ড হয়ে ভিডিও এক্সপোর্টের জন্য যুক্ত হয়েছে!')
      }

      setRecordSeconds(0)
      setIsRecording(true)
      recorder.start(250)
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1)
      }, 1000)
    } catch {
      onNotify(
        'error',
        'মাইক্রোফোন ব্যবহারের অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।'
      )
    }
  }

  const stopMicRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
    }
  }

  const fullScript = project.scenes.map((s) => s.text).join(' ')

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Honest TTS limitation callout */}
      <div
        className="rounded-xl p-4 flex items-start gap-3 border border-[var(--border-subtle)]"
        style={{ backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning)' }}
      >
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm leading-relaxed space-y-1">
          <p>
            <strong>গুরুত্বপূর্ণ তথ্য:</strong> ব্রাউজারের <code>speechSynthesis</code> ভয়েসটি শুধু <strong>লাইভ প্রিভিউ শোনার</strong> জন্য—আধুনিক ব্রাউজার এটিকে সরাসরি ভিডিও ফাইলে এক্সপোর্ট করতে দেয় না।
          </p>
          <p>
            <strong>আসল অডিওসহ ভিডিও এক্সপোর্ট করতে:</strong> নিচে মাইক্রোফোনে নিজের ভয়েস রেকর্ড করুন অথবা আপনার তৈরি MP3/WAV/M4A অডিও ফাইল আপলোড করুন।
          </p>
        </div>
      </div>

      {/* Browser SpeechSynthesis Preview */}
      <section className="studio-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-lg text-[var(--text-primary)] flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-[var(--brand-primary)]" />
            <span>ভয়েস প্রিভিউ (Web Speech API)</span>
          </h2>
          {ttsSupported && (
            <span
              className="px-2.5 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: hasBengaliVoice
                  ? 'var(--status-success-bg)'
                  : 'var(--status-warning-bg)',
                color: hasBengaliVoice
                  ? 'var(--status-success)'
                  : 'var(--status-warning)',
              }}
            >
              {hasBengaliVoice
                ? `${toBengaliNumber(bengaliVoices.length)}টি বাংলা ভয়েস পাওয়া গেছে`
                : 'বাংলা ভয়েস পাওয়া যায়নি'}
            </span>
          )}
        </div>

        {!ttsSupported ? (
          <div className="studio-card-muted p-4 flex items-start gap-2.5 text-sm text-[var(--status-danger)]">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>আপনার এই ব্রাউজারে Web Speech API সমর্থিত নয়। অনুগ্রহ করে Android Chrome ব্যবহার করুন অথবা নিচে নিজের অডিও যুক্ত করুন।</p>
          </div>
        ) : (
          <>
            {project.language === 'bn' && !hasBengaliVoice && (
              <div
                className="rounded-xl p-3.5 text-xs sm:text-sm space-y-1 border border-[var(--border-subtle)]"
                style={{ backgroundColor: 'var(--bg-surface-muted)', color: 'var(--text-secondary)' }}
              >
                <p className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-[var(--brand-accent)]" />
                  এই ডিভাইসে এখনো বাংলা TTS ভয়েস ইনস্টল করা নেই
                </p>
                <p>
                  অ্যান্ড্রয়েড ফোনে <strong>Settings → System → Languages → Text-to-speech output → Speech Services by Google</strong>-এ গিয়ে বাংলা (bn-BD / bn-IN) ভয়েস ডাউনলোড করে পেজটি রিফ্রেশ করুন।
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-6 space-y-1.5">
                <label htmlFor="voice-select" className="text-xs font-bold text-[var(--text-primary)]">
                  ভয়েস নির্বাচন করুন
                </label>
                <select
                  id="voice-select"
                  value={project.voice.voiceURI}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      voice: { ...prev.voice, voiceURI: e.target.value },
                    }))
                  }
                  className="studio-input text-sm"
                >
                  <option value="">ডিফল্ট ব্রাউজার ভয়েস</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.isBengali ? '★ ' : ''}
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3 space-y-1.5">
                <label htmlFor="voice-rate" className="text-xs font-bold text-[var(--text-primary)]">
                  গতি (Speed): {project.voice.rate.toFixed(2)}x
                </label>
                <input
                  id="voice-rate"
                  type="range"
                  min={0.6}
                  max={1.5}
                  step={0.05}
                  value={project.voice.rate}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      voice: { ...prev.voice, rate: Number(e.target.value) },
                    }))
                  }
                  className="w-full h-11 cursor-pointer"
                />
              </div>

              <div className="sm:col-span-3 space-y-1.5">
                <label htmlFor="voice-pitch" className="text-xs font-bold text-[var(--text-primary)]">
                  সুর (Pitch): {project.voice.pitch.toFixed(1)}
                </label>
                <input
                  id="voice-pitch"
                  type="range"
                  min={0.7}
                  max={1.3}
                  step={0.1}
                  value={project.voice.pitch}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      voice: { ...prev.voice, pitch: Number(e.target.value) },
                    }))
                  }
                  className="w-full h-11 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                id="preview-full-voice-btn"
                type="button"
                disabled={!fullScript.trim()}
                onClick={() => handlePreviewText('full', fullScript)}
                className="btn-primary text-sm"
              >
                {speakingId === 'full' ? (
                  <>
                    <Square className="w-4 h-4 fill-current" /> থামান
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" /> পুরো স্ক্রিপ্ট শুনুন
                  </>
                )}
              </button>
              {speakingId && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking()
                    setSpeakingId(null)
                  }}
                  className="btn-secondary text-sm"
                >
                  প্রিভিউ বন্ধ করুন
                </button>
              )}
            </div>

            {/* Per-scene quick preview */}
            {project.scenes.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  আলাদাভাবে প্রতিটি দৃশ্য শুনুন:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {project.scenes.map((scene, idx) => (
                    <div
                      key={scene.id}
                      className="studio-card-muted p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                          {toBengaliNumber(idx + 1)}. {scene.title}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {scene.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePreviewText(scene.id, scene.text)}
                        aria-label={`দৃশ্য ${idx + 1} শুনুন`}
                        className="btn-secondary min-h-[36px] w-9 p-0 shrink-0"
                      >
                        {speakingId === scene.id ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Real Narration Audio for Export (Mic Record or Upload) */}
      <section className="studio-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-bold text-lg text-[var(--text-primary)] flex items-center gap-2">
            <Mic className="w-5 h-5 text-[var(--brand-accent)]" />
            <span>ভিডিও এক্সপোর্টের জন্য আসল অডিও যুক্ত করুন (ঐচ্ছিক)</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            আপনি নিজের কণ্ঠে রেকর্ড করে বা অডিও ফাইল আপলোড করে সরাসরি এক্সপোর্ট করা ভিডিওতে অডিও মিশিয়ে দিতে পারবেন।
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={isRecording ? stopMicRecording : startMicRecording}
            disabled={!micSupported}
            className={isRecording ? 'btn-accent' : 'btn-primary'}
          >
            {isRecording ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                <span>রেকর্ডিং থামান ({formatDurationLabel(recordSeconds, 'bn')})</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>মাইক্রোফোনে ভয়েস রেকর্ড করুন</span>
              </>
            )}
          </button>

          <label className="btn-secondary cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>অডিও ফাইল আপলোড (MP3/WAV)</span>
            <input
              type="file"
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
              onChange={(e) => {
                handleUploadAudio(e.target.files?.[0])
                e.target.value = ''
              }}
              className="hidden"
            />
          </label>
        </div>

        {audioBlob && audioUrl ? (
          <div className="studio-card-muted p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {project.audioMeta?.name || 'সংযুক্ত ভয়েসওভার অডিও'}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {project.audioMeta?.source === 'recorded' ? 'মাইক্রোফোনে রেকর্ডকৃত' : 'আপলোডকৃত ফাইল'}
                  {project.audioMeta?.durationSec
                    ? ` · ${formatDurationLabel(project.audioMeta.durationSec, 'bn')}`
                    : ''}
                  {' · এক্সপোর্ট ভিডিওতে যুক্ত হবে'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onAttachAudio(null, undefined)}
                className="btn-ghost text-red-600 p-2 min-h-[36px]"
                aria-label="অডিও সরান"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <audio controls src={audioUrl} className="w-full h-10" />
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)]">
            বর্তমানে কোনো অডিও ট্র্যাক যুক্ত নেই। অডিও ছাড়াও সাবটাইটেল ও ট্রানজিশনসহ ভিডিও এক্সপোর্ট করা যাবে।
          </p>
        )}
      </section>

      <div className="flex items-center justify-between gap-3 pt-2">
        <button type="button" onClick={onBack} className="btn-secondary">
          আগের ধাপ
        </button>
        <button id="voice-next-btn" type="button" onClick={onNext} className="btn-primary">
          <span>ভিডিও এক্সপোর্ট</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
