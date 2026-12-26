// 共通の検索表記。画面やダウンロードファイルには元の名前を使う。
const avilitySearch = (() => {
  const fold = value => value.normalize('NFKC').toLocaleLowerCase('ja').trim()
    .replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  const effectName = value => fold(value).replace(/[\s()・]/gu, '').replace(/形/g, '型');
  return {fold, effectName};
})();
