(() => {
  const contents = document.querySelector('.paper-contents');
  if (!contents) return;
  const wide = matchMedia('(min-width:70rem)');
  const links = [...contents.querySelectorAll('a[href^="#"]')];
  const summary = contents.querySelector('summary');
  const label = contents.querySelector('.paper-current');
  const rail = contents.closest('.paper-rail');
  let queued = false;
  let selected = null;
  // Keep a direct section link aligned while the first interactive panels mount.
  let initial = links.find(link => link.hash === location.hash);
  const deadline = performance.now() + 2500;
  const cancelInitial = () => { initial = null; };
  for (const event of ['wheel','pointerdown','touchstart','keydown','hashchange']) {
    addEventListener(event, cancelInitial, {once:true, passive:true});
  }

  const target = link => document.getElementById(link.hash.slice(1));
  function update() {
    queued = false;
    const line = (wide.matches ? 0 : rail.offsetHeight) + 48;
    let active = null;
    let latest = -Infinity;
    for (const link of links) {
      const section = target(link);
      if (!section || !section.getClientRects().length) continue;
      const top = section.getBoundingClientRect().top;
      if (top <= line && top >= latest) {
        active = link;
        latest = top;
      }
    }
    if (active !== selected) {
      selected?.removeAttribute('aria-current');
      active?.setAttribute('aria-current', 'location');
      selected = active;
    }
    label.textContent = active?.textContent || contents.dataset.start;
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }
  function mode() {
    contents.open = wide.matches;
    schedule();
  }

  contents.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || wide.matches) return;
    contents.open = false;
    summary.focus({preventScroll:true});
    schedule();
  });
  contents.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contents.open && !wide.matches) {
      contents.open = false;
      summary.focus({preventScroll:true});
    }
  });
  wide.addEventListener('change', mode);
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('hashchange', schedule);
  addEventListener('load', schedule);
  new ResizeObserver(() => {
    const anchor = initial && performance.now() < deadline && target(initial);
    if (anchor && anchor.getClientRects().length) {
      const inset = Number.parseFloat(getComputedStyle(anchor).scrollMarginTop) || 0;
      if (Math.abs(anchor.getBoundingClientRect().top - inset) > 20) {
        anchor.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    schedule();
  }).observe(document.querySelector('.paper-grid article'));
  mode();
})();
