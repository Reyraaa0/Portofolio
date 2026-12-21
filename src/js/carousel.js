/**
 * Kinetic Infinite Carousel Engine
 * - Continuous smooth auto-drift (left or right)
 * - Seamless edge-peeking infinite wrap
 * - Interactive left/right circular arrow controls
 * - Pointer drag / touch swipe with click-vs-drag guard
 * - Auto-pause on hover/focus
 */

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountKineticCarousel({
  shellEl,
  viewportEl,
  trackEl,
  prevBtn,
  nextBtn,
  direction = -1, // -1 = drift left, +1 = drift right
  speed = 36, // px per second
}) {
  if (!viewportEl || !trackEl) return;

  // Clean up previous carousel loop if re-rendered
  if (typeof viewportEl._carouselDestroy === 'function') {
    viewportEl._carouselDestroy();
    viewportEl._carouselDestroy = null;
  }

  trackEl.classList.remove('is-single');
  trackEl.style.transform = '';

  const originals = Array.from(trackEl.children).filter(
    (el) => !el.classList.contains('empty-state')
  );

  // Ensure cards inside carousel are immediately visible as they slide in
  originals.forEach((el) => el.classList.add('visible'));

  if (originals.length <= 1) {
    trackEl.classList.add('is-single');
    if (prevBtn) prevBtn.hidden = true;
    if (nextBtn) nextBtn.hidden = true;
    return;
  }

  if (prevBtn) prevBtn.hidden = false;
  if (nextBtn) nextBtn.hidden = false;

  // Measure single set width (cards + gaps)
  const styles = getComputedStyle(trackEl);
  const gap = parseFloat(styles.columnGap || styles.gap || '20') || 20;
  const cardWidth = originals[0].offsetWidth || 340;
  const stepWidth = cardWidth + gap;
  const singleSetWidth = originals.reduce((sum, el) => sum + (el.offsetWidth || cardWidth) + gap, 0);

  // Clone enough sets so both left & right edges always peek seamlessly
  const viewportWidth = viewportEl.clientWidth || 1200;
  const minCopies = Math.max(3, Math.ceil((viewportWidth * 2.5) / Math.max(1, singleSetWidth)) + 1);
  for (let copy = 1; copy < minCopies; copy++) {
    originals.forEach((orig) => {
      const clone = orig.cloneNode(true);
      clone.classList.add('visible', 'is-clone');
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('tabindex', '-1');
      trackEl.appendChild(clone);
    });
  }

  // Start inside middle set so left & right edges both have cards immediately
  let offset = -singleSetWidth;
  let nudgeRemaining = 0;
  let isHovered = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartOffset = 0;
  let dragMoved = false;
  let suppressClickUntil = 0;
  let rafId = null;
  let destroyed = false;
  let lastTime = performance.now();

  function wrapOffset(val) {
    if (singleSetWidth <= 0) return val;
    while (val > -singleSetWidth * 0.5) {
      val -= singleSetWidth;
    }
    while (val <= -singleSetWidth * 1.5) {
      val += singleSetWidth;
    }
    return val;
  }

  function applyTransform() {
    trackEl.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
  }

  function stepArrow(dir) {
    // dir = -1 (prev / move track right), +1 (next / move track left)
    nudgeRemaining += dir === 1 ? -stepWidth : stepWidth;
  }

  const onPrevClick = (e) => {
    e.stopPropagation();
    stepArrow(-1);
  };
  const onNextClick = (e) => {
    e.stopPropagation();
    stepArrow(1);
  };

  prevBtn?.addEventListener('click', onPrevClick);
  nextBtn?.addEventListener('click', onNextClick);

  const onMouseEnter = () => { isHovered = true; };
  const onMouseLeave = () => { isHovered = false; };
  shellEl?.addEventListener('mouseenter', onMouseEnter);
  shellEl?.addEventListener('mouseleave', onMouseLeave);

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartOffset = offset;
    nudgeRemaining = 0;
    viewportEl.classList.add('is-dragging');
  };

  const onPointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 6) dragMoved = true;
    offset = wrapOffset(dragStartOffset + dx);
    applyTransform();
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    isDragging = false;
    viewportEl.classList.remove('is-dragging');
    if (dragMoved) {
      suppressClickUntil = performance.now() + 180;
    }
  };

  const onClickCapture = (e) => {
    if (performance.now() < suppressClickUntil) {
      e.stopPropagation();
      e.preventDefault();
    }
  };

  viewportEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  viewportEl.addEventListener('click', onClickCapture, true);

  function frame(now) {
    if (destroyed) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!isDragging) {
      // Smoothly consume arrow click impulse
      if (Math.abs(nudgeRemaining) > 0.25) {
        const step = nudgeRemaining * Math.min(1, dt * 10);
        offset += step;
        nudgeRemaining -= step;
      } else {
        nudgeRemaining = 0;
      }

      // Continuous live drift when not hovered and reduced motion is off
      if (!isHovered && !prefersReducedMotion()) {
        offset += direction * speed * dt;
      }

      offset = wrapOffset(offset);
      applyTransform();
    }

    rafId = requestAnimationFrame(frame);
  }

  applyTransform();
  rafId = requestAnimationFrame(frame);

  viewportEl._carouselDestroy = () => {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    prevBtn?.removeEventListener('click', onPrevClick);
    nextBtn?.removeEventListener('click', onNextClick);
    shellEl?.removeEventListener('mouseenter', onMouseEnter);
    shellEl?.removeEventListener('mouseleave', onMouseLeave);
    viewportEl.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    viewportEl.removeEventListener('click', onClickCapture, true);
  };
}
