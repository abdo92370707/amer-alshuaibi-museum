// Optional production tooling. The checked-in classic scripts load on demand from disk or HTTPS.
import {build} from 'esbuild';
import {copyFileSync,mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const dist='../../exhibit/modules/';
mkdirSync(dist,{recursive:true});
const tasks=['pavilion','paper','worker'];
for(const name of tasks){
 if(process.argv.length>2&&!process.argv.includes(name))continue;
 if(!existsSync(name+'.mjs'))throw Error('Missing '+name);
 // PDF.js 5.4 shares a static page mapper. Give each file an independent module instance.
 const opts={absWorkingDir:process.cwd(),entryPoints:[name+'.mjs'],bundle:true,format:'iife',platform:'browser',target:'es2022',
  minify:true,legalComments:'none',outfile:dist+name+'.js',define:{'import.meta.url':'__moduleURL'},
  banner:{js:'/* '+(name==='pavilion'?'Three.js r180 · MIT · three-LICENSE.txt':'Mozilla PDF.js · Apache 2.0 · pdfjs-LICENSE.txt')+' */\n'+(name==='paper'?'window.readMuseumFile=(bytes)=>{let openLocalPDF;':'(()=>{')+'const __moduleURL=globalThis.document?.currentScript?.src||location.href;'},
  footer:{js:name==='paper'?'return openLocalPDF(bytes)};':'})();'}};
 const {outputFiles:[file]}=await build({...opts,write:false});
 // The bundled GLSL retains trailing tabs in a few preprocessor branches.
 const source=name==='pavilion'?file.text.replace(/[ \t]+$/gm,''):file.text;
 writeFileSync(opts.outfile,source);
 console.log('Built '+name);
}
for(const [pkg,filename] of [['three','three'],['pdfjs-dist','pdfjs']]){
 copyFileSync('node_modules/'+pkg+'/LICENSE',dist+filename+'-LICENSE.txt');
}

// Six web-safe byte copies keep a file:// visit independent of the browser's file-origin policy.
// Preserve the photographs, including their attribution in the photography gallery.
if(process.argv.length===2||process.argv.includes('plates')){
 const {photos}=Function(readFileSync('../../exhibit/catalogue.js','utf8')+';return catalogue;')();
 const paths=[...[0,8,3,2].map(i=>photos[i].image),'exhibit/objects/reply.png','exhibit/objects/name.png'];
 const values=paths.map(f=>[f,'data:image/'+f.split('.').at(-1)+';base64,'+readFileSync('../../'+f).toString('base64')]);
 writeFileSync(dist+'plates.js','// Local 3D only. Original sources and terms in gallery.html and documents.html.\nwindow.museumPlates='+JSON.stringify(Object.fromEntries(values))+';\n');
 console.log('Packed six offline textures');
}
