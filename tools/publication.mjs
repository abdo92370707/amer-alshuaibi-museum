import {readFileSync} from 'node:fs';

const config=JSON.parse(readFileSync(new URL('./publication.json',import.meta.url),'utf8'));
export const base=config.url;
const {pagesPath}=config;
if(!/^https:\/\/[a-z0-9.-]+\/$/.test(base)||new URL(base).href!==base||
   new URL(base).hostname.endsWith('.github.io')||!/^\/[a-z0-9-]+\/$/.test(pagesPath)){
  throw Error('Expected a public HTTPS origin and a GitHub Pages project path');
}

// Emit the *known* destination for each page. A query, fragment or path supplied
// by a visitor can never select the destination host. Leave local visits alone.
// Don't send the former account URL in the HTTP Referer on cross-site visits.
export function entry(url,retired=false){
 if(!url.startsWith(base)||!/^[a-z0-9-]*$/.test(url.slice(base.length)))throw Error('Unknown public route');
 return `<meta name="referrer" content="same-origin">
<script>if(location.hostname.endsWith(".github.io")&&location.pathname.startsWith("${pagesPath}"))location.replace("${url}"+location.search+location.hash)${retired?`;else location.replace((location.origin==="${new URL(base).origin}"?"archive":"archive.html")+location.search+location.hash)`:""}</script>`;
}

export function supportPages(save){
 save('robots.txt',`User-agent: *
Allow: /

Sitemap: ${base}sitemap.xml
`);
 save('research.html',`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
${entry(base+'archive',true)}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>الوثائق والمراجع · متحف الشيخ عامر الشعيبي</title>
<meta name="description" content="انتقل إلى قاعة الوثائق والمراجع في متحف الشيخ عامر الشعيبي.">
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="${base}archive">
<link rel="icon" type="image/svg+xml" sizes="any" href="exhibit/brand/tab.svg">
<noscript><meta http-equiv="refresh" content="0;url=archive.html"></noscript>
</head>
<body>
<main><h1>الوثائق والمراجع</h1><p><a href="archive.html">الانتقال إلى قاعة الوثائق والمراجع</a></p></main>
</body>
</html>
`);
 save('404.html',`<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow"><meta name="referrer" content="same-origin">
<meta name="description" content="العودة إلى متحف الشيخ عامر الشعيبي">
<title>العودة إلى المتحف · Al Shuaibi Digital Museum</title>
<link rel="icon" type="image/svg+xml" sizes="any" href="${base}exhibit/brand/tab.svg">
<style>
body{background:#081617;color:#ffefcd;margin:0;display:grid;min-height:100vh;min-height:100svh;place-items:center;text-align:center;font:1.12rem/1.75 system-ui,sans-serif}
main{padding:2rem 1.25rem}img{width:4.5rem}h1{font:normal clamp(1.7rem,5vw,3rem)/1.5 Georgia,serif;margin:.75rem 0 0}p{margin:.45rem 0 1.75rem}nav{display:flex;flex-wrap:wrap;justify-content:center;gap:1rem}a{border:1px solid #d8b37b;color:inherit;border-radius:3rem;padding:.65rem 1.4rem;text-decoration:none}a:hover,a:focus-visible{background:#ffda99;color:#081617}a:focus-visible{outline:3px solid white;outline-offset:5px}
</style></head>
<body><main><img src="${base}exhibit/brand/mark.svg" alt="" width="72" height="72">
<h1>هذه الصفحة غير موجودة</h1><p lang="en" dir="ltr">We couldn’t find this page in the museum.</p>
<nav aria-label="متحف الشيخ عامر الشعيبي"><a href="${base}">مدخل المتحف</a><a lang="en" dir="ltr" href="${base}en">Museum entrance</a></nav>
</main></body></html>
`);
}
