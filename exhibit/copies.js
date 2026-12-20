// A two-column desk for the reader's own documents. The selected bytes stay in
// memory and leave it when the reader closes the book or leaves the library.
// Transfer open workers to a new translation of this room only. No local storage.
let deskTransfer=[];
function mountCopies({main,t,n,ar,normalize,on,cleanup,tell,leaf}){
 const incoming=deskTransfer;deskTransfer=[];
 const sync=main.querySelector('.syncPages'),pair=main.querySelector('.pairFiles'),views=[];
 let disposed=false;
 function placed(){
  const count=views.filter(s=>s.book).length;sync.hidden=!count;
  pair.classList.toggle('placed',!!count);
  pair.classList.toggle('together',count===2);
  views.forEach(s=>s.row.classList.toggle('holding',!!s.book));
 }
 function mount(row){
  const $=sel=>row.querySelector(sel);
  const file=$('input[type=file]'),holder=$('.pdfWindow'),canvas=$('canvas'),info=$('[data-file-status]'),ops=$('.localTools'),pick=$('.filePick'),tied=$('.couple input'),number=$('.copyMove input');
  const search=$('.fileSearch'),out=$('.fileResult'),results=$('.foundLeaves'),words=$('.extracted');
  let job,paint,scan=0,task=0,zoom=1,pageNo=1,offset=0,slot=0,raf,boxWidth=0;
  const state={row,book:null,turn,close,pass,accept};
  function pass(){
   if(!state.book)return null;
   const pack={book:state.book,job,offset,pageNo,zoom,coupled:tied.checked,kind:leaf().k,query:search.querySelector('input').value,
       open:search.closest('details').open,scroll:holder.scrollTop,left:holder.scrollLeft};
   job=null;state.book=null;
   return pack;
  }
  function accept(pack){
   if(!pack)return;
   state.book=pack.book;job=pack.job;offset=pack.offset;zoom=pack.zoom;
   tied.checked=pack.coupled&&leaf().k===pack.kind;
   ops.hidden=false;pick.hidden=true;placed();
   search.querySelector('input').value=pack.query;search.closest('details').open=pack.open;
   show(tied.checked?leaf().page+offset:pack.pageNo).then(()=>{
    if(!disposed){holder.scrollTop=pack.scroll;holder.scrollLeft=pack.left}
   });
  }
  function close(){
   task++;slot++;scan++;paint?.cancel();paint=null;
   job?.destroy()?.catch(()=>{});job=null;state.book=null;file.value='';
   canvas.width=canvas.height=2;ops.hidden=true;pick.hidden=false;
   results.replaceChildren();words.textContent=out.textContent=info.textContent='';zoom=1;
   search.reset();search.removeAttribute('aria-busy');tied.checked=true;
   if(!disposed)placed();
  }
  async function show(pageNumber,tune=false){
   const doc=state.book;if(!doc||disposed)return;
   const key=++task;
   paint?.cancel();paint=null;
   if(!Number.isInteger(pageNumber)||pageNumber<1||pageNumber>doc.numPages){
    info.textContent=t('Outside this file. Enter a PDF page from 1 to ','خارج حدود الملف. أدخل صفحة PDF من ١ إلى ')+n(doc.numPages);
    if(tune){number.value=n(pageNo);return}
    canvas.width=canvas.height=2;canvas.removeAttribute('aria-label');canvas.removeAttribute('role');
    words.textContent='';number.value='';pageNo=pageNumber;
    $('[data-do=before]').disabled=pageNo<=1;
    $('[data-do=after]').disabled=pageNo>=doc.numPages;
    return;
   }
   pageNo=pageNumber;
   if(tune)offset=pageNumber-leaf().page;
   number.value=n(pageNumber);
   $('.copyMove bdi').textContent='/ '+n(doc.numPages);
   $('[data-do=before]').disabled=pageNo<=1;
   $('[data-do=after]').disabled=pageNo>=doc.numPages;
   $('.sizing output').textContent=n(Math.round(zoom*100))+'%';
   $('[data-do=grow]').disabled=zoom>=4;$('[data-do=shrink]').disabled=zoom<=.75;
   info.textContent=t('Opening page…','تُفتح الصفحة…');
   try{
    const page=await doc.getPage(pageNo);
    if(task!==key||disposed)return;
    const unit=page.getViewport({scale:1});
    const width=Math.max(205,holder.clientWidth-3)*zoom;
    const scale=Math.min(width*Math.min(2,devicePixelRatio||1)/unit.width,Math.sqrt(4500000/(unit.width*unit.height)));
    const v=page.getViewport({scale});
    canvas.width=Math.max(1,Math.floor(v.width));canvas.height=Math.max(1,Math.floor(v.height));
    canvas.style.width=width+'px';canvas.style.height='auto';
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',t('PDF page ','ورقة الملف ')+n(pageNo));
    const render=page.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport:v,annotationMode:0});
    paint=render;await render.promise;
    if(task!==key||disposed)return;
    paint=null;
    info.textContent=t('PDF page ','ورقة الملف ')+n(pageNo)+(tied.checked?' · '+t('Linked to ','مرتبطة بصفحة ')+n(leaf().page):'');
    const tx=await page.getTextContent();
    if(task!==key||disposed)return;
    words.textContent=tx.items.map(i=>i.str).join(' ').slice(0,50000);
    if(!words.textContent.trim())words.textContent=t('A scanned page with no embedded text. Try the museum index.','ورقة مصوّرة دون نص مضمّن. يمكنك البحث في فهرس المتحف.');
    page.cleanup();
   }catch(err){if(task===key&&!disposed&&err.name!=='RenderingCancelledException')info.textContent=t('This page could not be displayed.','تعذّر عرض هذه الصفحة.')}
  }
  function turn(previous){
   if(!state.book||!tied.checked)return;
   if(previous.k!==leaf().k){
    tied.checked=false;info.textContent=t('Book changed. This copy stays on its own page.','تغيّر الكتاب. بقيت هذه النسخة في صفحتها.');return;
   }
   holder.scrollTop=0;show(leaf().page+offset);
  }
  on(file,'change',async()=>{
   const pdf=file.files?.[0];if(!pdf)return;
   close();const selected=slot;
   if(pdf.size>180*1024*1024){info.textContent=t('Choose a PDF smaller than 180 MB.','اختر ملف PDF أقل من ١٨٠ ميغابايت.');return}
   info.textContent=t('Reading on this device…','تجهيز النسخة على هذا الجهاز…');
   try{
    const head=await pdf.slice(0,1024).text();if(!head.includes('%PDF-'))throw Error('format');
    await Promise.all([loadFeature('paper'),location.protocol==='file:'?loadFeature('worker'):Promise.resolve()]);
    if(disposed||slot!==selected)return;
    const data=await pdf.arrayBuffer();
    if(disposed||slot!==selected)return;
    job=window.readMuseumFile(data);
    const doc=await job.promise;
    if(disposed||slot!==selected){doc.destroy().catch(()=>{});return}
    state.book=doc;
    ops.hidden=false;pick.hidden=true;placed();
    const l=leaf(),start=doc.numPages>=l.page?l.page:1;
    holder.scrollTop=0;
    await show(start,true);
    if(disposed||slot!==selected)return;
    holder.focus({preventScroll:true});
   }catch(error){
    if(slot!==selected||disposed)return;
    close();info.textContent=t('Choose an unprotected PDF that opens in your browser.','اختر ملف PDF غير محمي يمكن فتحه في المتصفّح.');
   }
  });
  on(row,'click',e=>{
   const btn=e.target.closest('button'),cmd=btn?.dataset.do;
   if(btn?.dataset.filepage)show(+btn.dataset.filepage,true);
   if(cmd==='discard'){close();file.focus();return}
   if(cmd==='grow'||cmd==='shrink'){zoom=Math.min(4,Math.max(.75,zoom+(cmd==='grow'?.25:-.25)));show(pageNo)}
   if(cmd==='after'||cmd==='before'){holder.scrollTop=0;show(pageNo+(cmd==='before'?-1:1),true)}
  });
  on(number,'change',()=>show(Number(normalize(number.value)),true));
  on(number,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();number.blur();holder.focus({preventScroll:true})}});
  on(tied,'change',()=>show(pageNo,true));
  on(search,'submit',async e=>{
   e.preventDefault();
   const term=normalize(search.querySelector('input').value);
   const doc=state.book;if(!term||!doc)return;
   search.setAttribute('aria-busy','true');
   const check=++scan;
   results.replaceChildren();let count=0,hasText=false;
   try{
    for(let p=1;p<=doc.numPages;p++){
     if(disposed||check!==scan)return;
     if(p%7===1)out.textContent=t('Searching page ','جارٍ البحث في الورقة ')+n(p)+' / '+n(doc.numPages);
     const sheet=await doc.getPage(p);
     const text=normalize((await sheet.getTextContent()).items.map(r=>r.str).join(' '));
     if(disposed||check!==scan)return;
     if(p!==pageNo)sheet.cleanup();
     if(text)hasText=true;
     if(!text.includes(term))continue;
     const btn=document.createElement('button');btn.type='button';btn.className='pill';btn.textContent=n(p);btn.dataset.filepage=String(p);
     results.append(btn);count++;
    }
    out.textContent=hasText?(n(count)+t(' matching pages',' من الصفحات المطابقة')):t('No searchable text in this scan. Use the bilingual index above.','لم نجد نصًّا قابلًا للبحث في هذه المصوّرة. استخدم الفهرس أعلاه.');
   }catch{if(check===scan)out.textContent=t('Search could not finish.','تعذّر إتمام البحث.')}
   finally{if(check===scan)search.removeAttribute('aria-busy')}
  });
  if(window.ResizeObserver){
  const observer=new ResizeObserver(()=>{
   if(!state.book||!holder.clientWidth||Math.abs(holder.clientWidth-boxWidth)<4)return;
   boxWidth=holder.clientWidth;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(!paint)show(pageNo)});
  });
  observer.observe(holder);cleanup.push(()=>{observer.disconnect();cancelAnimationFrame(raf)});
  }
  return state;
 }
 for(const s of main.querySelectorAll('.localCopy'))views.push(mount(s));
 views.forEach((v,i)=>v.accept(incoming[i]));
 cleanup.push(dest=>{
   disposed=true;
   if(dest==='library')deskTransfer=views.map(v=>v.pass());
   views.forEach(s=>s.close());
 });
 return {turn:prev=>views.forEach(x=>x.turn(prev))};
}
