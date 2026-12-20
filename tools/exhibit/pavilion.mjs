import {WebGLRenderer, Scene, PerspectiveCamera, Matrix4, Vector3, Euler, Quaternion, Color, PlaneGeometry, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, Shape, ExtrudeGeometry, CircleGeometry, Mesh, Texture, Raycaster, Vector2, BufferGeometry, Float32BufferAttribute} from 'three';
import {surfaces} from './materials.mjs';

// x points east across the room, y is height. The plan is invented for the collection.
// Geometry is baked once per surface so the lattice and carpentry add no per-object calls.
window.openPavilion=async function({canvas,photos,on,still,point,fallback,enter,index,inspect}){
 if(!canvas.isConnected)return null;
 try{await document.fonts.load('600 68px Amiri','عامر')}catch{}
 if(!canvas.isConnected)return null;
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
 const camera=new PerspectiveCamera(58,1,.055,71),scene=new Scene();
 scene.background=new Color('#503c29');
 const disposables=new Set(),targets=[],groups=new Map(),photoSurfaces=new Map();
 let dead=false,id=0,goTo,watch,previous=0,walking=false;
 const track=o=>disposables.add(o);
 function destroy(){
  if(dead)return;dead=true;
  cancelAnimationFrame(id);watch?.disconnect();
  for(const o of disposables)o.dispose();
  renderer.dispose();
  if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
 }
 try{
 const {mat,ambient}=surfaces(renderer.capabilities.getMaxAnisotropy(),track);
 const pi=Math.PI,half=pi/2;
 const zero=new Matrix4();
 const P=(x,y,z,ry=0,rx=0,rz=0)=>new Matrix4().compose(new Vector3(x,y,z),new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ')),new Vector3(1,1,1));
 const boxShape=new BoxGeometry(),planeShape=new PlaneGeometry();
 function apply(g,matrix,style){
  const data=groups.get(style)||{pos:[],nor:[],uv:[]};groups.set(style,data);
  const pt=new Vector3(),nm=new Vector3(),attrib=g.attributes;
  for(let i=0;i<(g.index?.count||attrib.position.count);i++){
   const j=g.index?g.index.getX(i):i;
   pt.fromBufferAttribute(attrib.position,j).applyMatrix4(matrix);
   nm.fromBufferAttribute(attrib.normal,j).transformDirection(matrix);
   data.pos.push(pt.x,pt.y,pt.z);data.nor.push(nm.x,nm.y,nm.z);data.uv.push(attrib.uv?.getX(j)||0,attrib.uv?.getY(j)||0);
  }
 }
 const build=(g,s,x,y,z,ry=0,rx=0,rz=0,w=1,h=1,d=1,base=zero)=>apply(g,base.clone().multiply(P(x,y,z,ry,rx,rz)).scale(new Vector3(w,h,d)),s);
 const box=(s,x,y,z,w,h,d,base=zero)=>build(boxShape,s,x,y,z,0,0,0,w,h,d,base);
 const flat=(s,x,y,z,w,h,base=zero,rx=0)=>build(planeShape,s,x,y,z,0,rx,0,w,h,1,base);
 const cyl=(s,x,y,z,a,b,h,sides=12,base=zero)=>build(new CylinderGeometry(a,b,h,sides),s,x,y,z,0,0,0,1,1,1,base);
 function rectangle(base,w,h,d,style,thick=.06){
  for(const sign of [-1,1]){
   box(style,sign*(w+thick)*.5,0,d,thick,h+2*thick,thick*.82,base);
   box(style,0,sign*(h+thick)*.5,d,w,thick,thick*.82,base);
  }
 }
 function hotspot(base,w,h,number,art){
  const mesh=new Mesh(new PlaneGeometry(w,h));
  mesh.matrixAutoUpdate=false;mesh.matrixWorld.copy(base);mesh.userData={stop:number,art};
  track(mesh.material);track(mesh.geometry);targets.push(mesh);
 }
 function picture(art,x,y,z,w,h,angle,num){
  const base=P(x,y,z,angle);
  box('black',0,0,-.069,w+.38,h+.38,.11,base);
  rectangle(base,w+.27,h+.27,.006,'timber',.086);
  rectangle(base,w+.21,h+.21,.043,'brass',.036);
  rectangle(base,w+.07,h+.07,.023,'bronze',.07);
  rectangle(base,w,h,.045,'brass',.04);
  flat(art,0,0,0,w,h,base);hotspot(base,w+.38,h+.38,num,art);
  const b=P(x,.79,z,angle);box('brass',0,0,.01,.62,.14,.045,b);flat('frieze',0,0,.035,.52,.12,b);
 }
 // Hanging and wall lamps with faceted glass, frames and perforated galleries.
 function lamp(x,top,z,s=1){
  const y=top;
  cyl('bronze',x,(5.77+y)/2,z,.016,.016,5.77-y,6);
  cyl('brass',x,y-.1*s,z,.052*s,.19*s,.23*s,8);
  cyl('glow',x,y-.471*s,z,.195*s,.156*s,.56*s,8);
  cyl('brass',x,y-.832*s,z,.17*s,.047*s,.17*s,8);
  for(const [dy,r,h] of [[.045,.093,.05],[.198,.178,.04],[.234,.23,.043],[.29,.216,.035],[.648,.182,.021],[.736,.196,.06],[.959,.046,.12]]){
   cyl('brass',x,y-dy*s,z,r*s,r*s,h*s,8);
  }
  for(let k=0;k<8;k++){
   const angle=pi*k/4;
   cyl('bronze',x+Math.cos(angle)*.185*s,y-.475*s,z+Math.sin(angle)*.185*s,.013*s,.014*s,.54*s,6);
  }
  for(const d of [.33,.61]){
   for(let i=0;i<16;i++){
    const a=i*pi/8;
    build(boxShape,'bronze',x+Math.cos(a)*(.199-.03*d)*s,y-d*s,z+Math.sin(a)*(.199-.03*d)*s,half-a,0,.785,.045*s,.045*s,.021*s);
   }
  }
 }
 // Plaster voussoirs, carved timber spans and glazed dados.
 function arch(x,z,width,spring,crown,angle=0){
  const q=P(x,0,z,angle),r=width/2;
  function edge(v){return spring+(crown-spring)*Math.pow(Math.max(0,1-v*v),.60)*(1-.21*Math.abs(v))}
  const sh=new Shape();sh.moveTo(-r,5.82);sh.lineTo(-r,spring);
  const count=52;
  for(let i=0;i<=count;i++){let k=i*2/count-1;sh.lineTo(k*r,edge(k))}
  sh.lineTo(r,5.82);sh.closePath();
  build(new ExtrudeGeometry(sh,{depth:.51,bevelEnabled:false}),'lime',0,0,-.255,0,0,0,1,1,1,q);
  for(let i=0;i<count;i++){
   const a=i*2/count-1,b=a+2/count;
   const dx=(b-a)*r,dy=edge(b)-edge(a),length=Math.hypot(dx,dy),tilt=Math.atan2(dy,dx);
   for(const [off,thick,style,depth] of [[.02,.106,'stone',.55],[.092,.041,'brass',.57],[.157,.094,'ivory',.55],[.225,.036,'bronze',.54]]){
    build(boxShape,style,(a+b)*r/2-Math.sin(tilt)*off,(edge(b)+edge(a))/2+Math.cos(tilt)*off,0,0,0,tilt,length*1.07+.013,thick,depth,q);
   }
  }
  for(const d of [-1,1]){
   const face=q.clone().multiply(P(0,0,.267*d,d===-1?pi:0));
   for(let i=-3;i<=3;i++)flat('frieze',i*width/7,5.56,.015,width/7,.238,face);
   for(let i of [-1,1]){
    build(new CylinderGeometry(.208,.208,.04,12),'brass',i*r*.783,4.58,.022,0,half,0,1,1,1,face);
    build(new CylinderGeometry(.17,.17,.04,12),'teal',i*r*.783,4.58,.043,0,half,0,1,1,1,face);
    for(const rot of [0,pi/4])build(boxShape,'brass',i*r*.783,4.58,.07,0,0,rot,.156,.156,.018,face);
   }
  }
 }
 function pillar(x,z){
  box('lime',x,3.25,z,.58,5,.58);
  for(const [y,w,h,s] of [[.08,1.05,.16,'black'],[.23,.93,.14,'stone'],[.335,.84,.077,'brass'],[.819,.8,.9,'tile'],[1.31,.86,.086,'brass'],[1.397,.79,.087,'stone'],[1.49,.73,.098,'ivory'],[2.73,.62,.069,'brass'],[2.83,.72,.11,'stone'],[2.946,.85,.111,'timber'],[3.075,.92,.13,'brass'],[3.21,1.01,.14,'timber']])box(s,x,y,z,w,h,w);
  for(let i=0;i<4;i++){
   const face=P(x,0,z,i*half);
   for(let sign of [-1,1])box('ivory',.221*sign,2.08,.307,.068,1.13,.044,face);
   flat('frieze',0,3.075,.471,.89,.207,face);
  }
 }
 function panel(x,z,ry,door=false){
  const f=P(x,2.58,z,ry),w=door?2.05:1.10,h=door?4.3:2.96;
  box('black',0,0,-.04,w+.37,h+.4,.102,f);
  flat(door?'door':'screen',0,0,.065,w,h,f);
  rectangle(f,w,h,.13,'timber',.125);rectangle(f,w+.23,h+.23,.175,'brass',.025);rectangle(f,w+.32,h+.32,.12,'timber',.072);
  box('timber',0,0,.11,door?.082:.037,h,.11,f);
  if(door){
   for(const dir of [-1,1]){
    build(new TorusGeometry(.073,.014,6,20),'brass',dir*.17,-.64,.168,0,0,0,1,1,1,f);
    for(let j=-9;j<=9;j++)build(new SphereGeometry(.026,6,5),'brass',dir*.92,j*.213,.092,0,0,0,1,1,1,f);
   }
  }else for(const dir of [-1,1])box('timber',0,h*dir*.167,.117,w,.042,.045,f);
 }
 function vitrine(x,z,number){
  const b=P(x,0,z);
  for(const [y,w,d,h,s] of [[.095,2.69,1.33,.19,'black'],[.209,2.54,1.23,.041,'brass'],[.483,2.46,1.18,.51,'timber'],[.776,2.58,1.28,.076,'black'],[.842,2.63,1.33,.056,'brass'],[.893,2.55,1.27,.049,'teal']])box(s,0,y,0,w,h,d,b);
  for(const side of [-1,1]){
   for(const sign of [-1,1])box('brass',sign*1.24,1.215,side*.607,.029,.69,.029,b);
   if(side<0)box('brass',0,1.568,.614*side,2.52,.029,.029,b);
   box('brass',1.24*side,1.568,0,.029,.029,1.23,b);
   flat('frieze',0,.48,.601*side,2.25,.364,b);
  }
  flat('glass',0,1.576,0,2.45,1.194,b,-half);
  flat('glass',0,1.236,.60,2.451,.61,b);
  const mount=b.clone().multiply(P(0,1.165,0,0,-1.08));
  box('black',0,0,-.048,2.28,1.044,.072,mount);
  flat('teal',0,0,0,2.22,1.011,mount);
  rectangle(mount,2.11,.896,.008,'brass',.013);
  for(const sign of [-1,1])flat('frieze',0,sign*.33,.004,.62,.122,mount);
  flat('paper',0,0,.004,2.07,.293,mount);
  if(number===3)flat('answer',0,0,.005,2.032,.184,mount);
  else flat('heading',0,0,.005,2.034,.253,mount);
  hotspot(mount,2.59,1.55,number,number===3?'answer':'heading');
 }
 box('floor',0,-.075,.4,14.75,.15,23);
 box('timber',0,5.86,.4,14.65,.15,23);
 box('lime',0,2.9,-11.1,14.5,5.82,.2);
 box('lime',0,2.9,11.9,14.5,5.82,.2);
 for(let sign of [-1,1]){
  box('lime',7.334*sign,2.9,.35,.19,5.82,23.2);
  box('tile',7.20*sign,.688,.35,.092,1.23,23.2);
  box('black',7.13*sign,.112,.35,.095,.224,23.2);
  box('brass',7.13*sign,1.309,.35,.085,.039,23.2);
  box('teal',7.13*sign,1.394,.35,.085,.121,23.2);
  for(const z of [11.62,4.4,-3.55,-10.875]){
   pillar(sign*3.31,z);
   if(z>-10.2&&z<11.6){
    arch(sign*5.29,z,3.84,2.84,4.43);
    lamp(sign*2.39,3.47,z-.74,1.05);
   }
  }
  for(const [z,span] of [[8.04,7.35],[.425,7.95],[-7.21,7.315]])arch(sign*3.31,z,span,2.86,5.21,half);
  for(const z of [-10,-4.27,-2.28,3.2,5.55,10.45])panel(sign*7.04,z,-sign*half);
  for(const z of [-10.81,11.6]){
   panel(sign*5.38,z,z>0?pi:0,true);
   panel(sign*2.13,z,z>0?pi:0);
   box('tile',0,.673,z,14.25,1.345,.22);
   box('bronze',0,1.36,z,14.2,.082,.25);
  }
  panel(sign*7.04,8.04,-sign*half,true);
  for(let k=0;k<3;k++)lamp(sign*4.96,3.99,8.-k*7.4,.84);
 }
 for(const z of [-3.55,4.4])arch(0,z,6.62,2.91,5.125);
 for(let i=0;i<34;i++)box('timber',0,5.704,i*.69-10.86,14.46,.154,.208);
 for(const sign of [-1,1])for(const x of [1.91,4.86,6.78]){
  box('black',x*sign,5.551,.4,.26,.256,22.76);
  box('brass',x*sign,5.421,.4,.214,.024,22.76);
 }
 build(new CircleGeometry(2.34,96),'rug',0,.006,.42,0,-half);
 lamp(0,4.37,.41,1.52);
 lamp(0,4.44,-7.68,1.06);
 lamp(0,4.56,9.68,1.08);
 picture('land',-7.09,2.717,.424,3.77,2.46,half,1);
 picture('coast',7.09,2.712,.424,3.98,1.211,-half,2);
 picture('verse',-7.075,2.596,-7.31,3.72,1.861,half,4);
 picture('people',7.07,2.6,-7.31,3.45,2.42,-half,5);
 picture('name',0,2.603,11.40,2.905,1.45,pi,5);
 picture('garden',0,2.706,-10.56,4.98,3.183,0,1);
 vitrine(-1.95,-4.96,3);vitrine(1.95,-4.96,5);
 // Object image planes preserve the source aspect, including strips of printed text.
 const files={land:photos[0].image,coast:photos[8].image,people:photos[3].image,garden:photos[2].image,answer:'exhibit/objects/reply.png',heading:'exhibit/objects/name.png'};
 const maps=new Map();
 for(const [name,file] of Object.entries(files)){
  const img=new Image();img.decoding='async';
  const tex=new Texture(img);track(tex);maps.set(name,tex);
  img.onload=()=>{
   if(dead)return;
   tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.needsUpdate=true;
   const {geometry,w,h}=photoSurfaces.get(name),pos=geometry.attributes.position;
   const factor=(img.naturalWidth/img.naturalHeight)/(w/h);
   if(factor<1){
    for(let i=0;i<pos.count;i++){
     const a=pos.getX(i),b=pos.getZ(i);
     if(name==='answer'||name==='heading'||name==='garden')pos.setX(i,(a-(name==='answer'?-1.95:name==='heading'?1.95:0))*factor+(name==='answer'?-1.95:name==='heading'?1.95:0));
     else {const mid=name==='people'?-7.31:.424;pos.setZ(i,mid+(b-mid)*factor)}
    }
   }else if(name==='answer'||name==='heading'){
    for(let i=0;i<pos.count;i++){pos.setY(i,1.165+(pos.getY(i)-1.165)/factor);pos.setZ(i,-4.96+(pos.getZ(i)+4.96)/factor)}
   }else{
    const mid=name==='garden'?2.706:name==='land'?2.717:name==='coast'?2.712:2.6;
    for(let i=0;i<pos.count;i++)pos.setY(i,mid+(pos.getY(i)-mid)/factor);
   }
   pos.needsUpdate=true;draw();
  };
  img.onerror=()=>{if(!dead)fallback()};
  img.src=window.museumPlates?.[file]||file;
 }
 for(const [style,data] of groups){
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(data.pos,3));
  g.setAttribute('normal',new Float32BufferAttribute(data.nor,3));g.setAttribute('uv',new Float32BufferAttribute(data.uv,2));
  const m=mat(style,maps.get(style)),mesh=new Mesh(g,m);track(g);scene.add(mesh);
  if(files[style]){
   const p=g.attributes.position;
   const w=Math.hypot(p.getX(1)-p.getX(0),p.getY(1)-p.getY(0),p.getZ(1)-p.getZ(0));
   const h=Math.hypot(p.getX(2)-p.getX(0),p.getY(2)-p.getY(0),p.getZ(2)-p.getZ(0));
   photoSurfaces.set(style,{geometry:g,w:Math.max(w,h),h:Math.min(w,h)});
  }
 }
 groups.clear();
 // Camera stops and a route along the open central aisle. User input always interrupts a glide.
 const places=[[0,1.78,canvas.clientWidth>canvas.clientHeight*1.15?10.51:8.7,0,.073],[-3.48,1.794,.43,half,.18],[3.44,1.794,.43,-half,.18],[-1.95,2.22,-3.52,0,-.682],[-3.35,1.79,-7.31,half,.15],[3.35,1.79,-7.31,-half,.15]];
 let pose=places[index].slice();
 function draw(){
  if(dead||!canvas.isConnected||document.hidden)return;
  camera.position.set(...pose.slice(0,3));camera.rotation.set(pose[4],pose[3],0,'YXZ');
  ambient.copy(camera.position);camera.updateMatrixWorld();
  try{renderer.render(scene,camera)}catch{requestAnimationFrame(fallback)}
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||dead)return;
  if(!walking&&!goTo&&Math.abs(pose[0])<.1&&pose[2]>8)pose[2]=w>h*1.15?10.51:8.7;
  places[0][2]=w>h*1.15?10.51:8.7;
  const k=Math.min(devicePixelRatio||1,1.55,Math.sqrt(1480000/(w*h)));
  renderer.setSize(Math.round(w*k),Math.round(h*k),false);
  camera.aspect=w/h;camera.fov=Math.min(93,Math.max(53,2*Math.atan(.658/camera.aspect)*180/pi));
  camera.updateProjectionMatrix();draw();
 }
 const keys=new Set(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function clear(){keys.clear();grab=null;previous=0}
 function schedule(){if(!dead&&!id&&!document.hidden)id=requestAnimationFrame(frame)}
 function frame(now){
  id=0;if(dead||document.hidden)return;
  const dt=Math.min(.052,(now-previous)/1000||.02);previous=now;
  if(goTo&&still.matches){pose=goTo.path.at(-1);goTo=null}
  if(goTo){
   const leg=goTo.path[goTo.i],k=clamp((now-goTo.beg)/goTo.span,0,1);
   const t=k*k*(3-2*k);
   pose=goTo.from.map((a,j)=>a+t*(leg[j]-a));
   if(k>=1){
    goTo.i++;
    if(goTo.i>=goTo.path.length)goTo=null;
    else{goTo.from=pose.slice();goTo.beg=now;goTo.span=Math.min(1260,440+Math.hypot(goTo.path[goTo.i][0]-pose[0],goTo.path[goTo.i][2]-pose[2])*75)}
   }
  }
  if(keys.size){for(const k of keys)advance(k,dt)}
  draw();
  if(keys.size||goTo)schedule();
 }
 function walkable(x,z){
  if(Math.abs(x)>6.43||z>10.74||z< -10.02)return false;
  if(Math.abs(Math.abs(x)-3.31)<.818&&(Math.abs(z-4.4)<.84||Math.abs(z+3.55)<.84))return false;
  if(Math.abs(Math.abs(x)-1.95)<1.59&&Math.abs(z+4.96)<.99)return false;
  return true;
 }
 // Reserve the columns and glazed cases for both free walks and guided camera moves.
 function visible(a,b){
  const steps=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.048);
  for(let i=1;i<steps;i++)if(!walkable(a[0]+(b[0]-a[0])*i/steps,a[2]+(b[2]-a[2])*i/steps))return false;
  return true;
 }
 function route(start,end){
  if(visible(start,end))return [end];
  const nodes=[start,end];
  for(const x of [0,-2.14,2.14,-4.56,4.56])for(const z of [-7.18,-2.28,.42,2.92,5.71]){
   if(walkable(x,z))nodes.push([x,1.78,z,0,.014]);
  }
  // A corner between the writing desk and a pillar may only open onto the aisle.
  nodes.push([0,1.85,-3.28,0,-.12],[0,1.8,-6.48,0,.02]);
  const cost=nodes.map(()=>Infinity),prev=[],visited=new Set();
  cost[0]=0;
  while(visited.size<nodes.length){
   let i=-1;
   for(let k=0;k<nodes.length;k++)if(!visited.has(k)&&cost[k]<(cost[i]??Infinity))i=k;
   if(i<0)return [];
   if(i===1)break;
   visited.add(i);
   const a=nodes[i];
   nodes.forEach((b,j)=>{
    if(visited.has(j))return;
    const extra=Math.hypot(b[0]-a[0],b[2]-a[2])+.8+(j>1&&b[0]!==0?1.18:0);
    if(cost[i]+extra<cost[j]&&visible(a,b)){prev[j]=i;cost[j]=cost[i]+extra}
   });
  }
  const path=[];
  for(let j=1;j!==0;j=prev[j])path.unshift(nodes[j]);
  return path;
 }
 function advance(dir,dt){
  if(dir==='east'||dir==='west')pose[3]+=(dir==='east'?-1:1)*dt*1.45;
  else{
   let heading=pose[3]+(dir==='south'?pi:dir==='left'?half:dir==='right'?-half:0);
   let x=pose[0]-Math.sin(heading)*dt*2.43,z=pose[2]-Math.cos(heading)*dt*2.43;
   if(walkable(x,pose[2]))pose[0]=x;if(walkable(pose[0],z))pose[2]=z;
  }
 }
 let grab=null;
 const keyMap={ArrowUp:'north',ArrowDown:'south',ArrowLeft:'west',ArrowRight:'east',w:'north',s:'south',a:'left',d:'right'};
 function steer(dir,go){
  if(dead)return;
  if(go){goTo=null;keys.add(dir);schedule()}
  else keys.delete(dir);
 }
 on(canvas,'keydown',e=>{
  if(dead)return;
  const d=keyMap[e.key]||keyMap[e.code.replace('Key','').toLowerCase()];if(!d||e.ctrlKey||e.metaKey||e.altKey)return;
  e.preventDefault();if(!walking)enter();steer(d,true);
 });
 on(window,'keyup',e=>{const key=keyMap[e.key]||keyMap[e.code.replace('Key','').toLowerCase()];if(key)steer(key,false)});
 on(window,'blur',clear);on(canvas,'blur',clear);
 const rc=new Raycaster();
 function look(e){
  const r=canvas.getBoundingClientRect();
  rc.setFromCamera(new Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)*2/r.height),camera);
  const hit=rc.intersectObjects(targets,false)[0];
  return hit?.object.userData;
 }
 on(canvas,'pointerdown',e=>{
  if(dead||e.button!==0||grab)return;
  canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);goTo=null;
  grab={x:e.clientX,y:e.clientY,old:pose.slice(),moved:false};
 });
 on(canvas,'pointermove',e=>{
  if(dead)return;
  if(!grab){if(e.pointerType==='mouse')canvas.style.cursor=look(e)?'pointer':'grab';return}
  const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
  if(Math.hypot(dx,dy)>5)grab.moved=true;
  if(!grab.moved)return;
  if(!walking)enter();
  if(!grab)return;
  pose[3]=grab.old[3]+dx*.0044;pose[4]=clamp(grab.old[4]+dy*.0036,-1.04,1.05);schedule();
 });
 on(canvas,'pointerup',e=>{
  if(grab&&!grab.moved){
   const trace=look(e);
   if(trace){
    const {stop,art}=trace;
    if(walking||art==='garden'||art==='heading'||art==='name'||Math.hypot(places[stop][0]-pose[0],places[stop][2]-pose[2])<.32)inspect(art);
    else point(stop);
   }
  }
  grab=null;
 });
 on(canvas,'pointercancel',()=>{grab=null});
 on(canvas,'lostpointercapture',()=>{grab=null});
 on(canvas,'webglcontextlost',()=>{if(!dead)fallback()});
 on(document,'visibilitychange',()=>{if(document.hidden)clear();else schedule()});
 watch=new ResizeObserver(resize);watch.observe(canvas);resize();
 return {go(i,instant=false){
   clear();goTo=null;
   const end=places[i].slice(),dx=Math.abs(end[0]-pose[0]),dz=Math.abs(end[2]-pose[2]);
   if(instant||still.matches){pose=end;draw();return}
   const path=route(pose,end);
   if(!path.length||dx+dz<.035){pose=end;draw();return}
   let last=pose[3];
   for(const leg of path){leg[3]=last+Math.atan2(Math.sin(leg[3]-last),Math.cos(leg[3]-last));last=leg[3]}
   goTo={path,from:pose.slice(),beg:performance.now(),i:0,span:Math.min(1120,650+(dx+dz)*32)};schedule();
  },free(value){walking=value;if(!value)clear()},steer,step(k){advance(k,.17);draw()},destroy};
 }catch(error){destroy();throw error}
};
