// These are readings of named sources. The scale and the door are contemporary illustrations.
const decisions=[
 ['trust',['A trusted agent','الوكيل ثقة'],['The buyer can pay the agent.','يمكن أن يدفع الثمن إلى الوكيل.'],['The reply permits both buying from this agent and handing him the money. In this case the buyer can entrust the payment to him.','أجاز الشيخ للمشتري أن يشتري من الوكيل الثقة، وأن يسلّمه ثمن الأغنام. يؤتمن الوكيل هنا على إيصال النفقة.']],
 ['care',['An untrusted agent','الوكيل غير ثقة'],['The safer course is to refrain.','الأسلم أن يمتنع.'],['The reply advises against the transaction with this agent. But what if the sale is already over? The answer follows the money one step further.','يرى الشيخ أن الأسلم ترك التعامل مع هذا الوكيل. لكن ماذا لو تمّ البيع؟ هنا يتتبّع الجواب مصير الثمن نفسه.']],
 ['paid',['Already paid to an untrusted agent','دفع لغير الثقة بالفعل'],['Where did the money go?','أين وُضع الثمن؟'],['If he bought at public sale and paid an untrusted agent, the buyer remains responsible until he knows that the money reached its proper use. The reply considers how he might provide for the dependants himself.','إذا اشترى بالنداء وسلّم الثمن إلى الوكيل غير الثقة، بقيت التبعة عليه حتى يعلم أن المال وُضع في موضعه. وينظر الشيخ في إمكان أن يتولّى المشتري بنفسه الإنفاق على من تلزم نفقتهم.']]
];
const kin=catalogue.lineage.split('، وينتمي إلى ').map(s=>s.replace(/\.$/,'').split(' بن '));
const kinLatin=[['Amer','Sulaiman','Khalfan','Sulaiman','Said','Sinan','Ali Al Shuaibi'],['Bani Shuaib','Amer','Abdullah','Malik','Nasr','al-Azd','al-Ghawth','Nabt','Malik','Zayd','Kahlan','Saba','Yashjub','Yarub','Qahtan']];
const familyChain=(i,j,ar)=>ar?kin[i].slice(0,j+1).join(' بن '):kinLatin[i].slice(0,j+1).join(' bin ');
function scalesArt(){
 const strokes=Array.from({length:72},(_,i)=>`<path d="M0 -193v${i%9?i%3?3:7:14}" transform="rotate(${5*i})"/>`).join('');
 const pan=x=>`<g transform="translate(${x} 12)"><g class="dish">
  <circle r="5" stroke="url(#brass)" fill="#463323" stroke-width="3"/>
  <path d="M0 3 -65 126 M0 3 65 126 M0 4 -4 126" stroke="#ecc991" stroke-width="1.4"/>
  <path d="M-66 126H66Q48 162-5 159Q-47 159-66 126" fill="url(#brass)" stroke="#764722"/>
  <ellipse cy="126" rx="67" ry="4.5" fill="#5c3b24" stroke="#ffe3aa" stroke-width="1.5"/>
  <path d="M-61 131Q0 144 61 131 M-58 135Q0 149 58 135" stroke="#8d572f" opacity=".8"/>
  <path d="M-50 143Q-7 166 50 143" stroke="#f3c786" stroke-width="2"/>
  <circle cy="161" r="3.5" fill="url(#brass)"/>
 </g></g>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="scales" viewBox="0 0 520 454" fill="none" aria-hidden="true" focusable="false">
 <defs>
 <linearGradient id="brass"><stop stop-color="#573822"/><stop offset=".13" stop-color="#bf8042"/><stop offset=".31" stop-color="#ffe7b6"/><stop offset=".53" stop-color="#dc9f5a"/><stop offset=".78" stop-color="#704423"/><stop offset="1" stop-color="#f1bb72"/></linearGradient>
 <linearGradient id="edge" x2="0" y2="1"><stop stop-color="#fff1c4"/><stop offset=".25" stop-color="#c88a4a"/><stop offset=".58" stop-color="#5b381f"/><stop offset="1" stop-color="#e4b575"/></linearGradient>
 <radialGradient id="burnish"><stop stop-color="#fff1c6"/><stop offset=".45" stop-color="#d79752"/><stop offset=".8" stop-color="#422b1f"/><stop offset="1" stop-color="#efc181"/></radialGradient>
 <radialGradient id="weight"><stop stop-opacity=".92"/><stop offset="1" stop-opacity="0"/></radialGradient>
 </defs>
 <g transform="translate(260 215)" stroke="#d0a66f"><circle r="199" opacity=".45"/><circle r="196" opacity=".22"/><circle r="169" opacity=".22"/><g opacity=".7">${strokes}</g>
 <g opacity=".26">${[0,45,90,135].map(a=>`<rect x="-117" y="-117" width="234" height="234" transform="rotate(${a})"/>`).join('')}</g></g>
 <ellipse fill="url(#weight)" cx="260" cy="406" rx="220" ry="25"/>
 <g transform="translate(260 156)">
 <g stroke="#e9ab60" stroke-width=".7" fill="url(#brass)"><path d="M-6 13H6L10 193H-10Z"/>
 <path d="M-1-89Q-17-69-3-63L-6-22L-10-13H10L6-22L3-63Q17-69 1-89Z"/>
 <path d="M-15-30H15L12-26H-12Z M-13 30H13L10 41H-10Z M-19 192H19L14 199H-14Z"/>
 <path d="M-14 201H14Q30 209 17 218Q30 234 66 236L70 244Q0 254-70 244L-66 236Q-30 234-17 218Q-30 209-14 201Z"/>
 </g><g fill="url(#edge)"><rect x="-14" y="184" width="28" height="8" rx="3"/><rect x="-23" y="215" width="46" height="6" rx="3"/>
 <path d="M-73 238Q0 242 73 238L78 245Q0 255-78 245Z"/></g>
 <g class="beam">
 ${pan(-165)}${pan(165)}
 <path d="M-170 11Q-183-15-149 0Q-77 14-28-3L0-20L28-3Q77 14 149 0Q183-15 170 11L143 8Q80 21 14 7L0 21L-14 7Q-80 21-143 8L-170 11Z" fill="url(#edge)" stroke="#e7b169"/>
 <path d="M-154 4Q-84 18-13 0L0-14L13 0Q84 18 154 4" stroke="#ffd68d"/>
 <circle r="19" fill="url(#burnish)"/><path d="M0-15L4-4L14 0L4 4L0 15L-4 4L-14 0L-4-4Z" fill="#ffe8aa"/>
 <circle r="4" fill="#664728"/></g>
 </g></svg>`;
}
function doorArt(){
 const studs=Array.from({length:7},(_,i)=>`<circle cy="${20+29*i}" cx="12" r="2.4"/><circle cy="${20+29*i}" cx="77" r="2.4"/>`).join('');
 return `<div class="threshold" aria-hidden="true"><img loading="lazy" src="${catalogue.photos[2].image.replace('.webp','-sm.webp')}" alt="">
  ${[0,1].map(i=>`<svg viewBox="0 0 93 220" class="shutter shutter${i}" fill="none" preserveAspectRatio="none">
  <defs><linearGradient id="wood${i}"><stop stop-color="#21180f"/><stop offset=".56" stop-color="#95542c"/><stop offset="1" stop-color="#40291b"/></linearGradient></defs>
  ${[0,1,2,3,4].map(k=>`<path d="M${18*k} 0h19v220h-19z" fill="url(#wood${i})"/>`).join('')}
  <g stroke="#cc914b"><rect x="5" y="4" width="81" height="211"/><rect x="20" y="8" width="49" height="204"/>
  ${[0,1,2].map(k=>`<g transform="translate(44 ${42+68*k})"><path d="M-20-31H20V31H-20Z M-17 0L0-27 17 0 0 27Z"/><circle r="13"/><path d="M-11 0Q0-22 11 0Q0 22-11 0 M0-12Q20 0 0 12Q-20 0 0-12"/></g>`).join('')}
  </g><g fill="#e8b874" stroke="#895121">${studs}</g>
  <circle cx="74" cy="102" r="5" fill="#d8a558"/><ellipse cx="74" cy="114" rx="9" ry="12" stroke="#efbd75" stroke-width="3"/></svg>`).join('')}</div>`;
}
function sourceTools(code,{btn,t}){
 return `<div class="sourceTools">${btn('shelve-'+code,icon('save')+t('Save','احفظ'),'markIt')}${btn('cite-'+code,icon('copy')+t('Cite','انسخ الإحالة'))}${btn('transmit-'+code,icon('share')+t('Share','شارك'))}${btn('ris-'+code,'RIS','singleRIS',t('Download one RIS reference','تنزيل إحالة بصيغة RIS'))}</div>`;
}
function additionalRooms(ctx){
 const {ar,pick,t,n,count,link,btn,action,refs,ref,out,hash,title,pageHead,credit,pic,inspect}=ctx;
 const {photos,verses,lineage}=catalogue;
 const inBook=(p,label)=>action('library',label||t('Diwan · p. ','الديوان · ص ')+n(p),'d'+p);
 const keep=code=>sourceTools(code,ctx);
 function hearing(){
  const r=records.find(r=>r.id==='reply'),index=decisions.findIndex(d=>d[0]===hash);
  return `<article class="judgement" data-state="${index}"><figure>${scalesArt()}<figcaption>${t('A symbolic balance drawn for the museum','رسم رمزيّ للميزان صُمّم للمتحف')}</figcaption></figure>
   <section class="dilemma">${pageHead(t('Question III　/　The buyer','المسألة الثالثة　/　المشتري'),pick(caseTitle))}
    <p>${pick(journey[2].text)}</p>
    <h2>${t('Read the reply for each circumstance','كيف يتغيّر الجواب؟')}</h2>
    <div class="circumstances" role="group" aria-label="${title('hearing')}">${decisions.map(([id,q],i)=>`<button type="button" data-branch="${i}" aria-controls="response-${i}" aria-pressed="${i===index}">${pick(q)}</button>`).join('')}</div>
    <div class="ruling" aria-live="polite" aria-atomic="true"><p class="askFirst" ${index<0?'':'hidden'}>${t('First decide whom you would pay. Choose a circumstance above, then compare your reasoning with the Sheikh’s reply.','قبل قراءة الجواب، لمن تُسلّم الثمن لو كنت المشتري؟ اختر حالًا من الأحوال أعلاه، ثم قارن رأيك بجواب الشيخ.')}</p>${decisions.map(([id,q,a,desc],i)=>`<div id="response-${i}" ${i===index?'':'hidden'}><h3>${pick(a)}</h3><p>${pick(desc)}</p></div>`).join('')}</div>
   </section>
   <noscript><style>.ruling [hidden]{display:block!important}.circumstances,.ruling .askFirst{display:none!important}</style></noscript>
  </article>
  <section class="verdict" id="evidence"><div><div class="over">${t('From the printed page','من الصفحة المطبوعة')}　·　${n(437)}</div>
    <a class="linePrint" href="${r.image}" data-look="reply"><img src="${r.image}" alt="${html(r.literal)}" lang="ar">${icon('fit')}</a>${keep('q3-437')}</div>
   <div><h2>${t('Follow the price of the sheep','تتبّع الثمن')}</h2>
    <p>${pick(answerText[1])}</p><p>${t('This is a museum reading of a historical reply. The printed exchange gives no location. It offers no legal advice for the present.','هذه قراءة متحفية لجواب تاريخي لم تُذكر فيه بلدة الواقعة. ولا تصلح للإفتاء المعاصر.')}</p>
    ${action('library',t('Read the question and reply','اقرأ السؤال والجواب'),'q3')}${action('documents',t('Examine the printed line','افحص السطر المطبوع'),'sheet-reply')}
    ${action('questions',t('All seventeen questions','المسائل السبع عشرة'))}
   </div></section>${action('chapter-4',t('Continue to the poetry','تابع إلى الشعر'))}`;
 }
 function recordRow(p,i){
  return `<article class="oral" id="${p.slug}" data-topic="${i<3?'life':p.page?'text':'song'}">
   ${btn('witness-'+p.slug,icon('play'),'round',t('Play ','استمع إلى ')+pick(p.title))}
   <div><h3>${pick(p.title)}</h3><div class="oralDate"><bdi dir="ltr">${timer(p.seconds)}</bdi>${publishedOn(p,ar)}</div></div>
   <nav aria-label="${pick(p.title)}">${p.page?link('library',t('p. ','ص ')+n(p.page),'leafRef','d'+p.page):''}${out('https://www.youtube.com/watch?v='+p.id,'YouTube')}${btn('citeObject-'+p.slug,icon('copy'),'give',t('Cite ','انسخ إحالة ')+pick(p.title))}${btn('sendRecord-'+p.slug,icon('share'),'give',t('Share ','شارك ')+pick(p.title))}</nav></article>`;
 }
 function family(){
  const p=photos[3];
  return `<article class="handed">
  <figure>${inspect(3,pic(p))}${credit(p)}</figure>
  <section>${pageHead(t('Family memory　/　The Diwan','ذاكرة الأسرة　/　الديوان'),t('Who remembered the poems?','مَن حَفِظَ القصائد؟'))}
   <p>${t('Much of Amer’s poetry was never written down. In a preface dated Dhu al-Hijja 1387 AH, his grandson Sultan bin Said bin Amer Al Shuaibi remembers a long search for the people who still knew it by heart.','لم يُدوّن كثير من شعر عامر. في مقدّمة مؤرّخة بذي الحجّة سنة ١٣٨٧هـ، يروي حفيده سلطان بن سعيد بن عامر الشعيبي كيف طال البحث عن القصائد في صدور الرواة والحفّاظ.')}</p>
   <p>${t('The grandson warns that some words may have changed. Read the wind poem in three places in the same book and listen for what a reader might remember.','ينبّه الحفيد إلى ما قد يقع في بعض الكلمات وتركيبها. تأمّل نداء الريح في ثلاثة مواضع من الديوان نفسه. أيّ الكلمات ستبقى في ذاكرتك؟')}</p>
   ${inBook(56,t('The grandson’s preface','مقدّمة الحفيد'))}${inBook(122,t('Compare the verses','قارن روايات الأبيات'))}
   <div class="refs">${out(familySourceURL,t('Al Shabiba, citing the Oman Encyclopaedia','الشبيبة نقلًا عن الموسوعة العُمانية'))}${link('genealogy',title('genealogy'),'ref')}</div>
  </section></article>
  <details class="returnStory" id="door"><summary>${doorArt()}<span><small>${t('An account in the Diwan　·　p. 15','رواية في الديوان　·　ص ١٥')}</small><strong>${t('A knock at the door','على عتبة الدار')}</strong><span class="readDoor">${t('Open the door to read','افتح الباب لتقرأ')} ${icon('plus')}</span><span class="shutDoor">${t('Close the story','أغلق الحكاية')} ${icon('minus')}</span></span></summary>
   <div><p>${t('The editor recounts a story about a return from East Africa. A daughter who had been very young when her father left saw a stranger at the threshold. She closed the door. He went to the village mosque. An old friend recognised him and told the family he had returned.','ينقل محقّق الديوان رواية من روايات عودته من شرق أفريقيا. كانت ابنته صغيرة حين غادر. وحين عاد، رأت في وجه الواقف على العتبة رجلًا غريبًا فأغلقت الباب. مضى إلى مسجد القرية، وهناك عرفه صديق قديم وأخبر الأسرة بوصوله.')}</p>
   <p>${t('The editor introduces this as one of several accounts. The door is an illustration, opening onto a present-day view in the valley.','يوردها المحقّق ضمن روايات متداولة. الباب رسمٌ معاصر ينفتح على صورة من الوادي اليوم.')}</p>${inBook(15)}${credit(photos[2])}</div>
  </details>
  <section class="exchange" id="exchange"><div><small>${t('An exchange in verse','قصيدتان بين ضفّتين')}</small>
   <h2>${t('A friend writes from Oman','صديقٌ يكتب من عُمان')}</h2>
   <p>${t('In “Parting from a beloved”, Amer bin Said al-Hajri teases his friend about the people he left in Wadi Bani Khalid. The editor calls it a joke between friends.','في «فرق الحبيب» يمازح عامر بن سعيد الحجري صديقه، فيذكّره بمن ترك في وادي بني خالد. يصف محقّق الديوان القصيدة بأنها دعابة بين صديقين.')}</p>
   ${inBook(150)}${keep('d150')}</div>
   <span aria-hidden="true">${icon('star')}</span>
   <div><small>${t('Across the water','من زنجبار')}</small><h2>${t('Amer replies in the same metre','والجواب على الوزن نفسه')}</h2>
   <p>${t('The reply, “Cruel time”, keeps the metre and rhyme. Listen to the endings as you read. The two poems carry a conversation back and forth across the sea.','يردّ عامر الشعيبي من زنجبار في «الزمن الجائر» بالوزن والقافية نفسيهما. اقرأ أواخر الأبيات في القصيدتين، واسمع كيف يستمرّ الحوار بين الضفّتين.')}</p>
   ${inBook(152)}${keep('d152')}</div>
  </section>
  <section class="oralHistory" id="listening"><div class="over">${t('From the Diwan channel','من قناة الديوان')}</div>
   <h2>${t('A life retold and poems sung','سيرة تُروى وقصائد تُنشَد')}</h2>
   <p>${t('The channel identifies its organiser as one of Amer’s descendants. These Arabic programmes, stories and performances were published long after the poet’s lifetime. The dates show publication in Muscat time. YouTube connects only when you choose a recording.','تعرّف قناة الديوان القائم عليها بأنه من أحفاد الشيخ. هذه برامج وحكايات وأداءات عربية معاصرة، والتواريخ لنشرها بتوقيت مسقط. يبدأ الاتصال بيوتيوب بعد اختيار التسجيل.')}</p>
   <div class="refs">${out(channelURL,t('Channel & credits','القناة والتعريف بها'))}${link('recordings',t('Seven more performances with their texts','سبعة أداءات أخرى مع إحالاتها'),'ref')}</div>
   <div class="filters" role="group" aria-label="${t('Filter the recordings','تصفية التسجيلات')}">${['all','life','text','song'].map((v,i)=>`<button type="button" aria-pressed="${!i}" data-oral="${v}">${pick([['All','الكل'],['Life & stories','سيرة وحكايات'],['Linked to the Diwan','مع صفحة الديوان'],['Other poems','قصائد أخرى']][i])}</button>`).join('')}</div>
   <div class="oralTotal sr" role="status"></div>${familyFilms.map(recordRow).join('')}
  </section>${action('homecoming')}`;
 }
 function genealogy(){
  const headings=[t('The Sheikh and his fathers','الشيخ وآباؤه'),t('Affiliation with Bani Shuaib','الانتماء إلى بني شعيب')];
  return pageHead(t('As preserved by the family','برواية الأسرة'),title('genealogy'),t('Follow the names in the order given by the family. The two lines reflect two parts of their account.','تتبّع الأسماء كما أوردتها الأسرة. يعرض المسار الأوّل سلسلة الآباء، ويعرض الثاني الانتماء كما ورد في نصّ النسب.'))+
   `<div class="kinship" id="tree">${kin.map((list,i)=>`<section data-kin="${i}"><small>${count(i)}</small><h2>${headings[i]}</h2>
   <p class="kinReadout" aria-live="polite">${familyChain(i,1,ar)}</p>
   <ol>${list.map((v,j)=>`<li><button type="button" data-ancestor="${j}" aria-pressed="${j===1}" class="${j<=1?'lit':''}"><span lang="ar">${v}</span>${ar?'':'<small>'+kinLatin[i][j]+'</small>'}</button></li>`).join('')}</ol>
   </section>`).join('')}</div>
   <blockquote class="lineage" id="lineage-text" lang="ar" dir="rtl">${lineage}</blockquote>${btn('lineage',icon('copy')+t('Copy Arabic text','نسخ نص النسب'),'action')}${keep('tree')}${refs('family')}${action('family')}${action('biography')}`;
 }
 function homecoming(){
  const p=photos[4];
  return `<div class="stillWater"><figure>${pic(p)}<canvas class="afterglow" aria-hidden="true"></canvas></figure><div class="ode">
   <div class="over">${t('The final room　/　Wadi Bani Khalid','القاعة الأخيرة　/　وادي بني خالد')}</div>
   <h1>${title('homecoming')}</h1>
   <blockquote lang="ar" dir="rtl">${verses[1].split('<br>').slice(0,2).join('<br>')}</blockquote>
   ${ar?'':`<p>He calls to the Kaws wind from al-Ashkharah.<br>Can it carry his voice to the ones he loves?</p><small>Museum interpretation of the verse</small>`}
   <div class="actions">${btn('shelve-verse1',icon('save')+t('Save','احفظ'),'primary markIt')}
   ${btn('transmit-verse1',icon('share')+t('Send these lines','أهدِ المطلع'),'backLink')}${link('library',t('Diwan · 122','الديوان · ص ١٢٢'),'backLink','d122')}</div>
  </div><label class="dayDial" hidden><span>${t('Afternoon','العصر')}</span>
   <input id="daylight" type="range" min="0" max="100" value="55" aria-label="${t('Change the light in the valley','غيّر الإضاءة في الوادي')}"><span>${t('Night','الليل')}</span></label></div>
  <div class="lastLight">
   <div>${t('A contemporary light study over a 2023 photograph.','محاكاة ضوئية معاصرة فوق صورة التُقطت سنة ٢٠٢٣.')} <a class="ref" data-look="4" href="${p.image}">${t('See the photograph','شاهد الصورة الأصلية')} ${icon('fit')}</a>${credit(p)}</div>
   <div>${t('Family wording. Compare the readings in Nizwa and on page 122.','المطلع برواية الأسرة. قارنها بما ورد في نزوى وفي الديوان، ص ١٢٢.')}<div class="refs">${ref('nizwa')}${link('poetry',t('Words in the margins','كلمات في الهامش'),'ref','one-word')}${link('poetry',t('Compare the text','قارن النص'),'ref','variants')}</div></div>
  </div>
  <section class="farewell"><div>
    <div class="over">${t('On the Diwan channel','من قناة الديوان')}</div>
    <h2>${t('Late afternoon','وقت العصر')}</h2>
    <blockquote lang="ar" dir="rtl">وقت العصر صدفني مجدول عجب</blockquote>
    ${ar?'':'<p>A chance encounter, caught in the light of late afternoon.</p><small>Museum reading of the opening</small>'}
    <p>${t('The opening appears on page 172. The channel published a recording with this title in 2020. It is a later performance.','ورد الشطر في الديوان، ص ١٧٢. ونشرت القناة تسجيلاً بهذا العنوان سنة ٢٠٢٠. الأداء معاصر وليس بصوت الشيخ.')}</p>
    ${recordRow(familyFilms[10],10)}
    ${keep('d172')}
    <h3>${t('A greeting to the family home','تحيّة دار الأهل')}</h3>
    ${recordRow(familyFilms[4],4)}${action('family',t('The family’s story','حكاية الأسرة'))}
   </div><div><div class="over">${t('Kept on this device','على هذا الجهاز')}</div><h2>${t('Your shelf','رفّك')}</h2>
    <div class="savedList"></div>${action('library')}${action('references',t('All citations','كل الإحالات'),'citations')}${btn('sendJourney',icon('share')+t('Share the museum','شارك المتحف'),'action')}</div></section>
   <div class="actions">${link('home',t('Return to the entrance','عُد إلى المدخل')+icon('arrow'),'primary')}${action('paths')}</div>`;
 }
 return {hearing,family,genealogy,homecoming};
}

