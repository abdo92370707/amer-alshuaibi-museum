// A contemporary short film built from six deliberate shots, without a
// reconstructed route. All navigation, credits and captions also work as text.
const reels=[
 {src:'village',place:'land',seconds:11,caption:['Wadi Bani Khalid · Oman','وادي بني خالد · عُمان'],
  heading:['Behind the palms','خلف النخيل'],body:['In Halfa, in this valley, around 1844, Amer bin Sulaiman bin Khalfan Al Shuaibi was born. Look for the line of houses between the palms and the rock.','في قرية حلفا بهذا الوادي وُلد عامر بن سليمان بن خلفان الشعيبي نحو عام ١٨٤٤م. تأمّل شريط البيوت بين النخيل والصخر.'],target:['chapter-1',''],cta:['His early years','سنواته الأولى']},
 {src:'water',place:'ocean',seconds:13,caption:['The Indian Ocean · contemporary study','المحيط الهندي · مشهد فنّي معاصر'],
  heading:['Across the water','وراء الأفق'],body:['Al-Araimi records three journeys to Africa. Neither their ports nor the sea routes are known.','يذكر العريمي ثلاث رحلات إلى أفريقيا. لا نعرف الموانئ التي مرّ بها الشيخ، ولا المسالك التي سلكها في البحر.'],target:['atlas','place-zanzibar'],cta:['Explore the islands','استكشف الجزر']},
 {src:'harbor',place:'shore',seconds:12,caption:['Wete · Pemba','ويتة · بيمبا'],
  heading:['Four letters on a map','أربعة أحرف على الخريطة'],body:['WETI. A survey sheet made after his death preserves the name of this town on the west coast of Pemba.','على خريطة رُسمت بعد وفاة الشيخ تقرأ اسم البلدة بأربعة أحرف، WETI. هنا على الساحل الغربي لبيمبا تقع ويتة.'],target:['documents','sheet-map'],cta:['Find WETI','اعثر على ويتة']},
 {src:'wete',place:'court',seconds:13,caption:['An answer from the appendix','من أجوبة الشيخ في الملحق'],
  heading:['A family waits','أسرة تنتظر'],body:['In one question a man is missing, and his family needs support. Who should receive the price of the sheep? The answer depends on whether the agent can be trusted.','في إحدى المسائل غاب رجل واحتاج عياله إلى النفقة. لمن يدفع المشتري ثمن الأغنام؟ في جواب الشيخ يتغيّر الحكم باختلاف أمانة الوكيل.'],target:['chapter-3','answer'],cta:['Read his reply','اقرأ جوابه']},
 {src:'beach',place:'beach',seconds:12,caption:['Song of the Lovers','نشيد المحبّين'],
  heading:['A message on the wind','يا الكوس هبّي من الأشخرة وجاي'],body:['The poet asks the Kaws wind to blow from Al Ashkharah in Oman and wake the lovers if it finds them asleep.','ينادي الشاعر ريح الكوس لتهبّ من الأشخرة في عُمان، ويسألها أن توقظ المحبّين إن وجدتهم نيامًا.'],target:['poetry','excerpt-nizwa'],cta:['Read the verses','اقرأ الأبيات']},
 {src:'falaj',place:'land',seconds:12,caption:['Wadi Bani Khalid · Oman','وادي بني خالد · عُمان'],
  heading:['What remains','ما بقي من صوته'],body:['The Sheikh died in East Africa. Back in Oman, his verse is still read and performed. The family’s recordings bring those words into the present.','توفّي الشيخ في شرق أفريقيا. وفي عُمان بقيت أبياته تتردّد في الإنشاد، واليوم تتيح قناة الديوان الاستماع إلى عدد من قصائده.'],target:['recordings',''],cta:['Listen to the Diwan','استمع إلى الديوان']}
];
function voyageView({ar,t,pick,n,link,btn,round,action,title}){
 const text=(r,i)=>`<small class="over">${pick(r.caption)}</small><h2>${pick(r.heading)}</h2>${i===4&&!ar?'<blockquote lang="ar" dir="rtl">يا الكوس هبّي من الأشخرة وجاي</blockquote>':''}<p>${pick(r.body)}</p>${action(r.target[0],pick(r.cta),r.target[1])}`;
 return `<h1 class="sr">${t('Between Two Shores · six scenes','بين ضفّتين · ستة مشاهد')}</h1>
 <article class="film" tabindex="0" aria-label="${t('Six scenes','ستة مشاهد')}">
  <div class="frames" aria-hidden="true">${reels.map((r,i)=>`<div class="frame ${r.src}" data-frame="${i}" id="frame-${i+1}"></div>`).join('')}</div>
  <div class="sequenceBar"><span><bdi dir="ltr" id="sceneCount"></bdi> <span>${t('Between Two Shores','بين ضفّتين')}</span></span>
    ${btn('ambience',icon('audio')+t('Place sounds','أجواء المكان'),'placeSound')}</div>
  <div class="filmText" aria-live="off">${reels.map((r,i)=>`<section data-scene="${i}" hidden>${text(r,i)}</section>`).join('')}</div>
  <div class="filmCredit"></div>
  <div class="voyControls">
   ${round('filmBack','back',t('Previous scene','المشهد السابق'))}
   ${round('filmPlay','play',t('Play film','تشغيل العرض'))}
   ${round('filmNext','arrow',t('Next scene','المشهد التالي'))}
   <div class="reelIndex">${reels.map((r,i)=>btn('frame-'+i,'<span></span>','strip',pick(r.caption))).join('')}</div>
   <span dir="ltr" class="filmTimer"></span>
   ${round('screen','fit',t('Full screen','ملء الشاشة'))}
  </div>
 </article>
 <div class="filmStory" hidden>${reels.map((r,i)=>`<article>${text(r,i)}</article>`).join('')}</div>
 <div class="filmFooter">${action('tour',t('Narrated tour','الجولة المسموعة'))}${action('credits',t('Image credits','مصادر الصور'),'rights-photos')}</div>`;
}
// A small, locally rendered seascape. Waves are illuminated in world space.
// A still illustration remains available without WebGL or on data saver.
function oceanSurface(canvas){
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,depth:false,stencil:false,preserveDrawingBuffer:true});
 if(!gl)return null;
 const program=gl.createProgram();
 const shader=(type,source)=>{
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw Error('GLSL')}
   gl.attachShader(program,s);gl.deleteShader(s);
 };
 try{
 shader(gl.VERTEX_SHADER,'attribute vec2 a; varying vec2 uv; void main(){uv=a;gl_Position=vec4(a,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 uv;
 uniform float uTime, aspect, signX;
 float hash(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*.1031);
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 float swell(vec2 p){
   p.y*=1.93;
   float t=uTime*.57;
   vec2 s=p*.38-vec2(t*.42,t*.96);
   float h=.48*sin(s.y*2.5+3.*noise(s*.65))+.18*sin(p.y*2.0+1.4*noise(p-.6*t)-t*1.63);
   h+=.31*noise(p*1.6+vec2(.26,-1.)*t)+.13*noise(p*vec2(3.5,4.5)-1.7*t)+.043*noise(p*9.+1.25*t);
   return h;
 }
 void main(){
  vec2 q=vec2(uv.x*aspect,uv.y-.13);
  float sx=signX*min(aspect*.43,.82);
  vec2 sun=vec2(sx,.197-.005*uTime);
  float d=length(q-sun);
  vec3 orange=vec3(1.,.49,.202);
  vec3 gold=vec3(1.,.805,.445);
  vec3 sky=mix(vec3(.997,.552,.352),vec3(.07,.144,.195),pow(max(0.,q.y),.53));
  sky+=.41*gold*exp(-3.75*d);
  vec2 cl=vec2(q.x*2.+uTime*.009,q.y*19.);
  float vapour=.64*noise(cl)+.23*noise(cl*2.7)+.13*noise(cl*6.);
  sky+=smoothstep(.41,.71,vapour)*vec3(.14,.096,.044)*exp(-2.4*q.y);
  sky-=.135*smoothstep(.7,.9,vapour);
  sky+=vec3(1.,1.,.79)*(1.-smoothstep(.046,.052,d))+orange*.24*exp(-21.*d);
  vec3 c=sky;
  if(q.y<0.){
    float z=1./(-q.y+.006);
    vec2 p=vec2(q.x*z*1.7,z*2.);
    float e=.016+.003*z, h=swell(p);
    vec2 slope=vec2(swell(p+vec2(e,0))-h,swell(p+vec2(0,e))-h)/e;
    float reflection=abs(q.x-sx+.245*slope.x-.03*sin(p.y));
    float sparkle=pow(max(0.,1.-reflection/(.26-q.y*.19)),2.)*smoothstep(-.02,.46,slope.y+.27);
    float light=clamp(.46+slope.y*.48+.21*h,.0,1.);
    c=mix(vec3(.025,.073,.095),vec3(.22,.33,.365),light);
    c+=orange*exp(-2.3*abs(q.x-sx))*(.26+.44*light)*exp(q.y*.96);
    c+=gold*sparkle*(1.85+noise(p*16.)*.8);
    c=mix(c,vec3(.89,.47,.25)+.46*gold*exp(-6.*abs(q.x-sx)),exp(q.y*27.)*.87);
    c*=1.-.31*min(1.,-q.y);
  }
  c+=.014*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(c,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Link');
 }catch{gl.deleteProgram(program);return null}
 gl.useProgram(program);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 const u=gl.getUniformLocation(program,'uTime'),a=gl.getUniformLocation(program,'aspect'),x=gl.getUniformLocation(program,'signX');
 return {draw(time,ar){
   const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(1.5,Math.sqrt(735000/Math.max(1,w*h)));
   if(!w||!h||gl.isContextLost())return;
   const width=Math.round(w*ratio),height=Math.round(h*ratio);
   if(width!==canvas.width||height!==canvas.height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
   gl.uniform1f(u,time);gl.uniform1f(a,w/h);gl.uniform1f(x,ar?-1:1);gl.drawArrays(gl.TRIANGLES,0,3);
 },dispose(){gl.deleteBuffer(buf);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}
function mountVoyage({page,section,sound,still,listen,restore,local}){
 const film=document.querySelector('article.film'),$=s=>film.querySelector(s),all=s=>Array.from(film.querySelectorAll(s));
 const {ar,t,n}=page;
 const title=$('.filmTimer'),play=$('[data-do=filmPlay]'),screen=$('[data-do=screen]'),frames=all('.frame'),buttons=all('.strip');
 const duration=reels.reduce((s,r)=>s+r.seconds,0);
 const state=history.state?.reel||{},frameId=Number(section.match(/^frame-([1-6])$/)?.[1])-1;
 let current=-1,elapsed=state.time||0,playing=state.play??(!still.matches&&!navigator.connection?.saveData&&!restore),then=0,id=0,sea,rendered=-1,disposed=false;
 function save(){history.replaceState({...history.state,reel:{step:current,time:elapsed,play:playing}},'')}
 function describe(){
   const label=playing?t('Pause film','إيقاف العرض مؤقتًا'):t('Play film','تشغيل العرض');
   play.title=label;play.setAttribute('aria-label',label);play.innerHTML=icon(playing?'pause':'play');
   $('[data-do=ambience]').setAttribute('aria-pressed',String(sound.ambient));
   film.classList.toggle('running',playing);
   $('.filmText').setAttribute('aria-live',playing?'off':'polite');

 }
 function mountPhoto(frame,photo,background=false){
   const img=new Image();img.alt='';img.decoding='async';
   img.fetchPriority=background?'low':'high';
   img.src=navigator.connection?.saveData?photo.image.replace('.webp','-sm.webp'):photo.image;
   frame.append(img);
 }
 function prepareNext(){
   if(!playing||navigator.connection?.saveData||current>=reels.length-1)return;
   const next=frames[current+1],pic=catalogue.photos.find(p=>p.id===reels[current+1].src);
   if(!next.firstChild&&pic)mountPhoto(next,pic,true);
 }
 function setFrame(i,time=0){
   current=i;elapsed=time;rendered=-1;
   const r=reels[i],photo=catalogue.photos.find(p=>p.id===r.src),frame=frames[i];
   if(!frame.children.length){
     if(photo){
       mountPhoto(frame,photo);
     }else if(!navigator.connection?.saveData){
       const c=document.createElement('canvas');frame.append(c);
       try{sea=oceanSurface(c)}catch{}
       if(!sea)c.remove();
       else listen(c,'webglcontextlost',()=>c.hidden=true);
     }
   }
   for(const [j,f] of frames.entries()){
     f.classList.toggle('on',j===i);
     buttons[j].setAttribute('aria-current',String(j===i));
     buttons[j].style.setProperty('--progress',j<i?'100%':'0%');
   }
   all('[data-scene]').forEach((s,j)=>s.hidden=j!==i);
   $('#sceneCount').textContent=ar?n(i+1)+' من '+n(reels.length):n(i+1)+' / '+n(reels.length);
   $('.filmCredit').innerHTML=photo?`<span>${i===3?t("Wete · ","ويتة · "):i===4?t("Pemba · ","بيمبا · "):""}${photo.title[+ar]} · ${photo.date[+ar]}</span>${page.credit(photo)}`:t('An imagined seascape. No historical itinerary is implied.','مشهد بحري تخيّلي، ولا يحدّد مسارًا تاريخيًا.');
   sound.place(r.place);
   update();save();
 }
 function update(){
   const frac=elapsed/reels[current].seconds,seconds=elapsed+reels.slice(0,current).reduce((s,r)=>s+r.seconds,0);
   const stamp=timer(seconds)+' / '+timer(duration);if(title.textContent!==stamp)title.textContent=stamp;
   const frame=frames[current];
   buttons[current].style.setProperty('--progress',Math.min(100,100*frac)+'%');
   if(!still.matches&&frame.firstChild?.tagName==='IMG'){
     const img=frame.firstChild;
     if(current===2)img.style.objectPosition=(5+frac*90)+'% 50%';
     else img.style.transform='scale('+(1.026+.061*frac)+')';
   }
   if(current===1&&sea&&(!still.matches||rendered<0))sea.draw(elapsed,ar);
   if(frac>=.62&&rendered/reels[current].seconds<.62)prepareNext();
   rendered=elapsed;
 }
 function tick(now){
   if(disposed)return;
   if(!playing||film.closest('body')?.classList.contains('locked')||document.hidden){then=0;return}
   if(!then)then=now;
   if(now-then>=39){
     elapsed+=Math.min(.2,(now-then)/1000);then=now;
     if(elapsed>=reels[current].seconds){
       if(current<reels.length-1)setFrame(current+1);
       else{playing=false;elapsed=reels[current].seconds;describe();save()}
     }
     update();
   }
   if(playing)id=requestAnimationFrame(tick);
 }
 function schedule(){cancelAnimationFrame(id);then=0;if(playing)id=requestAnimationFrame(tick)}
 function toggleWide(){
   const wide=film.classList.toggle('wide');
   tweakScreen(wide);
   document.querySelector('header').inert=wide;
   document.querySelector('footer').inert=wide;
   document.querySelector('.filmFooter').inert=wide;
   film.focus({preventScroll:true});
 }
 function toggleFull(){
   if(document.fullscreenElement){document.exitFullscreen();return}
   if(film.requestFullscreen)film.requestFullscreen().catch(toggleWide);
   else toggleWide();
 }
 function activate(target){
   const cmd=target?.closest('button')?.dataset.do;if(!cmd)return;
   if(cmd==='filmPlay'){
     if(!playing&&current===5&&elapsed>=reels[5].seconds)setFrame(0);
     playing=!playing;
   }else if(cmd==='filmBack'||cmd==='filmNext'||cmd.startsWith('frame-')){
     playing=false;setFrame(cmd==='filmBack'?(current+5)%6:cmd==='filmNext'?(current+1)%6:+cmd.split('-')[1]);
   }else if(cmd==='screen'){toggleFull()}
   else return;
   describe();save();schedule();
 }
 listen(film,'click',e=>activate(e.target));
 listen(film,'focusin',e=>{
   if(playing&&e.target.closest('.filmText a,.filmCredit a'))activate(play);
 });
 listen(document,'keydown',e=>{
   if(e.key==='Escape'&&film.classList.contains('wide'))toggleWide();
   if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]')||!film.contains(e.target))return;
   if(e.key===' '&&e.target===film){e.preventDefault();activate(play);return}
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();activate($('[data-do='+((e.key==='ArrowRight')!==ar?'filmNext':'filmBack')+']'))}
 });
 listen(window,'resize',()=>{rendered=-1;update()});
 listen(document,'visibilitychange',schedule);
 listen(document.querySelector('dialog'),'close',schedule);
 listen(document,'fullscreenchange',()=>{const b=document.fullscreenElement;tweakScreen(!!b)});
 function tweakScreen(b){screen.title=b?t('Exit full screen','إنهاء ملء الشاشة'):t('Full screen','ملء الشاشة');screen.setAttribute('aria-label',screen.title)}
 setFrame(state.step??(frameId>=0?frameId:0),elapsed);describe();schedule();
 return {pause(){if(playing)activate(play)},memory:()=>({step:current,time:elapsed,play:playing}),destroy(){if(film.classList.contains('wide'))toggleWide();disposed=true;cancelAnimationFrame(id);sea?.dispose()}};
}
