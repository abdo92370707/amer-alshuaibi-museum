// A CSS perspective camera inside a twelve-sided gallery. Only the facing wall
// and its immediate neighbours carry image material when the camera is at rest.
const galleryRatio = [1280/848,2/3,16/9,16/9,1.5,2/3,1680/1116,1280/854,2304/694,1.5,1.5,.75];
function galleryHTML({ar,pick,btn,round,t,n,link}){
 const prefix=t('Photography gallery','قاعة الصور');
 const grid='<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 1h6v6H1zm10 0h6v6h-6zM1 11h6v6H1zm10 0h6v6h-6z"/></svg>';
 return `<section class="rotunda" aria-label="${prefix}" aria-roledescription="${t('carousel','معرض دوّار')}">
  <div class="roomStrip"><div class="over">${prefix}</div>${link('gallery',grid+t('All photographs','كل الصور'),'gridLink','photographs')}</div>
  <div class="hall" dir="ltr">
   <div class="camera"><div class="circle">
    ${catalogue.photos.map((p,i)=>`<div class="wall" aria-hidden="true" data-wall="${i}" style="--wall:${(ar?1:-1)*i*30}deg;--ratio:${galleryRatio[i]}">
      <div class="wash"></div><div class="cornice"></div><div class="plinth"></div>
      <div class="hanging"><div class="mount"><div class="print"></div></div><div class="plaque" dir="${ar?'rtl':'ltr'}">${n(String(i+1).padStart(2,'0'))}</div></div>
      <div class="bounce"></div>
    </div>`).join('')}
   </div></div>
   <div class="polish"></div>
   <div class="walk" dir="${ar?'rtl':'ltr'}">
    ${round('wallBack','back',t('Previous wall','الجدار السابق'))}
    ${btn('wallOpen',icon('fit'),'walkOpen',t('Inspect this photograph','افحص الصورة'))}
    ${round('wallNext','arrow',t('Next wall','الجدار التالي'))}
   </div>
  </div>
  <div class="labelDesk">
   <div class="labelHeading" aria-live="polite" aria-atomic="true"><small id="wallPlace"></small><h2 id="wallTitle"></h2><div id="wallOwner"></div></div>
   <div class="wallIndex"><div class="positions" aria-hidden="true"></div>
    <div class="wallCount"></div></div>
   ${btn('wallOpen',icon('fit')+t('Examine photograph','افحص الصورة'),'action')}
  </div>
 </section>`;
}

function mountGallery({page,hash,listen,open,href,sound}){
 const photos=catalogue.photos, count=photos.length;
 const $=s=>document.querySelector(s), stage=$('.rotunda'),hall=$('.hall'),circle=$('.circle');
 const walls=Array.from(circle.children);
 const {ar,t,n,credit}=page;
 const direction=ar?-1:1;
 const bounded=i=>((i%count)+count)%count;
 let step=/^view-([1-9]|1[0-2])$/.test(hash)?Number(hash.slice(5))-1:0;
 let gesture=null, suppress=false, timer;
 const place=i=>i<8?t('Wadi Bani Khalid · Oman','وادي بني خالد · عُمان'):t('Pemba · Zanzibar','بيمبا · زنجبار');
 function illuminate(index,active){
   const wall=walls[index],p=photos[index];
   const url=p.image;
   const print=wall.querySelector('.print');
   if(!print.firstChild){
     const img=document.createElement('img');
     img.alt='';img.fetchPriority=active?'high':'low';img.decoding='async';img.src=url;
     print.append(img);
     wall.style.setProperty('--echo','url("'+new URL(url,document.baseURI).href+'")');
   }
 }
 function trim(){
   const center=bounded(step);
   walls.forEach((wall,i)=>{
     const near=[center,bounded(center-1),bounded(center+1)].includes(i);
     if(!near){wall.querySelector('.print').replaceChildren();wall.style.removeProperty('--echo')}
   });
 }
 function present(update=true){
   const i=bounded(step),p=photos[i],k=+ar;
   sound.place(i===11?'market':i>=8?'shore':'wadi');
   const pos='view-'+(i+1);
   clearTimeout(timer);
   illuminate(i,true);
   illuminate(bounded(i-1),false);illuminate(bounded(i+1),false);
   walls.forEach((wall,j)=>wall.classList.toggle('facing',i===j));
   circle.style.setProperty('--turn',step*30*direction+'deg');
   $('#wallPlace').textContent=place(i)+'　/　'+p.date[k];
   $('#wallTitle').textContent=p.title[k];
   $('#wallOwner').innerHTML=credit(p);
   $('.walkOpen').setAttribute('aria-label',t('Examine ','افحص ')+p.title[k]);
   $('.wallCount').textContent=n(String(i+1).padStart(2,'0'))+'　/　'+n(count);
   $('.positions').innerHTML=photos.map((_,j)=>'<i class="'+(j===i?'selected':'')+'"></i>').join('');
   if(update){
     history.replaceState({...history.state,wall:i},'',href('gallery',ar,pos));
     $('header .lang').href=fileName('gallery',!ar)+'#'+pos;
   }
   timer=setTimeout(trim,1040);
 }
 function change(d){step+=d;present()}
 present(false);
 requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.add('set')));
 listen(stage,'click',e=>{
   const cmd=e.target.closest('[data-do]')?.dataset.do;
   if(!cmd||suppress)return;
   if(cmd==='wallNext')change(1);
   if(cmd==='wallBack')change(-1);
   if(cmd==='wallOpen')open(String(bounded(step)));
 });
 listen(document,'keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]')||hall.getBoundingClientRect().bottom<80)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();change((e.key==='ArrowRight'?1:-1)*direction);
   }
 });
 listen(hall,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('.round'))return;
   gesture=[e.clientX,e.clientY,e.pointerId];suppress=false;
   e.target.setPointerCapture(e.pointerId);
 });
 listen(hall,'pointerup',e=>{
   if(!gesture||e.pointerId!==gesture[2])return;
   const dx=e.clientX-gesture[0],dy=e.clientY-gesture[1];gesture=null;
   if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)){
     suppress=true;change(-Math.sign(dx)*direction);
     setTimeout(()=>suppress=false,240);
   }
 });
 listen(hall,'pointercancel',()=>{gesture=null});
 return {
   select(id){if(+id!==bounded(step)){step+=bounded(+id-bounded(step)+6)-6;present()}},
   dispose(){clearTimeout(timer)}
 };
}
