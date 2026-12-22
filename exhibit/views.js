// The static builder and the live visitor both use these views.
const labels={
 coast:['Between two maps','بين خريطتين'],
 family:['Family memory','ذاكرة الأسرة'],hearing:['The buyer’s question','سؤال المشتري'],homecoming:['Back to the valley','العودة إلى الوادي'],
 library:['Library','المكتبة'],house:['House of Memory','دار الذاكرة'],
 home:['Exhibition','المعرض'],archive:['Collections','المجموعات'],atlas:['Atlas','الأطلس'],credits:['About','عن المتحف'],search:['Search','بحث'],paths:['Visitor trails','مسارات الزيارة'],tour:['Audio tour','الجولة المسموعة'],biography:['A life in dates','محطات السيرة'],genealogy:['Family lineage','النسب'],gallery:['Photographs','الصور'],pemba:['The Pemba survey','خريطة بيمبا'],weti:['Wete in print','ويتة في كتاب'],jurisprudence:['Legal writings','القضاء والفقه'],questions:['Seventeen questions','سبع عشرة مسألة'],poetry:['The Diwan','الديوان'],references:['Reading room','المراجع'],documents:['Documents','الوثائق'],recordings:['Recordings','التسجيلات'],voyage:['Film','العرض السينمائي']
};
journey.forEach((c,i)=>labels['chapter-'+(i+1)]=c.label);
const pages=Object.keys(labels);
const fileName=(key,ar)=> (key==='home'?(ar?'index':'en'):(ar?'':'en-')+key)+'.html';
// Public pages have extensionless routes. Keep literal file names for portable copies.
const publicPath=(key,ar)=> key==='home'&&ar?'':fileName(key,ar).slice(0,-5);
const titles=(key,ar)=> (key==='home'?'':labels[key][+ar]+' · ')+(ar?'متحف الشيخ عامر بن سليمان بن خلفان الشعيبي الرقمي':'Sheikh Amer bin Sulaiman bin Khalfan Al Shuaibi · Digital Museum');
const timer=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function museum(ar,key,hash=''){
 const pick=p=>p[+ar], t=(en,arabic)=>ar?arabic:en, n=x=>ar?String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(x);
 const count=i=>n(String(i+1).padStart(2,'0')), title=k=>pick(labels[k]);
 const {photos,poems,questions,urls,scriptAr,verses,lineage}=catalogue;
 const link=(k,txt,cls='',id='')=>`<a class="${cls}" href="${fileName(k,ar)}${id?'#'+id:''}">${txt||title(k)}</a>`;
 const out=(url,txt)=>`<a class="ref" target="_blank" rel="noopener noreferrer" href="${html(url)}">${txt} ${icon('ext')}</a>`;
 const ref=k=>out(urls[k],pick(sources[k])), refs=(...keys)=>`<div class="refs">${keys.map(ref).join('')}</div>`;
 const action=(k,txt,id='')=>link(k,(txt||title(k))+icon('arrow'),'action',id);
 const pageHead=(small,heading,desc='')=>`<div class="lead"><div class="over">${small}</div><h1>${heading}</h1>${desc?`<p>${desc}</p>`:''}</div>`;
 const btn=(cmd,txt,cls='',aria='')=>`<button type="button" data-do="${cmd}" class="${cls}" ${aria?'aria-label="'+html(aria)+'" title="'+html(aria)+'"':''}>${txt}</button>`;
 const round=(cmd,name,caption)=>btn(cmd,icon(name),'round',caption);
 const logo=()=>link('home',museumMark+`<span>${t('Al Shuaibi','الشعيبي')} <small>${t('Digital Museum','المتحف الرقمي')}</small></span><span class="sr"> · ${t('Museum entrance','مدخل المتحف')}</span>`,'brand');
 const top=['home','archive','documents','gallery','atlas','credits'];
 const chapter=Number(key.split('-')[1])-1;
 const nav=()=>top.map(k=>link(k,k==='gallery'?t('Gallery','الصور'):title(k),k===(top.includes(key)?key:key==='coast'?'atlas':['pemba','weti'].includes(key)?'documents':Number.isInteger(chapter)||['paths','tour','biography','voyage'].includes(key)?'home':'archive')?'current':'')).join('');
 function header(){
   return `<a class="skip" href="#main">${t('Skip to content','انتقل إلى المحتوى')}</a>${btn('display',t('Reading settings','إعدادات القراءة'),'skip')}${logo()}<nav aria-label="${t('Museum','المتحف')}">${nav()}</nav>
    <div class="utilities">${link('search',icon('search')+'<span class="sr">'+title('search')+'</span>','searchLink')}
    ${btn('mixer',icon('audio')+'<span data-sound>'+t('Sound off','الصوت مغلق')+'</span>','sound',t('Sound and reading settings','إعدادات الصوت والقراءة'))}
    <a href="${fileName(key,!ar)}${hash?'#'+html(hash):''}" class="lang" lang="${t('ar','en')}">${icon('globe')}${t('العربية','English')}</a>
    ${btn('menu',icon('menu'),'menu',t('Menu','القائمة'))}</div>`;
 }
 const rail=()=>`<nav class="rail" aria-label="${t('Exhibition chapters','فصول المعرض')}">${journey.map((c,i)=>link('chapter-'+(i+1),illustration(i)+`<span><small>${t('Chapter','الفصل')} ${count(i)}</small>${pick(c.label)}</span>`,i===chapter?'here':'')).join('')}</nav>`;
 const footer=()=>`<footer>${logo()}<nav>${['paths','house','library','family','hearing','archive','documents','recordings','voyage','tour','atlas','search','credits'].map(k=>link(k)).join('')}${btn('display',t('Reading settings','إعدادات القراءة'))}</nav><div class="refs">${['x','wiki','youtube','blog'].map((k,i)=>out(urls[k],['X',t('Wikipedia','ويكيبيديا'),'YouTube',t('Archived blog','المدوّنة')][i])).join('')}</div></footer>`;
 function home(){
   return `<div class="landing">
    <div class="painting"><picture><source media="(max-width:760px)" srcset="exhibit/crossing-sm.webp"><img src="exhibit/crossing.webp" alt="${t('Contemporary illustration of a dhow under sail at sunset','رسم معاصر لسفينة شراعية عند الغروب')}" fetchpriority="high"></picture><canvas aria-hidden="true"></canvas></div>
    <div class="invitation">
     <div class="kicker">${t('Oman','عُمان')}<i>${icon('star')}</i>${t('Zanzibar','زنجبار')}</div>
     <h1>${t('Sheikh Amer','الشيخ عامر')} <em>${t('Al Shuaibi','الشعيبي')}</em></h1>
     <p>${t('The life and legacy of an Omani scholar, judge and poet across the Indian Ocean.','سيرة عالمٍ وقاضٍ وشاعرٍ عُمانيّ، وأثره الممتدّ من وادي بني خالد إلى سواحل زنجبار.')}</p>
     <div class="actions">${link('chapter-1',t('Begin the journey','ابدأ الرحلة')+icon('arrow'),'primary')}${link('tour',`<span class="round">${icon('play')}</span>${title('tour')}`,'listen')}</div>
     <div class="otherWays">${link('voyage',icon('film')+t('Short film','الفيلم القصير'),'filmEntry')}${link('house',icon('arch')+t('Walk the gallery','جولة في القاعة'),'houseEntry')}<span id="again" hidden></span></div>
    </div>
    <div class="artnote">${btn('art',icon('info'),'infoArt',t('About the artwork','عن اللوحة'))}</div>
    ${rail()}
   </div>`+afterEntrance({t,title,link,action})+footer();
 }
 const pic=(p,sm=false,lazy=false)=>`<img src="${sm?p.image.replace('.webp','-sm.webp'):p.image}" alt="${pick(p.desc)}" ${lazy?'loading="lazy"':''} decoding="async">`;
 const credit=p=>`<div class="refs">${out(p.source,'<bdi>'+p.author+'</bdi>')}${out(p.terms,'<bdi>'+p.license+'</bdi>')}</div>`;
 const inspect=(i,content)=>`<a class="inspect" aria-label="${html(t('Enlarge','تكبير')+' · '+(i==='map'?title('pemba'):i==='plate'?title('weti'):pick(photos[i].title)))}" data-look="${i}" href="${i==='map'?'assets/maps/pemba.webp':i==='plate'?'assets/images/weti1909.webp':photos[i].image}">${content}<span class="round">${icon('fit')}</span></a>`;
 function scene(){
    const c=journey[chapter], p=photos[c.photo],end=chapter===4;
    const caption=(end?t('Wadi Bani Khalid, Oman · ','وادي بني خالد، عُمان · '):'')+pick(p.title);
    return `<article class="scene scene${chapter+1}"><figure>${inspect(c.photo,pic(p))}${chapter===1?`<label class="horizon">${t('Pan across the harbour','حرّك المشهد عبر الميناء')}<input dir="ltr" id="horizon" type="range" min="0" max="100" value="32"></label>`:''}<figcaption>${caption} · ${pick(p.date)} ${credit(p)}</figcaption></figure>
     <div class="story"><div class="over">${t('Chapter','الفصل')} ${count(chapter)}　/　${pick(c.date)}</div>
     <h1>${pick(c.title)}</h1>${chapter===3?'<blockquote lang="ar" dir="rtl">'+verses[1].split('<br>')[0]+'</blockquote>':''}
     <p>${pick(c.text)}</p><p>${pick(c.more)}</p>
     ${collection.chapterPiece(chapter)}
     <div class="onward">${action(c.link,pick(c.cta),chapter===2?'law-2':'')}${chapter===1?action('voyage',t('At sea','مشهد المحيط'),'frame-2'):chapter===3?action('recordings',t('Listen to other poems','اسمع أناشيد أخرى')):chapter===4?action('family'):chapter===2?action('hearing'):action('biography',t('Pupil and teacher','تلميذًا ومعلّمًا'),'lesson-pupil')}</div>
     <details><summary>${t('Sources & context','المصادر والسياق')}</summary><p>${pick(c.note)}</p>${refs(...c.sources)}${chapter===0?`<p>${t('Salah al-Hasani writes that his grandfather taught grammar and religious studies at al-Lambi Mosque in Halfa. He names Amer among his pupils.','يذكر صلاح الحسني أن جدّه عبد الله بن سعيد درّس النحو والعلوم الشرعية في مسجد اللمبي بحلفا، ويذكر عامرًا في تلاميذه.')}</p><div class="refs">${out(teacherAccount,t('The teacher’s grandson','مقالة حفيد المعلّم'))}${out(teacherEntry,t('The teacher’s entry · p. 58','ترجمة معلّمه · ص ٥٨'))}</div>`:''}</details>
     <div class="actions">${link(end?'homecoming':'chapter-'+(chapter+2),(end?title('homecoming'):t('Next','التالي')+' · '+pick(journey[chapter+1].label))+icon('arrow'),'primary')}${link(chapter?'chapter-'+chapter:'home',icon('back')+t('Back','السابق'),'backLink')}</div></div>
    </article>${rail()}`;
 }
 const sections=[
 ['house','hall',t('Walk in 3D','جولة ثلاثية الأبعاد')],
 ['library','book',t('Reading and comparison','القراءة والمقارنة')],
 ['family',5,t('Stories and recordings','حكايات وتسجيلات')],
 ['coast','shore',t('Pemba · 1911–12 and 2014','بيمبا · ١٩١١–١٩١٢ و٢٠١٤')],
 ['hearing','scales',t('Question III','المسألة الثالثة')],['homecoming',4,t('The final room','القاعة الأخيرة')],
 ['gallery',0,'12 '+t('photographs','صورة')],['pemba','map','1911 – 1912'],['weti','plate','1909'],
 ['poetry',9,t('Verse & performance','الشعر والإنشاد')],['jurisprudence',11,t('17 questions','١٧ مسألة')],['genealogy',2,t('Family record','رواية الأسرة')],
 ['biography',3,t('Chronology','التسلسل الزمني')],['tour',8,t('English & Arabic','بالعربية والإنجليزية')],['references',7,t('Publications & sources','الكتب والمصادر')]
 ];
 function archiveArt(image){
   if(typeof image==='number')return pic(photos[image],true,true);
   if(image==='scales')return scalesArt();
   if(image==='book')return `<div class="bookCloth"><div><i></i>${illustration(4)}<span lang="ar" dir="rtl">الديوان</span><i></i></div></div>`;
   const src={map:'assets/maps/pemba-small.webp',plate:'assets/images/weti1909-sm.webp',hall:'exhibit/objects/hall-small.jpg',shore:'exhibit/objects/pemba-coast.svg'}[image];
   return `<img loading="lazy" alt="" src="${src}">`;
 }
 function cards(rows){
    return `<div class="cards">${rows.map(([k,image,material])=>link(k,`<div class="cover art-${image}">${archiveArt(image)}</div><small>${n(material)}</small><h2>${title(k)} ${icon('arrow')}</h2>`,'tile')).join('')}</div>`;
 }
 function archive(){return pageHead(t('Family museum','المتحف الأسري'),title(key),t('Look closely at a place, follow a line of verse, or turn to the printed sources.','تأمّل ملامح المكان، أو تتبّع بيتًا من الشعر، أو عُد إلى المصادر المطبوعة.'))+action('search',t('Search all collections','ابحث في جميع المجموعات'))+`<nav class="gateways" aria-label="${t('Selected experiences','مختارات المتحف')}">${link('documents',illustration(4)+'<span>'+t('Document gallery','قاعة الوثائق')+'</span>'+icon('arrow'))}${link('recordings',icon('guide')+'<span>'+t('Poetry in performance','صوت القصيدة')+'</span>'+icon('arrow'))}${link('voyage',icon('film')+'<span>'+t('Watch the journey','شاهد الرحلة')+'</span>'+icon('arrow'))}</nav>`+cards(sections)+action('references',t('Cite a museum object','استشهد بمادة من المتحف'),'citations')}
 function gallery(){
    return galleryHTML({ar,pick,btn,round,t,n,link})+link('house',icon('arch')+t('Step inside the House of Memory','ادخل دار الذاكرة'),'action spaceLink')+'<div class="photolist" id="photographs">'+pageHead(t('Oman & Pemba','عُمان وبيمبا'),title(key),t('Twelve modern views. These photographs do not identify the Sheikh’s house or his court. Select a frame to see it in full.','اثنا عشر مشهدًا معاصرًا لا تعيّن بيت الشيخ أو مجلس قضائه. اختر صورة لتراها كاملة.'))+
    `<div class="filters">${[t('All','الكل'),t('Wadi Bani Khalid','وادي بني خالد'),t('Pemba','بيمبا')].map((s,i)=>btn('area-'+i,s,'pill')).join('')}</div>
    <div class="photos">${photos.map((p,i)=>`<figure class="tile" id="scene-${p.id}" data-area="${i<8?1:2}">${inspect(i,pic(p,true,true))}<figcaption><small>${count(i)}　/　${pick(p.date)}</small><h2>${pick(p.title)}</h2>${credit(p)}${btn('citeObject-photo'+i,icon('copy')+t('Copy citation','نسخ الإحالة'),'citeBtn')}</figcaption></figure>`).join('')}</div>`+action('credits',t('Image rights','حقوق الصور'),'rights-photos')+'</div>';
 }
 const marks=[
  ['wete',.522,.481,9,'WETI',t('Beside a blue line on the west coast, the sheet spells the town’s name WETI. Today it is written Wete. The name places the district in the biography, but leaves the court’s location open.','عند الخط الأزرق على الساحل الغربي تظهر حروف WETI. وتُكتب البلدة اليوم Wete. يربطنا الاسم بأعمال ويتة الواردة في السيرة ويبقى موضع مجلس القضاء غير محدّد.')],
  ['grid',.56,.57,3.6,t('The blue grid','الخطوط الزرقاء'),t('The heavy blue lines mark the coverage of survey sheets. Trace the thinner, irregular line of the coast. The detailed sheets are catalogued under WOOS/10/3.','تبيّن الخطوط الزرقاء العريضة حدود أوراق المسح التفصيلية المحفوظة تحت WOOS/10/3. تأمّل الخط الأدقّ المتعرّج الذي يرسم الساحل.')],
  ['mark',.805,.874,10,'WOMAT 97',t('This dark mark is visible on the lower part of the paper. Use WOOS/10/1 to request this sheet from the British Library.','تظهر هذه العلامة الداكنة في أسفل الورقة. أمّا رقم الحفظ لطلبها من المكتبة البريطانية فهو WOOS/10/1.')]
 ];
 const mapCredit=()=>`<p lang="en" dir="ltr">John Evelyn Edmond Craster &amp; William Frederick Robert Kyngdon, <cite>Diagram of Pemba Island</cite>, 1911–1912. British Library, WOOS/10/1. Contains public sector information licensed under the ${out(urls.ogl,'Open Government Licence v1.0')}.</p>`+refs('map');
 const plateCredit=()=>`<p lang="en" dir="ltr">A. E. M. Anderson-Morshead, <cite>The history of the Universities’ Mission to Central Africa, 1859–1909</cite>. London, 1909. ${out(urls.cc0,'CC0 1.0')}</p>`+refs('smithsonian','plate');
 const mapNote=t('Surveyed after the Sheikh’s death, this index to the maps of Pemba helps locate Wete. It cannot establish the site of his court or his route across the ocean.','رُسم هذا الفهرس لأوراق مسح بيمبا بعد وفاة الشيخ. يساعدنا في تعيين ويتة، ولا يثبت موضع مجلسه أو طريق رحلته.');
 const plateNote=t('The captions use the spelling WETI. The upper one bears the year 1897. The lower one mentions a church dedication in November 1907. The inset portrait is of the Rev. Canon Sir John Key. The page does not mention the Sheikh.','تحت الصورتين تظهر تهجئة WETI. تحمل الأولى سنة ١٨٩٧، ويذكر تعليق الثانية تدشين الكنيسة في نوفمبر ١٩٠٧. الصورة الشخصية للقس جون كي. لا تذكر الصفحة الشيخ ولا تصوّر مجلسه.');
 function documentRoom(){
   const map=key==='pemba', id=map?'map':'plate';
   return `<section class="desk"><figure class="paper">${inspect(id,`<img src="${map?'assets/maps/pemba-small.webp':'assets/images/weti1909-sm.webp'}" alt="${title(key)}">`)}</figure>
    <article>${pageHead(map?t('British Library  ·  1911–1912','المكتبة البريطانية  ·  ١٩١١–١٩١٢'):t('Smithsonian Libraries  ·  1909','مكتبات سميثسونيان  ·  ١٩٠٩'),title(key),map?mapNote:plateNote)}
     ${btn('look-'+id,icon('fit')+t('Examine in detail','افحص الوثيقة'),'primary')}
     ${map?`<div class="spots">${marks.map(([anchor,,,,name,body],i)=>`<details id="${anchor}"><summary>${count(i)}　<bdi>${name}</bdi></summary><p>${body}</p>${btn('focus-'+i,icon('plus')+t('See on sheet','كبّر الموضع'),'action')}</details>`).join('')}</div>`:`<div class="spots">${btn('find-plate',icon('plus')+t('Find WETI','اعثر على ويتة'),'action')}</div><p>${t('1909 is the year of publication. The dates of the photographs have not been established.','١٩٠٩ سنة نشر الكتاب. لا نعرف تاريخ التقاط الصورتين على وجه اليقين.')}</p>`}
     <div class="note">${map?mapCredit():plateCredit()}${btn('citation',icon('copy')+t('Copy reference','انسخ الإحالة'),'action')}</div>
     ${action(map?'atlas':'pemba')} ${action('documents',t('In the document gallery','في قاعة الوثائق'),'sheet-'+id)}</article></section>${map?comparison():''}`;
 }
 function comparison(){
    return `<section class="comparison" id="compare-maps"><div class="over">${t('Two views of Pemba','صورتان لبيمبا')}</div><h2>${t('One town, two spellings','بلدة واحدة بتهجئتين')}</h2>
    <p>${t('Find WETI in the survey and Wete on the modern island chart. Each map has its own scale. The difference between their outlines cannot tell us how the coast has changed.','تتبّع اسم البلدة من WETI في ورقة المسح إلى Wete في الأطلس الحديث. يختلف مقياس الخريطتين، فلا يمكن قياس تغيّر الساحل من اختلاف الرسم.')}</p>
    ${action('coast',t('Overlay both maps','طابق الخريطتين'))}
    ${btn('compare',icon('plus')+t('Locate Wete','حدّد ويتة'),'action')}
    <div class="twins" dir="ltr"><figure><div style="--cx:52.2%;--cy:48.1%"><img src="assets/maps/pemba-small.webp" loading="lazy" alt="${title('pemba')}"></div><figcaption>WETI　/　1911–1912</figcaption></figure>
    <figure><div style="--cx:57.946%;--cy:27.942%"><img src="assets/maps/sea-islands.svg" alt="${title('atlas')}" loading="lazy"></div><figcaption>Wete　/　${t('Modern atlas','الأطلس المعاصر')}</figcaption></figure></div>
    ${btn('find-plate',icon('fit')+t('Find WETI on the book plate','اعثر على ويتة في صفحة الكتاب'),'action')}
    ${action('atlas',t('See the atlas & sources','الأطلس ومصادره'),'place-wete')}</section>`;
 }
 const locations=[
  ['wadi',t('Wadi Bani Khalid','وادي بني خالد'),t('In eastern Oman, Halfa is one of the villages of Wadi Bani Khalid in North Al Sharqiyah. The marker identifies the wadi at regional scale.','تقع حلفا في ولاية وادي بني خالد بمحافظة شمال الشرقية في عُمان. تشير العلامة إلى الوادي بمقياس الخريطة الإقليمية.'),'valley','chapter-1'],
  ['zanzibar',t('Zanzibar','زنجبار'),t('The archipelago lies off Tanzania. Pemba is to the north of Unguja. Zanzibar also names the sultanate in the account of the Sheikh’s judicial work.','يقع أرخبيل زنجبار قبالة ساحل تنزانيا، وفيه بيمبا شمال أونغوجا. وزنجبار أيضًا اسم السلطنة التي تولّى الشيخ القضاء في عهدها.'),'islands','chapter-2'],
  ['wete',t('Wete','ويتة'),t('On Pemba’s western side, Wete appears as WETI on the later British survey. The survey and the modern atlas have different scales.','على الجانب الغربي لبيمبا تقع ويتة. يرد اسمها برسم WETI على ورقة المسح البريطاني اللاحقة. يختلف مقياس الورقة عن مقياس الأطلس المعاصر.'),'map','pemba'],
  ['kishkash',t('Kishkash','كشكاش'),t('Citing Juhaynat al-Akhbar, Tahir al-Umairi places Kishkash in Wete district. The precise site remains uncertain, so the marker stays on Wete.','ينقل طاهر العميري عن «جهينة الأخبار» أن كشكاش من أعمال ويتة. يبقى موقع كشكاش غير محسوم، ولذلك تشير العلامة إلى ويتة.'),'nizwa','chapter-3']
 ];
 function atlas(){
   const index=Math.max(0,locations.findIndex(l=>'place-'+l[0]===hash)), island=index>0;
   const [id,name,body,src,destination]=locations[index];
   const pin=(i,x,y)=>link('atlas','<i></i>'+locations[i][1],'pin','place-'+locations[i][0]).replace('class="pin"','class="pin" style="left:'+x+'%;top:'+y+'%"');
   return `<section class="desk geo"><div class="chart ${island?'island':''}" dir="ltr">
   <img src="assets/maps/sea-${island?'islands':'plate'}.svg" alt="${island?t('Pemba north of Unguja','بيمبا شمال أونغوجا'):t('Oman and eastern Africa','عُمان وشرق أفريقيا')}">
   ${island?pin(2,57.946,27.942)+`<span style="top:39%;left:68%">${t('Pemba','بيمبا')}</span><span style="top:77%;left:49%">${t('Unguja','أونغوجا')}</span><span style="top:44%;left:15%">${t('Tanzania','تنزانيا')}</span>`:
   pin(0,63.78,18.07)+pin(1,21.13,90.47)+`<span style="left:41%;top:16%">${t('Oman','عُمان')}</span><span style="left:17%;top:62%">${t('East Africa','شرق أفريقيا')}</span><em>${t('Indian Ocean','المحيط الهندي')}</em>`}</div>
   <article>${pageHead(t('Contemporary atlas','أطلس معاصر'),t('Oman & Zanzibar','عُمان وزنجبار'))}
    <noscript>${locations.map(([k,h,info,source])=>`<section id="place-${k}"><h2>${h}</h2><p>${info}</p>${ref(source)}</section>`).join('')}</noscript><nav class="filters">${locations.map(([k,label],i)=>link('atlas',label,'pill '+(index===i?'on':''),'place-'+k)).join('')}</nav>
    <h2>${name}</h2><p>${body}</p>${action(destination)}${action('coast')}${!island?action('atlas',t('The poetry of eastern Oman','الشعر في شرق عُمان'),'places-in-verse'):''}${island?action('documents',t('Find WETI in the documents','ويتة في الوثائق'),'sheet-map'):''}${refs(src)}
    <div class="note">${t('The sources leave the ports and route unknown. Coastlines from','لا تعيّن المصادر خطّ السفر أو الموانئ. السواحل من')} ${out(urls.natural,'Natural Earth')} · ${out(urls.wadi,'GeoNames · '+locations[0][1])} · ${out(urls.wete,'GeoNames · '+locations[2][1])} · ${out(urls.by4,'CC BY 4.0')}</div>
    ${island?action('atlas',t('Regional map','خريطة الإقليم'),'place-wadi'):action('atlas',t('Zoom into the islands','كبّر خريطة الجزر'),'place-zanzibar')}</article></section>`+eastAtlas({ar,t,pick,n,link,action,out,hash});
 }
 const reading=[
  ['diwan',t('The Diwan · Muscat, 2009','الديوان · مسقط، ٢٠٠٩م'),t('The Ministry of Heritage and Culture published 172 pages of verse edited and corrected by Muhammad bin Hamad al-Masruri. Compare the two library descriptions.','أصدرت وزارة التراث والثقافة ديوان الشيخ في ١٧٢ صفحة بتحقيق وتصحيح محمد بن حمد المسروري. قارن بين وصفي المكتبتين.'),['college','sqcc','diwan'],'poetry'],
  ['answers',t('The replies · 2011','المسائل · ٢٠١١م'),t('Ziyadat Abi Said al-Kudami, vol. IV, appendix V, pp. 432–447. Oman’s Ministry of Endowments and Religious Affairs published this edition in 2011.','زيادات أبي سعيد الكدمي، الجزء الرابع، الملحق الخامس، ص ٤٣٢–٤٤٧. صدرت الطبعة عن وزارة الأوقاف والشؤون الدينية بسلطنة عُمان عام ٢٠١١م.'),['appendix'],'questions'],
  ['manuscript-note',t('The death notice · cited in 2025','تقييد الوفاة · نشرته أثير عام ٢٠٢٥م'),t('The article reproduces a handwritten notice. It supplies neither a shelfmark nor a copying date. The museum links to that reproduction.','نشر محمد بن حمد العريمي صورة التقييد في مقاله. لا تبيّن الإحالة تاريخ نسخ المخطوطة أو رقم حفظها. نُحيل هنا إلى الصورة المنشورة.'),['atheer'],'chapter-5'],
  ['nizwa',t('Early Omani vernacular poetry · 2026','في التجارب والنصوص المؤسسة لتاريخ الشعر الشعبي العماني · ٢٠٢٦م'),t('In the section on the nineteenth century, Tahir bin Khamis al-Umairi discusses Kishkash and quotes from the Song of the Lovers.','يروي طاهر بن خميس العميري خبر قضاء الشيخ في كشكاش وينقل أبياتًا من «نشيد المحبين» في فقرة القرن التاسع عشر.'),['nizwa'],'chapter-4'],
  ['atheer',t('Eight lives remembered in July · 2025','ويبقى الأثر · ٢٠٢٥م'),t('Muhammad bin Hamad al-Araimi includes a biography of Sheikh Amer and examples of his verse.','ضمن ثماني تراجم، يعرض محمد بن حمد العريمي سيرة الشيخ عامر ونماذج من شعره.'),['atheer'],'biography'],
  ['family-channel',t('The family archive','رواية الأسرة'),t('The family channel brings together recordings about the poet and his work. The family also provided the text of his genealogy.','تجمع قناة الديوان تسجيلات عن الشاعر وشعره. وأتاحت الأسرة نص النسب بالصياغة المعتمدة لديها.'),['family'],'genealogy']
 ];
 function references(){
   return pageHead(title('archive'),title(key))+action('references',t('Citations & downloads','الإحالات والتصدير'),'citations')+`<div class="records">${reading.map(([id,h,p,s,r])=>`<article id="${id}"><h2>${h}</h2><p>${p}</p>${refs(...s)}${action(r)}</article>`).join('')}</div>`+action('documents')+catalogueView({ar,t,n,pick,btn,link,action,out});
 }
 function biography(){
   const rows=[['beginnings',0],['learning',0],['judiciary',2],['death',4],['diwan-1982',4],['diwan-2009',4]];
   const dates=[t('c. 1844','نحو ١٨٤٤م'),t('Education','طلب العلم'),t('Pemba','بيمبا'),n(1908),n(1982),n(2009)];
   const notes=[journey[0].text,journey[0].more,journey[2].more,journey[4].text,[readingEdition(),'تسجّل «بيبليوغرافيا الإباضية» طبعة مسقط في ٨٤ صفحة. يبقى ترتيب الطبعات محتاجًا إلى مقابلة النسخ.'],[reading[0][2],reading[0][2]]];
   function readingEdition(){return 'The Ibadi Bibliography records an 84-page Diwan printed in Muscat. The sequence of editions awaits comparison of the copies.'}
   return pageHead(t('Sheikh Amer bin Sulaiman bin Khalfan Al Shuaibi','الشيخ عامر بن سليمان بن خلفان الشعيبي'),title(key))+livesInVerse({hash,t,pick,n,count,btn,link,out,action})+
    `<div class="lifeLinks">${action('tour')}${action('genealogy')}${action('family')}</div>
    <div class="timeline" id="timeline">${rows.map(([id,i],j)=>`<article id="bio-${id}"><h2>${dates[j]}</h2><div><p>${pick(notes[j])}</p>${refs(...[['atheer'],['lexicon'],['nizwa','atheer'],['atheer','nizwa','lexicon'],['bib'],['college','sqcc']][j])}<div class="lifeLinks">${action('chapter-'+(i+1))}${[
      action('atlas',t('Locate Halfa','حلفا على الخريطة'),'place-halfa'),
      out(teacherEntry,t('His name on p. 58','اسمه في ص ٥٨')),
      action('hearing'),
      action('chapter-5',t('Compare the evidence','اختلاف التواريخ'),'dates'),
      action('library',t('1982, 1988, 2009','١٩٨٢، ١٩٨٨، ٢٠٠٩'),'editions'),
      action('library',t('His grandson’s preface','مقدمة الحفيد'),'d56')
     ][j]}</div></div></article>`).join('')}</div>`;
 }
 const filterField=(hint,cmd='filter')=>`<label class="field">${icon('search')}<input data-field="${cmd}" type="search" dir="auto" aria-label="${hint}" placeholder="${hint}" autocomplete="off"></label><div class="tally" role="status"></div>`;
 function indexList(verse){
   const items=verse?poems:questions;
   return action('library',t('Open the reading desk','افتح طاولة القراءة'),verse?'d58':'q1')+`<section class="directory" id="${verse?'diwan-directory':'questions'}">
    ${verse?`<h2>${t('Nineteen songs','تسعة عشر نشيدًا')}</h2><p>${t('English headings describe the themes. Select a title to open the museum’s reading desk, or follow the arrow to the original page.','يفتح العنوان صفحة النشيد على طاولة القراءة. وللرجوع إلى النص في المكتبة الخارجية اختر السهم المائل.')}</p>`:''}
    ${filterField(t('Search in English or Arabic','ابحث بالعربية أو الإنجليزية'))}
    <div class="list">${items.map(({title:h,page,url},i)=>{
     const leaf=verse?'d'+page:'q'+(i+1),id=verse?'diwan-'+page:leaf;
     const label=`<small>${count(i)}</small><span>${pick(h)}${ar?'':`<bdi lang="ar" dir="rtl">${h[1]}</bdi>`}</span><small>${t('p. ','ص ')}${n(page)}${verse?'':`<br>PDF ${n(page+1)}`}</small>`;
     const source=html(t('Open source · ','افتح المصدر · ')+pick(h));
     return `<article id="${id}">${link('library',label,'entryName',leaf)}
       <div class="entryLinks"><a href="${url}" title="${source}" aria-label="${source}" target="_blank" rel="noopener noreferrer">${icon('ext')}</a>
       ${btn('cite-'+leaf,icon('copy'),'copyBtn',t('Copy reference · ','انسخ الإحالة · ')+pick(h))}</div></article>`;
    }).join('')}</div></section>`;
 }
 function law(){
   const parts=[
    [t('A letter between judges','سؤال من قاضٍ إلى قاضٍ'),t('Sultan bin Muhammad bin Nasir al-Ismaili asks about a will and a debt. Sheikh Amer addresses him as a judge and draws on earlier opinions in his reply. His full name opens this appendix.','يسأل سلطان بن محمد بن ناصر الإسماعيلي عن وصية ودَين. يخاطبه الشيخ عامر بصفة القاضي ويعود إلى أقوال من سبقه. يرد اسم الشيخ كاملًا في مستهلّ الملحق.'),0],
    [t('Who provides for the family?','مَن ينفق على أسرة الغائب؟'),pick(journey[2].text),2],
    [t('When may a creditor go back to the first debtor?','متى يرجع صاحب الحق على المدين الأول؟'),t('In his response about a transfer of debt, the Sheikh records differing views. He distinguishes who requested the transfer and what terms the parties had agreed.','ينقل الشيخ اختلاف العلماء في الحوالة، ويميّز بين صورها بحسب مَن طلبها وما اشترطه الطرفان.'),16],
    [t('How did the replies survive?','كيف وصلت إلينا الأجوبة؟'),t('The editor found the appendix in one of four copies, marked D (د). The copy date of the main text cannot date the addition or establish that the Sheikh wrote it in his own hand. The index lists the appendix on p. 591.','وجد المحقّق الملحق في نسخة من أربع رمز إليها بحرف «د». لا يحسم تاريخ نسخ المتن وقت إضافة الأجوبة، ولا يثبت أنها بخط الشيخ. يَرِد الملحق في الفهرس ص ٥٩١.'),-1]
   ];
   return pageHead(t('Kishkash · Pemba','كشكاش · بيمبا'),title(key),reading[1][2])+action('questions')+
    `<div class="timeline">${parts.map(([heading,description,q],i)=>`<article id="law-${i+1}"><h2>${heading}</h2><div><p>${description}</p>${i===1?collection.reply()+action('hearing')+action('documents',t('Inspect the printed reply','افحص الجواب المطبوع'),'sheet-reply'):out(q<0?questions[0].url.replace('=433','=592'):questions[q].url,t('Printed source · p. ','الأصل المطبوع · ص ')+n(q<0?591:questions[q].page))}</div></article>`).join('')}</div>`+action('questions');
 }
 function diwan(){
   return pageHead(t('Verse & performance','الشعر والإنشاد'),title(key),pick(journey[3].more))+action('recordings',t('Seven performances','استمع إلى سبعة أناشيد'))+
   closeReading({ar,t,pick,n,action,link,btn,ref,out})+
   `<article class="verseBlessing" id="excerpt-atheer">
      <div><div class="over">${t('A blessing in verse','من شعره')}</div>
      <blockquote dir="rtl" lang="ar">${verses[0]}</blockquote>
      ${ar?'':'<p>The lines invoke God’s blessing and offer prayers upon the Prophet Muhammad.</p>'}</div>
      <div>${ref('atheer')}${sourceTools('verse0',{btn,t})}</div>
    </article>
    <p>${reading[0][2]}</p>${refs('college','diwan','family')}
    <details id="poem-2"><summary>${t('Smallpox in popular memory','نشيد الجدري في الذاكرة الشعبية')}</summary><p>${t('The title on page 70 preserves the name of a disease in song. It does not by itself date an outbreak.','حفظ عنوان النشيد في الصفحة ٧٠ اسم المرض في ذاكرة الناس. أمّا تعيين الواقعة التي قيل فيها فيحتاج إلى شاهد آخر.')}</p>${out(poems[2].url,pick(poems[2].title))}</details>
    <details id="poem-3"><summary>${t('From the page to the voice','من الصفحة إلى الأداء')}</summary><p>${t('Atheer records the name Nāḥiyat Muṭawwaʿ for a way of singing associated with him. Compare the words on the page with the family recordings.','ترد في أثير تسمية «ناحية مطوّع» لألحان وشلّات ارتبطت باسمه. قارن ألفاظ المطبوع بما تسمعه في تسجيلات الأسرة.')}</p>${refs('atheer','family')}${action('recordings')}</details>`+indexList(true);
 }
 function tour(){
   return pageHead(t('Six stops · Arabic and English','ست محطات · بالعربية والإنجليزية'),title(key),t('Listen in either language and follow the text. Both published guides use contemporary synthetic voices.','اختر لغة الاستماع وتابع النصّ. السرد المنشور باللغتين بصوت اصطناعي معاصر.'))+voiceSelect()+
   `<div class="tourGrid"><section class="player">
    <div class="theatre">
    <div class="cover" id="tourImage">${pic(photos[4])}</div>
    <div class="performance"><div class="caption" aria-live="off">
    <small id="cueTitle">${pick(guideTitles[0])}</small>
    <p id="cueText">${ar?scriptAr[0]:scriptEn[0]}</p></div>
    <div class="transport">${round('prevCue','back',t('Previous passage','المقطع السابق'))}${btn('narrate',icon('play'),'round',t('Play narration','شغّل السرد'))}${round('nextCue','arrow',t('Next passage','المقطع التالي'))}<span class="elapsed" dir="ltr">0:00</span><input dir="ltr" type="range" min="0" max="${ar?71.35:73.875}" step="0.1" value="0" data-seek aria-label="${t('Narration position','موضع السرد')}"><span dir="ltr" data-duration>${ar?'1:11':'1:13'}</span>${round('expand','fit',t('Immersive view','عرض غامر'))}</div></div></div><div id="shotCredit">${credit(photos[4])}</div>
    ${listeningRate(t)}${action('chapter-1',t('Read the exhibition','اقرأ فصول المعرض'))}</section>
    <div><h2>${t('Transcript','نص السرد')}</h2>${guideTitles.map((h,i)=>`<button data-do="cue-${i}" id="stop${i}" class="cue"><small>${timer((ar?guideTracks.ar:guideTracks.en).times[i])}　${pick(h)}</small><span>${ar?scriptAr[i]:scriptEn[i]}</span></button>`).join('')}</div></div>`+listeningRoom({ar,pick,t,btn,link,action})+rehearsalPanel(t);
 }
 function paths(){
   const {shared,composer}=pathInvitation({t,ar,n,count,link,btn,action,hash});
   const trails=[
    [t('From Halfa to Pemba','من حلفا إلى بيمبا'),journey.map((c,i)=>['chapter-'+(i+1),'',pick(c.title)])],
    [t('How the judge replied','كيف أجاب القاضي؟'),[t('Correspondence','المراسلة'),t('A missing person','مال المفقود'),t('Transferring debt','الحوالة'),t('The appendix','الملحق')].map((h,i)=>['jurisprudence','law-'+(i+1),h])],
    [t('The poet’s voice','المطوّع شاعرًا'),[['poetry','excerpt-nizwa',t('The wind','الريح')],['poetry','poem-2',t('Memory','الذاكرة')],['poetry','poem-3',t('Performance','الأداء')]]]
   ];
   return pageHead(title('home'),title(key),t('Choose a trail. This browser remembers the last stop you opened on each one when storage is available.','اختر مسارًا. يحفظ هذا المتصفح آخر محطة فتحتها في كل مسار إذا سمحت إعدادات التخزين.'))+
    shared+`<div class="records trails">${trails.map(([h,list],i)=>`<article>${illustration([0,2,3][i])}<h2>${h}</h2>${list.map(([k,id,txt],j)=>link(k,count(j)+'　'+txt+icon('arrow'),'trail',id)).join('')}</article>`).join('')}</div>`+action('tour')+composer;
 }
 function credits(){
  return pageHead(t('Independent family museum','متحف أسري مستقل'),t('Sheikh Amer bin Sulaiman bin Khalfan Al Shuaibi','الشيخ عامر بن سليمان بن خلفان الشعيبي'),t('The museum brings together a family account, published scholarship and images of places in Oman and the Zanzibar archipelago. No authenticated portrait of the Sheikh has been identified in the material reviewed.','يجمع المتحف رواية الأسرة ودراسات منشورة وصورًا لمواضع في عُمان وأرخبيل زنجبار. لم نعثر في المواد التي راجعناها على صورة شخصية موثّقة للشيخ.'))+
   action('references')+`<div class="notes">
   <section id="museum-emblem" class="emblemNote"><div class="emblemPrint" aria-hidden="true">${museumMark}</div>
    <div><h2>${t('The museum emblem','شعار المتحف')}</h2>
    <p>${t('The Arabic name Amer begins with the letter ʿayn <bdi lang="ar">ع</bdi>. Look for a sail in the space inside the letter and the hull of a boat in its lower curve. Together they recall the passage between Oman and Zanzibar.','يبدأ الشعار بحرف العين من اسم «عامر». في فراغ الحرف يلوح شراع، وفي انحناءة القلم أسفله يتشكّل بدن سفينة بين عُمان وزنجبار.')}</p>
    <p>${t('The letter and star are a contemporary design for this museum. They do not reproduce a seal or signature of the Sheikh.','رسمنا الحرف والنجمة لهذا المتحف الرقمي. الشعار تصميم معاصر لا يحاكي ختمًا أو توقيعًا للشيخ.')}</p></div>
   </section>
   <section id="artwork"><h2>${t('The entrance painting','لوحة المدخل')}</h2><p>${artText()}</p></section>
   <section id="rights-photos"><h2>${title('gallery')}</h2><p>${t('The photographs are modern. The museum resized and compressed images as WebP, AVIF or JPEG. Some previews crop the frame. ShareAlike terms continue to apply to those adaptations. Open each source and licence below.','الصور معاصرة. غيّر المتحف المقاسات وضغط الصور بصيغ WebP وAVIF وJPEG، واقتصّ بعض المعاينات. تحتفظ النسخ المعدّلة بتراخيص المشاركة بالمثل حيث تنطبق. فيما يأتي سجلّ المصادر والرخص.')}</p>
   ${photos.map((p,i)=>`<article id="credit-${p.id}">${link('gallery',count(i)+'　'+pick(p.title)+' · '+pick(p.date),'','scene-'+p.id)}${credit(p)}</article>`).join('')}
   <article id="credit-valley">${out('assets/images/valley-wadi-khalid.webp',t('Additional view of the wadi · 2019','الماء عند سفح الجبال · ٢٠١٩'))}${credit({...photos[2],source:'https://commons.wikimedia.org/wiki/File:Wadi_Bani_Khalid,_Oman.jpg'})}</article></section>
   <section id="credit-weti1909"><h2>${t('Facsimiles & maps','الوثائق والخرائط')}</h2><p>${t('Both scans are compressed display copies.','يعرض المتحف نسخًا رقمية مضغوطة من الوثيقتين.')}</p>${plateCredit()}${mapCredit()}
   <p>${t('Coastlines simplified from','رُسمت السواحل بتبسيط بيانات')} ${out(urls.natural,'Natural Earth · 5.1.1')} · ${out(urls.terms,t('Public domain','الملك العام'))}. GeoNames · ${out(urls.wadi,locations[0][1])} · ${out(urls.wete,locations[2][1])} · ${out(urls.by4,'CC BY 4.0')}</p></section>
   <section id="narration"><h2>${t('Sound & voice','الصوت والسرد')}</h2><p>${t('Between Two Shores is a contemporary 96-second electronic composition created for the museum with AI assistance. The waves are synthesised. The biography uses Google AI Studio’s synthetic Charon voice, Gemini 3.8 Flash TTS. For the English guide we used the synthetic bm_george voice in Kokoro 82M v1.0. Five stereo soundscapes evoke moving water, surf, paper, a market and dusk. They were synthesised for the exhibition and are contemporary interpretations.','«بين ضفّتين» مقطوعة إلكترونية معاصرة للمتحف مدتها ٩٦ ثانية، أُنتجت بمساعدة الذكاء الاصطناعي. الموج محاكاة صوتية. السيرة بصوت Charon الاصطناعي من Google AI Studio باستخدام Gemini 3.8 Flash TTS. السرد الإنجليزي بصوت bm_george المصنّع في Kokoro 82M. تستوحي المشاهد الصوتية الخمسة خرير الفلج والموج وحفيف الورق وأصوات السوق والمساء. صُمّمت هذه الأجواء رقميًا للمتحف وهي محاكاة معاصرة.')}</p>${out('assets/audio/LICENSE_AND_NOTES.txt',t('Production notes','تفاصيل الإنتاج'))} ${out(urls.google,'Google AI Studio')} ${out('https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX','Kokoro 82M')}</section>
   <section><h2>${title('documents')}</h2><p>${reading[1][2]} ${t('Two short details are shown at the name on p. 432 and the answer on p. 437. The ornaments and the sea scene are contemporary designs.','نُقل تفصيلان من المطبوع، عنوان الملحق ص ٤٣٢ وعبارة من الجواب ص ٤٣٧. الزخارف ومشهد المحيط تصميم معاصر.')}</p>${ref('appendix')} ${out(printedLink(437),t('Reply · p. 437','الجواب · ص ٤٣٧'))}</section>
   <section><h2>${title('recordings')}</h2><p>${t('Recordings are presented through the original Diwan channel on request. The channel and performers retain their rights.','تُعرض التسجيلات من قناة الديوان الأصلية عند الطلب. الحقوق محفوظة للقناة والمؤدّين.')}</p>${ref('family')}</section>
   <section><h2>${t('Texts & type','النصوص والخطوط')}</h2><p>${t('The family supplied the lineage and poetry excerpts. The English notes on the poems are interpretive summaries. Rights to editions and recordings remain with their holders.','أتاحت الأسرة نصّ النسب والمقتطفات الشعرية. الملحوظات الإنجليزية على الأبيات شروح موجزة للمعنى. تبقى حقوق الطبعات والتسجيلات لأصحابها.')}</p><p>${out('assets/fonts/OFL.txt','Amiri · Noto Sans Arabic')}　${out('assets/fonts/cormorant-garamond-LICENSE.txt','Cormorant Garamond')}　${out('assets/fonts/manrope-LICENSE.txt','Manrope')}</p></section></div>`;
 }
 function artText(){return t('A contemporary AI-generated illustration of a dhow at sunset, created for this exhibition. It evokes the Indian Ocean. The vessel, coastline and light are imagined and do not document any particular voyage.','رسم معاصر أُنتج بالذكاء الاصطناعي لهذا المعرض، يصوّر سفينة شراعية عند الغروب. يستلهم أجواء المحيط الهندي. السفينة والساحل والضوء من الخيال ولا توثّق اللوحة رحلة بعينها.')}
 const search=()=>pageHead(title('archive'),t('Search the museum','البحث في المتحف'))+filterField(t('Try Wete, poetry, a name or a place…','ابحث عن ويتة أو الشعر أو اسم أو مكان…'),'search')+
  `<div id="matches"></div><noscript><div class="plainIndex"><p>${t('Browse by room, or use Find in your browser.','تصفّح القاعات أو استخدم أمر البحث في المتصفّح.')}</p>
   ${pages.filter(k=>k!=='home'&&k!=='search').map(k=>link(k,title(k)+icon('arrow'),'trail')).join('')}
  </div></noscript>`;
 const voiceSelect=()=>`<div class="languageBar" role="group" aria-label="${t('Narration language','لغة السرد')}"><span>${t('Narration','لغة السرد')}</span>${btn('language-ar','العربية','pill')}${btn('language-en','English','pill')}<small data-guide dir="ltr"></small></div>`;
 const collection=collections({ar,t,pick,link,btn,round,ref,refs,out,n,count,title,pageHead,action,hash});
 const book=deskView({ar,t,n,link,pick,hash,btn,round,out,ref,refs,action,title});
 const renderers={...additionalRooms({ar,pick,t,n,count,link,btn,action,refs,ref,out,hash,title,pageHead,credit,pic,inspect}),home,coast:()=>coastView({ar,pick,t,n,link,action,btn,round,out,hash,title,pageHead,mapCredit}),library:book.view,house:()=>houseView({ar,t,n,pick,link,btn,round,title,hash}),documents:collection.documents,recordings:collection.recordings,voyage:()=>voyageView({ar,t,pick,n,link,btn,round,action,title,out}),archive,atlas,credits,paths,tour,biography,gallery,pemba:documentRoom,weti:documentRoom,jurisprudence:law,questions:()=>pageHead(title('jurisprudence'),title(key),t('These topic headings are editorial. The source is appendix V, printed pages 432–447. If the PDF opens on the cover, enter the PDF page indicated.','العناوين من إعداد المتحف. المسائل في الملحق الخامس، ص ٤٣٢–٤٤٧. إذا ظهر الغلاف فأدخل رقم صفحة الملف المبيّن.'))+indexList(false)+action('jurisprudence'),poetry:diwan,references,search};
 const main=()=>key==='home'?home():Number.isInteger(chapter)?scene():`<div class="room ${key}">${renderers[key]()}</div>`+footer();
 function overlay(name,id){
   const close=round('close','cross',t('Close','إغلاق'));
   let caption='',body='';
   if(name==='look'){
    const r=records.find(obj=>obj.id===id),p=photos[Number(id)],map=id==='map',src=p?p.image:r.image;
    caption=p?pick(p.title):pick(r.title);
    const pair=map||id==='plate';
    const dock=pair?`<div class="pairing" role="group" aria-label="${t('Read WETI in both sources','اقرأ اسم ويتة في المصدرين')}">
     <span dir="ltr">WETI</span>${btn('sheet-map',t('Survey · 1911–12','خريطة ١٩١١–١٩١٢'))}${btn('sheet-plate',t('Book · 1909','كتاب ١٩٠٩'))}
    </div>`:'';
    body=`<div class="viewer">${dock}<div class="pan" tabindex="0" dir="ltr" role="group" aria-label="${t('Use arrows to pan and + or − to zoom','استخدم الأسهم للتحريك و + أو − للتكبير والتصغير')}"><img alt="${p?pick(p.desc):r.folio?r.literal:caption}" draggable="false" src="${src}">${map?'<span class="sighting" aria-hidden="true" hidden></span>':''}</div>
    <div class="zoom" dir="ltr">${round('minus','minus',t('Zoom out','تصغير'))}<output>100%</output>${round('plus','plus',t('Zoom in','تكبير'))}${round('fit','fit',t('Reset','إعادة الضبط'))}</div></div>
    <aside>${pair?'<p role="status" id="observation"></p>':''}${p?`<small>${count(+id)} / ${n(12)}　${pick(p.date)}</small><p>${pick(p.desc)}</p>${btn('detail',icon('plus')+pick(p.detail),'action')}${credit(p)}${btn('citeObject-photo'+id,icon('copy')+t('Copy citation','نسخ الإحالة'),'citeBtn')}<div class="actions">${round('previous','back',t('Previous photograph','الصورة السابقة'))}${round('next','arrow',t('Next photograph','الصورة التالية'))}</div>`:r.folio?collection.entry(r,true):map?`<small>WOOS/10/1 · 1911–1912</small><p>${mapNote}</p>${marks.map((m,i)=>btn('point-'+i,icon('plus')+m[4],'action')).join('')}${ref('map')}`:`<p>${plateNote}</p>${sheetMarks.plate.map((m,i)=>btn('point-'+i,icon('plus')+m[4],'action')).join('')}${plateCredit()}`}
    ${pair?btn('citeObject-doc'+id,icon('copy')+t('Copy citation','نسخ الإحالة'),'citeBtn'):''}${pair?action('pemba',t('Compare with the modern atlas','قارن بالأطلس المعاصر'),'compare-maps'):''}
    <p class="hint">${t('Drag or use arrow keys to pan. Pinch or use + and − to zoom. Home resets the view.','اسحب أو استخدم الأسهم للتحريك. باعد بين إصبعين أو استخدم + و − للتكبير والتصغير. يعيد مفتاح Home العرض الكامل.')}</p>${out(src,t('Full image','الصورة كاملة'))}</aside>`;
    }else if(name==='video'){
    const song=performances.find(p=>String(p.page)===id)||familyFilms.find(p=>p.slug===id);
    caption=song.slug?pick(song.title):mediaTitle(song,ar);
    body=`<iframe title="${html(caption)}" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${song.id}?playsinline=1&amp;rel=0" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
    <div class="editionInfo">${publishedOn(song,ar)} <span dir="ltr">${timer(song.seconds)}</span></div>
    <p>${t('If the player is unavailable, open the original recording on YouTube.','إذا لم يظهر المشغّل فافتح التسجيل الأصلي على يوتيوب.')}</p><div class="videoLinks">${out('https://www.youtube.com/watch?v='+song.id,t('Watch on YouTube','شاهد على يوتيوب'))}${song.page?link('library',t('Read in the Diwan · p. ','اقرأ في الديوان · ص ')+n(song.page),'ref','d'+song.page):out(channelURL,t('From the Diwan channel','من قناة الديوان'))}</div>`;
   }else if(name==='art'){
    caption=t('About the artwork','عن اللوحة');body=`<img src="exhibit/crossing-sm.webp" alt=""><p>${artText()}</p>${action('credits',t('The museum emblem','شعار المتحف'),'museum-emblem')}`;
   }else if(name==='display'){
     caption=t('Reading settings','إعدادات القراءة');
     body=`<div class="readingPrefs">
      ${btn('large',t('Larger reading text','تكبير نصوص القراءة'),'quietMode')}
      ${btn('contrast',t('High contrast','تباين عالٍ'),'quietMode')}
      ${btn('motion',t('Reduce movement','تقليل الحركة'),'quietMode')}
      ${btn('lite',t('Use less data','تقليل استهلاك البيانات'),'quietMode')}
      <p>${t('When you next enter, the gallery will use still images. The film will wait for you to start it and use smaller photographs.','عند تفعيل تقليل البيانات، تفتح القاعة بالصور الثابتة في زيارتك التالية لها. وتبدأ الفيلم بنفسك وتُعرض صوره بحجم أخف.')}</p>
      <p>${t('These choices stay in this browser when storage is available.','تُحفظ اختياراتك في هذا المتصفح عند إتاحة التخزين.')}</p>
      ${btn('close',t('Done','تمّ'),'primary')}</div>`;
   }else if(name==='menu'){
    caption=t('Explore','استكشف');body=`${btn('display',icon('globe')+t('Reading settings','إعدادات القراءة'),'prefLink')}<nav class="allRooms" aria-label="${caption}">${['search','home','house','library','family','hearing','homecoming','voyage','tour','archive','documents','recordings','gallery','atlas','coast','paths','references','credits'].map(k=>action(k)).join('')}</nav>`;
   }else{
    caption=t('Sound','الصوت');
    body=`<div class="soundRow">${round('music','play',t('Toggle music','تشغيل الموسيقى أو إيقافها'))}<span>${t('Between Two Shores','بين ضفّتين')}<small>${t('Museum score  ·  1:36','موسيقى المتحف  ·  ١:٣٦')}</small></span></div>
    <label>${t('Music & ambience','مستوى الموسيقى والأجواء')}<input type="range" dir="ltr" min="0" max="100" data-volume></label>
    <div class="soundRow">${round('waves','play',t('Toggle place sounds','تشغيل أجواء المكان أو إيقافها'))}<span>${t('Place sounds','أجواء المكان')}<small>${t('Contemporary','معاصر')} · <span data-now-sound></span></small></span></div>
    <div class="soundRow">${round('narrate','play',t('Toggle narration','تشغيل السرد أو إيقافه'))}<span>${t('Museum guide','سرد المتحف')}</span></div>${voiceSelect()}
    ${action('tour',t('Tour & transcript','الجولة والنص'))}${btn('silence',t('Pause all sounds','إيقاف كل الأصوات'),'action')}
    <div class="motionSwitch">${btn('motion',t('Reduce movement','تقليل الحركة'),'quietMode')}${btn('display',t('Text size, contrast & data','حجم النص والتباين والبيانات')+icon('arrow'),'prefLink')}</div>`;
   }
   return `<div class="dialogHead"><h2 id="dialogTitle">${caption}</h2>${close}</div><div class="inside">${body}</div>`;
 }
 function searchRows(){
   const items=pages.filter(k=>!['search','home'].includes(k)).map(k=>[k,'',title(k),labels[k].join(' ')]);
   items.push(['credits','museum-emblem',t('The museum emblem','شعار المتحف'),'شعار المتحف رمز ايقونة أيقونة حرف العين عامر شراع نجمة museum emblem logo icon identity Arabic letter ayn sail star']);
   journey.forEach((c,i)=>items.push(['chapter-'+(i+1),'',pick(c.title),[c.label,c.date,c.text,c.more,c.note].flat().join(' ')]));
   photos.forEach(p=>items.push(['gallery','scene-'+p.id,pick(p.title),[p.title,p.desc,p.date,p.author].flat().join(' ')]));
   items.push(['poetry','one-word',t('A message for the wind','رسالة تحملها الريح'),'ورثمين الرثام الرذاذ غفاي غافي زقري gloss first drops rain drizzle raindrops drowsy whisper']);
   items.push(['poetry','variants',t('Three appearances in a single edition','ثلاثة مواضع في طبعة واحدة'),'رواية اختلاف الطبعة ألفاظ الرسم الحواشي الهامش 21 26 122 wording variants printed comparison']);
   reading.forEach(([id,h,p])=>items.push(['references',id,h,h+' '+p]));
   poems.forEach(p=>items.push(['poetry','diwan-'+p.page,pick(p.title),p.title.join(' ')+' '+p.page]));
   questions.forEach((q,i)=>items.push(['questions','q'+(i+1),pick(q.title),q.title.join(' ')+' '+q.page]));
   verses.forEach((v,i)=>items.push(['poetry','excerpt-'+(i?'nizwa':'atheer'),v.split('<br>')[0],v.replaceAll('<br>',' ')]));
   locations.forEach(([id,label,p])=>items.push(['atlas','place-'+id,label,label+' '+p]));
   guideTitles.forEach((h,i)=>items.push(['tour','stop'+i,pick(h),scriptAr[i]+' '+scriptEn[i]]));
   items.push(['genealogy','lineage-text',title('genealogy'),lineage+' Amer Sulaiman Khalfan Said Sinan Ali Shuaib Abdullah Malik Nasr al-Azd al-Ghawth Nabt Malik Zayd Kahlan Saba Yashjub Yarub Qahtan'],['pemba','wete','WETI',mapNote+' Wete ويتة WETI WOMAT 97 WOOS/10/1'],['weti','',title('weti'),plateNote]);
   items.push(['jurisprudence','law-2',pick(caseTitle),[...caseTitle,...answerText.flat(),...journey[2].text].join(' ')]);
   rolesOfAmer.forEach(([id,,h,heading,p])=>items.push(['biography','lesson-'+id,pick(heading),[...h,...heading,...p].join(' ')]));
   items.push(['chapter-5','dates',t('The year of his death','اختلاف تاريخ الوفاة'),'1908 1909 1896 1317 1326 1327']);
   records.forEach(r=>items.push(['documents','sheet-'+r.id,pick(r.title),[r.literal,...r.title,...r.material,...r.note,r.folio||''].join(' ')]));
   performances.forEach(p=>items.push(['recordings','track-'+p.page,mediaTitle(p,ar),'recording نشيد إنشاد استمع '+p.title.join(' ')+' '+p.page+' '+p.published]));

   deskIndex.forEach(row=>items.push(['library',row.id,pick(row.name),[...row.name,...(row.desc||readerContexts[row.p]||[]),row.p,row.number||''].join(' ')]));
   familyFilms.forEach(f=>items.push(['family',f.slug,pick(f.title),f.title.join(' ')+' listen رواية صوت تسجيل إنشاد قناة الديوان '+(f.page||'')]));
   items.push(['paths','compose',t('Send a visit','أهدِ زيارة'),'أهد اهداء اهدي مشاركة مسار رف مشاركة الزيارة visit personal send share trail shelf']);
   items.push(['family','door',t('A knock at the door','على عتبة الدار'),'family story daughter return home 15 الحكاية عودة الشيخ أفريقيا ابنته الباب الدار صديق المسجد']);
   items.push(['family','exchange',t('Poems between friends','قصيدتان بين صديقين'),'عامر بن سعيد الحجري بدية زنجبار فرق الحبيب الزمن الجائر al-Hajri Bidiyah letters poems exchange 150 152']);
   items.push(['family','listening',t('Listening room','قاعة الاستماع'),'صوت رواية سلطان الحفيد مسموعات إنشاد قناة الديوان oral recordings Sultan grandson']);
   items.push(['hearing','evidence',pick(caseTitle),[...caseTitle,...decisions.flat(2)].join(' ')]);
   coastPoints.forEach(c=>items.push(['coast',c.slug,pick(c.now)+' · '+c.old,[c.old,...c.now,...c.note,'الخريطة خريطة modern Pemba 2014 كشكاش'].join(' ')]));
   omaniPlaces.forEach(([slug,label,,,,,,info])=>items.push(['atlas','place-'+slug,pick(label),[...label,...info].join(' ')]));
   items.push(['tour','sound-studies',t('Listen to a place','أصغِ إلى المكان'),atmospheres.flat(2).join(' ')+' sound design أصوات أجواء']);
   filmInsert.forEach((f,i)=>items.push(['voyage','shore-'+i,pick(f.caption),[...f.caption,...f.label,f.credit].join(' ')]));
   items.push(['references','citations',t('Citations & downloads','الإحالات والتصدير'),'استشهادات قائمة المراجع بطاقات الفهرس RIS bibliography citations Zotero']);
   return items;
 }
 return {main,header,book,credit,overlay,t,marks,searchRows,link,n,action,ar,key};
}
sources.appendix=['Appendix V · p. 432','الملحق الخامس · ص ٤٣٢'];
catalogue.urls.appendix=catalogue.questions[0].url;
