'use strict';

window.MuseumPages.register('assets/biography-explorer.js', page => {
  const explorer = document.querySelector('.bio-explorer');
  if (!explorer) return;

  const list = explorer.querySelector('.bio-station-list');
  const tabs = [...list.querySelectorAll('a[href^="#"]')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const controls = explorer.querySelector('.bio-reader-controls');
  const previous = explorer.querySelector('[data-bio-prev]');
  const next = explorer.querySelector('[data-bio-next]');
  const position = explorer.querySelector('.bio-reader-position');
  if (!tabs.length || panels.some(panel => !panel) || !controls || !previous || !next || !position) return;

  let current = 0;

  function select(index, { historyMode = null, focus = null } = {}) {
    if (index < 0 || index >= tabs.length) return;
    current = index;
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
      panels[i].tabIndex = active ? 0 : -1;
    });
    previous.disabled = index === 0;
    next.disabled = index === tabs.length - 1;
    const label = 'المحطة ' + (index + 1).toLocaleString('ar-OM') + ' من ' + tabs.length.toLocaleString('ar-OM');
    position.textContent = label;
    if (historyMode && location.hash !== tabs[index].hash) {
      try {
        history[historyMode + 'State'](null, '', tabs[index].hash);
      } catch {
        // A restricted preview may deny URL updates; the reading panel still works.
      }
    }
    list.style.setProperty('--bio-progress', index / Math.max(tabs.length - 1, 1));
    if (focus === 'tab') tabs[index].focus({ preventScroll: true });
    if (focus === 'panel') {
      panels[index].focus({ preventScroll: true });
      panels[index].scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  function fromAddress() {
    const index = tabs.findIndex(tab => tab.hash === location.hash);
    if (index >= 0) select(index);
    else if (!location.hash || location.hash === '#timeline') select(0);
  }

  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'محطات حياة الشيخ وأثره');
  list.setAttribute('aria-orientation', 'horizontal');

  tabs.forEach((tab, index) => {
    tab.parentElement.setAttribute('role', 'presentation');
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      select(index, { historyMode: 'push' });
    });
    tab.addEventListener('keydown', event => {
      let target = index;
      // In the horizontal RTL rail, moving left advances through the story.
      if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') target = (index + 1) % tabs.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowRight') target = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = tabs.length - 1;
      else if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        select(index, { historyMode: 'push' });
        return;
      } else return;
      event.preventDefault();
      select(target, { historyMode: 'replace', focus: 'tab' });
    });
  });

  previous.addEventListener('click', () => select(current - 1, { historyMode: 'push', focus: 'panel' }));
  next.addEventListener('click', () => select(current + 1, { historyMode: 'push', focus: 'panel' }));
  page.listen(window, 'hashchange', fromAddress);
  page.listen(window, 'popstate', fromAddress);


  explorer.classList.add('is-enhanced');
  controls.hidden = false;
  explorer.querySelector('.bio-keyboard-note').hidden = false;
  select(Math.max(0, tabs.findIndex(tab => tab.hash === location.hash)));

});
