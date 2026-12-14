'use strict';
window.MuseumPages.register('assets/foyer.js',page=>{
  const hero=document.querySelector('.portico');
  if(!hero)return;
  const story=document.getElementById('passage');
  const visual=story.querySelector('.folio-visual');
  const chapters=[...story.querySelectorAll('.chapters article')];
  const jumps=[...story.querySelectorAll('.chapter-jump a')];
  const slides=[...visual.children];
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const short=matchMedia('(max-height:500px)');
  const manual=hero.querySelector('.motion-switch');
  const onScreen='IntersectionObserver' in window;
  let chapter=-1, frame=0, inHero=!onScreen, inStory=!onScreen, gentle=false;
  const photosOnDemand=document.querySelectorAll('img[data-pending]');
  function reveal(img){
    if(!img?.dataset.pending)return;
    if(img.dataset.pendingSet)img.srcset=img.dataset.pendingSet;
    img.src=img.dataset.pending;
    delete img.dataset.pending;
    delete img.dataset.pendingSet;
  }
  if(onScreen){
    const media=new IntersectionObserver(items=>{
      for(const item of items)if(item.isIntersecting){
        const scene=item.target.closest('[data-scene]');
        if(!scene || scene.classList.contains('active'))reveal(item.target);
        media.unobserve(item.target);
      }
    },{rootMargin:'0px'});
    photosOnDemand.forEach(img=>media.observe(img));
    page.cleanup(()=>media.disconnect());
  }else photosOnDemand.forEach(reveal);
  const setChapter=i=>{
    if(i===chapter)return;
    chapter=i;
    slides.forEach((slide,k)=>{
      slide.classList.toggle('active',i===k);
      slide.inert=i!==k;
      chapters[k].classList.toggle('is-reading',i===k);
      if(i===k)jumps[k].setAttribute('aria-current','step');
      else jumps[k].removeAttribute('aria-current');
    });
    story.dataset.page=i;
    reveal(slides[i].querySelector('img'));
    if(i===2&&!navigator.connection?.saveData&&!visual.dataset.loaded){
      visual.dataset.loaded='1';
      const hi=new Image();
      hi.src='assets/maps/pemba.webp';
      hi.decode().then(()=>{
        if(!page.signal.aborted)slides[2].querySelector('img').src=hi.src;
      }).catch(()=>{delete visual.dataset.loaded});
    }
    if(i===1)story.dispatchEvent(new CustomEvent('heritage:sea',{bubbles:true}));
  };
  const cap=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
  function draw(){
    frame=0;
    if(document.hidden)return;
    const pos=inStory?chapters.map(c=>c.getBoundingClientRect()):null;
    if(inHero && !gentle && scrollY>0){
      const t=cap(-hero.getBoundingClientRect().top/hero.offsetHeight,0,1);
      hero.style.setProperty('--depth',(t*10).toFixed(2)+'%');
      hero.style.setProperty('--float',(t*36).toFixed(2)+'px');
    }
    if(inHero && !scrollY && hero.style.getPropertyValue('--depth')){hero.style.removeProperty('--depth');hero.style.removeProperty('--float')}
    if(!inStory)return;
    const mobile=innerWidth<=840;
    const line=innerHeight*(mobile&&!short.matches ? .74:.56);

    let near=0;
    const dist=r=>Math.abs(r.top+r.height/2-line);
    for(let i=1;i<pos.length;i++)if(dist(pos[i])<dist(pos[near]))near=i;
    setChapter(near);
    if(!gentle){
      const p=(line-pos[near].top)/pos[near].height;
      visual.style.setProperty('--drift',cap((p-.5)*9,-5,5).toFixed(2)+'%');
    }
  }
  function request(){if(!frame&&!document.hidden&&(inStory||inHero))frame=page.frame(draw)}
  function motion(){
    gentle=reduce.matches||document.documentElement.classList.contains('motion-low');
    manual.hidden=reduce.matches;
    manual.setAttribute('aria-pressed',String(gentle));
    manual.querySelector('span').textContent=gentle?'استعادة الحركة':'تخفيف الحركة';
    if(gentle){hero.style.removeProperty('--depth');hero.style.removeProperty('--float');visual.style.removeProperty('--drift')}
    request();
  }
  page.listen(manual,'click',()=>{
    const v=document.documentElement.classList.toggle('motion-low');
    try{localStorage.setItem('museum.calm',v?'1':'0')}catch{}
    motion();
  });
  page.listen(reduce,'change',motion);
  if('IntersectionObserver' in window){
    const watch=new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.target===hero){inHero=e.isIntersecting; hero.classList.toggle('away',!inHero)}
        else inStory=e.isIntersecting;
      });
      request();
    });
    page.observe(watch,hero);
    watch.observe(story);
  }
  page.listen(window,'scroll',request,{passive:true});
  page.listen(window,'resize',request,{passive:true});
  page.listen(document,'visibilitychange',request);
  page.listen(story,'focusin',e=>{
    const k=chapters.findIndex(c=>c.contains(e.target));
    if(k>=0)setChapter(k);
  });
  story.classList.add('reading');
  motion();
  const buttons=hero.querySelector('.scene-buttons');
  buttons.hidden=false;
  const photos=[['settlement','بيوت عند سفح الجبل',1280],['falaj','الفلج بين النخيل',1280],['canyon','الممرّ المائي',1024]];
  const credit=hero.querySelector('#scene-source');
  const scene=hero.querySelector('.vista-scene');
  let index=0, version=0;
  page.listen(buttons,'click',async e=>{
    const b=e.target.closest('[data-go]');
    if(!b)return;
    index=(index+Number(b.dataset.go)+3)%3;
    const id=++version;
    const [file,title,width]=photos[index];
    const path='assets/images/'+file+'-wadi-khalid';
    const picture=document.createElement('picture');
    const image=new Image();
    image.alt='';
    image.sizes='(max-width:720px) 100vw, 78vw';
    image.srcset=path+'-mobile.webp 480w, '+path+'-sm.webp 720w, '+path+'.webp '+width+'w';
    image.src=path+'.webp';
    try{await image.decode()}catch{if(!image.naturalWidth)return}
    if(page.signal.aborted||id!==version)return;
    const previous=scene.querySelector('picture:last-of-type');
    picture.append(image); previous.after(picture);
    if(gentle)previous.remove();
    else {
      const fade=picture.animate([{opacity:0},{opacity:1}],{duration:680,easing:'ease-in-out'});
      fade.onfinish=()=>previous.remove();
    }
    credit.href='credits.html#credit-'+file;
    credit.textContent=title+' · صورة معاصرة';
    buttons.querySelector('#scene-number').textContent=(1+index).toLocaleString('ar-EG')+' / ٣';
  });
});
