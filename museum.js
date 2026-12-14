'use strict';
window.MuseumPages.register('museum.js', page => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const num = value => value.toLocaleString('ar-EG');
  const hash = () => {
    try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; }
  };

  const landscape = $('#land');
  if (landscape) {
    const scenes = [
      ['settlement', 'بيوت عند سفح الجبل', 1280],
      ['falaj', 'الفلج بين النخيل', 1280],
      ['canyon', 'الممرّ المائي', 1024]
    ];
    let current = 0;
    for (const [id, direction] of [['back5', -1], ['next5', 1]]) {
      const button = $('#' + id);
      if (!button) continue;
      button.addEventListener('click', () => {
        current = (current + direction + scenes.length) % scenes.length;
        const [file, title, width] = scenes[current];
        const path = 'assets/images/' + file + '-wadi-khalid';
        landscape.srcset = path + '-mobile.webp 480w, ' + path + '-sm.webp 720w, ' + path + '.webp ' + width + 'w';
        landscape.sizes = '100vw';
        landscape.src = path + '.webp';
        landscape.alt = title + ' في وادي بني خالد اليوم';
        const credit = $('#credit5');
        if (credit) credit.textContent = title + ' · ' + num(current + 1) + ' من ' + num(scenes.length);
      });
    }
  }

  const routes = $('#routes');
  if (routes && !routes.hasAttribute('data-visit-routes')) {
    const steps = all('.step5');
    const resume = $('#resume5');
    // Keep earlier visitors' progress when upgrading the museum.
    const key = 'museum.path.v5';
    function route(moveFocus) {
      const current = steps.find(step => step.id === hash());
      routes.hidden = Boolean(current);
      steps.forEach(step => { step.hidden = step !== current; });
      if (resume) {
        try {
          if (current) localStorage.setItem(key, current.id);
          const previous = steps.find(step => step.id === localStorage.getItem(key));
          resume.hidden = !previous;
          if (previous) {
            resume.href = '#' + previous.id;
            resume.textContent = 'تابع من آخر محطة زرتها · ' + previous.querySelector('h2').textContent;
          }
        } catch { /* Trails remain usable when storage is unavailable. */ }
      }
      if (moveFocus) {
        (current || routes).focus({preventScroll: true});
        window.scrollTo({top: 0, behavior: 'instant'});
      }
    }
    route(false);
    page.listen(window, 'hashchange', () => route(true));
    page.listen(window, 'pageshow', () => route(false));
  }

  const sheet = $('#sheet');
  const lens = $('#lens');
  if (!sheet || !lens) return;
  const layout = $('.lenslayout');
  const title = $('#spotTitle');
  const body = $('#spotText');
  const scale = $('#scale');
  const zoomIn = $('#zin');
  const zoomOut = $('#zout');
  const fit = $('#fit');
  const expand = $('#expand');
  if (!layout || !title || !body || !scale || !zoomIn || !zoomOut || !fit || !expand) return;
  const base = [title.textContent, body.textContent];
  const spots = {
    wete: [.522, .481, 9, 'ويتة على الساحل الغربي', 'ابحث عن كلمة WETI قرب الخط الأزرق. يربط هذا الاسم ما نقرأه في سيرة الشيخ ببلدة على الساحل. لا تكفي الورقة لتعيين كشكاش بدقة.'],
    grid: [.56, .57, 3.6, 'كيف تُقرأ الخطوط؟', 'تُقسّم الخطوط الزرقاء المساحة إلى أوراق مسح مرقّمة. لاحظ اختلافها عن الخط الداكن المتعرّج الذي يرسم الساحل.'],
    mark: [.805, .874, 10, 'علامتان لفهرسة الورقة', 'تظهر أسفل الورقة علامة WOMAT 97. ولطلب هذه الخريطة استخدم رقم الحفظ الوارد في فهرس المكتبة البريطانية، WOOS/10/1.']
  };
  const clamp = value => Math.min(1, Math.max(0, value));
  let zoom = 1;
  let viewport = {width: lens.clientWidth, height: lens.clientHeight};
  // A physical map has left-to-right coordinates even inside an Arabic page.
  lens.dir = 'ltr';
  scale.setAttribute('aria-live', 'polite');
  expand.setAttribute('aria-pressed', 'false');
  function center(size = {width: lens.clientWidth, height: lens.clientHeight}) {
    return [
      sheet.offsetWidth <= size.width ? .5 : clamp((lens.scrollLeft + size.width / 2) / sheet.offsetWidth),
      sheet.offsetHeight <= size.height ? .5 : clamp((lens.scrollTop + size.height / 2) / sheet.offsetHeight)
    ];
  }
  function draw(value, x = .5, y = .5) {
    zoom = Math.min(24, Math.max(1, Number.isFinite(value) ? value : 1));
    // The full scan is needed only when the visitor starts inspecting its details.
    if (zoom > 1 && sheet.dataset.fullSrc) {
      const preview = sheet.src;
      sheet.addEventListener('error', () => { sheet.src = preview; }, {once: true});
      const detail = new Image();
      detail.src = sheet.dataset.fullSrc;
      const ready = () => {
        if (!page.signal.aborted && zoom > 1) { sheet.src = detail.src; }
        else if (!page.signal.aborted) sheet.dataset.fullSrc = detail.src;
      };
      if (detail.decode) detail.decode().then(ready, () => { sheet.dataset.fullSrc = detail.src; });
      else detail.onload = ready;
      delete sheet.dataset.fullSrc;
    }
    viewport = {width: lens.clientWidth, height: lens.clientHeight};
    const height = Math.min(viewport.height, viewport.width * 4473 / 2496) * zoom;
    sheet.style.height = height + 'px';
    sheet.style.width = height * 2496 / 4473 + 'px';
    lens.scrollLeft = clamp(x) * sheet.offsetWidth - viewport.width / 2;
    lens.scrollTop = clamp(y) * sheet.offsetHeight - viewport.height / 2;
    scale.textContent = num(Math.round(zoom * 100)) + '٪';
    zoomIn.disabled = zoom >= 24;
    zoomOut.disabled = zoom <= 1;
  }
  function locate() {
    const selected = Object.prototype.hasOwnProperty.call(spots, hash()) ? spots[hash()] : [.5, .5, 1, ...base];
    draw(selected[2], selected[0], selected[1]);
    title.textContent = selected[3];
    body.textContent = selected[4];
    all('.spots a').forEach(link => {
      if (link.hash === location.hash && location.hash) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  function reset() {
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch { /* Embedded previews may restrict history. */ }
    draw(1);
    title.textContent = base[0];
    body.textContent = base[1];
    all('.spots a').forEach(link => link.removeAttribute('aria-current'));
  }
  zoomIn.addEventListener('click', () => draw(zoom * 1.5, ...center()));
  zoomOut.addEventListener('click', () => draw(zoom / 1.5, ...center()));
  fit.addEventListener('click', reset);
  expand.addEventListener('click', () => {
    const position = center();
    const expanded = layout.classList.toggle('big');
    expand.textContent = expanded ? 'العرض العادي' : 'توسيع العرض';
    expand.setAttribute('aria-pressed', String(expanded));
    lens.style.height = expanded ? '76svh' : '';
    draw(zoom, ...position);
    lens.scrollIntoView({block: 'start'});
  });
  all('.spots a').forEach(link => link.addEventListener('click', () => {
    if (link.hash === location.hash) locate();
    if (innerWidth < 801) lens.scrollIntoView({block: 'center'});
  }));
  lens.addEventListener('keydown', event => {
    if (event.target !== lens || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      draw(zoom * 1.5, ...center());
    } else if (event.key === '-') {
      event.preventDefault();
      draw(zoom / 1.5, ...center());
    } else if (event.key === 'Home') {
      event.preventDefault();
      reset();
    }
    // Native arrow/PageUp/PageDown scrolling stays available to keyboard users.
  });
  let drag;
  sheet.draggable = false;
  lens.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    event.preventDefault();
    lens.focus({preventScroll: true});
    lens.setPointerCapture(event.pointerId);
    drag = [event.clientX, event.clientY, lens.scrollLeft, lens.scrollTop];
  });
  lens.addEventListener('pointermove', event => {
    if (!drag) return;
    lens.scrollLeft = drag[2] + drag[0] - event.clientX;
    lens.scrollTop = drag[3] + drag[1] - event.clientY;
  });
  const endDrag = () => { drag = null; };
  lens.addEventListener('pointerup', endDrag);
  lens.addEventListener('pointercancel', endDrag);
  lens.addEventListener('lostpointercapture', endDrag);
  page.listen(window, 'hashchange', locate);
  function resize() {
    if (viewport.width === lens.clientWidth && viewport.height === lens.clientHeight) return;
    const position = center(viewport);
    draw(zoom, ...position);
  }
  if ('ResizeObserver' in window) page.observe(new ResizeObserver(resize), lens);
  else page.listen(window, 'resize', resize);
  locate();
});
