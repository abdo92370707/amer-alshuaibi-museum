// One collection in two modes. The chapter links and photographs work without WebGL.
const stops = [
 ['hall',4,['Under the arches','تحت العقود'],['Begin in the valley. Five objects lead from Oman to the far shore and back.','تبدأ الزيارة في الوادي. خمس محطات تأخذك من عُمان إلى الضفة الأخرى وتعود بك إليها.'],'paths',''],
 ['wadi',0,['A village in the rock','قرية بين الجبال'],['Find the slender minaret among the houses. Amer grew up in Halfa, in Wadi Bani Khalid. This is a modern view of the valley.','تأمّل المئذنة الرفيعة بين البيوت. في حلفا من وادي بني خالد نشأ عامر. وهذه صورة معاصرة من الوادي.'],'chapter-1',''],
 ['pemba',8,['The harbour at Wete','مرفأ ويتة'],['Look beyond the boats to the coast of Pemba. What does the old spelling WETI tell us?','انظر خلف المراكب إلى ساحل بيمبا. كيف نستدلّ على ويتة من رسم اسمها القديم في الخريطة؟'],'coast',''],
 ['reply',11,['A buyer’s question','سؤال المشتري'],['The words in this case come from page 437. Discover what a buyer of sheep wanted to know.','الكلمات المعروضة هنا من الصفحة ٤٣٧. ما الذي أراد مشتري الأغنام أن يطمئنّ إليه؟'],'hearing',''],
 ['poet',9,['A wind with a name','للريح اسم'],['The poet addresses the Kaws as a messenger. Follow the name of Al Ashkharah back to Oman.','يخاطب الشاعر ريح الكوس، ويحمّلها رسالة. من اسم الأشخرة نعود معه إلى الساحل العُماني.'],'chapter-4','wind'],
 ['memory',3,['In other voices','في أصوات الآخرين'],['His grandson wrote about listening to people who remembered the poems. Hear how they are sung today.','كتب حفيده عن تتبّع القصائد عند من يحفظونها. استمع إلى أداءٍ معاصرٍ لشعر الشيخ.'],'family','']
];
function houseView({ar,t,n,pick,link,btn,round,title,hash}){
 const selected=Math.max(0,stops.findIndex(s=>hash==='at-'+s[0]));
 return `<h1 class="sr">${title('house')}</h1>
  <section class="salon" aria-label="${t('Walk through the gallery','جولة في القاعة')}">
   <div class="salonBackdrop" style="background-image:url('exhibit/objects/hall-small.jpg')" aria-hidden="true"></div>
   <div class="salonTop">
    <div class="over">${t('The house of memory','دار الذاكرة')}</div>
    <div>${btn('ambience',icon('audio')+'<span>'+t('Sound','الصوت')+'</span>','placeSound',t('Place sounds','أجواء المكان'))}
       ${btn('free',icon('compass')+'<span>'+t('Walk','تجوّل')+'</span>','moveMode',t('Free walk','تجوّل حرّ'))}
       ${round('wideHouse','fit',t('Immersive view','عرض غامر'))}</div>
   </div>
   <div class="salonBody">
    <canvas dir="ltr" tabindex="0" aria-label="${t('Drag to look. Arrow keys to move and turn.','اسحب للنظر حولك. تحرّك واستدر بمفاتيح الأسهم.')}"></canvas>
    <div class="movePad" hidden dir="ltr">${[['west','turnL','Turn left','استدر يسارًا'],['north','up','Forward','تقدّم'],['east','turnR','Turn right','استدر يمينًا'],['south','down','Step back','تراجع']].map(([cmd,k,en,a])=>round('walk'+cmd,k,t(en,a))).join('')}</div>
    <div class="houseHint" role="status">${t('Opening the gallery…','تُفتح أبواب القاعة…')}</div>
   </div>
   <div class="salonBase">
    <div class="salonPanel" aria-live="polite">${stops.map(([id,,h,desc,k,to],i)=>`<div class="salonText" data-station="${i}" ${i===selected?'':'hidden'}><div><small>${i?t('Stop ','محطة ')+n(i)+'　/　'+n(5):t('A contemporary gallery','قاعة متخيّلة معاصرة')}</small>
     <h2>${pick(h)}</h2><p>${pick(desc)}</p></div>${!i?btn('walkTo-1',t('Begin the walk','ابدأ الجولة'),'primary'):link(k,t('Explore','استكشف')+' · '+title(k),'primary',to)}</div>`).join('')}</div>
    <nav class="places" aria-label="${t('Select a view','اختر مشهدًا')}">${stops.map(([id,,h],i)=>`<a id="at-${id}" href="${fileName('house',ar)}#at-${id}" data-point="${i}" ${i===selected?'aria-current="step"':''}>${i?illustration(i-1):icon('arch')}<span>${i?(ar?pick(journey[i-1].label):['Roots','Sea','Judge','Poet','Legacy'][i-1]):t('Hall','المدخل')}</span></a>`).join('')}</nav>
   </div>
  </section>
  <div class="walkInfo">
   <p>${t('This digital interior draws on carved timber and arcades in Oman and Zanzibar. It evokes no particular building from the Sheikh’s life.','استلهمنا القاعة الرقمية من الأروقة والخشب المنقوش في عُمان وزنجبار. وهي تصميم معاصر لا يُنسَب إلى مبنى بعينه من حياة الشيخ.')}</p>
   <div>${link('gallery',t('Photograph index','فهرس الصور'),'action')}${link('documents',title('documents'),'action')}${link('credits',t('Image credits','مصادر الصور'),'action','rights-photos')}</div>
  </div>
  <details class="stillGuide" id="walk-text"><summary>${t('Read the five labels','اقرأ بطاقات المحطات الخمس')}</summary><div>${stops.slice(1).map(([,,h,desc,k,to],i)=>`<article>${illustration(i)}<h2>${pick(h)}</h2><p>${pick(desc)}</p>${link(k,title(k)+icon('arrow'),'action',to)}</article>`).join('')}</div></details>`;
}

