document.querySelectorAll('[data-testimonials-slider]').forEach((slider) => {
  const slides = Array.from(slider.querySelectorAll('.testimonials-slider__slide'));
  const dots = Array.from(slider.querySelectorAll('[data-testimonial-index]'));
  const controls = slider.querySelector('.testimonials-slider__controls');
  let activeIndex = 0;
  const viewport = slider.querySelector('.testimonials-slider__viewport');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionDisabled = document.documentElement.dataset.motion === 'off';
  const rotation = slider.querySelector('[data-testimonial-rotation]');
  let paused = motionDisabled || reducedMotion.matches;
  let autoTimer;
  let hovered = false;
  let focused = false;
  let inView = false;

  function scheduleRotation() {
    clearTimeout(autoTimer);
    if (!motionDisabled && slides.length > 1 && inView && !paused && !hovered && !focused &&
        !document.hidden) {
      autoTimer = setTimeout(() => showSlide(activeIndex + 1), 5000);
    }
  }

  function updateRotation() {
    rotation.hidden = motionDisabled;
    rotation.textContent = paused ? 'Play slideshow' : 'Pause slideshow';
    rotation.setAttribute('aria-label', paused ? 'Play testimonial slideshow' : 'Pause testimonial slideshow');
    scheduleRotation();
  }
  rotation.addEventListener('click', () => { paused = !paused; updateRotation(); });

  // Reserve only the tallest review's actual height, keeping controls close
  // without allowing them to jump when a shorter review is selected.
  function fitViewport() {
    let height = 0;
    slides.forEach((slide) => {
      const measure = slide.cloneNode(true);
      measure.hidden = false;
      measure.inert = true;
      measure.setAttribute('aria-hidden', 'true');
      Object.assign(measure.style, {
        position: 'absolute', visibility: 'hidden',
        width: `${viewport.clientWidth}px`, pointerEvents: 'none'
      });
      viewport.append(measure);
      height = Math.max(height, measure.getBoundingClientRect().height);
      measure.remove();
    });
    viewport.style.minHeight = `${Math.ceil(height)}px`;
  }

  function showSlide(index, manual = false) {
    viewport.setAttribute('aria-live', manual ? 'polite' : 'off');
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      slide.hidden = position !== activeIndex;
    });
    dots.forEach((dot, position) => {
      dot.setAttribute('aria-pressed', String(position === activeIndex));
    });
    scheduleRotation();
  }

  slider.querySelectorAll('[data-testimonial-step]').forEach((button) => {
    button.addEventListener('click', () => {
      showSlide(activeIndex + Number(button.dataset.testimonialStep), true);
    });
  });
  dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index, true)));
  slider.addEventListener('mouseenter', () => { hovered = true; scheduleRotation(); });
  slider.addEventListener('mouseleave', () => { hovered = false; scheduleRotation(); });
  slider.addEventListener('focusin', () => { focused = true; scheduleRotation(); });
  slider.addEventListener('focusout', (event) => {
    focused = slider.contains(event.relatedTarget);
    scheduleRotation();
  });
  document.addEventListener('visibilitychange', scheduleRotation);
  reducedMotion.addEventListener('change', () => {
    paused = motionDisabled || reducedMotion.matches;
    updateRotation();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
    scheduleRotation();
  }, { threshold: 0.2 }).observe(slider);
  showSlide(0);
  updateRotation();
  controls.hidden = false;
  new ResizeObserver(fitViewport).observe(viewport);
  document.fonts.ready.then(fitViewport);
});
