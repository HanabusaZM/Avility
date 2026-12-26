(() => {
  const group = document.querySelector('.layout-choice');
  const modes = group.querySelectorAll('[data-layout]');
  const link = document.querySelector('#layouts .stage');
  const screen = link.querySelector('img');
  const caption = document.getElementById('layout-label');
  const switcher = document.querySelector('#layouts .arrange');
  const descriptions = {
    aviutl2: ['AviUtl2風では、左に設定、右に時間制御があります。','時間制御を左の設定タブにまとめて、プレビューを広げた例です。'],
    ymm4: ['YMM4風では、右にアイテム、タイムラインの上にシーンタブがあります。','右にあったアイテムを左に移した例です。']
  };
  const choices = {aviutl2:false,ymm4:false};
  let mode='aviutl2';
  function show() {
    const alt=choices[mode];
    const label=mode==='aviutl2'?'AviUtl2風':'YMM4風';
    const desc=descriptions[mode][Number(alt)];
    const name='ロゴアニメの編集画面（'+label+'・'+(alt?'配置例':'標準配置')+'）';
    const path='assets/'+(alt?'wide':'logo')+'-'+mode+'.png';
    for(const button of modes) button.setAttribute('aria-pressed',String(mode===button.dataset.layout));
    switcher.setAttribute('aria-pressed',String(alt));
    switcher.querySelector('span').textContent=alt?'標準配置を見る':'配置例を見る';
    if (screen.getAttribute('src')!==path) link.href=screen.src=path;
    screen.alt='「Frames」のロゴアニメ。'+desc;
    link.setAttribute('aria-label',name+'を拡大');
    link.dataset.caption=name;
    caption.textContent=desc;
  }
  for(const b of modes) b.addEventListener('click',()=>{mode=b.dataset.layout;show()});
  switcher.addEventListener('click',()=>{choices[mode]=!choices[mode];show()});
  group.hidden=switcher.hidden=false;
  show();
})();

/* The same 240-frame sequence drives play, keyboard stepping and scrubbing. */
(() => {
  const controls = document.querySelector('.transport');
  const layers = [...document.querySelectorAll('#film-frames use')];
  const holes = document.getElementById('holes');
  const play = document.getElementById('run-mark');
  const seek = document.getElementById('mark-seek');
  const code = document.getElementById('mark-code');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const smooth = t => t < 0 ? 0 : t > 1 ? 1 : (1-Math.cos(Math.PI*t)) / 2;
  let id, start, current;
  function draw(f) {
    if (f === current) return;
    current = f;
    layers.forEach((el, j) => {
      const i = 6 - j;
      const spread = 1 - smooth((f-6-j*3)/72) + smooth((f-113-i*5)/84);
      const turn = Math.sin(Math.PI*spread);
      const x = 198 + (i*66-198)*spread;
      const y = -84 + (84-i*28)*spread - (i+1)*4*turn;
      el.setAttribute('transform', 'translate('+x+' '+y+') rotate('+((i-3)*turn*2.35)+' 507 505)');
      if (i===0) holes.setAttribute('transform',el.getAttribute('transform'));
      el.setAttribute('visibility', i && spread===0 ? 'hidden' : 'visible');
    });
    const pad = n => String(n).padStart(2,'0');
    seek.value = f;
    seek.setAttribute('aria-valuetext', Math.floor(f/60)+'秒 '+f%60+'フレーム');
    seek.parentNode.style.setProperty('--pos', f/239*100+'%');
    code.textContent = '00:'+pad(Math.floor(f/60))+':'+pad(f%60);
  }
  function pause() {
    cancelAnimationFrame(id); id = 0;
    play.classList.remove('playing');
    play.setAttribute('aria-label','ロゴアニメを再生');
  }
  function tick(t) {
    draw(Math.max(0,Math.min(239,Math.floor((t-start)*.06))));
    if(current === 239) pause();
    else id=requestAnimationFrame(tick);
  }
  function run() {
    start=performance.now() - (current>=239 ? 0 : current/0.06);
    play.classList.add('playing');
    play.setAttribute('aria-label','ロゴアニメを一時停止');
    id=requestAnimationFrame(tick);
  }
  play.onclick = () => id ? pause() : run();
  seek.oninput = () => {pause();draw(Number(seek.value));};
  seek.onpointerdown = pause;
  document.addEventListener('visibilitychange', () => {if (document.hidden) pause();});
  reduced.addEventListener('change', pause);
  controls.hidden=false;
  draw(0);

  document.querySelectorAll('.example').forEach(link=>{
    const v=link.querySelector('video');
    function preview(){
      if(reduced.matches) return;
      if(!v.hasAttribute('src')) v.src=v.dataset.src;
      v.play().catch(()=>{});
    }
    function reset(){v.pause(); v.removeAttribute('src');v.load();}
    link.onpointerenter=e=>{if(e.pointerType==='mouse') preview();};
    link.onfocus=preview;
    link.onblur=link.onpointerleave=v.onended=reset;
  });
})();
