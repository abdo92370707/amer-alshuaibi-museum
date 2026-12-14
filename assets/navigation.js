/* Keep the museum soundtrack alive while progressively enhancing ordinary links. */
'use strict';
(() => {
  if (window.MuseumPages) return;
  const root = new URL('../', document.currentScript.src);
  const pages = new Set(['index.html', 'biography.html', 'atlas.html', 'jurisprudence.html', 'poetry.html', 'genealogy.html', 'gallery.html', 'archive.html', 'credits.html', 'paths.html', 'pemba.html', 'tour.html', 'questions.html', 'search.html', 'en.html']);
  const modules = new Map();
  const mounted = new Map();
  const loaded = new Set();
  let switching = false;
  let controller;
  let visitNumber = 0;
  let renderedPath = location.pathname;
  let renderedSearch = location.search;
  let booting = true;
  document.addEventListener('DOMContentLoaded', () => { booting = false; }, {once: true});

  function nameOf(url) {
    const address = new URL(url, root);
    return address.origin === root.origin && address.pathname.startsWith(root.pathname)
      ? address.pathname.slice(root.pathname.length) : '';
  }
  function scope() {
    const abort = new AbortController();
    const disposers = [];
    const timers = new Set();
    const frames = new Set();
    return {
      signal: abort.signal,
      listen(target, event, listener, options = {}) {
        target.addEventListener(event, listener, typeof options === 'boolean'
          ? {capture: options, signal: abort.signal} : {...options, signal: abort.signal});
      },
      cleanup(callback) { disposers.push(callback); },
      timeout(callback, delay) {
        const id = setTimeout(() => { timers.delete(id); if (!abort.signal.aborted) callback(); }, delay);
        timers.add(id);
        return id;
      },
      frame(callback) {
        const id = requestAnimationFrame(time => { frames.delete(id); if (!abort.signal.aborted) callback(time); });
        frames.add(id);
        return id;
      },
      observe(observer, element) { observer.observe(element); disposers.push(() => observer.disconnect()); },
      dispose() {
        abort.abort();
        timers.forEach(clearTimeout);
        frames.forEach(cancelAnimationFrame);
        disposers.reverse().forEach(dispose => dispose());
      }
    };
  }
  function mount(name) {
    if (mounted.has(name) || !modules.has(name)) return;
    const page = scope();
    mounted.set(name, page);
    try { modules.get(name)(page); }
    catch (error) { page.dispose(); mounted.delete(name); throw error; }
  }
  window.MuseumPages = {
    register(name, init) {
      modules.set(name, init);
      if (booting && !switching) mount(name);
    },
    createScope: scope
  };
  for (const script of document.querySelectorAll('script[src]')) loaded.add(nameOf(script.src));

  // Verification and error documents keep their native browser navigation.
  if (!pages.has(nameOf(location.href) || 'index.html') || !document.querySelector('.masthead')) return;
  const header = document.querySelector('.masthead');
  const audio = document.getElementById('museum-audio');
  const dock = header.querySelector('.sound-dock');
  if (!audio || !dock) return;
  const scriptNames = new Set(['script.js', 'v4.js', 'museum.js', 'atlas.js', 'collections.js', 'assets/archive.js', 'assets/biography-explorer.js', 'assets/diwan-index.js', 'assets/objects.js', 'assets/geo.js', 'assets/foyer.js', 'assets/living.js', 'assets/guide.js', 'assets/pemba-reader.js', 'assets/search-index.js', 'assets/search.js', 'assets/visit.js']);
  const toPage = address => {
    if (new URL(address).origin !== root.origin) return false;
    const name = nameOf(address) || (new URL(address).pathname === root.pathname ? 'index.html' : '');
    return pages.has(name);
  };
  const pathKey = value => new URL(value, root).pathname.replace(/\/index\.html$/, '/');

  function rememberScroll() {
    const state = history.state && typeof history.state === 'object' ? history.state : {};
    history.replaceState({...state, museumScroll: [scrollX, scrollY]}, '', location.href);
  }
  function syncAttributes(element, source, keep = []) {
    for (const attribute of [...element.attributes]) if (!keep.includes(attribute.name)) element.removeAttribute(attribute.name);
    for (const attribute of source.attributes) if (!keep.includes(attribute.name)) element.setAttribute(attribute.name, attribute.value);
  }
  async function stylesFor(next, address, signal) {
    if (signal.aborted) throw new DOMException('Navigation cancelled', 'AbortError');
    const existing = [...document.querySelectorAll('link[rel="stylesheet"]')];
    const desired = [];
    const pending = [];
    for (const source of next.querySelectorAll('link[rel="stylesheet"]')) {
      const href = new URL(source.getAttribute('href'), address).href;
      let link = existing.find(item => item.href === href);
      if (!link) {
        link = document.createElement('link');
        syncAttributes(link, source);
        if (source.getAttribute('href') === 'entry.css') { link.media = 'all'; link.removeAttribute('onload'); }
        link.href = href;
        pending.push(new Promise((resolve, reject) => {
          const finish = error => {
            clearTimeout(timer);
            link.onload = link.onerror = null;
            signal.removeEventListener('abort', aborted);
            if (error) reject(error); else resolve();
          };
          const aborted = () => finish(new DOMException('Navigation cancelled', 'AbortError'));
          const timer = setTimeout(() => finish(new Error('Stylesheet timeout')), 10000);
          link.onload = () => finish();
          link.onerror = () => finish(new Error('Stylesheet unavailable'));
          signal.addEventListener('abort', aborted, {once: true});
          document.head.append(link);
        }));
      }
      desired.push(link);
    }
    await Promise.all(pending);
    return () => {
      for (const link of document.querySelectorAll('link[rel="stylesheet"]')) if (!desired.includes(link)) link.remove();
      for (const link of desired) document.head.append(link);
    };
  }
  function updateHead(next) {
    document.title = next.title;
    const selector = 'meta:not([charset]), link[rel="canonical"], link[rel="alternate"], style, script[type="application/ld+json"]';
    document.head.querySelectorAll(selector).forEach(node => node.remove());
    next.head.querySelectorAll(selector).forEach(node => document.head.append(document.importNode(node, true)));
    syncAttributes(document.documentElement, next.documentElement, ['class']);
    document.documentElement.classList.add('js', 'js-enabled');
  }
  function replaceContent(next) {
    const nextHeader = next.querySelector('.masthead');
    const inner = header.querySelector('.mast-inner');
    const nextInner = nextHeader.querySelector('.mast-inner');
    syncAttributes(header, nextHeader);
    syncAttributes(inner, nextInner);
    // Neither the live dock nor its ancestor is removed or moved during a visit.
    for (const node of [...inner.childNodes]) if (node !== dock) node.remove();
    for (const node of [...nextInner.childNodes]) {
      if (node.nodeType === 1 && node.matches('.sound-dock')) continue;
      inner.insertBefore(document.importNode(node, true), dock);
    }
    for (const node of [...document.body.childNodes]) if (node !== header && node !== audio) node.remove();
    syncAttributes(document.body, next.body);
    let beforeHeader = true;
    for (const node of [...next.body.childNodes]) {
      if (node === nextHeader) { beforeHeader = false; continue; }
      if (node.nodeType === 1 && (node.id === 'museum-audio' || node.tagName === 'SCRIPT')) continue;
      const copy = document.importNode(node, true);
      if (beforeHeader) document.body.insertBefore(copy, header); else document.body.append(copy);
    }
  }
  async function loadScript(source, address) {
    const src = new URL(source.getAttribute('src'), address);
    const name = nameOf(src);
    if (loaded.has(name)) return;
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src.href;
      script.async = false;
      const timer = setTimeout(() => { script.remove(); reject(new Error('Page script timeout')); }, 10000);
      script.onload = () => { clearTimeout(timer); loaded.add(name); resolve(); };
      script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error('Page script unavailable')); };
      document.head.append(script);
    });
  }
  function positionPage(address, saved) {
    requestAnimationFrame(() => {
      const main = document.querySelector('main');
      if (main) { if (!main.hasAttribute('tabindex')) main.tabIndex = -1; main.focus({preventScroll: true}); }
      if (Array.isArray(saved)) { window.scrollTo({left: saved[0], top: saved[1], behavior: 'instant'}); return; }
      let id;
      try { id = decodeURIComponent(address.hash.slice(1)); } catch { id = ''; }
      const target = id && (document.querySelector('#lens') && ['wete','grid','mark'].includes(id) ? document.getElementById('lens') : document.getElementById(id));
      if (target && !target.hidden) target.scrollIntoView({block: 'start', behavior: 'instant'});
      else window.scrollTo({top: 0, left: 0, behavior: 'instant'});
    });
  }
  async function visit(destination, {pop = false, replace = false, saved = null} = {}) {
    const target = new URL(destination, location.href);
    if (!toPage(target)) { location.assign(target.href); return; }
    const number = ++visitNumber;
    controller?.abort();
    controller = new AbortController();
    const {signal} = controller;
    try {
      const response = await fetch(target.href, {signal, credentials: 'same-origin', headers: {'Accept': 'text/html'}});
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html') || !toPage(response.url)) throw new Error('Page unavailable');
      const address = new URL(response.url);
      address.hash = target.hash;
      const next = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (!next.querySelector('.masthead .mast-inner .sound-dock') || !next.getElementById('museum-audio') || !next.querySelector('main')) throw new Error('Unsupported page');
      const scripts = [...next.querySelectorAll('script[src]')].filter(script => nameOf(new URL(script.getAttribute('src'), address)) !== 'assets/navigation.js');
      if (scripts.some(script => !scriptNames.has(nameOf(new URL(script.getAttribute('src'), address))))) throw new Error('Unsupported page script');
      const finishStyles = await stylesFor(next, address, signal);
      if (signal.aborted || number !== visitNumber) return;
      // Back/Forward can return to the displayed page while this response is in flight.
      if (pop && (pathKey(location.href) !== pathKey(target) || location.search !== target.search)) return;
      if (!pop) { rememberScroll(); history[replace ? 'replaceState' : 'pushState']({museumScroll: [0, 0]}, '', address.href); }
      switching = true;
      document.dispatchEvent(new Event('museum:before-visit'));
      for (const page of mounted.values()) page.dispose();
      mounted.clear();
      document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
      document.documentElement.style.overflow = '';
      updateHead(next);
      finishStyles();
      replaceContent(next);
      renderedPath = address.pathname;
      renderedSearch = address.search;
      for (const script of scripts) {
        await loadScript(script, address);
        if (number !== visitNumber) return;
        mount(nameOf(new URL(script.getAttribute('src'), address)));
      }
      switching = false;
      document.dispatchEvent(new CustomEvent('museum:page-ready', {detail: {url: address.href}}));
      positionPage(address, pop ? saved : null);
    } catch (error) {
      if (signal.aborted || number !== visitNumber) return;
      switching = false;
      // Original links and files remain the fallback; never show a half-initialized page.
      if (target.pathname === location.pathname && target.search === location.search) location.reload();
      else location.assign(target.href);
    }
  }
  window.MuseumNavigation = {visit};
  history.scrollRestoration = 'manual';
  window.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || link.hasAttribute('download') || (link.target && link.target !== '_self') || link.closest('[contenteditable="true"]')) return;
    const target = new URL(link.href);
    if (!toPage(target)) return;
    if (target.pathname === location.pathname && target.search === location.search) {
      renderedSearch = location.search;
      if (!target.hash) {
        event.preventDefault();
        if (location.hash) {
          const oldURL = location.href;
          rememberScroll();
          history.pushState({museumScroll: [0, 0]}, '', target.href);
          window.dispatchEvent(new HashChangeEvent('hashchange', {oldURL, newURL: location.href}));
        }
        positionPage(target);
      }
      return;
    }
    event.preventDefault();
    void visit(target);
  });
  window.addEventListener('popstate', event => {
    if (pathKey(location.href) === pathKey(renderedPath) && location.search === renderedSearch && !switching) {
      // Keep the complete current page and cancel a stale, slower history visit.
      visitNumber++;
      controller?.abort();
      return;
    }
    event.stopImmediatePropagation();
    void visit(location.href, {pop: true, saved: event.state?.museumScroll});
  });
  window.addEventListener('hashchange', event => {
    if (pathKey(location.href) !== pathKey(renderedPath) || location.search !== renderedSearch) event.stopImmediatePropagation();
  });
})();
