# Reyra // Dark-Tech Dynamic Portfolio

Portofolio dinamis bertema **Dark Technology** dengan animasi JavaScript interaktif (HTML5 Canvas Neural Network, Cursor Spotlight, 3D Perspective Card Tilt, Cyber Text Scramble, Typewriter, Scroll Reveal) dan integrasi penuh **Supabase** (Database PostgreSQL, Authentication, dan Storage untuk upload foto kegiatan & sertifikat).

## Fitur Utama
- **Dark-Tech Telemetry UI**: Desain obsidian cyber dengan efek glassmorphism, scanline, dan glow responsif.
- **Animasi JS Interaktif** (`src/js/animations.js`):
  - Canvas neural constellation yang merespons posisi kursor.
  - 3D tilt card & holographic mouse glow tracker.
  - Cyber text scramble & typewriter role cycling.
  - Scroll progress bar, intersection reveal, dan animated counters.
- **Sertifikat Dinamis**: Filter kategori, pencarian, badge featured, dan modal detail + link verifikasi kredensial.
- **Galeri Foto Kegiatan**: Filter kategori, pencarian, dan **Interactive Lightbox** (navigasi keyboard `←` / `→` / `Esc`).
- **Stealth Admin Console (Supabase CMS)**: Tidak ada tombol admin di halaman publik. Buka secara rahasia (klik 3x sudut kanan paling bawah, klik 5x tulisan `SYS` di footer, atau tekan `Ctrl + Shift + L`) lalu masukkan secret password (`REYRA-CYBER-2026!`) untuk langsung masuk mengelola sertifikat, foto kegiatan, proyek, dan profil tanpa perlu login email.
- **Demo Mode Otomatis**: Tetap langsung bisa dibuka dan dipreview meskipun kredensial Supabase belum diisi.

---

## Cara Menjalankan di Lokal

1. Install dependencies (jika belum):
   ```bash
   npm install
   ```
2. Jalankan development server:
   ```bash
   npm run dev
   ```
3. Build produksi:
   ```bash
   npm run build
   ```

---

## Setup Database & Storage Supabase

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor** di dashboard Supabase, salin seluruh isi file `supabase/schema.sql`, lalu jalankan (**Run**).
   - Script ini akan membuat tabel `profiles`, `certificates`, `activities`, `projects`, mengaktifkan Row Level Security (RLS), serta membuat bucket Storage `portfolio-media`.
3. Salin `.env.example` menjadi `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
   VITE_ADMIN_PASSCODE=REYRA-CYBER-2026!
   ```
   *(Atau bisa juga langsung menghubungkan URL & Anon Key lewat menu **Admin Console** tersembunyi tanpa restart server.)*

