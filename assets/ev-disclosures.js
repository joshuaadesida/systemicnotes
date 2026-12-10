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
