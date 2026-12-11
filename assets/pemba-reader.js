/* Progressive reading layers for the existing map viewer in museum.js. */
window.MuseumPages.register('assets/pemba-reader.js', page => {
  'use strict';
  const desk = document.getElementById('reading-desk');
  const lens = document.getElementById('lens');
  if (!desk || !lens) return;
  const tabs = Array.from(desk.querySelectorAll('[data-reader-tab]'));
  const panels = Array.from(desk.querySelectorAll('[data-reader-panel]'));
  const evidence = Array.from(desk.querySelectorAll('[data-map-evidence]'));
  const contexts = Array.from(desk.querySelectorAll('[data-reader-context]'));
  const spots = Array.from(desk.querySelectorAll('.spots a'));
  const title = document.getElementById('spotTitle');
  const status = document.getElementById('reader-selection-status');
  const overview = desk.querySelector('[data-reader-overview]');
  if (tabs.length !== 3 || panels.length !== 3 || !title) return;
  let activePanel = 'map-transcript';
  let lastSpot = '';

  function hashId() {
    try { return decodeURIComponent(location.hash.slice(1)); }
    catch { return ''; }
  }

  function activate(id, focusTab = false) {
    if (!panels.some(panel => panel.id === id)) return;
    activePanel = id;
    tabs.forEach(tab => {
      const selected = tab.dataset.readerTab === id;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    });
    panels.forEach(panel => { panel.hidden = panel.id !== id; });
  }

  function sync(showEvidence = false, moveFocus = false) {
    const id = hashId();
    const selected = evidence.find(item => item.dataset.mapEvidence === id);
    const key = selected ? id : '';
    evidence.forEach(item => { item.hidden = item !== selected; });
    contexts.forEach(item => { item.hidden = item.dataset.readerContext !== key; });
    if (overview) overview.hidden = Boolean(selected);
    if (selected && showEvidence) activate('map-transcript');
    else if (!selected) {
      const target = document.getElementById(id);
      const targetPanel = target && target.closest('[data-reader-panel]');
      if (targetPanel) activate(targetPanel.id);
      // A native deep link to a source subsection should reveal its details.
      if (target && target.closest('details')) target.closest('details').open = true;
    }
    if (status && key !== lastSpot) {
      const literal = selected && selected.querySelector('[data-map-literal]');
      status.textContent = selected
        ? 'الموضع المختار: ' + title.textContent + (literal ? '. النص الظاهر: ' + literal.textContent + '.' : '.')
        : 'تظهر الورقة كاملة. اختر موضعًا لقراءة تفاصيله.';
    }
    lastSpot = key;
    if (moveFocus) title.focus({preventScroll: true});
  }

  tabs.forEach((tab, index) => {
    const panel = document.getElementById(tab.dataset.readerTab);
    if (panel) {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
    }
    tab.addEventListener('click', () => activate(tab.dataset.readerTab));
    tab.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      let next;
      // In this RTL tab row the next DOM tab is visually to the left.
      if (event.key === 'ArrowLeft') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowRight') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(tabs[next].dataset.readerTab, true);
    });
  });

  spots.forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (link.hash !== location.hash) {
      const oldURL = location.href;
      try {
        history.pushState(history.state, '', location.pathname + location.search + link.hash);
        // museum.js owns zoom and listens to hashchange; preserve that contract.
        window.dispatchEvent(new HashChangeEvent('hashchange', {oldURL, newURL: location.href}));
      } catch {
        location.hash = link.hash;
      }
    }
    sync(true, true);
  }));

  page.listen(window, 'hashchange', () => sync(true));
  page.listen(window, 'pageshow', () => sync(Boolean(hashId())));
  const fit = document.getElementById('fit');
  if (fit) fit.addEventListener('click', () => sync());
  lens.addEventListener('keydown', event => {
    if (event.target === lens && event.key === 'Home' && !event.altKey && !event.ctrlKey && !event.metaKey) sync();
  });
  const readButton = document.getElementById('map-read-details');
  if (readButton) readButton.addEventListener('click', () => {
    activate('map-transcript');
    title.focus({preventScroll: true});
    title.scrollIntoView({block: 'start', behavior: 'auto'});
  });

  const copyButton = document.getElementById('copy-map-citation');
  const citation = document.getElementById('map-citation-text');
  const citationDetails = document.getElementById('map-citation');
  const copyStatus = document.getElementById('map-copy-status');
  if (copyButton && citation && citationDetails && copyStatus) {
    // Preserve line breaks without reading HTML into the clipboard.
    const citationText = Array.from(citation.childNodes).map(node =>
      node.nodeName === 'BR' ? '\n' : node.textContent
    ).join('').trim();
    copyButton.addEventListener('click', async () => {
      copyButton.disabled = true;
      copyStatus.textContent = '';
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(citationText);
        copyStatus.textContent = 'نُسخت الإحالة مع رابط المصدر والرخصة.';
      } catch {
        citationDetails.open = true;
        citation.focus();
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(citation);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        copyStatus.textContent = 'تعذّر النسخ التلقائي. نص الإحالة ظاهر أدناه؛ يمكنك نسخه يدويًا.';
      } finally {
        copyButton.disabled = false;
      }
    });
    const actions = desk.querySelector('.reader-citation-actions');
    if (actions) actions.hidden = false;
  }

  desk.classList.add('reader-ready');
  const tabList = desk.querySelector('.reader-tabs');
  if (tabList) tabList.hidden = false;
  const controls = document.querySelector('.map-controls');
  if (controls) controls.hidden = false;
  const help = document.getElementById('map-view-help');
  if (help) help.hidden = false;
  activate(activePanel);
  sync(true);
});
