import {
  CheckCircle2,
  Cpu,
  Globe,
  HelpCircle,
  Info,
  Mic,
  Smartphone,
  Video,
} from 'lucide-react'

const FAQS = [
  {
    q: 'স্ক্রিপ্ট জেনারেটর কি আসল AI ব্যবহার করে?',
    a: 'না, এই প্রথম সংস্করণটি সম্পূর্ণ ফ্রি ও কোনো API কী ছাড়াই তৈরি। তাই স্ক্রিপ্ট জেনারেটরটি একটি স্বচ্ছ লোকাল টেমপ্লেট ইঞ্জিন ব্যবহার করে ভূমিকা, মূল ব্যাখ্যা ও উপসংহার সাজিয়ে দেয়। ভবিষ্যতে আপনি নিজের ব্যাকএন্ড API যুক্ত করলে ক্লাউড AI ব্যবহার করা যাবে।',
  },
  {
    q: 'আমার ফোনে বাংলা ভয়েস শোনা না গেলে কী করব?',
    a: 'অ্যান্ড্রয়েড ফোনে Settings → System → Languages & input → Text-to-speech output-এ গিয়ে "Speech Services by Google" নির্বাচন করুন এবং বাংলা (বাংলাদেশ বা ভারত) ভয়েস ডেটা ডাউনলোড করুন। এরপর পেজটি রিলোড করলেই ভয়েস তালিকা আপডেট হবে।',
  },
  {
    q: 'Web Speech API-এর ভয়েস কি সরাসরি ভিডিও ফাইলের সাথে এক্সপোর্ট হয়?',
    a: 'না। নিরাপত্তাজনিত কারণে আধুনিক কোনো ব্রাউজারই speechSynthesis-এর আউটপুট সরাসরি MediaRecorder-এ রেকর্ড করতে দেয় না। তবে আসল অডিওসহ ভিডিও এক্সপোর্ট করতে "ভয়েস" ধাপে গিয়ে সরাসরি মাইক্রোফোনে নিজের ভয়েস রেকর্ড করুন অথবা যেকোনো MP3/WAV/M4A অডিও ফাইল আপলোড করুন—তাহলে সেটি সত্যিই ভিডিওর সাথে যুক্ত হয়ে এক্সপোর্ট হবে!',
  },
  {
    q: 'ভিডিও MP4 না হয়ে WebM হিসেবে ডাউনলোড হচ্ছে কেন?',
    a: 'অনেক ব্রাউজার (বিশেষ করে Android Chrome-এর কিছু সংস্করণ) Canvas রেকর্ডিংয়ে সরাসরি MP4 এনকোডার দেয় না। আমাদের অ্যাপটি কেবল তখনই MP4 বলে দেখায় যখন আপনার ব্রাউজার সত্যিই MP4 রেকর্ড করতে পারে; অন্যথায় সমর্থিত WebM ফরম্যাট এক্সপোর্ট করে। WebM ভিডিও YouTube, Google Drive এবং VLC প্লেয়ারে সরাসরি চলে।',
  },
  {
    q: 'এই অ্যাপটি কি বিনামূল্যে অনলাইনে প্রকাশ করা যাবে?',
    a: 'হ্যাঁ! এটি একটি স্ট্যাটিক React + Vite ওয়েব অ্যাপ। GitHub-এ কোড আপলোড করে Cloudflare Pages, Vercel অথবা Netlify-এর ফ্রি টিয়ারে কোনো ক্রেডিট কার্ড ছাড়াই প্রকাশ করতে পারবেন। বিস্তারিত README.md ফাইলে দেওয়া আছে।',
  },
]

