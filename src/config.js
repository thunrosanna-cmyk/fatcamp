// Publika Supabase-uppgifter (anon-nyckeln är gjord för att ligga i appen; säkerheten sköts av RLS-regler).
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || '';
export const hasBackend = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
