(() => {
  const chapterMenu = document.querySelector('.side');
  if (chapterMenu && window.matchMedia('(max-width: 760px)').matches) chapterMenu.open = false;

  // Keep links to the original four-part introductory lesson working.
  if (location.pathname.endsWith('/tutorial/') || location.pathname.endsWith('/tutorial/index.html')) {
    const id = location.hash.slice(1);
    if (['project', 'image', 'title-text', 'export'].includes(id)) {
      location.replace(new URL('first-video.html#' + id, location.href));
    }
  }

  const playExamples = document.querySelector('#play-examples');
  if (playExamples) {
    const stillSources = document.querySelectorAll('.effect-demo source, .object-demo source');
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function setPlayback(playing) {
      playExamples.checked = playing;
      for (const source of stillSources) {
        source.media = playing ? 'not all' : 'all';
      }
    }
    setPlayback(!motionPreference.matches);
    playExamples.closest('label').hidden = false;
    playExamples.addEventListener('change', () => setPlayback(playExamples.checked));
    motionPreference.addEventListener('change', event => setPlayback(!event.matches));
  }

  const filter = document.querySelector('#effect-filter');
  if (!filter) return;
  const items = [...document.querySelectorAll('.effect')];
  const groups = [...document.querySelectorAll('.effect-group')];
  const count = document.querySelector('#result-count');
  const fold = value => value.normalize('NFKC').toLocaleLowerCase('ja').trim();
  const searchable = items.map(item => fold(item.textContent));
  function showMatches() {
    const terms = fold(filter.value).split(/\s+/).filter(Boolean);
    let matches = 0;
    items.forEach((item, index) => {
      item.hidden = !terms.every(term => searchable[index].includes(term));
      if (!item.hidden) matches++;
    });
    groups.forEach(group => {
      group.hidden = !group.querySelector('.effect:not([hidden])');
      const link = document.querySelector('.contents a[href="#' + group.id + '"]');
      if (link) link.hidden = group.hidden;
    });
    count.textContent = matches ? matches + ' 件' : '該当する効果はありません';
  }
  filter.closest('.filter').hidden = false;
  filter.addEventListener('input', showMatches);
  showMatches();
})();
