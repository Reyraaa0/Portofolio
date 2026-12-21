const LOADING_DURATION_MS = 3800;
const RING_CIRCUMFERENCE = 264;

const BOOT_STEPS = [
  { threshold: 0, label: 'Menyiapkan antarmuka...' },
  { threshold: 35, label: 'Memuat sertifikat & project...' },
  { threshold: 70, label: 'Memuat dokumentasi kegiatan...' },
  { threshold: 96, label: 'Siap masuk ke portofolio.' },
];

export function runBootSequence(dataPromise, onEntered) {
  const bootScreen = document.getElementById('boot-screen');
  if (!bootScreen) {
    document.body.classList.remove('is-booting');
    onEntered?.();
    return;
  }

  const percentEl = document.getElementById('boot-percent');
  const ringEl = document.getElementById('boot-ring-progress');
  const fillEl = document.getElementById('boot-progress-fill');
  const stepLabel = document.getElementById('boot-step-label');
  const progressWrap = document.getElementById('boot-progress-wrap');
  const actionWrap = document.getElementById('boot-action-wrap');
  const startBtn = document.getElementById('boot-start-btn');

  let dataResolved = false;
  dataPromise.finally(() => {
    dataResolved = true;
  });

  const startTime = performance.now();
  let readyTriggered = false;
  let stopped = false;
  let lastStepIdx = -1;
  let onKeyDown = null;

  function enterPortfolio() {
    if (bootScreen.dataset.launched) return;
    bootScreen.dataset.launched = '1';
    stopped = true;

    if (onKeyDown) {
      window.removeEventListener('keydown', onKeyDown);
      onKeyDown = null;
    }

    bootScreen.classList.add('is-exiting');
    document.body.classList.remove('is-booting');
    onEntered?.();

    setTimeout(() => {
      bootScreen.remove();
    }, 650);
  }

  function revealStartButton() {
    if (readyTriggered) return;
    readyTriggered = true;

    setTimeout(() => {
      progressWrap?.classList.add('hidden');
      actionWrap?.classList.remove('hidden');
      startBtn?.focus();
    }, 220);

    startBtn?.addEventListener('click', enterPortfolio);

    onKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        enterPortfolio();
      }
    };
    window.addEventListener('keydown', onKeyDown);
  }

  function tick(now) {
    if (stopped) return;
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / LOADING_DURATION_MS);
    const eased = 1 - Math.pow(1 - t, 2.2);

    const cap = dataResolved ? 100 : 95;
    const pct = Math.min(cap, Math.round(eased * 100));

    if (percentEl) percentEl.textContent = `${pct}%`;
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (ringEl) {
      ringEl.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct / 100));
    }

    for (let i = BOOT_STEPS.length - 1; i >= 0; i--) {
      if (pct >= BOOT_STEPS[i].threshold) {
        if (i !== lastStepIdx) {
          lastStepIdx = i;
          if (stepLabel) stepLabel.textContent = BOOT_STEPS[i].label;
        }
        break;
      }
    }

    if (pct >= 100 && dataResolved && !readyTriggered) {
      revealStartButton();
      return;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