function afterEntrance({t,title,link,action}){
 const prompts=[
  ['coast',1,t('On the survey','في ورقة المسح'),t('How did they write Wete?','كيف كتبوا اسم ويتة؟')],
  ['hearing',2,t('In the judge’s reply','في جواب القاضي'),t('Who should be paid?','لمن يُسلّم الثمن؟')],
  ['family',4,t('From the family','من ذاكرة الأسرة'),t('Who kept the poems alive?','مَن حَفِظَ القصائد؟')]
 ];
 return `<section class="thresholdHall" id="enter-hall"><div class="insideHall">
   <div class="hallPicture">${link('house',`<picture><source media="(max-width:760px)" srcset="exhibit/objects/hall-small.jpg"><img loading="lazy" fetchpriority="low" width="1720" height="810" src="exhibit/objects/hall.jpg" alt="${t('The digital gallery with its carved arches and two reading cases','قاعة العرض الرقمية بعقودها المنقوشة وخزانتَي القراءة')}"></picture><span>${icon('compass')}</span>`)}</div>
   <div class="hallWelcome"><div class="over">${t('The spatial visit','جولة ثلاثية الأبعاد')}</div>
   <h2>${title('house')}</h2><p>${t('Walk under the arches from the valley to the harbour. At the centre, lean over the glass to read a line from the judge’s reply.','امشِ تحت العقود بين صورة الوادي ومرفأ ويتة. وفي وسط القاعة اقترب من الخزانة الزجاجية لتقرأ سطرًا من جواب القاضي.')}</p>
   ${action('house',t('Enter the gallery','ادخل القاعة'))}</div>
 </div>
 <nav class="prompts" id="selected-objects" aria-label="${t('Three ways into the archive','ثلاثة أسئلة تقودك إلى الأرشيف')}">${prompts.map(([k,i,over,q])=>link(k,illustration(i)+`<span><small>${over}</small><strong>${q}</strong></span>${icon('arrow')}`)).join('')}</nav>
 <div class="belowHall">${action('library',t('Read the Diwan & legal replies','اقرأ الديوان والمسائل'))}${action('archive',t('All collections','جميع المجموعات'))}${action('search',t('Search the museum','ابحث في المتحف'))}</div></section>`;
}

