/**
 * Secure Admin Authentication Architecture (Supabase-ready placeholder).
 *
 * IMPORTANT SECURITY RULE:
 * - There is intentionally NO hardcoded admin password or client-side bypass here.
 * - Frontend code must never contain service role keys or private secrets.
 * - When Supabase is connected in a future backend release, authentication and
 *   admin role verification must run via Supabase Auth JWT + PostgreSQL Row-Level Security (RLS).
 */

export interface AdminAuthConfigStatus {
  supabaseUrlConfigured: boolean
  supabaseAnonKeyConfigured: boolean
  backendReady: boolean
  mode: 'locked-no-backend'
}

export interface AdminSessionContract {
  userId: string
  email: string
  role: 'admin' | 'moderator' | 'user'
  verifiedByServer: boolean
}

export function getAdminAuthStatus(): AdminAuthConfigStatus {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

  const supabaseUrlConfigured = Boolean(supabaseUrl && supabaseUrl.trim().length > 0)
  const supabaseAnonKeyConfigured = Boolean(supabaseAnonKey && supabaseAnonKey.trim().length > 0)

  // Always locked in the zero-backend local build until a real auth provider is wired.
  return {
    supabaseUrlConfigured,
    supabaseAnonKeyConfigured,
    backendReady: false,
    mode: 'locked-no-backend',
  }
}

export const SUPABASE_SQL_BLUEPRINT = `-- ভবিষ্যৎ Supabase নিরাপদ অ্যাডমিন রোল ও RLS স্কিমা (উদাহরণ)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user', 'moderator', 'admin')),
  plan text not null default 'free' check (plan in ('free', 'creator', 'pro')),
  credits integer not null default 10 check (credits >= 0),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- ব্যবহারকারী শুধু নিজের প্রোফাইল দেখতে পারবেন
create policy "users_read_own_profile"
  on public.profiles for select
  using (auth.uid() = id);

-- শুধুমাত্র সার্ভার-সাইড বা অ্যাডমিন রোল প্ল্যান/ক্রেডিট পরিবর্তন করতে পারবে
-- (ফ্রন্টএন্ড থেকে কখনোই সরাসরি role বা credits আপডেট দেওয়া যাবে না)`;
