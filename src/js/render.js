import {
  animateCounter,
  observeReveals,
  scrambleText,
  startRoleTypewriter,
} from './animations.js';
import { mountKineticCarousel } from './carousel.js';
import { resolveTechLogo } from './techIcons.js';

export function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeUrl(url, fallback = '#') {
  if (!url) return fallback;
  const trimmed = String(url).trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('mailto:') ||
    trimmed === '#'
  ) {
    return trimmed;
  }
  return fallback;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return escapeHtml(dateStr);
  return dt.toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function showToast(message, isError = false) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${isError ? 'error' : ''}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 250);
  }, 3400);
}

export function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('open');
  el.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

export function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  el.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.modal-backdrop.open')) {
    document.body.style.overflow = '';
  }
}

export function renderStatusBadge(mode) {
  const pill = document.getElementById('db-status-pill');
  const text = document.getElementById('db-status-text');
  const holoLabel = document.getElementById('holo-db-label');
  if (!pill || !text) return;

  pill.classList.remove('live', 'demo');
  if (mode === 'live') {
    pill.classList.add('live');
    text.textContent = 'SUPABASE LIVE';
    if (holoLabel) holoLabel.textContent = 'Supabase Connected';
  } else if (mode === 'error') {
    text.textContent = 'SYNC FALLBACK';
    if (holoLabel) holoLabel.textContent = 'Fallback Mode';
  } else {
    pill.classList.add('demo');
    text.textContent = 'DEMO PREVIEW';
    if (holoLabel) holoLabel.textContent = 'Demo Dataset';
  }
}

export function renderProfile(profile, counts) {
  const name = profile.name || 'Reyra';
  const navBrand = document.getElementById('nav-brand-name');
  const heroName = document.getElementById('hero-name');
  const heroRole = document.getElementById('hero-role');
  const heroTagline = document.getElementById('hero-tagline');
  const heroLocBadge = document.getElementById('hero-location-badge');
  const heroLocation = document.getElementById('hero-location');
  const heroAvatar = document.getElementById('hero-avatar');
  const socialsWrap = document.getElementById('hero-socials');

  if (navBrand) navBrand.textContent = name;
  if (heroName) scrambleText(heroName, name);
  startRoleTypewriter(profile.role_title);
  if (heroTagline) {
    const bioText = profile.bio || profile.tagline || '';
    const paragraphs = String(bioText)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    heroTagline.innerHTML = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
  }
  const avatarSrc = safeUrl(profile.avatar_url, '/assets/media/profile/brahma-profile.jpg');
  if (heroLocBadge) heroLocBadge.textContent = profile.location || 'Indonesia';
  if (heroLocation) heroLocation.textContent = profile.location || 'Indonesia';
  if (heroAvatar) heroAvatar.src = avatarSrc;

  animateCounter(document.getElementById('stat-certs'), counts.certs);
  animateCounter(document.getElementById('stat-activities'), counts.activities);

  if (socialsWrap) {
    const links = [
      profile.github_url && { label: 'GitHub', url: profile.github_url },
      profile.linkedin_url && { label: 'LinkedIn', url: profile.linkedin_url },
      profile.instagram_url && { label: 'Instagram', url: profile.instagram_url },
      profile.email && { label: 'Email', url: `mailto:${profile.email}` },
    ].filter(Boolean);

    socialsWrap.innerHTML = links
      .map(
        (item) =>
          `<a class="social-chip" href="${escapeHtml(safeUrl(item.url))}" target="${
            item.url.startsWith('mailto:') ? '_self' : '_blank'
          }" rel="noopener noreferrer">${escapeHtml(item.label)} ↗</a>`
      )
      .join('');
  }

  renderSkills(Array.isArray(profile.skills) ? profile.skills : []);
}

export function renderSkills(skills) {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;
  if (!skills.length) {
    grid.innerHTML = `<div class="empty-state">Belum ada data tech stack.</div>`;
    return;
  }

  grid.innerHTML = skills
    .map((s) => {
      const label = typeof s === 'string' ? s : s?.name || '';
      const logo = resolveTechLogo(label);
      return `
        <div class="tech-icon-tile reveal" title="${escapeHtml(logo.name)}">
          <div class="tech-icon-svg">${logo.svg}</div>
          <span class="tech-icon-name">${escapeHtml(logo.name)}</span>
        </div>
      `;
    })
    .join('');

  observeReveals();
}

