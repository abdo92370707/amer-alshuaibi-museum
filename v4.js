(()=>{
const all=s=>Array.from(document.querySelectorAll(s)),q=s=>document.querySelector(s),norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0640\u064b-\u065f\u0670]/g,'').replace(/ى/g,'ي');
if(q('#find')){
 const filter=()=>{let n=0;for(const a of all('.cards article')){a.hidden=!norm(a.textContent).includes(norm(q('#find').value.trim()));if(!a.hidden)n++}q('output').textContent=n+' نتيجة'};
 q('#find').oninput=filter;filter();let size=100;for(const [id,d] of [['plus',15],['minus',-15]])q('#'+id).onclick=()=>{size=Math.min(190,Math.max(85,size+d));q('.cards').style.fontSize=size+'%'};
 q('#print').onclick=()=>window.print();
 for(const b of all('[data-share]'))b.onclick=async()=>{const url=location.href.split('#')[0]+'#'+b.dataset.share;try{await navigator.clipboard.writeText(url);b.textContent='نُسخ الرابط'}catch{prompt('انسخ الرابط',url)}};
}
const stops=all('[data-time]'),audio=q('.folio audio');
if(audio){function show(t){let i=stops.filter(b=>+b.dataset.time<=t+.02).length-1;stops.forEach((b,j)=>{q('#stop'+j).hidden=i!==j;b.setAttribute('aria-current',String(i===j))})}
stops.forEach(b=>b.onclick=()=>{show(+b.dataset.time);audio.currentTime=+b.dataset.time});audio.ontimeupdate=()=>{if(!audio.paused)show(audio.currentTime)};audio.onseeked=()=>show(audio.currentTime);show(0)}
for(const chart of all('.atlas-chart')){let box=document.createElement('div'),tools=document.createElement('div');box.className='pan4';tools.className='zoom4';chart.before(tools,box);box.append(chart);for(const n of [100,150,200]){let b=document.createElement('button');b.textContent=n+'%';b.setAttribute('aria-label','مقياس الخريطة '+n+'%');b.onclick=()=>{chart.style.width=n+'%';box.scrollLeft=(box.scrollWidth-box.clientWidth)/2};tools.append(b)}}
for(const list of all('.col-lineage-list')){let names=Array.from(list.children,x=>x.textContent.trim()),sel=document.createElement('select'),out=document.createElement('p');sel.className='family4';sel.setAttribute('aria-label','تتبّع الأسماء في هذا الفرع');out.setAttribute('role','status');sel.add(new Option('تتبّع الأسماء في هذا الفرع',''));names.forEach((n,i)=>sel.add(new Option((i+1)+' · '+n,i)));sel.onchange=()=>out.textContent=sel.value===''?'':names.slice(0,+sel.value+1).join(' ← ');list.before(sel,out)}
})();
