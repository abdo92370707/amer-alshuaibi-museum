// No runtime packages or bundler. Regenerate both languages from the same render functions.
import {readFileSync, writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const scripts=['catalogue','identity','story','gallery','collection','voyage','views'].map(x=>'exhibit/'+x+'.js');
// Serve individual sources offline and invalidate changed CSS/JS on a new deployment.
const cached=new Map();
function revision(path){
  if(!cached.has(path)){
    const source=readFileSync(path,'utf8').replaceAll('\r\n','\n');
    cached.set(path,path+'?v='+createHash('sha256').update(source).digest('hex').slice(0,10));
  }
  return cached.get(path);
}
const code=scripts.map(s=>readFileSync(s,'utf8')).join('\n');
const {museum,pages,fileName,titles,seal,guideTracks}=runInNewContext(code+'\n;({museum,pages,fileName,titles,seal,guideTracks})');
const base='https://abdo92370707.github.io/amer-alshuaibi-museum/';
const sitemap=[], targets=[];
const check=process.argv.includes('--check');
function save(path,body){
  if(!check)return writeFileSync(path,body);
  if(readFileSync(path,'utf8').replaceAll('\r\n','\n')!==body)throw Error(path+' needs rebuilding');
}
for(const ar of [true,false]){
 for(const k of pages){
  const lang=ar?'ar':'en', p=museum(ar,k), filename=fileName(k,ar),url=base+(filename==='index.html'?'':filename);
  const home=k==='home',title=titles(k,ar);
  const desc=p.t('Explore the family museum of Sheikh Amer Al Shuaibi, an Omani scholar, judge and poet whose story connects Wadi Bani Khalid with Pemba in the Zanzibar archipelago.','اكتشف سيرة الشيخ عامر بن سليمان بن خلفان الشعيبي في متحف الأسرة، من وادي بني خالد بعُمان إلى بيمبا بأرخبيل زنجبار.');
  const structured={'@context':'https://schema.org','@type':'WebPage',url,name:title,inLanguage:lang,about:{'@type':'Person',name:ar?'عامر بن سليمان بن خلفان الشعيبي':'Amer bin Sulaiman bin Khalfan Al Shuaibi'}};
  if(k!=='search')sitemap.push(url);
  const body=`<!doctype html>
<html lang="${lang}" dir="${ar?'rtl':'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#081617">
${home?`<link rel="preload" as="image" href="exhibit/crossing-sm.webp" media="(max-width:760px)" fetchpriority="high">
<link rel="preload" as="image" href="exhibit/crossing.webp" media="(min-width:761px)" fetchpriority="high">
`:''}
<title>${title}</title><meta name="description" content="${desc}">${k==='search'?'<meta name="robots" content="noindex">':''}
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${base+fileName(k,false)}"><link rel="alternate" hreflang="ar" href="${base+(home?'':fileName(k,true))}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${base}assets/images/museum-share.jpg">
<script type="application/ld+json">${JSON.stringify(structured)}</script>
<link rel="icon" type="image/svg+xml" href="exhibit/seal.svg">
<link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="${revision('exhibit/museum.css')}"><link rel="stylesheet" href="${revision('exhibit/rooms.css')}"><link rel="stylesheet" href="${revision('exhibit/edition.css')}">
${[...scripts,'exhibit/sound.js','exhibit/visit.js'].map(path=>'<script defer fetchpriority="low" src="'+revision(path)+'"></script>').join('\n')}
<noscript><style>.caseFile{display:grid!important}.filmStory{display:block!important}.film{display:none!important}*{animation:none!important;transition:none!important}button,.sound,.field,.transport,.zoom,.menu,.horizon,.rotunda,.theatre,.artnote,.voyControls,.motionSwitch{display:none!important}.cue{display:block!important}.utilities .searchLink{display:none}header nav{display:flex!important;flex-wrap:wrap}header{height:auto!important;flex-wrap:wrap}.entrance header{position:relative!important}.entrance .landing{padding-top:1rem}.fallback{display:flex;flex-wrap:wrap;align-items:center;gap:16px}</style></noscript>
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
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
for(const ar of [false,true])for(const [k,id] of museum(ar,'search').searchRows())targets.push(fileName(k,ar)+(id?'#'+id:''));
if(check)console.log(JSON.stringify(targets));
else console.log('Built',pages.length*2,'static pages');
