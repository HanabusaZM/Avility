const viewer = document.querySelector('#viewer');
const largeImage = document.querySelector('#viewer-image');
const caption = document.querySelector('#viewer-caption');

if (typeof viewer.showModal === 'function') {
  for (const link of document.querySelectorAll('.lightbox-link')) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      caption.textContent = link.dataset.caption;
      largeImage.alt = link.querySelector('img').alt;
      largeImage.src = link.href;
      viewer.showModal();
    });
  }
  viewer.querySelector('button').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
}
