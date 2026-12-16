(() => {
  if (document.documentElement.dataset.motion === 'off') return;
  if (!('IntersectionObserver' in window)) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [];

  function register(selector, order, zoom = false) {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.style.setProperty('--reveal-order', order + index);
      if (zoom) element.classList.add('scroll-reveal--zoom');
      targets.push(element);
    });
  }

  register('.hero__eyebrow', 0);
  register('.hero__title', 1);
  register('.hero__accent', 2);
  register('.hero__description', 3);
  register('.hero__actions .theme-button', 4);
  register('.about-preview__label', 0);
  register('.about-preview__title', 1);
  register('.about-preview__description p', 2);
  register('.about-preview__copy > .theme-button', 4);
  register('.about-preview__experience', 0);
  register('.about-preview__advantages li', 1);
  register('.about-preview__circle-photo', 1, true);
  register('.industries-preview__intro .section-label', 0);
  register('.industries-preview__intro .section-heading', 1);
  register('.industries-preview__description', 2);
  register('.industries-preview .industry-card', 0);
  register('.services-preview__label', 0);
  register('.services-preview__title', 1);
  register('.services-preview__intro', 2);
  register('.services-preview .service-card', 0);
  register('.projects-preview__intro .section-label', 0);
  register('.projects-preview__intro .section-heading', 1);
  register('.projects-preview__intro > p:last-child', 2);
  // Reveal the carousel as one unit so slide changes and loop copies never flash.
  register('.projects-carousel', 2);
  register('.testimonials-preview__intro .section-label', 0);
  register('.testimonials-preview__intro .section-heading', 1);
  register('.testimonials-preview__intro > p:last-child', 2);
  register('.testimonials-slider__quote-mark', 0);
  // Keep the changing slides together so rotation never restarts the entry effect.
  register('.testimonials-slider__viewport', 1);
  register('.testimonials-slider__controls', 2);
  register('.site-footer__grid > *', 0);
  register('.site-footer__bottom', 0);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= .1) {
        entry.target.classList.add('is-revealed');
      } else if (!entry.isIntersecting) {
        entry.target.classList.remove('is-revealed');
      }
    });
  }, {
    // Leave room above the viewport so resetting the translation cannot retrigger it.
    rootMargin: '48px 0px -24px 0px',
    threshold: [0, .1]
  });

  function updateMotion() {
    observer.disconnect();
    targets.forEach((element) => {
      element.classList.toggle('scroll-reveal', !reducedMotion.matches);
      element.classList.remove('is-revealed');
    });
    if (!reducedMotion.matches) {
      // Establish the hidden starting styles before the observer reveals visible items.
      targets[0]?.getBoundingClientRect();
      targets.forEach((element) => observer.observe(element));
    }
  }
  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();
})();
