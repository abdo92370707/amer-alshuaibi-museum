// Cache the view modules in two requests. A clean checkout verifies and serves the
// included build without installing dependencies. Only editing the inputs requires npm ci.
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync} from 'node:fs';

const require=createRequire(import.meta.url);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=path=>readFileSync(path,'utf8').replaceAll('\r\n','\n');
const compiler='0.25.11';

export function pack(type,inputs,save,check){
 const name='exhibit/visitor.'+type;
 const source=inputs.map(read).join(type==='js'?'\n;\n':'\n');
 const opts={loader:type,minify:true,charset:'utf8',target:'es2022',legalComments:'none'};
 const prefix='/* Two Shores · esbuild '+compiler+' · '+hash(JSON.stringify(opts)+'\n'+source)+' · ';
 if(existsSync(name)){
  const file=read(name),nl=file.indexOf('\n');
  if(file.slice(0,nl)===prefix+hash(file.slice(nl+1))+' */')return;
 }
 if(check)throw Error(name+' is out of date. Run node tools/build.mjs.');
 let build;
 try{build=require('esbuild')}
 catch{throw Error('The exhibition sources changed. Run npm ci --ignore-scripts --prefix tools/exhibit before building.')}
 if(build.version!==compiler)throw Error('Use the esbuild version locked in tools/exhibit.');
 const {code,warnings}=build.transformSync(source,opts);
 for(const warn of warnings)console.warn(name,warn.location?.line,warn.text);
 save(name,prefix+hash(code)+' */\n'+code);
}


// The already-rendered entrance can paint without waiting for gallery, map and reader CSS.
// Keep the original cascade and rules intact. Only select from our own flat, minified CSS.
export function entranceStyles(markup){
 const css=read('exhibit/visitor.css').split('\n').slice(1).join('\n').trim();
 const classes=new Set(['entrance','fallback','playing','current','moving','here','glint','quiet','still','active']);
 for(const match of markup.matchAll(/\bclass="([^"]+)"/g)){
   for(const c of match[1].split(/\s+/))classes.add(c);
 }
 // Preserve selector groups and conditional at-rules. Ignore braces in quoted CSS strings.
 const tokens=css.matchAll(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[{}]/g);
 let at=0;
 function select(all=false){
   let out='';
   while(true){
     const token=tokens.next();
     if(token.done)break;
     const {index,0:mark}=token.value;
     if(mark!=='{'&&mark!=='}')continue;
     const part=css.slice(at,index);at=index+1;
     if(mark==='}')return out+part;
     const block=/^@(media|supports|container|layer|document)\b/.test(part);
     const body=select(!block);
     const relevant=part.split(',').some(group=>{
       const names=Array.from(group.matchAll(/\.([a-zA-Z_][\w-]*)/g),m=>m[1]);
       return names.every(c=>classes.has(c));
     });
     if(body&&(all||block||part.startsWith('@')||relevant))out+=part+'{'+body+'}';
   }
   return out;
 }
 const early=select();
 if(at!==css.length||!early.includes('.landing')||!early.includes('.thresholdHall'))throw Error('Check entrance style selection');
 return early+'\n';
}
