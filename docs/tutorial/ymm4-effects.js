(() => {
  const $ = id => document.getElementById(id);
  const grid = document.querySelector('.samples');
  const query = $('query'), group = $('group'), sort = $('sort'), toggle = $('motion');
  const viewer = $('viewer'), player = viewer.querySelector('video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let auto = !reduced.matches && !!window.IntersectionObserver;
  const normalize = avilitySearch.effectName;
  const items = Array.from(grid.children, card => {
    const clip = card.querySelector('.clip');
    const video = clip.querySelector('video');
    const title = card.querySelector('h2').textContent;
    const text = [title,card.dataset.extra,card.dataset.group,card.id.slice(-3),card.querySelector('.caption > p').textContent,card.querySelector('.values').textContent].map(normalize);
    video.muted = true;
    video.onplaying = () => { if (!video.paused) video.hidden = false; };
    video.onerror = () => {video.hidden = true;};
    return {card,clip,video,title,text};
  });
  const lookup = new Map(items.map(item => [item.card,item]));
  const visible = new Set();
  let results = items, selected;
  function play(item) {
    const v = item.video;
    if (auto && !document.hidden && !viewer.open && !item.card.hidden && visible.has(item)) {
      if (!v.hasAttribute('src')) v.src = item.clip.href;
      if (v.paused) v.play().catch(() => {if(v.paused) v.hidden=true;});
    } else {
      v.pause();
      if (!auto) v.hidden=true;
    }
  }
  function update() {
    toggle.textContent = auto ? '自動再生を停止' : '自動再生を開始';
    toggle.classList.toggle('off',!auto);
    visible.forEach(play);
  }
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(changes => {
      for (const {target,intersectionRatio} of changes) {
        const item = lookup.get(target);
        if (intersectionRatio >= .12) {
          visible.add(item);
          play(item);
        } else {
          visible.delete(item);
          item.video.pause();
          item.video.hidden = true;
          // 画面外に出た動画はデコーダーを解放し、選んだ代表画像を戻す。
          if (item.video.hasAttribute('src')) {
            item.video.removeAttribute('src');
            item.video.load();
          }
        }
      }
    },{threshold:[0,.12]});
    // 説明を広げても判定する範囲は映像だけにする。
    for (const item of items) {
      lookup.set(item.clip,item);
      observer.observe(item.clip);
    }
  } else toggle.hidden = true;
  toggle.onclick = () => {auto=!auto; update();};
  reduced.addEventListener('change', () => {auto=!reduced.matches;update();});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) player.pause();
    update();
  });
  function filter() {
    const terms = query.value.trim().split(/\s+/u).map(normalize).filter(Boolean);
    const ordered = sort.value==='id' ? items.slice().sort((a,b) => a.card.id.localeCompare(b.card.id)) : items;
    results = ordered.filter(item => {
      const match = (!group.value || group.value===item.card.dataset.group) &&
        terms.every(q => item.text.some(text => text.includes(q)));
      item.card.hidden = !match;
      return match;
    });
    $('matches').textContent = results.length+' / '+items.length+' 件';
    $('nohit').hidden = results.length>0;
    $('clear').hidden = !terms.length && !group.value;
    visible.forEach(play);
    return ordered;
  }
  function refilter() {
    // A pinned search bar can be many rows below the first matching sample.
    const pinned = grid.getBoundingClientRect().top < $('tools').getBoundingClientRect().bottom;
    const ordered = filter();
    if (pinned) {
      const top = grid.getBoundingClientRect().top;
      window.scrollBy(0,top - $('tools').offsetHeight - 24);
    }
    return ordered;
  }
  query.oninput=group.onchange=refilter;
  sort.onchange=() => grid.append(...refilter().map(item=>item.card));
  function reset() { query.value=''; group.value=''; refilter(); }
  $('clear').onclick=()=>{reset();query.focus();};
  function jump() {
    if (!/^#effect-\d{3}$/.test(location.hash)) return;
    const sample = document.getElementById(location.hash.slice(1));
    if (!sample) return;
    if (sample.hidden) reset();
    sample.querySelector('details').open = true;
    sample.scrollIntoView({block:'start'});
  }
  function show(item) {
    selected=item;
    $('view-title').textContent=item.title;
    $('notes').replaceChildren(...Array.from(item.card.querySelectorAll('.caption > p,.recipe'),node=>node.cloneNode(true)));
    const download = item.card.querySelector('.sample-zip');
    $('one').href=download.href;
    $('one').download=download.download;
    $('prev').hidden=$('next').hidden=results.length<2;
    player.muted=true;
    player.poster=item.clip.querySelector('img').src;
    player.src=item.clip.href;
    if (!viewer.open) viewer.showModal();
    update();
    viewer.scrollTop=0;
    player.play().catch(()=>{});
  }
  function step(direction) {
    show(results[(results.indexOf(selected)+direction+results.length)%results.length]);
  }
  if (typeof viewer.showModal==='function') {
    for (const item of items) item.clip.addEventListener('click',e=>{
      if (e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
      e.preventDefault();
      show(item);
    });
    $('prev').onclick=()=>step(-1);
    $('next').onclick=()=>step(1);
    viewer.addEventListener('keydown',e=>{
      if (e.target===player || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || results.length<2) return;
      if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
        e.preventDefault();
        step(e.key==='ArrowRight' ? 1 : -1);
      }
    });
    viewer.onclose=()=>{
      player.pause();
      player.removeAttribute('src');
      player.load();
      update();
    };
    viewer.onclick=e=>{
      if (e.target!==viewer) return;
      const b=viewer.getBoundingClientRect();
      if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) viewer.close();
    };
  }
  $('tools').hidden=false;
  filter();
  update();
  window.addEventListener('hashchange',jump);
  jump();
})();
