(() => {
  if (window.parent === window || new URLSearchParams(location.search).get('embed') !== '1') return;
  document.documentElement.classList.add('tracker-embedded');
  addEventListener('DOMContentLoaded', () => {
    const content = document.querySelector('main');
    let previous = 0;
    function report(focus) {
      const height = Math.ceil(content.getBoundingClientRect().bottom + window.scrollY + 16);
      if (height === previous && !focus) return;
      previous = height;
      window.parent.postMessage({type:'systemicnotes-tracker-size', height, focus}, location.origin);
    }
    new ResizeObserver(() => report()).observe(content);
    const sections = new Set(['explore-heading','compare-heading','active-list-heading','community-profile']);
    document.addEventListener('focusin', event => {
      if (sections.has(event.target.id)) requestAnimationFrame(() => report(event.target.id));
    });
    report();
  });
})();
