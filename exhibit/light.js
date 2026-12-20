// A lighting study over the unchanged Wadi photograph. No source pixels are read or written.
// The ridge follows the full 1536 × 1024 image. Light positions are artistic, not astronomical.
function valleyLight({main,ar,t,n,still,on,cleanup}){
 const canvas=main.querySelector('.afterglow'),input=main.querySelector('#daylight');
 const pen=canvas.getContext('2d',{alpha:true});
 if(!pen)return;
 const horizon=new Path2D('M0 0H1536V199 L1510 204 1464 214 1420 217 1376 224 1320 233 1279 241 1231 255 1190 271 1138 292 1098 310 1045 333 1000 347 962 358 926 362 891 364 866 368 829 381 790 394 735 409 688 421 675 420 640 431 599 439 577 446 543 455 519 461 477 474 438 481 435 487 401 497 384 507 364 509 340 516 311 530 293 535 271 548 245 547 224 532 196 522 184 518 180 504 165 504 149 494 119 477 105 468 90 464 84 466 64 462 47 455 33 447 12 438 0 436 Z');
 let seed=1844;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // A fixed noise field for the thin clouds. Draw once and reuse at every light level.
 const haze=document.createElement('canvas');haze.width=720;haze.height=260;
 const c=haze.getContext('2d'),noise=new Float32Array(256*256);
 if(!c)return;
 for(let i=0;i<noise.length;i++)noise[i]=random();
 function field(x,y){
   const a=Math.floor(x),b=Math.floor(y),row=(b&255)<<8,next=((b+1)&255)<<8,u=a&255,v=(a+1)&255;
   x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y);
   return (noise[row+u]*(1-x)+noise[row+v]*x)*(1-y)+(noise[next+u]*(1-x)+noise[next+v]*x)*y;
 }
 const pixels=c.createImageData(haze.width,haze.height);
 for(let y=0;y<haze.height;y++)for(let x=0;x<haze.width;x++){
   const i=4*(y*haze.width+x);
   let a=x*.008,b=(y+.075*x)*.023+field(x/95,y/92)*1.6,sum=0;
   for(let j=0,weight=.48;j<6;j++,weight*=.56){
     sum+=field(a,b)*weight;
     const old=a;a=1.96*a+.4*b;b=-.4*old+1.96*b;
   }
   const lint=Math.max(0,Math.min(1,(sum-.42)*3.6));
   pixels.data[i]=250;pixels.data[i+1]=198;pixels.data[i+2]=153;pixels.data[i+3]=136*lint*lint;
 }
 c.putImageData(pixels,0,0);
 const stars=Array.from({length:175},()=>[random()*1536,random()*430,.35+random()**3*1.6,.25+.7*random()]);
 const clamp=x=>Math.max(0,Math.min(1,x));
 const blend=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
 const gradient=(g,stops)=>{for(const [p,r] of stops)g.addColorStop(p,r);return g};
 function wash(x,y,r,stops,alpha=1){
   pen.globalAlpha=clamp(alpha);pen.fillStyle=gradient(pen.createRadialGradient(x,y,0,x,y,r),stops);
   pen.fillRect(x-r,y-r,r*2,r*2);pen.globalAlpha=1;
 }
 function disc(x,y,r,color,alpha){
   pen.globalAlpha=alpha;pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fillStyle=color;pen.fill();pen.globalAlpha=1;
 }
 let center=ar?430:1100,edge=490;
 function paint(percent){
   const time=percent*.01,evening=clamp((time-.34)/.66),night=clamp((time-.61)/.39);
   const x=center+(time-.55)*(ar?-46:46),y=edge+(time-.65)*335;
   pen.clearRect(0,0,1536,1024);
   // The photograph beneath the canvas retains the details of the rock and water.
   pen.fillStyle=blend([115,51,11],[7,18,40],evening);
   pen.globalAlpha=.21+.66*time;pen.fillRect(0,0,1536,1024);pen.globalAlpha=1;
   pen.save();pen.clip(horizon);
   pen.fillStyle=gradient(pen.createLinearGradient(0,0,0,edge+74),[
     [0,blend([66,99,120],[4,15,35],evening)],
     [.42,blend([201,138,108],[15,33,62],evening)],
     [.78,blend([254,182,101],[61,64,88],evening)],
     [1,blend([255,224,161],[148,81,69],evening)]
   ]);
   pen.fillRect(0,0,1536,560);
   if(night)for(const [a,b,r,o] of stars)disc(a,b,r,'#fff5dd',o*night*clamp(2-2*b/edge));
   wash(x,y,730,[[0,'#ffdda7'],[.35,'#ff9c58cf'],[1,'#e58e5600']],.88-.78*night);
   pen.globalAlpha=.8-.64*night;pen.drawImage(haze,0,0,1536,560);pen.globalAlpha=1;
   if(night<.7){
     wash(x,y,236,[[0,'#fff29b'],[.11,'#fff0a4ef'],[.43,'#ffaa42a9'],[1,'#ff953000']],1-night*1.45);
     disc(x,y,24,'#ffffed',1);
   }
   pen.restore();
   wash(x,y,334,[[0,'#ffde8be7'],[.24,'#ffae51a8'],[.65,'#dc733d42'],[1,'#dc733d00']],.48-night*.95);
   if(time<.8)wash(x,y,92,[[0,'#ffebb35c'],[.38,'#ffda7c80'],[1,'#ffa43800']],.87-night*2.4);
   input.value=String(Math.round(percent));
   const phase=time<.35?t('Afternoon','العصر'):time<.65?t('Sunset','الغروب'):time<.83?t('Dusk','الشفق'):t('Night','الليل');
   input.setAttribute('aria-valuetext',phase+' · '+n(input.value)+'%');
 }
 function size(){
   const {width:w,height:h}=canvas.getBoundingClientRect();
   if(!h||!w)return;
   const ratio=Math.min(1.65,window.devicePixelRatio||1,1900/w,1350/h);
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
   const scale=Math.max(canvas.width/1536,canvas.height/1024);
   pen.setTransform(scale,0,0,scale,(canvas.width-1536*scale)*.5,0);
   const mobile=matchMedia('(max-aspect-ratio: 1/1), (max-width: 820px)').matches;
   [center,edge]=mobile?[758,403]:ar?[408,495]:[1110,307];
   paint(+input.value);
 }
 let frame=0,start,prev=0;
 function cancel(){cancelAnimationFrame(frame);frame=0}
 function tick(now){
   if(still.matches||document.hidden){paint(55);return}
   start??=now;
   const progress=clamp((now-start)/4500);
   if(now-prev>44||progress===1){
     paint(19+36*(1-(1-progress)**2));prev=now;
   }
   if(progress!==1)frame=requestAnimationFrame(tick);
 }
 input.value=String(history.state?.light??55);
 size();input.parentElement.hidden=false;
 if(!still.matches&&history.state?.light==null){paint(19);frame=requestAnimationFrame(tick)}
 on(input,'input',()=>{cancel();paint(+input.value)});
 on(input,'change',()=>history.replaceState({...history.state,light:+input.value},''));
 on(input,'pointerdown',cancel);on(input,'focus',cancel);
 if(window.ResizeObserver){
   const observer=new ResizeObserver(size);observer.observe(canvas);
   cleanup.push(()=>observer.disconnect());
 }else on(window,'resize',size);
 cleanup.push(cancel);
}
