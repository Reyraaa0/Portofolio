/**
 * Reyra Dark-Tech Portfolio — JavaScript Animation Engine
 * Canvas neural network, cursor spotlight, 3D perspective tilt,
 * cyber text scramble, typewriter, scroll progress & intersection reveals.
 */

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+/<>';
const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initNeuralCanvas() {
  const canvas = document.getElementById('neural-canvas');
  if (!canvas || prefersReducedMotion()) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let nodes = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(85, Math.max(36, Math.floor((width * height) / 18000)));
    nodes = Array.from({ length: targetCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 1.8 + 1.1,
      hue: Math.random() > 0.35 ? '56, 189, 248' : '45, 212, 191',
    }));
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });
  window.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  resize();

  function frame() {
    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const primaryLineRgb = isLight ? '2, 132, 199' : '56, 189, 248';
    const cursorLineRgb = isLight ? '13, 148, 136' : '45, 212, 191';

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;

      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      // Subtle mouse attraction
      const dxM = mouse.x - a.x;
      const dyM = mouse.y - a.y;
      const distM = Math.hypot(dxM, dyM);
      if (distM < 170 && distM > 1) {
        a.x += (dxM / distM) * 0.28;
        a.y += (dyM / distM) * 0.28;
      }

      // Draw node
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? 'rgba(2, 132, 199, 0.42)' : `rgba(${a.hue}, 0.65)`;
      ctx.fill();

      // Connect nearby nodes
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 140) {
          const alpha = (1 - dist / 140) * (isLight ? 0.16 : 0.22);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${primaryLineRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Connect to cursor
      if (distM < 165) {
        const alpha = (1 - distM / 165) * (isLight ? 0.28 : 0.4);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(${cursorLineRgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

export function initPointerEffects() {
  if (prefersReducedMotion()) return;
  document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.profile-card, .about-photo-card, .cert-card, .activity-card, .tech-icon-tile');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mx', `${x.toFixed(1)}%`);
    card.style.setProperty('--my', `${y.toFixed(1)}%`);
  }, { passive: true });
}

let tiltDelegated = false;
export function bindTiltCards() {
  if (prefersReducedMotion() || tiltDelegated) return;
  tiltDelegated = true;

  let activeCard = null;

  document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.profile-card[data-tilt], .about-photo-card[data-tilt], .cert-card, .activity-card');
    if (activeCard && activeCard !== card) {
      activeCard.style.transform = '';
      activeCard.classList.remove('is-tilting');
      activeCard = null;
    }
    if (!card) return;

    activeCard = card;
    card.classList.add('is-tilting');
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const maxAngle = card.classList.contains('profile-card') ? 9 : 7;
    const rotateY = px * maxAngle;
    const rotateX = -py * maxAngle;
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    if (activeCard) {
      activeCard.style.transform = '';
      activeCard.classList.remove('is-tilting');
      activeCard = null;
    }
  });
}

export function initMagneticButtons() {
  if (prefersReducedMotion()) return;
  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

export function scrambleText(el, finalText) {
  if (!el) return;
  const target = finalText || el.dataset.scramble || el.textContent;
  el.dataset.scramble = target;

  if (prefersReducedMotion()) {
    el.textContent = target;
    return;
  }

  let iteration = 0;
  clearInterval(el._scrambleTimer);
  el._scrambleTimer = setInterval(() => {
    el.textContent = target
      .split('')
      .map((char, idx) => {
        if (char === ' ') return ' ';
        if (idx < iteration) return target[idx];
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      })
      .join('');

    if (iteration >= target.length) {
      clearInterval(el._scrambleTimer);
      el.textContent = target;
    }
    iteration += 0.45;
  }, 28);
}

let typewriterTimer = null;
export function startRoleTypewriter(primaryRole) {
  const el = document.getElementById('hero-role');
  if (!el) return;
  clearTimeout(typewriterTimer);

  const roles = [
    primaryRole || 'Full stack Developer',
    'Artificial Intelligence Specialist',
    'Data Scientist',
    'Marketing Analytics',
    'Digital Marketing Planner',
  ];

  if (prefersReducedMotion()) {
    el.textContent = roles[0];
    return;
  }

  let roleIdx = 0;
  let charIdx = roles[0].length;
  let deleting = true;

  function tick() {
    const current = roles[roleIdx];
    if (deleting) {
      charIdx--;
      el.textContent = current.slice(0, charIdx);
      if (charIdx <= 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        typewriterTimer = setTimeout(tick, 320);
        return;
      }
      typewriterTimer = setTimeout(tick, 28);
    } else {
      charIdx++;
      el.textContent = current.slice(0, charIdx);
      if (charIdx >= current.length) {
        deleting = true;
        typewriterTimer = setTimeout(tick, 2400);
        return;
      }
      typewriterTimer = setTimeout(tick, 48);
    }
  }

  el.textContent = roles[0];
  typewriterTimer = setTimeout(tick, 2200);
}

export function animateCounter(el, targetValue) {
  if (!el) return;
  const end = Number(targetValue) || 0;
  if (prefersReducedMotion()) {
    el.textContent = String(end);
    return;
  }

  const start = 0;
  const duration = 700;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(start + (end - start) * eased));
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

let revealObserver = null;
export function observeReveals() {
  const items = document.querySelectorAll('.reveal:not(.visible)');
  if (!items.length) return;

  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    items.forEach((el) => el.classList.add('visible'));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Trigger skill bars inside newly visible section
            entry.target.querySelectorAll('.skill-bar-fill[data-level]').forEach((bar) => {
              bar.style.width = `${bar.dataset.level}%`;
            });
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
  }

  items.forEach((el) => revealObserver.observe(el));
}

export function initScrollSystems() {
  const progressBar = document.getElementById('scroll-progress');
  const navbar = document.getElementById('navbar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 28);
    }

    let currentId = 'hero';
    for (const sec of sections) {
      if (scrollTop >= sec.offsetTop - 160) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

