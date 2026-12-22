'use strict';
// Load heavy geometry and document tools only after the visitor opens those rooms.
const featureFiles=new Map();
function loadFeature(name){
 const url=document.querySelector('meta[name=exhibit-modules]')?.content.split(' ').find(x=>x.startsWith('exhibit/modules/'+name+'.js?'));
 if(!url)return Promise.reject(new Error('Unknown optional component'));
 if(!featureFiles.has(url))featureFiles.set(url,new Promise((resolve,reject)=>{
   const el=document.createElement('script');el.src=url;el.onload=resolve;
   el.onerror=()=>{featureFiles.delete(url);reject(new Error('Optional component unavailable'))};
   document.head.append(el);
 }));
 return featureFiles.get(url);
}
const lowData=()=>!!navigator.connection?.saveData||document.documentElement.hasAttribute('data-lite');
(()=>{
 const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>Array.from(root.querySelectorAll(s));
 const main=$('main'), bar=$('header'), modal=$('dialog'), soundDock=$('#dock');
 const deferredStyles=$('#otherRooms');
 const earlyPanel=$('#welcome')?.takeOver?.();
 if(deferredStyles){
   deferredStyles.media='all';$('#otherFaces').media='all';
 }
 const local=location.protocol==='file:', systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const get=k=>{try{return localStorage.getItem('shuaibi.'+k)}catch{return null}};
 const set=(k,v)=>{try{localStorage.setItem('shuaibi.'+k,v)}catch{}};
 function readingSettings(change){
   for(const pref of ['large','contrast','lite']){
     const attribute='data-'+pref,root=document.documentElement;
     if(pref===change){root.toggleAttribute(attribute);set(pref,root.hasAttribute(attribute)?'yes':'no')}
     else if(change===undefined)root.toggleAttribute(attribute,get(pref)==='yes');
     const button=$('[data-do="'+pref+'"]');
     if(button){
       const system=pref==='lite'&&navigator.connection?.saveData;
       button.setAttribute('aria-pressed',String(!!system||root.hasAttribute(attribute)));
       button.disabled=!!system;
     }
   }
 }
 const still={get matches(){return systemMotion.matches||document.documentElement.hasAttribute('data-quiet')}};
 function quiet(requested){
   if(requested!=null){set('quiet',requested?'yes':'no');document.documentElement.toggleAttribute('data-quiet',requested)}
   else document.documentElement.toggleAttribute('data-quiet',get('quiet')==='yes');
   const b=$('[data-do=motion]');
   if(b){
     b.setAttribute('aria-pressed',String(still.matches));
     b.disabled=systemMotion.matches;
     b.textContent=systemMotion.matches?page.t('Reduced movement · system setting','حركة مخفّضة حسب إعدادات الجهاز'):page.t('Reduce movement','تقليل الحركة');
   }
   if(requested===true)voyage?.pause();
 }
 let room,walking=false;
 let page,finder,cleanup=[],dismissTimer,stopLens,lookId,initiator;
 const on=(el,type,fn,opts)=>{el.addEventListener(type,fn,opts);cleanup.push(()=>el.removeEventListener(type,fn,opts))};
 function tell(txt){
    const msg=$('#notice');msg.textContent=txt;clearTimeout(dismissTimer);dismissTimer=setTimeout(()=>msg.textContent='',3600);
 }
 async function copy(value){
   try{await navigator.clipboard.writeText(value);tell(page.t('Copied','تم النسخ'))}
   catch{window.prompt(page.t('Copy this text','انسخ النص'),value)}
 }
 const sound=createMuseumSound({$,all,local,still,get,set,tell,current:()=>page,dock:soundDock});
 let voyage;
 readingSettings();quiet();systemMotion.addEventListener?.('change',()=>{quiet();if(still.matches)voyage?.pause()});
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
   const wasPerformance=modal.classList.contains('video');
   modal.innerHTML='';
   if(wasPerformance)sound.release();
   document.body.classList.remove('locked');
   initiator?.focus({preventScroll:true});initiator=null;
 }
 function openDialog(name,id='',point,source){
   if(!modal.open)initiator=source||document.activeElement;
   stopLens?.();stopLens=null;
   modal.className=name;modal.innerHTML=page.overlay(name,id);
   document.body.classList.add('locked');
   if(!modal.open)modal.showModal();
   $('[data-do="close"]',modal).focus({preventScroll:true});
   if(name==='mixer'||name==='display')quiet();
   if(name==='display')readingSettings(null);
   if(name==='look'){
     lookId=id;stopLens=lens(id,point);
   }
   sound.paint();
 }
 modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
 modal.addEventListener('click',e=>{if(e.target===modal&&outside(modal.getBoundingClientRect(),e))closeDialog()});
 function outside(r,e){return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
 function lens(id,start){
   const frame=$('.pan'),img=$('img',frame),output=$('output',modal),p=catalogue.photos[Number(id)],max=p?6:16;
   const points=sheetMarks[id]||page.marks,sight=$('.sighting',frame);
   all('[data-do^="sheet-"]',modal).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do==='sheet-'+id)));
   let annotated=false;
   modal.scrollTop=0;
   const pointers=new Map();let x=0,y=0,z=1,w,h,fit=1,dist=0,lastTap=0;
   function draw(){
     const limitX=Math.max(0,(w*z-frame.clientWidth)/2),limitY=Math.max(0,(h*z-frame.clientHeight)/2);
     x=Math.min(limitX,Math.max(-limitX,x));y=Math.min(limitY,Math.max(-limitY,y));
     img.style.transform=`translate3d(${x}px,${y}px,0) scale(${z})`;
     output.textContent=Math.round(z*100)+'%';
     if(sight){
       const [,a,b]=points[0];
       sight.hidden=!annotated;
       sight.style.width=Math.max(50,w*z*.032)+'px';
       sight.style.transform=`translate(-50%,-50%) translate(${x+(a-.5)*z*w}px,${y+(b-.5)*z*h}px)`;
     }
   }
   function resize(){
     if(!img.naturalWidth)return;
     const margin=(id==='name'||id==='reply') ? .9 : 1;
     const factor=Math.min(frame.clientWidth/img.naturalWidth,frame.clientHeight/img.naturalHeight)*margin;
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
     const [a,b,level]=p?p.spot:points[point].slice(1,4);
     annotated=point===0;
     z=level;x=(.5-a)*w*z;y=(.5-b)*h*z;draw();
     if(!p){
       const comment=points[point][5];
       $('#observation').textContent=Array.isArray(comment)?comment[+page.ar]:comment;
       all('[data-do^="point-"]',modal).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===point)));
     }
   }
   const observer=new ResizeObserver(resize);observer.observe(frame);
   function ready(){resize();if(start!==undefined)focus(start)}
   if(img.complete)ready();else img.onload=ready;
   function controls(cmd){
     if(cmd==='fit'){
       annotated=false;x=y=0;z=1;draw();
       if($('#observation'))$('#observation').textContent='';
       all('[data-do^="point-"]',modal).forEach(b=>b.setAttribute('aria-pressed','false'));
     }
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
   const base=routes.get(filename)||routes.get(filename+'.html');if(!base)return null;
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
   if(key==='home'&&['halls','begin'].includes(section))key='archive';
   if(key==='home'&&section==='story')key='biography';
   return {key,ar,section};
 }
 function href(key,ar,section=''){
   if(onPublicSite)return publication+publicPath(key,ar)+(section?'#'+section:'');
   return (local?'#/':'')+fileName(key,ar)+(section?(local?'/':'#')+section:'');
 }
