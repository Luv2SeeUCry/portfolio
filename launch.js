'use strict';
(()=>{
  const film=document.getElementById('intro-film'), root=document.documentElement;
  const counter=film.querySelector('output'),skip=document.getElementById('intro-skip');
  const sparks=film.querySelector('.sparklines');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let initial={};
  try{initial=JSON.parse(localStorage.getItem('luv2seeucry.preferences.v1'))||{}}catch{}
  if(['purple','blue','red','mono'].includes(initial.theme))root.dataset.theme=initial.theme;
  let timer,frame,generation=0;
  for(let n=0;n<45;n++){
    const star=document.createElement('i');
    star.style.cssText='left:'+(Math.random()*100)+'%;top:'+(Math.random()*100)+'%;animation-delay:-'+(Math.random()*4)+'s';
    sparks.append(star);
  }
  function clear(){
    clearTimeout(timer);cancelAnimationFrame(frame);generation++;
    root.removeAttribute('data-intro');
  }
  function close(){
    clear();
    if(film.open){
      film.close();
      document.querySelector('header .brand')?.focus({preventScroll:true});
    }
  }
  film.addEventListener('cancel',event=>{event.preventDefault();close()});
  film.addEventListener('close',()=>{if(!film.open)clear()});
  skip.onclick=close;
  addEventListener('pagehide',close);
  addEventListener('hashchange',()=>{if(film.open)close()});
  reduce.addEventListener('change',()=>{if(reduce.matches)close()});
  function run(){
    if(!film.showModal||film.open||root.classList.contains('still'))return;
    const id=++generation;
    let ready=false,started=performance.now();
    root.dataset.intro='loading';
    film.style.setProperty('--pct',0);counter.value='0%';
    film.showModal();
    // Never block navigation on a slow image or font.
    timer=setTimeout(close,4400);
    function loaded(){
      const city=document.querySelector('.city');
      Promise.allSettled([city?.decode?.(),document.fonts?.ready]).then(()=>{if(generation===id)ready=true});
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loaded,{once:true});
    else loaded();
    function animate(now){
      if(id!==generation||!film.open)return;
      const ms=Math.max(0,now-started);
      const progress=Math.min(1,ms/2360);
      const p=Math.min(ready||ms>3250?100:94,Math.floor(100*(1-Math.pow(1-progress,1.3))));
      counter.value=p+'%';
      film.style.setProperty('--pct',p/100);
      if(p<100){frame=requestAnimationFrame(animate);return}
      clearTimeout(timer);
      timer=setTimeout(()=>{
        root.dataset.intro='reveal';
        timer=setTimeout(close,690);
      },150);
    }
    frame=requestAnimationFrame(animate);
  }
  window.replayIntro=()=>{
    if(film.open)return;
    history.replaceState(null,'','#home');
    window.scrollTo({top:0,behavior:'instant'});
    run();
  };
  document.addEventListener('DOMContentLoaded',()=>{document.getElementById('replay').onclick=window.replayIntro});
  // The intro stays opt-in until the cover is supplied.
  if(film.querySelector('.launch-art img')&&!location.hash&&!(initial.reduced??reduce.matches)&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')run();
})();
