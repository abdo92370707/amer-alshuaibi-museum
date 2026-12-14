/* The hall, the archive and the reading desk share one on-demand lightbox.
   For more scans use data-object="manuscript" or "seal" and the same credit
   fields as the map. A photograph can have a registered earlier view only
   if a curator supplies all past-* credit fields and data-same-view="yes". */
window.MuseumPages.register('assets/objects.js', page => {
  'use strict';
  const pair = document.querySelector('#compare-pemba');
  if (pair) {
    const locate = pair.querySelector('.obj-locate');
    const old = pair.querySelector('.obj-before img');
    locate.hidden = false;
    locate.addEventListener('click', () => {
      const on = pair.classList.toggle('obj-near');
      locate.setAttribute('aria-pressed', String(on));
      locate.textContent = on ? 'عُد إلى الجزيرة كاملة' : 'حدّد ويتة في الخريطتين';
      if (on && !old.dataset.requested) {
        old.dataset.requested = 'true';
        const scan = new Image();
        scan.onload = async () => {
          if (scan.decode) { try { await scan.decode(); } catch { return; } }
          if (!old.isConnected) return;
          scan.alt = old.alt;
          old.replaceWith(scan);
        };
        scan.src = 'assets/maps/pemba.webp';
      }
    });
    // The text fragment below the reader may still be hidden when the
    // browser resolves the anchor. Return to the map after its reader syncs.
    pair.querySelector('.obj-links a').addEventListener('click', event => {
      if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      page.frame(() => document.getElementById('lens')?.scrollIntoView({block:'center'}));
    });
  }
  const targets = [...document.querySelectorAll('.photo-open, a[data-object][data-file][data-source][data-author][data-license-url]')];
  if (!targets.length || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const gallery = targets.filter(link => link.matches('.photo-open'));
  const detailMap = [
    ['اسم ويتة', .522, .481, 9, '#wete'],
    ['شبكة المسح', .56, .57, 3.6, '#grid'],
    ['علامة الفهرسة', .805, .874, 10, '#mark']
  ];
  const wetiPlate = [
    ['تعليق الصورة الأولى', .52, .458, 5],
    ['قوس الكنيسة', .59, .683, 2.6],
    ['اسم ويتة المطبوع', .52, .947, 5]
  ];
  const digits = new Intl.NumberFormat('ar-OM-u-nu-arab', {useGrouping:false});
  const dialog = document.createElement('dialog');
  dialog.className = 'obj-dialog photo-dialog';
  dialog.setAttribute('aria-labelledby', 'photo-title');
  dialog.setAttribute('aria-describedby', 'photo-description');
  dialog.innerHTML = `
    <div class="obj-bar">
      <p data-counter aria-live="polite" aria-atomic="true"></p>
      <div class="obj-keys">
        <button type="button" data-previous aria-label="الصورة السابقة" title="الصورة السابقة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></button>
        <button type="button" data-next aria-label="الصورة التالية" title="الصورة التالية"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H4M11 5l-7 7 7 7"/></svg></button>
        <button type="button" data-close aria-label="إغلاق العارض" title="إغلاق العارض" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
      </div>
    </div>
    <div class="obj-frame">
      <div class="obj-stage lightbox-media" tabindex="0" role="region" dir="ltr" aria-label="مساحة الفحص" aria-describedby="obj-help">
        <div class="obj-plane"></div>
        <p class="obj-status" role="status" dir="rtl" hidden></p>
      </div>
      <div class="obj-tools" role="group" aria-label="أدوات الفحص">
        <button type="button" data-plus aria-label="تكبير" title="تكبير"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16"/></svg></button>
        <output data-ratio aria-label="نسبة التكبير"></output>
        <button type="button" data-minus aria-label="تصغير" title="تصغير"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/></svg></button>
        <button type="button" data-fit aria-label="استعادة العرض الكامل" title="استعادة العرض الكامل"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6M8 8h8v8H8z"/></svg></button>
        <button type="button" data-contrast aria-pressed="false" aria-label="تعزيز تباين الوثيقة" title="تعزيز تباين الوثيقة"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 010 17Z" fill="currentColor"/></svg></button>
      </div>
    </div>
    <div class="obj-info">
      <p class="obj-date"></p>
      <h2 id="photo-title" aria-live="polite"></h2>
      <p id="photo-description"></p>
      <div data-spots></div>
      <div data-past-panel hidden>
        <label>قارن الصورتين <input type="range" dir="ltr" min="0" max="100" value="50"></label>
        <p><a data-past-link target="_blank" rel="noopener noreferrer"></a> · <a data-past-rights target="_blank" rel="noopener noreferrer"></a></p>
      </div>
      <p class="obj-source"><bdi data-author></bdi> · <a data-original target="_blank" rel="noopener noreferrer">المصدر</a> · <a data-license target="_blank" rel="noopener noreferrer" dir="ltr"></a></p>
      <p id="obj-help">كبّر بالنقر المزدوج أو بإصبعين، ثم اسحب المشهد. استخدم + و− للتكبير والتصغير، والأسهم للتحريك بعد التكبير، و<kbd>0</kbd> للعودة.</p>
    </div>`;
  const q = selector => dialog.querySelector(selector);
  const stage = q('.obj-stage');
  const plane = q('.obj-plane');
  const status = q('.obj-status');
  const close = q('[data-close]');
  const next = q('[data-next]');
  const prev = q('[data-previous]');
  const contrast = q('[data-contrast]');
  const spots = q('[data-spots]');
  const past = q('[data-past-panel]');
  const slider = past.querySelector('input');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Map();
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let opener, selected, current, version = 0, full = '', requested = false, limit = 5;
  let x = 0, y = 0, scale = 1, width = 0, height = 0, sw = 0, sh = 0;
  let start, previous, motion, lastRatio;

  function announce(text = '') {
    status.hidden = !text;
    status.textContent = text;
  }
  function bounds() {
    const oldWidth = width, oldHeight = height;
    sw = stage.clientWidth;
    sh = stage.clientHeight;
    if (!current || !current.naturalWidth || !sw || !sh) return;
    const ratio = current.naturalWidth / current.naturalHeight;
    width = Math.min(sw, sh * ratio);
    height = width / ratio;
    if (oldWidth && oldHeight) { x *= width / oldWidth; y *= height / oldHeight; }
    plane.style.width = width + 'px';
    plane.style.height = height + 'px';
    draw();
  }
  function draw(smooth = false) {
    const dx = Math.max(0, (width * scale - sw) / 2);
    const dy = Math.max(0, (height * scale - sh) / 2);
    x = clamp(x, -dx, dx);
    y = clamp(y, -dy, dy);
    const before = plane.style.transform;
    const after = 'translate(-50%,-50%) translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
    motion?.cancel();
    plane.style.transform = after;
    if (smooth && before && !reduce.matches && !document.documentElement.classList.contains("motion-low") && plane.animate) {
      motion = plane.animate([{transform:before}, {transform:after}], {duration:410, easing:'cubic-bezier(.2,.7,.2,1)'});
    }
    const ratio = Math.round(scale * 100);
    if (lastRatio !== ratio) {
      q('[data-ratio]').textContent = digits.format(ratio) + '٪';
      q('[data-plus]').disabled = scale >= limit;
      q('[data-minus]').disabled = scale <= 1;
      stage.classList.toggle('obj-zoom', scale > 1);
      lastRatio = ratio;
    }
    if (scale > 1 && full && !requested) {
      requested = true;
      const id = version;
      const hd = new Image();
      announce('تحميل التفاصيل…');
      hd.onload = async () => {
        // A successful HTTP load need not mean that an 11 MP scan is decoded.
        // Keep the already painted preview until the replacement is ready.
        if (hd.decode) {
          try { await hd.decode(); }
          catch { if (id === version) announce('تعذّر فتح الدقة العالية. تظهر المعاينة.'); return; }
        }
        if (id !== version || !current || !current.isConnected) return;
        hd.draggable = false;
        hd.alt = current.alt;
        current.replaceWith(hd);
        current = hd;
        announce();
      };
      hd.onerror = () => { if (id === version) announce('تعذّر عرض الدقة العالية. تظهر المعاينة.'); };
      hd.src = full;
    }
  }
  function zoom(value, cx = 0, cy = 0, smooth = true) {
    const target = clamp(value, 1, limit);
    x = cx - (cx - x) * target / scale;
    y = cy - (cy - y) * target / scale;
    scale = target;
    draw(smooth);
  }
  function inspect([, u, v, factor]) {
    scale = clamp(factor, 1, limit);
    x = (.5 - u) * width * scale;
    y = (.5 - v) * height * scale;
    draw(true);
  }
  function comparePhoto(meta, id) {
    if (meta.sameView !== 'yes' || !['pastFile','pastSource','pastDate','pastAlt','pastAuthor','pastLicense','pastLicenseUrl'].every(key => meta[key])) return;
    const earlier = new Image();
    earlier.alt = meta.pastAlt;
    earlier.className = 'obj-past';
    earlier.onload = () => {
      if (id !== version || Math.abs(earlier.naturalWidth / earlier.naturalHeight - current.naturalWidth / current.naturalHeight) > .005) return;
      plane.append(earlier);
      q('[data-past-link]').href = meta.pastSource;
      q('[data-past-link]').textContent = meta.pastDate + ' · ' + meta.pastAuthor;
      q('[data-past-rights]').href = meta.pastLicenseUrl;
      q('[data-past-rights]').textContent = meta.pastLicense;
      slider.value = 50;
      slider.oninput = () => {
        earlier.style.clipPath = 'inset(0 ' + (100 - Number(slider.value)) + '% 0 0)';
        slider.setAttribute('aria-valuetext', 'الصورة الأقدم ' + digits.format(slider.value) + '٪');
      };
      slider.oninput();
      past.hidden = false;
    };
    earlier.src = meta.pastFile;
  }
  function show(link) {
    const id = ++version;
    selected = gallery.indexOf(link);
    const isPhoto = selected !== -1;
    const data = isPhoto ? link.closest('figure').dataset : link.dataset;
    const item = link.closest('figure');
    const title = isPhoto ? item.querySelector('h2').textContent : data.name;
    const note = isPhoto ? item.querySelector('figcaption p').textContent : data.note;
    const isMap = data.object === 'map';
    const type = isPhoto ? 'صورة معاصرة' : ({map:'وثيقة خرائطية', weti:'صفحة أرشيفية', manuscript:'مخطوط', seal:'ختم'}[data.object] || 'وثيقة');
    if (isPhoto && current && !reduce.matches && !document.documentElement.classList.contains("motion-low") && plane.animate) {
      const outgoing = plane.cloneNode(false);
      outgoing.setAttribute('aria-hidden','true');
      outgoing.append(current);
      plane.before(outgoing);
      const fade = outgoing.animate([{opacity:1},{opacity:0}], {duration:340,easing:'ease-out'});
      fade.onfinish = fade.oncancel = () => outgoing.remove();
    }
    active.clear();
    requested = false;
    full = data.preview && data.file ? data.file : '';
    limit = isPhoto ? 5 : 24;
    next.hidden = prev.hidden = !isPhoto || gallery.length < 2;
    contrast.hidden = isPhoto;
    contrast.setAttribute('aria-pressed', 'false');
    plane.classList.remove('obj-contrast');
    past.hidden = true;
    slider.oninput = null;
    q('#photo-title').textContent = title;
    q('#photo-description').textContent = note;
    q('.obj-date').textContent = [type,data.date].filter(Boolean).join(' · ');
    q('[data-counter]').textContent = isPhoto ? 'المشهد ' + digits.format(selected+1) + ' من ' + digits.format(gallery.length) : 'عدسة الفحص';
    q('[data-author]').textContent = data.author;
    q('[data-original]').href = data.source;
    q('[data-license]').textContent = data.license || 'الرخصة';
    q('[data-license]').href = data.licenseUrl;
    const points = isMap ? detailMap : data.object === 'weti' ? wetiPlate :
        data.spot ? [[data.label, ...data.spot.split(' ').map(Number)]] : [];
    spots.replaceChildren();
    points.forEach(point => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'obj-focus';
      button.textContent = (isPhoto ? 'اقترب من ' : '') + point[0];
      button.disabled = true;
      button.addEventListener('click', () => inspect(point));
      spots.append(button);
    });
    const image = new Image();
    image.alt = isPhoto ? link.querySelector('img').alt : data.alt;
    image.draggable = false;
    image.decoding = 'async';
    current = null;
    x = y = width = height = 0;
    scale = 1;
    draw();
    plane.replaceChildren();
    announce('تحميل الصورة…');
    image.onload = () => {
      if (id !== version) return;
      image.onload = image.onerror = null;
      current = image;
      announce();
      plane.replaceChildren(image);
      bounds();
      q('[data-plus]').disabled = false;
      spots.querySelectorAll('button').forEach(button => { button.disabled = false; });
      if (image.animate && !reduce.matches) image.animate([{opacity:.2,transform:'scale(1.03)'},{opacity:1,transform:'scale(1)'}], {duration:420,easing:'ease-out'});
      const initial = isMap && points.find(point => point[4] === location.hash);
      if (initial) inspect(initial);
      if (isPhoto) comparePhoto(data,id);
    };
    q('[data-plus]').disabled = true;
    image.onerror = () => {
      if (id !== version) return;
      const fallback = link.querySelector('img')?.currentSrc;
      if (fallback && image.src !== fallback) image.src = fallback;
      else announce('تعذّر عرض الصورة. يمكنك فتح رابط المصدر.');
    };
    image.src = data.preview || data.file || link.href;
  }
  const step = n => { if (selected >= 0) show(gallery[(selected + n + gallery.length) % gallery.length]); };
  targets.forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      opener = link;
      if (!dialog.isConnected) document.body.append(dialog);
      dialog.showModal();
      document.documentElement.classList.add('obj-open');
      show(link);
      close.focus({preventScroll:true});
    });
  });
  page.cleanup(() => {
    version++;
    dialog.remove();
    document.documentElement.classList.remove('obj-open');
  });
  dialog.addEventListener('close', () => {
    if (dialog.open || page.signal.aborted) return;
    version++;
    current = null;
    active.clear();
    plane.replaceChildren();
    stage.querySelectorAll('.obj-plane[aria-hidden]').forEach(node => node.remove());
    slider.oninput = null;
    document.documentElement.classList.remove('obj-open');
    if (opener?.isConnected) opener.focus({preventScroll:true});
  });
  close.addEventListener('click', () => dialog.close());
  next.addEventListener('click', () => step(1));
  prev.addEventListener('click', () => step(-1));
  q('[data-plus]').addEventListener('click', () => zoom(scale*1.55));
  q('[data-minus]').addEventListener('click', () => zoom(scale/1.55));
  q('[data-fit]').addEventListener('click', () => zoom(1));
  contrast.addEventListener('click', () => contrast.setAttribute('aria-pressed', String(plane.classList.toggle('obj-contrast'))));
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target === slider) return;
    const key = event.key;
    if (key === '+' || key === '=') zoom(scale*1.55);
    else if (key === '-') zoom(scale/1.55);
    else if (key === '0') zoom(1);
    else if (key.startsWith('Arrow') && scale > 1) {
      x += (Number(key === 'ArrowLeft') - Number(key === 'ArrowRight')) * sw * .15;
      y += (Number(key === 'ArrowUp') - Number(key === 'ArrowDown')) * sh * .15;
      draw();
    } else if (selected >= 0 && (key === 'ArrowLeft' || key === 'ArrowRight')) step(key === 'ArrowLeft' ? 1 : -1);
    else if (selected >= 0 && (key === 'Home' || key === 'End')) show(gallery[key === 'Home' ? 0 : gallery.length-1]);
    else return;
    event.preventDefault();
  });
  if (window.ResizeObserver) page.observe(new ResizeObserver(bounds), stage);
  else page.listen(window,'resize',bounds);
  function gesture() {
    const [a,b] = [...active.values()];
    if (!a) return null;
    if (!b) return {x:a.x,y:a.y};
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, distance:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  function point(event) {
    const box = stage.getBoundingClientRect();
    return {x:event.clientX-box.left-sw/2,y:event.clientY-box.top-sh/2};
  }
  stage.addEventListener('pointerdown', event => {
    if (!current || event.button || active.size >= 2) return;
    stage.setPointerCapture(event.pointerId);
    active.set(event.pointerId,point(event));
    previous = gesture();
    start = active.size === 1 && scale === 1 ? previous : null;
  });
  stage.addEventListener('pointermove',event => {
    if (!active.has(event.pointerId)) return;
    active.set(event.pointerId,point(event));
    const p = gesture();
    if (scale > 1 || active.size === 2) {
      x += p.x - previous.x;
      y += p.y - previous.y;
      if (previous.distance && p.distance) zoom(scale * p.distance / previous.distance,p.x,p.y,false);
      else draw();
    }
    previous = p;
  });
  function finish(event) {
    if (!active.delete(event.pointerId)) return;
    if (event.type === 'pointerup' && start && scale === 1 && selected >= 0) {
      const p = point(event);
      const distance = p.x - start.x;
      if (Math.abs(distance) > Math.max(44, Math.abs(p.y-start.y)*1.6)) step(distance > 0 ? 1 : -1);
    }
    previous = gesture();
    start = null;
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(type,finish);
  stage.addEventListener('dblclick', event => {
    const p = point(event);
    zoom(scale === 1 ? 2.5 : 1,p.x,p.y);
  });
});
