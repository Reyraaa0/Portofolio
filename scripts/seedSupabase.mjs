import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { DEMO_PROFILE, DEMO_CERTIFICATES, DEMO_ACTIVITIES } from '../src/js/demoData.js';

function loadEnv() {
  const envPath = path.resolve('.env');
  if (!fs.existsSync(envPath)) {
    throw new Error('.env file not found');
  }
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    env[key] = val;
  }
  return env;
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

async function uploadLocalAsset(supabase, localUrl, folder) {
  const relPath = localUrl.replace(/^\//, '');
  const fullPath = path.resolve('public', relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing local asset: ${fullPath}`);
  }
  const fileBuffer = fs.readFileSync(fullPath);
  const fileName = path.basename(fullPath);
  const storagePath = `${folder}/${fileName}`;

  const { error } = await supabase.storage
    .from('portfolio-media')
    .upload(storagePath, fileBuffer, {
      contentType: getMimeType(fullPath),
      upsert: true,
    });

  if (error) throw new Error(`Storage upload failed (${storagePath}): ${error.message}`);

  const { data } = supabase.storage.from('portfolio-media').getPublicUrl(storagePath);
  return data.publicUrl;
}

async function main() {
  const env = loadEnv();
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing in .env');
  }

  const supabase = createClient(url, key);

  console.log('1. Uploading profile avatar to Supabase Storage...');
  const avatarUrl = await uploadLocalAsset(supabase, DEMO_PROFILE.avatar_url, 'avatars');

  console.log('2. Upserting profile row...');
  const { error: profErr } = await supabase.from('profiles').upsert(
    {
      slug: 'main',
      name: DEMO_PROFILE.name,
      role_title: DEMO_PROFILE.role_title,
      tagline: DEMO_PROFILE.tagline,
      bio: DEMO_PROFILE.bio,
      avatar_url: avatarUrl,
      location: DEMO_PROFILE.location,
      email: DEMO_PROFILE.email || null,
      github_url: DEMO_PROFILE.github_url || null,
      linkedin_url: DEMO_PROFILE.linkedin_url || null,
      instagram_url: DEMO_PROFILE.instagram_url || null,
      skills: DEMO_PROFILE.skills,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'slug' }
  );
  if (profErr) throw new Error(`Profile upsert failed: ${profErr.message}`);

  console.log('3. Uploading & seeding certificates...');
  await supabase.from('certificates').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  for (const cert of DEMO_CERTIFICATES) {
    const publicImg = await uploadLocalAsset(supabase, cert.image_url, 'certificates');
    const { error } = await supabase.from('certificates').insert({
      title: cert.title,
      issuer: cert.issuer,
      category: cert.category,
      issued_date: cert.issued_date,
      image_url: publicImg,
      description: cert.description,
      featured: cert.featured,
    });
    if (error) throw new Error(`Certificate insert failed (${cert.title}): ${error.message}`);
  }
  console.log(`   -> Inserted ${DEMO_CERTIFICATES.length} certificates.`);

  console.log('4. Uploading & seeding projects & activities...');
  await supabase.from('activities').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  for (const act of DEMO_ACTIVITIES) {
    const publicImg = await uploadLocalAsset(supabase, act.image_url, 'activities');
    const { error } = await supabase.from('activities').insert({
      title: act.title,
      category: act.category,
      event_date: act.event_date,
      location: act.location,
      image_url: publicImg,
      tags: act.tags,
      description: act.description,
    });
    if (error) throw new Error(`Activity insert failed (${act.title}): ${error.message}`);
  }
  console.log(`   -> Inserted ${DEMO_ACTIVITIES.length} activities/projects.`);

  console.log('DONE! All media & data are now live in Supabase.');
}

main().catch((err) => {
  console.error('SEED ERROR:', err.message);
  process.exit(1);
});
