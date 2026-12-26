(() => {
  const demo = document.querySelector('.demo387');
  const t = demo.querySelector('#transparency');
  const o = demo.querySelector('#opacity');
  const update = opacity => {
    t.value = 100 - opacity;
    o.value = opacity;
    document.querySelector('#t-value').value = t.value + '%';
    document.querySelector('#o-value').value = o.value + '%';
    demo.querySelector('img').style.opacity = opacity / 100;
  };
  t.addEventListener('input', () => update(100 - t.valueAsNumber));
  o.addEventListener('input', () => update(o.valueAsNumber));
  update(o.valueAsNumber);
  demo.hidden = false;

  const input = document.querySelector('#find-effect');
  const output = document.querySelector('#results');
  const normalize = avilitySearch.effectName;
  const packages = Array.from(document.querySelectorAll('.package'), box => ({
    box,
    title: normalize(box.querySelector('summary').firstChild.textContent + ' ' + box.querySelector('code').textContent),
    count: box.querySelector('summary span'),
    entries: Array.from(box.querySelectorAll('li'), row => ({row, name: normalize(row.textContent)}))
  }));
  let searching = false;
  function filter() {
    const query = normalize(input.value);
    let groups = 0;
    let total = 0;
    for (const item of packages) {
      if (!searching && query) item.wasOpen = item.box.open;
      const all = item.title.includes(query);
      let found = 0;
      for (const entry of item.entries) {
        entry.row.hidden = !all && !entry.name.includes(query);
        if (!entry.row.hidden) found++;
      }
      item.box.hidden = found === 0;
      if (query) item.box.open = found > 0;
      else if (searching) item.box.open = item.wasOpen;
      item.count.textContent = found + '本';
      if (found) groups++;
      total += found;
    }
    output.textContent = total ? groups + 'パッケージ　' + total + '本' : '該当する効果がありません。名前の一部でも検索できます。';
    searching = !!query;
  }
  input.addEventListener('input', filter);
  filter();
  document.querySelector('.search387').hidden = false;
})();

// 図鑑から対応パッケージを直接開く。
(() => {
  function revealPackage() {
    if (!/^#kit-\d+$/.test(location.hash)) return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const search = document.querySelector('#find-effect');
    if (search.value) {
      search.value = '';
      search.dispatchEvent(new Event('input'));
    }
    target.open = true;
    target.scrollIntoView();
  }
  window.addEventListener('hashchange', revealPackage);
  revealPackage();
})();
