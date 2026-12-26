(() => {
  const viewer = document.getElementById('viewer');
  if (!viewer || typeof viewer.showModal!=='function') return;
  const image = viewer.querySelector('#viewer-image');
  const surface = viewer.querySelector('.viewer-surface');
  const title = viewer.querySelector('#viewer-caption');
  const zoom = viewer.querySelector('.viewer-zoom');
  let focus = [.5,.5], request = 0;
  function scale(on, [x,y]=focus) {
    viewer.classList.toggle('zoomed',on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on?'全体':'拡大';
    surface.scrollLeft = on ? image.clientWidth*x-surface.clientWidth/2 : 0;
    surface.scrollTop = on ? image.clientHeight*y-surface.clientHeight/2 : 0;
  }
  for (const link of document.querySelectorAll('.lightbox-link')) {
    link.addEventListener('click', async e => {
      if (e.button!==0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const id=++request;
      const original=link.querySelector('img');
      title.textContent=link.dataset.caption;
      image.alt=original.alt;
      image.src=link.href;
      focus = link.dataset.focus ? link.dataset.focus.split(' ').map(Number) :
          link.matches('.feature:first-child a') ? [.72,.5] : [.5,.5];
      zoom.disabled=true;
      scale(false);
      viewer.showModal();
      try {await image.decode()} catch {
        if(id===request && viewer.open){viewer.close();location.href=link.href}
        return;
      }
      if (id!==request || !viewer.open) return;
      const size = Math.max(image.clientWidth*1.65,
          Math.min(image.naturalWidth,Number(original.getAttribute('width')) || image.naturalWidth));
      viewer.style.setProperty('--enlarged',Math.ceil(size)+'px');
      zoom.disabled=false;
    });
  }
  zoom.addEventListener('click',()=>scale(!viewer.classList.contains('zoomed')));
  image.addEventListener('click', e => {
    if(zoom.disabled) return;
    const box = image.getBoundingClientRect();
    scale(!viewer.classList.contains('zoomed'),[(e.clientX-box.x)/box.width,(e.clientY-box.y)/box.height]);
  });
  viewer.querySelector('.viewer-close').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('close',()=>{request++;scale(false);image.removeAttribute('src')});
  viewer.addEventListener('click', e=>{
    if(e.target!==viewer) return;
    const b=viewer.getBoundingClientRect();
    if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) viewer.close();
  });
})();