export function HelpPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          সহায়তা ও ব্যবহার গাইড
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          বাংলা AI Studio-এর প্রতিটি ফিচার কীভাবে সত্যিই কাজ করে এবং অ্যান্ড্রয়েডে সেরা ফলাফল পাওয়ার উপায়।
        </p>
      </div>

      {/* Quick 5-step guide */}
      <section className="studio-card p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[var(--brand-primary)]" />
          <span>৫ ধাপে ভিডিও তৈরির নিয়ম</span>
        </h2>
        <ol className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {[
            { step: '১', title: 'বিষয় ও স্ক্রিপ্ট', desc: 'বাংলা বা ইংরেজি বিষয় লিখে স্ক্রিপ্ট তৈরি ও সম্পাদনা করুন।' },
            { step: '২', title: 'দৃশ্য বিভাজন', desc: 'স্ক্রিপ্টকে ভূমিকা, মূল ব্যাখ্যা ও উপসংহারে ভাগ করুন।' },
            { step: '৩', title: 'ছবি ও প্রম্পট', desc: 'নিজের ছবি আপলোড করুন অথবা নমুনা ছবি ও AI প্রম্পট ব্যবহার করুন।' },
            { step: '৪', title: 'ভয়েস ও অডিও', desc: 'ভয়েস প্রিভিউ শুনুন এবং ভিডিওর জন্য নিজের অডিও রেকর্ড বা আপলোড করুন।' },
            { step: '৫', title: 'ভিডিও এক্সপোর্ট', desc: 'ট্রানজিশন ও সাবটাইটেল ঠিক করে সরাসরি ভিডিও ডাউনলোড করুন।' },
          ].map((item) => (
            <li key={item.step} className="studio-card-muted p-4 space-y-1.5">
              <span className="inline-flex w-7 h-7 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-white dark:text-[#0b1916] font-bold text-sm">
                {item.step}
              </span>
              <h3 className="font-bold text-sm text-[var(--text-primary)]">{item.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Honest Architecture Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="studio-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-[var(--brand-primary)] font-bold">
            <Cpu className="w-5 h-5" />
            <span>১০০% ফ্রি ও প্রাইভেট লোকাল প্রসেসিং</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            আপনার কোনো ছবি, স্ক্রিপ্ট বা অডিও কোনো পেইড সার্ভারে পাঠানো হয় না। সব কাজ আপনার ফোনের বা কম্পিউটারের ব্রাউজারেই সম্পন্ন হয়।
          </p>
        </div>

        <div className="studio-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-[var(--brand-accent)] font-bold">
            <Mic className="w-5 h-5" />
            <span>বিনামূল্যে AI ছবি ও ভয়েস তৈরির পরামর্শ</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            প্রতিটি দৃশ্যেই আমরা ইংরেজি Image Prompt দিয়েছি। সেটি কপি করে আপনার পছন্দের যেকোনো ফ্রি ইমেজ জেনারেটরে ছবি বানিয়ে এখানে আপলোড করতে পারেন।
          </p>
        </div>

        <div className="studio-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-[var(--brand-primary)] font-bold">
            <Smartphone className="w-5 h-5" />
            <span>অ্যান্ড্রয়েড পারফরম্যান্স টিপস</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            বড় ভিডিও (৩–৫ মিনিট) এক্সপোর্ট করার সময় স্ক্রিন চালু রাখুন এবং অন্য ট্যাবে যাবেন না। 720p ও 24 FPS সেটিংসে অ্যান্ড্রয়েড ফোনে সবচেয়ে মসৃণ এক্সপোর্ট হয়।
          </p>
        </div>

        <div className="studio-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-[var(--brand-accent)] font-bold">
            <Video className="w-5 h-5" />
            <span>WebM থেকে MP4 রূপান্তর (ঐচ্ছিক)</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            আপনার ব্রাউজার যদি WebM এক্সপোর্ট করে এবং MP4 ফাইল প্রয়োজন হয়, তবে বিনামূল্যের ওপেন-সোর্স টুল <strong>FFmpeg</strong> অথবা HandBrake দিয়ে মুহূর্তেই রূপান্তর করা যায়।
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[var(--brand-primary)]" />
          <span>সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)</span>
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <details
              key={idx}
              className="studio-card p-4 sm:p-5 group"
              open={idx === 0}
            >
              <summary className="font-bold text-sm sm:text-base text-[var(--text-primary)] cursor-pointer list-none flex items-center justify-between gap-3">
                <span>{item.q}</span>
                <Info className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              </summary>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-3 pt-3 border-t border-[var(--border-subtle)]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Free Deploy Note */}
      <section className="studio-card-muted p-5 flex items-start gap-3">
        <Globe className="w-5 h-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
        <div className="space-y-1 text-sm text-[var(--text-secondary)]">
          <p className="font-bold text-[var(--text-primary)]">বিনামূল্যে হোস্টিং ও প্রকাশ</p>
          <p>
            প্রোজেক্টের <code>README.md</code> ফাইলে লোকাল রান (<code>npm run dev</code>), প্রোডাকশন বিল্ড (<code>npm run build</code>) এবং Cloudflare Pages / Vercel / GitHub Pages-এ ফ্রি ডিপ্লয়ের সম্পূর্ণ নির্দেশনা দেওয়া আছে।
          </p>
        </div>
      </section>
    </div>
  )
}
