(() => {
  const mast = document.querySelector('.av-head');
  if (!mast) return;
  const toggle = mast.querySelector('.av-toggle');
  const nav = mast.querySelector('nav');
  function menu(show) {
    nav.classList.toggle('open', show);
    toggle.setAttribute('aria-expanded', String(show));
    toggle.setAttribute('aria-label', show ? 'メニューを閉じる' : 'メニューを開く');
    if (show) nav.querySelector('a').focus({preventScroll:true});
  }
  toggle.hidden = false;
  mast.classList.add('ready');
  toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      menu(false);
      toggle.focus({preventScroll:true});
    }
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) menu(false);
  });
  mast.addEventListener('focusout', e => {
    if (e.relatedTarget && !mast.contains(e.relatedTarget)) menu(false);
  });
  matchMedia('(max-width: 790px)').addEventListener('change', () => menu(false));
})();
