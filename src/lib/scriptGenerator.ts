import type { Language, Scene, SceneSection, VideoDuration } from '../types/studio'
import { estimateNarrationSeconds, makeId } from './format'
import { SAMPLE_VISUALS } from '../data/templates'

export interface ScriptGenerationInput {
  topic: string
  language: Language
  durationMinutes: VideoDuration
}

export interface GeneratedScriptResult {
  scriptText: string
  scenes: Scene[]
  source: 'local-template'
  estimatedSeconds: number
}

const BACKDROP_PALETTE = ['#0f5c4d', '#1c4048', '#2a4a3c', '#3c4536', '#18363c', '#2b3d46']

function pickSuggestedAsset(topic: string): { url: string; label: string } {
  const lower = topic.toLowerCase()
  if (
    lower.includes('সৌর') ||
    lower.includes('গ্রহ') ||
    lower.includes('মহাকাশ') ||
    lower.includes('বিজ্ঞান') ||
    lower.includes('তারা') ||
    lower.includes('space') ||
    lower.includes('solar') ||
    lower.includes('planet') ||
    lower.includes('science') ||
    lower.includes('physics')
  ) {
    return { url: SAMPLE_VISUALS[0].url, label: SAMPLE_VISUALS[0].labelBn }
  }
  if (
    lower.includes('নদী') ||
    lower.includes('বাংলাদেশ') ||
    lower.includes('প্রকৃতি') ||
    lower.includes('কৃষি') ||
    lower.includes('পরিবেশ') ||
    lower.includes('river') ||
    lower.includes('nature') ||
    lower.includes('bangladesh') ||
    lower.includes('forest') ||
    lower.includes('climate')
  ) {
    return { url: SAMPLE_VISUALS[1].url, label: SAMPLE_VISUALS[1].labelBn }
  }
  return { url: SAMPLE_VISUALS[2].url, label: SAMPLE_VISUALS[2].labelBn }
}

function buildEnglishPrompt(topic: string, section: SceneSection, partIndex: number): string {
  const safeTopic = topic.trim() || 'educational concept'
  const baseStyle =
    'clean editorial educational illustration, warm natural lighting, emerald teal and terracotta accent palette, subtle paper texture, high clarity, no text, no watermark'
  if (section === 'intro') {
    return `Wide establishing visual representing "${safeTopic}", inviting documentary opening scene, ${baseStyle}`
  }
  if (section === 'conclusion') {
    return `Inspiring summary visual showing positive real-world impact of "${safeTopic}", calm golden hour mood, ${baseStyle}`
  }
  return `Clear visual explanation diagram (part ${partIndex}) illustrating key ideas of "${safeTopic}", balanced composition, ${baseStyle}`
}

/**
 * Generates an honest, rule-based local educational script without any external AI API.
 * Strictly structured into Introduction, Main Explanation(s), and Conclusion.
 */
