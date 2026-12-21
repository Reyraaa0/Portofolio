import { getSupabase, isSupabaseConfigured } from './supabaseClient.js';
import {
  DEMO_ACTIVITIES,
  DEMO_CERTIFICATES,
  DEMO_PROFILE,
  DEMO_PROJECTS,
} from './demoData.js';

const STORAGE_BUCKET = 'portfolio-media';

export async function fetchPortfolioData() {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured()) {
    return {
      mode: 'demo',
      profile: DEMO_PROFILE,
      certificates: DEMO_CERTIFICATES,
      activities: DEMO_ACTIVITIES,
      projects: DEMO_PROJECTS,
    };
  }

  try {
    const [profRes, certRes, actRes, projRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('slug', 'main').maybeSingle(),
      supabase.from('certificates').select('*').order('issued_date', { ascending: false, nullsFirst: false }),
      supabase.from('activities').select('*').order('event_date', { ascending: false, nullsFirst: false }),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
    ]);

    const hasError = profRes.error || certRes.error || actRes.error || projRes.error;
    if (hasError) {
      throw new Error(
        profRes.error?.message ||
          certRes.error?.message ||
          actRes.error?.message ||
          projRes.error?.message
      );
    }

    return {
      mode: 'live',
      profile: profRes.data || DEMO_PROFILE,
      certificates: certRes.data || [],
      activities: actRes.data || [],
      projects: projRes.data || [],
    };
  } catch (err) {
    console.warn('[Supabase] Gagal memuat data, fallback ke demo:', err.message);
    return {
      mode: 'error',
      error: err.message,
      profile: DEMO_PROFILE,
      certificates: DEMO_CERTIFICATES,
      activities: DEMO_ACTIVITIES,
      projects: DEMO_PROJECTS,
    };
  }
}

export async function uploadMediaFile(file, folder = 'uploads') {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `${folder}/${safeName}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

export async function saveCertificate(payload, id = null) {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase belum terhubung.');
  if (id) {
    const { error } = await supabase.from('certificates').update(payload).eq('id', id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('certificates').insert(payload);
    if (error) throw error;
  }
}

export async function deleteCertificate(id) {
  const supabase = getSupabase();
  const { error } = await supabase.from('certificates').delete().eq('id', id);
  if (error) throw error;
}

export async function saveActivity(payload, id = null) {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase belum terhubung.');
  if (id) {
    const { error } = await supabase.from('activities').update(payload).eq('id', id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('activities').insert(payload);
    if (error) throw error;
  }
}

export async function deleteActivity(id) {
  const supabase = getSupabase();
  const { error } = await supabase.from('activities').delete().eq('id', id);
  if (error) throw error;
}

export async function saveProject(payload, id = null) {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase belum terhubung.');
  if (id) {
    const { error } = await supabase.from('projects').update(payload).eq('id', id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('projects').insert(payload);
    if (error) throw error;
  }
}

export async function deleteProject(id) {
  const supabase = getSupabase();
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

export async function upsertProfile(payload) {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase belum terhubung.');
  const { error } = await supabase
    .from('profiles')
    .upsert({ slug: 'main', ...payload, updated_at: new Date().toISOString() }, { onConflict: 'slug' });
  if (error) throw error;
}

