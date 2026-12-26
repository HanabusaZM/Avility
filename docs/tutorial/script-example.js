(() => {
  const copy = document.getElementById('copy-lines');
  const source = document.getElementById('script-text');
  const status = document.getElementById('copy-status');
  if (!navigator.clipboard?.writeText) return;
  let timer;
  copy.hidden = false;
  copy.onclick = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(source.textContent);
      status.textContent = '2行をコピーしました';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(source);
      status.textContent = '選択した2行をコピーしてください';
    }
    timer = setTimeout(() => { status.textContent = ''; }, 4000);
  };
})();
