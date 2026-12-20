// Each reference names its source. A recording date is not inferred from an upload.
const groupsOfWorks=[
 ['Books & research','الكتب والدراسات'],['Documents & maps','الوثائق والخرائط'],['Photography','الصور'],
 ['Voices & performances','التسجيلات والأداءات'],['Museum & family','المتحف والأسرة']
];
const registers=new Map();
function referenceIndex(ar){
 if(registers.has(ar))return registers.get(ar);
 const t=(en,a)=>ar?a:en,pick=pair=>pair[+ar],refs=new Map(),{urls,photos}=catalogue;
 function record(code,group,route,fragment,kind,title,credit,url='',date='',note=''){
  if(refs.has(code))throw Error('Duplicate record '+code);
  const plain=[credit,title,note,date,url].filter(Boolean).join(ar?'، ':'. ');
  refs.set(code,{code,group,route,fragment,kind,title,credit,url,date,note,plain});
 }
 const sheikh=t('Amer bin Sulaiman Al Shuaibi','عامر بن سليمان الشعيبي');
 record('diwanBook',0,'library','d1','BOOK',pick(editions.d.title),sheikh,'https://lib.ibadi.net/books/2443','2009',t('Edited by Muhammad bin Hamad al-Masruri. Muscat, Ministry of Heritage and Culture','تحقيق وتصحيح محمد بن حمد المسروري، مسقط، وزارة التراث والثقافة'));
 record('answersBook',0,'library','q1','CHAP',t('Questions addressed to Amer Al Shuaibi','مسائل عن عامر بن سليمان بن خلفان الشعيبي'),sheikh,leafLink('q',432),'2011',t('Ziyadat Abi Said al-Kudami, ed. Ibrahim bin Ali Bularwah, vol. IV, appendix V, pp. 432–447, Ministry of Endowments and Religious Affairs','زيادات أبي سعيد الكدمي، تحقيق إبراهيم بن علي بولرواح، ج٤، الملحق الخامس، ص٤٣٢–٤٤٧، وزارة الأوقاف والشؤون الدينية'));
 for(const p of [342,348])record('hist'+p,0,'coast','north','BOOK',t('Juhaynat al-Akhbar fi Tarikh Zanjibar','جهينة الأخبار في تاريخ زنجبار'),t('Said bin Ali al-Mughayri','سعيد بن علي المغيري'),historyBook(p),'2001',t('Ed. Muhammad Ali al-Sulaybi, fourth edition, p. ','تحقيق محمد علي الصليبي، ط٤، ص ')+p);
 record('judges',0,'chapter-5','dates','BOOK',t('Dictionary of Omani Judges','معجم القضاة العمانيين'),t('Abdullah bin Rashid al-Siyabi','عبد الله بن راشد السيابي'),'https://pdf.ibadi.net/1699/02.pdf#page=30','2017',t('Barka, Khazain al-Athar, vol. II, p. 28','بركاء، مكتبة خزائن الآثار، ج٢، ص٢٨'));
 record('teacherBook',0,'biography','bio-learning','BOOK',t('Dictionary of Omani Judges · Amer’s teacher','معجم القضاة العمانيين · ترجمة معلّم الشيخ'),t('Abdullah bin Rashid al-Siyabi','عبد الله بن راشد السيابي'),teacherEntry,'2017',t('Barka, Khazain al-Athar, vol. II, p. 58','بركاء، مكتبة خزائن الآثار، ج٢، ص٥٨'));
 record('jurists',0,'chapter-5','dates','BOOK',t('Dictionary of Ibadi Jurists and Theologians','معجم الفقهاء والمتكلمين الإباضية'),t('Fahd bin Ali al-Saadi','فهد بن علي السعدي'),'https://pdf.ibadi.net/1727/01.pdf#page=549','2007',t('Eastern section, entry 436, vol. II, pp. 222–223','قسم المشرق، الترجمة ٤٣٦، ج٢، ص٢٢٢–٢٢٣'));
 record('pressLife',0,'family','','ELEC',t('The life and works of Amer Al Shuaibi','سيرة عامر الشعيبي وآثاره'),t('Al Shabiba, citing the Oman Encyclopaedia','الشبيبة نقلًا عن الموسوعة العمانية'),familySourceURL,'2017-12-20');
 record('teacher',0,'chapter-1','','ELEC',t('An account of the Sheikh’s teacher','في سيرة معلّم الشيخ'),t('Salah bin Mubarak al-Hasani','صلاح بن مبارك الحسني'),teacherAccount,'2021-08-18',t('Shuoon, section on his youth','شؤون عمانية، فقرة شبابه'));
 record('windText',0,'poetry','excerpt-nizwa','JOUR',t('Early Omani vernacular poetry','في التجارب والنصوص المؤسسة لتاريخ الشعر الشعبي العماني'),t('Tahir bin Khamis al-Umairi','طاهر بن خميس العميري'),urls.nizwa,'2026',t('Nizwa, section on the nineteenth century','مجلة نزوى، فقرة القرن التاسع عشر'));
 record('lives',0,'references','atheer','ELEC',t('Eight lives remembered in July','ويبقى الأثر'),t('Muhammad bin Hamad al-Araimi','محمد بن حمد العريمي'),urls.atheer,'2025-07-16',t('Atheer, entry for Amer Al Shuaibi','أثير، ترجمة عامر الشعيبي'));
 record('notice',1,'references','manuscript-note','ELEC',t('A handwritten death notice, reproduced in Atheer','تقييد وفاة بخط اليد، كما صُوّر في أثير'),t('Reproduced by Muhammad bin Hamad al-Araimi','نشره محمد بن حمد العريمي'),urls.atheer,'',t('Published online 16 July 2025. Date of copying unknown','نُشر في ١٦ يوليو ٢٠٢٥م، ولم يتبيّن تاريخ النسخ'));
 record('bibliography',0,'references','diwan','BOOK',t('The 84-page Muscat edition of the Diwan','بيانات طبعة مسقط من الديوان في ٨٤ صفحة'),t('Ibadi Bibliography','بيبليوغرافيا الإباضية'),urls.bib,'',t('p. 634, entry for the 1982 edition','ص٦٣٤، الإحالة إلى طبعة ١٩٨٢'));
 for(const r of records){
  const who=r.folio?sheikh:r.id==='map'?'John Evelyn Edmond Craster & William Frederick Robert Kyngdon':'A. E. M. Anderson-Morshead';
  const note=r.folio?pick(r.origin)+t(', printed p. ','، ص ')+r.folio:r.id==='map'?'Diagram of Pemba Island. British Library, WOOS/10/1. OGL v1.0':'The history of the Universities’ Mission to Central Africa, 1859–1909. London. Smithsonian Libraries, CC0';
  record('doc'+r.id,1,'documents','sheet-'+r.id,r.folio?'CHAP':r.id==='map'?'MAP':'BOOK',pick(r.title),who,recordSource(r),r.folio?'2011':r.id==='map'?'1911–1912':'1909',note);
 }
 record('islands',1,'coast','','MAP',t('Global Islands, selected USGS outlines','Global Islands، حدود الجزر المختارة من USGS'),'Sayre et al.',usgsSource,'2018',t('Landsat 2014, adapted for the museum. DOI 10.1080/1755876X.2018.1529714','مرئيات لاندسات لعام ٢٠١٤، بتصرّف المتحف. DOI 10.1080/1755876X.2018.1529714'));
 record('natural',1,'atlas','places-in-verse','MAP',t('Coasts of Oman and East Africa','سواحل عُمان وشرق أفريقيا'),'Natural Earth',urls.natural,'',t('Land at 1:10 million, adapted for the museum','اليابسة بمقياس ١ إلى ١٠ ملايين، بتصرّف المتحف'));
 coastPoints.forEach(c=>record('pin'+c.slug,1,'coast',c.slug,'DATA',pick(c.now),'GeoNames',c.url,'','CC BY 4.0'));
 omaniPlaces.forEach(([slug,name,,,ref])=>record('oman'+slug,1,'atlas','place-'+slug,'DATA',pick(name),'GeoNames','https://www.geonames.org/'+ref+'.html','','CC BY 4.0'));
 for(const [i,p] of photos.entries())record('photo'+i,2,'gallery','scene-'+p.id,'ART',pick(p.title),p.author,p.source,'',pick(p.date)+' · '+p.license);
 record('extraValley',2,'credits','credit-valley','ART',t('Additional view of Wadi Bani Khalid','الماء عند سفح الجبال'),photos[2].author,'https://commons.wikimedia.org/wiki/File:Wadi_Bani_Khalid,_Oman.jpg','2019',photos[2].license);
 filmInsert.forEach((f,i)=>record('cut'+i,2,'voyage','shore-'+i,'ART',pick(f.caption),f.credit,f.url,'',pick(f.year)+' · '+f.license));
 for(const p of [...performances,...familyFilms]){
   const code=p.slug||'track'+p.page;
   record(code,3,p.slug?'family':'recordings',p.slug||'track-'+p.page,'VIDEO',p.slug?pick(p.title):mediaTitle(p,ar),t('Diwan of Sheikh Amer Al Shuaibi','قناة ديوان الشيخ عامر الشعيبي'),'https://www.youtube.com/watch?v='+p.id,p.published,t('YouTube, publication date (Muscat)','يوتيوب، تاريخ النشر بتوقيت مسقط')+' · '+timer(p.seconds));
 }
 const author=t('Al Shuaibi Digital Museum','متحف الشعيبي الرقمي');
 record('tree',4,'genealogy','lineage-text','GEN',t('Lineage of Sheikh Amer bin Sulaiman bin Khalfan Al Shuaibi','نسب الشيخ عامر بن سليمان بن خلفان الشعيبي'),t('Al Shuaibi family','أسرة الشعيبي'),'', '',t('Family text reproduced in the museum','رواية الأسرة كما أتاحتها للمتحف'));
 for(const [i,verse] of catalogue.verses.entries())record('verse'+i,4,'poetry',i?'excerpt-nizwa':'excerpt-atheer','GEN',verse.split('<br>')[0],sheikh,i?urls.nizwa:urls.atheer,'',t('Family wording. Related published reading','برواية الأسرة، مع إحالة إلى شاهد منشور'));
 record('film',4,'voyage','','VIDEO',t('Between Two Shores, a film in six scenes','بين ضفّتين، فيلم في ستة مشاهد'),author);
 record('scoreMusic',4,'credits','narration','SOUND',t('Between Two Shores, electronic score','بين ضفّتين، المقطوعة الموسيقية'),author,'','','1:36');
 for(const loc of ['ar','en'])record('narration'+loc,4,'tour','','SOUND',loc==='ar'?t('Arabic guide','الدليل العربي'):t('English guide','الدليل الإنجليزي'),author,'','',t('Synthetic narration','سرد اصطناعي')+' · '+guideTracks[loc].name);
 for(const [slug,h] of atmospheres)record('bed'+slug,4,'tour','sound-studies','SOUND',pick(h),author,'','',t('Synthetic stereo soundscape','مشهد صوتي رقمي'));
 registers.set(ar,refs);
 return refs;
}
function citeRecord(code,ar){
 const ref=referenceIndex(ar).get(code);
 if(ref)return ref;
 const leaf=leafState(code),ed=editions[leaf.k];
 const number=ar?String(leaf.page).replace(/\d/g,n=>'٠١٢٣٤٥٦٧٨٩'[n]):leaf.page;
 const p=(ar?'ص ':'p. ')+number;
 const display=leaf.name[+ar];
 return {code,kind:'CHAP',title:display,credit:ar?'عامر الشعيبي':'Amer Al Shuaibi',route:'library',fragment:code,url:leafLink(leaf.k,leaf.page),
  page:leaf.page,note:ed.ref[+ar],date:leaf.k==='q'?'2011':'2009',plain:ed.ref[+ar]+(ar?'، ':' · ')+p+'. '+leafLink(leaf.k,leaf.page)};
}
function asRIS(item){
 const fields=[['TY',item.kind],['TI',item.title],['AU',item.credit],['PY',item.date?.match(/^\d{4}/)?.[0]],
  ['DA',item.date?.length===10?item.date.split('-').join('/'):null],['SP',item.page],['N1',item.note],['UR',item.url],['ID','AS-'+item.code]];
 return fields.filter(([,v])=>v).map(([tag,v])=>tag+'  - '+String(v).replace(/[\r\n]/g,' ')).join('\r\n')+'\r\nER  - \r\n';
}
function catalogueView({ar,t,n,pick,btn,link,action,out}){
 const list=[...referenceIndex(ar).values()];
 return `<section class="researchList" id="citations">
  <div class="over">${t('Research tools','أدوات البحث')}</div>
  <h2>${t('Cite a source','استشهد بمادة')}</h2>
  <p>${t('Choose a record to copy a reference or save it to your shelf. Titles describing pictures, recordings and web pages are museum labels. Use the reading desk to cite a page or question.','افتح البطاقة لنسخ الإحالة أو حفظها على رفّك. أسماء الصور والتسجيلات وصفحات الويب عناوين وصفية من إعداد المتحف. وللإحالة إلى صفحة أو مسألة، افتح طاولة القراءة.')}</p>
  <div class="indexControls"><label>${icon('search')}<input type="search" id="lookUp" aria-label="${t('Filter the citations','تصفية الإحالات')}" placeholder="${t('Title or contributor','العنوان أو صاحب المادة')}" dir="auto"></label>
  <select id="collectionKind" aria-label="${t('Source type','نوع المصدر')}"><option value="">${t('All types','كل الأنواع')}</option>${groupsOfWorks.map((pair,i)=>`<option value="${i}">${pick(pair)}</option>`).join('')}</select>
  ${btn('exportRegister',icon('save')+t('Export RIS','تنزيل ملف RIS'),'action')}${action('library',t('Cite a page','إحالة إلى صفحة'))}</div>
  <p role="status" class="recordCount">${n(list.length)} ${t('records','بطاقة')}</p>
  <button data-do="resetRecords" type="button" hidden class="action">${t('Clear filters','إلغاء التصفية')}</button>
  ${groupsOfWorks.map((group,i)=>`<div class="recordGroup"><h3>${pick(group)}</h3>${list.filter(r=>r.group===i).map(r=>`<details data-collection="${r.code}" id="cite-${r.code}">
   <summary>${html(r.title)}<span dir="ltr">${html(r.date)}</span></summary>
   <p dir="auto">${html(r.plain.replace(r.url||'','')).replace(/[.، ]+$/,'')}</p><div class="refs">${link(r.route,t('In the museum','في المتحف'),'ref',r.fragment)}${r.url?out(r.url,t('Source','المصدر')):''}</div>
   ${sourceTools(r.code,{t,btn})}</details>`).join('')}</div>`).join('')}
 </section>`;
}

