'use strict';
(() => {
  const root=document.documentElement;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  try{root.classList.toggle('motion-low',localStorage.getItem('museum.calm')==='1')}catch{}
  const calm=()=>motion.matches||root.classList.contains('motion-low');
  const english=()=>root.lang.startsWith('en');
  const dock=document.querySelector('.mixer');
  const song=document.getElementById('museum-audio');
  if(!dock||!song)return;
  const panel=dock.querySelector('label');
  const mix=document.createElement('div');
  mix.className='listening';
  panel.before(mix);
  panel.className='song-level';
  const title=document.createElement('strong');
  const controls=document.createElement('div');
  controls.className='tide-controls';
  controls.innerHTML='<button type="button" aria-pressed="false" id="tide"></button><label><span></span><input id="tide-volume" type="range" min="0" max="100" value="25"></label>';
  const mute=document.createElement('button');
  mute.className='hush';
  mute.type='button';
  mix.append(title,panel,controls,mute);
  const tide=controls.querySelector('button');
  const volume=controls.querySelector('input');
  let context,stream,depth,level,swelling,playing=false,ticket=0;
  function labels(){
    const en=english();
    title.textContent=en?'Between Two Shores':'بين ضفّتين';
    tide.textContent=en?(playing?'Stop the waves':'Play soft waves'):(playing?'إيقاف صوت الموج':'تشغيل صوت الموج');
    tide.setAttribute('aria-pressed',String(playing));
    controls.querySelector('span').textContent=en?'Wave volume':'مستوى الموج';
    mute.textContent=en?'Stop all audio':'إيقاف كل الأصوات';
    const summary=dock.querySelector('summary');
    summary.title=en?'Sound settings':'إعدادات الصوت';
    summary.setAttribute('aria-label',summary.title);
    panel.firstChild.textContent=en?'Music volume':'مستوى الموسيقى';
  }
  function balance(){
    if(!level)return;
    const speech=document.getElementById('biography-audio');
    const amp=playing?Number(volume.value)/100*(speech&&!speech.paused ? .12 : 1):0;
    level.gain.setTargetAtTime(amp,context.currentTime,.1);
  }
  function stop(){
    ticket++;playing=false;balance();labels();
    if(stream){
      stream.stop(context.currentTime+.45);
      swelling.stop(context.currentTime+.45);
      stream=null;level=null;
    }
  }
  async function start(){
    const version=++ticket;
    try{
      context ||= new (window.AudioContext||window.webkitAudioContext)();
      await context.resume();
      if(version!==ticket||document.hidden)return;
      // Filtered stereo noise, with a slow wave envelope. Nothing is downloaded.
      const sample=context.createBuffer(2,Math.floor(context.sampleRate*5.7),context.sampleRate);
      for(let c=0;c<2;c++){
        const channel=sample.getChannelData(c);
        let prev=0;
        for(let i=0;i<channel.length;i++){prev=.978*prev+.022*(Math.random()*2-1);channel[i]=prev}
      }
      stream=context.createBufferSource();stream.buffer=sample;stream.loop=true;
      const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1600;
      const pulse=context.createGain();pulse.gain.value=.52;
      depth=context.createGain();depth.gain.value=.38;
      swelling=context.createOscillator();swelling.frequency.value=.118;swelling.connect(depth).connect(pulse.gain);
      level=context.createGain();level.gain.value=0;
      stream.connect(filter).connect(pulse).connect(level).connect(context.destination);
      stream.start();swelling.start();
      playing=true;labels();balance();
    }catch{playing=false;tide.textContent=english()?'Sound unavailable':'تعذّر تشغيل الموج'}
  }
  tide.addEventListener('click',()=>playing?stop():start());
  volume.addEventListener('input',balance);
  mute.addEventListener('click',()=>{
    stop();
    if(song&&!song.paused)document.getElementById('audio-toggle').click();
    document.querySelectorAll('audio:not(#museum-audio),video').forEach(m=>m.pause());
  });
  for(const type of ['play','pause','ended'])document.addEventListener(type,balance,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
  labels();
  document.addEventListener('museum:page-ready',()=>{
    labels();balance();
    if(calm())return;
    const door=document.createElement('div');
    door.className='carved-portal';door.setAttribute('aria-hidden','true');
    door.innerHTML='<i></i><i></i>';
    document.body.append(door);
    door.addEventListener('animationend',()=>door.remove(),{once:true});
    setTimeout(()=>door.remove(),800);
  });
  window.MuseumPages.register('assets/living.js',page=>{
    const gallery=[...document.querySelectorAll('main .entrance-choice,main .object-spotlight,main .object-pair article,main .hall-tile,main .rights-record,.related5,.room-turn')];
    if(!gallery.length||!('IntersectionObserver' in window)||calm())return;
    const appear=new IntersectionObserver(items=>{
      for(const item of items)if(item.isIntersecting){
        appear.unobserve(item.target);
        if(!calm())item.target.classList.add('lit-object');
      }
    },{threshold:.06});
    gallery.forEach(el=>appear.observe(el));page.cleanup(()=>appear.disconnect());
  });
})();
