document.querySelectorAll('[data-project-carousel]').forEach((carousel) => {
  const viewport = carousel.querySelector('.projects-carousel__viewport');
  const track = carousel.querySelector('.projects-preview__grid');
  const projects = Array.from(track.children);
  if (projects.length < 2) return;

  const count = projects.length;
  const controls = carousel.querySelector('.projects-carousel__controls');
  const rotation = carousel.querySelector('[data-project-rotation]');
  const status = carousel.querySelector('[data-project-status]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionDisabled = document.documentElement.dataset.motion === 'off';
  const mobile = matchMedia('(max-width: 767.98px)');
  const arrows = Array.from(carousel.querySelectorAll('[data-project-step]'));
  let index = count;
  let moving = false;
  let paused = motionDisabled || reducedMotion.matches;
  let hovered = false;
  let focused = false;
  let inView = false;
  let timer;
  let settleTimer;
  let gesture = null;

  // Copies on both sides allow forward and backward movement through the seam.
  const copy = (project) => {
    const clone = project.cloneNode(true);
    clone.dataset.projectCopy = '';
    return clone;
  };
  track.prepend(...projects.map(copy));
  track.append(...projects.map(copy));
  const cards = Array.from(track.children);
  cards.forEach((card, position) => {
    card.dataset.projectIndex = position % count;
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'slide');
    card.setAttribute('aria-label', `${position % count + 1} of ${count}`);
  });
  carousel.classList.add('is-ready');
  controls.hidden = false;

  function lastMobileIndex() {
    const visible = Number(getComputedStyle(carousel).getPropertyValue('--carousel-visible'));
    return count * 2 - Math.min(count, visible);
  }

  function render(animate = false) {
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    track.classList.toggle('is-moving', animate && !motionDisabled && !reducedMotion.matches);
    track.style.transform = `translateX(${-index * step}px)`;
    const visible = Number(getComputedStyle(carousel).getPropertyValue('--carousel-visible'));
    cards.forEach((card, position) => {
      const active = position >= index && position < index + visible;
      card.setAttribute('aria-hidden', String(!active));
      card.inert = !active;
    });
    arrows.forEach((button) => {
      button.disabled = mobile.matches && (Number(button.dataset.projectStep) < 0
        ? index === count : index === lastMobileIndex());
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (!motionDisabled && !mobile.matches && !paused && !hovered && !focused && !gesture && inView && !document.hidden) {
      timer = setTimeout(() => move(1), 5000);
    }
  }

  function settle() {
    clearTimeout(settleTimer);
    if (index >= count * 2) index -= count;
    if (index < count) index += count;
    if (mobile.matches) index = Math.max(count, Math.min(lastMobileIndex(), index));
    moving = false;
    gesture = null;
    viewport.classList.remove('is-dragging');
    render();
    schedule();
  }

  function move(direction, announce = false) {
    if (moving) return;
    clearTimeout(timer);
    moving = true;
    const nextIndex = mobile.matches
      ? Math.max(count, Math.min(lastMobileIndex(), index + direction))
      : index + direction;
    index = nextIndex;
    render(true);
    if (announce) {
      const current = ((index - count) % count + count) % count;
      status.textContent = `Project ${current + 1} of ${count}: ${projects[current].querySelector('h3').textContent}`;
    }
    settleTimer = setTimeout(settle, motionDisabled || reducedMotion.matches ? 0 : 450);
  }

  carousel.querySelectorAll('[data-project-step]').forEach((button) => {
    button.addEventListener('click', () => move(Number(button.dataset.projectStep), true));
  });
  viewport.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1, true);
    }
  });

  // Horizontal dragging browses projects; vertical gestures remain page scrolling.
  viewport.addEventListener('pointerdown', (event) => {
    if (!matchMedia('(max-width: 992px)').matches || moving || gesture ||
        !event.isPrimary || event.button !== 0) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY,
      time: event.timeStamp, dx: 0, horizontal: false };
    clearTimeout(timer);
  });
  viewport.addEventListener('pointermove', (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        gesture = null;
        schedule();
        return;
      }
      gesture.horizontal = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('is-dragging');
      track.classList.remove('is-moving');
    }
    gesture.dx = dx;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    let offset = Math.max(-step, Math.min(step, dx));
    if (mobile.matches && ((index === count && dx > 0) ||
        (index === lastMobileIndex() && dx < 0))) offset = 0;
    if (!motionDisabled) track.style.transform = `translateX(${-index * step + offset}px)`;
  });
  function finishGesture(event, cancelled = false) {
    if (!gesture || event.pointerId !== gesture.id) return;
    const { dx, horizontal, time } = gesture;
    gesture = null;
    viewport.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    const distance = Math.abs(dx);
    const threshold = Math.min(60, viewport.clientWidth * .15);
    const flick = distance >= 20 && distance / Math.max(1, event.timeStamp - time) > .45;
    if (!cancelled && horizontal && (distance >= threshold || flick)) {
      move(dx < 0 ? 1 : -1, true);
    } else if (horizontal) {
      moving = true;
      render(true);
      settleTimer = setTimeout(settle, motionDisabled || reducedMotion.matches ? 0 : 450);
    } else {
      schedule();
    }
  }
  viewport.addEventListener('pointerup', (event) => finishGesture(event));
  viewport.addEventListener('pointercancel', (event) => finishGesture(event, true));
  viewport.addEventListener('lostpointercapture', (event) => finishGesture(event, true));
  viewport.addEventListener('dragstart', (event) => {
    if (matchMedia('(max-width: 992px)').matches) event.preventDefault();
  });
  function updateRotation() {
    rotation.hidden = motionDisabled || mobile.matches;
    rotation.textContent = paused ? 'Play slideshow' : 'Pause slideshow';
    schedule();
  }
  rotation.addEventListener('click', () => { paused = !paused; updateRotation(); });
  carousel.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', () => { focused = true; schedule(); });
  carousel.addEventListener('focusout', (event) => {
    focused = carousel.contains(event.relatedTarget);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  mobile.addEventListener('change', () => { settle(); updateRotation(); });
  reducedMotion.addEventListener('change', () => {
    paused = motionDisabled || reducedMotion.matches;
    settle();
    updateRotation();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }, { threshold: 0.2 }).observe(carousel);
  new ResizeObserver(settle).observe(viewport);
  render();
  updateRotation();
});
