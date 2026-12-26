(() => {
  const calculator = document.querySelector('[data-calculator]');
  if (!calculator) return;
  const key = 'systemicnotes.ev.calculator';
  try {
    if (localStorage.getItem(key) === 'closed') calculator.open = false;
  } catch {
    // The native disclosure still works when storage is unavailable.
  }
  calculator.querySelector('summary').addEventListener('click', () => {
    try {
      localStorage.setItem(key, calculator.open ? 'closed' : 'open');
    } catch {
      // This change still applies to the current page.
    }
  });
})();

// The calculator is drawn after the page loads, so a link such as #calculator needs a second look.
(() => {
  if (location.hash.length < 2 || document.querySelector('.paper-contents')) return;
  const id = decodeURIComponent(location.hash.slice(1));
  const started = performance.now();
  let stopped = false;
  for (const event of ['wheel', 'pointerdown', 'touchstart', 'keydown']) {
    addEventListener(event, () => { stopped = true; }, { once: true, passive: true });
  }
  const settle = () => {
    if (stopped || performance.now() - started > 2500) return;
    const target = document.getElementById(id);
    if (target && Math.abs(target.getBoundingClientRect().top - 16) > 20) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    setTimeout(settle, 150);
  };
  settle();
})();
