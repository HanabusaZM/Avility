(() => {
  const root = document.getElementById('compare');
  if (!root) return;
  const box = root.querySelector('.reel-player');
  const video = box.querySelector('video');
  const seek = box.querySelector('input');
  const play = box.querySelector('.reel-play');
  const clock = box.querySelector('output');
  const panels = [...box.querySelectorAll('[data-panel]')];
  const steps = [...box.querySelectorAll('[data-step]')];
  const cuts = [...box.querySelectorAll('[data-at]')];
  const all = box.querySelector('.reel-all');
  const narrow = matchMedia('(max-width:660px)');
  const n = Number(seek.max);
  const fps = 60;
  let lastFrame = -1;
  let frameHandle = 0;
  let playing = false;
  let pending = null;
  let starting = false;
  let chosen = false;

  function view(name) {
    box.dataset.view = name;
    for (const button of panels) {
      const selected = name === button.dataset.panel;
      const title = button.firstChild.textContent.trim();
      button.setAttribute('aria-label', selected ? title + 'を表示中。3画面に戻す' : title + 'を大きく表示');
      button.setAttribute('aria-pressed', String(selected));
    }
    all.setAttribute('aria-pressed', String(name === 'all'));
    video.setAttribute('aria-label', name === 'all'
      ? 'YMM4、Avility、AviUtl2のロゴアニメを左から順に並べた無音映像'
      : panels[Number(name)].firstChild.textContent.trim() + 'のロゴアニメ。音声なし');
  }

  function paint(frame) {
    const f = Math.min(n, Math.max(0, frame));
    if (lastFrame === f) return;
    lastFrame = f;
    const seconds = Math.floor(f / fps);
    const sub = f % fps;
    clock.value = [0, seconds, sub].map(x => String(x).padStart(2, '0')).join(':');
    seek.value = f;
    seek.setAttribute('aria-valuetext', seconds + '秒 ' + sub + 'コマ');
    box.style.setProperty('--playhead', (f * 100 / n) + '%');
    steps[0].disabled = f === 0;
    steps[1].disabled = f === n;
    for (let i = 0; i < cuts.length; i++) {
      if (f >= Number(cuts[i].dataset.at) && (!cuts[i + 1] || f < Number(cuts[i + 1].dataset.at))) {
        cuts[i].setAttribute('aria-current', 'true');
      } else {
        cuts[i].removeAttribute('aria-current');
      }
    }
  }
  function sync() {
    if (pending !== null) return;
    paint(Math.floor(video.currentTime * fps + .0001));
  }
  function tick() {
    frameHandle = 0;
    if (video.paused || video.ended) return;
    sync();
    frameHandle = requestAnimationFrame(tick);
  }
  function status(isPlaying) {
    playing = isPlaying;
    starting = false;
    play.classList.toggle('playing', isPlaying);
    play.setAttribute('aria-label', isPlaying ? '比較動画を一時停止' : '比較動画を再生');
    cancelAnimationFrame(frameHandle);
    if (isPlaying) tick();
  }
  function updateTime() {
    if (pending === null || video.readyState === 0) return;
    // Seek near the middle of the requested frame so approximate timebases
    // still decode the intended picture, including the last one.
    const target = pending;
    pending = null;
    video.currentTime = (target + 0.25) / fps;
  }
  function setFrame(frame) {
    video.pause();
    pending = Math.min(n, Math.max(0, frame));
    paint(pending);
    if (video.readyState === 0) {
      if (video.networkState !== 2) video.load();
    } else {
      updateTime();
    }
  }
  async function togglePlayback() {
    if (starting || playing || !video.paused) {
      video.pause();
      status(false);
      return;
    }
    if (video.ended || lastFrame === n) setFrame(0);
    starting = true;
    try { await video.play(); } catch (e) {
      if (e.name !== 'AbortError') unavailable();
    } finally { starting = false; }
  }
  function unavailable() {
    status(false);
    video.controls = true;
    box.querySelector('.reel-error').hidden = false;
    box.querySelector('.reel-tools').hidden = true;
    box.querySelector('.reel-cuts').hidden = true;
    view('all');
    for (const button of panels) button.disabled = true;
    root.classList.remove('is-ready');
  }

  for (const button of panels) {
    button.disabled = false;
    button.addEventListener('click', () => {
      chosen = true;
      view(box.dataset.view === button.dataset.panel ? 'all' : button.dataset.panel);
    });
  }
  all.addEventListener('click', () => { chosen = true; view('all'); });
  narrow.addEventListener('change', () => { if (!chosen) view(narrow.matches ? '1' : 'all'); });
  for (const button of steps) button.addEventListener('click', () => setFrame(lastFrame + Number(button.dataset.step)));
  for (const button of cuts) button.addEventListener('click', () => setFrame(Number(button.dataset.at)));
  seek.addEventListener('input', () => setFrame(seek.valueAsNumber));
  play.addEventListener('click', togglePlayback);
  video.addEventListener('click', () => { if (!video.controls) togglePlayback(); });
  video.addEventListener('loadedmetadata', updateTime);
  video.addEventListener('seeked', sync);
  video.addEventListener('play', () => status(true));
  video.addEventListener('pause', () => { status(false); sync(); });
  video.addEventListener('ended', () => { status(false); paint(n); });
  video.addEventListener('error', unavailable);
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (entries.some(entry => !entry.isIntersecting) && !video.paused) video.pause();
    }).observe(box);
  }
  if (video.error) { unavailable(); return; }
  view(narrow.matches ? '1' : 'all');
  paint(0);
  video.controls = false;
  box.querySelector('.reel-tools').hidden = false;
  box.querySelector('.reel-cuts').hidden = false;
  root.classList.add('is-ready');
})();
