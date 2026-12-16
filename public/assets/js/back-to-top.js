(() => {
  const motionDisabled = document.documentElement.dataset.motion === 'off';
  const button = document.querySelector('[data-back-to-top]');
  if (!button) return;

  const threshold = Number(button.dataset.scrollThreshold) || 400;
  function updateVisibility() {
    const shouldHide = window.scrollY <= threshold;
    if (button.hidden !== shouldHide) button.hidden = shouldHide;
  }

  window.addEventListener('scroll', updateVisibility, { passive: true });
  window.addEventListener('pageshow', updateVisibility);
  button.addEventListener('click', () => {
    // Keep keyboard focus at the destination when the floating button hides.
    document.querySelector('.site-header .brand')?.focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: motionDisabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  });
  updateVisibility();
})();
