(() => {
  if (document.documentElement.dataset.motion === 'off') return;
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame = 0;
  let target = 0;
  let lastTime = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function maxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function tick(time) {
    target = Math.max(0, Math.min(target, maxScroll()));
    const distance = target - window.scrollY;
    if (Math.abs(distance) < 1.5) {
      window.scrollTo({ top: target, behavior: 'instant' });
      frame = 0;
      return;
    }
    const elapsed = Math.min(64, time - lastTime || 16);
    lastTime = time;
    const progress = 1 - Math.exp(-elapsed / 90);
    window.scrollTo({ top: window.scrollY + distance * progress, behavior: 'instant' });
    frame = requestAnimationFrame(tick);
  }

  window.addEventListener('wheel', (event) => {
    if (!enabled.matches || event.ctrlKey || event.metaKey || event.shiftKey ||
        !event.cancelable || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    // Leave native scrolling to editors, dialogs and independently scrollable panels.
    for (const element of event.composedPath()) {
      if (!(element instanceof Element)) continue;
      if (element.matches('input, textarea, select, [contenteditable]:not([contenteditable="false"]), dialog')) return;
      if (element === document.body || element === document.documentElement) break;
      if (/(auto|scroll)/.test(getComputedStyle(element).overflowY) &&
          element.scrollHeight > element.clientHeight) return;
    }

    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    const delta = event.deltaY * unit;
    const position = window.scrollY;
    if (!frame || (delta > 0 && target < position) || (delta < 0 && target > position)) target = position;
    target = Math.max(0, Math.min(target + delta, maxScroll()));
    if (!frame && target === position) return;
    event.preventDefault();
    if (!frame) {
      lastTime = 0;
      frame = requestAnimationFrame(tick);
    }
  }, { passive: false });

  // Direct input and links take priority over a pending wheel animation.
  window.addEventListener('pointerdown', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
  window.addEventListener('keydown', stop);
  document.addEventListener('click', stop);
  enabled.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})();
