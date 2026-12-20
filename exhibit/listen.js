// The five contemporary scenes use no field recordings. Each starts on demand.
const atmospheres=[
 ['falaj',['Water in the falaj','خرير الفلج'],['Water over stone, breeze in a grove','ماء على الحجارة ونسيم في البستان']],
 ['swells',['The open sea','عرض البحر'],['Two rhythms of breaking water','موجتان تتلاحقان على الساحل']],
 ['study',['The reading desk','طاولة القراءة'],['The brush of paper, the sound of a pen','حفيف الأوراق وصوت القلم']],
 ['dusk',['At dusk','عند المساء'],['A breeze and distant chirps','نسيم وصوت خافت من بعيد']],
 ['market',['The market','السوق'],['Footsteps on stone, rustle of cloth, a cup set down','وقع أقدام على الحجر وحفيف قماش ورنّة فنجان']]
];
const placeBed=(key)=>['market','chapter-3'].includes(key)?4:['chapter-1','land','wadi','biography','paths','house','garden','grove'].includes(key)?0:
 ['home','chapter-2','chapter-4','pemba','weti','atlas','coast','ocean','shore','beach','gallery','voyage'].includes(key)?1:
 ['chapter-5','family','homecoming','genealogy','memory','dusk'].includes(key)?3:2;
function listeningRate(t){
 return `<div class="audioChoice" aria-label="${t('Narration speed','سرعة السرد')}" role="group">
  <span>${t('Speed','السرعة')}</span>${[.8,1,1.2,1.5].map(v=>`<button data-do="speed-${v}" aria-pressed="${v===1}" type="button" dir="ltr">${v}×</button>`).join('')}
 </div>`;
}
function listeningRoom({ar,pick,t,btn,link,action}){
 return `<section class="soundStudies" id="sound-studies">
  <div><div class="over">${t('Contemporary sound design','تصميم صوتي معاصر')}</div>
  <h2>${t('Listen to a place','أصغِ إلى المكان')}</h2>
  <p>${t('Choose a sound to listen here. When you leave, the soundscape follows the rooms. These sounds were composed for the museum. Headphones reveal the movement of water from side to side.','اختر مقطعًا لتسمعه هنا. عند المغادرة تتغيّر الأجواء مع انتقالك بين القاعات. صُمّمت هذه الأصوات للمتحف. بالسماعات يمكنك تمييز حركة الماء من جهة إلى أخرى.')}</p>
  ${btn('mixer',icon('audio')+t('Sound settings','إعدادات الصوت'),'action')}</div>
  <div>${atmospheres.map(([id,title,caption],i)=>`<button data-do="sample-${i}" type="button" aria-pressed="false"><span class="round">${icon('play')}</span><span><strong>${pick(title)}</strong><span>${pick(caption)}</span></span>${illustration([0,1,3,4,1][i])}</button>`).join('')}</div>
 </section>
 <div class="listenMore">${action('family',t('Stories from the Diwan channel','حكايات من قناة الديوان'),'listening')}${action('recordings',t('Hear the poems','القصائد بأصوات منشديها'))}</div>`;
}

// Only the file:// edition offers rehearsal. No user audio leaves the tab.
function rehearsalPanel(t){
 return `<details hidden id="audition">
  <summary>${t('Rehearse on this device','تجربة تسجيل على هذا الجهاز')}</summary>
  <p>${t('Choose a WAV exported by the museum’s private studio. It replaces one language here until you remove it or reload. Nothing is published or uploaded.','اختر ملف WAV الذي أعدّه مكتب المتحف الخاص. سيحلّ التسجيل مكان دليل لغته في النافذة فقط حتى تحذفه أو تعيد تحميل الصفحة. لا يُنشر أو يُرفع شيء.')}</p>
  <label>${t('Guide with six cues','الدليل بتوقيت المقاطع الستة')} <input id="localGuide" type="file" accept=".wav,audio/wav"></label>
  <p role="status" id="guideStatus"></p>
  <button class="pill" type="button" id="clearGuides" hidden>${t('Restore both published guides','استعد الدليلين المنشورين')}</button>
 </details>`;
}

// The writer uses a canonical 48 kHz / mono PCM layout. Accept only this shape, all six
// standard RIFF cues, and the exact transcript for this edition. No links or markup.
async function readRehearsal(file){
 if(file.size<216||file.size>48e6)throw Error();
 const bytes=new Uint8Array(await file.slice(0,16384).arrayBuffer()),view=new DataView(bytes.buffer);
 const code=i=>String.fromCharCode(...bytes.subarray(i,i+4));
 const u=i=>view.getUint32(i,true),w=i=>view.getUint16(i,true);
 if(code(0)!=='RIFF'||u(4)+8!==file.size||code(8)!=='WAVE'||code(12)!=='fmt '||u(16)!==16||
  w(20)!==1||w(22)!==1||u(24)!==48000||u(28)!==96000||w(32)!==2||w(34)!==16||
  code(36)!=='cue '||u(40)!==148||u(44)!==6||code(192)!=='tslg')throw Error();
 const size=u(196),end=200+size+(size%2);
 if(end+8>bytes.length||code(end)!=='data'||u(end+4)+end+8!==file.size||u(end+4)%2)throw Error();
 const meta=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(200,200+size)));
 const {language,times,seconds,transcript}=meta;
 if(meta.type!=='two-shores.guide.1'||!['ar','en'].includes(language)||!Array.isArray(times)||times.length!==6||
  times[0]!==0||seconds!==u(end+4)/96000||seconds>480||
  JSON.stringify(transcript)!==JSON.stringify(language==='ar'?catalogue.scriptAr:scriptEn))throw Error();
 for(let i=0;i<6;i++){
  const start=48+i*24,duration=(times[i+1]??seconds)-times[i];
  if(u(start)!==i+1||code(start+8)!=='data'||u(start+20)/48000!==times[i]||
     !Number.isFinite(times[i])||duration<.34||duration>90.5)throw Error();
 }
 return {language,times,seconds};
}

