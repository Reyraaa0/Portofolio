import {
  animateCounter,
  bindTiltCards,
  initMagneticButtons,
  initPointerEffects,
  initScrollSystems,
  observeReveals,
  scrambleText,
} from './animations.js';
import { fetchPortfolioData } from './dataService.js';
import { runBootSequence } from './loader.js';
import {
  closeModal,
  openModal,
  openShowcaseModal,
  renderActivities,
  renderLightboxItem,
  renderProfile,
  renderShowcase,
  renderStatusBadge,
} from './render.js';
import { initAdminConsole } from './admin.js';

let portfolioData = {
  mode: 'demo',
  profile: {},
  certificates: [],
  activities: [],
  projects: [],
};

const filterState = {
  showcaseFilter: 'Semua',
  showcaseSearch: '',
  activityCategory: 'Semua',
  activitySearch: '',
};

let lightboxState = {
  items: [],
  index: 0,
};

function openLightbox(items, index) {
  lightboxState = { items, index };
  renderLightboxItem(items[index]);
  openModal('lightbox-modal');
}

function stepLightbox(delta) {
  if (!lightboxState.items.length) return;
  const len = lightboxState.items.length;
  lightboxState.index = (lightboxState.index + delta + len) % len;
  renderLightboxItem(lightboxState.items[lightboxState.index]);
}

function renderAllSections() {
  renderStatusBadge(portfolioData.mode);
  const totalActivitiesAndProjects =
    portfolioData.activities.length + portfolioData.projects.length;
  renderProfile(portfolioData.profile, {
    certs: portfolioData.certificates.length,
    activities: totalActivitiesAndProjects,
  });
  renderShowcase(
    portfolioData.certificates,
    [],
    filterState,
    openShowcaseModal
  );
  renderActivities(
    portfolioData.activities,
    portfolioData.projects,
    filterState,
    openLightbox
  );
}

async function refreshPortfolio() {
  portfolioData = await fetchPortfolioData();
  renderAllSections();
}

function initThemeToggle() {
  const btn = document.getElementById('theme-toggle-btn');
  const label = document.getElementById('theme-toggle-label');
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('reyra_theme', theme);
    if (label) label.textContent = theme === 'dark' ? 'Light' : 'Dark';
  };

  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current);

  btn?.addEventListener('click', () => {
    const active = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(active === 'dark' ? 'light' : 'dark');
  });
}

function bindUIEvents() {
  initThemeToggle();
  // Mobile nav toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');
  mobileBtn?.addEventListener('click', () => navLinks?.classList.toggle('open'));
  navLinks?.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );

  // Hero name hover animation
  const heroName = document.getElementById('hero-name');
  heroName?.addEventListener('mouseenter', () => scrambleText(heroName));

  // Showcase (Sertifikat) filters & search
  document.getElementById('showcase-filters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-showcase-cat]');
    if (!btn) return;
    filterState.showcaseFilter = btn.dataset.showcaseCat;
    renderShowcase(
      portfolioData.certificates,
      [],
      filterState,
      openShowcaseModal
    );
  });

  document.getElementById('showcase-search')?.addEventListener('input', (e) => {
    filterState.showcaseSearch = e.target.value;
    renderShowcase(
      portfolioData.certificates,
      [],
      filterState,
      openShowcaseModal
    );
  });

  // Project & Activity filters & search
  document.getElementById('activity-filters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act-cat]');
    if (!btn) return;
    filterState.activityCategory = btn.dataset.actCat;
    renderActivities(portfolioData.activities, portfolioData.projects, filterState, openLightbox);
  });

  document.getElementById('activity-search')?.addEventListener('input', (e) => {
    filterState.activitySearch = e.target.value;
    renderActivities(portfolioData.activities, portfolioData.projects, filterState, openLightbox);
  });

  // Lightbox controls
  document.getElementById('lightbox-prev')?.addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => stepLightbox(1));

  // Modal close buttons & backdrop click
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });

  // Keyboard shortcuts for modals & lightbox
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach((m) => closeModal(m.id));
    }
    const lbOpen = document.getElementById('lightbox-modal')?.classList.contains('open');
    if (lbOpen) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });
}

async function bootstrap() {
  initPointerEffects();
  bindTiltCards();
  initMagneticButtons();
  initScrollSystems();
  observeReveals();

  bindUIEvents();
  initAdminConsole({
    getData: () => portfolioData,
    onRefresh: refreshPortfolio,
  });

  const dataPromise = refreshPortfolio();
  runBootSequence(dataPromise, () => {
    const heroName = document.getElementById('hero-name');
    if (heroName) scrambleText(heroName, portfolioData.profile?.name || 'Reyra');
    animateCounter(document.getElementById('stat-certs'), portfolioData.certificates.length);
    animateCounter(
      document.getElementById('stat-activities'),
      portfolioData.activities.length + portfolioData.projects.length
    );
    observeReveals();
  });
}

bootstrap();