function resumeEntry(){
   const recent=get('recent')||get('trail0');
   if(!recent)return;
   const [file,section='']=recent.split('#'),entry=routes.get(file);
   if(!entry||!['jurisprudence','poetry',...journey.map((_,i)=>'chapter-'+(i+1))].includes(entry.key))return;
   if(section&&!/^(?:law-[1-4]|poem-[23]|excerpt-nizwa|answer|wind|dates|first-name)$/.test(section))return;
   const {t,link,ar}=page,key=entry.key,slot=$('#again');
   const label=section==='law-2'?t('The reply','الجواب'):ar&&key.startsWith('chapter-')?journey[+key.at(-1)-1].title[+ar]:labels[key][+ar];
   const title=t('Clear saved stops','مسح محطات الزيارة المحفوظة');
   slot.innerHTML=link(key,icon('arrow')+t('Resume · ','تابع من ')+label,'resumeHome',section)
      +'<button type="button" data-do="forget" title="'+title+'" aria-label="'+title+'">'+icon('cross')+'</button>';
   slot.hidden=false;
 }
 const normalize=searchText;
 function filter(input){
   if(input.dataset.field==='search'){finder();return}
   const phrase=normalize(input.value),terms=phrase.split(' ').filter(Boolean);
   const match=v=>terms.every(s=>v.includes(s));
   let total=0;const {t,n}=page,tally=$('.tally');
   const law=page.key==='questions',items=law?catalogue.questions:catalogue.poems;
   all('.list article').forEach((a,i)=>{
     const synonyms=law&&i===2?topicWords['jurisprudence#law-2']:'';
     a.hidden=!match(normalize(items[i].title.join(' ')+' '+items[i].page+' '+synonyms));
     if(!a.hidden)total++;
   });
   history.replaceState({...history.state,q:input.value},'');
   tally.textContent=total?(total===1?t('One result','نتيجة واحدة'):n(total)+t(' results',' نتيجة')):t('No matches. Try a different word.','لا توجد نتائج. جرّب كلمة أخرى.');
 }

 function readVerse(i){
   all('[data-do^="verse-"]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   all('.stanza [data-couplet]').forEach((s,j)=>s.classList.toggle('sounding',i===j));
   all('.stanza [data-gloss]').forEach((s,j)=>s.hidden=i!==j);
   history.replaceState({...history.state,verse:i},'');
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
   if(still.matches||lowData())return;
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
 // Update saved-site metadata without unloading the document or its audio.
 const canonical=$('link[rel=canonical]'),publication=new URL('.',canonical.href).href;
 const onPublicSite=location.origin===new URL(publication).origin;
 const structured=$('script[type="application/ld+json"]');
 function updateIdentity(key,ar){
   const lang=ar?'ar':'en',info=identityCopy[lang];
   const url=(k,arabic)=>publication+publicPath(k,arabic);
   canonical.href=url(key,ar);
   if(structured){
     const item=JSON.parse(structured.textContent);
     if(item.url!==canonical.href){
       item.url=canonical.href;item.name=document.title;item.inLanguage=lang;
       item.about.name=ar?'عامر بن سليمان بن خلفان الشعيبي':'Amer bin Sulaiman bin Khalfan Al Shuaibi';
       structured.textContent=JSON.stringify(item);
     }
   }
   for(const l of ['ar','en'])$('link[hreflang='+l+']').href=url(key,l==='ar');
   $('meta[property="og:url"]').content=canonical.href;
   $('meta[property="og:title"]').content=document.title;
   const manifest=$('link[rel=manifest]'),file='exhibit/brand/museum-'+lang+'.webmanifest';
   if(manifest.getAttribute('href')===file)return;
   manifest.href=file;
   const show=(selector,value)=>all(selector).forEach(meta=>meta.content=value);
   show('meta[name=application-name],meta[name=apple-mobile-web-app-title]',info.short);
   show('meta[property="og:site_name"]',info.name);
   show('meta[name=description],meta[property="og:description"]',info.desc);
   show('meta[property="og:locale"]',ar?'ar_OM':'en_GB');
   show('meta[property="og:image"],meta[name="twitter:image"]',publication+'exhibit/brand/share-'+lang+'.jpg');
   show('meta[property="og:image:alt"],meta[name="twitter:image:alt"]',info.alt);
 }
 function render(route,restore=false,initial=false){
   const {key,ar,section}=route,switched=page&&page.key===key&&page.ar!==ar,oldY=scrollY;
   const oldInput=$('[data-field]')?.value,oldArea=history.state?.area;
   if(modal.open){walking=false;closeDialog()}
   cleanup.splice(0).forEach(fn=>fn(key));page=museum(ar,key,section);finder=null;
   const {t}=page;
   document.documentElement.dir=ar?'rtl':'ltr';document.documentElement.lang=ar?'ar':'en';
   document.title=titles(key,ar);updateIdentity(key,ar);document.body.className=key==='home'?'entrance':'inner';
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
   if(history.state?.walk)main.insertAdjacentHTML('afterbegin',itineraryBar(page,history.state.walk));
   sound.enter(page);
   if(key==='atlas'&&(!section||/^place-(wadi|halfa|bidiyah|wind)$/.test(section)))sound.place('wadi');
   if(key==='home'){motion();resumeEntry()}
   if(['paths','biography','genealogy','library','poetry','hearing','family','homecoming','documents','gallery','atlas','voyage','references','jurisprudence','questions','recordings','coast','chapter-4','chapter-5'].includes(key))editionActions({page,main,section,copy,tell,href,on,get,set,normalize,cleanup});
   if(key==='poetry')mountWords({main,on,section});
   if(key==='homecoming')valleyLight({main,ar,t,n:page.n,still,on,cleanup});
   if(key==='house')enterHouse({page,section,main,still,sound,on,href,cleanup,openDialog,visit});
   if(key==='voyage'){
     voyage=mountVoyage({page,section,sound,still,listen:on,restore,local});
     cleanup.push(()=>{voyage.destroy();voyage=null});
   }
   $('.take.on,.shelfTab.on')?.setAttribute('aria-current','page');
   if(key==='chapter-2')harbour();
   if(key==='chapter-4')readVerse(history.state?.verse===1?1:0);
   const active=$('header .current');if(active)active.setAttribute('aria-current',active.getAttribute('href')===fileName(key,ar)?'page':'location');
   $('.rail .here')?.setAttribute('aria-current','page');
   if(key==='gallery'){
     area(section?0:oldArea||0);
     room=mountGallery({page,hash:section,listen:on,href,sound,open:id=>{
       walking=true;openDialog('look',id);
     }});
     cleanup.push(()=>{room.dispose();room=null});
   }
   const field=$('[data-field]');
   if(key==='search')finder=mountFinder({page,input:field,main,on});
   if(field){
     // A visitor may already have typed while the deferred script was arriving.
     if(!initial||!field.value)field.value=(switched&&!restore?oldInput:history.state?.q)||'';
     filter(field);
   }
   if(key==='paths')all('.trails article').forEach((row,i)=>{
     const recent=get('trail'+i);const found=all('.trail',row).find(a=>a.getAttribute('href').replace('en-','')===recent);
     if(found){found.classList.add('resume');found.insertAdjacentHTML('beforeend','<small>'+t('Resume','تابع')+'</small>')}
   });
   if(/^chapter-/.test(key))set('trail0',fileName(key,true));
   if(/^law-/.test(section))set('trail1','jurisprudence.html#'+section);
   if(/^poem-/.test(section)||section==='excerpt-nizwa')set('trail2','poetry.html#'+section);
   if(/^chapter-/.test(key)||/^law-[1-4]$|^poem-[23]$|^excerpt-nizwa$/.test(section)){
     set('recent',fileName(key,true)+(section?'#'+section:''));
   }
   if(restore||switched){
     for(const id of history.state?.folds||[]){
       const element=document.getElementById(id);
       if(element?.matches('details'))element.open=true;
     }
   }
   const anchor=section&&!(key==='library'&&/^[drq]\d/.test(section))&&(!['documents','recordings','voyage','house'].includes(key)||key==='voyage'&&section.startsWith('shore-'))?document.getElementById(section):null;
   if(anchor?.tagName==='DETAILS')anchor.open=true;
   if(!initial)main.focus({preventScroll:true});
   if(restore&&Number.isFinite(history.state?.y))scrollTo(0,history.state.y);
   else if(switched&&!restore&&!anchor)scrollTo(0,oldY);
   else if(section==='photographs'&&anchor)anchor.scrollIntoView({block:'start'});
   else if(anchor){
     anchor.scrollIntoView({block:anchor===main||anchor.offsetHeight>innerHeight*.72?'start':'center'});
     anchor.classList.add('target');
     if(anchor!==main){anchor.setAttribute('tabindex','-1');anchor.focus({preventScroll:true})}
   }
   else if(!initial)scrollTo(0,0);
   if(key==='search'&&!restore&&!initial)field.focus({preventScroll:true});
   if(!initial&&!still.matches&&!restore&&main.animate){
     if(key.startsWith('chapter-')&&!switched){
       $('.scene .inspect').animate([{clipPath:'inset(70% 12% 0 12% round 50% 50% 0 0)',opacity:.4},{clipPath:'inset(0% 0% 0 0 round 0% 0% 0 0)',opacity:1}],{duration:850,easing:'cubic-bezier(.2,.72,.14,1)'});
       all('.story > *').forEach((element,i)=>element.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:560,delay:i*48,fill:'backwards',easing:'ease-out'}));
     }else if(!section)main.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
   }
   if(key==='tour'&&!switched&&/^stop[0-5]$/.test(section))sound.go(+section.at(-1));
 }
 function visit(route,walk){
   const {key,ar,section}=route;
   const old=history.state||{};
   const reel=voyage?.memory(),folds=all('main details[id][open]').map(el=>el.id);
   history.replaceState({...old,y:scrollY,reel,folds},'');
   const next=key===page.key?{picks:old.picks,windWord:old.windWord,walk:old.walk,transcript:old.transcript,light:old.light,split:old.split,registerQuery:old.registerQuery,collectionKind:old.collectionKind,coastZoom:old.coastZoom,kin0:old.kin0,kin1:old.kin1,deskQuery:old.deskQuery,area:old.area,q:old.q,shown:old.shown,verse:old.verse,folds,reel:page.ar!==ar?reel:undefined}:{};
   if(!key.startsWith('chapter-')&&!['home','paths','search'].includes(key)){
     next.chapter=page.key.startsWith('chapter-')?Number(page.key.slice(-1)):old.chapter;
   }
   if(walk)next.walk=walk;
   history.pushState(next,'',href(key,ar,section));
   render(route);
 }
 document.addEventListener('click',e=>{
   const link=e.target.closest('a'),button=e.target.closest('[data-do]');
   if(e.defaultPrevented)return;
   if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
      if(link.dataset.look){e.preventDefault();openDialog('look',link.dataset.look,undefined,link);return}
      if(link.classList.contains('skip')){e.preventDefault();main.focus();return}
      if(link.target)return;
      const dest=new URL(link.href),r=locationFor(dest);
      if(r&&dest.origin===location.origin){e.preventDefault();visit(r,link.dataset.walk)}
   }
   if(!button)return;
   const cmd=button.dataset.do,[type,arg]=cmd.split('-');
   if(type==='close')closeDialog();
   if(['art','menu','mixer','display'].includes(type))openDialog(type,'',undefined,button);
   if(type==='area')area(+arg);
   if(type==='expand'){
     if(modal.open){closeDialog();return}
     initiator=button;modal.className='cinema';
     modal.innerHTML='<h2 class="sr" id="dialogTitle">'+page.t('Audio tour','الجولة المسموعة')+'</h2>';
     modal.append($('.theatre'));modal.showModal();document.body.classList.add('locked');
     button.innerHTML=icon('cross');button.title=page.t('Exit immersive view','إنهاء العرض الغامر');button.setAttribute('aria-label',button.title);
     button.focus();
   }
   sound.command(type,arg);
   if(type==='motion')quiet(!still.matches);
   if(['large','contrast','lite'].includes(type))readingSettings(type);
   if(type==='idea'){
     const field=$('[data-field]');field.value=button.textContent;filter(field);field.focus();
   }
   if(type==='forget'){
     for(const key of ['recent','trail0','trail1','trail2'])set(key,'');
     $('#again').hidden=true;$('.filmEntry').focus();
     tell(page.t('Your saved stops have been cleared.','مُسحت محطات الزيارة المحفوظة.'));
   }
   if((type==='video'&&performances.some(p=>String(p.page)===arg))||(type==='witness'&&familyFilms.some(p=>p.slug===arg))){
     sound.hold();openDialog('video',arg,undefined,button);
   }
   if(type==='find'&&(arg==='map'||arg==='plate'))openDialog('look',arg,0,button);
   if(type==='compare'){
     const near=$('.twins').classList.toggle('near');
     button.setAttribute('aria-pressed',String(near));
     if(near)$('.twins img').src='assets/maps/pemba.webp';
     button.innerHTML=near?icon('minus')+page.t('Whole maps','الخريطتان كاملتين'):icon('plus')+page.t('Locate Wete','حدّد ويتة');
   }
   if(type==='sheet'&&['map','plate'].includes(arg)){
     openDialog('look',arg,0);
     $('[data-do="sheet-'+arg+'"]',modal).focus({preventScroll:true});
   }
   if(type==='verse')readVerse(+arg);
   if(type==='look')openDialog('look',arg,undefined,button);
   if(type==='focus')openDialog('look','map',+arg,button);
   if(['plus','minus','fit','detail','point'].includes(type))modal.lens?.(cmd);
   if(['previous','next'].includes(type)){
     const figures=all('figure[data-area]:not([hidden]) [data-look]');
     const ids=!walking&&figures.length?figures.map(a=>a.dataset.look):catalogue.photos.map((p,i)=>String(i));
     openDialog('look',ids[(ids.indexOf(lookId)+(type==='next'?1:-1)+ids.length)%ids.length]);
     $('[data-do="'+type+'"]',modal).focus();
   }
   if(type==='citation')copy($('.note').innerText.split('\n')[0]+' '+catalogue.urls[page.key==='pemba'?'map':'plate']);
   if(type==='lineage')copy(catalogue.lineage);
   if(type==='citeObject'&&referenceIndex(page.ar).has(arg))copy(citeRecord(arg,page.ar).plain);
   if(type==='copy')copy(new URL(href(page.key,page.ar,arg),location.href).href);
 });
 document.addEventListener('input',e=>{
   const f=e.target;
   if(f.matches('[data-field]'))filter(f);
   if(f.matches('[data-seek]'))sound.seek(+f.value);
   if(f.matches('[data-volume]'))sound.volume(+f.value);
 });
 history.scrollRestoration='manual';
 window.addEventListener('popstate',()=>{const r=locationFor(location);if(r)render(r,true)});
 const first=locationFor(location);
 if(first)render(first,false,true);
 if(first&&earlyPanel){
  const {name,opener,index,scroll}=earlyPanel;
  openDialog(name,'',undefined,opener);
  if(name!=='mixer'){
   modal.scrollTop=scroll;
   all('button,a',modal)[index]?.focus({preventScroll:true});
  }
 }
})();
