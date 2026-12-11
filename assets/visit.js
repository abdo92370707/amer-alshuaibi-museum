'use strict';
window.MuseumPages.register('assets/visit.js', page => {
  const routes = {"life":{"label":"من حلفا إلى بيمبا","short":"السيرة","stations":[{"id":"life-1","title":"قرية حلفا"},{"id":"life-2","title":"تلميذ يرد اسمه في ترجمة أستاذه"},{"id":"life-3","title":"قاضٍ في جزيرة بيمبا"},{"id":"life-4","title":"تاريخ على هامش مخطوط"},{"id":"life-5","title":"الديوان بعد رحيل صاحبه"}]},"law":{"label":"كيف أجاب القاضي؟","short":"القضاء","stations":[{"id":"law-1","title":"سؤال من قاضٍ إلى قاضٍ"},{"id":"law-2","title":"مَن ينفق على أسرة الغائب؟"},{"id":"law-3","title":"متى يرجع صاحب الحق على المدين الأول؟"},{"id":"law-4","title":"كيف وصلت إلينا هذه المراسلات؟"}]},"poem":{"label":"المطوّع شاعرًا","short":"الشعر","stations":[{"id":"poem-1","title":"يُرسل سلامه مع الريح"},{"id":"poem-2","title":"حين يحفظ الشعر ذاكرة المرض"},{"id":"poem-3","title":"من الصفحة إلى الأداء"}]}};
  const key = 'museum.visit.v1';
  const legacyKey = 'museum.path.v5';
  const digits = value => value.toLocaleString('ar-OM');
  const lookup = new Map();
  Object.entries(routes).forEach(([route, data]) => data.stations.forEach((station, index) => {
    lookup.set(station.id, {...station, route, index, total: data.stations.length});
  }));
  const empty = () => ({version: 1, last: null, routes: Object.fromEntries(Object.keys(routes).map(name => [name, {last: null, visited: [], ended: false}]))});
  function readState() {
    const clean = empty();
    try {
      const raw = localStorage.getItem(key);
      if (raw && raw.length < 12000) {
        const value = JSON.parse(raw);
        if (value?.version === 1 && value.routes && typeof value.routes === 'object') {
          for (const name of Object.keys(routes)) {
            const entry = value.routes[name];
            if (!entry || typeof entry !== 'object') continue;
            const allowed = routes[name].stations.map(station => station.id);
            clean.routes[name] = {
              last: allowed.includes(entry.last) ? entry.last : null,
              visited: Array.isArray(entry.visited) ? allowed.filter(id => entry.visited.includes(id)) : [],
              ended: entry.ended === true
            };
          }
          clean.last = lookup.has(value.last) ? value.last : null;
          return clean;
        }
      }
      const previous = localStorage.getItem(legacyKey);
      if (lookup.has(previous)) {
        const station = lookup.get(previous);
        clean.last = previous;
        clean.routes[station.route].last = previous;
        clean.routes[station.route].visited = [previous];
      }
    } catch { /* Progress is optional; the visit itself never needs storage. */ }
    return clean;
  }
  let state = readState();
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      if (state.last) localStorage.setItem(legacyKey, state.last);
    } catch { /* Keep this page's progress in memory. */ }
  }
  function fragment() {
    try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; }
  }
  const menu = document.querySelector('[data-visit-routes]');
  if (menu) {
    const steps = [...document.querySelectorAll('[data-visit-step]')];
    const endings = [...document.querySelectorAll('[data-visit-ending]')];
    function describe(name) {
      const entry = state.routes[name];
      const count = entry.visited.length;
      const total = routes[name].stations.length;
      return 'المحطات التي فتحتها: ' + digits(count) + ' من ' + digits(total) + (entry.ended ? ' · زرت خاتمة المسار' : '');
    }
    function summaries(current) {
      for (const name of Object.keys(routes)) {
        const entry = state.routes[name];
        const previous = lookup.get(entry.last);
        document.querySelectorAll('[data-visit-resume="' + name + '"]').forEach(link => {
          link.hidden = !previous;
          if (previous) {
            link.href = '#' + previous.id;
            link.textContent = 'تابع: ' + previous.title + ' ←';
          }
        });
        document.querySelectorAll('[data-visit-summary="' + name + '"], [data-visit-step-status="' + name + '"]').forEach(output => {
          output.hidden = !entry.visited.length;
          output.textContent = describe(name);
        });
        document.querySelectorAll('[data-visit-ending-status="' + name + '"]').forEach(output => {
          output.hidden = false;
          output.textContent = entry.visited.length === routes[name].stations.length
            ? 'فتحت محطات هذا المسار جميعها. يمكنك العودة إلى أي محطة أو اختيار حكاية أخرى.'
            : 'هذه خاتمة المسار. فتحت ' + digits(entry.visited.length) + ' من ' + digits(routes[name].stations.length) + ' محطات؛ يمكنك استكشاف ما تبقّى من الخريطة أدناه.';
        });
      }
      document.querySelectorAll('[data-visit-station]').forEach(link => {
        const station = lookup.get(link.dataset.visitStation);
        if (!station) return;
        const opened = state.routes[station.route].visited.includes(station.id);
        link.classList.toggle('is-visited', opened);
        if (station.id === current) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
        link.setAttribute('aria-label', station.title + (opened ? '، سبق فتح هذه المحطة' : ''));
      });
      const resume = document.getElementById('resume5');
      const latest = lookup.get(state.last);
      if (resume) {
        resume.hidden = !latest;
        if (latest) {
          resume.href = '#' + latest.id;
          resume.textContent = 'العودة إلى آخر محطة: ' + latest.title + ' ←';
        }
      }
    }
    function render(moveFocus = false) {
      const id = fragment();
      const current = steps.find(step => step.id === id);
      const ending = endings.find(section => section.id === id);
      menu.hidden = Boolean(current || ending);
      steps.forEach(step => { step.hidden = step !== current; });
      endings.forEach(section => { section.hidden = section !== ending; });
      if (current && lookup.has(current.id)) {
        const station = lookup.get(current.id);
        const entry = state.routes[station.route];
        entry.last = station.id;
        if (!entry.visited.includes(station.id)) entry.visited.push(station.id);
        state.last = station.id;
        save();
      }
      if (ending) {
        state.routes[ending.dataset.visitEnding].ended = true;
        save();
      }
      summaries(current?.id);
      if (moveFocus) {
        (current || ending || menu).focus({preventScroll: true});
        window.scrollTo({top: 0, behavior: 'instant'});
      }
    }
    page.listen(document, 'click', event => {
      const link = event.target.closest('[data-visit-restart]');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      const name = link.dataset.visitRestart;
      if (!Object.prototype.hasOwnProperty.call(routes, name)) return;
      event.preventDefault();
      state.routes[name] = {last: null, visited: [], ended: false};
      save();
      const first = routes[name].stations[0].id;
      if (fragment() === first) render(true);
      else location.hash = first;
    });
    page.listen(window, 'hashchange', () => render(true));
    page.listen(window, 'pageshow', () => render(false));
    page.listen(window, 'storage', event => {
      if (event.key !== key) return;
      state = readState();
      summaries(fragment());
    });
    render(false);
  }

  // The query carries only an allow-listed station ID, never a destination URL.
  const parameters = new URLSearchParams(location.search);
  const from = parameters.getAll('from').length === 1 ? parameters.get('from') : null;
  const station = lookup.get(from);
  const main = document.querySelector('main');
  if (!station || !main || menu) return;
  const data = routes[station.route];
  const bar = document.createElement('aside');
  bar.className = 'visit-context';
  bar.setAttribute('lang', 'ar');
  bar.setAttribute('dir', 'rtl');
  bar.setAttribute('aria-label', 'متابعة مسار الزيارة');
  const copy = document.createElement('div');
  const label = document.createElement('small');
  label.textContent = 'ضمن مسار ' + data.short + ' · المحطة ' + digits(station.index + 1) + ' من ' + digits(station.total);
  const returnLink = document.createElement('a');
  returnLink.className = 'visit-return';
  returnLink.href = 'paths.html#' + station.id;
  returnLink.textContent = 'العودة إلى «' + station.title + '»';
  copy.append(label, returnLink);
  const next = document.createElement('a');
  next.className = 'visit-continue';
  const following = data.stations[station.index + 1];
  next.href = 'paths.html#' + (following ? following.id : station.route + '-end');
  next.textContent = following ? 'التالي: ' + following.title + ' ←' : 'إلى خاتمة المسار ←';
  bar.append(copy, next);
  main.prepend(bar);

  const base = new URL('.', location.href);
  const pages = new Set(['index.html','biography.html','atlas.html','jurisprudence.html','poetry.html','genealogy.html','gallery.html','archive.html','credits.html','tour.html','pemba.html','questions.html','search.html','en.html']);
  main.querySelectorAll('a[href]').forEach(link => {
    if (bar.contains(link)) return;
    const raw = link.getAttribute('href');
    if (!raw || raw.startsWith('#') || link.hasAttribute('download')) return;
    let destination;
    try { destination = new URL(raw, base); } catch { return; }
    const filename = destination.pathname.split('/').pop();
    if (destination.origin !== base.origin || !pages.has(filename) || destination.pathname !== new URL(filename, base).pathname) return;
    if (!destination.searchParams.has('from')) destination.searchParams.set('from', station.id);
    link.href = destination.href;
  });
});
