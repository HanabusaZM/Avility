(() => {
  if (!('IntersectionObserver' in window)) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const videos = [...document.querySelectorAll('video[data-lesson-preview]')];
  const visible = new Set();
  const viewerPaused = new Set();
  const pagePaused = new Set();

  function pauseForPage(video) {
    if (video.paused) return;
    pagePaused.add(video);
    video.pause();
  }
  function update(video) {
    if (document.hidden || !visible.has(video)) pauseForPage(video);
    else if (!reduced.matches && !viewerPaused.has(video) && video.paused) {
      video.play().catch(() => {}); // Native controls remain available when autoplay is blocked.
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= 0.25) visible.add(entry.target);
      else visible.delete(entry.target);
      update(entry.target);
    }
  }, { threshold: [0, 0.25] });
  for (const video of videos) {
    video.addEventListener('pause', () => {
      if (!pagePaused.delete(video)) viewerPaused.add(video);
    });
    video.addEventListener('play', () => viewerPaused.delete(video));
    observer.observe(video);
  }
  reduced.addEventListener('change', () => videos.forEach(reduced.matches ? pauseForPage : update));
  document.addEventListener('visibilitychange', () => videos.forEach(update));
})();