function enterHouse({page,section,main,still,sound,on,href,cleanup,openDialog,visit}){
 const {ar,t}=page,root=main.querySelector('.salon'),$=s=>root.querySelector(s);
 const canvas=$('canvas'),hint=$('.houseHint'),free=$('[data-do=free]'),wide=$('[data-do=wideHouse]');
 const panels=[...root.querySelectorAll('.salonText')],links=[...root.querySelectorAll('[data-point]')];
 let active=Math.max(0,stops.findIndex(s=>'at-'+s[0]===section)),viewer,closed=false,locked,wasY;

 function point(i,record=true){
  if(i<0||i>=stops.length)return;
  active=i;
  const [id,photo]=stops[i],hash='at-'+id;
  if(record){
   history.replaceState(history.state,'',href('house',ar,hash));
   document.querySelector('header .lang').href=fileName('house',!ar)+'#'+hash;
  }
  panels.forEach((p,j)=>p.hidden=i!==j);
  links.forEach((a,j)=>j===i?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));
  sound.place(['house','wadi','shore','court','ocean','homecoming'][i]);
  if(viewer){mode(false);viewer.go(i,still.matches||!record);if(i)hint.textContent=t('Select the work to look closer','اضغط على المعروض لتقترب')}
  else {
   const flat=i===0?'exhibit/objects/hall-small.jpg':i===3?'exhibit/objects/reply.png':catalogue.photos[photo].image.replace('.webp','-sm.webp');
   $('.salonBackdrop').style.backgroundImage='url("'+flat+'")';
   $('.salonBackdrop').classList.toggle('replyStill',i===3);
  }
 }
 function inspect(art){
  if(closed)return;
  if(art==='verse'){visit({key:'poetry',ar,section:'excerpt-nizwa'});return}
  const id={land:'0',coast:'8',garden:'2',answer:'reply',heading:'name',name:'name',people:'3'}[art];
  if(id)openDialog('look',id,undefined,canvas);
 }
 function mode(value){
  free.setAttribute('aria-pressed',String(value));
  $('.movePad').hidden=!value;
  root.classList.toggle('exploring',value);
  if(!viewer)return;
  viewer.free(value);
  if(value){hint.textContent=t('Drag to turn · Hold to walk','اسحب لتستدير · اضغط مطوّلًا للمشي');canvas.focus({preventScroll:true})}
  else hint.textContent=t('Drag to look around','اسحب للنظر حولك');
 }
 function full(value){
  if(value){
   wasY=scrollY;locked=true;
   for(const el of [document.querySelector('header'),...main.children,...root.parentElement.children]){
    if(!el.contains(root)&&el.tagName!=='H1')el.inert=true;
   }
  }else if(locked){
   document.querySelector('header').inert=false;
   for(const el of [...main.children,...root.parentElement.children])el.inert=false;
   locked=false;
  }
  root.classList.toggle('wideWalk',value);document.body.classList.toggle('walkOpen',value);
  wide.setAttribute('aria-pressed',String(value));wide.innerHTML=icon(value?'cross':'fit');
  wide.title=value?t('Leave immersive view','إنهاء العرض الغامر'):t('Immersive view','عرض غامر');wide.setAttribute('aria-label',wide.title);
  if(!value&&wasY!=null)window.scrollTo(0,wasY);
  wide.focus({preventScroll:true});
 }
 point(active,false);
 on(root,'click',e=>{
  const a=e.target.closest('[data-point]');
  if(a&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
   e.preventDefault();e.stopPropagation();point(+a.dataset.point);return;
  }
  const cmd=e.target.closest('button')?.dataset.do;
  if(cmd==='free')free.getAttribute('aria-pressed')==='true'?point(active):mode(true);
  if(cmd==='walkTo-1'){point(1);links[1].focus({preventScroll:true})}
  if(cmd==='wideHouse')full(!locked);
 });
 on(document,'keydown',e=>{
  if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
   if(locked)full(false);else if(viewer&&root.classList.contains('exploring'))point(active);
  }
 });
 on(window,'popstate',()=>{if(locked)full(false)});
 on(root,'pointerdown',e=>{
   const b=e.target.closest('.movePad button');if(!b||!viewer)return;
   e.preventDefault();
   b.setPointerCapture(e.pointerId);viewer.steer(b.dataset.do.slice(4),true);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(root,type,e=>{
   const b=e.target.closest('.movePad button');if(b&&viewer)viewer.steer(b.dataset.do.slice(4),false);
 });
 on(root,'click',e=>{
   const b=e.target.closest('.movePad button');if(b&&viewer&&e.detail===0)viewer.step(b.dataset.do.slice(4));
 });
 function fallback(){
   if(closed)return;
   viewer?.destroy();viewer=null;root.classList.remove('exploring');free.hidden=true;canvas.hidden=true;
   root.classList.remove('walkReady');root.classList.add('walkFlat');
   $('.movePad').hidden=true;
   hint.textContent=t('Photo trail · Select a stop below','جولة بالصور · اختر محطة بالأسفل');
   point(active,false);
 }
 cleanup.push(()=>{closed=true;if(locked)full(false);viewer?.destroy()});
 free.disabled=true;
 if(!window.WebGL2RenderingContext||lowData()||matchMedia('(forced-colors: active)').matches){fallback();return}
 Promise.all([loadFeature('pavilion'),location.protocol==='file:'?loadFeature('plates'):Promise.resolve()]).then(async()=>{
   if(closed)return;
   const v=await window.openPavilion({canvas,photos:catalogue.photos,on,still,point,fallback,stops,inspect,enter:()=>mode(true),index:active});
   if(!v)return fallback();
   if(closed||root.classList.contains('walkFlat')){v.destroy();return}
   viewer=v;root.classList.add('walkReady');free.disabled=false;
   point(active,false);
 }).catch(fallback);
}
