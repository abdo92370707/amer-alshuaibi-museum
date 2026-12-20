// Personal reading state never contains document bytes, file names, queries or notes.
const personalShelf=new Set();
let shelfRead=false,shelfStored=true;
function savedItems(get){
 if(!shelfRead){
  shelfRead=true;
  try{for(const code of JSON.parse(get('shelf')||'[]'))if(isPublicMark(code))personalShelf.add(code)}catch{}
 }
 return personalShelf;
}
function editionActions({page,main,section,copy,tell,href,on,get,set,normalize,cleanup}){
 const {ar,t,n,link}=page,pick=x=>x[+ar],shelf=savedItems(get);
 const $=s=>main.querySelector(s),all=s=>[...main.querySelectorAll(s)];
 const choices=Array.isArray(history.state?.picks)?history.state.picks.filter(x=>shelf.has(x)&&isPublicMark(x)).slice(0,5):[];
 const invitation=readTrail(section);
 const codeURL=(k,code)=>new URL(href(k,ar,code),location.href).href;
 function download(items,format){
  if(!items.length)return;
  const ris=format==='ris',data=items.map(x=>ris?asRIS(x):x.title+'\n'+x.plain).join(ris?'\r\n':'\n\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([ris?'':'\ufeff',data],{type:ris?'application/x-research-info-systems;charset=utf-8':'text/plain;charset=utf-8'}));
  a.download='Al-Shuaibi-'+(items.length===1?items[0].code+'-':'')+(ar?'AR':'EN')+'.'+format;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 }
 async function transmit(k,code,label){
  const data={title:t('Al Shuaibi Digital Museum','متحف الشعيبي الرقمي'),text:label};
  if(location.protocol!=='file:')data.url=codeURL(k,code);
  else if(k==='paths'&&readTrail(code).length)data.text+='\n'+fileName(k,ar)+'#'+code;
  if(navigator.share){
   try{await navigator.share(data);return}
   catch(e){if(e.name==='AbortError')return}
  }
  await copy(data.text+(data.url?'\n'+data.url:''));
 }
 function paintTrip(){
  const picks=$('.planPicks');if(!picks)return;
  picks.hidden=false;
  const list=$('.pickList'),empty=t('Save something in the library or in the catalogue first.','احفظ مادة من المكتبة أو من فهرس المراجع أولًا.');
  if(list.childElementCount!==shelf.size||!shelf.size){
   list.innerHTML=shelf.size?Array.from(shelf,code=>{
    const item=citeRecord(code,ar);
    return `<button type="button" data-pick="${code}" aria-pressed="false"><b></b><span>${html(item.title)}</span><small>${datedTitle(item,ar,n)}</small></button>`;
   }).join(''):'<p>'+empty+'</p>';
  }
  for(const b of all('[data-pick]')){
   const i=choices.indexOf(b.dataset.pick);
   b.setAttribute('aria-pressed',String(i>=0));b.disabled=i===-1&&choices.length>=5;
   b.querySelector('b').textContent=i<0?'+':n(i+1);
  }
  const use=!!choices.length;
  $('.pickCount').textContent=shelf.size?t('Selected','المختار')+' · '+n(choices.length)+' / '+n(5):'';
  $('.sendBar').hidden=!shelf.size;
  $('[data-do=postSelection]').disabled=!use;
  $('[data-do=clearSelection]').hidden=!use;
  $('.previewVisit').hidden=!use;
  $('.previewVisit').href=fileName('paths',ar)+'#'+visitKey(choices);
 }
 function sendList(items){
   if(!items.length)return;
   transmit('paths',visitKey(items),t('Walk with me through the Al Shuaibi Museum','رافقني في متحف الشعيبي')+'\n'+
    items.map((code,i)=>n(i+1)+' · '+citeRecord(code,ar).title).join('\n'));
 }
 function saveUI(){
  paintTrip();
  all('[data-do^="shelve-"]').forEach(b=>{
   const active=shelf.has(b.dataset.do.slice(7));
   b.setAttribute('aria-pressed',String(active));b.innerHTML=icon('save')+(active?t('Saved','محفوظ'):t('Save','احفظ'));
  });
  for(const display of all('.savedList')){
   const empty=t('Save a poem, question or reference to find it here.','احفظ قصيدة أو مسألة أو إحالة لتجدها هنا.');
   const note=shelfStored?t('Saved only in this browser.','محفوظ على هذا المتصفّح فقط.'):t('Storage is unavailable. These bookmarks last until this window is reloaded.','التخزين غير متاح. تبقى المحفوظات حتى إعادة تحميل الصفحة.');
   display.innerHTML=shelf.size?`<p>${note}</p>${Array.from(shelf,code=>{
     const s=citeRecord(code,ar);
     const label=s.page?t('p. ','ص ')+n(s.page):pick(groupsOfWorks[s.group]);
     return `<div>${link(s.route,'<span>'+html(s.title)+'</span><small>'+label+'</small>','savedTitle',s.fragment)}
       <button type="button" data-do="cite-${code}">${t('Cite','الإحالة')}</button>
       <button type="button" data-do="shelve-${code}" aria-label="${t('Remove ','حذف ')+html(s.title)}">${icon('cross')}</button></div>`;
   }).join('')}<button class="action" data-do="exportShelf">${t('Download citations','تنزيل الإحالات')}</button><button class="action" data-do="exportRIS">${t('Export RIS','تنزيل بصيغة RIS')}</button>${link('paths',icon('share')+t('Send a visit','أهدِ زيارة'),'action planLink','compose')}`:`<p>${empty}</p>`;
  }
 }
 on(main,'click',e=>{
  const picked=e.target.closest('[data-pick]')?.dataset.pick;
  if(picked&&shelf.has(picked)){
   const i=choices.indexOf(picked);
   if(i!==-1)choices.splice(i,1);else if(choices.length<5)choices.push(picked);
   history.replaceState({...history.state,picks:choices},'');paintTrip();return;
  }
  const b=e.target.closest('[data-do]');if(!b)return;
  const [cmd,...args]=b.dataset.do.split('-'),id=args.join('-');
  if(cmd==='sendRecord'){
   const f=familyFilms.find(p=>p.slug===id);
   if(f)transmit('family',id,pick(f.title)+'\nhttps://www.youtube.com/watch?v='+f.id);
  }
  if(cmd==='cite')copy(citeRecord(id,ar).plain);
  if(cmd==='ris')download([citeRecord(id,ar)],'ris');
  if(cmd==='exportRegister')download(all('[data-collection]:not([hidden])').map(el=>citeRecord(el.dataset.collection,ar)),'ris');
  if(cmd==='transmit'){
   const s=citeRecord(id,ar);
   const excerpt=id==='verse1'?catalogue.verses[1].split('<br>').slice(0,2).join('\n')+'\n':'';
   transmit(s.route,s.fragment,excerpt?excerpt+s.credit+' · '+t('Family wording','برواية الأسرة'):s.plain);
  }
  if(cmd==='postRoute')sendList(invitation);
  if(cmd==='postSelection')sendList(choices);
  if(cmd==='clearSelection'){
    choices.splice(0);history.replaceState({...history.state,picks:[]},'');paintTrip();$('.pickList button')?.focus();
  }
  if(cmd==='sendJourney')transmit('home','',t('Between Two Shores · Sheikh Amer Al Shuaibi','بين ضفّتين · الشيخ عامر الشعيبي'));
  if(cmd==='shelve'){
   const was=shelf.has(id),list=b.closest('.savedList');
   if(!isPublicMark(id))return;
   if(was){
     shelf.delete(id);
     if(choices.includes(id))choices.splice(choices.indexOf(id),1);
   }else shelf.add(id);
   const value=JSON.stringify([...shelf]);set('shelf',value);shelfStored=get('shelf')===value;
   saveUI();
   if(list){
    const next=list.querySelector('a');if(next)next.focus();else{list.tabIndex=-1;list.focus()}
   }
   tell(was?t('Removed from your shelf','أُزيل من الرفّ'):shelfStored?t('Saved to your shelf','أُضيف إلى الرفّ'):t('Saved for this visit','حُفظ لهذه الزيارة'));
  }
  if(cmd==='exportShelf'||cmd==='exportRIS')download([...shelf].map(x=>citeRecord(x,ar)),cmd==='exportRIS'?'ris':'txt');
 });
 saveUI();
 if(page.key==='references'){
  const list=all('[data-collection]'),input=$('#lookUp'),fields=list.map(el=>normalize([false,true].map(locale=>citeRecord(el.dataset.collection,locale).plain).join(' ')));
  function filterIndex(){
   const bits=normalize(input.value).split(' ').filter(Boolean);
   const filter=$('#collectionKind').value;
   $('[data-do=resetRecords]').hidden=!filter&&!bits.length;
   let shown=0;
   list.forEach((el,i)=>{el.hidden=!!(filter&&citeRecord(el.dataset.collection,ar).group!==+filter)||!bits.every(k=>fields[i].includes(k));if(!el.hidden)shown++});
   for(const group of all('.recordGroup'))group.hidden=!group.querySelector('[data-collection]:not([hidden])');
   $('.recordCount').textContent=shown?n(shown)+' '+t('records','بطاقة'):t('No records match. Try fewer words or a different type.','لم نجد بطاقات مطابقة. جرّب كلمات أقلّ أو نوعًا آخر.');
   $('[data-do=exportRegister]').disabled=shown===0;
  }
  const select=$('#collectionKind');
  input.value=history.state?.registerQuery||'';select.value=history.state?.collectionKind||'';
  on(select,'change',()=>{history.replaceState({...history.state,collectionKind:select.value},'');filterIndex()});
  on($('[data-do=resetRecords]'),'click',()=>{
    select.value=input.value='';history.replaceState({...history.state,collectionKind:'',registerQuery:''},'');
    filterIndex();input.focus();
  });
  on(input,'input',()=>{history.replaceState({...history.state,registerQuery:input.value},'');filterIndex()});
  filterIndex();
 }
 if(page.key==='coast')mountCoast({page,main,on,section,href,transmit});
 if(page.key==='atlas')mountEast({main,on});
 if(page.key==='biography'){
  const choices=all('button[data-life]'),sheets=all('.lifePaper article');
  let current=choices.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  function change(i){
    current=(i+choices.length)%choices.length;
    choices.forEach((button,j)=>{
      button.setAttribute('aria-pressed',String(j===current));sheets[j].hidden=j!==current;
    });
    const anchor=sheets[current].id;
    history.replaceState({...history.state,reading:anchor},'',href('biography',ar,anchor));
    document.querySelector('header .lang').href=fileName('biography',!ar)+'#'+anchor;
  }
  on($('.lifeBook'),'click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.life!==undefined)change(+b.dataset.life);
   if(b.dataset.do==='lifeNext'||b.dataset.do==='lifePrev')change(current+(b.dataset.do==='lifeNext'?1:-1));
  });
  on($('.roleDial'),'keydown',e=>{
   const d={ArrowDown:1,ArrowUp:-1,ArrowLeft:ar?1:-1,ArrowRight:ar?-1:1,Home:-current,End:choices.length-1-current}[e.key];
   if(d!==undefined){e.preventDefault();change(current+d);choices[current].focus()}
  });
 }
 if(page.key==='hearing'){
  const group=$('.judgement');
  on(group,'click',e=>{
   const opt=e.target.closest('[data-branch]');if(!opt)return;
   const value=Number(opt.dataset.branch);
   group.dataset.state=String(value);$('.askFirst').hidden=true;
   all('[data-branch]').forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(value===i));$('#response-'+i).hidden=value!==i;
   });
   const branch=decisions[value][0];
   history.replaceState({...history.state,branch},'',href('hearing',ar,branch));
   document.querySelector('header .lang').href=fileName('hearing',!ar)+'#'+branch;
  });
 }
 if(page.key==='family'){
  on($('.oralHistory'),'click',e=>{
   const b=e.target.closest('[data-oral]');if(!b)return;
   all('[data-oral]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));
   all('.oral').forEach(row=>row.hidden=b.dataset.oral!=='all'&&b.dataset.oral!==row.dataset.topic);
   $('.oralTotal').textContent=n(all('.oral:not([hidden])').length)+t(' recordings',' تسجيلات');
  });
 }
 if(page.key==='genealogy'){
  for(const group of all('[data-kin]')){
   const i=+group.dataset.kin,nodes=Array.from(group.querySelectorAll('button'));
   function choose(j){
    nodes.forEach((b,index)=>{b.classList.toggle('lit',index<=j);b.setAttribute('aria-pressed',String(index===j))});
    group.querySelector('.kinReadout').textContent=familyChain(i,j,ar);
    history.replaceState({...history.state,['kin'+i]:j},'');
   }
   if(nodes[history.state?.['kin'+i]])choose(history.state['kin'+i]);
   on(group,'click',e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.ancestor)});
   on(group,'keydown',e=>{
    const j=nodes.indexOf(e.target);if(j<0)return;
    const byKey={Home:0,End:nodes.length-1,ArrowRight:j+(ar?-1:1),ArrowLeft:j+(ar?1:-1)};
    if(nodes[byKey[e.key]]){e.preventDefault();choose(byKey[e.key]);nodes[byKey[e.key]].focus()}
   });
  }
 }
 if(page.key!=='library')return;
 const input=$('.termField input'),pager=$('.pager'),jumpField=$('.pager input'),tabs=all('.kindBar a'),topics=all('.topics a'),more=$('.fullSearch');
 let current=leafState(section),desk=page.book;
 const reading=mountCopies({main,t,n,ar,normalize,on,cleanup,tell,leaf:()=>current});
 const toNumber=value=>Number(normalize(value));
 const terms=deskIndex.map(x=>normalize([x.name,x.desc||[],readerContexts[x.p]||[],x.p,x.number||'',x.k==='d'?[21,25,121].includes(x.p)?catalogue.verses[1].replaceAll('<br>',' '):'':x.number===3?answerText.flat().join(' ')+' اغنام sheep':''].flat().join(' ')));
 function mark(){
  const val=normalize(input.value),bits=val.split(' ').filter(Boolean);
  let visible=0;
  topics.forEach((a,i)=>{
   const entry=deskIndex[i];
   a.hidden=bits.length?!bits.every(w=>terms[i].includes(w)||(Number(w)>=entry.p&&Number(w)<=entry.end)):entry.k!==current.k;
   if(!a.hidden)visible++;
   if(entry.id===current.id)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
  for(const element of tabs)element.classList.toggle('on',!bits.length&&element.dataset.leaf[0]===current.k);
  $('.termCount').textContent=bits.length?n(visible)+t(' matches in both works',' من نتائج البحث في الكتابين'):current.k==='d'?t('19 songs and 56 other headings','١٩ نشيدًا و٥٦ مدخلًا آخر'):t('17 questions · Appendix V','١٧ مسألة · الملحق الخامس');
  more.hidden=!bits.length;
  const path=new URL('https://lib.ibadi.net/search');
  path.searchParams.set('book',current.k==='d'?'2443':'1718');path.searchParams.set('mode','ranked');
  path.searchParams.set('q',input.value.trim().slice(0,160));more.href=path.href;
  more.innerHTML=(current.k==='d'?t('Search the Diwan text at the library','ابحث في نص الديوان بالمكتبة'):t('Search all four volumes at the library','ابحث في الأجزاء الأربعة بالمكتبة'))+icon('ext');
 }
 function adjust(){
  const list=$('.topics'),here=list.querySelector('[aria-current]');
  if(!here||here.hidden)return;
  const rect=here.getBoundingClientRect(),box=list.getBoundingClientRect();
  if(rect.bottom>box.bottom||rect.top<box.top){
   const above=here.previousElementSibling;
   list.scrollTop+=(above&&!above.hidden?above:here).getBoundingClientRect().top-box.top;
  }
 }
 function select(s,{reveal=false,initial=false}={}){
  const last=current;current=s;
  const ed=editions[s.k],code=leafCode(s);
  jumpField.value=n(s.page);$('.extent').textContent='/ '+(s.k==='q'?n(432)+'–':'')+n(ed.last);
  for(const b of all('[data-do=prevPage]'))b.disabled=s.page<=ed.first;
  for(const b of all('[data-do=nextPage]'))b.disabled=s.page>=ed.last;
  if(!initial){
   $('.leaf').innerHTML=desk.panel(s);
   history.replaceState({...history.state,folio:code},'',href('library',ar,code));
   document.querySelector('header .lang').href=fileName('library',!ar)+'#'+code;
   reading.turn(last);
   saveUI();
  }
  mark();adjust();
  if(reveal){
   const leaf=$('.leaf');leaf.tabIndex=-1;leaf.focus({preventScroll:true});
   if(matchMedia('(max-width: 800px)').matches||leaf.getBoundingClientRect().top<0)leaf.scrollIntoView({block:'start'});
  }
  const sync=$('[data-pair-current]');sync.textContent=pick(ed.title)+' · '+n(s.page);
 }
 function turnTo(k,p,reveal=false){
  const ed=editions[k];
  if(!Number.isInteger(p)||p<ed.first||p>ed.last){
   tell(t('Choose a page in the range ','اختر صفحة بين ')+n(ed.first)+' – '+n(ed.last));jumpField.value=n(current.page);return;
  }
  if(current.k==='q'&&p>=current.p&&p<=current.end)select({...current,page:p},{reveal});
  else select(leafState((k==='q'?'r':'d')+p),{reveal});
 }
 input.value=history.state?.deskQuery||'';
 on(input,'input',()=>{history.replaceState({...history.state,deskQuery:input.value},'');mark();$('.topics').scrollTop=0});
 on(pager,'submit',e=>{e.preventDefault();turnTo(current.k,toNumber(jumpField.value))});
 on(main,'click',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
  const dest=e.target.closest('a[data-leaf],.savedList .savedTitle');
  if(dest&&(dest.dataset.leaf||dest.getAttribute('href').startsWith(fileName('library',ar)+'#'))){
   e.preventDefault();
   const tab=!!dest.closest('.kindBar');
   if(tab){input.value='';history.replaceState({...history.state,deskQuery:''},'')}
   const target=dest.dataset.leaf||dest.hash.slice(1);
   select(leafState(target),{reveal:!tab});
   return;
  }
  const cmd=e.target.closest('button')?.dataset.do;
  if(cmd==='prevPage'||cmd==='nextPage')turnTo(current.k,current.page+(cmd==='prevPage'?-1:1));
 });
 // Targets inside this room do not unload a visitor's private copies.
 on(main,'click',e=>{
   const a=e.target.closest('.readingShortcuts a');
   if(a&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
    e.preventDefault();const section=main.querySelector(a.hash);
    section.tabIndex=-1;section.focus({preventScroll:true});section.scrollIntoView({block:'start'});
   }
 });
 select(current,{initial:true});
}
