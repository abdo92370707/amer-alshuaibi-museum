// Both layers use the same coordinates on the original 2496 x 4473 canvas.
// See docs/cartography.md for the reference points, attribution and limits.
const coastPoints=[
 ['wete','WETI',['Wete','ويتة'],1305,2152,1319,2136,'148842/wete',['Look just above the blue line. The survey index spells the town WETI. The dot on the modern layer identifies Wete, the reference point for the account of Kishkash.','ابحث فوق الخطّ الأزرق مباشرة. كتب المسّاحون اسم البلدة WETI. وتشير النقطة على الرسم الحديث إلى ويتة، التي نستدلّ بها على موضع كشكاش.']],
 ['fundo','FUNDU',['Fundo Island','جزيرة فوندو'],973,2132,984,2113,'159984/fundo-island',['Read the lettering along the long, narrow island west of Wete. The last vowel differs from the spelling on the modern chart.','تتبّع الحروف مع امتداد الجزيرة الضيّقة غربيّ ويتة. يختلف الحرف الأخير من الاسم عن رسمه في الخريطة المعاصرة.']],
 ['mesali','Misale',['Mesali Island','جزيرة ميسالي'],810,2930,798,2909,'154140/mesali-island',['Follow the west coast south to a small island. Compare the vowels in Misale and Mesali. The name on the manuscript sits out in the water.','انزل جنوبًا مع الساحل الغربي إلى الجزيرة الصغيرة. قارن حروف Misale وMesali. وضع الرسّام الاسم في البحر إلى جوار الجزيرة.']],
 ['chake','CHAKI …HAKI',['Chake Chake','تشاكي تشاكي'],1532,2916,1485,2928,'160677/chake-chake',['A blue rule runs through the second word on the survey. The ellipsis marks the obscured part. Match the inlet to the modern outline.','يقطع الخطّ الأزرق الكلمة الثانية في ورقة المسح. تشير النقاط إلى موضع الحرف المحجوب. طابِق لسان البحر مع الرسم الحديث.']]
].map(([slug,old,now,x,y,mx,my,ref,note])=>({slug,old,now,x,y,mx,my,note,url:'https://www.geonames.org/'+ref+'.html'}));
const omaniPlaces=[
 ['halfa',['Halfa','حلفا'],50.055,28.562,'289140/halfa','chapter-1','',['His home village in Wadi Bani Khalid. The view in the first chapter is a present-day photograph of the valley.','قرية الشيخ في وادي بني خالد. تطلّ من الفصل الأوّل على الوادي في صورة معاصرة.']],
 ['bidiyah',['Bidiyah','بدية'],32.660,35.923,'11054690/bidiyah','library','d150',['The note introducing “Parting from a beloved” places the sender, the poet Amer bin Said al-Hajri, in Bidiyah.','يذكر تقديم «فرق الحبيب» بدية، حيث كان عامر بن سعيد الحجري حين بعث بقصيدته إلى صديقه عامر.']],
 ['wind',['Al-Ashkharah','الأشخرة'],76.202,72.072,'289359/al-ashkharah','library','d122',['The place from which the poet asks the Kaws wind to blow. This is a name in a poem, not a documented port of departure.','منها ينادي الشاعر ريح الكوس. يرد اسمها في الشعر، ولا نعرف من أيّ ميناء سافر الشيخ.']]
];
const usgsSource='https://www.arcgis.com/home/item.html?id=6225f763b397489887ea3c9b99d1d283';
function coastView({ar,pick,t,n,link,action,btn,round,out,hash,title,pageHead,mapCredit}){
 const p=coastPoints.find(x=>x.slug===hash)||coastPoints[0];
 const layer=old=>`<div class="mapLayer ${old?'oldCoast':'recentCoast'}">
    <div class="paperFilm"><img src="${old?'assets/maps/pemba-small.webp':'exhibit/objects/pemba-coast.svg'}" alt="${old?t('Blue survey grid on the British Library manuscript of Pemba','شبكة خطوط زرقاء على فهرس مسح بيمبا من المكتبة البريطانية'):t('Island outlines drawn from Landsat observations','حدود الجزر مرسومة من صور لاندسات')}" draggable="false">
    ${coastPoints.map(c=>`<span aria-hidden="true" data-lens="${c.slug}" class="chartSpot${c===p?' active':''}" style="left:${(old?c.x:c.mx)/24.96}%;top:${(old?c.y:c.my)/44.73}%"><bdi>${old?c.old:pick(c.now)}</bdi></span>`).join('')}</div></div>`;
 return `<section class="layers">
 <div class="seaDesk">
  <div class="mapSlider" dir="ltr">
   ${layer(false)}${layer(true)}
   <div class="mapSeam" aria-hidden="true"><span>‹　›</span></div>
   <div aria-hidden="true" class="epochs"><span>1911–12</span><span>2014</span></div>
   <input aria-label="${t('Reveal the 1911–12 survey','إظهار ورقة المسح ١٩١١–١٩١٢')}" type="range" min="0" max="100" step="1" value="60">
  </div>
  <div class="lensButtons" dir="ltr">
    ${round('zoomOutCoast','minus',t('Zoom out','تصغير'))}
    ${btn('wholeCoast',icon('fit')+t('Whole island','الجزيرة كاملة'),'fitCoast')}
    ${round('zoomInCoast','plus',t('Zoom in','تكبير'))}
  </div>
 </div>
 <div class="coastText">
  ${pageHead(t('Pemba　/　Names on the coast','بيمبا　/　أسماء على الساحل'),title('coast'))}
  <p>${t('Slide across the survey of 1911–12 to compare it with a coastline drawn from satellite images taken in 2014. Choose a name to see its lettering.','حرّك الفاصل بين فهرس مسح ١٩١١–١٩١٢ ورسم الساحل من صور الأقمار الصناعية لعام ٢٠١٤. اختر اسمًا لتقرأ حروفه على الورقة.')}</p>
  <nav class="coastIndex" aria-label="${t('Four place names','أربعة مواضع')}">${coastPoints.map(c=>link('coast',pick(c.now),'coastPick'+(c===p?' on':''),c.slug)).join('')}</nav>
  <article aria-live="polite"><p class="placeNames"><bdi dir="ltr">${p.old}</bdi> ${icon('star')} <bdi>${pick(p.now)}</bdi></p>
   <p class="coastNote">${pick(p.note)}</p><div class="coastSource">${out(p.url,'GeoNames · '+pick(p.now))}</div>
  </article>
  <div class="lensJumps">${btn('oldOnly',t('Survey only','ورقة المسح'),'action')}${btn('splitCoast',t('Compare','قارن'),'action')}${btn('newOnly',t('Modern only','الرسم الحديث'),'action')}</div>
  <p class="limit">${t('The alignment is approximate. Differences in linework can reflect scale and drawing methods. These layers cannot establish a change in the shoreline.','المحاذاة تقريبية. قد تختلف الخطوط باختلاف المقياس وطريقة الرسم. لا نَستدلّ من هذه المقارنة على تغيّر الساحل.')}</p>
  ${btn('shareCoast',icon('share')+t('Share this place','شارك الموضع'),'action')}
 </div></section>
 <noscript><style>.mapSlider input,.lensButtons,.lensJumps,.coastIndex{display:none}.mapSlider{--cut:54%}</style>${coastPoints.map(c=>`<article id="${c.slug}"><h2>${pick(c.now)} · <bdi>${c.old}</bdi></h2><p>${pick(c.note)}</p>${out(c.url,'GeoNames')}</article>`).join('')}</noscript>
 <section class="weteReading" id="north"><div><small>${t('A place in the written record','المكان في الرواية المكتوبة')}</small>
  <h2>${t('North of Wete','شمال ويتة')}</h2>
  <p>${t('In his history of Zanzibar, Said bin Ali al-Mughayri places Kishkash on the coast north of Wete. He names Amer among its judges under Hamad bin Thuwaini. We can point to Wete, but the text alone cannot locate the court on the map.','يصف سعيد بن علي المغيري في «جهينة الأخبار في تاريخ زنجبار» موقع كشكاش على الساحل شمال ويتة، ويذكر تولّي عامر القضاء فيها في عهد السيّد حمد بن ثويني. نستطيع أن نشير إلى ويتة، أمّا موضع المحكمة على الخريطة فلا يعيّنه النصّ بدقّة.')}</p>
  <div class="refs">${out(historyBook(342),t('Juhaynat al-Akhbar · p. 342','جهينة الأخبار · ص ٣٤٢'))}${out(historyBook(348),t('Names of the judges · p. 348','أسماء القضاة · ص ٣٤٨'))}</div>
  ${action('hearing')}${action('chapter-2')}</div>
  <div class="coastCredits"><small>${t('How the maps meet','كيف طابقنا الخريطتين؟')}</small>
  <p>${t('We matched thirteen coastal features to fit selected USGS island outlines to this manuscript. The historical sheet has been left unchanged.','طابَقنا ثلاثة عشر مَعلمًا على الساحل لمواءمة رسم الجزر الحديث مع ورقة المسح المحفوظة على حالها.')}</p>
  ${mapCredit()}<div class="refs">${out(usgsSource,'USGS · Global Islands')}${out('https://doi.org/10.1080/1755876X.2018.1529714','Sayre et al., 2018')}${out(catalogue.urls.by4,'GeoNames · CC BY 4.0')}</div>
  ${action('pemba',t('See the complete survey sheet','ورقة المسح كاملة'))}${action('atlas')}
  </div>
 </section>`;
}
function eastAtlas({ar,t,pick,n,link,action,out,hash}){
 const active=omaniPlaces.findIndex(row=>'place-'+row[0]===hash);
 return `<section class="eastMap" id="places-in-verse">
   <div><div class="over">${t('Eastern Oman','شرق عُمان')}</div>
   <h2>${t('Places in the poems','أمكنة في القصائد')}</h2>
   <p>${t('A village, a friend’s home and a call to the wind. Follow a name into the collection.','قريةُ الشاعر، وبلدةُ الصديق، ونداءٌ للريح. تتبّع الأسماء في نصوص الديوان.')}</p>
   ${omaniPlaces.map(([slug,label,,,geo,key,code,desc],i)=>`<details id="place-${slug}" ${active===i||i===0&&active<0?'open':''}><summary><span>${n(i+1)}</span> ${pick(label)}</summary>
    <p>${pick(desc)}</p>${action(key,i===0?t('Begin the journey','ابدأ الرحلة'):t('In the Diwan · p. ','في الديوان · ص ')+n(+code.slice(1)),code)}
    ${out('https://www.geonames.org/'+geo+'.html','GeoNames')}</details>`).join('')}
   <div class="refs">${out(catalogue.urls.natural,'Natural Earth')}${out(catalogue.urls.by4,'GeoNames · CC BY 4.0')}</div></div>
   <figure dir="ltr"><img loading="lazy" src="exhibit/objects/sharqiyah.svg" alt="${t('Bidiyah west of Halfa, Al-Ashkharah on the coast to the south-east','بدية غربيّ حلفا والأشخرة إلى الجنوب الشرقيّ على الساحل')}">
   ${omaniPlaces.map(([slug,label,x,y],i)=>`<a href="#place-${slug}" class="eastPin${i===Math.max(active,0)?' on':''}" style="left:${x}%;top:${y}%"><span>${n(i+1)}</span><bdi>${pick(label)}</bdi></a>`).join('')}</figure>
 </section>`;
}
function mountCoast({page,main,on,section,href,transmit}){
 const {n,t,ar}=page,pick=x=>x[+ar];
 const map=main.querySelector('.mapSlider'),thumb=map.querySelector('input'),big=main.querySelector('.oldCoast img');
 const tabs=[...main.querySelectorAll('.coastPick')],points=[...map.querySelectorAll('.chartSpot')];
 let p=coastPoints.find(v=>v.slug===section)||coastPoints[0],loadStarted=false;
 let zoom=Number(history.state?.coastZoom??(section?2:0));
 const levels=[2290,1160,390,264,165];
 function update(){
  const width=levels[zoom],x=zoom?p.x+.09*width:1248,y=zoom?p.y:2630;
  map.style.setProperty('--size',2496/width*100+'%');
  map.style.setProperty('--dx',-x/24.96+'%');map.style.setProperty('--dy',-y/44.73+'%');
  map.classList.toggle('enlarged',!!zoom);
  main.querySelector('[data-do=zoomInCoast]').disabled=zoom===levels.length-1;
  main.querySelector('[data-do=zoomOutCoast]').disabled=zoom===0;
  for(const spot of points)spot.classList.toggle('active',spot.dataset.lens===p.slug);
  for(const tab of tabs){
   const active=tab.hash==='#'+p.slug;tab.classList.toggle('on',active);
   if(active)tab.setAttribute('aria-current','location');else tab.removeAttribute('aria-current');
  }
  const names=main.querySelectorAll('.placeNames bdi'),src=main.querySelector('.coastSource a');
  names[0].textContent=p.old;names[1].textContent=pick(p.now);
  main.querySelector('.coastNote').textContent=pick(p.note);
  src.href=p.url;src.firstChild.nodeValue='GeoNames · '+pick(p.now)+' ';
  if((zoom||!lowData()&&!/2g/.test(navigator.connection?.effectiveType||''))&&!loadStarted){
   loadStarted=true;
   const img=new Image();
   img.onload=()=>{if(map.isConnected)big.src=img.src};
   img.onerror=()=>{loadStarted=false};img.fetchPriority=zoom?'high':'low';img.src='assets/maps/pemba.webp';
  }
  history.replaceState({...history.state,coastZoom:zoom},'');
 }
 function split(v){
  thumb.value=String(v);map.style.setProperty('--cut',thumb.value+'%');
  map.classList.toggle('surveyOnly',+thumb.value>78);map.classList.toggle('dataOnly',+thumb.value<22);
  thumb.setAttribute('aria-valuetext',n(thumb.value)+t('% survey, ','٪ مسح قديم، ')+n(100-thumb.value)+t('% modern','٪ رسم معاصر'));
  history.replaceState({...history.state,split:Number(thumb.value)},'');
 }
 on(thumb,'input',()=>split(+thumb.value));
 on(main,'click',e=>{
  const tab=e.target.closest('.coastPick');
  if(tab&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault();p=coastPoints.find(v=>'#'+v.slug===tab.hash);
   history.replaceState({...history.state},'',href('coast',ar,p.slug));
   document.querySelector('header .lang').href=fileName('coast',!ar)+'#'+p.slug;
   zoom=2;split(69);update();
   if(map.getBoundingClientRect().top<-4)map.scrollIntoView({block:'start'});
   return;
  }
  const cmd=e.target.closest('button')?.dataset.do;
  if(cmd==='zoomInCoast'||cmd==='zoomOutCoast'||cmd==='wholeCoast'){
   zoom=cmd==='wholeCoast'?0:Math.max(0,Math.min(levels.length-1,zoom+(cmd==='zoomInCoast'?1:-1)));
   update();
  }
  if(cmd==='oldOnly')split(100);
  if(cmd==='newOnly')split(0);
  if(cmd==='splitCoast')split(62);
  if(cmd==='shareCoast')transmit('coast',p.slug,p.old+' · '+pick(p.now)+'\n'+p.url);
 });
 update();split(history.state?.split??(section?69:60));
}
function mountEast({main,on}){
 const chart=main.querySelector('.eastMap'),pins=[...chart.querySelectorAll('.eastPin')],panels=[...chart.querySelectorAll('details')];
 function update(i){
  for(const [j,pin] of pins.entries()){pin.classList.toggle('on',j===i);pin.setAttribute('aria-expanded',String(j===i))}
 }
 panels.forEach((panel,i)=>on(panel,'toggle',()=>{
   if(panel.open){panels.forEach(s=>{if(s!==panel)s.open=false});update(i)}
   else if(!panels.some(s=>s.open))update(-1);
 }));
 on(chart,'click',e=>{
  const pin=e.target.closest('.eastPin');if(!pin||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();const panel=main.querySelector(pin.hash);panel.open=true;
  panel.querySelector('summary').focus({preventScroll:true});
  if(innerWidth<=840)panel.scrollIntoView({block:'center'});
 });
 update(panels.findIndex(s=>s.open));
}
