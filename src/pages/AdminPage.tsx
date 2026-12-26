import {
  Check,
  Coins,
  CreditCard,
  Database,
  Lock,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import {
  FUTURE_PLANS,
  FUTURE_USAGE_LIMITS,
  PAYMENT_PLACEHOLDERS,
} from '../data/billing'
import { getAdminAuthStatus, SUPABASE_SQL_BLUEPRINT } from '../lib/authArchitecture'

export function AdminPage() {
  const authStatus = getAdminAuthStatus()

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-[var(--brand-primary)]" />
            <span>অ্যাডমিন প্যানেল ও ভবিষ্যৎ প্ল্যান</span>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            সুরক্ষিত Supabase অথেনটিকেশন কাঠামো এবং ভবিষ্যতের ফ্রি/প্রিমিয়াম ব্যবসার পরিকল্পনা (বর্তমানে নিষ্ক্রিয়)।
          </p>
        </div>
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold w-fit"
          style={{
            backgroundColor: 'var(--status-warning-bg)',
            color: 'var(--status-warning)',
          }}
        >
          <Lock className="w-3.5 h-3.5" />
          সুরক্ষিত মোড: লক করা
        </span>
      </div>

      {/* Protected Admin Lock Notice */}
      <section className="studio-card p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--status-info-bg)',
              color: 'var(--status-info)',
            }}
          >
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-bold text-lg text-[var(--text-primary)]">
              অ্যাডমিন অ্যাক্সেস বর্তমানে বন্ধ রাখা হয়েছে
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              নিরাপত্তার কারণে এই ফ্রন্টএন্ড অ্যাপে কোনো <strong>হার্ডকোডেড অ্যাডমিন পাসওয়ার্ড</strong> বা সিক্রেট API কী রাখা হয়নি। ক্লায়েন্ট-সাইড পাসওয়ার্ড কখনোই নিরাপদ নয়। প্রকৃত ব্যাকএন্ড হিসেবে <strong>Supabase Auth</strong> ও PostgreSQL Row-Level Security (RLS) যুক্ত না হওয়া পর্যন্ত অ্যাডমিন কন্ট্রোলগুলো নিরাপদভাবে লক থাকবে।
            </p>
          </div>
        </div>

        {/* Auth Config Diagnostics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="studio-card-muted p-3.5 text-sm">
            <p className="text-xs text-[var(--text-muted)]">VITE_SUPABASE_URL</p>
            <p className="font-semibold mt-0.5 text-[var(--text-primary)]">
              {authStatus.supabaseUrlConfigured ? 'সেট করা আছে' : 'সংযুক্ত নয় (ফ্রি লোকাল মোড)'}
            </p>
          </div>
          <div className="studio-card-muted p-3.5 text-sm">
            <p className="text-xs text-[var(--text-muted)]">VITE_SUPABASE_ANON_KEY</p>
            <p className="font-semibold mt-0.5 text-[var(--text-primary)]">
              {authStatus.supabaseAnonKeyConfigured ? 'সেট করা আছে' : 'সংযুক্ত নয় (ফ্রি লোকাল মোড)'}
            </p>
          </div>
          <div className="studio-card-muted p-3.5 text-sm">
            <p className="text-xs text-[var(--text-muted)]">অ্যাডমিন ভেরিফিকেশন</p>
            <p className="font-semibold mt-0.5 text-[var(--text-primary)]">
              সার্ভার JWT প্রয়োজন (বন্ধ)
            </p>
          </div>
        </div>

        {/* Disabled Login Preview */}
        <div className="border-t border-[var(--border-subtle)] pt-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1 space-y-1">
            <label htmlFor="admin-email-disabled" className="text-xs font-semibold text-[var(--text-muted)]">
              অ্যাডমিন ইমেইল (Supabase Auth সক্রিয় হলে চালু হবে)
            </label>
            <input
              id="admin-email-disabled"
              type="email"
              disabled
              placeholder="admin@example.com"
              className="studio-input opacity-60 cursor-not-allowed"
            />
          </div>
          <button
            type="button"
            disabled
            className="btn-primary opacity-50 cursor-not-allowed"
          >
            <Lock className="w-4 h-4" />
            <span>ব্যাকএন্ড সংযোগ বাকি</span>
          </button>
        </div>
      </section>

      {/* Supabase Architecture Blueprint */}
      <section className="studio-card p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 font-bold text-base text-[var(--text-primary)]">
          <Database className="w-5 h-5 text-[var(--brand-primary)]" />
          <span>ভবিষ্যৎ Supabase নিরাপদ RLS স্কিমা (ব্লুপ্রিন্ট)</span>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          নিচের SQL উদাহরণটি ভবিষ্যতে Supabase-এর ফ্রি টিয়ারে নিরাপদ অ্যাডমিন রোল ও ক্রেডিট লেজার তৈরি করার জন্য প্রস্তুত রাখা হয়েছে।
        </p>
        <pre className="p-4 rounded-xl bg-[#101816] text-[#d9f2ea] text-xs overflow-x-auto leading-relaxed border border-[var(--border-subtle)]">
          <code>{SUPABASE_SQL_BLUEPRINT}</code>
        </pre>
      </section>

      {/* Future Plans (strictly disabled) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Coins className="w-5 h-5 text-[var(--brand-accent)]" />
            <span>ভবিষ্যৎ ফ্রি ও প্রিমিয়াম প্ল্যান (নিষ্ক্রিয়)</span>
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            পেমেন্ট ও ক্রেডিট সিস্টেম এখন চালু নেই — অ্যাপটি বর্তমানে ১০০% ফ্রি।
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FUTURE_PLANS.map((plan) => (
            <div
              key={plan.id}
              className="studio-card p-5 flex flex-col justify-between gap-4 opacity-90"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-base text-[var(--text-primary)]">{plan.nameBn}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--bg-surface-muted)] text-[var(--text-muted)] border border-[var(--border-subtle)] shrink-0">
                    নিষ্ক্রিয়
                  </span>
                </div>
                <div>
                  <p className="text-xl font-bold text-[var(--text-primary)]">{plan.priceLabelBn}</p>
                  <p className="text-xs text-[var(--brand-primary)] font-medium mt-0.5">
                    {plan.creditsLabelBn}
                  </p>
                </div>
                <ul className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                  {plan.featuresBn.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                    >
                      <Check className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled
                className="btn-secondary w-full text-sm opacity-60 cursor-not-allowed"
              >
                শীঘ্রই আসছে (বর্তমানে বন্ধ)
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Payment Placeholders & Usage Limits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="studio-card p-5 space-y-3">
          <h2 className="font-bold text-base text-[var(--text-primary)] flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[var(--brand-primary)]" />
            <span>পেমেন্ট গেটওয়ে প্লেসহোল্ডার</span>
          </h2>
          <div className="space-y-2.5">
            {PAYMENT_PLACEHOLDERS.map((pg) => (
              <div
                key={pg.name}
                className="studio-card-muted p-3.5 flex items-center justify-between gap-2"
              >
                <span className="font-semibold text-sm text-[var(--text-primary)]">{pg.name}</span>
                <span className="text-xs text-[var(--text-muted)]">{pg.statusBn}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="studio-card p-5 space-y-3">
          <h2 className="font-bold text-base text-[var(--text-primary)] flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[var(--brand-accent)]" />
            <span>ব্যবহার সীমা (Usage Limits)</span>
          </h2>
          <div className="space-y-2.5">
            {FUTURE_USAGE_LIMITS.map((limit) => (
              <div key={limit.labelBn} className="studio-card-muted p-3.5 space-y-1">
                <p className="font-semibold text-sm text-[var(--text-primary)]">{limit.labelBn}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  <strong>বর্তমান:</strong> {limit.currentBn}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  <strong>ভবিষ্যৎ:</strong> {limit.futureBn}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
