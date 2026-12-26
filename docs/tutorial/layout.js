for (const example of document.querySelectorAll('.arrangement')) {
  const choices = example.querySelector('.pair-switch');
  const link = example.querySelector('.lightbox-link');
  const expand = example.querySelector('.expand');
  const image = link.querySelector('img');
  for (const choice of choices.querySelectorAll('button')) {
    choice.addEventListener('click', () => {
      for (const button of choices.children) button.setAttribute('aria-pressed', String(choice === button));
      link.href = expand.href = image.src = '../assets/' + choice.dataset.file;
      link.dataset.focus = choice.dataset.file.startsWith('logo') ? '.88 .16' : '.13 .16';
      example.querySelector('figcaption').textContent = image.alt = choice.dataset.alt;
    });
  }
  choices.hidden = false;
  if (typeof document.getElementById('viewer')?.showModal==='function') {
    expand.addEventListener('click', event => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      link.click();
    });
  }
}
