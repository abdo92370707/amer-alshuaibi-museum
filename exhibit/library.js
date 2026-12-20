// All catalogue terms, translations and introductions are museum editorial work.
// Full facsimiles remain with the library. Visitors can open their own copies.
const editions={
 d:{first:1,last:176,title:['The Diwan','الديوان'],ref:['Amer bin Sulaiman Al Shuaibi, Diwan, ed. Muhammad bin Hamad al-Masruri, Muscat, Ministry of Heritage and Culture, 2009','عامر بن سليمان الشعيبي، الديوان، تحقيق محمد بن حمد المسروري، مسقط، وزارة التراث والثقافة، ٢٠٠٩م']},
 q:{first:432,last:447,title:['The replies','الأجوبة'],ref:['Amer Al Shuaibi, replies in Ziyadat Abi Said al-Kudami, vol. IV, appendix V, 2011','عامر الشعيبي، مسائل في زيادات أبي سعيد الكدمي، الجزء الرابع، الملحق الخامس، ٢٠١١م']}
};
const leafLink=(v,p)=>'https://lib.ibadi.net/books/'+(v==='d'?'2443/p/'+p:'1718/p/'+(1839+Number(p)));
const facsimile=(v,p)=>'https://pdf.ibadi.net/'+(v==='d'?'2443/00':'1718/04')+'.pdf#page='+p;
const deskIndex=[
 ...readingNotes.chapters.map(([p,...name])=>({k:'d',id:'d'+p,p,name,kind:'other'})),
 ...readingNotes.songs.map(([p,end,...desc],i)=>({k:'d',id:'d'+p,p,end,name:catalogue.poems[i].title,desc,kind:'song'})),
 ...readingNotes.questions.map(([p,reply,end,...desc],i)=>({k:'q',id:'q'+(i+1),p,reply,end,name:catalogue.questions[i].title,desc,kind:'reply',number:i+1}))
].sort((a,b)=>a.p-b.p);
const readerContexts={
 11:['The editor weighs the memories of relatives against printed accounts. He explains why approximate dates deserve care.','يوازن المحقّق بين رواية الأقارب وما في المطبوعات. تأمّل كيف يتحفّظ في إثبات التواريخ.'],
 15:['One account tells of a father returning after such a long absence that his daughter did not recognise him. The editor presents it as a story in circulation.','من روايات العودة أن ابنة الشاعر لم تعرف أباها لطول غيابه. اقرأ كيف قدّم المحقّق هذه الحكاية بصفتها رواية متداولة.'],
 17:['The printed account pairs 1317 AH with 1896 CE. These dates do not correspond. Below them, a pupil mourns his teacher with the image of a grower who died before the harvest. The elegy continues through page 19.','تجمع الصفحة بين ١٣١٧هـ و١٨٩٦م، وهما تاريخان لا يتوافقان. وتحت خبر الوفاة يرثي تلميذٌ معلّمه بصورة غارسٍ أدركه الموت قبل أن يجني الثمر. تمتدّ المرثية حتى ص ١٩.'],
 21:['The editor returns to the Kaws wind in a discussion of longing. Follow the lines through the selections and the complete song.','يَرِد نداء الكوس في سياق حديث المحقّق عن الحنين. تتبّع الأبيات نفسها في المختارات ثمّ في النشيد.'],
 25:['The Kaws passage appears on the following page. Compare the context around it with the full song on pages 121–123.','يَرِد نداء الكوس في الصفحة التالية. قارِن ما يحيط به من أبيات بموضعه في النشيد في الصفحات ١٢١–١٢٣.'],
 49:['A discussion of coffee brings together Aden, East Africa and the Omani cup. Turn to the song on page 94.','في الحديث عن البنّ تجتمع عدن وشرق أفريقيا وفنجان القهوة في عُمان. انتقل منه إلى النشيد في الصفحة ٩٤.'],
 56:['The 2009 edition reprints a preface signed by the Sheikh’s grandson, Sultan bin Said bin Amer. He describes seeking out the people who remembered the poems.','تُعيد هذه الطبعة نشر مقدّمة وقّعها حفيد الشيخ سلطان بن سعيد بن عامر. يروي فيها كيف تتبّع الشعر عند الرواة والحفّاظ.'],
 150:['Amer bin Said al-Hajri sent this poem from Bidiyah to Al Shuaibi. The introductory note describes the poet imagining his friend’s longing for the valley.','بعث عامر بن سعيد الحجري من بدية بهذه القصيدة إلى صديقه الشعيبي. يشرح التقديم كيف تخيّل الحجري حنين صديقه إلى الوادي.'],
 152:['Al Shuaibi’s reply travelled from Zanzibar to Oman in the same metre and rhyme. Compare the opening with al-Hajri’s on page 150.','بعث الشعيبي جوابه من زنجبار إلى عُمان على وزن قصيدة الحجري وقافيتها. قارن المطلعَين هنا وفي الصفحة ١٥٠.'],
 173:['The table and the headings differ in places. This guide follows the titles printed on the song pages themselves.','تختلف بعض العناوين في الفهرس عمّا في المتن. اتّبع دليل المتحف عناوين الأناشيد المطبوعة في مواضعها.']
};
function leafState(raw=''){
 const specific=raw.match(/^q(\d{1,2})-(4\d\d)$/);
 if(specific){
   const q=deskIndex.find(x=>x.id==='q'+specific[1]);
   if(q&&+specific[2]>=q.p&&+specific[2]<=q.end)return{...q,page:+specific[2]};
 }
 let found=deskIndex.find(x=>x.id===raw);
 if(found)return{...found,page:found.p};
 let page=Number(raw.match(/^d(\d{1,3})$/)?.[1]||raw.match(/^r(4\d\d)$/)?.[1]||0);
 const k=raw.startsWith('r')?'q':'d',ed=editions[k];
 if(page<ed.first||page>ed.last)return leafState('d56');
 const entries=deskIndex.filter(x=>x.k===k&&x.p<=page);
 found=entries.find(x=>x.p===page)||entries.at(-1);
 return {...found,page};
}
const leafCode=o=>o.k==='q'?(o.p===o.page?o.id:o.id+'-'+o.page):'d'+o.page;
function deskView(ctx){
 const {hash,pick,ar,t,n,btn,link,out,ref,refs,action,title,round}=ctx;
 const cur=leafState(hash);
 const pfx=t('p. ','ص ');
 const jump=(id,name,cls='')=>link('library',name,'deskJump '+cls,id).replace('<a ',`<a data-leaf="${id}" `);
 const word=(s)=>s.name[+ar];
 const pageLabel=page=>pfx+n(page);
 function panel(s){
  const ed=editions[s.k],q=s.k==='q',here=s.page;
  const song=performances.find(x=>x.page===s.p&&!q);
  const voice=!q&&familyFilms.find(f=>f.page===s.p);
  const where=deskIndex.filter(row=>row.k===s.k&&row.p<=here&&row.end>=here&&row.id!==s.id);
  const desc=s.desc||readerContexts[s.p];
  const sameVerse=[21,25,121].includes(s.p);
  const code=leafCode(s);
  return `<div class="leafHead"><span>${pick(ed.title)} · ${n(q?2011:2009)}</span><bdi>${pageLabel(here)}</bdi></div>
    <div class="leafBody">
      ${q?'<div class="band">'+t('Question ','المسألة ')+n(s.number)+'</div>':illustration(s.kind==='song'?3:4)}
      <h2>${word(s)}</h2>${!ar?'<p class="arabicTitle" lang="ar" dir="rtl">'+s.name[1]+'</p>':''}
      ${desc?'':'<p>'+t('The nearest heading begins on ','يبدأ أقرب عنوان في ')+pageLabel(s.p)+'. '+t('Open this leaf in the library or choose a copy on this device.','افتح هذه الصفحة في المكتبة أو اعرض نسخة لديك على جهازك.')+'</p>'}
      ${desc?`<p>${pick(desc)}</p>`:''}
      ${sameVerse?`<blockquote lang="ar" dir="rtl">${catalogue.verses[1].split('<br>')[0]}</blockquote>
        <div class="variants">${t('Family wording · Compare its three settings','برواية الأسرة · قارن مواضع الأبيات')}
        <div>${jump('d21',t('Discussion','الشرح')+' '+n(21))}${jump('d26',t('Selection','المختارات')+' '+n(26))}${jump('d122',t('Song','النشيد')+' '+n(122))}${link('poetry',t('Compare words','قارن الألفاظ'),'deskJump','variants')}</div></div>`:''}
      ${s.p===150||s.p===152?jump(s.p===150?'d152':'d150',s.p===150?t('Read the reply','اقرأ الجواب'):t('Read the first poem','اقرأ القصيدة الأولى'),'leafRelated'):''}
      ${q?`<div class="variants">${t('In this question','في هذه المسألة')}<div>${jump(s.id,t('Question','السؤال')+' '+n(s.p))}${s.reply!==s.p?jump(s.id+'-'+s.reply,t('Answer','الجواب')+' '+n(s.reply)):''}${s.end!==s.reply?jump(s.id+'-'+s.end,t('End','الخاتمة')+' '+n(s.end)):''}</div></div>`:''}
      ${where.length?`<div class="variants">${t('On this page too','في هذه الصفحة أيضًا')}<div>${where.map(x=>jump(x.id,t('Question ','المسألة ')+n(x.number))).join('')}</div></div>`:''}
      ${song?link('recordings',icon('play')+t('Hear the performance','استمع إلى النشيد'),'leafRelated','track-'+s.p):''}
      ${voice?link('family',icon('play')+t('On the Diwan channel','في قناة الديوان'),'leafRelated',voice.slug):''}
      ${s.p===17?link('chapter-5',t('Weigh the dates','قارن التواريخ'),'leafRelated','dates'):''}
      ${q&&s.number===3?link('hearing',t('Explore the case','تأمّل المسألة'),'leafRelated'):''}
      ${!q&&[15,56].includes(s.p)?link('family',title('family'),'leafRelated'):''}
    </div>
    <div class="leafEnd">
     <div class="sourcesRow">${out(leafLink(s.k,here),t('Read page ','اقرأ الصفحة ')+n(here))}${out(facsimile(s.k,here),t('Book scan · PDF','مصوّرة الكتاب · PDF'))}</div>
     ${sourceTools(code,{btn,t})}
    </div>`;
 }
 function fileSlot(i){
  const label=i?t('Second copy','النسخة الثانية'):t('First copy','النسخة الأولى');
  return `<section class="localCopy" data-slot="${i}">
    <h3>${label}</h3><label class="filePick"><span>${i?t('Open another copy','افتح نسخة للمقارنة'):t('Choose a PDF','اختر ملف PDF')}</span><input aria-label="${label} PDF" type="file" accept=".pdf,application/pdf"></label>
    <p role="status" data-file-status></p>
    <div class="localTools" hidden>
     <div class="sizing" dir="ltr">${round('shrink','minus',t('Zoom out','صغّر')+' · '+label)}<output>100%</output>${round('grow','plus',t('Zoom in','كبّر')+' · '+label)}
     ${round('discard','cross',t('Close file','أغلق الملف')+' · '+label)}</div>
     <div class="pdfWindow" tabindex="0" role="region" aria-label="${label}"><canvas></canvas></div>
     <div class="copyMove">
       ${round('before','back',t('Previous leaf','الورقة السابقة')+' · '+label)}
       <label>PDF <input type="text" inputmode="numeric" aria-label="${label} · PDF" size="4"><bdi></bdi></label>
       ${round('after','arrow',t('Next leaf','الورقة التالية')+' · '+label)}
     </div>
     <label class="couple"><input type="checkbox" checked>${t('Turn with guide','اربط تقليب الصفحات بالدليل')}</label>
     <details><summary>${t('Search this file','ابحث في هذا الملف')}</summary>
      <form class="fileSearch"><input type="search" aria-label="${t('Text in','نص في')} ${label}" dir="auto" required><button>${t('Search','بحث')}</button></form>
      <p class="fileResult" role="status"></p><div class="foundLeaves"></div>
      <div class="extracted" dir="auto"></div>
     </details>
    </div>
   </section>`;
 }
 function view(){
  const nav=deskIndex.map(row=>jump(row.id,`<span>${row.k==='q'?n(row.number)+' · ':''}${word(row)}</span><bdi>${n(row.p)}</bdi>`,'topic')).join('');
  return `<div hidden>${deskIndex.filter(r=>r.k==='q').map(r=>Array.from({length:r.end-r.p},(_,i)=>'<span id="'+r.id+'-'+(i+r.p+1)+'"></span>').join('')).join('')}${Array.from({length:176},(_,i)=>'<span id="d'+(i+1)+'"></span>').join('')}${Array.from({length:17},(_,i)=>'<span id="q'+(i+1)+'"></span>').join('')}${Array.from({length:16},(_,i)=>'<span id="r'+(432+i)+'"></span>').join('')}</div>
   <div class="readingTitle">
    <div><div class="over">${t('Two works · one reading room','كتابان في قاعة واحدة')}</div>
    <h1>${title('library')}</h1></div>
    <div class="readingShortcuts">${link('library',t('Compare copies','مقارنة النسخ'),'action','copies')}${link('library',icon('save')+t('My shelf','رفّي'),'action','shelf')}</div>
   </div>
   <div class="bookcase">
    <div class="indexPane">
     <div class="kindBar">${jump('d56',t('Poetry','الديوان'),'pill')}${jump('q3',t('Replies','الأجوبة'),'pill')}</div>
     <label class="termField">${icon('search')}<input type="search" aria-label="${t('Search both works','البحث في الكتابين')}" placeholder="${t('Term, title or page','كلمة أو عنوان أو صفحة')}" dir="auto"></label>
     <div class="termCount" role="status"></div>
     <nav class="topics" aria-label="${t('Reader index','فهرس القراءة')}">${nav}</nav>
     <a class="fullSearch ref" target="_blank" rel="noopener noreferrer" hidden>${t('Search the library’s Arabic text','ابحث في النص العربي بالمكتبة الخارجية')} ${icon('ext')}</a>
    </div>
    <section class="folio" aria-label="${t('Reading notes','دليل القراءة')}">
     <div class="leaf" aria-live="polite">${panel(cur)}</div>
     <form class="pager">
       ${round('prevPage','back',t('Previous page','الصفحة السابقة'))}
       <label>${t('Page','الصفحة')} <input aria-label="${t('Page number','رقم الصفحة')}" dir="ltr" type="text" inputmode="numeric" maxlength="4" size="4" value="${n(cur.page)}"> <bdi class="extent"></bdi></label>
       <button class="pill">${t('Go','عرض')}</button>
       ${round('nextPage','arrow',t('Next page','الصفحة التالية'))}
     </form>
    </section>
   </div>
   <p class="readingCaveat">${t('The museum supplies the headings and commentary. The external library hosts the scans and searchable Arabic text, which may contain recognition errors.','صاغ المتحف عناوين الدليل وشروحه. تستضيف المكتبة الخارجية المصوّرات والنص العربي القابل للبحث، وقد يخطئ التعرّف الآلي في قراءة الكلمات.')}</p>
   <section class="copyTable" id="copies">
    <h2>${t('Read your own copy','اقرأ نسختك')}</h2>
    <p>${t('Open one PDF or put two side by side on this device. No files are uploaded. Select the same passage in each book before turning together. Closing the library clears the files.','افتح ملفًا أو ضَع نسختين جنبًا إلى جنب على جهازك. تبقى الملفات على الجهاز وتُغلق عند مغادرة المكتبة. حدّد موضع النصّ نفسه في النسختين قبل تقليبهما معًا.')}</p>
    <div class="pairFiles">${fileSlot(0)}${fileSlot(1)}</div>
    <div class="syncPages" hidden>${btn('prevPage',t('Previous page','الصفحة السابقة'),'pill')}<span data-pair-current></span>${btn('nextPage',t('Next page','الصفحة التالية'),'pill')}</div>
   </section>
   <details class="editionWitness" id="editions">
    <summary>${t('How the editions and page numbers differ','كيف تختلف الطبعات وأرقام الصفحات؟')}</summary>
    <div class="editionSpread">
     <section><h3>${n(1982)}</h3><p>${t('The Ibadi Bibliography lists an 84-page Diwan printed in Muscat. The reference describes that record.','تسجّل «بيبليوغرافيا الإباضية» ديوانًا في ٨٤ صفحة طُبع بمسقط. هذا وصف القيد الببليوغرافي.')}</p>${ref('bib')}</section>
     <section><h3>${n(1988)}</h3><p>${t('The editor mentions a December 1988 edition. He also describes three previous printings. The sequence differs across sources.','يذكر المحقّق طبعة ديسمبر ١٩٨٨م ويتحدّث عن ثلاث طبعات سابقة. يختلف ترتيب الطبعات باختلاف المصدر.')}</p>${out(leafLink('d',11),t('Editorial account · p. 11','تقديم المحقّق · ص ١١'))}</section>
     <section><h3>${n(2009)}</h3><p>${t('The edited Diwan has 172 numbered pages of text. The scan continues to leaf 176 with its index and publication information.','تقع مادة الديوان المحقّق في ١٧٢ صفحة. تمتد المصوّرة إلى الورقة ١٧٦ مع الفهرس وبيانات النشر.')}</p>${refs('college','sqcc')}</section>
    </div>
    <p>${t('For the replies, printed p. 437 is PDF p. 437 in the library copy and p. 438 in the Al Saidia file. In the four-volume online reader it is leaf 2276.','في الأجوبة تقابل الصفحة المطبوعة ٤٣٧ ورقة PDF رقم ٤٣٧ في نسخة المكتبة و٤٣٨ في نسخة السعيدية. وفي قارئ الأجزاء الأربعة المتّصل هي الورقة ٢٢٧٦.')}</p>
    <div class="refs">${out(printedLink(437),t('Al Saidia','السعيدية'))}${out(leafLink('q',437),t('Combined reader','القارئ المتّصل'))}${out(facsimile('q',437),t('Separate volume','الجزء المنفرد'))}</div>
   </details>
   <section class="bookShelf" id="shelf"><h2>${t('My shelf','رفّي')}</h2><div class="savedList"></div></section>
   <div class="actions">${action('references')}${action('documents')}${action('recordings')}</div>
   <noscript>${deskIndex.map(r=>out(leafLink(r.k,r.p),word(r)+' · '+pageLabel(r.p))).join(' ')}</noscript>`;
 }
 return {view,panel};
}