export function renderShowcase(certificates, projects, state, onOpenItem) {
  const filtersEl = document.getElementById('showcase-filters');
  const grid = document.getElementById('showcase-grid');
  if (!filtersEl || !grid) return;

  const unified = [
    ...certificates.map((c) => ({
      uid: `cert-${c.id}`,
      kind: 'Sertifikat',
      category: c.category || 'Engineering',
      title: c.title || '',
      subtitle: c.issuer || '',
      date: formatDate(c.issued_date),
      image_url: safeUrl(c.image_url, '/assets/media/certificates/youthchamp-2026-essay.png'),
      description: c.description || 'Sertifikasi kompetensi profesional.',
      featured: Boolean(c.featured),
      tags: [],
      repo_url: null,
      live_url: null,
    })),
    ...projects.map((p) => ({
      uid: `proj-${p.id}`,
      kind: 'Project',
      category: p.status || 'Build',
      title: p.title || '',
      subtitle: (Array.isArray(p.tech_stack) ? p.tech_stack.slice(0, 3).join(' · ') : '') || 'Tech Project',
      date: p.status || 'Active',
      image_url: safeUrl(p.image_url, '/assets/media/activities/cetak-lagi-website.png'),
      description: p.description || '',
      featured: false,
      tags: Array.isArray(p.tech_stack) ? p.tech_stack : [],
      repo_url: p.repo_url || null,
      live_url: p.live_url || null,
    })),
  ];

  const filterOptions = ['Semua', ...new Set(certificates.map((c) => c.category || 'Engineering'))];
  filtersEl.innerHTML = filterOptions
    .map(
      (opt) => `
      <button class="filter-pill ${state.showcaseFilter === opt ? 'active' : ''}" data-showcase-cat="${escapeHtml(opt)}" type="button">
        ${escapeHtml(opt)}
      </button>`
    )
    .join('');

  const q = state.showcaseSearch.trim().toLowerCase();
  const filtered = unified.filter((item) => {
    const matchType = state.showcaseFilter === 'Semua' || item.category === state.showcaseFilter;
    const matchQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchType && matchQ;
  });

  const shell = document.getElementById('showcase-carousel-shell');
  const viewport = document.getElementById('showcase-viewport');
  const prevBtn = document.getElementById('showcase-prev');
  const nextBtn = document.getElementById('showcase-next');

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">Tidak ada sertifikat atau project yang cocok.</div>`;
    mountKineticCarousel({ shellEl: shell, viewportEl: viewport, trackEl: grid, prevBtn, nextBtn });
    return;
  }

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="cert-card reveal" data-showcase-uid="${escapeHtml(item.uid)}" tabindex="0" role="button">
        <div class="cert-thumb-wrap">
          <img class="cert-thumb" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          ${item.featured ? `<span class="cert-featured-ribbon">★ FEATURED</span>` : ''}
        </div>
        <div class="cert-body">
          <div class="cert-meta-row">
            <span class="badge ${item.kind === 'Project' ? 'badge-violet' : 'badge-cyan'}">${escapeHtml(item.kind)} · ${escapeHtml(item.category)}</span>
            <span class="cert-date">${escapeHtml(item.date)}</span>
          </div>
          <h3 class="cert-title">${escapeHtml(item.title)}</h3>
          <p class="cert-issuer">${escapeHtml(item.subtitle)}</p>
          <div class="cert-footer">
            <span>${item.kind === 'Project' ? 'Lihat Project' : 'Lihat Sertifikat'}</span>
            <span>Detail →</span>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  grid.onclick = (e) => {
    const card = e.target.closest('.cert-card');
    if (!card) return;
    const found = filtered.find((x) => x.uid === card.dataset.showcaseUid);
    if (found) onOpenItem(found);
  };
  grid.onkeydown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.cert-card');
    if (!card) return;
    e.preventDefault();
    const found = filtered.find((x) => x.uid === card.dataset.showcaseUid);
    if (found) onOpenItem(found);
  };

  mountKineticCarousel({
    shellEl: shell,
    viewportEl: viewport,
    trackEl: grid,
    prevBtn,
    nextBtn,
    direction: -1,
    speed: 36,
  });

  observeReveals();
}

export function openShowcaseModal(item) {
  document.getElementById('cert-modal-img').src = item.image_url;
  document.getElementById('cert-modal-category').textContent = `${item.kind} · ${item.category}`;
  document.getElementById('cert-modal-title').textContent = item.title;
  document.getElementById('cert-modal-issuer').textContent = item.subtitle;
  document.getElementById('cert-modal-meta-label').textContent =
    item.kind === 'Project' ? 'Status:' : 'Tanggal Terbit:';
  document.getElementById('cert-modal-date').textContent = item.date;
  document.getElementById('cert-modal-desc').textContent = item.description;

  const tagsEl = document.getElementById('cert-modal-tags');
  if (tagsEl) {
    tagsEl.innerHTML = (item.tags || [])
      .map((t) => `<span class="tag-item">${escapeHtml(t)}</span>`)
      .join('');
  }

  const linksEl = document.getElementById('cert-modal-links');
  if (linksEl) {
    const btns = [];
    if (item.repo_url && item.repo_url !== '#') {
      btns.push(
        `<a href="${escapeHtml(safeUrl(item.repo_url))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Source Code ↗</a>`
      );
    }
    if (item.live_url && item.live_url !== '#') {
      btns.push(
        `<a href="${escapeHtml(safeUrl(item.live_url))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Live Demo ↗</a>`
      );
    }
    linksEl.innerHTML = btns.join('');
  }

  openModal('cert-modal');
}

