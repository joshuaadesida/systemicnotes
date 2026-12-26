(() => {
  const menus = [...document.querySelectorAll('.sn-site-nav details')];

  for (const menu of menus) {
    menu.addEventListener('toggle', () => {
      if (!menu.open) return;
      for (const other of menus) {
        if (other !== menu) other.open = false;
      }
    });
  }

  document.addEventListener('click', event => {
    for (const menu of menus) {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    }
  });

  // Safari can move focus to a surrounding container on pointer-down, before
  // the clicked link dispatches its click. Closing here on every focusin
  // would hide the link and cancel navigation. Only dismiss for keyboard Tab
  // navigation after focus has actually moved; outside clicks and Escape
  // still dismiss the open menu.
  document.addEventListener('keyup', event => {
    if (event.key !== 'Tab') return;
    for (const menu of menus) {
      if (menu.open && !menu.contains(document.activeElement)) menu.open = false;
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = menus.find(menu => menu.open);
    if (!open) return;
    event.preventDefault();
    open.open = false;
    open.querySelector('summary').focus();
  });
})();

// Lists marked data-open-when-wide stay open beside the text and start closed on phones.
for (const list of document.querySelectorAll('details[data-open-when-wide]')) {
  const wide = matchMedia(`(min-width:${list.dataset.openWhenWide})`);
  const fit = () => { list.open = wide.matches; };
  wide.addEventListener('change', fit);
  fit();
}
