(() => {
  const controls = document.querySelector('[data-filters]');
  if (!controls) return;
  const query = controls.querySelector('[data-query]');
  const kind = controls.querySelector('select[data-kind]');
  const examples = controls.querySelector('[data-with-example]');
  const count = controls.querySelector('[data-count]');
  const empty = document.querySelector('[data-empty]');
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase('ja')
    .replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  const items = [...document.querySelectorAll('[data-item]')].map(el => ({
    el, name: normalize(el.dataset.search || el.textContent),
  }));
  const groups = [...document.querySelectorAll('.catalog-section')].map(el => ({
    el, link: document.querySelector('.catalog-jumps a[href="#' + el.id + '"]'),
  }));
  function update() {
    const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const {el, name} of items) {
      el.hidden = !terms.every(term => /^\d+$/.test(term) && el.id.startsWith('curve-')
        ? el.id === 'curve-' + term : name.includes(term))
        || (kind.value !== '' && kind.value !== el.dataset.kind)
        || (examples?.checked && !el.hasAttribute('data-example'));
      if (!el.hidden) matches++;
    }
    for (const {el, link} of groups) {
      el.hidden = !el.querySelector('[data-item]:not([hidden])');
      if (link) link.hidden = el.hidden;
    }
    empty.hidden = matches > 0;
    count.textContent = matches + ' / ' + items.length + ' 件';
  }
  controls.hidden = false;
  query.addEventListener('input', update);
  kind.addEventListener('change', update);
  examples?.addEventListener('change', update);
  update();
})();
