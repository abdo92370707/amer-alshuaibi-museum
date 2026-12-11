'use strict';
window.MuseumPages.register('assets/search.js', page => {
  const form = document.getElementById('museum-search-form');
  const input = document.getElementById('museum-search-query');
  const scope = document.getElementById('museum-search-scope');
  const list = document.getElementById('museum-search-results');
  const status = document.getElementById('museum-search-status');
  const heading = document.getElementById('museum-search-heading');
  const more = document.getElementById('museum-search-more');
  const empty = document.getElementById('museum-search-empty');
  const fallback = document.getElementById('museum-search-fallback');
  const data = window.MUSEUM_SEARCH_INDEX;
  if (!form || !input || !scope || !list || !status || !heading || !more || !empty || !fallback) return;
  if (!data || !Array.isArray(data.pages) || !Array.isArray(data.entries)) {
    status.textContent = 'تعذّر تحميل فهرس البحث. يمكنك الوصول إلى القاعات من الروابط أدناه.';
    return;
  }

  const fold = value => String(value).normalize('NFKD')
    .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200c-\u200f]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0))
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const digits = new Intl.NumberFormat('ar-OM-u-nu-arab');
  const pages = new Map(data.pages.map(page => [page.id, page]));
  const records = data.entries.filter(entry => pages.has(entry.page) && entry.href.split('#')[0] === entry.page)
    .map(entry => ({ ...entry, foldedTitle: fold(entry.title), foldedText: fold(entry.title + ' ' + entry.text) }));
  let visible = 12;
  let matches = [];
  let timer;

  for (const page of data.pages) {
    const option = document.createElement('option');
    option.value = page.id;
    option.textContent = page.title;
    if (page.lang === 'en') option.lang = 'en';
    scope.append(option);
  }

  function snippet(entry, terms) {
    const page = pages.get(entry.page);
    if (!terms.length) return page.summary;
    const paragraphs = entry.text.split(/(?<=[.؟؛!])\s+/);
    let passage = paragraphs.find(text => terms.every(term => fold(text).includes(term)))
      || paragraphs.find(text => terms.some(term => fold(text).includes(term))) || entry.text;
    if (passage.length <= 220) return passage;
    const firstMatch = Math.min(...terms.map(term => fold(passage).indexOf(term)).filter(index => index >= 0));
    const offset = Number.isFinite(firstMatch) ? Math.max(0, firstMatch - 65) : 0;
    const start = offset > 0 ? passage.indexOf(' ', offset) + 1 : 0;
    passage = (start > 0 ? '… ' : '') + passage.slice(start, start + 215).replace(/\s+\S*$/, '') + '…';
    return passage;
  }

  function search(terms, phrase) {
    if (!terms.length) {
      return records.filter(record => record.kind === 'page' && (!scope.value || record.page === scope.value));
    }
    const candidates = records.filter(record => (!scope.value || record.page === scope.value)
      && terms.every(term => record.foldedText.includes(term)));
    const score = record => (record.foldedTitle === phrase ? 150 : 0)
      + (record.foldedTitle.includes(phrase) ? 60 : 0)
      + terms.reduce((sum, term) => sum + (record.foldedTitle.includes(term) ? 18 : 0), 0)
      + (record.kind === 'section' ? 4 : 0);
    const groups = new Map();
    for (const record of candidates) {
      if (!groups.has(record.page)) groups.set(record.page, []);
      groups.get(record.page).push(record);
    }
    const selected = [];
    for (const group of groups.values()) {
      group.sort((a, b) => score(b) - score(a));
      const page = group.find(record => record.kind === 'page');
      const sections = group.filter(record => record.kind === 'section');
      // A title match belongs to the hall itself; other queries lead to its closest sections.
      if (page && terms.every(term => page.foldedTitle.includes(term))) selected.push(page);
      else if (sections.length) selected.push(...sections.slice(0, 2));
      else if (page) selected.push(page);
    }
    return selected.sort((a, b) => score(b) - score(a));
  }

  function writeAddress() {
    const url = new URL(location.href);
    const query = input.value.trim();
    if (query) url.searchParams.set('q', query); else url.searchParams.delete('q');
    if (scope.value) url.searchParams.set('page', scope.value); else url.searchParams.delete('page');
    try { history.replaceState(history.state, '', url); } catch { /* Search also works in restricted previews. */ }
  }

  function render(updateAddress = true) {
    const phrase = fold(input.value);
    const terms = [...new Set(phrase.split(/\s+/).filter(Boolean))];
    matches = search(terms, phrase);
    const fragment = document.createDocumentFragment();
    for (const entry of matches.slice(0, visible)) {
      const page = pages.get(entry.page);
      const item = document.createElement('li');
      item.className = 'search-result';
      if (entry.lang === 'en') { item.lang = 'en'; item.dir = 'ltr'; }
      const trail = document.createElement('p');
      trail.className = 'search-result-path';
      trail.textContent = entry.kind === 'section' ? page.title : (entry.lang === 'en' ? 'Museum guide · English' : 'من صفحات المتحف');
      const title = document.createElement('h3');
      const link = document.createElement('a');
      link.href = entry.href;
      link.textContent = entry.title;
      title.append(link);
      const excerpt = document.createElement('p');
      excerpt.className = 'search-result-excerpt';
      excerpt.textContent = snippet(entry, terms);
      item.append(trail, title, excerpt);
      fragment.append(item);
    }
    list.replaceChildren(fragment);
    empty.hidden = matches.length > 0;
    more.hidden = matches.length <= visible;
    more.textContent = 'عرض نتائج إضافية (' + digits.format(Math.min(12, Math.max(0, matches.length - visible))) + ')';
    heading.textContent = terms.length ? 'نتائج البحث' : 'استكشف صفحات المتحف';
    status.textContent = terms.length
      ? 'نتائج البحث: ' + digits.format(matches.length) + (matches.length > visible ? ' · المعروض الآن: ' + digits.format(visible) : '')
      : 'صفحات متاحة: ' + digits.format(matches.length) + (matches.length > visible ? ' · المعروض الآن: ' + digits.format(visible) : '');
    if (updateAddress) writeAddress();
  }

  function restore() {
    clearTimeout(timer);
    const params = new URLSearchParams(location.search);
    input.value = (params.get('q') || '').slice(0, input.maxLength);
    const selectedPage = params.get('page') || '';
    scope.value = pages.has(selectedPage) ? selectedPage : '';
    visible = 12;
    render(false);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    clearTimeout(timer);
    visible = 12;
    render();
    heading.focus();
  });
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = page.timeout(() => { visible = 12; render(); }, 140);
  });
  scope.addEventListener('change', () => { clearTimeout(timer); visible = 12; render(); });
  form.addEventListener('reset', () => {
    clearTimeout(timer);
    page.frame(() => { visible = 12; render(); input.focus(); });
  });
  more.addEventListener('click', () => {
    const firstNew = visible;
    visible += 12;
    render(false);
    list.children[firstNew]?.querySelector('a')?.focus({ preventScroll: true });
  });
  page.listen(window, 'popstate', restore);
  form.hidden = false;
  fallback.hidden = true;
  restore();
});
