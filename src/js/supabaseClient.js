import { createClient } from '@supabase/supabase-js';

const LS_URL_KEY = 'reyra_supabase_url';
const LS_ANON_KEY = 'reyra_supabase_anon_key';

let clientInstance = null;

export function getSupabaseConfig() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (envUrl && envKey) {
    return { url: envUrl, key: envKey, source: 'env' };
  }

  const localUrl = localStorage.getItem(LS_URL_KEY)?.trim();
  const localKey = localStorage.getItem(LS_ANON_KEY)?.trim();

  if (localUrl && localKey) {
    return { url: localUrl, key: localKey, source: 'runtime' };
  }

  return { url: '', key: '', source: 'none' };
}

export function isSupabaseConfigured() {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key);
}

export function getSupabase() {
  if (clientInstance) return clientInstance;
  const { url, key } = getSupabaseConfig();
  if (!url || !key) return null;

  clientInstance = createClient(url, key);
  return clientInstance;
}

export function setRuntimeSupabaseConfig(url, key) {
  localStorage.setItem(LS_URL_KEY, url.trim());
  localStorage.setItem(LS_ANON_KEY, key.trim());
  clientInstance = createClient(url.trim(), key.trim());
  return clientInstance;
}

export function clearRuntimeSupabaseConfig() {
  localStorage.removeItem(LS_URL_KEY);
  localStorage.removeItem(LS_ANON_KEY);
  clientInstance = null;
}

