// Editorial notes and object records are shared by the page generator and the visitor.
const press = 'exhibit/objects/';
const records = [
 {id:'name',image:press+'name.png',small:press+'name.png',folio:432,
  title:['The Sheikh’s name','اسم الشيخ'],material:['Appendix V · printed heading','عنوان الملحق الخامس في المطبوع'],
  literal:'مسائل عن عامر بن سليمان خلفان الشعيبي',
  gloss:['Questions answered by Amer bin Sulaiman Khalfan Al Shuaibi.','عنوان المسائل كما طُبع في مستهلّ الملحق.'],
  note:['Read the names in red. In this heading, Sulaiman is followed directly by Khalfan. The family account includes another “bin” between them. Both forms are retained in the museum, each in its own context.','اقرأ الأسماء في السطر الأحمر. يتلو اسمَ سليمان في العنوان اسمُ خلفان مباشرة. وفي رواية الأسرة تَرِد «بن» بين الاسمين. أبقينا كل صيغة في سياقها.'],
  origin:['Ziyadat Abi Said al-Kudami · vol. IV · 2011','زيادات أبي سعيد الكدمي · الجزء الرابع · ٢٠١١م'],
  link:'genealogy',target:'lineage-text',cta:['Compare the family account','قارن برواية الأسرة']},
 {id:'map',image:'assets/maps/pemba.webp',small:'assets/maps/pemba-small.webp',
  title:['The Pemba survey','خريطة بيمبا'],material:['British Library · 1911–1912','المكتبة البريطانية · ١٩١١–١٩١٢'],
  literal:'WETI',gloss:['Wete, on the west coast of Pemba.','ويتة، على الساحل الغربي لجزيرة بيمبا.'],
  note:['Look just to the right of the coast at the blue line. The letters WETI identify the town. This sheet was surveyed after the Sheikh’s death. It cannot tell us which way he sailed, or where his court stood.','عند الخطّ الأزرق، إلى يمين الساحل بقليل، تظهر حروف اسم البلدة. يعود المسح إلى ما بعد وفاة الشيخ. ويبقى مسار الرحلة وموضع مجلس القضاء غير معلومين.'],
  origin:['British Library · WOOS/10/1','المكتبة البريطانية · WOOS/10/1'],link:'pemba',target:'compare-maps',cta:['Compare with the modern atlas','قارن بالأطلس المعاصر']},
 {id:'plate',image:'assets/images/weti1909.webp',small:'assets/images/weti1909-sm.webp',
  title:['Wete in print','ويتة في كتاب'],material:['Smithsonian Libraries · 1909','مكتبات سميثسونيان · ١٩٠٩'],
  literal:'WETI, PEMBA ISLAND.',gloss:['Wete, Pemba Island.','ويتة، جزيرة بيمبا.'],
  note:['The same spelling appears beneath these photographs. The upper caption gives 1897. The lower one describes a consecration in November 1907. The book appeared in 1909. The inset portrait shows the Rev. Canon Sir John Key.','يتكرّر رسم الاسم تحت الصورتين. يحمل التعليق العلوي سنة ١٨٩٧ ويذكر السفلي تدشين الكنيسة في نوفمبر ١٩٠٧. صدر الكتاب عام ١٩٠٩. الصورة الشخصية للقس جون كي.'],
  origin:['A. E. M. Anderson-Morshead · London, 1909','أندرسون مورسهد · لندن، ١٩٠٩'],link:'weti',target:'',cta:['Examine the book plate','تأمّل صفحة الكتاب']},
 {id:'reply',image:press+'reply.png',small:press+'reply.png',folio:437,
  title:['The judge’s reply','جواب القاضي'],material:['Question III · printed extract','المسألة الثالثة · مقتطف مطبوع'],
  literal:'أبرد على القلب، وأثلج للصدر، وأسكن للنفس',
  gloss:['A freer reading in English would be “more comforting to the heart, more reassuring, more restful for the soul.”','يصف الشيخ ما يجده المشتري من طمأنينة إذا أوصل النفقة إلى مستحقّيها.'],
  note:['The question begins on page 436. The answer on the next page moves from trust in the agent to the buyer’s peace of mind. This short phrase is set in type in the 2011 edition.','يبدأ السؤال في الصفحة ٤٣٦. وفي الصفحة التالية ينتقل الجواب من أمانة الوكيل إلى اطمئنان المشتري. يظهر هذا المقطع بحروف الطباعة في طبعة ٢٠١١.'],
  origin:['Ziyadat Abi Said al-Kudami · vol. IV · 2011','زيادات أبي سعيد الكدمي · الجزء الرابع · ٢٠١١م'],link:'jurisprudence',target:'law-2',cta:['Read the case','اقرأ المسألة وجوابها']}
];
const printedLink=folio=>catalogue.questions[0].url.replace(/#page=\d+$/,'#page='+(folio+1));
const recordSource=r=>r.folio?printedLink(r.folio):catalogue.urls[r.id];
const sheetMarks = {
 plate:[
  ['weti',.526,.95,4.1,'WETI, PEMBA ISLAND.',['The place is printed below both photographs.','اسم المكان مطبوع تحت الصورتين.']],
  ['first',.538,.469,3.45,'1897',['The date is part of the first caption.','التاريخ جزء من التعليق الأول.']],
  ['church',.544,.926,2.6,'1907',['The caption dates the consecration. The date of the photograph remains open.','يؤرّخ التعليق التدشين، ويبقى تاريخ التصوير غير معلوم.']]
 ]
};
// These identifiers refer to the videos as published by the Diwan channel.
// Nothing from YouTube is requested before a visitor opens the player.
const performances=[
 [124,'rOrmBeL8Npc','2020-12-09',86],[90,'NI_-Tge_0og','2025-02-01',360],
 [94,'pbtAccAZAuo','2021-02-24',302],[102,'A5Qs0yYz8d0','2021-01-07',318],
 [113,'UcQ2oEXpAQE','2021-02-20',267],[126,'KcEXP7rTiMg','2020-12-30',150],
 [58,'M58_RFhwWo0','2020-12-23',192]
].map(([page,id,published,seconds])=>({...catalogue.poems.find(p=>Number(p.page)===page),page,id,published,seconds}));
// The publication day is shown in Muscat time, not the performance date.
const publishedOn=(p,ar)=>{
 const month=+p.published.slice(5,7),day=+p.published.slice(-2),year=p.published.slice(0,4);
 const name=(ar?'يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر':'January February March April May June July August September October November December').split(' ')[month-1];
 const stamp=(ar?'نُشر في ':'Published ')+day+' '+name+' '+year;
 return '<time datetime="'+p.published+'">'+(ar?stamp.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):stamp)+'</time>';
};
const caseTitle=['Who should receive the price of the sheep?','لمن يدفع المشتري ثمن الأغنام؟'];
const answerText=[
 ['The reply distinguishes two cases. If the agent is trustworthy, the buyer may buy from him and pay him directly. If he is untrustworthy, the safer course is to avoid the transaction. If the buyer has already bought at the public sale and paid such an agent, the reply says the buyer remains responsible until he knows that the money has reached its proper use.','يفرّق الجواب بين حالين. إن كان الوكيل ثقة جاز الشراء منه ودفع الثمن إليه. وإن كان غير ثقة فترك التعامل معه أسلم. فإن اشترى المشتري منه بالنداء وسلّمه الثمن، بقيت التبعة على المشتري حتى يعلم أن المال وُضع في موضعه.'],
 ['The Sheikh closes with the possibility of the buyer himself providing for the dependants entitled to support from the missing man’s property. He describes the reassurance this would bring.','ويختم الشيخ بذكر ما يبعث الطمأنينة في نفس المشتري إن استطاع أن يتولّى بنفسه الإنفاق على مَن تلزم نفقتهم من مال المفقود.']
];
const topicWords = {
 'jurisprudence#law-2':'الأغنام اغنام الأغنام الغنم غنم أغنامه الماشية the sheep flock missing family his family man question lost absent dependants dependents a buyer the judge reply price of livestock sheep sale مال الغائب بيع الوكيل أسرة الغائب مال المفقود نفقة النفقة عيال ثمن الأغنام قضية الغنم المفقود زوجة عيال الثالثة السؤال الثالث عائلة الغائب جواب القاضي مسألة الأغنام مواشي 436 437',
 'pemba#wete':'ويته ويتة Wete Weti ويتي ويتيه بيمبا Pemba الخريطة historical map',
 'poetry#excerpt-nizwa':'ريح الكوس الكوس الأشخرة شعر نشيد المحبين المحبّين المطوع wind Al Kaws song of the lovers Al Ashkharah',
 'chapter-5#dates':'وفاة الشيخ الوفاة وفاة تاريخ الموت توفي تقييد خط يد 1908 1909 1896 1317 1326 1327 death manuscript date',
 'genealogy#lineage-text':'Amir Amer Alshuaibi Al Shuaibi al-shuaybi al-shu’aibi الشعيبي الشعيبى بن خلفان نسب العائلة',
 'biography':'الشيخ عامر بن سليمان بن خلفان الشعيبي سيرة الشيخ المطوع حلفا حلفاء Alshuaibi Amir Amer biographical timeline',
 'atlas#place-kishkash':'كشكاش كشكش كيشكاش kishkash keshkash',
 'tour':'الجولة الصوتية سماع صوت audio listen guide English Arabic narrator',
 'recordings':'recordings ديوان تسجيلات قناة الأسرة شلات قصائد أناشيد الأناشيد ألحان إنشاد انشاد performances songs music family channel'
};
const mediaTitle=(p,ar)=>p.title[+ar]+(p.page===58?(ar?' · الجزء الثاني':' · Part II'):'');
function collections(ui){
 const {ar,t,pick,link,btn,round,ref,refs,out,n,count,title,pageHead,action,hash}=ui;
 const entry=(d,mode=false)=>{
   const printed=d.folio, lang=printed?'ar':'en', trans=pick(d.gloss);
   return `<div class="objectText"><div class="over">${pick(d.material)}</div>
   <h2>${pick(d.title)}</h2><div class="extract">
    <small>${printed?t('Printed text','من المطبوع'):t('Inscription','كما ورد في المصدر')}</small>
    <blockquote lang="${lang}" dir="${printed?'rtl':'ltr'}">${d.literal}</blockquote><p>${trans}</p>
   </div><p>${pick(d.note)}</p>
   ${mode?'':`<div class="actions">${btn('look-'+d.id,icon('fit')+t('Examine','تكبير'),'primary')}${!printed?btn('find-'+d.id,icon('plus')+t('Find WETI','اعثر على ويتة'),'action'):''}</div>`}
   <div class="objectSource"><span>${pick(d.origin)}</span>
   ${out(recordSource(d),printed?t('Printed page ','ص ')+n(d.folio)+' · PDF '+n(d.folio+1):t('Source & rights','المصدر والحقوق'))}
   ${printed?`<small>${t('Detail of the printed edition. The Sheikh’s handwriting has not been established.','تفصيل من الطبعة المنشورة، ولا يثبت أنّ الأصل بخطّ الشيخ.')}</small>`:''}</div>
   ${btn('citeObject-doc'+d.id,icon('copy')+t('Copy citation','نسخ الإحالة'),'citeBtn')}
   ${mode?'':action(d.link,pick(d.cta),d.target)}</div>`;
 };
 function documents(){
  const active=Math.max(0,records.findIndex(r=>'sheet-'+r.id===hash));
  const tabs=records.map((r,i)=>link('documents',`<span>${count(i)}</span> ${pick(r.title)}`,'shelfTab'+(active===i?' on':''),'sheet-'+r.id)).join('');
  return `<div class="cabinet"><div class="cabinetHead"><h1>${t('Document gallery','قاعة الوثائق')}</h1><nav aria-label="${t('Objects','المعروضات')}">${tabs}</nav></div>
   ${records.map((d,i)=>`<section class="caseFile ${active===i?'selected':''}" id="sheet-${d.id}">
    <div class="caseMount ${d.folio?'folio':'parchment'}">
     <a data-look="${d.id}" class="objectFace" href="${d.image}" aria-label="${t('Enlarge','تكبير')+' · '+pick(d.title)}"><img src="${d.small}" loading="${i===active?'eager':'lazy'}" alt="${d.folio?d.literal:pick(d.title)}"><span class="round">${icon('fit')}</span></a>
     <div class="engraving">${d.folio?t('Printed page ','الصفحة المطبوعة ')+n(d.folio):d.id==='map'?'WOOS/10/1':t('London · 1909','لندن · ١٩٠٩')}</div>
    </div>${entry(d)}
   </section>`).join('')}
   <div class="caseEnd">${link('documents',icon('back')+t('Previous object','المعروض السابق'),'action','sheet-'+records[(active+3)%4].id)}<span dir="ltr">${count(active)} / ${n(4)}</span>${link('documents',t('Next object','المعروض التالي')+icon('arrow'),'action','sheet-'+records[(active+1)%4].id)}</div>
  </div>`;
 }
 function reply(){
   const d=records[3];
   return `<div class="replyText"><small>${t('Museum reading of a historical answer','قراءة المتحف لجواب تاريخي')}</small>
    <p>${pick(answerText[0])}</p><p>${pick(answerText[1])}</p>
    <a href="${d.image}" class="linePrint" data-look="reply"><img src="${d.image}" lang="ar" alt="${d.literal}">${icon('fit')}</a>
    <small>${t('Words from the printed reply · p. 437','من ألفاظ الجواب المطبوع · ص ٤٣٧')}</small>
    <div class="refs">${out(printedLink(436),t('Question · p. 436','السؤال · ص ٤٣٦'))}${out(printedLink(437),t('Reply · p. 437','الجواب · ص ٤٣٧'))}</div></div>`;
 }
 function dates(){
   return `<div class="twoDates"><div><b>${n(1908)}</b><p>${t('The entry for his teacher in the Dictionary of Omani Judges (vol. II, p. 58) dates Amer’s death to this year. Al Shabiba and Al-Araimi both give July 1908. The museum follows this reading.','في ترجمة معلّمه في «معجم القضاة العمانيين» (ج٢، ص ٥٨) جاء بعد اسم عامر تاريخ وفاته سنة ١٣٢٦هـ / ١٩٠٨م. وتذكر الشبيبة والعريمي شهر يوليو من تلك السنة. وهي الرواية التي يرجّحها المتحف.')}</p>
   <div class="refs">${out(teacherEntry,t('Teacher · p. 58','المعلّم · ص ٥٨'))}${out(familySourceURL,t('Al Shabiba','الشبيبة'))}${ref('atheer')}</div></div>
    <div><b>${n(1909)}</b><p>${t('In the same volume, Amer’s own entry on page 28 gives a different year. This date also appears in al-Saadi’s dictionary of jurists.','وفي الجزء نفسه، تذكر ترجمة الشيخ عامر في الصفحة ٢٨ سنة ١٣٢٧هـ / ١٩٠٩م. وتَرِد هذه السنة أيضًا في «معجم الفقهاء والمتكلمين الإباضية» للسعدي.')}</p><div class="refs">${out(judgesEntry,t('Amer · p. 28','عامر · ص ٢٨'))}${out('https://pdf.ibadi.net/1727/01.pdf#page=549',t('Jurists · p. 222','الفقهاء · ص ٢٢٢'))}</div></div></div>
    <p>${t('Page 17 of the 2009 Diwan reports an earlier year. It pairs 1317 AH with 1896 CE. These years do not correspond. We leave the printed dates as they stand.','وتنقل مقدّمة الديوان في طبعة ٢٠٠٩م تاريخًا أسبق. تجمع الصفحة ١٧ بين ١٣١٧هـ و١٨٩٦م، وهما تاريخان لا يتوافقان. نقلناهما كما طُبعا.')}</p>
    ${action('library',t('Read the introduction · p. 17','راجع المقدّمة · ص ١٧'),'d17')}
    <p>${t('Al-Araimi reproduces a handwritten note in Atheer. Its manuscript is not held here.','نشر العريمي في أثير صورة تقييد بخط اليد. لا يحتفظ المتحف بأصل المخطوطة.')}</p>${out(catalogue.urls.atheer,t('See the note in Atheer','شاهد التقييد في أثير'))}`;
 }
 // Keep the family text intact. The two readings are editorial glosses.
 function wind(){
   const lines=catalogue.verses[1].split('<br>');
   const layers=[
    [t('A call to the wind','نداء الريح'),t('Listen for “yā” at the very beginning. The poet addresses the Kaws wind by name. The first place we hear is Al Ashkharah, on the Omani coast.','يبدأ الشاعر بحرف نداء «يا». ويخاطب ريح الكوس كما لو كانت تسمعه. أوّل ما يسمّيه من البلاد هو الأشخرة على الساحل العُماني.')],
    [t('A message to carry','رسالة إلى المحبّين'),t('The wind becomes a messenger. If it finds the loved ones asleep, the poet asks it to call out to them. The place where he composed the verse remains open.','صارت الريح رسولًا. يتخيّل الشاعر أنها قد تجد المحبّين نيامًا، فيطلب منها أن تناديهم. ما نقرؤه هنا أمنية الشاعر، ولا ندري أين كان حين قالها.')]
   ];
   return `<div class="stanza"><blockquote lang="ar" dir="rtl">${layers.map((_,i)=>'<span data-couplet="'+i+'">'+lines.slice(2*i,2*i+2).join('<br>')+'</span>').join('')}</blockquote>
    <div class="readingSteps" role="group" aria-label="${t('Explore the verse','تأمّل الأبيات')}">${layers.map(([label],i)=>btn('verse-'+i,label,'pill')).join('')}</div>
    <div class="gloss" aria-live="polite">${layers.map(([,meaning],i)=>'<p data-gloss="'+i+'">'+meaning+'</p>').join('')}</div></div>
    ${sourceTools('verse1',ui)}
    <div class="refs">${ref('nizwa')}${out('https://lib.ibadi.net/books/2443/p/122',t('Lines in the Diwan · p. 122','موضع الأبيات في الديوان · ص ١٢٢'))}</div>
    <div class="actions">${action('poetry',t('Read both excerpts','اقرأ المقطوعتين'),'excerpt-nizwa')}</div>`;
 }
 function chapterPiece(i){
   const path=(d,name)=>link('documents',icon('fit')+name,'action','sheet-'+d);
   const fold=(id,label,content)=>`<details class="encounter" id="${id}"><summary>${label}</summary><div class="revealed">${content}</div></details>`;
   switch(i){
    case 0:return fold('first-name',t('His name on the printed page','اسمه في المطبوع'),`<a class="linePrint" href="${records[0].image}" data-look="name"><img src="${records[0].image}" alt="${records[0].literal}" lang="ar">${icon('fit')}</a><p>${pick(records[0].note)}</p>${path('name',t('Read the heading','اقرأ العنوان في قاعة الوثائق'))}`);
    case 1:return `<div class="clue">${btn('find-map',icon('plus')+t('Find WETI on the survey','اعثر على ويتة في الخريطة'),'action')}${path('plate',t('WETI in print','ويتة في كتاب'))}</div>`;
    case 2:return fold('answer',t('How did the judge reply?','كيف أجاب الشيخ؟'),reply()+path('reply',t('Examine the printed line','افحص السطر في قاعة الوثائق')));
    case 3:return fold('wind',t('Follow the wind through the verse','تتبّع الريح في الأبيات'),wind());
    case 4:return fold('dates',t('Why do the dates differ?','لماذا اختلف تاريخ الوفاة؟'),dates());
   }
 }
 // The current recording owns the fragment. Assigning the same URL to a
 // list entry before hydration could briefly scroll past the player. With
 // scripting disabled, other links should land on their actual source pair.
 function recordings(){
   const current=performances.find(p=>'track-'+p.page===hash)||performances[0];
   return `<div class="listenHead">${pageHead(t('The family’s Diwan channel','قناة الديوان العائلية'),t('Poetry in performance','صوت القصيدة'),t('Seven recordings paired with pages in the Diwan. Select a title, then open the original player.','سبعة تسجيلات تقابلها صفحات من الديوان. اختر نشيدًا ثم افتح مشغّل القناة.'))}</div>
    <div class="listeningRoom">
     <section class="musicStand" id="track-${current.page}"><div class="stageVideo">
      <div class="etching">${illustration(current.page===124?1:3)}</div><h2>${pick(current.title)}</h2>
      ${ar?'':'<p dir="rtl" lang="ar">'+current.title[1]+'</p>'}
      ${current.page===58?'<small>'+t('Part II','الجزء الثاني')+'</small>':''}
      ${btn('video-'+current.page,icon('play')+t('Open YouTube player','افتح مشغّل يوتيوب'),'primary')}
     </div>
     <div class="editionInfo">${publishedOn(current,ar)} <span dir="ltr">${timer(current.seconds)}</span></div>
     <div class="videoLinks">${out('https://www.youtube.com/watch?v='+current.id,t('Watch on YouTube','شاهد على يوتيوب'))}${out(current.url,t('Read in the Diwan · p. ','اقرأ في الديوان · ص ')+n(current.page))}</div>
     <p class="privacy">${t('The channel supplies the performances. Opening its player connects to YouTube and pauses the museum soundtrack. The channel does not identify the singer or the performance date in the video description.','من قناة الديوان. لم يرد اسم المؤدّي أو تاريخ الأداء في وصف التسجيل. عند فتح المشغّل يتصل المتصفح بيوتيوب ويتوقّف صوت المتحف مؤقتًا.')}</p>${ref('family')}${action('library',t('On the reading desk','على طاولة القراءة'),'d'+current.page)}${sourceTools('track'+current.page,{btn,t})}</section>
     <nav class="takes" aria-label="${t('Recordings','التسجيلات')}">${performances.map((p,i)=>link('recordings',`<small>${count(i)}</small><span>${mediaTitle(p,ar)}</span><small>${t('p. ','ص ')}${n(p.page)}</small>${icon('audio')}`,'take'+(current===p?' on':''),'track-'+p.page)).join('')}</nav>
    </div>
    <noscript><style>.takes{display:none}</style><div class="plainAudio">${performances.map(p=>'<article'+(p===current?'':' id="track-'+p.page+'"')+'><h2>'+mediaTitle(p,ar)+'</h2>'+out('https://www.youtube.com/watch?v='+p.id,t('On YouTube','على يوتيوب'))+'　'+out(p.url,t('Page ','صفحة ')+n(p.page))+'</article>').join('')}</div></noscript>
    ${action('family',t('More voices from the family channel','مزيد من أصوات قناة الديوان'),'listening')}${action('poetry',t('Return to the Diwan','العودة إلى الديوان'))}`;
 }
 return {documents,recordings,chapterPiece,reply,entry};
}


