(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),num=n=>n.toLocaleString('ar-EG'),hash=()=>location.hash.slice(1);
if($('#land')){
 const scenes=[['settlement','بيوت عند سفح الجبل'],['falaj','الفلج بين النخيل'],['canyon','الممرّ المائي']];let i=0;
 for(const [id,d] of [['back5',-1],['next5',1]])$('#'+id).onclick=()=>{i=(i+d+3)%3;let [file,title]=scenes[i];$('#land').src='assets/images/'+file+'-wadi-khalid.webp';$('#land').alt=title+' في وادي بني خالد اليوم';$('#credit5').textContent=title+' · '+num(i+1)+' من ٣'}
}
if($('#routes')){
 const steps=all('.step5'),key='museum.path.v5';
 function route(focus){let current=steps.find(e=>e.id===hash()),menu=$('#routes'),resume=$('#resume5');menu.hidden=!!current;steps.forEach(e=>e.hidden=e!==current);
 try{if(current)localStorage.setItem(key,current.id);let last=steps.find(e=>e.id===localStorage.getItem(key));if(last){resume.hidden=false;resume.href='#'+last.id;resume.textContent='تابع من آخر محطة زرتها · '+last.querySelector('h2').textContent}}catch{}
 if(focus){(current||menu).focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}}
 route(false);addEventListener('hashchange',()=>route(true));addEventListener('pageshow',()=>route(false))
}
if($('#sheet')){
 const lens=$('#lens'),sheet=$('#sheet'),layout=$('.lenslayout'),title=$('#spotTitle'),body=$('#spotText'),base=[title.textContent,body.textContent],spots={
 wete:[.522,.481,9,'ويتة على الساحل الغربي','ابحث عن كلمة WETE قرب الخط الأزرق. يربط هذا الاسم ما نقرأه في سيرة الشيخ ببلدة على الساحل. لا تكفي الورقة لتعيين كشكاش بدقة.'],
 grid:[.56,.57,3.6,'كيف تُقرأ الخطوط؟','تُقسّم الخطوط الزرقاء المساحة إلى أوراق مسح مرقّمة. لاحظ اختلافها عن الخط الداكن المتعرّج الذي يرسم الساحل.'],
 mark:[.805,.874,10,'علامتان لفهرسة الورقة','تظهر أسفل الورقة علامة WOMAT 97. ولطلب هذه الخريطة استخدم رقم الحفظ الوارد في فهرس المكتبة البريطانية، WOOS/10/1.']};
 let z=1;const center=()=>[sheet.offsetWidth<=lens.clientWidth ? 0.5 : (lens.scrollLeft+lens.clientWidth/2)/sheet.offsetWidth,(lens.scrollTop+lens.clientHeight/2)/sheet.offsetHeight];
 function draw(n,x=.5,y=.5){z=Math.min(24,Math.max(1,n));let h=Math.min(lens.clientHeight,lens.clientWidth*4473/2496)*z;sheet.style.height=h+'px';sheet.style.width=h*2496/4473+'px';lens.scrollLeft=x*sheet.offsetWidth-lens.clientWidth/2;lens.scrollTop=y*sheet.offsetHeight-lens.clientHeight/2;$('#scale').textContent=num(Math.round(z*100))+'٪';$('#zin').disabled=z>=24;$('#zout').disabled=z<=1}
 function locate(){let a=Object.hasOwn(spots,hash())?spots[hash()]:[.5,.5,1,...base];draw(a[2],a[0],a[1]);title.textContent=a[3];body.textContent=a[4];all('.spots a').forEach(e=>e.setAttribute('aria-current',String(e.hash===location.hash)))}
 for(const [id,d] of [['zin',1.5],['zout',1/1.5]])$('#'+id).onclick=()=>draw(z*d,...center().map(v=>Math.min(1,Math.max(0,v))));
 $('#fit').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);locate()};
 $('#expand').onclick=()=>{let c=center(),big=layout.classList.toggle('big');$('#expand').textContent=big?'العرض العادي':'توسيع العرض';lens.style.height=big?'76svh':'';draw(z,...c);lens.scrollIntoView({block:'start'})};
 all('.spots a').forEach(e=>e.addEventListener('click',()=>{if(e.hash===location.hash)locate();if(innerWidth<801)lens.scrollIntoView({block:'center'})}));
 let drag;sheet.draggable=false;lens.onpointerdown=e=>{if(e.pointerType!=='mouse')return;lens.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,lens.scrollLeft,lens.scrollTop]};lens.onpointermove=e=>{if(drag){lens.scrollLeft=drag[2]+drag[0]-e.clientX;lens.scrollTop=drag[3]+drag[1]-e.clientY}};lens.onlostpointercapture=()=>drag=null;
 addEventListener('hashchange',locate);let lastWidth=innerWidth;addEventListener("resize",()=>{if(innerWidth!==lastWidth){lastWidth=innerWidth;locate()}});locate()
}
})();
