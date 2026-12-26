(() => {
  const search = document.querySelector('.guide-find');
  const query = search.querySelector('input');
  const results = document.querySelector('.guide-results');
  const status = results.querySelector('[role=status]');
  const clear = results.querySelector('button');
  const clean = avilitySearch.fold;
  const chapters = Array.from(document.querySelectorAll('.guide-section'), section => ({
    section,
    articles: Array.from(section.querySelectorAll('article'), article => ({
      article,
      terms: clean([section.querySelector('h2').textContent, article.textContent, article.dataset.terms || ''].join(' '))
    }))
  }));
  function update() {
    const words = clean(query.value).split(/\s+/).filter(Boolean);
    let total = 0;
    for (const {section,articles} of chapters) {
      let found = 0;
      for (const {article,terms} of articles) {
        article.hidden = !words.every(word => terms.includes(word));
        if (!article.hidden) found++;
      }
      section.hidden = !found;
      total += found;
    }
    results.hidden = !words.length;
    status.textContent = !words.length ? '' : total ? total + '件の記事' : '一致する記事がありません。';
  }
  function reset() {
    if (query.value) {
      query.value = '';
      update();
    }
  }
  query.addEventListener('input', update);
  clear.addEventListener('click', () => {
    reset();
    query.focus();
  });
  // A chapter requested via a direct link should be visible even during a search.
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click', reset);
  }
  window.addEventListener('hashchange', reset);
  window.addEventListener('pageshow', update);
  update();
  search.hidden = false;
})();

// Keep the poster visible and the article clickable around the preview control.
document.querySelectorAll('.chapter-cover video').forEach(video => {
  const button = document.createElement('button');
  const title = video.closest('article').querySelector('h3').textContent.trim();
  button.type = 'button';
  button.className = 'cover-control';
  function sync() {
    button.classList.toggle('playing', !video.paused);
    button.setAttribute('aria-label', title + (video.paused ? 'の見本を再生' : 'の見本を一時停止'));
  }
  button.onclick = () => {
    if (video.paused) video.play().catch(() => { video.controls=true; button.remove(); });
    else video.pause();
  };
  video.after(button);
  video.controls = false;
  video.addEventListener('play',sync);
  video.addEventListener('pause',sync);
  sync();
});
