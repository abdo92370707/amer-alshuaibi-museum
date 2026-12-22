// Regenerate both languages and the shared, dependency-free visitor interface.
import {pack,entranceStyles} from './exhibit/pack.mjs';
import {identityFiles,identityHead} from './identity.mjs';
import {base,entry,supportPages} from './publication.mjs';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const scripts=['catalogue','identity','story','gallery','collection','voyage','house','folios','library','voices','traces','coast','listen','citations','views','finder'].map(x=>'exhibit/'+x+'.js');
// Accept text-mode checkouts on all platforms and revise only changed content.
const cached=new Map();
function revision(path){
  if(!cached.has(path)){
    const source=readFileSync(path,'utf8').replaceAll('\r\n','\n');
    cached.set(path,path+'?v='+createHash('sha256').update(source).digest('hex').slice(0,10));
  }
  return cached.get(path);
}
const code=scripts.map(s=>readFileSync(s,'utf8')).join('\n');
const {museum,pages,fileName,publicPath,titles,seal,emblem,identityCopy,guideTracks,searchRecords}=runInNewContext(code+'\n;({museum,pages,fileName,publicPath,titles,seal,emblem,identityCopy,guideTracks,searchRecords})');
const sitemap=[], targets=[];
const check=process.argv.includes('--check');
function save(path,body){
  if(!check)return writeFileSync(path,body);
  if(readFileSync(path,'utf8').replaceAll('\r\n','\n')!==body)throw Error(path+' needs rebuilding');
}
pack('css',['museum','rooms','edition','house','reading','traces','coast','access'].map(s=>'exhibit/'+s+'.css'),save,check);
pack('js',[...scripts,'exhibit/sound.js','exhibit/copies.js','exhibit/desk.js','exhibit/light.js','exhibit/visit.js'],save,check);
// Index the plain text of the trusted, generated exhibition before a visit.
// Skip navigation and decoration just as the fallback in finder.js does.
const records=searchRecords(markup=>markup
  .replace(/<(footer|nav|svg|button|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
  .replace(/<[^>]*>/g,'').replace(/&(?:#\d+|#x[0-9a-f]+|\w+);/ig,' '));
save('exhibit/modules/find.js','window.museumFinder='+JSON.stringify(records)+';\n');
const firstPaint=entranceStyles([true,false].map(ar=>{const p=museum(ar,'home');return p.header()+p.main()+['art','display','menu','mixer'].map(name=>p.overlay(name)).join('')}).join(''));
save('exhibit/entrance.css',firstPaint);
const faces=readFileSync('assets/fonts/fonts.css','utf8').replaceAll("\r\n","\n").replaceAll("url('","url('assets/fonts/");
function entrance(p,ar){
 // Fonts and CSS that can influence the first frame. Other weights arrive with the galleries.
 const full=faces+'\n'+firstPaint.replaceAll('url(../assets/','url(assets/');
 const family=ar?/amiri-regular|noto-sans-arabic-regular/:/cormorant-garamond-latin-500-normal|manrope-latin-(400|600)-normal/;
 const early=full.replace(/@font-face\s*\{[^}]+\}/g,m=>family.test(m)?m:'');
 const panels=Object.fromEntries(['menu','display','art'].map(name=>[name,p.overlay(name)]));
 const head=p.overlay('mixer').split('<div class="inside">')[0];
 const links=p.action('tour',p.t('Audio tour and transcript','الجولة المسموعة والنص'))+
  `<button class="action" type="button" data-do="display">${p.t('Reading settings','إعدادات القراءة')}</button></div>`;
 panels.mixer=head+'<div class="inside"><p role="status">'+p.t('Opening sound controls…','جارٍ فتح أدوات الصوت…')+'</p>'+links;
 panels.failed=head+'<div class="inside"><p>'+p.t('Unable to load the player. Try the audio tour.','تعذّر تحميل المشغّل. جرّب الجولة المسموعة.')+'</p>'+links;
 return `<style>${early}</style>
<style id="otherFaces" media="print">${faces}</style>
<link rel="stylesheet" data-url="${revision('exhibit/visitor.css')}" id="otherRooms" media="print">
<script type="application/json" id="firstPanels">${JSON.stringify(panels).replaceAll('<','\\u003c')}</script>
<script id="welcome" defer src="${revision('exhibit/welcome.js')}" data-url="${revision('exhibit/visitor.js')}"></script>`;
}
for(const ar of [true,false]){
 for(const k of pages){
  const lang=ar?'ar':'en', p=museum(ar,k), filename=fileName(k,ar),url=base+publicPath(k,ar);
  const home=k==='home',title=titles(k,ar);
  const desc=identityCopy[lang].desc;
  const structured={'@context':'https://schema.org','@type':'WebPage',url,name:title,inLanguage:lang,about:{'@type':'Person',name:ar?'عامر بن سليمان بن خلفان الشعيبي':'Amer bin Sulaiman bin Khalfan Al Shuaibi'}};
  if(k!=='search')sitemap.push(url);
  const body=`<!doctype html>
<html lang="${lang}" dir="${ar?'rtl':'ltr'}">
<head>
<meta charset="utf-8">
${entry(url)}
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#081617">
${home?`<link rel="preload" as="image" href="exhibit/crossing-sm.webp" media="(max-width:760px)" fetchpriority="high">
<link rel="preload" as="image" href="exhibit/crossing.webp" media="(min-width:761px)" fetchpriority="high">
`:''}
<title>${title}</title><meta name="description" content="${desc}">${k==='search'?'<meta name="robots" content="noindex">':''}
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${base+publicPath(k,false)}"><link rel="alternate" hreflang="ar" href="${base+publicPath(k,true)}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
<script type="application/ld+json">${JSON.stringify(structured)}</script>
${identityHead(base,lang,identityCopy)}
${home?entrance(p,ar):`<link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="${revision('exhibit/visitor.css')}">
<script defer fetchpriority="low" src="${revision('exhibit/visitor.js')}"></script>`}
<meta name="exhibit-modules" content="${['pavilion','paper','worker','plates','find'].map(k=>revision('exhibit/modules/'+k+'.js')).join(' ')}">
<noscript><style>.salonBody,.salonTop,.places,.library .indexPane,.library .copyTable,.library .pager,.library .bookShelf,.library .readingShortcuts{display:none!important}.caseFile{display:grid!important}.filmStory{display:block!important}.film{display:none!important}*{animation:none!important;transition:none!important}button,.sound,.field,.transport,.zoom,.menu,.horizon,.rotunda,.theatre,.artnote,.voyControls,.motionSwitch{display:none!important}.cue{display:block!important}.utilities .searchLink{display:none}header nav{display:flex!important;flex-wrap:wrap}header{height:auto!important;flex-wrap:wrap}.entrance header{position:relative!important}.entrance .landing{padding-top:1rem}.fallback{display:flex;flex-wrap:wrap;align-items:center;gap:16px}</style></noscript>
</head>
<body class="${home?'entrance':'inner'}">
<header>${p.header()}</header>
<noscript><div class="fallback">${p.link('archive')} · ${p.link('paths')} · ${p.link('credits')} <audio controls preload="none" src="${ar?guideTracks.ar.src:guideTracks.en.src}"></audio></div></noscript>
<main id="main" tabindex="-1">${p.main()}</main>
<audio id="score" preload="none" loop data-src="assets/audio/shore.mp3"></audio><audio id="voice" preload="none"></audio>
<div id="dock" hidden></div><div id="notice" role="status"></div><dialog aria-labelledby="dialogTitle"></dialog>
</body></html>
`;
  save(filename,body.replace(/[ \t]+$/gm,''));
 }
}
save('exhibit/seal.svg',seal);
if(!check)mkdirSync('exhibit/brand',{recursive:true});
identityFiles(emblem,save,identityCopy,base);
supportPages(save);
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
for(const ar of [false,true])for(const [k,id] of museum(ar,'search').searchRows())targets.push(fileName(k,ar)+(id?'#'+id:''));
if(check)console.log(JSON.stringify(targets));
else console.log('Built',pages.length*2,'static pages');
