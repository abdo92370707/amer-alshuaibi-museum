// The media elements stay outside <main>. Neither the story nor its translation
// owns a player, so replacing a view cannot tear down a playing track.
function createMuseumSound({$,all,local,still,get,set,tell,current,dock}){
 const music=$('#score'),voice=$('#voice');
 let ctx,scoreMix,sceneScale=1,queued=false,entered,manualBed=null,ambient=false,setting=Math.max(0,Math.min(100,Number(get('volume')??24)||0))/100;
 let chosen=get('guide'), locale=chosen==='ar'||chosen==='en'?chosen:document.documentElement.lang;
 let generation=0,dismissed=false,waiting=false,requests={},position=0,context='home',resume=[],held=null;
 const rehearsals=new Map();
 let selection=0;
 const track=()=>rehearsals.get(locale)||guideTracks[locale];
 const direct=local||!window.fetch||!window.AudioContext||'webkitShowPlaybackTargetPicker' in voice;
 const rates=[.8,1,1.2,1.5];
 let speed=rates.includes(+get('speed'))?+get('speed'):1;
 voice.defaultPlaybackRate=speed;voice.playbackRate=speed;
 let directRetry=false,showResume=false,loadPosition,confirmPosition,settleTimer;
 // currentTime can be zero or belong to the previous language while a clip loads.
 let pending=false;
 const clock=()=>pending?position:voice.currentTime;
 const cue=()=>Math.max(0,track().times.filter(x=>x<=clock()+.02).length-1);
 const sounding=()=>waiting||!voice.paused;
 const report=()=>{
   const p=current(); if(!p)return;
   tell(p.t('Audio unavailable. The guide includes a transcript.','تعذّر التشغيل. النص متاح في الجولة المسموعة.'));
 };
 function setup(){
   if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     if(!local){
       const gain=ctx.createGain();ctx.createMediaElementSource(music).connect(gain).connect(ctx.destination);
       scoreMix=gain;music.volume=1;
     }
   }
   if(!document.hidden&&(ctx.state==='suspended'||ctx.state==='interrupted'))ctx.resume().catch(report);
 }
 const soundField=createSoundField({local,getContext:()=>{setup();return ctx},fail:()=>{
  ambient=false;manualBed=null;report();paint();
 }});
 function currentBed(){
  if(manualBed!==null)return manualBed;
  if(context==='tour')return [0,0,2,1,1,3][cue()]??0;
  return placeBed(context);
 }
 function mood(){
  const i=currentBed(),p=current();if(!p)return;
  const label=$('[data-now-sound]');if(label)label.textContent=atmospheres[i][1][+p.ar];
  all('.soundStudies [data-do^="sample-"]').forEach((b,k)=>{
   const selected=ambient&&k===i;
   if(b.getAttribute('aria-pressed')===String(selected))return;
   b.setAttribute('aria-pressed',String(selected));$('.round',b).innerHTML=icon(selected?'pause':'play');
  });
 }
 function mix(){
   const vol=setting*(sounding()?.19:1);
   if(scoreMix)scoreMix.gain.setTargetAtTime(vol,ctx.currentTime,.085);
   else music.volume=vol;
   music.muted=setting===0;
   // A room may choose its exhibit during mount. Commit the final choice once per event.
   if(!queued){
    queued=true;queueMicrotask(()=>{
     queued=false;
     const gain=setting*(sounding()?.19:1)*(music.paused?.97:.56)*sceneScale;
     soundField(currentBed(),Math.min(gain,1),ambient,!!held||document.hidden);
    });
   }
   mood();
 }
 function place(key,scale=1){context=key;sceneScale=scale;manualBed=null;mix()}
 function play(el){
   if(el===music){
     if(!music.hasAttribute('src'))music.src=music.dataset.src;
     if(window.AudioContext){try{setup()}catch{}}
     mix();
   }
   el.play().catch(e=>{if(e.name!=='AbortError')report();paint()});
 }
 function endVoice(){
   generation++;waiting=false;voice.pause();paint();
 }
 // Fetch a single seekable copy on demand even on static hosts without Range.
 // Each language has its own cache and request generation, so stale requests
 // cannot resume audio after Stop or a subsequent change of narrator.
 function requestVoice(time,run=true){
   const item=track(),token=++generation;
   clearTimeout(settleTimer);
   if(run){dismissed=false;showResume=true}
   position=time??(!pending&&voice.ended?0:clock());waiting=run;pending=true;
   function start(url){
     if(token!==generation)return;
     const changed=voice.getAttribute('src')!==url;
     if(loadPosition)voice.removeEventListener('loadedmetadata',loadPosition);
     if(confirmPosition)voice.removeEventListener('seeked',confirmPosition);
     if(changed)voice.src=url;
     voice.playbackRate=speed;
     const at=position;
     let retries=0;
     // Some WebKit backends report the requested time at loadedmetadata, then
     // complete their first seek at zero. Verify the final position, including
     // when switching a paused guide, without ever starting playback here.
     confirmPosition=()=>{
       if(token!==generation||!pending||voice.readyState<1||voice.seeking)return;
       // Some media backends briefly report zero even after 'seeked'. Let the
       // decoder commit the new position before retrying a paused language swap.
       const missed=()=>voice.currentTime<at-.35||(!run&&voice.currentTime>at+.35);
       clearTimeout(settleTimer);
       if(missed()&&retries<4){
         const verify=confirmPosition;
         settleTimer=setTimeout(()=>{
           if(token!==generation||!pending||voice.seeking)return;
           if(missed()){
             try{voice.currentTime=at}catch{}
           }
           if(!voice.seeking)verify();
         },60*2**retries++);
         return;
       }
       pending=false;voice.removeEventListener('seeked',confirmPosition);
       updateTime();
     };
     loadPosition=()=>{
       if(token!==generation)return;
       voice.addEventListener('seeked',confirmPosition);
       if(Math.abs(voice.currentTime-at)>.015){
         try{voice.currentTime=at;return}catch{}
       }
       if(!voice.seeking)confirmPosition();
     };
     if(changed||voice.readyState<1){
       voice.addEventListener('loadedmetadata',loadPosition,{once:true});
       if(!run)voice.load();
     }else loadPosition();
     waiting=false;
     if(run&&!document.hidden)play(voice);
     else if(run){if(!resume.includes(voice))resume.push(voice)}
     else voice.pause();
     paint();
   }
   if(direct||directRetry||item.private){start(item.src);return}
   paint();
   requests[locale]??=fetch(item.src).then(r=>{if(!r.ok)throw Error();return r.blob()})
    .then(data=>URL.createObjectURL(data)).catch(()=>item.src);
   requests[locale].then(start);
 }
 function language(lang,explicit=true){
   if(!Object.hasOwn(guideTracks,lang))return;
   if(explicit){set('guide',lang);chosen=lang}
   if(lang===locale){paint();return}
   const running=sounding(),time=clock();
   const from=track(),i=Math.max(0,from.times.filter(t=>t<=time+.02).length-1);
   const ratio=Math.max(0,Math.min(.999,(time-from.times[i])/((from.times[i+1]||from.seconds)-from.times[i])));
   generation++;waiting=false;voice.pause();locale=lang;
   const dest=track();
   if(running||time>0)requestVoice(dest.times[i]+ratio*((dest.times[i+1]||dest.seconds)-dest.times[i]),running);
   else{position=0;pending=false;paint()}
 }
 function updateTime(){
   const p=current();if(!p)return;
   const i=cue(),time=clock(),stamp=timer(time)+' / '+timer(track().seconds);
   const label=$('[data-clock]',dock);if(label&&label.textContent!==stamp)label.textContent=stamp;
   const marker=$('[data-do="ambience"]');if(marker)marker.setAttribute('aria-pressed',String(ambient));
   if(p.key!=='tour'||!$('[data-seek]'))return;
   const seek=$('[data-seek]');seek.max=track().seconds;seek.value=time;
   $('.elapsed').textContent=timer(time);
   $('[data-duration]').textContent=timer(track().seconds);
   const image=$('#tourImage img'),lang=+p.ar;
   if(image.dataset.cue===String(i)&&image.dataset.audio===locale)return;
   mix();
   image.dataset.cue=String(i);image.dataset.audio=locale;
   const photo=catalogue.photos[[4,2,3,8,10,1][i]];
   if(image.getAttribute('src')!==photo.image)image.src=photo.image;
   image.alt=photo.desc[lang];
   $('#cueTitle').textContent=p.n(i+1)+' / '+p.n(6)+'　'+guideTitles[i][lang];
   $('#cueText').textContent=(p.ar?catalogue.scriptAr:scriptEn)[i];
   $('#shotCredit').innerHTML='<small>'+photo.title[lang]+' · '+photo.date[lang]+'</small>'+p.credit(photo);
   if(!still.matches&&image.animate){
     image.animate([{opacity:.55},{opacity:1}],{duration:620});
     $('.caption').animate([{opacity:.6,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:430});
   }
   all('.cue').forEach((b,j)=>{
     b.setAttribute('aria-current',String(i===j));
     $('small',b).textContent=timer(track().times[j])+'　'+guideTitles[j][lang];
   });
   $('[data-do="prevCue"]').disabled=i===0;
   $('[data-do="nextCue"]').disabled=i===5;
 }
 function paint(){
   const p=current();if(!p)return;
   mix();const {t}=p,active=!music.paused||sounding()||ambient,show=!dismissed&&p.key!=='tour'&&(sounding()||(!voice.ended&&(showResume||clock()>.05)));
   $('[data-sound]').textContent=active?t('Sound on','الصوت يعمل'):t('Sound off','الصوت مغلق');
   $('.sound').classList.toggle('playing',active);
   $('.sound').setAttribute('aria-label',$('[data-sound]').textContent+' · '+t('Sound and reading settings','إعدادات الصوت والقراءة'));
   for(const [cmd,playing,name] of [['music',!music.paused,t('music','الموسيقى')],['waves',ambient,t('place sounds','أجواء المكان')],['narrate',sounding(),t('narration','السرد')]]){
     all('[data-do="'+cmd+'"]').forEach(b=>{
       b.innerHTML=icon(playing?'pause':'play');b.title=(playing?t('Pause ','إيقاف '):t('Play ','تشغيل '))+name;
       b.setAttribute('aria-label',b.title);
     });
   }
   all('[data-do="ambience"]').forEach(b=>b.setAttribute('aria-pressed',String(ambient)));
   all('.audioChoice [data-do]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.do.slice(6))===speed)));
   all('[data-volume]').forEach(b=>b.value=setting*100);
   all('.languageBar button').forEach(b=>{
     b.lang=b.dataset.do.slice(-2);b.setAttribute('aria-pressed',String(b.lang===locale));
   });
   all('[data-guide]').forEach(s=>s.textContent=(track().private?t('Private rehearsal','تجربة محلية'):track().name)+' · '+timer(track().seconds));
   dock.hidden=!show;
   if($('.invitation .listen'))$('.invitation .listen').hidden=show;
   updateTime();
 }
 function rehearse({t}){
   const panel=$('#audition');if(!local||!panel)return;
   panel.hidden=false;
   const input=$('#localGuide'),forget=$('#clearGuides'),status=$('#guideStatus');
   function present(){
    const list=Array.from(rehearsals.keys()).map(l=>l==='ar'?t('Arabic','العربية'):t('English','الإنجليزية'));
    forget.hidden=!list.length;
    status.textContent=list.length?t('Private rehearsal · ','تجربة محلية · ')+list.join(' / '):t('Using published guides.','الدليلان المنشوران قيد الاستخدام.');
   }
   function resetVoice(l){
    resume=resume.filter(a=>a!==voice);if(held)held.guide=false;
    generation++;waiting=false;voice.pause();showResume=false;dismissed=false;
    locale=l;chosen=l;
    const image=$('#tourImage img');if(image)delete image.dataset.cue;
    requestVoice(0,false);present();
   }
   input.onchange=async()=>{
    const file=input.files[0];input.value='';if(!file)return;
    const seq=++selection;
    try{
     const item=await readRehearsal(file);
     if(seq!==selection||!panel.isConnected)return;
     const old=rehearsals.get(item.language);
     rehearsals.set(item.language,{...item,private:true,src:URL.createObjectURL(file)});
     resetVoice(item.language);if(old)URL.revokeObjectURL(old.src);
    }catch{
     if(seq===selection)status.textContent=t('Choose a complete studio WAV for this edition.','اختر ملف WAV كاملًا من مكتب إعداد هذا الإصدار.');
    }
   };
   forget.onclick=()=>{
    selection++;
    const urls=Array.from(rehearsals.values(),item=>item.src);
    rehearsals.clear();resetVoice(locale);urls.forEach(u=>URL.revokeObjectURL(u));input.focus();
   };
   present();
 }
 function enter(page){
   if(!chosen&&!sounding()&&!clock()&&locale!==(page.ar?'ar':'en'))language(page.ar?'ar':'en',false);
   if(entered!=='tour'||page.key!=='tour'||manualBed===null)place(page.key);
   entered=page.key;if(local&&entered==='tour')rehearse(page);
   dock.innerHTML=page.link('tour','<span>'+labels.tour[+page.ar]+'</span><small data-clock dir="ltr"></small>')+'<button type="button" data-do="narrate"></button>';
   dock.setAttribute('role','group');dock.setAttribute('aria-label',labels.tour[+page.ar]);
   const slot=$('.invitation .actions');
   if(slot)slot.append(dock);
   else if($('.rail'))$('.rail').before(dock);
   else if($('main .room'))$('main .room').prepend(dock);
   else $('main').append(dock);
   paint();
 }
 function toggleAmbient(){
   ambient=!ambient;if(!ambient)manualBed=null;paint();
 }
 function silence(){
   dismissed=true;held=null;resume=[];music.pause();ambient=false;manualBed=null;endVoice();
   dock.hidden=true;if($('.invitation .listen'))$('.invitation .listen').hidden=false;
 }
 function hold(){
   if(held)return;
   held={music:!music.paused,guide:sounding(),ambient,manualBed,dismissed};
   music.pause();endVoice();
 }
 function release(){
   if(!held)return;const s=held;held=null;dismissed=s.dismissed;
   if(s.music)play(music);
   if(s.guide)requestVoice();
   ambient=s.ambient;manualBed=s.manualBed;paint();
 }
 function command(type,arg){
   if(type==='speed'&&rates.includes(+arg)){
    speed=Number(arg);voice.defaultPlaybackRate=speed;voice.playbackRate=speed;set('speed',String(speed));paint();
   }
   if(type==='sample'&&atmospheres[+arg]){
    const same=ambient&&currentBed()===+arg;
    ambient=!same;manualBed=ambient?+arg:null;paint();
   }
   if(type==='language')language(arg);
   if(type==='music'){if(music.paused)play(music);else music.pause()}
   if(type==='waves'||type==='ambience')toggleAmbient();
   if(type==='silence')silence();
   if(type==='narrate'){if(sounding())endVoice();else requestVoice()}
   if(type==='cue')requestVoice(track().times[+arg]);
   if(type==='nextCue'||type==='prevCue')requestVoice(track().times[Math.max(0,Math.min(5,cue()+(type==='nextCue'?1:-1)))]);
 }
 function visibility(){
   if(document.hidden){
     resume=[music,voice].filter(el=>!el.paused);resume.forEach(a=>a.pause());
     mix();
     if(ctx?.state==='running')ctx.suspend().catch(()=>{});
   }else{
     if(ctx&&(ambient||resume.length))setup();
     resume.forEach(play);resume=[];paint();
   }
 }
 document.addEventListener('visibilitychange',visibility);
 for(const a of [voice,music]){
   for(const ev of ['play','pause','ended','loadedmetadata'])a.addEventListener(ev,paint);
   a.addEventListener('error',()=>{
     if(a===voice&&local&&track().private){
       const p=current();if(!p)return;
       const message=p.t('Local playback is unavailable in this browser. Try desktop Chrome or Firefox.','التشغيل المحلي غير متاح في هذا المتصفح. جرّب Chrome أو Firefox على الحاسوب.');
       const slot=$('#guideStatus');
       if(slot)slot.textContent=message;
       const url=track().src;
       rehearsals.delete(locale);pending=false;position=0;endVoice();showResume=false;
       if($('#clearGuides'))$('#clearGuides').hidden=!rehearsals.size;
       if($('#tourImage img'))delete $('#tourImage img').dataset.cue;
       requestVoice(0,false);URL.revokeObjectURL(url);tell(message);return;
     }
     if(a===voice&&!local&&voice.src.startsWith('blob:')&&!directRetry){
       directRetry=true;requestVoice(position,!dismissed&&showResume);return;
     }
     a.pause();report();paint();
   });
 }
 voice.addEventListener('timeupdate',updateTime);
 voice.addEventListener('ended',()=>{showResume=false;paint()});
 return {paint,enter,place,command,hold,release,
   seek:time=>requestVoice(time,sounding()),go:i=>{if(!sounding())requestVoice(track().times[i],false)},
   volume:value=>{setting=value/100;set('volume',value);mix()},
   get ambient(){return ambient}};
}
