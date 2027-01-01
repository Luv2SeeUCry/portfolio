'use strict';
// Discoveries survive resetting the appearance controls. Keep them local to this browser.
const discoveries=(()=>{
  const key='luv2seeucry.preferences.v1';
  const prefix='luv2seeucry.discovery.';
  const found=new Set();
  function has(id){
    try{if(localStorage.getItem(prefix+id)==='1')found.add(id)}catch{}
    return found.has(id);
  }
  function unlock(id){
    found.add(id);
    try{localStorage.setItem(prefix+id,'1');return true}catch{return false}
  }
  function read(){
    try{
      const prefs=JSON.parse(localStorage.getItem(key));
      if(prefs&&typeof prefs==='object'&&!Array.isArray(prefs))return prefs;
    }catch{}
    return {};
  }

  const signal=document.getElementById('signal');
  if(signal){
    if(read().reduced===true)document.documentElement.classList.add('still');
    signal.hidden=false;
    signal.addEventListener('click',()=>{
      if(signal.hasAttribute('aria-disabled'))return;
      const known=has('ghost');
      let saved=unlock('ghost');
      try{localStorage.setItem(key,JSON.stringify({...read(),theme:'ghost'}))}catch{saved=false}
      // Storage may be blocked. Pass the discovery to the next page in that case.
      if(!saved){
        for(const a of document.querySelectorAll('a')){
          const url=new URL(a.href);
          url.searchParams.set('signal','ghost');
          a.href=url.href;
        }
      }
      document.body.classList.add('connected');
      signal.setAttribute('aria-disabled','true');
      signal.querySelector('span').textContent='Signal restored';
      signal.removeAttribute('title');
      document.getElementById('discovery').textContent=known?'Ghost Signal selected':'Ghost Signal unlocked';
    });
  }
  return {key,read,has,unlock};
})();
