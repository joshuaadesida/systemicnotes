(() => {
  const frame = document.querySelector('.tracker-embed');
  if (!frame) return;
  const sections = new Set(['explore-heading','compare-heading','active-list-heading','community-profile']);
  addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    const {type, height, focus} = event.data || {};
    if (type !== 'systemicnotes-tracker-size' || !Number.isInteger(height) || height < 240 || height > 12000) return;
    frame.style.height = height + 'px';
    if (!sections.has(focus)) return;
    requestAnimationFrame(() => {
      const target = frame.contentDocument?.getElementById(focus);
      if (!target || frame.contentDocument.activeElement !== target) return;
      const y = frame.getBoundingClientRect().top + target.getBoundingClientRect().top;
      const inset = (document.querySelector('.paper-rail')?.offsetHeight < 64
        ? document.querySelector('.paper-rail').offsetHeight : 0) + 16;
      if (y < inset || y > innerHeight - 80) scrollBy({top:y-inset,behavior:'instant'});
    });
  });

  // Shareable links can target the paper and initialize its explorer.
  const params = new URLSearchParams(location.search);
  const url = new URL(frame.getAttribute('src'), location.href);
  for (const key of ['nation','compare','layer','active']) {
    if (params.has(key)) url.searchParams.set(key,params.get(key));
  }
  if (url.href !== frame.src) frame.src = url.href;
})();
