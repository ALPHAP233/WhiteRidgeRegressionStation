(() => {
  const photo = document.querySelector('.ridge-panorama img');
  const loader = document.querySelector('.signal-loader');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let finished = false;
  const showAfter = window.setTimeout(() => { loader.hidden = false; }, 180);
  const deadline = window.setTimeout(() => finishLoading(false), 4200);

  function finishLoading(ready) {
    if (finished) return;
    finished = true;
    window.clearTimeout(showAfter);
    window.clearTimeout(deadline);
    if (loader.hidden || !ready || motion.matches) {
      loader.hidden = true;
      return;
    }
    loader.classList.add('is-connected');
    loader.querySelector('.signal-loader__message').textContent = '白岭信号已接通';
    window.setTimeout(() => { loader.hidden = true; }, 250);
  }

  if (photo.complete && photo.naturalWidth) finishLoading(true);
  else if (photo.decode) photo.decode().then(() => finishLoading(true), () => finishLoading(false));
  else {
    photo.addEventListener('load', () => finishLoading(true), { once: true });
    photo.addEventListener('error', () => finishLoading(false), { once: true });
  }

  const canvas = document.querySelector('.ridge-fog');
  const context = canvas.getContext('2d');
  if (!context) return;

  const idleDelay = 30000;
  const brushRadius = 43;
  let idleTimer;
  let stroke = null;

  function cloud(x, y, radius, alpha) {
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(230, 239, 242, ${alpha})`);
    gradient.addColorStop(1, 'rgba(230, 239, 242, 0)');
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function fogOver() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const veil = context.createLinearGradient(0, 0, 0, height);
    veil.addColorStop(0, 'rgba(210, 228, 236, .39)');
    veil.addColorStop(.54, 'rgba(213, 229, 235, .66)');
    veil.addColorStop(1, 'rgba(199, 218, 225, .43)');
    context.fillStyle = veil;
    context.fillRect(0, 0, width, height);
    const span = Math.max(width, height);
    cloud(width * .17, height * .45, span * .39, .39);
    cloud(width * .76, height * .39, span * .35, .33);
    cloud(width * .57, height * .75, span * .31, .29);
    canvas.classList.add('is-fogged');
  }

  function scheduleFog() {
    window.clearTimeout(idleTimer);
    if (!document.hidden && !stroke) idleTimer = window.setTimeout(fogOver, idleDelay);
  }

  function erase(x, y) {
    const dab = context.createRadialGradient(x, y, 0, x, y, brushRadius);
    dab.addColorStop(0, 'rgba(0, 0, 0, 1)');
    dab.addColorStop(.60, 'rgba(0, 0, 0, .94)');
    dab.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = dab;
    context.fillRect(x - brushRadius, y - brushRadius, brushRadius * 2, brushRadius * 2);
  }

  function wipeTo(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const previous = stroke.point ?? { x, y };
    const steps = Math.max(1, Math.ceil(Math.hypot(x - previous.x, y - previous.y) / 9));
    context.save();
    context.globalCompositeOperation = 'destination-out';
    for (let step = 1; step <= steps; step += 1) {
      const ratio = step / steps;
      erase(previous.x + (x - previous.x) * ratio, previous.y + (y - previous.y) * ratio);
    }
    context.restore();
    stroke.point = { x, y };
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stroke = { id: event.pointerId };
    canvas.setPointerCapture(event.pointerId);
    scheduleFog();
    wipeTo(event);
  });
  canvas.addEventListener('pointermove', event => { if (stroke?.id === event.pointerId) wipeTo(event); });

  function endStroke(event) {
    if (stroke?.id !== event.pointerId) return;
    stroke = null;
    scheduleFog();
  }

  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
  canvas.addEventListener('lostpointercapture', endStroke);
  window.addEventListener('pointermove', scheduleFog, { passive: true });
  window.addEventListener('pointerdown', scheduleFog, { passive: true });
  window.addEventListener('keydown', scheduleFog);
  window.addEventListener('resize', () => {
    if (canvas.classList.contains('is-fogged')) fogOver();
    scheduleFog();
  });
  document.addEventListener('visibilitychange', scheduleFog);
  window.addEventListener('pageshow', scheduleFog);
  scheduleFog();
})();