// A single engine owns both possible output paths. A room change only asks for a new mix.
// Keep the outgoing source alive until the new file has decoded, including on slow links.
function createSoundField({getContext,local,fail}){
 let muted=false,active=null,aim='',request=0,volume=0,last='',phase=0;
 const buffers=new Map(),native=new Map();
 function gain(channel,target,seconds){
  if(channel.ctx){
   const p=channel.node.gain,now=channel.ctx.currentTime;
   p.cancelScheduledValues(now);p.setTargetAtTime(target,now,seconds/4);
   return;
  }
  cancelAnimationFrame(channel.fade);
  channel.el.muted=target===0&&(muted||volume===0);
  const from=channel.el.volume,start=performance.now();
  const shift=now=>{
   const t=Math.min(1,Math.max(0,(now-start)/1000/seconds));
   channel.el.volume=from*(1-t)+target*t;
   if(t<1)channel.fade=requestAnimationFrame(shift);
   else if(!target&&channel!==active)channel.el.pause();
  };
  channel.fade=requestAnimationFrame(shift);
 }
 function finish(channel,time=.76){
  if(!channel)return;
  gain(channel,0,time);
  if(channel.ctx){
   channel.source.stop(channel.ctx.currentTime+time+.08);
  }
 }
 function swap(channel){
  if(active!==channel)finish(active);
  active=channel;
  gain(channel,muted?0:volume,.87);
 }
 function nativeTrack(name,ticket){
  let channel=native.get(name);
  if(!channel){
   const el=new Audio();el.preload='none';el.loop=true;el.volume=0;el.src=press+name+'.mp3';
   channel={el,name};native.set(name,channel);
  }
  cancelAnimationFrame(channel.fade);
  channel.el.muted=muted||!volume;
  const result=channel.el.play();
  result.then(()=>{
   if(request!==ticket){if(channel!==active&&aim!==name)channel.el.pause();return}
   if(active&&active.el&&channel.el.volume===1&&active!==channel)active.el.pause();
   if(muted)channel.el.pause();
   swap(channel);
  }).catch(e=>{if(ticket===request&&e.name!=='AbortError'){finish(active,.14);active=null;aim='';fail()}});
 }
 async function open(name,ticket){
  if(local||!window.fetch||!window.AudioContext){if(muted){aim='';return}nativeTrack(name,ticket);return}
  try{
   const ctx=getContext();
   let pending=buffers.get(name);
   if(!pending){
    pending=fetch(press+name+'.mp3').then(r=>{if(!r.ok)throw Error('sound');return r.arrayBuffer()})
      .then(bytes=>ctx.decodeAudioData(bytes));
    // Two decoded scenes keep the mobile memory footprint bounded.
    if(buffers.size>=2)buffers.delete(buffers.keys().next().value);
    buffers.set(name,pending);
   }
   const buffer=await pending;
   if(request!==ticket)return;
   const source=ctx.createBufferSource(),node=ctx.createGain();
   source.buffer=buffer;source.loop=true;node.gain.value=0;
   source.connect(node).connect(ctx.destination);
   source.onended=()=>{source.disconnect();node.disconnect()};
   source.start(0,phase%buffer.duration);phase+=3.659;
   swap({name,ctx,node,source});
  }catch{
   buffers.delete(name);
   if(request===ticket){if(muted)aim='';else nativeTrack(name,ticket)}
  }
 }
 return (index,v,enabled,silent=false)=>{
  const name=enabled?atmospheres[index][0]:'',key=name+' '+v+' '+silent;
  muted=silent;
  if(key===last)return;
  last=key;volume=v;
  if(muted){
   for(const channel of native.values()){
    cancelAnimationFrame(channel.fade);channel.el.muted=true;channel.el.pause();channel.el.volume=0;
   }
   if(active?.ctx)gain(active,0,.09);
   if(enabled)return;
  }
  if(!name){
   ++request;aim='';finish(active,.13);active=null;
   return;
  }
  if(active?.el?.paused&&active.name===name){
   aim=name;nativeTrack(name,++request);return;
  }
  if(aim===name){
   if(active)gain(active,volume,.22);
   else if(native.get(name)?.el.paused)nativeTrack(name,++request);
   return;
  }
  aim=name;const ticket=++request;
  if(active?.name===name){gain(active,volume,.35);return}
  open(name,ticket);
 };
}
