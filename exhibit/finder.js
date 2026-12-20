// The build and the browser must agree on diacritics, Arabic letter forms and numerals.
function searchText(str){
 return String(str).toLowerCase().normalize('NFD').replace(/[\u0640\p{M}]/gu,'')
   .replace(/[ىئ]/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه')
   .replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[۰-۹]/g,x=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(x))
   .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
// Keep one compact record for each destination. Language changes the label, not the sources.
function searchRecords(plainText){
 const rows=museum(false,'search').searchRows(),arabic=museum(true,'search').searchRows(),destinations=new Map();
 rows.forEach(([key,id,label,description],i)=>{
   const [otherKey,otherId,otherLabel,otherDescription]=arabic[i];
   if(otherKey!==key||otherId!==id)throw Error('Unpaired search target '+key);
   const dest=key+(id?'#'+id:'');
   let row=destinations.get(dest);
   if(!row){
     row={key,id,alias:searchText(topicWords[dest]||''),labels:'',text:''};
     destinations.set(dest,row);
   }
   row.title=[label,otherLabel];
   row.labels+=searchText(label+' '+otherLabel)+' ';
   row.text+=searchText(description+(description===otherDescription?'':' '+otherDescription))+' ';
 });
 for(const row of destinations.values()){
   if(!row.id)for(const ar of [false,true])row.text+=searchText(plainText(museum(ar,row.key).main()))+' ';
 }
 return [...destinations.values()];
}
let finderData,finderRows;
function prepareFinder(){
 if(!finderData)finderData=loadFeature('find').then(()=>{
   if(!Array.isArray(window.museumFinder))throw Error('Index unavailable');
   return window.museumFinder;
 }).catch(()=>searchRecords(markup=>{
   // A previously downloaded exhibition may have lost the optional index.
   const template=document.createElement('template');
   template.innerHTML=markup;
   template.content.querySelectorAll('footer,nav,svg,button,noscript').forEach(x=>x.remove());
   return template.content.textContent;
 })).then(rows=>{
   for(const row of rows)row.all=row.labels+' '+row.alias+' '+row.text;
   finderRows=rows;return rows;
 });
 return finderData;
}
function mountFinder({page,input,main,on}){
 const {ar,n,t}=page,step=12;
 const results=main.querySelector('#matches'),tally=main.querySelector('.tally');
 const shortcuts=[
   ['Wete','ويتة'],['The sheep','الأغنام'],['Kaws','الكوس'],['1908','١٩٠٨'],
   ['Family lineage','النسب'],['Recordings','التسجيلات'],['Kishkash','كشكاش'],['The Pemba survey','خريطة بيمبا']
 ];
 let index=finderRows,options,hits=[],shown=0;
 function distance(a,b){
   let row=Array.from({length:b.length+1},(_,i)=>i);
   for(let i=1;i<=a.length;i++){
     const next=[i];
     for(let j=1;j<=b.length;j++)next.push(Math.min(next[j-1]+1,row[j]+1,row[j-1]+Number(a[i-1]!==b[j-1])));
     row=next;
   }
   return row[b.length];
 }
 function suggestions(query){
   const terms=shortcuts.map(item=>item[+ar]);
   if(query.length<3||query.length>32||!index)return terms.slice(0,5);
   if(!options){
     const labels=index.map(row=>row.title[+ar]);
     const names=new Set([...shortcuts.flat(),...labels.flatMap(label=>[label,...label.split(/\s+/)])]);
     options=[...names].filter(s=>s&&s.length<36).map(s=>[s,searchText(s)]);
   }
   const closest=options.filter(([,s])=>Math.abs(s.length-query.length)<3)
     .map(([label,s])=>[label,distance(query,s)]).filter(([,d])=>d<=Math.min(3,Math.ceil(query.length*.35)))
     .sort((a,b)=>a[1]-b[1]).slice(0,2).map(([s])=>s);
   return [...new Set([...closest,...terms])].slice(0,5);
 }
 function nextBatch(count,focus=false){
   const start=shown;
   shown=Math.min(shown+count,hits.length);
   const links=hits.slice(start,shown).map(({row:{key,id,title}})=>
     page.link(key,`<small>${labels[key][+ar]}</small><bdi>${html(title[+ar])}</bdi>${icon('arrow')}`,'result',id)
   ).join('');
   results.querySelector('[data-more]')?.remove();
   const more=shown<hits.length?`<button type="button" class="pill" data-more>${t('Show more results','اعرض مزيدًا من النتائج')} ${icon('plus')}</button>`:'';
   results.insertAdjacentHTML('beforeend',links+more);
   tally.textContent=shown<hits.length?t('Showing '+n(shown)+' of '+n(hits.length)+' results','المعروض '+n(shown)+' من '+n(hits.length)+' نتيجة'):
     hits.length===1?t('One result','نتيجة واحدة'):n(hits.length)+t(' results',' نتيجة');
   history.replaceState({...history.state,q:input.value,shown},'');
   if(focus)results.children[start]?.focus();
 }
 function search(){
   const phrase=searchText(input.value),terms=phrase.split(' ').filter(Boolean);
   const remembered=history.state?.q===input.value?history.state.shown:0;
   results.replaceChildren();
   hits=[];shown=0;
   if(!index&&terms.length){
     tally.textContent=t('Searching both languages…','جارٍ البحث باللغتين…');
     history.replaceState({...history.state,q:input.value,shown:remembered},'');
     return;
   }
   if(terms.length){
     const match=v=>terms.every(s=>v.includes(s));
     for(const row of index){
       if(!match(row.all))continue;
       const score=(match(row.alias)?110:0)+(match(row.labels)?60:0)
         +(row.labels.includes(phrase)?20:0)+(row.alias.includes(phrase)?15:0)
         +(row.id?10:0)+(row.text.includes(phrase)?5:0);
       hits.push({row,score});
     }
     hits.sort((a,b)=>b.score-a.score);
     if(hits.length){
       nextBatch(Math.max(step,Number.isInteger(remembered)?remembered:0));
       return;
     }
   }
   history.replaceState({...history.state,q:input.value,shown:0},'');
   tally.textContent=terms.length?t('No matches. Try a different word.','لا توجد نتائج. جرّب كلمة أخرى.'):
     t('Explore a name, a place or a question','ابحث عن اسم أو مكان أو مسألة');
   results.innerHTML='<div class="ideas">'+suggestions(phrase).map(s=>'<button type="button" data-do="idea" class="pill" dir="auto">'+html(s)+'</button>').join('')+'</div>';
 }
 on(results,'click',e=>{if(e.target.closest('[data-more]'))nextBatch(step,true)});
 if(!index)prepareFinder().then(rows=>{
   index=rows;
   if(input.isConnected&&input.value)search();
 });
 return search;
}
