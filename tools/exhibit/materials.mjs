// Digital joinery and surface studies, drawn for this visit. No historic textures are inferred.
import {CanvasTexture,RepeatWrapping,ShaderMaterial,DoubleSide,Color,Vector3} from 'three';

export function surfaces(maxAnisotropy,register){
 let seed=149342;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const palette=new Map();
 function cloth(name,size,draw,h=size){
  const cv=document.createElement('canvas');cv.width=size;cv.height=h;
  const c=cv.getContext('2d',{alpha:false});
  draw(c,size,h);
  const map=new CanvasTexture(cv);
  map.wrapS=map.wrapT=RepeatWrapping;map.anisotropy=Math.min(6,maxAnisotropy);
  palette.set(name,map);register(map);return map;
 }
 function tooth(c,w,h,scales){
  const tmp=document.createElement('canvas');
  for(const [res,strength] of scales){
   tmp.width=res;tmp.height=res;
   const x=tmp.getContext('2d'),d=x.createImageData(res,res);
   for(let i=0;i<d.data.length;i+=4){const v=255*rand();d.data.set([v,v,v,255],i)}
   x.putImageData(d,0,0);c.globalCompositeOperation='overlay';c.globalAlpha=strength;
   c.drawImage(tmp,0,0,w,h);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  }
 }
 function polygon(c,x,y,r,v,r2=r,angle=0){
  c.beginPath();
  for(let i=0;i<v*2;i++){
   const a=angle+Math.PI*i/v;c.lineTo(x+Math.cos(a)*(i%2?r2:r),y+Math.sin(a)*(i%2?r2:r));
  }
  c.closePath();
 }
 function arabesque(c,x,y,d,colour,stroke=1.8){
  c.strokeStyle=colour;c.lineWidth=stroke;
  for(let i=0;i<2;i++){
   polygon(c,x,y,d,4,d*Math.SQRT1_2,i*Math.PI/4);c.stroke();
  }
  polygon(c,x,y,d*.71,8,d*.42);c.stroke();
  polygon(c,x,y,d*.37,8,d*.195);c.fillStyle=colour;c.fill();
 }
 cloth('lime',384,(c,w,h)=>{
  c.fillStyle='#e0c7a2';c.fillRect(0,0,w,h);
  tooth(c,w,h,[[5,.105],[11,.078],[31,.073],[95,.074],[w,.14]]);
  c.fillStyle='#7549213b';
  for(let i=0;i<520;i++)c.fillRect(rand()*w,rand()*h,.28+rand(),.4+rand());
 });
 cloth('floor',768,(c,w,h)=>{
  c.fillStyle='#5f4836';c.fillRect(0,0,w,h);
  const t=w/4;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*t,y=j*t;
   c.fillStyle='#dfc6a5';c.fillRect(x+1,y+1,t-2,t-2);
   c.fillStyle='hsl('+(27+rand()*11)+' 24% '+(54+rand()*12)+'%)';c.fillRect(x+2,y+2,t-3,t-3);
   c.fillStyle='#3f2a16';polygon(c,x,y,9,4,6.36);c.fill();
   c.fillStyle='#b4985e';polygon(c,x,y,6,4,4.24);c.fill();
  }
  tooth(c,w,h,[[8,.095],[35,.073],[64,.06],[299,.06],[512,.1]]);
 });
 cloth('timber',512,(c,w,h)=>{
  c.fillStyle='#723b20';c.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){
   const shade=rand()>.5?'38%':'9%';
   c.strokeStyle='hsl(22 63% '+shade+' / '+(.1+rand()*.3)+')';
   c.lineWidth=.15+rand()*2.35;c.beginPath();
   const base=rand()*h,phase=rand()*10,a=rand()*1.95;
   for(let x=0;x<=w;x+=8)c.lineTo(x,base+a*Math.sin(phase+x*.035)+.5*Math.sin(phase+x*.06));
   c.stroke();
  }
  tooth(c,w,h,[[21,.14],[256,.17]]);
 });
 cloth('tile',256,(c,w,h)=>{
  c.fillStyle='#174a49';c.fillRect(0,0,w,h);
  for(let i=0;i<=w;i+=128)for(let j=0;j<=h;j+=128){
   polygon(c,i,j,62,8,46.5);c.fillStyle='#23625e';c.fill();
   arabesque(c,i,j,74,'#c4a369',3.2);
   arabesque(c,i+64,j+64,39,'#a4b9a3',2.6);
   c.strokeStyle='#cba46e';c.lineWidth=2.75;
   polygon(c,i,j,90.5,8,51.4,Math.PI/8);c.stroke();
  }
  c.fillStyle='#0006';c.fillRect(0,0,w,2); c.fillRect(0,0,2,h);
  tooth(c,w,h,[[18,.18],[135,.18]]);
 });
 cloth('frieze',512,(c,w,h)=>{
  c.fillStyle='#613018';c.fillRect(0,0,w,h);
  for(let i=0;i<=w;i+=128){
   c.shadowBlur=4;c.shadowColor='#1f100b';c.shadowOffsetY=2;
   for(const [j,k,s] of [[2,'#330e08',4],[0,'#c9934d',2.4]]){
    arabesque(c,i,64+j,53,k,s);arabesque(c,i+64,64+j,26,k,s*.7);
    c.strokeStyle=k;c.lineWidth=s;c.beginPath();
    c.moveTo(i+12,48+j); c.bezierCurveTo(i+83,106+j,i+33,95+j,i+64,103+j);
    c.bezierCurveTo(i+95,95+j,i+43,106+j,i+116,48+j);c.stroke();
   }
  }
  for(const v of [2,7,119,124]){c.fillStyle='#cea467';c.fillRect(0,v,w,2)}
  tooth(c,w,h,[[32,.13],[128,.21]]);
 },128);
 cloth('screen',512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#914d29');grad.addColorStop(.3,'#ffdc89');grad.addColorStop(.63,'#fff4bd');grad.addColorStop(1,'#b76c3f');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.shadowColor='#6f351f';c.shadowBlur=7;
  for(let x=0;x<=w;x+=64)for(let y=0;y<=h;y+=64){
   c.strokeStyle='#492617';c.lineWidth=5;
   polygon(c,x,y,45,4,32,Math.PI/4);c.stroke();
   polygon(c,x,y,45,4,32);c.stroke();
   c.lineWidth=3;polygon(c,x,y,26,8,15);c.stroke();
   c.fillStyle='#592818';polygon(c,x,y,14,8,6);c.fill();
  }
 });
 cloth('door',384,(c,w,h)=>{
  c.fillStyle='#53291c';c.fillRect(0,0,w,h);
  for(let x=0;x<384;x+=48){c.fillStyle='#1a0f0a';c.fillRect(x,0,2,h);c.fillStyle='#92582b';c.fillRect(x+2,0,1,h)}
  for(let y=0;y<768;y+=192)for(let x=0;x<384;x+=192){
   const a=x+96,b=y+96;
   c.fillStyle='#30170e';c.fillRect(x+6,y+6,180,180);
   c.fillStyle='#693b24';c.fillRect(x+11,y+11,170,170);
   c.strokeStyle='#a87946';c.strokeRect(x+15,y+15,162,162);
   for(const [dx,dy,col] of [[3,4,'#2c1309'],[0,0,'#b47a40']])arabesque(c,a+dx,b+dy,76,col,4.6);
   for(let i=1;i<8;i++)for(const k of [0,1,2,3]){
    const at=(i-4)*18,cos=Math.cos(k*Math.PI/2),sin=Math.sin(k*Math.PI/2);
    const px=a+cos*at+sin*73,py=b+sin*at-cos*73;
    c.fillStyle='#4d2412';c.beginPath();c.arc(px,py,5,0,2*Math.PI);c.fill();
    c.fillStyle='#e0b36c';c.beginPath();c.arc(px-1,py-1,3,0,2*Math.PI);c.fill();
   }
  }
  tooth(c,w,h,[[16,.1],[350,.26]]);
 },768);
 cloth('rug',512,(c,w,h)=>{
  c.fillStyle='#983e24';c.fillRect(0,0,w,h);
  for(let j=0;j<=5;j++){
   c.lineWidth=[11,4,22,6,3,14][j];c.strokeStyle=['#713422','#ddb87d','#174440','#dab576','#512c1b','#c08451'][j];
   c.beginPath();c.arc(256,256,246-j*13,0,7);c.stroke();
  }
  for(let i=0;i<32;i++)arabesque(c,256+220*Math.cos(i*Math.PI/16),256+220*Math.sin(i*Math.PI/16),15,'#e9c583',1.8);
  polygon(c,256,256,178,16,113);c.fillStyle='#204648';c.fill();c.lineWidth=4;c.strokeStyle='#ddb984';c.stroke();
  for(let i=0;i<16;i++)arabesque(c,256+152*Math.cos((i+.5)*Math.PI/8),256+152*Math.sin((i+.5)*Math.PI/8),22,'#deb984',2.2);
  arabesque(c,256,256,129,'#ab6029',11);arabesque(c,256,256,124,'#f1d091',3);
  tooth(c,w,h,[[68,.2],[400,.37]]);
 });
 function inscription(name,lines,arabic=true){
  return cloth(name,1024,(c,w,h)=>{
   c.fillStyle='#0b2729';c.fillRect(0,0,w,h);
   for(const d of [18,28]){c.lineWidth=2;c.strokeStyle='#caa573';c.strokeRect(d,d,w-2*d,h-2*d)}
   c.textAlign='center';c.direction=arabic?'rtl':'ltr';c.fillStyle='#eed6a5';
   c.font='600 68px Amiri, serif';
   lines.forEach((l,i)=>c.fillText(l,w/2,h/2+(i-(lines.length-1)*.5)*106+22,906));
   for(const x of [85,939])for(const y of [82,h-82])arabesque(c,x,y,32,'#ccad70');
  },512);
 }
 inscription('verse',['يا الكوس هبّي من الأشخرة وجاي','ورثمين بين الحجر رثم طلّة']);
 inscription('name',['عامر بن سليمان','بن خلفان الشعيبي']);
 const flat=cloth('flat',1,c=>{c.fillStyle='#fff';c.fillRect(0,0,1,1)});
 const ambient=new Vector3();
 const presets={brass:'#d9a75f',bronze:'#714020',black:'#27160f',teal:'#13423e',stone:'#ac8963',case:'#351d12',silk:'#ede2bf',paper:'#fff9e8',glow:'#ffcd79',light:'#fff5c6',wood:'#71442c',ink:'#1b2f34',ivory:'#f7ecd1'};
 function mat(name,texture=null){
  const shade=presets[name]||'#ffffff',base=texture||palette.get(name)||flat;
  const tint=new Color(shade).convertLinearToSRGB();
  const type=texture?4:name==='floor'?1:name==='screen'?2:['light','glow'].includes(name)?3:name==='glass'?5:name==='brass'?6:['verse','name','rug'].includes(name)?7:0;
  const texMode=name==='lime'||name==='floor'||name==='timber'||name==='tile'?1:0;
  const m=new ShaderMaterial({
   side:DoubleSide,transparent:type===5,depthWrite:type!==5,
   uniforms:{surface:{value:base},tint:{value:tint},eye:{value:ambient},kind:{value:type},projected:{value:texMode},freq:{value:({lime:.34,floor:.265,timber:.52,tile:.97})[name]||1}},
   vertexShader:`varying vec3 p,n;varying vec2 atlas;void main(){p=position;n=normal;atlas=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
   fragmentShader:`precision highp float;
    varying vec3 p,n;varying vec2 atlas;
    uniform sampler2D surface;uniform vec3 tint,eye;uniform int kind,projected;uniform float freq;
    float cell(vec2 q){
     vec2 a=abs(fract(q)-.5);
     float diag=abs(a.x-a.y);
     return smoothstep(.018,.077,min(.48-max(a.x,a.y),diag));
    }
    void main(){
     vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
     vec3 v=normalize(eye-p);
     vec2 uv=atlas;
     if(projected==1){
      vec3 a=abs(N);
      uv=(a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy)*freq;
     }
     vec3 tex=texture2D(surface,uv).rgb*tint;
     float wall=min(7.25-abs(p.x),min(11.+p.z,11.8-p.z));
     float occ=1.-.27*exp(-3.*max(0.,wall))-.33*exp(-4.*max(p.y,0.))-.22*exp(-3.*max(0.,5.74-p.y));
     float col=length(vec2(abs(abs(p.x)-3.31),min(abs(p.z-4.4),abs(p.z+3.55))));
     float low=exp(-1.55*max(p.y,0.));
     float side=abs(N.x);
     vec3 ray=normalize(vec3(.96,.69,-.39));
     float wave=.5+.5*cos((p.z-.43*(7.25-p.x)-.4)*.873);
     float shell=.5+.5*cos((p.z-.35)*.873);
     float wash=pow(shell,3.)*smoothstep(3.6,6.95,abs(p.x));
     float guide=exp(-.044*(p.x*p.x+(p.z+9.9)*(p.z+9.9)));
     float pool=exp(-.065*(p.x*p.x+(p.z-1.65)*(p.z-1.65)));
     float sky=clamp(.55+.39*N.y-.15*N.z+.16*N.x,0.,1.);
     vec3 light=vec3(.362,.339,.311)+vec3(.23,.248,.27)*sky;
     light+=vec3(.39,.257,.135)*(pool+guide*.77+wash*1.34);
     float sunheight=p.y+.724*(7.25-p.x);
     float sunwidth=abs(mod(p.z-.406*(7.25-p.x)+2.90,7.2)-3.6);
     float beam=(1.-smoothstep(1.4,2.15,sunwidth))*smoothstep(.82,1.6,sunheight)*(1.-smoothstep(4.0,5.55,sunheight));
     vec2 pattern=vec2(p.z-.406*(7.25-p.x),sunheight);
     float lattice=mix(.46,1.,cell(pattern*2.9));
     light+=vec3(.81,.68,.48)*beam*lattice*(.18+.82*max(0.,dot(N,ray)));
     float lamp=length(vec3(abs(p.x)-2.36,p.y-3.03,min(abs(p.z-3.69),abs(p.z+2.95))));
     light+=vec3(1.12,.54,.135)*exp(-1.6*lamp);
     if(kind==1){
      occ=1.-.56*exp(-1.5*wall)-.56*exp(-1.8*max(0.,col-.3));
      occ-=.27*exp(-1.7*abs(abs(p.x)-3.31));
      float line=abs(p.x);
      float band=1.-smoothstep(.02,.07,abs(line-2.55));
      tex=mix(tex,vec3(.47,.29,.145),band);
      vec3 r=reflect(-v,N);
      float reflection=pow(max(0.,dot(r,ray)),6.);
      light+=vec3(.46,.32,.19)*reflection+vec3(.29,.18,.08)*smoothstep(.49,.99,wave)*pow(1.-abs(v.y),2.);
      float sh=abs(p.x)-1.95;
      float detail=length(max(abs(vec2(sh,p.z+4.96))-vec2(1.21,.53),vec2(0.)));
      occ*=1.-.68*exp(-3.*detail);
     }
     if(kind==6){
      vec3 h=reflect(-v,N);
      light+=.61*pow(abs(h.y),4.)+.33*pow(abs(h.z),4.)+.14*sin(h.x*12.);
     }
     vec3 rgb=tex*light*clamp(occ,.15,1.);
     if(kind==2)rgb=tex*vec3(1.05,1.,.93);
     if(kind==3)rgb=tex;
     if(kind==4||kind==7){
      rgb=tex*(kind==4?.98:.91);
      vec2 d=abs(atlas-.5)*2.;
      rgb*=1.-.19*pow(max(d.x,d.y),9.);
     }
     if(kind==5){
      float reflectance=pow(1.-abs(dot(N,v)),3.);
      gl_FragColor=vec4(vec3(.89,.93,.88),.055+.23*reflectance+.085*pow(max(0.,dot(ray,reflect(-v,N))),9.));return;
     }
     float haze=1.-exp(-.005*length(eye-p));
     gl_FragColor=vec4(mix(rgb,vec3(.92,.65,.38),haze),1.);
    }`
  });
  register(m);return m;
 }
 return {mat,ambient};
}
