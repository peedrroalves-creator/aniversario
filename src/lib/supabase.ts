import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isValidSupabaseUrl = (value?: string): value is string => {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes('YOUR_PROJECT_ID')) return false;
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
};

const isValidSupabaseKey = (value?: string): value is string => {
  if (!value) return false;
  const trimmed = value.trim();
  return Boolean(trimmed && !trimmed.includes('YOUR_SUPABASE_ANON_KEY'));
};

export const isSupabaseConfigured =
  isValidSupabaseUrl(rawUrl) && isValidSupabaseKey(rawAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl!.trim(), rawAnonKey!.trim())
  : null;
