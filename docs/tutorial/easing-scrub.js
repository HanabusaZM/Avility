(() => {
  const panel = document.querySelector('[data-scrubber]');
  if (!panel) return;
  const curves = JSON.parse(document.getElementById('picker-samples').textContent);
  const byName = new Map(curves.map(curve => [curve.name, curve]));
  const grid = panel.querySelector('[data-picker-grid]');
  const legacy = panel.querySelector('[data-legacy]');
  const scope = panel.querySelector('.picker-scope');
  const motionButton = panel.querySelector('.motion-opt-in');
  const ball = panel.querySelector('[data-ball]');
  const midpoint = panel.querySelector('[data-midpoint]');
  const readout = panel.querySelector('[data-picker-label]');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 6;
  let timer = 0;
  let curve;
  let low, high;
  const tiles = [];
  const named = index => byName.get(legacy.checked ? curves[index].legacy : curves[index].name);
  const label = index => ((index + 1) * (legacy.checked ? -1 : 1)) + ' · ' + named(index).name;
  const segment = () => scope.querySelector(':checked').value === 'segment';

  function sample(t) {
    const i = Math.max(0, Math.min(160, t * 160));
    const j = Math.floor(i);
    return curve.points[j] + (curve.points[Math.min(160, j + 1)] - curve.points[j]) * (i - j);
  }
  function position(t) {
    const p = segment() ? (t < .5 ? sample(2*t)/2 : .5 + sample(2*t-1)/2) : sample(t);
    ball.style.left = (p - low) / (high - low) * 100 + '%';
    midpoint.style.left = (.5 - low) / (high - low) * 100 + '%';
  }
  function preview(animate) {
    cancelAnimationFrame(timer);
    position(animate ? 0 : 1 / 3);
    if (!animate || document.hidden) return;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / 1800);
      position(t);
      if (t < 1) timer = requestAnimationFrame(tick);
    }
    timer = requestAnimationFrame(tick);
  }
  function drawTiles() {
    tiles.forEach((tile, index) => {
      const points = named(index).points;
      const min = Math.min(0, ...points), range = Math.max(1, ...points) - min;
      const coords = points.map((v, i) => (4 + i*0.55).toFixed(2) + ',' + (36 - (v-min)/range*32).toFixed(2));
      tile.querySelector('polyline').setAttribute('points', coords.join(' '));
      tile.setAttribute('aria-label', label(index));
      tile.querySelector('.tile-number').textContent = (index+1)*(legacy.checked ? -1 : 1);
      tile.querySelector('.tile-name').textContent = named(index).name;
    });
  }
  function select(index) {
    selected = index;
    curve = named(index);
    low = Math.min(0, ...curve.points);
    high = Math.max(1, ...curve.points);
    tiles.forEach((tile, j) => {
      tile.setAttribute('aria-checked', String(index === j));
      tile.tabIndex = index === j ? 0 : -1;
    });
    readout.textContent = label(index);
    preview(!preference.matches);
  }
  curves.forEach((_, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.id = 'curve-' + (i+1);
    tile.setAttribute('role','radio');
    tile.innerHTML = '<svg viewBox="0 0 96 40" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg><span class="tile-label"><span class="tile-number"></span><span class="tile-name"></span></span>';
    tile.addEventListener('click', () => select(i));
    grid.append(tile);
    tiles.push(tile);
  });
  grid.addEventListener('keydown', event => {
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const targets = {ArrowRight:selected+1, ArrowLeft:selected-1, ArrowDown:selected+columns, ArrowUp:selected-columns, Home:0, End:tiles.length-1};
    if (!(event.key in targets)) return;
    event.preventDefault();
    const i = Math.min(tiles.length-1, Math.max(0,targets[event.key]));
    select(i);
    tiles[i].focus();
  });
  function updateScope() {
    panel.querySelector('[data-scope-help]').textContent = segment()
      ? '中間点で区切った前半と後半に、同じカーブを一回ずつ使います。'
      : '出発から到着まで、一回だけカーブを使います。中間点を通る時刻も変わります。';
    select(selected);
  }
  legacy.addEventListener('change', () => { drawTiles(); select(selected); });
  scope.addEventListener('change', updateScope);
  motionButton.addEventListener('click', () => preview(true));
  function followCurveLink() {
    const hash = location.hash.slice(1);
    const numbered = /^curve-([1-9]\d*)$/.exec(hash);
    const index = numbered ? Number(numbered[1]) - 1 : curves.findIndex(c =>
      c.name === 'Linear' ? hash === 'linear' : c.name.toLowerCase() === 'in' + hash);
    if (index < 0 || index >= curves.length) {
      if (hash === 'curves') panel.scrollIntoView();
      return;
    }
    legacy.checked = false;
    drawTiles();
    select(index);
    tiles[index].scrollIntoView({block: 'nearest'});
  }
  motionButton.hidden = !preference.matches;
  preference.addEventListener('change', () => {
    motionButton.hidden = !preference.matches;
    preview(!preference.matches);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(timer);
  });
  panel.hidden=false;
  drawTiles();
  updateScope();
  followCurveLink();
  window.addEventListener('hashchange', followCurveLink);
})();
