import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Konfigurasi Supabase belum lengkap. Periksa file .env.local.'
  );
}

if (!supabasePublishableKey.startsWith('sb_publishable_')) {
  throw new Error(
    'Gunakan Publishable key Supabase yang diawali sb_publishable_.'
  );
}

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);