// Only published catalogue IDs appear in a shared fragment. No names, searches or files.
function isPublicMark(code){
 if(typeof code!=='string'||!/^[A-Za-z][A-Za-z0-9-]{0,28}$/.test(code))return false;
 if(referenceIndex(false).has(code))return true;
 return /^(?:d\d{1,3}|q\d{1,2}(?:-4\d\d)?)$/.test(code)&&leafCode(leafState(code))===code;
}
const visitKey=codes=>'visit_'+codes.join('_');
function readTrail(raw){
 if(typeof raw!=='string'||raw.length>180||!raw.startsWith('visit_'))return [];
 const codes=raw.slice(6).split('_');
 return codes.length<=5&&new Set(codes).size===codes.length&&codes.every(isPublicMark)?codes:[];
}
function datedTitle(s,ar,n){
 return s.page?(ar?'ص ':'p. ')+n(s.page):groupsOfWorks[s.group][+ar];
}
function orderedLink(codes,i,label,{ar,link},cls=''){
 const ref=citeRecord(codes[i],ar);
 return link(ref.route,label,cls,ref.fragment).replace('<a ',`<a data-walk="${visitKey(codes)}.${i}" `);
}
function pathInvitation({t,ar,n,count,btn,link,action,hash}){
 const codes=readTrail(hash),preset=['photo2','docmap','q3-437','verse1','d56'];
 const shared=codes.length?`<section class="postcard" id="${hash}">
   <div><div class="over">${t('A shared visit','دعوة إلى زيارة')}</div>
   <h2>${t('A path chosen for you','مسار اختير لك')}</h2>
   <p>${t('Visit these works in order or start where you like. You can add a work to your own shelf.','ابدأ من أي محطة تشاء، أو اتّبع الترتيب الذي اختير لك. يمكنك حفظ أيّ مادة على رفّك.')}</p>
   ${orderedLink(codes,0,t('Begin','ابدأ الزيارة')+icon('arrow'),{ar,link},'primary')}
   ${btn('postRoute',icon('share')+t('Share this trail','شارك هذا المسار'),'action')}</div>
   <ol>${codes.map((code,i)=>{
    const item=citeRecord(code,ar);
    return `<li>${orderedLink(codes,i,`<small>${count(i)}</small><span>${html(item.title)}<small>${datedTitle(item,ar,n)}</small></span>${icon('arrow')}`,{ar,link})}
     ${btn('shelve-'+code,icon('save')+t('Save','احفظ'),'markIt',t('Save or remove ','حفظ أو إزالة ')+item.title)}</li>`;
   }).join('')}</ol>
  </section>`:hash.startsWith('visit_')?`<p>${t('This trail is incomplete. The museum trails below remain available.','لم يكتمل رابط الزيارة. يمكنك اختيار أحد مسارات المتحف أدناه.')}</p>`:'';
 return {
   shared,
   composer:`<section class="planVisit" id="compose">
    <div>
     <div class="over">${t('From your shelf','من رفّك')}</div>
     <h2>${t('Send a visit','أهدِ زيارة')}</h2>
     <p>${t('Pick up to five works in the order you want someone to see them. The link includes only the works you pick. A recipient needs access to this museum.','اختر خمس مواد على الأكثر بالترتيب الذي تحبّ أن يراها به زائرك. لا يتضمّن الرابط إلا اختياراتك هنا. يحتاج من يستلم الرابط إلى إمكانية فتح هذه النسخة من المتحف.')}</p>
     ${action('library',t('Your saved works','محفوظاتك'),'shelf')}
     ${action('paths',t('Try a five-stop example','جرّب مسارًا من خمس محطات'),visitKey(preset))}
    </div>
    <div class="planPicks" hidden><div class="pickList"></div>
     <p class="pickCount" role="status"></p>
     <div class="sendBar">${btn('postSelection',icon('share')+t('Share','شارك'),'primary')}<a class="action previewVisit">${t('Preview','عاين المسار')}${icon('arrow')}</a>${btn('clearSelection',t('Clear selection','ألغِ الاختيار'),'action')}</div>
    </div>
    <noscript><ol id="${visitKey(preset)}">${preset.map(code=>{const x=citeRecord(code,ar);return '<li>'+link(x.route,html(x.title),'ref',x.fragment)+'</li>'}).join('')}</ol><p>${t('To create a trail, allow scripts and save works to your shelf.','لإنشاء مسار، فعّل البرمجة واحفظ بعض المواد على رفّك.')}</p></noscript>
   </section>`
 };
}
function itineraryBar({ar,t,n,link},trail){
 if(!trail||typeof trail!=='string')return '';
 const [key,i]=trail.split('.'),codes=readTrail(key),j=Number(i);
 if(!Number.isInteger(j)||!codes[j])return '';
 const c={ar,link};
 return `<nav class="tripBar" aria-label="${t('Shared trail','مسار مشترك')}">
   ${link('paths',t('Trail','المسار')+'　'+n(j+1)+' / '+n(codes.length),'tripAll',key)}
   ${j?orderedLink(codes,j-1,icon('back')+t('Previous','السابق'),c):''}
   ${j+1<codes.length?orderedLink(codes,j+1,t('Next','التالي')+icon('arrow'),c):link('homecoming',t('Finish','الختام')+icon('arrow'))}
 </nav>`;
}