export function generateLocalEducationalScript(
  input: ScriptGenerationInput
): GeneratedScriptResult {
  const topic = input.topic.trim() || (input.language === 'bn' ? 'দৈনন্দিন বিজ্ঞান' : 'Everyday Science')
  const asset = pickSuggestedAsset(topic)

  const bodyCount = input.durationMinutes === 1 ? 2 : input.durationMinutes === 3 ? 4 : 6

  const rawScenes: Array<{ section: SceneSection; title: string; text: string }> = []

  if (input.language === 'bn') {
    rawScenes.push({
      section: 'intro',
      title: 'ভূমিকা',
      text: `আসসালামু আলাইকুম ও স্বাগতম! আজকের শিক্ষামূলক ভিডিওতে আমরা সহজ ভাষায় জানব "${topic}" সম্পর্কে। দৈনন্দিন জীবনে বিষয়টি কেন এত গুরুত্বপূর্ণ, চলুন ধাপে ধাপে বুঝে নিই।`,
    })

    const bnBodyTemplates = [
      `"${topic}"-এর মূল ধারণা খুব সহজ। যখন আমরা কোনো বিষয়কে ছোট ছোট অংশে ভাগ করে দেখি, তখন এর পেছনের নিয়ম ও যুক্তি পরিষ্কারভাবে বোঝা যায়।`,
      `প্রথম গুরুত্বপূর্ণ দিক হলো এর কার্যপদ্ধতি। "${topic}" কীভাবে কাজ করে এবং আমাদের চারপাশের পরিবেশে এর প্রভাব কী, তা বাস্তব উদাহরণের মাধ্যমে দেখা দরকার।`,
      `দ্বিতীয়ত, "${topic}" সম্পর্কিত কিছু সাধারণ ভুল ধারণা রয়েছে। সঠিক তথ্য ও পর্যবেক্ষণ ব্যবহার করলে আমরা অনেক সহজে সঠিক সিদ্ধান্ত নিতে পারি।`,
      `আমাদের পড়াশোনা, কাজ কিংবা পরিবার—সব ক্ষেত্রেই "${topic}"-এর ব্যবহারিক গুরুত্ব বাড়ছে। নিয়মিত চর্চা ও সচেতনতা এই জ্ঞানকে আরও শক্তিশালী করে।`,
      `একটি ভালো উপায় হলো নিজে একটি ছোট উদাহরণ তৈরি করে দেখা। "${topic}" নিয়ে ছোট একটি নোট বা ছবি আঁকলে বিষয়টি দীর্ঘদিন মনে থাকে।`,
      `ভবিষ্যতের পৃথিবীতে "${topic}" সম্পর্কে মৌলিক ধারণা থাকা প্রতিটি শিক্ষার্থী ও নাগরিকের জন্যই অত্যন্ত সহায়ক ভূমিকা রাখবে।`,
    ]

    for (let i = 0; i < bodyCount; i++) {
      rawScenes.push({
        section: 'body',
        title: `মূল ব্যাখ্যা ${i + 1}`,
        text: bnBodyTemplates[i % bnBodyTemplates.length],
      })
    }

    rawScenes.push({
      section: 'conclusion',
      title: 'উপসংহার',
      text: `সংক্ষেপে বললে, "${topic}" সম্পর্কে পরিষ্কার ধারণা আমাদের চিন্তাশক্তি ও দক্ষতা বাড়াতে সাহায্য করে। আজকের পাঠটি ভালো লাগলে নিজের ভাষায় মূল পয়েন্টগুলো লিখে রাখুন এবং বন্ধুদের সাথে শেয়ার করুন। ধন্যবাদ!`,
    })
  } else {
    rawScenes.push({
      section: 'intro',
      title: 'Introduction',
      text: `Welcome! In this short educational lesson, we will explore "${topic}" in clear, simple language. Let us break down why it matters and how it shapes the world around us.`,
    })

    const enBodyTemplates = [
      `At its core, "${topic}" becomes easy to understand when we divide it into smaller ideas. Start by noticing the main problem it tries to explain or solve.`,
      `First, let us look at how "${topic}" works in practice. Real-world examples help connect abstract concepts directly to what we see every day.`,
      `Second, it helps to clear up common misconceptions about "${topic}". Careful observation and reliable facts always lead to stronger understanding.`,
      `Across classrooms, communities, and modern careers, knowledge of "${topic}" plays a growing role in smarter decision making.`,
      `A great study tip is to summarize "${topic}" in three short bullet points or sketch a simple diagram in your notebook.`,
      `Looking ahead, building strong fundamentals in "${topic}" prepares learners to adapt thoughtfully to future challenges.`,
    ]

    for (let i = 0; i < bodyCount; i++) {
      rawScenes.push({
        section: 'body',
        title: `Main Explanation ${i + 1}`,
        text: enBodyTemplates[i % enBodyTemplates.length],
      })
    }

    rawScenes.push({
      section: 'conclusion',
      title: 'Conclusion',
      text: `To wrap up, understanding "${topic}" gives us practical clarity and stronger critical thinking. Write down one key takeaway from today's video and share it with a friend. Thanks for watching!`,
    })
  }

  // Build scenes scaled proportionally to approximate the requested target duration
  const baseDurations = rawScenes.map((s) => estimateNarrationSeconds(s.text, input.language))
  const totalBase = baseDurations.reduce((acc, n) => acc + n, 0)
  const targetTotal = input.durationMinutes * 60
  const scaleFactor =
    totalBase > 0 ? Math.min(2.2, Math.max(0.85, (targetTotal * 0.72) / totalBase)) : 1

  const scenes: Scene[] = rawScenes.map((item, index) => {
    const bodyIdx = rawScenes.slice(0, index + 1).filter((s) => s.section === 'body').length
    const duration = Math.max(6, Math.round(baseDurations[index] * scaleFactor))
    return {
      id: makeId('scene'),
      section: item.section,
      title: item.title,
      text: item.text,
      duration,
      imageUrl: asset.url,
      imageLabel: asset.label,
      imagePrompt: buildEnglishPrompt(topic, item.section, bodyIdx || 1),
      backdropColor: BACKDROP_PALETTE[index % BACKDROP_PALETTE.length],
    }
  })

  const scriptText = scenes
    .map((s) => `[${s.title}]\n${s.text}`)
    .join('\n\n')

  const estimatedSeconds = scenes.reduce((sum, s) => sum + s.duration, 0)

  return {
    scriptText,
    scenes,
    source: 'local-template',
    estimatedSeconds,
  }
}

