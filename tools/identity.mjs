// Static identity for browsers, saved sites and link previews.
// These shapes are new artwork. The assets/ directory is read-only for this build.
const folder='exhibit/brand/';
function manifest(lang,names,id){
 const l=names[lang],ar=lang==='ar',root='../../';
 return JSON.stringify({
   id,scope:root,start_url:root+(ar?'':'en.html'),lang,dir:ar?'rtl':'ltr',
   name:l.name,short_name:l.short,display:'standalone',
   theme_color:'#081617',background_color:'#061214',categories:['education'],
   icons:[192,512].map(n=>({src:'app-'+n+'.png',sizes:n+'x'+n,type:'image/png',purpose:'any'}))
     .concat({src:'adaptive-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}),
   shortcuts:['voyage','tour','documents'].map((page,i)=>({name:l.actions[i],url:root+(ar?'':'en-')+page+'.html'}))
 },null,2)+'\n';
}

export function identityFiles(emblem,save,names,base){
 const svg=(art,box='0 0 100 100')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${art}</svg>\n`;
 const paths=(body,star=body)=>`<path fill="${body}" fill-rule="evenodd" d="${emblem.letter}"/><path fill="${star}" d="${emblem.star}"/>`;
 save(folder+'mark.svg',svg(paths('#efc98f','#fff0cb'),'3 0 96 96'));
 save(folder+'ink.svg',svg(paths('#0b3235'),'3 0 96 96'));
 save(folder+'pinned.svg',svg(`<g transform="scale(.16)">${paths('#000')}</g>`,'0 0 16 16'));

 // More open counter, sturdier bow and larger glint at tab scale.
 const tab='M64 5C26 13 6 44 32 55Q10 64 9 76C19 96 75 101 94 55C69 78 35 81 22 72L75 47L85 30L52 41Q46 22 64 5ZM30 42Q29 34 46 22L40 45Q30 46 30 42Z';
 save(folder+'tab.svg',svg(`<rect width="100" height="100" rx="22" fill="#092426"/><g transform="translate(2 5) scale(.93)"><path fill="#ffda99" fill-rule="evenodd" d="${tab}"/><path fill="#ffefc9" d="M68 8Q70 19 81 21Q70 23 68 34Q66 23 55 21Q66 19 68 8Z"/></g>`));

 // Opaque, square canvases. Leave corner shapes to the platform. For a
 // maskable icon the entire symbol must stay inside the central 80% circle.
 const finish=`<defs><radialGradient id="sea" cx=".30" cy=".04" r="1.17"><stop stop-color="#194649"/><stop offset="1" stop-color="#041417"/></radialGradient><linearGradient id="gold" x1=".29" x2=".7" y1=".04" y2="1"><stop stop-color="#ffeac0"/><stop offset=".59" stop-color="#e9bd7f"/><stop offset=".86" stop-color="#fce0aa"/><stop offset="1" stop-color="#e9b978"/></linearGradient></defs><rect width="100" height="100" fill="url(#sea)"/>`;
 for(const [name,scale] of [['app',.84],['adaptive',.75]]){
   save(folder+name+'.svg',svg(finish+`<g transform="translate(50 50) scale(${scale}) translate(-51 -48)">${paths('url(#gold)','#fff1d5')}</g>`));
 }
 for(const lang of Object.keys(names))save(folder+'museum-'+lang+'.webmanifest',manifest(lang,names,new URL(base).pathname));
}

export function identityHead(base,lang,names){
 const l=names[lang],card=base+folder+'share-'+lang+'.jpg';
 return `<link rel="icon" sizes="16x16 32x32 48x48 256x256" type="image/x-icon" href="${folder}museum.ico">
<link rel="icon" type="image/png" sizes="32x32" href="${folder}tab-32.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="${folder}tab.svg">
<link rel="apple-touch-icon" sizes="180x180" href="${folder}apple-touch-icon.png">
<link rel="mask-icon" color="#15494b" href="${folder}pinned.svg">
<meta name="apple-mobile-web-app-title" content="${l.short}"><meta name="application-name" content="${l.short}">
<link rel="manifest" crossorigin="use-credentials" href="${folder}museum-${lang}.webmanifest">
<meta property="og:site_name" content="${l.name}"><meta property="og:locale" content="${lang==='ar'?'ar_OM':'en_GB'}">
<meta property="og:image" content="${card}"><meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${l.alt}"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${card}"><meta name="twitter:image:alt" content="${l.alt}">`;
}