// Four marginal readings. Keep the inherited text intact, including every space
// and diacritic. The snippets from the printed edition identify readings only.
const windWords=[
 ['يا',['A voice turned towards the sea','نداء إلى البحر'],['In the family text, “yā” stands on its own. The editor prints it joined to the name of the wind on pp. 21 and 26. In the song on p. 122, an initial “wa” carries the call on from the preceding lines.','استقلّت «يا» في نصّ الأسرة. وُصلت باسم الريح في الصفحتين ٢١ و٢٦ من الديوان. وفي النشيد على الصفحة ١٢٢ تقدّمتها واو، فكأنّ النداء يأتي على نَفَس ما قبله.'],[21,26,122]],
 ['ورثمين',['The first drops','أوّل المطر'],['The editor hears the beginning of rain in this word. Picture the moisture left between stones. The poet gives his messenger a way through the mountains.','يربط المحقّق اللفظة بالطلّ وأوّل المطر. تخيّل بللًا خفيفًا يتركه الهواء بين الحجارة. كأنّ الشاعر يفتح لرسوله دربًا بين الجبال.'],[26,122]],
 ['إلى',['Just before sleep','على حافّة النوم'],['The third half-line begins with “idhā” on p. 21, with “ilā” on pp. 26 and 122. The family text also has “ilā”. In the editor’s note, the people the wind may find are still drifting off to sleep.','تبدأ العبارة في الصفحة ٢١ بلفظ «اذا»، وفي الصفحتين ٢٦ و١٢٢ بلفظ «إلى»، كما في رواية الأسرة. وعن «غفاي» يشرح المحقّق أنهم في أوّل النعاس، قبل أن يستغرقوا في النوم.'],[21,26,122]],
 ['زقري',['A call almost unheard','صوتٌ يكاد يخفى'],['How softly can a wind call? The editor describes a voice slowed and softened so that those who would reproach the lovers might not hear. Return to the first word and try reading the lines again in that voice.','كيف تُنادي الريح برفق؟ يشرح المحقّق أنّ الشاعر يريد لصوتها أن يتمهّل ويتذلّل حتى لا يشعر به العاذلون. عُد إلى أوّل النداء وجرّب أن تقرأه بهذا الصوت.'],[26,122]]
];
function closeReading({ar,t,pick,n,action,link,btn,ref,out}){
 const poem=catalogue.verses[1].split('<br>').map((line,i)=>{
  const word=windWords[i][0];
  if(!line.startsWith(word+' '))throw Error('Check the text of the Kaws verse');
  return `<span><a data-ink="${i}" href="#margin-${i}" aria-controls="margin-${i}">${word}</a>${line.slice(word.length)}</span>`;
 }).join('');
 const flourish=`<svg viewBox="0 0 440 88" preserveAspectRatio="none" class="mist" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".75">${Array.from({length:12},(_,i)=>`<path d="M-6 ${44+i*3} Q64 ${12+i*4} 141 ${40+i} T268 ${32+i*2} C347 ${6+i*5} 397 ${72-i*3} 452 ${35+i*2}"/>`).join('')}</svg>`;
 const set=[['21','يالكوس','اذا'],['26','يالكوس','إلى'],['122','ويالكوس','إلى']];
 return `<section class="windLeaf" id="excerpt-nizwa">
  <div class="poemSide" id="one-word">
   <div class="over">${t('Song of the Lovers　/　Family wording','نشيد المحبّين　/　برواية الأسرة')}</div>
   <h2>${t('A message for the wind','رسالةٌ تحملها الريح')}</h2>
   <p>${t('Choose a marked word to follow the editor’s notes.','اختر كلمةً تحتها خط لتقرأ في حواشي الديوان.')}</p>
   <blockquote dir="rtl" lang="ar">${poem}</blockquote>
   ${ar?'':`<p>Amer calls on the Kaws wind from Al Ashkharah and asks it to rouse the beloved.</p>`}
   <div class="refs">${ref('nizwa')}${link('atlas',t('Al Ashkharah','الأشخرة'),'ref','places-in-verse')}</div>${sourceTools('verse1',{btn,t})}
  </div>
  <div class="marginNotes">
   <div aria-live="polite" aria-atomic="true">
    ${windWords.map(([word,name,copy,pages],i)=>`<article id="margin-${i}">
      <div class="folioTop"><span>${t('Museum reading · Diwan, 2009','قراءة المتحف · ديوان ٢٠٠٩')}</span><bdi>${n(i+1)} / ${n(4)}</bdi></div>
      <div lang="ar" dir="rtl" class="inkWord">${word}</div>${flourish}
      <h3>${pick(name)}</h3>
      <p>${pick(copy)}</p>
      <div class="marginCites">${pages.map(x=>out(leafLink('d',x),t('p. ','ص ')+n(x))).join('')}</div></article>`).join('')}
   </div>
   <div class="marginPager" hidden>${btn('inkBack',icon('back')+t('Previous','السابق'),'backLink')}${btn('inkNext',t('Next word','الكلمة التالية')+icon('arrow'),'backLink')}</div>
  </div></section>
  <details class="variantsTable" id="variants">
   <summary>${t('Three appearances in a single edition','ثلاثة مواضع في طبعة واحدة')}</summary>
   <p>${t('Compare the opening and the start of the third half-line. These short readings follow the printed spelling, without vocalisation. They do not establish a preferred version.','قارن أوّل النداء وبداية الشطر الثالث. أثبتنا الكلمات القصيرة هنا برسمها في المطبوع دون ضبط، ولا نرجّح روايةً على أخرى.')}</p>
   <table><thead><tr><th scope="col">${t('Diwan','الديوان')}</th><th scope="col">${t('Call','النداء')}</th><th scope="col">${t('Third half-line','الشطر الثالث')}</th></tr></thead>
    <tbody>${set.map(([pg,a,b])=>`<tr><th scope="row">${out(leafLink('d',pg),t('p. ','ص ')+n(pg))}</th><td lang="ar" dir="rtl">${a}</td><td lang="ar" dir="rtl">${b}</td></tr>`).join('')}</tbody></table>
   ${action('library',t('Read at the library desk','افتح طاولة القراءة'),'d122')}
  </details>`;
}
function mountWords({main,on,section}){
 const words=Array.from(main.querySelectorAll('[data-ink]')),notes=Array.from(main.querySelectorAll('.marginNotes article'));
 if(!words.length)return;
 const page=main.querySelector('.marginPager'),sheet=main.querySelector('.marginNotes');
 let chosen=Number(section.match(/^margin-([0-3])$/)?.[1]??history.state?.windWord??1);
 function select(i,reveal){
  chosen=i;
  notes.forEach((note,j)=>{note.hidden=i!==j;words[j].setAttribute('aria-current',String(i===j))});
  if(reveal){
   history.replaceState({...history.state,windWord:chosen},'');
   const box=sheet.getBoundingClientRect();
   if((box.bottom>innerHeight&&box.top>innerHeight*.3)||box.top<0)sheet.scrollIntoView({block:box.height>innerHeight?'start':'center'});
  }
 }
 page.hidden=false;select(chosen,false);
 for(const w of words)on(w,'click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();select(+w.dataset.ink,true);
 });
 on(page,'click',e=>{
  const op=e.target.closest('button')?.dataset.do;
  if(op)select((chosen+(op==='inkNext'?1:3))%4,true);
 });
}
