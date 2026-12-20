// The entrance works while the rest of the museum downloads. All routes are
// ordinary links. Keep the menu, artwork credit and reading controls usable too.
(()=>{
 'use strict';
 const tag=document.getElementById('welcome'),root=document.documentElement;
 const panels=JSON.parse(document.getElementById('firstPanels').textContent);
 const dialog=document.querySelector('dialog'),before=new AbortController();
 const picture=document.querySelector('.painting img');
 const styles=document.getElementById('otherRooms');
 const preferences={contrast:'contrast',large:'large',lite:'lite',motion:'quiet'};
 let started=false,opener;
 function prime(){
  if(started)return;
  started=true;
  styles.href=styles.dataset.url;
  const script=document.createElement('script');
  script.src=tag.dataset.url;
  script.onerror=()=>{
   panels.mixer=panels.failed;
   if(dialog.open&&dialog.className==='mixer')show('mixer');
  };
  document.head.append(script);
 }
 function preferencesUI(){
  dialog.querySelectorAll('button[data-do]').forEach(button=>{
   const name=preferences[button.dataset.do];if(!name)return;
   const fixed=name==='quiet'&&matchMedia('(prefers-reduced-motion: reduce)').matches||
     name==='lite'&&navigator.connection?.saveData;
   button.setAttribute('aria-pressed',String(!!fixed||root.hasAttribute('data-'+name)));
   button.disabled=!!fixed;
  });
 }
 function show(which){
  dialog.className=which;dialog.innerHTML=panels[which];
  if(!dialog.open){dialog.showModal();document.body.classList.add('locked')}
  if(which==='display')preferencesUI();
  dialog.querySelector('button')?.focus({preventScroll:true});
 }
 function close(){
  dialog.close();document.body.classList.remove('locked');opener?.focus({preventScroll:true});
 }
 for(const name of Object.values(preferences)){
  try{root.toggleAttribute('data-'+name,localStorage.getItem('shuaibi.'+name)==='yes')}catch{}
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-do]');
  if(!button)return;
  const which=button.dataset.do;
  if(which==='close'){close();return}
  if(which in preferences){
   const name=preferences[which],on=root.toggleAttribute('data-'+name);
   try{localStorage.setItem('shuaibi.'+name,on?'yes':'no')}catch{}
   preferencesUI();return;
  }
  if(Object.hasOwn(panels,which)){
   if(!dialog.open)opener=button;
   show(which);prime();
  }
 },{signal:before.signal});
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()},{signal:before.signal});
 // The runtime takes over an open panel when it arrives, preserving focus.
 tag.takeOver=()=>{
  before.abort();
  const active=dialog.open?{name:dialog.className,opener,focus:document.activeElement,scroll:dialog.scrollTop}:null;
  if(active){
   active.index=Array.from(dialog.querySelectorAll('button,a')).indexOf(active.focus);
   dialog.close();document.body.classList.remove('locked');
  }
  dialog.replaceChildren();document.getElementById('firstPanels').remove();delete tag.takeOver;
  return active;
 };
 // Never let a failed or very slow illustration block the enhanced visit.
 if(picture.complete||location.hash||location.protocol==='file:')prime();
 else{
  picture.addEventListener('load',prime,{once:true});
  picture.addEventListener('error',prime,{once:true});
  setTimeout(prime,1800);
 }
})();
