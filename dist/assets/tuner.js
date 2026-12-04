(() => {
  const needle = document.querySelector('.tuner-needle');
  const knob = document.querySelector('.station-knob');
  const readout = document.querySelector('.tuner-readout');
  const stops = Array.from(document.querySelectorAll('.station-wordmark, .desktop-navigation [data-tuning-position]'), link => ({
    url: link.href,
    label: link.classList.contains('station-wordmark') ? 'HOME' : link.textContent.trim(),
    position: Number(link.dataset.tuningPosition),
  }));
  const storageKey = 'wrrs:tuner-position';
  const current = Number.parseFloat(needle.style.left);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rotationRange = 4 * 360;
  let position = current;
  let candidate = null;
  let gesture = null;
  let animation;

  function remember(value) {
    try {
      const previous = Number.parseFloat(sessionStorage.getItem(storageKey));
      sessionStorage.setItem(storageKey, `${value}%`);
      return previous;
    } catch {
      return NaN;
    }
  }

  function draw(value) {
    animation?.cancel();
    position = value;
    needle.style.left = `${value}%`;
    knob.style.setProperty('--turn', `${rotationRange * value / 100}deg`);
  }

  function arrive() {
    const previous = remember(current);
    draw(current);
    if (Number.isFinite(previous) && previous !== current && !reducedMotion.matches) {
      animation = needle.animate(
        [{ left: `${previous}%` }, { left: `${current}%` }],
        { duration: 640, easing: 'cubic-bezier(.22, .7, .28, 1)' },
      );
    }
  }

  function nearestStop(value) {
    return stops.reduce((nearest, stop) => (
      Math.abs(stop.position - value) < Math.abs(nearest.position - value) ? stop : nearest
    ));
  }

  function preview(value, stop = nearestStop(value)) {
    draw(value);
    if (candidate !== stop) {
      readout.textContent = stop.label;
      readout.style.left = `${stop.position}%`;
    }
    candidate = stop;
    readout.hidden = false;
  }

  function reset() {
    candidate = null;
    readout.hidden = true;
    draw(current);
  }

  function confirm() {
    if (!candidate || Math.abs(candidate.position - current) < .001) {
      reset();
      return;
    }
    remember(position);
    window.location.assign(candidate.url);
  }

  function angle(event) {
    const dx = event.clientX - gesture.centerX;
    const dy = event.clientY - gesture.centerY;
    return Math.hypot(dx, dy) < 7 ? null : Math.atan2(dy, dx) * 180 / Math.PI;
  }

  knob.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const bounds = knob.getBoundingClientRect();
    gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      centerX: bounds.left + bounds.width / 2,
      centerY: bounds.top + bounds.height / 2,
      moved: false,
      turned: false,
    };
    gesture.angle = angle(event);
    knob.setPointerCapture(event.pointerId);
  });

  knob.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    if (!gesture.moved && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 4) return;
    gesture.moved = true;
    knob.classList.add('is-turning');
    const nextAngle = angle(event);
    const delta = nextAngle !== null && gesture.angle !== null
      ? (nextAngle - gesture.angle + 540) % 360 - 180
      : 0;
    gesture.angle = nextAngle;
    gesture.turned ||= Math.abs(delta) > .01;
    preview(Math.max(0, Math.min(100, position + 100 * delta / rotationRange)));
  });

  function endGesture(event) {
    if (gesture?.id !== event.pointerId) return;
    const turned = gesture.turned;
    gesture = null;
    knob.classList.remove('is-turning');
    if (event.type === 'pointerup' && turned) confirm();
    else reset();
  }

  knob.addEventListener('pointerup', endGesture);
  knob.addEventListener('pointercancel', endGesture);
  knob.addEventListener('lostpointercapture', endGesture);

  knob.addEventListener('keydown', event => {
    const offset = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (event.key === 'Escape') {
      reset();
    } else if (offset === 1 || offset === -1) {
      event.preventDefault();
      const index = stops.indexOf(candidate ?? stops.find(stop => Math.abs(stop.position - position) < .001));
      const selected = index >= 0
        ? stops[Math.max(0, Math.min(stops.length - 1, index + offset))]
        : offset > 0 ? stops.find(stop => stop.position > position) : stops.findLast(stop => stop.position < position);
      const stop = selected ?? nearestStop(position);
      preview(stop.position, stop);
    }
  });

  knob.addEventListener('click', event => {
    if (event.detail === 0) confirm();
  });
  knob.addEventListener('blur', () => { if (!gesture) reset(); });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      candidate = null;
      readout.hidden = true;
      arrive();
    }
  });

  knob.disabled = false;
  arrive();
})();