// These are interpretive labels. The evidence for each is linked on its own leaf.
const rolesOfAmer=[
 ['pupil',0,['The pupil','التلميذ'],['A name on a teacher’s page','اسمٌ في ترجمة المعلّم'],
  ['To find the young Amer, open the dictionary at another man’s name. Abdullah bin Said bin Isa al-Sammi’s entry lists him among his pupils. Salah al-Hasani, the teacher’s grandson, names al-Lambi Mosque in Halfa as the place his grandfather taught grammar and religious studies. The date of Amer’s lessons remains unknown.','لنعثر على عامر في شبابه، نفتح المعجم عند اسم رجل آخر. في ترجمة عبد الله بن سعيد بن عيسى السمّي نجد اسم عامر بين تلامذته. ويذكر صلاح الحسني، حفيد المعلّم، أن جدّه كان يدرّس النحو والعلوم الشرعية في مسجد اللمبي بحلفا. ولا نعرف متى حضر عامر دروسه.']],
 ['teacher',4,['The teacher','المعلّم'],['When the lesson takes a tune','حين يُحفظ الدرس شعرًا'],
  ['A listener could carry a lesson away in a verse. Al Shabiba reports that Amer put religious precepts into poetry so people could remember them. His song on alms opens with the sky. We watch the moon grow full and wane again. Follow the subject in the book, then listen to how a later performer gives it rhythm.','ينتهي الدرس ويبقى البيت على اللسان. تروي الشبيبة أن عامرًا نظم بعض أحكام الشرع ليَسهل على الناس حفظها. وفي مطلع «نشيد الزكاة» يرفع أبصارنا إلى السماء. نرقب الهلال يكبر حتى يصير بدرًا ثم يعود فينقص. تتبّع المعاني في صفحات النشيد، ثم أصغِ إلى إيقاعها في أداء معاصر.']],
 ['correspondence',2,['The judge','القاضي'],['A pupil writes to his teacher','تلميذ يسأل معلّمه'],
  ['Sultan bin Muhammad bin Nasir al-Ismaili appears among Amer’s pupils in Zanzibar. The same name closes a question about a will and a debt. In the reply, Amer addresses his correspondent as a judge. Two men once linked by teaching now appear on the same page, weighing a problem of law.','يرد سلطان بن محمد بن ناصر الإسماعيلي بين تلامذة الشيخ عامر في زنجبار. ونقرأ الاسم نفسه في ختام سؤال عن وصيّة ودَين. يخاطبه الشيخ في الجواب بصفة القاضي. في صفحة واحدة يلتقي اسمان جمعهما الدرس، وتجمعهما هنا مسألة فقهية.']],
 ['absence',3,['The poet','الشاعر'],['The bird and the wind','الطير والريح'],
  ['In one passage a bird is entrusted with a greeting. In another it is the Kaws wind that must wake the loved ones. Two messengers for a voice that cannot reach across the distance. Read the poems side by side. What changes when the messenger has no wings?','في مقطوعة يحمّل الشاعر طائرًا سلامه، وفي أخرى يطلب من ريح الكوس أن توقظ المحبّين. رسولان لصوت لا يقطع المسافة وحده. اقرأ المقطوعتين معًا. ما الذي يتغيّر حين يصبح الرسول ريحًا؟']],
 ['elegy',1,['In memory','في الرثاء'],['Before the harvest','قبل أن يجني الثمر'],
  ['His pupil Abdullah bin Amer al-Azri remembers a grower who tends a planting but dies before the harvest. A page later, his elegy describes strangers finding support with the judge. In those two images we hear what one pupil grieved to lose.','في مرثيّة تلميذه عبد الله بن عامر العزري صورة غارسٍ اجتهد في غرسه، وأدركه الموت قبل أن يجني الثمر. وفي الصفحة التالية يرسم العزري صورة الغريب الذي وجد عند القاضي سندًا. في الصورتين نقرأ شيئًا ممّا افتقده التلميذ برحيل معلّمه.']]
];
function livesInVerse({hash,t,pick,n,count,btn,link,out,action}){
 const current=Math.max(0,rolesOfAmer.findIndex(([id])=>hash==='lesson-'+id));
 const paper=out(familySourceURL,t('Al Shabiba','الشبيبة'));
 const at=p=>link('library',t('Diwan · p. ','الديوان · ص ')+n(p),'ref','d'+p);
 const footnotes=[
   out(teacherEntry,t('Dictionary · II, p. 58','المعجم · ج٢، ص ٥٨'))+out(teacherAccount,t('Salah al-Hasani','صلاح الحسني')),
   at(58)+link('recordings',t('Listen to the song','استمع إلى النشيد'),'ref','track-58')+paper,
   link('library',t('First question · p. 432','المسألة الأولى · ص ٤٣٢'),'ref','q1')+paper,
   at(16)+at(122)+link('chapter-4',t('The wind','نداء الكوس'),'ref','wind'),
   at(17)+at(18)+paper
 ];
 return `<section class="lifeBook" aria-label="${t('Five readings from his life','خمس قراءات في سيرته')}">
  <div class="lifeChapter"><div class="over">${t('From the sources','من صفحات المصادر')}</div>
   <h2>${t('Between the lesson and the poem','بين الدرس والقصيدة')}</h2>
   <div class="roleDial" role="group" aria-label="${t('Choose a reading','اختر قراءة')}">${rolesOfAmer.map(([id,,h],i)=>`<button type="button" aria-controls="lesson-${id}" data-life="${i}" aria-pressed="${i===current}"><small>${count(i)}</small>${pick(h)}${icon('arrow')}</button>`).join('')}</div>
  </div>
  <div class="lifePaper" aria-live="polite">${rolesOfAmer.map(([id,drawing,,h,p],i)=>`<article id="lesson-${id}" ${i===current?'':'hidden'}>
    <div class="ticketHead"><span>${t('Museum reading','قراءة متحفية')}</span>${illustration(drawing)}<bdi dir="ltr">${count(i)}　/　${count(rolesOfAmer.length-1)}</bdi></div>
    <h3>${pick(h)}</h3><p>${pick(p)}</p><div class="refs">${footnotes[i]}</div></article>`).join('')}
    <div class="turnLeaf">${btn('lifePrev',icon('back')+t('Previous','السابق'))}${btn('lifeNext',t('Next','التالي')+icon('arrow'))}</div>
  </div><noscript><style>.lifePaper article[hidden]{display:block!important}.turnLeaf,.roleDial{display:none}</style></noscript>
 </section>`;
}