/**
 * Splits user-edited full script text back into editable Scene cards.
 * Recognizes optional [Heading] lines and assigns Introduction / Body / Conclusion.
 */
export function parseScriptIntoScenes(
  scriptText: string,
  topic: string,
  language: Language,
  existingScenes: Scene[] = []
): Scene[] {
  const blocks = scriptText
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)

  if (blocks.length === 0) return existingScenes

  const asset = pickSuggestedAsset(topic)

  return blocks.map((block, index) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean)
    let title = ''
    let body = block

    if (lines.length > 1 && /^\[.+\]$/.test(lines[0])) {
      title = lines[0].slice(1, -1).trim()
      body = lines.slice(1).join(' ')
    }

    const lowerTitle = title.toLowerCase()
    let section: SceneSection = 'body'
    if (
      index === 0 ||
      lowerTitle.includes('ভূমিকা') ||
      lowerTitle.includes('intro')
    ) {
      section = 'intro'
    } else if (
      index === blocks.length - 1 ||
      lowerTitle.includes('উপসংহার') ||
      lowerTitle.includes('conclusion') ||
      lowerTitle.includes('সমাপ্তি')
    ) {
      section = 'conclusion'
    }

    if (!title) {
      if (language === 'en') {
        title =
          section === 'intro'
            ? 'Introduction'
            : section === 'conclusion'
              ? 'Conclusion'
              : `Scene ${index + 1}`
      } else {
        title =
          section === 'intro'
            ? 'ভূমিকা'
            : section === 'conclusion'
              ? 'উপসংহার'
              : `দৃশ্য ${index + 1}`
      }
    }

    const existing = existingScenes[index]
    const duration = estimateNarrationSeconds(body, language)

    return {
      id: existing?.id ?? makeId('scene'),
      section,
      title,
      text: body,
      duration,
      imageUrl: existing?.imageUrl ?? asset.url,
      imageLabel: existing?.imageLabel ?? asset.label,
      imagePrompt:
        existing?.imagePrompt ?? buildEnglishPrompt(topic, section, Math.max(1, index)),
      backdropColor:
        existing?.backdropColor ?? BACKDROP_PALETTE[index % BACKDROP_PALETTE.length],
    }
  })
}
