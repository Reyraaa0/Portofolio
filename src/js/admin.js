import {
  clearRuntimeSupabaseConfig,
  getSupabase,
  isSupabaseConfigured,
  setRuntimeSupabaseConfig,
} from './supabaseClient.js';
import {
  deleteActivity,
  deleteCertificate,
  deleteProject,
  saveActivity,
  saveCertificate,
  saveProject,
  uploadMediaFile,
  upsertProfile,
} from './dataService.js';
import { escapeHtml, openModal, showToast } from './render.js';

// SHA-256 hash of default secret passcode (customizable via VITE_ADMIN_PASSCODE in .env)
const DEFAULT_GATE_HASH = 'c56db8e216256ce0e0fb90936ea7b2e0ccf3955d1866023dbfb40b1ae2e34b76';

async function sha256Hex(text) {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Pure-JS SHA-256 fallback for non-HTTPS LAN origins
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bytes = new TextEncoder().encode(text);
  const bitLen = bytes.length * 8;
  const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, bitLen >>> 0, false);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000), false);
  const rrot = (v, n) => (v >>> n) | (v << (32 - n));
  const w = new Uint32Array(64);
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rrot(w[i - 15], 7) ^ rrot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rrot(w[i - 2], 17) ^ rrot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rrot(e, 6) ^ rrot(e, 11) ^ rrot(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rrot(a, 2) ^ rrot(a, 13) ^ rrot(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

export function initAdminConsole({ getData, onRefresh }) {
  const gateView = document.getElementById('admin-gate-view');
  const setupView = document.getElementById('admin-setup-view');
  const dashView = document.getElementById('admin-dashboard-view');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const configBtn = document.getElementById('admin-config-btn');

  let gateUnlocked = false;
  let forceSetup = false;

  async function syncAdminView() {
    gateView.classList.add('hidden');
    setupView.classList.add('hidden');
    dashView.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    configBtn?.classList.add('hidden');

    if (!gateUnlocked) {
      gateView.classList.remove('hidden');
      setTimeout(() => document.getElementById('gate-passcode')?.focus(), 80);
      return;
    }

    logoutBtn.classList.remove('hidden');

    if (!isSupabaseConfigured() || forceSetup) {
      setupView.classList.remove('hidden');
      return;
    }

    configBtn?.classList.remove('hidden');
    dashView.classList.remove('hidden');
    populateAdminLists();
    populateProfileForm();
  }

  function openAdmin() {
    forceSetup = false;
    openModal('admin-modal');
    syncAdminView();
  }

  configBtn?.addEventListener('click', () => {
    forceSetup = true;
    syncAdminView();
  });

  // Stealth Trigger 1: Invisible bottom-right corner button (triple-click within 1.4s)
  let cornerClicks = 0;
  let cornerTimer = null;
  document.getElementById('stealth-admin-trigger')?.addEventListener('click', () => {
    cornerClicks++;
    clearTimeout(cornerTimer);
    if (cornerClicks >= 3) {
      cornerClicks = 0;
      openAdmin();
      return;
    }
    cornerTimer = setTimeout(() => {
      cornerClicks = 0;
    }, 1400);
  });

  // Stealth Trigger 2: Click footer "SYS" text 5x rapidly within 2s
  let sysClicks = 0;
  let sysTimer = null;
  document.getElementById('secret-sys-node')?.addEventListener('click', () => {
    sysClicks++;
    clearTimeout(sysTimer);
    if (sysClicks >= 5) {
      sysClicks = 0;
      openAdmin();
      return;
    }
    sysTimer = setTimeout(() => {
      sysClicks = 0;
    }, 2000);
  });

  // Stealth Trigger 3: Keyboard shortcut Ctrl+Shift+L (or Cmd+Shift+L)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      openAdmin();
    }
  });

  // Passcode gate submission
  document.getElementById('admin-gate-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('gate-passcode');
    const errEl = document.getElementById('gate-error');
    const entered = input.value;
    errEl.textContent = '';

    const customPass = import.meta.env.VITE_ADMIN_PASSCODE?.trim();
    const expectedHash = customPass ? await sha256Hex(customPass) : DEFAULT_GATE_HASH;
    const enteredHash = await sha256Hex(entered);

    if (enteredHash !== expectedHash) {
      errEl.textContent = 'Password akses salah.';
      input.value = '';
      input.focus();
      return;
    }

    gateUnlocked = true;
    input.value = '';
    showToast('Akses Console dibuka.');
    await syncAdminView();
  });

  // Runtime Supabase configuration form
  document.getElementById('supabase-runtime-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = document.getElementById('rt-supa-url').value.trim();
    const key = document.getElementById('rt-supa-key').value.trim();
    if (!url || !key) return;
    setRuntimeSupabaseConfig(url, key);
    forceSetup = false;
    showToast('Supabase terhubung! Masuk ke dashboard.');
    await onRefresh();
    await syncAdminView();
  });

  document.getElementById('rt-supa-clear')?.addEventListener('click', async () => {
    clearRuntimeSupabaseConfig();
    forceSetup = false;
    showToast('Kembali ke Demo Preview Mode.');
    await onRefresh();
    await syncAdminView();
  });

  // Lock console (no email/Supabase Auth required)
  logoutBtn?.addEventListener('click', async () => {
    gateUnlocked = false;
    forceSetup = false;
    showToast('Console dikunci.');
    await syncAdminView();
  });

  // Tabs switching
  document.querySelectorAll('.admin-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.admin-tab-pane').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab)?.classList.add('active');
    });
  });

  // Populate Admin Lists
  function populateAdminLists() {
    const { certificates, activities, projects } = getData();

    // Certificates list
    const certListEl = document.getElementById('admin-certs-list');
    certListEl.innerHTML = certificates.length
      ? certificates
          .map(
            (c) => `
          <div class="admin-item-row">
            <div class="admin-item-info">
              <strong>${escapeHtml(c.title)}</strong>
              <span>${escapeHtml(c.issuer)} · ${escapeHtml(c.category)}</span>
            </div>
            <div class="admin-item-btns">
              <button class="btn btn-ghost btn-sm" data-edit-cert="${escapeHtml(c.id)}" type="button">Edit</button>
              <button class="btn btn-danger btn-sm" data-del-cert="${escapeHtml(c.id)}" type="button">Hapus</button>
            </div>
          </div>`
          )
          .join('')
      : `<div class="empty-state">Belum ada sertifikat di database.</div>`;

    certListEl.querySelectorAll('[data-edit-cert]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = certificates.find((x) => String(x.id) === btn.dataset.editCert);
        if (!item) return;
        document.getElementById('cert-form-heading').textContent = 'Edit Sertifikat';
        document.getElementById('cert-id').value = item.id;
        document.getElementById('cert-existing-image').value = item.image_url || '';
        document.getElementById('cert-title').value = item.title || '';
        document.getElementById('cert-issuer').value = item.issuer || '';
        document.getElementById('cert-category').value = item.category || '';
        document.getElementById('cert-date').value = item.issued_date || '';
        document.getElementById('cert-desc').value = item.description || '';
        document.getElementById('cert-featured').checked = Boolean(item.featured);
      });
    });

    certListEl.querySelectorAll('[data-del-cert]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Hapus sertifikat ini?')) return;
        try {
          await deleteCertificate(btn.dataset.delCert);
          showToast('Sertifikat dihapus.');
          await onRefresh();
          populateAdminLists();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    // Activities list
    const actListEl = document.getElementById('admin-activities-list');
    actListEl.innerHTML = activities.length
      ? activities
          .map(
            (a) => `
          <div class="admin-item-row">
            <div class="admin-item-info">
              <strong>${escapeHtml(a.title)}</strong>
              <span>${escapeHtml(a.category)} · ${escapeHtml(a.event_date || '')}</span>
            </div>
            <div class="admin-item-btns">
              <button class="btn btn-ghost btn-sm" data-edit-act="${escapeHtml(a.id)}" type="button">Edit</button>
              <button class="btn btn-danger btn-sm" data-del-act="${escapeHtml(a.id)}" type="button">Hapus</button>
            </div>
          </div>`
          )
          .join('')
      : `<div class="empty-state">Belum ada foto kegiatan di database.</div>`;

    actListEl.querySelectorAll('[data-edit-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = activities.find((x) => String(x.id) === btn.dataset.editAct);
        if (!item) return;
        document.getElementById('activity-form-heading').textContent = 'Edit Foto Kegiatan';
        document.getElementById('act-id').value = item.id;
        document.getElementById('act-existing-image').value = item.image_url || '';
        document.getElementById('act-title').value = item.title || '';
        document.getElementById('act-category').value = item.category || '';
        document.getElementById('act-date').value = item.event_date || '';
        document.getElementById('act-location').value = item.location || '';
        document.getElementById('act-tags').value = Array.isArray(item.tags) ? item.tags.join(', ') : '';
        document.getElementById('act-desc').value = item.description || '';
      });
    });

    actListEl.querySelectorAll('[data-del-act]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Hapus foto kegiatan ini?')) return;
        try {
          await deleteActivity(btn.dataset.delAct);
          showToast('Kegiatan dihapus.');
          await onRefresh();
          populateAdminLists();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    // Projects list
    const projListEl = document.getElementById('admin-projects-list');
    projListEl.innerHTML = projects.length
      ? projects
          .map(
            (p) => `
          <div class="admin-item-row">
            <div class="admin-item-info">
              <strong>${escapeHtml(p.title)}</strong>
              <span>${escapeHtml(p.status || 'Active')}</span>
            </div>
            <div class="admin-item-btns">
              <button class="btn btn-ghost btn-sm" data-edit-proj="${escapeHtml(p.id)}" type="button">Edit</button>
              <button class="btn btn-danger btn-sm" data-del-proj="${escapeHtml(p.id)}" type="button">Hapus</button>
            </div>
          </div>`
          )
          .join('')
      : `<div class="empty-state">Belum ada proyek di database.</div>`;

    projListEl.querySelectorAll('[data-edit-proj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = projects.find((x) => String(x.id) === btn.dataset.editProj);
        if (!item) return;
        document.getElementById('project-form-heading').textContent = 'Edit Proyek';
        document.getElementById('proj-id').value = item.id;
        document.getElementById('proj-title').value = item.title || '';
        document.getElementById('proj-status').value = item.status || 'Active';
        document.getElementById('proj-stack').value = Array.isArray(item.tech_stack) ? item.tech_stack.join(', ') : '';
        document.getElementById('proj-repo').value = item.repo_url || '';
        document.getElementById('proj-live').value = item.live_url || '';
        document.getElementById('proj-desc').value = item.description || '';
      });
    });

    projListEl.querySelectorAll('[data-del-proj]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Hapus proyek ini?')) return;
        try {
          await deleteProject(btn.dataset.delProj);
          showToast('Proyek dihapus.');
          await onRefresh();
          populateAdminLists();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  function populateProfileForm() {
    const { profile } = getData();
    document.getElementById('prof-name').value = profile.name || '';
    document.getElementById('prof-role').value = profile.role_title || '';
    document.getElementById('prof-tagline').value = profile.tagline || '';
    document.getElementById('prof-bio').value = profile.bio || '';
    document.getElementById('prof-location').value = profile.location || '';
    document.getElementById('prof-email').value = profile.email || '';
    document.getElementById('prof-github').value = profile.github_url || '';
    document.getElementById('prof-linkedin').value = profile.linkedin_url || '';
    const stackList = Array.isArray(profile.skills)
      ? profile.skills.map((s) => (typeof s === 'string' ? s : s?.name || '')).filter(Boolean)
      : [];
    document.getElementById('prof-skills').value = stackList.join(', ');
  }

  // Form submissions
  function resetCertForm() {
    document.getElementById('cert-form').reset();
    document.getElementById('cert-id').value = '';
    document.getElementById('cert-existing-image').value = '';
    document.getElementById('cert-form-heading').textContent = 'Tambah Sertifikat Baru';
  }
  document.getElementById('cert-form-reset')?.addEventListener('click', resetCertForm);

  document.getElementById('cert-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const id = document.getElementById('cert-id').value || null;
      const fileInput = document.getElementById('cert-image-file');
      let imageUrl = document.getElementById('cert-existing-image').value.trim();

      if (fileInput.files?.[0]) {
        showToast('Mengunggah gambar sertifikat...');
        imageUrl = await uploadMediaFile(fileInput.files[0], 'certificates');
      }

      await saveCertificate(
        {
          title: document.getElementById('cert-title').value.trim(),
          issuer: document.getElementById('cert-issuer').value.trim(),
          category: document.getElementById('cert-category').value.trim() || 'Engineering',
          issued_date: document.getElementById('cert-date').value || null,
          image_url: imageUrl || null,
          description: document.getElementById('cert-desc').value.trim() || null,
          featured: document.getElementById('cert-featured').checked,
        },
        id
      );

      showToast(id ? 'Sertifikat diperbarui!' : 'Sertifikat ditambahkan!');
      resetCertForm();
      await onRefresh();
      populateAdminLists();
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan sertifikat.', true);
    }
  });

  function resetActivityForm() {
    document.getElementById('activity-form').reset();
    document.getElementById('act-id').value = '';
    document.getElementById('act-existing-image').value = '';
    document.getElementById('activity-form-heading').textContent = 'Tambah Foto Kegiatan';
  }
  document.getElementById('act-form-reset')?.addEventListener('click', resetActivityForm);

  document.getElementById('activity-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const id = document.getElementById('act-id').value || null;
      const fileInput = document.getElementById('act-image-file');
      let imageUrl = document.getElementById('act-existing-image').value.trim();

      if (fileInput.files?.[0]) {
        showToast('Mengunggah foto kegiatan...');
        imageUrl = await uploadMediaFile(fileInput.files[0], 'activities');
      }
      if (!imageUrl) {
        throw new Error('Silakan pilih file foto kegiatan untuk diupload.');
      }

      const tagsRaw = document.getElementById('act-tags').value;
      const tags = tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await saveActivity(
        {
          title: document.getElementById('act-title').value.trim(),
          category: document.getElementById('act-category').value.trim() || 'Event',
          event_date: document.getElementById('act-date').value || null,
          location: document.getElementById('act-location').value.trim() || null,
          image_url: imageUrl,
          tags,
          description: document.getElementById('act-desc').value.trim() || null,
        },
        id
      );

      showToast(id ? 'Kegiatan diperbarui!' : 'Foto kegiatan ditambahkan!');
      resetActivityForm();
      await onRefresh();
      populateAdminLists();
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan kegiatan.', true);
    }
  });

  function resetProjectForm() {
    document.getElementById('project-form').reset();
    document.getElementById('proj-id').value = '';
    document.getElementById('project-form-heading').textContent = 'Tambah Proyek Tech';
  }
  document.getElementById('proj-form-reset')?.addEventListener('click', resetProjectForm);

  document.getElementById('project-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const id = document.getElementById('proj-id').value || null;
      const stack = document
        .getElementById('proj-stack')
        .value.split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await saveProject(
        {
          title: document.getElementById('proj-title').value.trim(),
          status: document.getElementById('proj-status').value.trim() || 'Active',
          tech_stack: stack,
          repo_url: document.getElementById('proj-repo').value.trim() || null,
          live_url: document.getElementById('proj-live').value.trim() || null,
          description: document.getElementById('proj-desc').value.trim() || null,
        },
        id
      );

      showToast(id ? 'Proyek diperbarui!' : 'Proyek ditambahkan!');
      resetProjectForm();
      await onRefresh();
      populateAdminLists();
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan proyek.', true);
    }
  });

  document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const rawSkills = document.getElementById('prof-skills').value.trim();
      const skills = rawSkills
        ? rawSkills.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      const payload = {
        name: document.getElementById('prof-name').value.trim(),
        role_title: document.getElementById('prof-role').value.trim(),
        tagline: document.getElementById('prof-tagline').value.trim(),
        bio: document.getElementById('prof-bio').value.trim(),
        location: document.getElementById('prof-location').value.trim(),
        email: document.getElementById('prof-email').value.trim() || null,
        github_url: document.getElementById('prof-github').value.trim() || null,
        linkedin_url: document.getElementById('prof-linkedin').value.trim() || null,
        skills,
      };

      const avatarFile = document.getElementById('prof-avatar-file').files?.[0];
      if (avatarFile) {
        showToast('Mengunggah avatar...');
        payload.avatar_url = await uploadMediaFile(avatarFile, 'avatars');
      }

      await upsertProfile(payload);
      showToast('Profil berhasil diperbarui!');
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Gagal update profil.', true);
    }
  });
}

