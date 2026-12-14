'use strict';
(() => {
  if (window.MuseumSound) return;
  document.documentElement.classList.add('js', 'js-enabled');
  const panels = () => [...document.querySelectorAll('#museum-menu, .mixer')];
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    for (const panel of panels()) {
      if (!panel.open) continue;
      panel.open = false;
      panel.querySelector('summary')?.focus();
    }
  });
  for (const type of ['pointerdown', 'focusin']) {
    document.addEventListener(type, event => {
      panels().forEach(panel => { if (!panel.contains(event.target)) panel.open = false; });
    });
  }
  const oldRooms = {
    '#story': 'biography.html', '#journey': 'biography.html#timeline', '#origin': 'atlas.html',
    '#photography': 'gallery.html', '#works': 'jurisprudence.html', '#poetry': 'poetry.html',
    '#heritage': 'genealogy.html', '#genealogy-dialog': 'genealogy.html', '#references': 'archive.html'
  };
  function legacyAddress() {
    if (!document.body.classList.contains('page-index')) return;
    const target = oldRooms[location.hash];
    if (!target) return;
    if (window.MuseumNavigation) void window.MuseumNavigation.visit(target, {replace: true});
    else location.replace(target);
  }
  addEventListener('hashchange', legacyAddress);
  document.addEventListener('museum:page-ready', legacyAddress);
  legacyAddress();

  const audio = document.getElementById('museum-audio');
  const toggle = document.getElementById('audio-toggle');
  const state = document.getElementById('audio-state');
  const slider = document.getElementById('audio-volume');
  if (!audio || !toggle || !state || !slider) return;
  // This element stays connected to the same document for every internal visit.
  window.MuseumSound = {audio};
  const volumeKey = 'amer_museum_volume';
  const fadeTime = 230;
  let level = 16;
  let active = false;
  let fadingFrame = 0;
  let stopTimer = 0;
  let request = 0;
  let context, gain;
  const otherMedia = () => [...document.querySelectorAll('audio,video')].filter(media => media !== audio);
  const guide = () => document.getElementById('biography-audio');
  const english = () => document.documentElement.lang.startsWith('en');
  const words = () => english() ? {
    start: 'Play museum music', stop: 'Pause museum music', off: 'Paused', on: 'Playing',
    muted: 'Muted', soft: 'Lowered', failed: 'Audio unavailable', tap: 'Press to play',
    recording: 'Pause the recording first', music: 'Museum music', volume: 'Volume', sound: 'Sound'
  } : {
    start: 'تشغيل موسيقى المتحف', stop: 'إيقاف موسيقى المتحف', off: 'متوقفة', on: 'تعمل',
    muted: 'صامتة', soft: 'مخفّضة', failed: 'ملف غير متاح', tap: 'اضغط للتشغيل',
    recording: 'أوقف التسجيل أولًا', music: 'موسيقى المتحف', volume: 'مستوى الصوت', sound: 'الصوت'
  };
  try {
    const stored = localStorage.getItem(volumeKey);
    if (stored !== null && /^\d{1,3}$/.test(stored)) level = Math.min(100, Number(stored));
    // Remove the obsolete reload-and-resume marker; a fresh visit always starts silent.
    sessionStorage.removeItem('amer_museum_hall_passage');
  } catch { /* Preferences are optional. */ }
  slider.value = level;
  function isNarrating() {
    const narration = guide();
    return narration && !narration.paused && !narration.ended && !narration.error;
  }
  const targetGain = () => level / 100 * (isNarrating() ? .18 : 1);
  function paint(notice) {
    const text = words();
    const playing = active && !audio.paused && !audio.error;
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? text.stop : text.start);
    state.textContent = notice || (playing ? (!level ? text.muted : isNarrating() ? text.soft : text.on) : text.off);
    document.body.classList.toggle('sound-playing', playing);
  }
  function setGain(value) {
    const safe = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
    if (gain) gain.gain.value = safe;
    else audio.volume = safe;
  }
  function ramp(to, duration) {
    cancelAnimationFrame(fadingFrame);
    const from = gain ? gain.gain.value : audio.volume;
    if (!duration) { setGain(to); return; }
    const began = performance.now();
    function step(now) {
      const part = Math.min(1, Math.max(0, (now - began) / duration));
      setGain(from + (to - from) * part);
      if (part < 1) fadingFrame = requestAnimationFrame(step);
    }
    fadingFrame = requestAnimationFrame(step);
  }
  function silence(smooth = false) {
    active = false;
    request++;
    clearTimeout(stopTimer);
    if (smooth && !audio.paused) {
      ramp(0, fadeTime);
      stopTimer = setTimeout(() => audio.pause(), fadeTime);
    } else { ramp(0, 0); audio.pause(); }
    paint();
  }
  function updateSlider() {
    slider.setAttribute('aria-valuetext', english() ? level + ' percent' : level.toLocaleString('ar-OM') + ' بالمئة');
  }
  async function play() {
    if (otherMedia().some(media => media !== guide() && !media.paused && !media.ended)) {
      paint(words().recording);
      return;
    }
    const id = ++request;
    active = true;
    clearTimeout(stopTimer);
    cancelAnimationFrame(fadingFrame);
    try {
      audio.volume = 0;
      const WebAudio = window.AudioContext || window.webkitAudioContext;
      if (audio.volume > .01 && WebAudio && !gain) {
        context = new WebAudio();
        const source = context.createMediaElementSource(audio);
        gain = context.createGain();
        source.connect(gain).connect(context.destination);
      }
      setGain(0);
      const resume = context && context.state !== 'running' ? context.resume() : undefined;
      // Both requests originate from the visitor's button press, before any await.
      await Promise.all([audio.play(), resume]);
      if (id !== request) { if (!active) audio.pause(); return; }
      ramp(targetGain(), fadeTime);
      paint();
    } catch {
      if (id !== request) return;
      silence();
      paint(audio.error ? words().failed : words().tap);
    }
  }
  function mixNarration() {
    if (active && !document.hidden) ramp(targetGain(), fadeTime);
    paint();
  }
  function refreshLabels() {
    const text = words();
    toggle.querySelector('.sound-caption').textContent = text.music;
    toggle.closest('.sound-dock').setAttribute('aria-label', text.sound);
    const summary = document.querySelector('.mixer summary');
    summary.setAttribute('aria-label', text.volume);
    summary.title = text.volume;
    const label = document.querySelector('.mix-panel, .song-level');
    const labelText = [...label.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (labelText) labelText.textContent = text.volume;
    document.querySelector('.mixer').open = false;
    updateSlider();
    mixNarration();
  }
  toggle.addEventListener('click', () => { if (active) silence(true); else void play(); });
  slider.addEventListener('input', () => {
    const value = Number(slider.value);
    level = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 16;
    updateSlider();
    if (active) ramp(targetGain(), 0);
    paint();
    try { localStorage.setItem(volumeKey, String(level)); } catch { /* Keep the in-memory setting. */ }
  });
  audio.addEventListener('playing', () => paint());
  audio.addEventListener('pause', () => paint());
  audio.addEventListener('error', () => { silence(); paint(words().failed); });
  document.addEventListener('play', event => {
    const chosen = event.target;
    if (!(chosen instanceof HTMLMediaElement) || chosen === audio) return;
    otherMedia().forEach(media => { if (media !== chosen && !media.paused) media.pause(); });
    if (chosen === guide()) {
      if (document.hidden) chosen.pause();
      else mixNarration();
    } else silence();
  }, true);
  for (const type of ['pause', 'ended', 'error', 'emptied']) {
    document.addEventListener(type, event => { if (event.target === guide()) mixNarration(); }, true);
  }
  const pauseRecordings = () => otherMedia().forEach(media => { if (!media.paused) media.pause(); });
  for (const type of ['click', 'auxclick']) {
    document.addEventListener(type, event => {
      if (event.target instanceof Element && event.target.closest('a[href*="youtube.com/"],a[href*="youtu.be/"]')) {
        silence();
        pauseRecordings();
      }
    });
  }
  // Leaving a room ends its narration, while the museum music remains untouched.
  document.addEventListener('museum:before-visit', pauseRecordings);
  document.addEventListener('museum:page-ready', refreshLabels);
  const pausePageMedia = () => { silence(); pauseRecordings(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausePageMedia(); });
  window.addEventListener('pagehide', pausePageMedia);
  setGain(level / 100);
  refreshLabels();
})();
