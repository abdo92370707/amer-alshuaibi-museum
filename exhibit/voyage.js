// A contemporary short film built from six deliberate shots, without a
// reconstructed route. All navigation, credits and captions also work as text.
const reels=[
 {src:'village',place:'land',seconds:16,caption:['Wadi Bani Khalid · Oman','وادي بني خالد · عُمان'],
  heading:['Behind the palms','خلف النخيل'],body:['In Halfa, in this valley, around 1844, Amer bin Sulaiman bin Khalfan Al Shuaibi was born. Look for the line of houses between the palms and the rock.','في قرية حلفا بهذا الوادي وُلد عامر بن سليمان بن خلفان الشعيبي نحو عام ١٨٤٤م. تأمّل شريط البيوت بين النخيل والصخر.'],target:['chapter-1',''],cta:['His early years','سنواته الأولى']},
 {src:'water',place:'ocean',seconds:13,caption:['The Indian Ocean · contemporary study','المحيط الهندي · مشهد فنّي معاصر'],
  heading:['Across the water','وراء الأفق'],body:['Al-Araimi records three journeys to Africa. Neither their ports nor the sea routes are known.','يذكر العريمي ثلاث رحلات إلى أفريقيا. لا نعرف الموانئ التي مرّ بها الشيخ، ولا المسالك التي سلكها في البحر.'],target:['atlas','place-zanzibar'],cta:['Explore the islands','استكشف الجزر']},
 {src:'harbor',place:'shore',seconds:16,caption:['Wete · Pemba','ويتة · بيمبا'],
  heading:['Four letters on a map','أربعة أحرف على الخريطة'],body:['WETI. A survey sheet made after his death preserves the name of this town on the west coast of Pemba.','على خريطة رُسمت بعد وفاة الشيخ تقرأ اسم البلدة بأربعة أحرف، WETI. هنا على الساحل الغربي لبيمبا تقع ويتة.'],target:['documents','sheet-map'],cta:['Find WETI','اعثر على ويتة']},
 {src:'wete',place:'market',seconds:13,caption:['An answer from the appendix','من أجوبة الشيخ في الملحق'],
  heading:['A family waits','أسرة تنتظر'],body:['In one question a man is missing, and his family needs support. Who should receive the price of the sheep? The answer depends on whether the agent can be trusted.','في إحدى المسائل غاب رجل واحتاج عياله إلى النفقة. لمن يدفع المشتري ثمن الأغنام؟ في جواب الشيخ يتغيّر الحكم باختلاف أمانة الوكيل.'],target:['hearing',''],cta:['Read his reply','اقرأ جوابه']},
 {src:'beach',place:'beach',seconds:12,caption:['Song of the Lovers','نشيد المحبّين'],
  heading:['A message on the wind','يا الكوس هبّي من الأشخرة وجاي'],body:['The poet asks the Kaws wind to blow from Al Ashkharah in Oman and wake the lovers if it finds them asleep.','ينادي الشاعر ريح الكوس لتهبّ من الأشخرة في عُمان، ويسألها أن توقظ المحبّين إن وجدتهم نيامًا.'],target:['poetry','excerpt-nizwa'],cta:['Read the verses','اقرأ الأبيات']},
 {src:'falaj',place:'dusk',seconds:12,caption:['Wadi Bani Khalid · Oman','وادي بني خالد · عُمان'],
  heading:['What remains','ما بقي من صوته'],body:['The Sheikh died in East Africa. Back in Oman, his verse is still read and performed. The family’s recordings bring those words into the present.','توفّي الشيخ في شرق أفريقيا. وفي عُمان بقيت أبياته تتردّد في الإنشاد، واليوم تتيح قناة الديوان الاستماع إلى عدد من قصائده.'],target:['homecoming',''],cta:['Back to the valley','العودة إلى الوادي']}
];
const filmInsert=[
 {src:press+'ras-al-jinz.jpg',caption:['Ras al-Jinz · Eastern Oman','رأس الجنز · شرق عُمان'],
  title:['At the water’s edge','على عتبة البحر'],credit:'Albinfo',year:['March 2018','مارس ٢٠١٨'],
  label:['This is the eastern coast of Oman today. The sources tell us that Amer sailed for Africa, but do not name the port he left from.','منظر معاصر لساحل عُمان الشرقي. نعرف من المصادر أن عامرًا سافر إلى أفريقيا، لكننا لا نعرف من أيّ ميناء أبحر.'],
  url:'https://commons.wikimedia.org/wiki/File:Ras_al-Jinz_beach_overview.jpg',terms:'https://creativecommons.org/licenses/by/4.0/',license:'CC BY 4.0'},
 {src:press+'iss062-e-53581.jpg',caption:['Pemba from orbit','بيمبا من الفضاء'],
  title:['An island comes into view','تلوح جزيرة'],credit:'Image courtesy of the Earth Science and Remote Sensing Unit, NASA Johnson Space Center',year:['25 February 2020','٢٥ فبراير ٢٠٢٠'],
  label:['Pemba in the Zanzibar archipelago, seen from the International Space Station. On its west coast is Wete, marked WETI on the survey.','بيمبا في أرخبيل زنجبار كما بدت من محطة الفضاء الدولية. على الساحل الغربي نجد ويتة التي تظهر في فهرس المسح القديم برسم WETI.'],
  url:'https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=53581&mission=ISS062&roll=E',terms:'https://eol.jsc.nasa.gov/FAQ/',license:'NASA · ISS062-E-53581'}
];
function voyageView({ar,t,pick,n,link,btn,round,action,title,out}){
 const text=(r,i)=>`<small class="over">${pick(r.caption)}</small><h2>${pick(r.heading)}</h2>${i===4&&!ar?'<blockquote lang="ar" dir="rtl">يا الكوس هبّي من الأشخرة وجاي</blockquote>':''}<p>${pick(r.body)}</p>${action(r.target[0],pick(r.cta),r.target[1])}`;
 return `<h1 class="sr">${t('Between Two Shores · six scenes','بين ضفّتين · ستة مشاهد')}</h1>
 <article class="film" tabindex="0" aria-label="${t('Six scenes','ستة مشاهد')}">
  <div class="frames" aria-hidden="true">${reels.map((r,i)=>`<div class="frame ${r.src}" data-frame="${i}" id="frame-${i+1}"></div>`).join('')}</div>
  <div class="shoreCuts" aria-hidden="true"></div>
  <div class="sequenceBar"><span><bdi dir="ltr" id="sceneCount"></bdi> <span>${t('Between Two Shores','بين ضفّتين')}</span></span>
    <div class="cutActions"><button type="button" class="lightStudy" data-do="filmLight" hidden>
     <svg viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.6"/><path class="crescent" d="M14 3A9.3 9.3 0 1 0 21 15 8 8 0 0 1 14 3Z"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>
     <span></span></button>${btn('filmCut',icon('compass')+'<span></span>','swapShot')}${btn('ambience',icon('audio')+t('Place sounds','أجواء المكان'),'placeSound')}</div></div>
  <div class="filmDetails" hidden>
   <button type="button" class="filmGlass" data-do="focus-0" hidden aria-label="${t('Magnify WETI on the 1911–12 survey','كبّر اسم ويتة على مسح ١٩١١–١٩١٢')}">
    <span class="filmLens"></span><span>WOOS/10/1　·　1911–12 ${icon('fit')}</span>
   </button>
   <button type="button" class="filmReply" data-do="look-reply" hidden aria-label="${t('Examine the reply on printed page 437','افحص الجواب في الصفحة المطبوعة ٤٣٧')}">
    <img src="exhibit/objects/reply.png" alt="" loading="lazy"><span>${t('Question III · p. 437','المسألة الثالثة · ص ٤٣٧')} ${icon('fit')}</span>
   </button>
  </div>
  <div class="filmText originalText" aria-live="off">${reels.map((r,i)=>`<section data-scene="${i}" hidden>${text(r,i)}</section>`).join('')}</div>
  <div class="filmText insertText" hidden>${filmInsert.map((o,i)=>`<section data-insert="${i}" hidden><small class="over">${pick(o.caption)}</small><h2>${pick(o.title)}</h2><p>${pick(o.label)}</p>${action(i?'coast':'atlas',i?title('coast'):t('See eastern Oman','شاهد شرق عُمان'),i?'':'places-in-verse')}</section>`).join('')}</div>
  <label class="windPower" hidden>${t('Wind','قوّة الريح')}<input type="range" dir="ltr" min="0" max="100" value="46" step="2" aria-label="${t('Wind in the sea study','قوّة الريح في مشهد البحر')}"><output></output></label>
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
 <div class="stillGuide"><button type="button" class="screenText" aria-controls="filmStory" aria-expanded="false">${t('Read the film','اقرأ نصّ العرض')}${icon('plus')}</button>
  <div class="filmStory" id="filmStory" hidden>${reels.map((r,i)=>`<article>${text(r,i)}</article>`).join('')}</div></div>
 <div class="filmFooter">${action('tour',t('Narrated tour','الجولة المسموعة'))}${action('recordings',t('Listen to the Diwan','استمع إلى الديوان'))}${action('credits',t('Image credits','مصادر الصور'),'rights-photos')}</div>
 <div class="filmSources"><div class="over">${t('Behind two scenes','وراء مشهدين')}</div>
 <h2>${t('Shore and island','الساحل والجزيرة')}</h2>
 <div>${filmInsert.map((o,i)=>`<figure id="shore-${i}"><a href="${html(o.url)}" target="_blank" rel="noopener noreferrer"><img src="${o.src}" loading="lazy" alt="${pick(o.caption)}"></a>
  <figcaption><h3>${pick(o.caption)}</h3><small>${pick(o.year)}</small><p>${pick(o.label)}</p>
  <div class="refs">${out(o.url,'<bdi lang="en">'+o.credit+'</bdi>')}${out(o.terms,o.license)}</div>
  ${btn('citeObject-cut'+i,icon('copy')+t('Copy citation','انسخ الإحالة'),'action')}</figcaption></figure>`).join('')}</div></div>`;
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
 uniform float uTime, aspect, signX, wind, uLight, compact;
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
   float t=uTime*.56;
   vec2 s=p*.38-vec2(t*.42,t*.96);
   float h=.48*sin(s.y*2.5+3.*noise(s*.65))+.18*sin(p.y*2.0+1.4*noise(p-.6*t)-t*1.63);
   h+=.31*noise(p*1.6+vec2(.26,-1.)*t)+.13*noise(p*vec2(3.5,4.5)-1.7*t)+.043*noise(p*9.+1.25*t);
   return h*(.48+.94*wind);
 }
 // The near surface displaces the ray. The far field converges to the horizon.
 float wave(vec2 p, float t){
   float a = sin(dot(p,vec2(.25,.91))-t);
   float b = sin(dot(p,vec2(-.76,1.53))-1.25*t+.43*a);
   return (.24+.9*wind)*(.13*a+.061*b);
 }
 void main(){
  vec2 q=vec2(uv.x*aspect,uv.y-.139);
  q.x+=.014*sin(.29*uTime)*wind;
  q.y+=.007*wind*sin(.56*uTime+.23)+q.x*.0028*sin(uTime*.4);
  float sx=signX*min(aspect*.43,.82);
  float day=max(0.,uLight),night=max(0.,-uLight);
  vec2 sun=vec2(sx,.197-.005*uTime+.285*day+.106*night+compact*(.19-.19*day-.047*night));
  float d=length(q-sun);
  float haze=exp(-4.*abs(q.y));
  vec3 orange=vec3(1.,.49,.202);
  vec3 gold=vec3(1.,.805,.445);
  vec3 sky=mix(vec3(.997,.552,.352),vec3(.07,.144,.195),pow(max(0.,q.y),.53));
  sky+=.42*gold*exp(-3.75*d)+.12*orange*haze;
  vec2 cl=vec2(q.x*2.+uTime*.009,q.y*16. + .41*noise(vec2(q.x*1.5+uTime*.04,0.)));
  float vapour=.64*noise(cl)+.23*noise(cl*2.7)+.13*noise(cl*6.);
  sky+=smoothstep(.41,.71,vapour)*vec3(.14,.096,.044)*exp(-2.4*q.y);
  sky-=.15*smoothstep(.7,.9,vapour);
  sky+=.17*gold*pow(max(0.,1.-d),2.)*noise(cl*.7);
  sky+=.16*orange*exp(-abs(sun.y-q.y)*43.-abs(sun.x-q.x)*4.2);
  sky+=vec3(1.,1.,.79)*(1.-smoothstep(.046,.052,d))+orange*.24*exp(-21.*d);
  vec3 blue=mix(vec3(.91,.91,.78),vec3(.064,.40,.61),smoothstep(-.1,.76,q.y));
  blue+=smoothstep(.40,.82,vapour)*vec3(.35,.31,.28);
  blue+=vec3(.42,.4,.32)*exp(-3.1*d)+.64*vec3(1.,1.,.85)*(1.-smoothstep(.034,.041,d));
  sky=mix(sky,blue,day);
  if(night>.001){
   // The night sky is a light study. No historical date or constellation is implied.
   vec3 indigo=mix(vec3(.015,.044,.115),vec3(.5,.35,.41),exp(-5.4*max(0.,q.y)));
   indigo+=.032*vec3(.71,.8,1.)*smoothstep(.37,.72,vapour);
   vec2 lattice=q*41.;
   float star=hash(floor(lattice));
   float radius=length(fract(lattice)-vec2(.25+.5*hash(floor(lattice)+2.),.5));
   indigo+=smoothstep(.91,.99,star)*(1.-smoothstep(.018,.13,radius))*.79*smoothstep(.05,.17,q.y);
   vec3 pearly=vec3(.86,.91,1.);
   indigo+=pearly*(.22*exp(-4.8*d)+.40*exp(-17.*d)+.66*(1.-smoothstep(.036,.041,d)));
   sky=mix(sky,indigo,night);
  }
  vec3 c=sky;
  if(q.y<0.){
    float z=1./(-q.y+.006);
    vec2 dir=vec2(q.x*1.7,2.);
    float t=uTime*.70;
    float nearField=smoothstep(.03,.56,-q.y);
    float dz=wave(dir*z,t)*nearField;
    z*=1.-dz*.67;
    vec2 p=dir*z;
    float roll=wave(p,t);
    float e=.016+.003*z, h=swell(p);
    vec2 slope=vec2(swell(p+vec2(e,0))-h,swell(p+vec2(0,e))-h)/e;
    slope+=nearField*.83*vec2(wave(p+vec2(e,0.),t)-roll,wave(p+vec2(0.,e),t)-roll)/e;
    float reflection=abs(q.x-sx+(.196+wind*.118)*slope.x-.03*sin(p.y));
    float sparkle=pow(max(0.,1.-reflection/(.26-q.y*.19)),2.)*smoothstep(-.02,.46,slope.y+.27);
    float light=clamp(.46+slope.y*.48+.21*h,.0,1.);
    c=mix(vec3(.025,.073,.095),vec3(.22,.33,.365),light);
    c+=orange*exp(-2.3*abs(q.x-sx))*(.26+.44*light)*exp(q.y*.96);
    c+=gold*sparkle*(1.75+noise(p*16.)*.94);
    float crest=smoothstep(.62,1.19,h+.2*roll)*smoothstep(.14,.74,slope.y);
    float froth=smoothstep(.50,.77,noise(p*vec2(13.,17.)-vec2(.15,t)*1.23));
    c+=vec3(.41,.62,.68)*nearField*crest*froth*wind*wind;
    c+=vec3(1.,.58,.22)*haze*smoothstep(.18,.9,slope.y)*exp(-1.2*abs(q.x-sx))*.28;
    c=mix(c,vec3(.89,.47,.25)+.46*gold*exp(-6.*abs(q.x-sx)),exp(q.y*27.)*.87);
    vec3 teal=mix(vec3(.024,.135,.194),vec3(.085,.46,.52),light);
    teal+=vec3(.65,.86,.88)*pow(light,3.1)*.36;
    teal+=vec3(.85,.94,.91)*min(1.,sparkle*1.15+crest*froth*nearField*.63);
    teal=mix(teal,blue*.75,exp(q.y*27.)*.65);
    c=mix(c,teal,day);
    vec3 deep=mix(vec3(.003,.016,.046),vec3(.033,.087,.137),light);
    deep+=vec3(.6,.76,.98)*(.1*light+.38*sparkle+sparkle*sparkle*.56);
    deep+=vec3(.17,.21,.30)*nearField*crest*froth*wind;
    deep+=vec3(.142,.116,.171)*exp(q.y*20.);
    c=mix(c,deep,night);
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
 const breeze=gl.getUniformLocation(program,'wind'),illumination=gl.getUniformLocation(program,'uLight'),compact=gl.getUniformLocation(program,'compact');
 let budget=765000,expensive=0;
 return {draw(time,ar,wind,light){
   const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(1.5,Math.sqrt(budget/Math.max(1,w*h)));
   if(!w||!h||gl.isContextLost())return;
   const width=Math.round(w*ratio),height=Math.round(h*ratio);
   if(width!==canvas.width||height!==canvas.height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
   const before=performance.now();gl.uniform1f(breeze,wind);gl.uniform1f(illumination,light);gl.uniform1f(compact,w<=760?Math.min(1,Math.max(0,(734-h)/134)):0);gl.uniform1f(u,time);gl.uniform1f(a,w/h);gl.uniform1f(x,ar?-1:1);gl.drawArrays(gl.TRIANGLES,0,3);
   if(performance.now()-before>46&&++expensive>2){budget=Math.max(255000,Math.floor(.69*budget));expensive=0}
 },dispose(){gl.deleteBuffer(buf);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}
function mountVoyage({page,section,sound,still,listen,restore,local}){
 const film=document.querySelector('article.film'),$=s=>film.querySelector(s),all=s=>Array.from(film.querySelectorAll(s));
 const {ar,t,n}=page;
 const title=$('.filmTimer'),play=$('[data-do=filmPlay]'),screen=$('[data-do=screen]'),frames=all('.frame'),buttons=all('.strip');
 const duration=reels.reduce((s,r)=>s+r.seconds,0);
 const state=history.state?.reel||{},frameId=Number(section.match(/^frame-([1-6])$/)?.[1])-1;
 const cut=$('.swapShot'),cuts=$('.shoreCuts'),light=$('.lightStudy');
 let sky=[-1,0,1].includes(state.sky)?state.sky:0,level=sky,lightFrame=0;
 // Integrate wind speed separately. Changing wind must not jump the simulation clock.
 let seaClock=Number(state.seaClock)||0;
 const labelLight=k=>k===1?t('Daylight','النهار'):k===0?t('Sunset','الغروب'):t('Night','الليل');
 const nextLight=()=>sky===0?-1:sky===-1?1:0;
 function lightLabel(){
  light.querySelector('span').textContent=labelLight(sky);
  light.title=t('Light','الإضاءة')+' · '+labelLight(sky)+' · '+t('Change to ','غيّر إلى ')+labelLight(nextLight());
  light.setAttribute('aria-label',light.title);
  light.classList.toggle('afterDark',sky===-1);
 }
 function changeLight(){
  if(!sea||current!==1)return;
  if(playing)activate(play);
  cancelAnimationFrame(lightFrame);
  const start=performance.now(),from=level;
  sky=nextLight();lightLabel();save();
  function draw(t){
   if(disposed||current!==1)return;
   const f=still.matches?1:Math.min(1,Math.max(0,(t-start)/850));
   level=from+(sky-from)*f*f*(3-2*f);
   sea.draw(seaClock,ar,Number(wind.value)/100,level);
   if(f<1)lightFrame=requestAnimationFrame(draw);
  }
  draw(start);
 }
 lightLabel();
 let shownCut=null;
 function insertPhoto(i){
  let img=cuts.querySelector('[data-cut="'+i+'"]');
  if(!img){
   img=new Image();img.alt='';img.decoding='async';img.dataset.cut=String(i);img.src=filmInsert[i].src;
   cuts.append(img);
  }
  return img;
 }
 function showInsert(i){
  if(shownCut===i)return;
  shownCut=i;
  const v=filmInsert[i],original=$('.originalText'),caption=$('.insertText'),photo=catalogue.photos.find(p=>p.id===reels[current].src);
  original.hidden=!!v;caption.hidden=!v;
  for(const node of all('[data-insert]'))node.hidden=Number(node.dataset.insert)!==i;
  if(v)insertPhoto(i);
  for(const img of [...cuts.children])img.classList.toggle('exposed',Number(img.dataset.cut)===i);
  $('.filmDetails').hidden=!!v||current!==2&&current!==3||current===2&&glass.hidden;
  cut.hidden=![0,2].includes(current);
  cut.querySelector('span').textContent=current===0?(v?t('Valley','الوادي'):t('Coast','الساحل')):(v?t('Harbour','المرفأ'):t('From orbit','من الفضاء'));
  if(v){
   $('.filmCredit').innerHTML='<span>'+v.year[+ar]+'</span><div class="refs"><a class="ref" target="_blank" rel="noopener noreferrer" href="'+html(v.url)+'">'+(i?'':v.credit+' · ')+v.license+icon('ext')+'</a></div>';
   sound.place('shore');
  }else{
   $('.filmCredit').innerHTML=photo?`<span>${current===3?t("Wete · ","ويتة · "):current===4?t("Pemba · ","بيمبا · "):""}${photo.title[+ar]} · ${photo.date[+ar]}</span>${page.credit(photo)}`:t('An imagined seascape. No historical itinerary is implied.','مشهد بحري تخيّلي، ولا يحدّد مسارًا تاريخيًا.');
   sound.place(reels[current].place,current===1?.6+.008*Number(wind.value):1);
  }
 }
 const transcript=document.querySelector('.screenText'),lines=document.querySelector('.filmStory');
 function showText(open){
   lines.hidden=!open;transcript.setAttribute('aria-expanded',String(open));
   transcript.querySelector('svg').outerHTML=icon(open?'minus':'plus');
 }
 listen(transcript,'click',()=>{
   if(playing)activate(play);
   showText(lines.hidden);history.replaceState({...history.state,transcript:!lines.hidden},'');
 });
 if(history.state?.transcript)showText(true);
 const windBox=$('.windPower'),wind=windBox.querySelector('input'),glass=$('.filmGlass'),answer=$('.filmReply');
 wind.value=String(state.wind??46);
 function strength(){
  const label=+wind.value<30?t('Light','خفيفة'):+wind.value>72?t('Strong','شديدة'):t('Steady','معتدلة');
  windBox.querySelector('output').textContent=label;
  wind.setAttribute('aria-valuetext',label+' · '+n(wind.value)+(ar?'٪':'%'));
 }
 strength();
 let current=-1,elapsed=state.time||0,playing=state.play??(!still.matches&&!lowData()&&!restore),then=0,id=0,sea,rendered=-1,disposed=false;
 function save(){history.replaceState({...history.state,reel:{step:current,time:elapsed,play:playing,wind:Number(wind.value),sky,seaClock}},'')}
 function describe(){
   const label=playing?t('Pause film','إيقاف العرض مؤقتًا'):t('Play film','تشغيل العرض');
   play.title=label;play.setAttribute('aria-label',label);play.innerHTML=icon(playing?'pause':'play');
   $('[data-do=ambience]').setAttribute('aria-pressed',String(sound.ambient));
   film.classList.toggle('running',playing);
   all('.filmText').forEach(el=>el.setAttribute('aria-live',playing?'off':'polite'));

 }
 function mountPhoto(frame,photo,background=false){
   const img=new Image();img.alt='';img.decoding='async';
   img.fetchPriority=background?'low':'high';
   img.src=lowData()?photo.image.replace('.webp','-sm.webp'):photo.image;
   frame.append(img);
 }
 function prepareNext(){
   if(!playing||lowData()||current>=reels.length-1)return;
   const next=frames[current+1],pic=catalogue.photos.find(p=>p.id===reels[current+1].src);
   if(!next.firstChild&&pic)mountPhoto(next,pic,true);
 }
 function setFrame(i,time=0){
   cancelAnimationFrame(lightFrame);level=sky;
   if(current!==-1&&i===1)seaClock=0;
   current=i;elapsed=time;rendered=-1;shownCut=null;
   const r=reels[i],photo=catalogue.photos.find(p=>p.id===r.src),frame=frames[i];
   if(!frame.children.length){
     if(photo){
       mountPhoto(frame,photo);
     }else if(!lowData()){
       const c=document.createElement('canvas');frame.append(c);
       try{sea=oceanSurface(c)}catch{}
       if(!sea)c.remove();
       else listen(c,'webglcontextlost',()=>{c.hidden=true;windBox.hidden=light.hidden=true});
     }
   }
   for(const [j,f] of frames.entries()){
     f.classList.toggle('on',j===i);
     buttons[j].setAttribute('aria-current',String(j===i));
     buttons[j].style.setProperty('--progress',j<i?'100%':'0%');
   }
   light.hidden=windBox.hidden=i!==1||!sea||!!frame.querySelector('canvas[hidden]');
   $('.filmDetails').hidden=i!==2&&i!==3;
   glass.hidden=i!==2||!!lowData();answer.hidden=i!==3;
   if(i===2&&!glass.hidden&&!$('.filmLens img')){
    const print=new Image();print.src='assets/maps/pemba.webp';print.decoding='async';print.alt='';
    print.onload=()=>{if(!disposed)glass.classList.add('ready')};
    print.onerror=()=>glass.hidden=true;
    $('.filmLens').append(print);
   }
   if(i===2&&glass.hidden)$('.filmDetails').hidden=true;
   film.dataset.part=String(i);
   all('[data-scene]').forEach((s,j)=>s.hidden=j!==i);
   $('#sceneCount').textContent=ar?n(i+1)+' من '+n(reels.length):n(i+1)+' / '+n(reels.length);
   if(!lowData()&&playing&&(current===0||current===2))insertPhoto(current===0?0:1);
   update();save();
 }
 function update(){
   const frac=elapsed/reels[current].seconds,seconds=elapsed+reels.slice(0,current).reduce((s,r)=>s+r.seconds,0);
   const stamp=timer(seconds)+' / '+timer(duration);if(title.textContent!==stamp)title.textContent=stamp;
   showInsert(current===0&&elapsed>=9?0:current===2&&(elapsed>0||playing)&&elapsed<5.3?1:-1);
   const frame=frames[current];
   buttons[current].style.setProperty('--progress',Math.min(100,100*frac)+'%');
   if(!still.matches&&frame.firstChild?.tagName==='IMG'){
     const img=frame.firstChild;
     if(current===2)img.style.objectPosition=(5+frac*90)+'% 50%';
     else img.style.transform='scale('+(1.026+.061*frac)+')';
   }
   if(shownCut>=0){
     const part=shownCut===0?(elapsed-9)/7:elapsed/5.3;
     const img=cuts.querySelector('[data-cut="'+shownCut+'"]');
     img.style.transform=still.matches?'none':'scale('+(1.02+.088*part)+')';
   }
   if(current===1&&sea&&(!still.matches||rendered<0))sea.draw(seaClock,ar,Number(wind.value)/100,level);
   if(current===2||current===3){
    const reveal=still.matches||!playing?1:Math.min(1,Math.max(0,(frac-(current===2?.34:.06))*5));
    const detail=$('.filmDetails');
    detail.style.setProperty('--alpha',String(reveal));
    detail.style.setProperty('--rise',Math.round(28*(1-reveal))+'px');
    detail.style.setProperty('--lensScale',String(still.matches||!playing?1:.83+.31*frac));
   }
   if(frac>=.62&&rendered/reels[current].seconds<.62)prepareNext();
   rendered=elapsed;
 }
 function tick(now){
   if(disposed)return;
   if(!playing||film.closest('body')?.classList.contains('locked')||document.hidden){then=0;return}
   if(!then)then=now;
   if(now-then>=39){
     const dt=Math.min(.2,(now-then)/1000);
     if(current===1)seaClock+=dt*(.57+.0093*Number(wind.value));
     elapsed+=dt;then=now;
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
   document.querySelector('.filmSources').inert=wide;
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
     if(!playing&&current===2&&!elapsed&&shownCut===-1)elapsed=.001;
     if(!playing&&current===5&&elapsed>=reels[5].seconds)setFrame(0);
     playing=!playing;
   }else if(cmd==='filmBack'||cmd==='filmNext'||cmd.startsWith('frame-')){
     playing=false;setFrame(cmd==='filmBack'?(current+5)%6:cmd==='filmNext'?(current+1)%6:+cmd.split('-')[1]);
   }else if(cmd==='filmLight'){changeLight();return
   }else if(cmd==='filmCut'){
     playing=false;elapsed=current===0?(shownCut===0?0:9.05):(shownCut===1?5.35:.01);
   }else if(cmd==='screen'){toggleFull()}
   else return;
   describe();update();save();schedule();
 }
 listen(film,'click',e=>activate(e.target));
 listen(wind,'input',()=>{strength();if(current===1)sound.place('ocean',.6+.008*Number(wind.value));rendered=-1;update();save()});
 listen(wind,'pointerdown',()=>{if(playing)activate(play)});
 listen(wind,'keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)&&playing)activate(play)});
 listen(film,'pointerdown',e=>{if(playing&&e.target.closest('.filmDetails button'))activate(play)});
 listen(film,'focusin',e=>{
   if(playing&&e.target.closest('.filmText a,.filmCredit a,.filmDetails button,.windPower'))activate(play);
 });
 listen(document,'keydown',e=>{
   if(e.key==='Escape'&&film.classList.contains('wide'))toggleWide();
   if(e.target===wind||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]')||!film.contains(e.target))return;
   if(e.key===' '&&e.target===film){e.preventDefault();activate(play);return}
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();activate($('[data-do='+((e.key==='ArrowRight')!==ar?'filmNext':'filmBack')+']'))}
 });
 listen(window,'resize',()=>{rendered=-1;update()});
 listen(document,'visibilitychange',schedule);
 listen(document.querySelector('dialog'),'close',schedule);
 listen(document,'fullscreenchange',()=>{const b=document.fullscreenElement;tweakScreen(!!b)});
 function tweakScreen(b){screen.title=b?t('Exit full screen','إنهاء ملء الشاشة'):t('Full screen','ملء الشاشة');screen.setAttribute('aria-label',screen.title)}
 setFrame(state.step??(frameId>=0?frameId:0),elapsed);describe();schedule();
 return {pause(){if(playing)activate(play)},memory:()=>({step:current,time:elapsed,play:playing,wind:Number(wind.value),sky,seaClock}),destroy(){if(film.classList.contains('wide'))toggleWide();disposed=true;cancelAnimationFrame(id);cancelAnimationFrame(lightFrame);sea?.dispose()}};
}
