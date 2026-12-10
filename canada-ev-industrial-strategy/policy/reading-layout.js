(() => {
  const toolkit = document.querySelector('.ev-toolkit');
  const key = 'systemicnotes.ev.policy.toolkit';
  const toolIds = new Set(['interactive-tools','calculator','registration-tool','registrations-data',
    'household-tool','quota-tool','quota-data','industry-tool','payroll-data','data-tool','evidence-download']);
  let closed = false;
  try {
    closed = localStorage.getItem(key) === 'closed';
  } catch {
    // Native disclosures still work with storage disabled.
  }
  toolkit.open = !closed;
  toolkit.querySelector('summary').addEventListener('click', () => {
    try {
      localStorage.setItem(key, toolkit.open ? 'closed' : 'open');
    } catch {
      // The reader can still change the state for this visit.
    }
  });

  let observer;
  function reveal(hash, focus = false) {
    observer?.disconnect();
    const id = hash.slice(1);
    if (!toolIds.has(id)) return;
    toolkit.open = true;
    function apply() {
      const target = document.getElementById(id);
      if (!target || (target.classList.contains('analysis-tool') && !target.childElementCount)) return false;
      for (let node = target; node && node !== toolkit; node = node.parentElement) {
        if (node instanceof HTMLDetailsElement) node.open = true;
      }
      const panel = target.querySelector(':scope > details');
      if (panel) panel.open = true;
      requestAnimationFrame(() => {
        if (location.hash !== hash) return;
        const destination = target instanceof HTMLDetailsElement ? target.querySelector('summary') : target;
        if (focus && destination.matches('summary, [tabindex]')) destination.focus({preventScroll:true});
        destination.scrollIntoView({block:'start',behavior:'instant'});
      });
      return true;
    }
    if (!apply()) {
      const waiting = new MutationObserver(() => { if (apply()) waiting.disconnect(); });
      observer = waiting;
      waiting.observe(toolkit,{childList:true,subtree:true});
    }
  }
  if (!(closed && performance.getEntriesByType('navigation')[0]?.type === 'reload')) reveal(location.hash);
  addEventListener('hashchange', () => reveal(location.hash,true));
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = event.target.closest('a[href^="#"]')?.hash;
    if (hash && hash === location.hash) reveal(hash,true);
  },true);
})();