export function renderActivities(activities, projects, state, onOpenLightbox) {
  const filtersEl = document.getElementById('activity-filters');
  const grid = document.getElementById('activities-grid');
  if (!filtersEl || !grid) return;

  const projectItems = (projects || []).map((p) => ({
    id: `proj-${p.id}`,
    title: p.title || '',
    category: 'Project',
    event_date: p.status || 'Active',
    location: (Array.isArray(p.tech_stack) ? p.tech_stack.slice(0, 3).join(' · ') : '') || 'Tech Project',
    image_url: safeUrl(p.image_url, '/assets/media/activities/cetak-lagi-website.png'),
    tags: Array.isArray(p.tech_stack) ? p.tech_stack : ['Project'],
    description: p.description || '',
  }));

  const combined = [...projectItems, ...activities];

  const categories = ['Semua', ...new Set(combined.map((a) => a.category || 'Event'))];
  filtersEl.innerHTML = categories
    .map(
      (cat) => `
      <button class="filter-pill ${state.activityCategory === cat ? 'active' : ''}" data-act-cat="${escapeHtml(cat)}" type="button">
        ${escapeHtml(cat)}
      </button>`
    )
    .join('');

  const q = state.activitySearch.trim().toLowerCase();
  const filtered = combined.filter((a) => {
    const matchCat = state.activityCategory === 'Semua' || (a.category || 'Event') === state.activityCategory;
    const matchQ =
      !q ||
      (a.title || '').toLowerCase().includes(q) ||
      (a.location || '').toLowerCase().includes(q) ||
      (a.description || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const actShell = document.getElementById('activities-carousel-shell');
  const actViewport = document.getElementById('activities-viewport');
  const actPrev = document.getElementById('activities-prev');
  const actNext = document.getElementById('activities-next');

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">Tidak ada foto kegiatan yang cocok dengan filter saat ini.</div>`;
    mountKineticCarousel({ shellEl: actShell, viewportEl: actViewport, trackEl: grid, prevBtn: actPrev, nextBtn: actNext });
    return;
  }

  grid.innerHTML = filtered
    .map(
      (act, idx) => `
      <article class="activity-card reveal" data-act-index="${idx}" tabindex="0" role="button">
        <img class="activity-img" src="${escapeHtml(safeUrl(act.image_url, '/assets/media/activities/cetak-lagi-website.png'))}" alt="${escapeHtml(act.title)}" loading="lazy" />
        <div class="activity-overlay">
          <div class="activity-top">
            <span class="badge ${act.category === 'Project' ? 'badge-violet' : 'badge-teal'}">${escapeHtml(act.category || 'Event')}</span>
            <span class="activity-date-pill">${formatDate(act.event_date)}</span>
          </div>
          <div>
            <h3 class="activity-title">${escapeHtml(act.title)}</h3>
            <p class="activity-loc">${escapeHtml(act.location || 'Indonesia')}</p>
            <div class="tag-list">
              ${(Array.isArray(act.tags) ? act.tags.slice(0, 3) : [])
                .map((tag) => `<span class="tag-item">#${escapeHtml(tag)}</span>`)
                .join('')}
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  grid.onclick = (e) => {
    const card = e.target.closest('.activity-card');
    if (!card) return;
    onOpenLightbox(filtered, Number(card.dataset.actIndex));
  };
  grid.onkeydown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.activity-card');
    if (!card) return;
    e.preventDefault();
    onOpenLightbox(filtered, Number(card.dataset.actIndex));
  };

  mountKineticCarousel({
    shellEl: actShell,
    viewportEl: actViewport,
    trackEl: grid,
    prevBtn: actPrev,
    nextBtn: actNext,
    direction: 1,
    speed: 34,
  });

  observeReveals();
}

export function renderLightboxItem(item) {
  if (!item) return;
  document.getElementById('lightbox-img').src = safeUrl(item.image_url, '/assets/media/activities/cetak-lagi-website.png');
  document.getElementById('lightbox-category').textContent = item.category || 'Event';
  document.getElementById('lightbox-date').textContent = formatDate(item.event_date);
  document.getElementById('lightbox-location').textContent = item.location || '—';
  document.getElementById('lightbox-title').textContent = item.title || '';
  document.getElementById('lightbox-desc').textContent = item.description || '';
  const tags = Array.isArray(item.tags) ? item.tags : [];
  document.getElementById('lightbox-tags').innerHTML = tags
    .map((t) => `<span class="tag-item">#${escapeHtml(t)}</span>`)
    .join('');
}

