import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
const providerFlag = (import.meta.env.VITE_DATA_PROVIDER || '').trim().toLowerCase();

export const isSupabaseConfigured =
  Boolean(supabaseUrl && supabaseAnonKey) && providerFlag !== 'local';

export const SUPABASE_BUCKET =
  (import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'vehicle-media').trim();

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
