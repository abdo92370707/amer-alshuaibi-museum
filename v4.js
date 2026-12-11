'use strict';
window.MuseumPages.register('v4.js', page => {
  const all = selector => [...document.querySelectorAll(selector)];
  const q = selector => document.querySelector(selector);
  const norm = value => value.toLowerCase().normalize('NFKD')
    .replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660));
  const find = q('#find');
  if (find) {
    const cards = q('.cards');
    const articles = all('.cards article');
    const index = new Map(articles.map(article => [article, norm(article.textContent)]));
    const count = find.closest('.tools')?.querySelector('output');
    function filter() {
      const terms = norm(find.value.trim()).split(/\s+/).filter(Boolean);
      let matches = 0;
      articles.forEach(article => {
        article.hidden = !terms.every(term => index.get(article).includes(term));
        if (!article.hidden) matches++;
      });
      if (count) count.textContent = matches
        ? 'النتائج: ' + matches.toLocaleString('ar-OM') + ' من ' + articles.length.toLocaleString('ar-OM')
        : 'لا توجد نتائج. جرّب كلمة أخرى أو امسح البحث.';
    }
    find.addEventListener('input', filter);
    filter();
    let size = 100;
    const plus = q('#plus');
    const minus = q('#minus');
    for (const [button, amount] of [[plus, 15], [minus, -15]]) {
      if (!button || !cards) continue;
      button.addEventListener('click', () => {
        size = Math.min(190, Math.max(85, size + amount));
        cards.style.fontSize = size + '%';
        if (plus) plus.disabled = size >= 190;
        if (minus) minus.disabled = size <= 85;
      });
    }
    q('#print')?.addEventListener('click', () => window.print());
    page.listen(window, 'hashchange', () => {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      const target = articles.find(article => article.id === id);
      if (target?.hidden) { find.value = ''; filter(); }
    });
    for (const button of all('[data-share]')) {
      const original = button.textContent;
      let timer;
      button.addEventListener('click', async () => {
        const url = new URL(location.href);
        url.searchParams.delete('q');
        url.hash = button.dataset.share;
        try {
          await navigator.clipboard.writeText(url.href);
          button.textContent = 'نُسخ الرابط';
          clearTimeout(timer);
          timer = page.timeout(() => { button.textContent = original; }, 2500);
        } catch { window.prompt('انسخ الرابط', url.href); }
      });
    }
  }

  const stops = all('[data-time]');
  const audio = q('#biography-audio');
  if (audio && stops.length) {
    const scenes = stops.map((button, index) => q('#stop' + index));
    const chapterControls = q('.visit-chapters');
    const chapterStatus = q('[data-visit-audio-status]');
    if (chapterControls) chapterControls.hidden = false;
    let pendingTime = null;
    let loading = false;
    function show(time) {
      const active = Math.max(0, stops.filter(button => Number(button.dataset.time) <= time + .02).length - 1);
      stops.forEach((button, index) => {
        if (scenes[index]) scenes[index].hidden = index !== active;
        button.setAttribute('aria-current', String(index === active));
        button.setAttribute('aria-controls', 'stop' + index);
      });
    }
    function seek(time) {
      show(time);
      if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) {
        audio.currentTime = Number.isFinite(audio.duration) ? Math.min(time, audio.duration) : time;
        pendingTime = null;
      } else {
        pendingTime = time;
        if (!loading) { loading = true; audio.load(); }
      }
    }
    function choose(index, updateAddress) {
      const button = stops[index];
      if (!button) return;
      seek(Number(button.dataset.time));
      if (chapterStatus) {
        chapterStatus.hidden = false;
        chapterStatus.textContent = 'المحطة المختارة: ' + button.textContent.trim() + '. يمكنك تشغيل التسجيل من هنا.';
      }
      if (updateAddress) {
        const address = new URL(location.href);
        address.hash = 'stop' + index;
        try { history.replaceState(history.state, '', address); } catch { /* Choosing a chapter does not require history access. */ }
      }
    }
    function chapterFromAddress() {
      const match = /^#stop([0-5])$/.exec(location.hash);
      if (!match || !stops[Number(match[1])]) return false;
      choose(Number(match[1]), false);
      return true;
    }
    stops.forEach((button, index) => button.addEventListener('click', () => choose(index, true)));
    page.listen(window, 'hashchange', chapterFromAddress);
    audio.addEventListener('loadedmetadata', () => {
      loading = false;
      if (pendingTime !== null) seek(pendingTime);
    });
    audio.addEventListener('error', () => { loading = false; pendingTime = null; });
    audio.addEventListener('timeupdate', () => { if (pendingTime === null) show(audio.currentTime); });
    audio.addEventListener('seeked', () => show(audio.currentTime));
    if (!chapterFromAddress()) show(0);
  }

  for (const chart of all('.atlas-chart')) {
    const box = document.createElement('div');
    const tools = document.createElement('div');
    box.className = 'pan4';
    box.tabIndex = 0;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'خريطة قابلة للتمرير بعد التكبير');
    tools.className = 'zoom4';
    tools.setAttribute('role', 'group');
    tools.setAttribute('aria-label', 'مقياس الخريطة');
    chart.before(tools, box);
    box.append(chart);
    for (const size of [100, 150, 200]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = size.toLocaleString('ar-OM') + '٪';
      button.setAttribute('aria-label', 'مقياس الخريطة ' + size + '%');
      button.setAttribute('aria-pressed', String(size === 100));
      button.addEventListener('click', () => {
        const x = chart.offsetWidth > box.clientWidth ? (box.scrollLeft + box.clientWidth / 2) / chart.offsetWidth : .5;
        chart.style.width = size + '%';
        box.scrollLeft = x * chart.offsetWidth - box.clientWidth / 2;
        [...tools.children].forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      });
      tools.append(button);
    }
  }

  for (const list of all('.col-lineage-list')) {
    const names = [...list.children].map(item => item.textContent.trim());
    const select = document.createElement('select');
    const output = document.createElement('p');
    const branch = list.closest('section')?.querySelector('h2')?.textContent;
    select.className = 'family4';
    select.setAttribute('aria-label', 'تتبّع الأسماء في هذا الفرع' + (branch ? ': ' + branch : ''));
    if (list.id) select.setAttribute('aria-controls', list.id);
    output.setAttribute('role', 'status');
    select.add(new Option('تتبّع الأسماء في هذا الفرع', ''));
    names.forEach((name, index) => select.add(new Option((index + 1).toLocaleString('ar-OM') + ' · ' + name, String(index))));
    select.addEventListener('change', () => {
      output.textContent = select.value === '' ? '' : names.slice(0, Number(select.value) + 1).join(' ← ');
    });
    list.before(select, output);
  }
});
