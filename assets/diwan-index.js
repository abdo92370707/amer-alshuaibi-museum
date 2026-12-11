'use strict';
window.MuseumPages.register('assets/diwan-index.js', page => {
  const input = document.getElementById('diwan-find');
  if (!input) return;
  const items = Array.from(document.querySelectorAll('.diwan-links li'));
  const clear = document.getElementById('diwan-clear');
  const count = document.getElementById('diwan-count');
  const empty = document.getElementById('diwan-empty');
  const normalize = text => text.normalize('NFKD').replace(/[\u0640\u064b-\u065f\u0670]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[٠-٩]/g, n => String(n.charCodeAt(0) - 1632)).toLowerCase();
  const indexed = items.map(item => ({ item, text: normalize(item.textContent) }));
  const filter = () => {
    const tokens = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    let visible = 0;
    indexed.forEach(({ item, text }) => {
      item.hidden = !tokens.every(token => text.includes(token));
      if (!item.hidden) visible += 1;
    });
    count.textContent = `${visible.toLocaleString('ar-EG')} من ${items.length.toLocaleString('ar-EG')} عنوانًا`;
    empty.hidden = visible > 0;
    clear.disabled = input.value.length === 0;
  };
  input.closest('.diwan-tools').hidden = false;
  input.addEventListener('input', filter);
  clear.addEventListener('click', () => { input.value = ''; filter(); input.focus(); });
  filter();
});
