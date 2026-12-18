import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export function validateSupabaseConfig(url, key) {
  const missing = [];
  if (!url || url === 'your_supabase_project_url') {
    missing.push('VITE_SUPABASE_URL');
  }
  if (!key || key === 'your_supabase_publishable_key') {
    missing.push('VITE_SUPABASE_PUBLISHABLE_KEY');
  }
  if (missing.length > 0) {
    throw new Error(
      `Missing or placeholder Supabase environment variable(s): ${missing.join(', ')}. ` +
        'Copy .env.example to .env and provide your Supabase project URL and publishable key.'
    );
  }
}

validateSupabaseConfig(supabaseUrl, supabasePublishableKey);

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
