(() => {
  const needle = document.querySelector('.tuner-needle');
  const storageKey = 'wrrs:tuner-position';
  const currentPosition = needle.style.left;

  function slideToChannel() {
    let previousPosition;
    try {
      previousPosition = sessionStorage.getItem(storageKey);
      sessionStorage.setItem(storageKey, currentPosition);
    } catch {
      return;
    }

    if (!previousPosition || previousPosition === currentPosition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    needle.animate(
      [{ left: previousPosition }, { left: currentPosition }],
      { duration: 640, easing: 'cubic-bezier(.22, .7, .28, 1)' },
    );
  }

  slideToChannel();
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) slideToChannel();
  });
})();
