'use strict';
(()=>{
 const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>Array.from(root.querySelectorAll(s));
 const main=$('main'), bar=$('header'), modal=$('dialog'), soundDock=$('#dock');
 const local=location.protocol==='file:', still=matchMedia('(prefers-reduced-motion: reduce)');
 const get=k=>{try{return localStorage.getItem('shuaibi.'+k)}catch{return null}};
 const set=(k,v)=>{try{localStorage.setItem('shuaibi.'+k,v)}catch{}};
 let room,walking=false;
 let page,index,cleanup=[],dismissTimer,stopLens,lookId,initiator;
 const on=(el,type,fn,opts)=>{el.addEventListener(type,fn,opts);cleanup.push(()=>el.removeEventListener(type,fn,opts))};
 function tell(txt){
    const msg=$('#notice');msg.textContent=txt;clearTimeout(dismissTimer);dismissTimer=setTimeout(()=>msg.textContent='',3600);
 }
 async function copy(value){
   try{await navigator.clipboard.writeText(value);tell(page.t('Copied','تم النسخ'))}
   catch{window.prompt(page.t('Copy this text','انسخ النص'),value)}
 }
 // All routes share the same media elements. The optional ambient layer
 // uses a filtered noise loop with a slow gain envelope, independent of the score.
 const music=$('#score'),voice=$('#voice');
 let ctx,breeze,waveMix,scoreMix,waves=false,volume=Number(get('volume')??24)/100;
 function audioContext(){
   if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     if(!local){
       scoreMix=ctx.createGain();
       ctx.createMediaElementSource(music).connect(scoreMix).connect(ctx.destination);
       music.volume=1;
     }
   }
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(audioError);
 }
 function toggleWaves(){
   try{
     audioContext();
     if(!breeze){
       const buffer=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate),data=buffer.getChannelData(0);
       for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1;
       breeze=ctx.createBufferSource();breeze.buffer=buffer;breeze.loop=true;
       const filter=ctx.createBiquadFilter(),tide=ctx.createOscillator(),depth=ctx.createGain(),amp=ctx.createGain();
       filter.type='lowpass';filter.frequency.value=720;filter.Q.value=.35;
       tide.frequency.value=.106;depth.gain.value=.36;amp.gain.value=.58;
       tide.connect(depth).connect(amp.gain);waveMix=ctx.createGain();waveMix.gain.value=0;
       breeze.connect(filter).connect(amp).connect(waveMix).connect(ctx.destination);
       tide.start();breeze.start();
     }
     waves=!waves;paintAudio();
   }catch{audioError()}
 }
 function audioError(){tell(page.t('Playback unavailable. The transcript is in Audio tour.','تعذّر التشغيل. نصّ السرد متاح في الجولة المسموعة.'))}
 function mix(){
   const level=volume*(voice.paused?1:.17);
   if(scoreMix)scoreMix.gain.setTargetAtTime(level,ctx.currentTime,.1);
   else music.volume=level;
   if(waveMix)waveMix.gain.setTargetAtTime(waves?level*.76:0,ctx.currentTime,.24);
 }
 function toggle(el,force=false){
   if(!el.paused&&!force){el.pause();return}
   if(el===music&&!local&&window.AudioContext){try{audioContext()}catch{}}
   mix();
   el.play().catch(err=>{if(err.name!=='AbortError')audioError();paintAudio()});
 }

 // Some static servers send a complete MP3 without byte-range support.
 // Keep one seekable copy in memory for the guide once a listener asks for it.
 let preparing,waiting=false,queuedTime=0;
 function requestVoice(time,play=true){
   const begin=at=>{
     if(at!=null)voice.currentTime=at;
     if(play)toggle(voice,true);
     paintTime();
   };
   if(local||voice.src.startsWith('blob:'))return begin(time);
   if(time!=null)queuedTime=time;
   if(!preparing){
     preparing=fetch(voice.src).then(r=>{
       if(!r.ok)throw Error('Audio');
       return r.blob();
     }).then(blob=>{voice.src=URL.createObjectURL(blob)}).catch(()=>{preparing=null});
   }
   const previous=++voiceRequest;
   waiting=play;
   preparing.then(()=>{if(previous===voiceRequest){waiting=false;begin(queuedTime)}});
 }
 let voiceRequest=0;
 function cancelVoice(){voiceRequest++;waiting=false;voice.pause()}
 const cue=()=>Math.max(0,cueTimes.filter(x=>x<=voice.currentTime+.02).length-1);
 function paintTime(){
   if(page?.key!=='tour')return;
   const seek=$('[data-seek]'),which=cue();
   seek.max=voice.duration||71;seek.value=voice.currentTime;
   $('.transport .elapsed').textContent=timer(voice.currentTime);
   const photo=catalogue.photos[[4,2,3,8,10,1][which]],img=$('#tourImage img');
   if(img.dataset.cue===String(which))return;
   const ar=+page.ar;
   img.dataset.cue=which;
   img.src=photo.image;img.alt=photo.desc[ar];
   $('#cueTitle').textContent=page.n(which+1)+' / '+page.n(6)+'　'+guideTitles[which][ar];
   $('#cueText').textContent=(ar?catalogue.scriptAr:scriptEn)[which];
   $('#shotCredit').innerHTML='<small>'+photo.title[ar]+' · '+photo.date[ar]+'</small>'+page.credit(photo);
   if(!still.matches){
     img.animate([{opacity:.4},{opacity:1}],{duration:650});
     $('.caption').animate([{opacity:.5,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:450});
   }
   all('.cue').forEach((b,i)=>b.setAttribute('aria-current',String(i===which)));
   $('[data-do="prevCue"]').disabled=which===0;
   $('[data-do="nextCue"]').disabled=which===5;
 }
 function paintAudio(){
   if(!page)return;
   mix();const {t}=page,live=!music.paused||!voice.paused||waves;
   $('[data-sound]').textContent=live?t('Sound on','الصوت يعمل'):t('Sound off','الصوت مغلق');
   $('.sound').classList.toggle('playing',live);
   $('.sound').setAttribute('aria-label',$('[data-sound]').textContent+' · '+t('Sound settings','إعدادات الصوت'));
   for(const [cmd,playing,name] of [['music',!music.paused,t('music','الموسيقى')],['waves',waves,t('waves','الموج')],['narrate',!voice.paused,t('narration','السرد')]]){
      all('[data-do="'+cmd+'"]').forEach(b=>{
        b.innerHTML=icon(playing?'pause':'play');
        b.title=(playing?t('Pause ','إيقاف '):t('Play ','تشغيل '))+name;
        b.setAttribute('aria-label',b.title);
      });
   }
   if($('[data-volume]'))$('[data-volume]').value=volume*100;
   soundDock.hidden=voice.paused||page.key==='tour';
   paintTime();
 }
 for(const a of [voice,music]){
    ['play','pause','ended','loadedmetadata'].forEach(ev=>a.addEventListener(ev,paintAudio));
    a.addEventListener('error',audioError);
 }
 voice.addEventListener('timeupdate',paintTime);
 let resume=[];
 function visibility(){
    if(document.hidden){
      resume=[music,voice].filter(el=>!el.paused);resume.forEach(a=>a.pause());
      if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});
    }else{
      if(ctx&&(waves||resume.length))audioContext();
      resume.forEach(a=>toggle(a,true));resume=[];
    }
 }
 document.addEventListener('visibilitychange',visibility);
 function closeDialog(){
   stopLens?.();stopLens=null;
   if(modal.open)modal.close();
   if(walking){walking=false;room?.select(lookId)}
   if($('.theatre',modal)){
     const screen=$('.theatre',modal);
     $('.player').prepend(screen);
     const b=$('[data-do="expand"]',screen);
     b.innerHTML=icon('fit');b.title=page.t('Immersive view','عرض غامر');b.setAttribute('aria-label',b.title);
   }
   modal.innerHTML='';document.body.classList.remove('locked');
   initiator?.focus({preventScroll:true});initiator=null;
 }
 function openDialog(name,id='',point){
   if(!modal.open)initiator=document.activeElement;
   stopLens?.();stopLens=null;
   modal.className=name;modal.innerHTML=page.overlay(name,id);
   document.body.classList.add('locked');
   if(!modal.open)modal.showModal();
   $('[data-do="close"]',modal).focus({preventScroll:true});
   if(name==='look'){
     lookId=id;stopLens=lens(id,point);
   }
   paintAudio();
 }
 modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
 modal.addEventListener('click',e=>{if(e.target===modal&&outside(modal.getBoundingClientRect(),e))closeDialog()});
 function outside(r,e){return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
 function lens(id,start){
   const frame=$('.pan'),img=$('img',frame),output=$('output',modal),p=catalogue.photos[Number(id)],max=p?6:16;
   const pointers=new Map();let x=0,y=0,z=1,w,h,fit=1,dist=0,lastTap=0;
   function draw(){
     const limitX=Math.max(0,(w*z-frame.clientWidth)/2),limitY=Math.max(0,(h*z-frame.clientHeight)/2);
     x=Math.min(limitX,Math.max(-limitX,x));y=Math.min(limitY,Math.max(-limitY,y));
     img.style.transform=`translate3d(${x}px,${y}px,0) scale(${z})`;
     output.textContent=Math.round(z*100)+'%';
   }
   function resize(){
     if(!img.naturalWidth)return;
     const factor=Math.min(frame.clientWidth/img.naturalWidth,frame.clientHeight/img.naturalHeight);
     x*=factor/fit;y*=factor/fit;fit=factor;
     w=img.naturalWidth*factor;h=img.naturalHeight*factor;
     img.style.width=w+'px';img.style.height=h+'px';draw();
   }
   function zoom(mult,px=0,py=0){
     if(!w)return;
     const next=Math.min(max,Math.max(1,z*mult));
     x=px+(x-px)*next/z;y=py+(y-py)*next/z;z=next;draw();
   }
   function focus(point){
     if(!w){start=point;return}
     const [a,b,level]=p?p.spot:page.marks[point].slice(1,4);
     z=level;x=(.5-a)*w*z;y=(.5-b)*h*z;draw();
     if(!p)$('#observation').textContent=page.marks[point][5];
   }
   const observer=new ResizeObserver(resize);observer.observe(frame);
   function ready(){resize();if(start!==undefined)focus(start)}
   if(img.complete)ready();else img.onload=ready;
   function controls(cmd){
     if(cmd==='fit'){x=y=0;z=1;draw()}
     if(cmd==='plus'||cmd==='minus')zoom(cmd==='plus'?1.5:1/1.5);
     if(cmd==='detail'||cmd.startsWith('point-'))focus(+cmd.split('-')[1]);
   }
   modal.lens=controls;
   const position=e=>{const r=frame.getBoundingClientRect();return [e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2]};
   frame.onwheel=e=>{e.preventDefault();zoom(Math.exp(-Math.sign(e.deltaY)*.19),...position(e))};
   frame.onpointerdown=e=>{
     frame.setPointerCapture(e.pointerId);pointers.set(e.pointerId,position(e));
     if(pointers.size===2){dist=distance();lastTap=0}
     else{if(e.timeStamp-lastTap<305&&lastTap)zoom(z>1?1/z:2.6,...position(e));lastTap=e.timeStamp}
   };
   function distance(){const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
   frame.onpointermove=e=>{
     const pt=pointers.get(e.pointerId);if(!pt)return;
     const now=position(e);pointers.set(e.pointerId,now);
     if(pointers.size===2){
       const d=distance(),[a,b]=[...pointers.values()];if(dist>0)zoom(d/dist,(a[0]+b[0])/2,(a[1]+b[1])/2);dist=d;
     }else{x+=now[0]-pt[0];y+=now[1]-pt[1];draw()}
   };
   frame.onlostpointercapture=frame.onpointerup=frame.onpointercancel=e=>pointers.delete(e.pointerId);
   modal.onkeydown=e=>{
     const actions={'+':'plus','=':'plus','-':'minus',Home:'fit'};
     if(actions[e.key]){e.preventDefault();controls(actions[e.key])}
     else if(e.key.startsWith('Arrow')){
        e.preventDefault();x+=e.key==='ArrowLeft'?55:e.key==='ArrowRight'?-55:0;
        y+=e.key==='ArrowUp'?55:e.key==='ArrowDown'?-55:0;draw();
     }
   };
   return ()=>{observer.disconnect();img.onload=null;modal.onkeydown=null;modal.lens=null};
 }

 // In an extracted ZIP file, keep the entry document and encode the location
 // in a fragment. On a web server, each room also has its own static URL.
 const routes=new Map();
 for(const ar of [true,false])for(const k of pages)routes.set(fileName(k,ar),{key:k,ar});
 function locationFor(u){
   const virtual=u.hash.startsWith('#/')?u.hash.slice(2).split('/'):null;
   const filename=virtual?virtual[0]:u.pathname.split('/').pop()||'index.html';
   const base=routes.get(filename);if(!base)return null;
   let section=virtual?(virtual[1]||''):u.hash.slice(1);
   try{section=decodeURIComponent(section)}catch{}
   if(!/^[a-zA-Z\d_-]*$/.test(section))section='';
   let {key,ar}=base;
   if(key==='paths'&&/^life-[1-5]$/.test(section)){key='chapter-'+[1,1,3,5,5][+section.at(-1)-1];section=''}
   if(key==='paths'&&/^law-/.test(section))key='jurisprudence';
   if(key==='paths'&&/^poem-/.test(section))key='poetry';
   if(key==='atlas'&&section==='place-oman')section='place-wadi';
   if(key==='archive'&&section==='weti-1909'){key='weti';section=''}
   if(key==='archive'&&['diwan','answers','manuscript-note','atheer','nizwa','family-channel'].includes(section))key='references';
   if(key==='home'&&['halls','begin','selected-objects'].includes(section))key='archive';
   if(key==='home'&&section==='story')key='biography';
   return {key,ar,section};
 }
 function href(key,ar,section=''){
   return (local?'#/':'')+fileName(key,ar)+(section?(local?'/':'#')+section:'');
 }
 function normalize(str){
   return str.toLowerCase().normalize('NFD').replace(/[\u0640\p{M}]/gu,'').replace(/[ى]/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/['’‘.\-]/g,' ').trim();
 }
 function filter(input){
   const query=normalize(input.value).split(/\s+/);
   const match=v=>query.every(s=>normalize(v).includes(s));
   let total=0;const {t,n}=page;
   if(input.dataset.field==='search'){
     const results=$('#matches');
     if(!index){
       const rows=page.searchRows(),others=museum(!page.ar,'search').searchRows();
       index=rows.map(([k,id,label,text],i)=>{
         // Whole-room results include editorial text as well as titles.
         if(!id&&pages.includes(k)&&label===labels[k][+page.ar]){
           for(const ar of [false,true]){
             const template=document.createElement('template');
             template.innerHTML=museum(ar,k).main();
             template.content.querySelectorAll('footer,nav,svg,button,noscript').forEach(x=>x.remove());
             text+=' '+template.content.textContent;
           }
         }
         return [k,id,label,text+' '+others[i][3]];
       });
     }
     results.innerHTML=index.filter(row=>match(row[3])).map(([k,id,label])=>{
       total++;return page.link(k,`<small>${labels[k][+page.ar]}</small><bdi>${label}</bdi>${icon('arrow')}`,'result',id);
     }).join('');
     history.replaceState({...history.state,q:input.value},'');
   }else{
     const items=page.key==='questions'?catalogue.questions:catalogue.poems;
     all('.list article').forEach((a,i)=>{a.hidden=!match(items[i].title.join(' ')+' '+items[i].page);if(!a.hidden)total++});
   }
   $('.tally').textContent=total?n(total)+t(' results',' نتيجة'):t('No matches. Try a different word.','لا توجد نتائج. جرّب كلمة أخرى.');
 }
 function area(which){
   all('[data-area]').forEach(f=>f.hidden=which!==0&&+f.dataset.area!==which);
   all('[data-do^="area-"]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===which)));
   history.replaceState({...history.state,area:which},'');
 }
 // Explore the wide harbour panorama through a movable crop. At no point
 // does this change or flip the photographic source.
 function harbour(){
   const slider=$('#horizon'),img=$('.scene img');
   const pan=()=>{img.style.objectPosition=slider.value+'% center'};
   on(slider,'input',pan);pan();
 }
 function motion(){
   if(still.matches||navigator.connection?.saveData)return;
   const canvas=$('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
   let frame,then=0,start=performance.now();
   const flecks=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()*2*Math.PI]);
   function render(now){
     const time=(now-start)/1000;
     if(time>4.8||document.hidden||still.matches){ctx.clearRect(0,0,canvas.width,canvas.height);return}
     frame=requestAnimationFrame(render);
     if(now-then<40)return;then=now;
     const w=canvas.clientWidth,h=canvas.clientHeight;
     if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
     ctx.clearRect(0,0,w,h);ctx.fillStyle='#ffdc8d';
     for(const [x,y,phase] of flecks){
       ctx.globalAlpha=Math.sin(time*Math.PI/4.8)*(.23+.21*Math.sin(time*1.6+phase));
       ctx.beginPath();ctx.arc(x*w+12*Math.sin(time*.6+phase),y*.9*h+40-time*8,phase*.26+.35,0,Math.PI*2);ctx.fill();
     }
   }
   frame=requestAnimationFrame(render);cleanup.push(()=>cancelAnimationFrame(frame));
 }
 function render(route,restore=false,initial=false){
   const {key,ar,section}=route,switched=page&&page.key===key&&page.ar!==ar,oldY=scrollY;
   const oldInput=$('[data-field]')?.value,oldArea=history.state?.area;
   if(modal.open){walking=false;closeDialog()}
   cleanup.splice(0).forEach(fn=>fn());page=museum(ar,key,section);index=null;
   const {t}=page;
   document.documentElement.dir=ar?'rtl':'ltr';document.documentElement.lang=ar?'ar':'en';
   document.title=titles(key,ar);document.body.className=key==='home'?'entrance':'inner';
   // Keep the server-rendered first frame, especially its high-priority image.
   if(!initial||location.hash){
     bar.innerHTML=page.header();main.innerHTML=page.main();
   }
   const origin=history.state?.chapter;
   if(origin&&journey[origin-1]&&!key.startsWith('chapter-')&&key!=='home'){
     const label=t('Return to chapter ','العودة إلى الفصل ')+page.n(origin)+' · '+journey[origin-1].label[+ar];
     const target=$('.roomStrip')||$('.room');
     target?.insertAdjacentHTML('afterbegin',page.link('chapter-'+origin,icon('back')+label,'returnChapter'));
   }
   soundDock.innerHTML=page.link('tour',icon('guide')+labels.tour[+ar])+'<button data-do="narrate"></button>';
   paintAudio();
   if(key==='home')motion();
   if(key==='chapter-2')harbour();
   const active=$('header .current');if(active)active.setAttribute('aria-current',active.getAttribute('href')===fileName(key,ar)?'page':'location');
   $('.rail .here')?.setAttribute('aria-current','page');
   if(key==='gallery'){
     area(section?0:oldArea||0);
     room=mountGallery({page,hash:section,listen:on,href,open:id=>{
       walking=true;openDialog('look',id);
     }});
     cleanup.push(()=>{room.dispose();room=null});
   }
   const field=$('[data-field]');
   if(field){field.value=(switched&&!restore?oldInput:history.state?.q)||'';filter(field)}
   if(key==='paths')all('.trails article').forEach((row,i)=>{
     const recent=get('trail'+i);const found=all('.trail',row).find(a=>a.getAttribute('href').replace('en-','')===recent);
     if(found){found.classList.add('resume');found.insertAdjacentHTML('beforeend','<small>'+t('Resume','تابع')+'</small>')}
   });
   if(/^chapter-/.test(key))set('trail0',fileName(key,true));
   if(/^law-/.test(section))set('trail1','jurisprudence.html#'+section);
   if(/^poem-/.test(section)||section==='excerpt-nizwa')set('trail2','poetry.html#'+section);
   const anchor=section?document.getElementById(section):null;
   if(anchor?.tagName==='DETAILS')anchor.open=true;
   if(!initial)main.focus({preventScroll:true});
   if(restore&&Number.isFinite(history.state?.y))scrollTo(0,history.state.y);
   else if(switched&&!restore)scrollTo(0,oldY);
   else if(section==='photographs'&&anchor)anchor.scrollIntoView({block:'start'});
   else if(anchor){anchor.scrollIntoView({block:anchor===main?'start':'center'});anchor.classList.add('target')}
   else scrollTo(0,0);
   if(key==='search'&&!restore&&!initial)field.focus({preventScroll:true});
   if(!initial&&!still.matches&&!restore&&main.animate){
     if(key.startsWith('chapter-')&&!switched){
       $('.scene .inspect').animate([{clipPath:'inset(70% 12% 0 12% round 50% 50% 0 0)',opacity:.4},{clipPath:'inset(0% 0% 0 0 round 0% 0% 0 0)',opacity:1}],{duration:850,easing:'cubic-bezier(.2,.72,.14,1)'});
       all('.story > *').forEach((element,i)=>element.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:560,delay:i*48,fill:'backwards',easing:'ease-out'}));
     }else if(!section)main.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
   }
   if(key==='tour'&&/^stop[0-5]$/.test(section)&&voice.paused)requestVoice(cueTimes[+section.at(-1)],false);
 }
 function visit(route){
   const {key,ar,section}=route;
   const old=history.state||{};
   history.replaceState({...old,y:scrollY},'');
   const next=key===page.key?{area:old.area,q:old.q}:{};
   if(!key.startsWith('chapter-')&&!['home','paths','search'].includes(key)){
     next.chapter=page.key.startsWith('chapter-')?Number(page.key.slice(-1)):old.chapter;
   }
   history.pushState(next,'',href(key,ar,section));
   render(route);
 }
 document.addEventListener('click',e=>{
   const link=e.target.closest('a'),button=e.target.closest('[data-do]');
   if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
      if(link.dataset.look){e.preventDefault();openDialog('look',link.dataset.look);return}
      if(link.classList.contains('skip')){e.preventDefault();main.focus();return}
      if(link.target)return;
      const dest=new URL(link.href),r=locationFor(dest);
      if(r&&dest.origin===location.origin){e.preventDefault();visit(r)}
   }
   if(!button)return;
   const cmd=button.dataset.do,[type,arg]=cmd.split('-');
   if(type==='close')closeDialog();
   if(['art','menu','mixer'].includes(type))openDialog(type);
   if(type==='area')area(+arg);
   if(type==='expand'){
     if(modal.open){closeDialog();return}
     initiator=button;modal.className='cinema';
     modal.innerHTML='<h2 class="sr" id="dialogTitle">'+page.t('Audio tour','الجولة المسموعة')+'</h2>';
     modal.append($('.theatre'));modal.showModal();document.body.classList.add('locked');
     button.innerHTML=icon('cross');button.title=page.t('Exit immersive view','إنهاء العرض الغامر');button.setAttribute('aria-label',button.title);
     button.focus();
   }
   if(type==='nextCue'||type==='prevCue')requestVoice(cueTimes[Math.max(0,Math.min(5,cue()+(type==='nextCue'?1:-1)))]);
   if(type==='compare'){
     const near=$('.twins').classList.toggle('near');
     button.setAttribute('aria-pressed',String(near));
     if(near)$('.twins img').src='assets/maps/pemba.webp';
     button.innerHTML=near?icon('minus')+page.t('Whole maps','الخريطتان كاملتين'):icon('plus')+page.t('Locate Wete','حدّد ويتة');
   }
   if(type==='music')toggle(music);
   if(type==='waves')toggleWaves();
   if(type==='narrate'){if(waiting||!voice.paused)cancelVoice();else requestVoice()}
   if(type==='cue'){requestVoice(cueTimes[+arg])}
   if(type==='silence'){cancelVoice();music.pause();waves=false;paintAudio()}
   if(type==='look')openDialog('look',arg);
   if(type==='focus')openDialog('look','map',+arg);
   if(['plus','minus','fit','detail','point'].includes(type))modal.lens?.(cmd);
   if(['previous','next'].includes(type)){
     const figures=all('figure[data-area]:not([hidden]) [data-look]');
     const ids=!walking&&figures.length?figures.map(a=>a.dataset.look):catalogue.photos.map((p,i)=>String(i));
     openDialog('look',ids[(ids.indexOf(lookId)+(type==='next'?1:-1)+ids.length)%ids.length]);
     $('[data-do="'+type+'"]',modal).focus();
   }
   if(type==='citation')copy($('.note').innerText.split('\n')[0]+' '+catalogue.urls[page.key==='pemba'?'map':'plate']);
   if(type==='lineage')copy(catalogue.lineage);
   if(type==='copy')copy(new URL(href(page.key,page.ar,arg),location.href).href);
 });
 document.addEventListener('input',e=>{
   const f=e.target;
   if(f.matches('[data-field]'))filter(f);
   if(f.matches('[data-seek]')){requestVoice(+f.value,waiting||!voice.paused)}
   if(f.matches('[data-volume]')){volume=f.value/100;set('volume',f.value);mix()}
 });
 history.scrollRestoration='manual';
 window.addEventListener('popstate',()=>{const r=locationFor(location);if(r)render(r,true)});
 const first=locationFor(location);
 if(first)render(first,false,true);
})();
