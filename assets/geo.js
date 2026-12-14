/* The dashed arc is meaningful without JS. Only the passing light is animated. */
window.MuseumPages.register('assets/geo.js', page => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.sea-chart').forEach(chart => {
    const replay = chart.querySelector('.sea-replay');
    const art = chart.querySelector('.sea-ink');
    const slide = chart.closest('[data-scene]');
    const root = document.documentElement;
    const motion = () => !reduced.matches && !root.classList.contains('motion-low');
    let appeared = false;
    let visible = false;
    const onStage = () => visible && !document.hidden && (!slide || slide.classList.contains('active'));
    function start() {
      if (!motion() || !onStage()) return;
      appeared = true;
      if (art.classList.contains('sea-drawing')) {
        for (const animation of art.getAnimations({subtree:true})) {
          animation.currentTime = 0;
          animation.play();
        }
      } else {
        art.classList.add('sea-drawing');
      }
    }
    function sync() {
      replay.hidden = !motion();
      art.classList.toggle('sea-hold', !motion() || !onStage());
      if (!motion()) {
        art.classList.remove('sea-drawing');
        appeared = false;
      }
      if (!appeared) start();
    }
    // The story layers share bounds even when hidden, so visibility alone is insufficient.
    const stage = new MutationObserver(sync);
    const changes = {attributes:true, attributeFilter:['class']};
    stage.observe(root, changes);
    if (slide) stage.observe(slide, changes);
    page.cleanup(() => stage.disconnect());
    page.listen(reduced, 'change', sync);
    page.listen(document, 'visibilitychange', sync);
    page.listen(replay, 'click', start);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([item]) => {
        visible = item.isIntersecting && item.intersectionRatio >= .16;
        sync();
      }, {threshold:[0,.16]});
      page.observe(observer, chart);
    } else {
      visible = true;
      sync();
    }
  });
});
