'use strict';
(()=>{
  const panel=$('#settings'),trigger=$('#customize'),sound=$('#ambient'),cursor=$('#pointer'),reduce=$('#reduce');
  const player=$('#ambience'),notice=$('#pref-message'),options=$$('input[name="color-theme"]',panel);
  const levelRow=$('#level-row'),level=$('#level'),readout=$('output',levelRow);
  const defaults=()=>({theme:'purple',sound:false,volume:38,cursor:true,reduced:null});
  const prefs=defaults();
  function restoreTheme(saved){
    for(const option of options){
      if(option.disabled&&discoveries.has(option.value)){
        option.disabled=false;
        option.parentElement.hidden=false;
      }
      if(!option.disabled&&option.value===saved.theme)prefs.theme=saved.theme;
    }
  }
  const saved=discoveries.read(),arrival=new URL(location.href);
  if(arrival.searchParams.get('signal')==='ghost'){
    discoveries.unlock('ghost');
    saved.theme='ghost';
    arrival.searchParams.delete('signal');
    try{history.replaceState(history.state,'',arrival)}catch{}
  }
  restoreTheme(saved);
  for(const setting of ['cursor','reduced'])if(typeof saved[setting]==='boolean')prefs[setting]=saved[setting];
  // An earlier choice to hear rain doesn't opt a visitor into music.
  if(Number.isInteger(saved.volume)&&saved.volume>=1&&saved.volume<=100){
    prefs.volume=saved.volume;
    prefs.sound=saved.sound===true;
  }
  // Returning from the 404 page via Back can restore a cached copy of this page.
  addEventListener('pageshow',event=>{
    if(event.persisted){restoreTheme(discoveries.read());render()}
  });
  function save(){
    try{localStorage.setItem(discoveries.key,JSON.stringify(prefs))}
    catch{notice.textContent='Settings apply to this visit only.'}
  }
  function render(){
    root.dataset.theme=prefs.theme;
    options.forEach(o=>o.checked=o.value===prefs.theme);
    const halt=prefs.reduced??reduced.matches;
    if(paused!==halt)setMotion(halt);
    reduce.checked=halt;cursor.checked=prefs.cursor;
    cursor.disabled=halt;
    $('#cursor-label').hidden=!halt;
    root.dataset.cursor=prefs.cursor&&!halt?'on':'off';
    if(!prefs.cursor||halt){
      $$('.project .cover').forEach(cover=>cover.style.transform='');
      $$('.magnet').forEach(resetMagnet);
    }
    sound.checked=prefs.sound;
    levelRow.hidden=!prefs.sound;
    applyVolume();
  }
  function show(){
    showMenu(false);
    if(!panel.open)panel.showModal();
  }
  trigger.addEventListener('click',show);
  $('#settings-close').addEventListener('click',()=>panel.close());
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const b=panel.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close();
  });
  panel.addEventListener('close',()=>trigger.focus({preventScroll:true}));
  options.forEach(o=>o.onchange=()=>{prefs.theme=o.value;render();save()});
  let taps=0,started=0;
  $('header .brand').addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||discoveries.has('solar'))return;
    const now=performance.now();
    if(!taps||now-started>4000){taps=0;started=now}
    taps++;
    if(taps===3)showToast('Two more taps on the eye…');
    if(taps===5){
      discoveries.unlock('solar');
      restoreTheme({theme:'solar'});
      render();save();
      showToast('Solar Flare unlocked');
    }
  });
  function adjustMotion(value){prefs.reduced=value;render();save()}
  reduce.onchange=()=>adjustMotion(reduce.checked);
  motion.addEventListener('click',()=>adjustMotion(!paused));
  reduced.addEventListener('change',()=>{if(prefs.reduced===null)render()});
  cursor.onchange=()=>{prefs.cursor=cursor.checked;render();save()};
  // One audio element and one preference for Settings, the player and the palette.
  const deck=$('#deck'),panelMix=$('#deck-panel'),expand=$('#expand-player');
  const gain=$('#gain'),seek=$('#seek'),transport=$('#transport');
  const peaks=$('.peaks');
  // Relative levels measured from the 62-second master, one value per bar.
  for(const height of [38,28,27,41,46,51,57,50,34,23,48,46,42,36,35,33,18,50,47,52,43,46,23,27,83,87,100,78,61,56,49,50,27,53,48,64,61,46,53,27,45,51,68,53,42,49,37,49,50,62,58,48,48,32,31,43,55,51,46,41,24,33,68,52,50,43]){
    const bar=createNode('i');
    bar.style.height=height+'%';peaks.append(bar);
  }
  function setDeck(open){
    panelMix.hidden=!open;
    expand.setAttribute('aria-expanded',String(open));
    expand.setAttribute('aria-label',open?'Minimize music player':'Expand music player');
  }
  expand.onclick=()=>setDeck(panelMix.hidden);
  $('#deck-close').onclick=()=>{setDeck(false);expand.focus({preventScroll:true})};
  document.addEventListener('pointerdown',event=>{if(!deck.contains(event.target))setDeck(false)});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panelMix.hidden&&!document.querySelector('dialog[open]')){
      setDeck(false);expand.focus({preventScroll:true});
    }
  });
  function applyVolume(){
    level.value=gain.value=prefs.volume;
    readout.value=$('.mix output').value=prefs.volume+'%';
    player.volume=prefs.volume/100;
  }
  level.oninput=gain.oninput=event=>{prefs.volume=Number(event.target.value);applyVolume();save()};
  function showTime(){
    const t=player.currentTime||0;
    const time=Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
    $('#elapsed').textContent=time;
    seek.value=t;seek.setAttribute('aria-valuetext',time);
    const progress=t/Number(seek.max);
    Array.from(peaks.children).forEach((bar,i)=>bar.classList.toggle("past",i<progress*peaks.childElementCount));
  }
  player.addEventListener('loadedmetadata',()=>{
    if(!Number.isFinite(player.duration))return;
    seek.max=player.duration;seek.disabled=false;showTime();
  });
  player.addEventListener('timeupdate',showTime);
  seek.oninput=()=>{player.currentTime=Number(seek.value);showTime()};
  function syncDeck(){
    const active=!player.paused;
    deck.classList.toggle('playing',active);
    trigger.classList.toggle('audible',active);
    const label=(active?'Pause':'Play')+' Orbit After Dark';
    transport.title=label;transport.setAttribute('aria-label',label);
  }
  for(const name of ['playing','pause','ended'])player.addEventListener(name,syncDeck);
  let restoring=false;
  function disarm(){
    document.removeEventListener('pointerdown',resume,true);
    document.removeEventListener('keydown',resume,true);
  }
  function stopSound(){
    disarm();restoring=false;player.pause();syncDeck();
  }
  function play(){
    if(!prefs.sound||document.hidden)return;
    player.play().then(()=>{
      if(!prefs.sound||document.hidden){stopSound();return}
      disarm();restoring=false;syncDeck();
    }).catch(error=>{
      if(!prefs.sound||document.hidden||error.name==='AbortError')return;
      if(error.name==='NotAllowedError'&&!restoring){
        restoring=true;
        document.addEventListener('pointerdown',resume,true);
        document.addEventListener('keydown',resume,true);
      }else{
        prefs.sound=false;stopSound();render();save();
        notice.textContent='Music couldn’t play. Try enabling it again.';
        if(!panel.open)showToast(notice.textContent);
      }
    });
  }
  function resume(event){
    if(event.target.closest('#transport, #ambient, label[for=ambient]'))return;
    disarm();play();
  }
  sound.onchange=()=>{
    prefs.sound=sound.checked;levelRow.hidden=!prefs.sound;notice.textContent='';save();
    if(prefs.sound)play();else stopSound();
  };
  transport.onclick=()=>{
    sound.checked=player.paused;sound.onchange();
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopSound();else play();
  });
  $('#prefs-reset').onclick=()=>{
    Object.assign(prefs,defaults());notice.textContent='';
    stopSound();player.currentTime=0;render();save();
  };
  // Shift only the visual centre. A small limit keeps pointer targets easy to click.
  function resetMagnet(el){el.style.translate=''}
  for(const el of $$('.actions .pill, .right .pill, #motion, .socials a, .career .resume-link, #customize')){
    el.classList.add('magnet');
    el.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||paused||root.dataset.cursor==='off')return;
      const b=el.getBoundingClientRect();
      el.style.translate=clamp((e.clientX-b.left-b.width/2)*.14,-6,6)+'px '+clamp((e.clientY-b.top-b.height/2)*.2,-4,4)+'px';
    });
    for(const event of ['pointerleave','pointercancel','blur','click'])el.addEventListener(event,()=>resetMagnet(el));
  }
  render();if(prefs.sound)play();
})();

(()=>{
  const area=$('.network');
  const nodes=[
    ['Python',50,48,0,'<path d="M12 10H5q-3 0-3 5v3q0 4 5 4h1v-4q0-4 4-4h7q3 0 3-3V5q0-3-7-3T8 5v3h6"/><path d="M18 20h7q3 0 3-5v-3q0-4-5-4h-1m0 8v9q0 3-7 3t-7-3v-3h6"/><circle cx="12" cy="6" r=".8"/><circle cx="18" cy="24" r=".8"/>'],
    ['Telegram',17,26,0,'<path fill="currentColor" stroke="none" d="M3 13 26 4q2-.7 1.6 1.6l-4 20q-.3 2-2.4.9l-8.4-6.4 10-10q.6-1-.5-.5L10.6 17l-7.8-2.3Q1 14 3 13Z"/>'],
    ['Django',50,12,1,'<text x="15" y="22" text-anchor="middle">dj</text>'],
    ['React',83,29,1,'<circle cx="15" cy="15" r="2.2" fill="currentColor"/><ellipse cx="15" cy="15" rx="14" ry="5"/><ellipse cx="15" cy="15" rx="14" ry="5" transform="rotate(60 15 15)"/><ellipse cx="15" cy="15" rx="14" ry="5" transform="rotate(120 15 15)"/>'],
    ['JavaScript',86,71,1,'<text x="15" y="22" text-anchor="middle">JS</text>'],
    ['SQL',54,84,2,'<ellipse cx="15" cy="6" rx="10" ry="4"/><path d="M5 6v18a10 4 0 0 0 20 0V6M5 15a10 4 0 0 0 20 0"/>'],
    ['Git',18,69,2,'<rect x="5" y="5" width="20" height="20" rx="2" transform="rotate(45 15 15)"/><path d="m10 6 10 10m-5-5v10"/><circle cx="15" cy="11" r="1.8"/><circle cx="21" cy="17" r="1.8"/><circle cx="15" cy="21" r="1.8"/>']
  ];
  const list=$$('.toolkit article');
  const mesh=document.createElementNS('http://www.w3.org/2000/svg','svg');
  mesh.setAttribute('viewBox','0 0 400 260');mesh.setAttribute('aria-hidden','true');
  const edges=[[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[1,0],[2,0],[3,0],[4,0],[0,5],[0,6]];
  for(const [a,b] of edges){
    const line=document.createElementNS(mesh.namespaceURI,'path');
    const pos=i=>nodes[i][1]*4+' '+nodes[i][2]*2.6;
    line.setAttribute('d','M'+pos(a)+' L'+pos(b));line.setAttribute('pathLength','1');
    line.dataset.edge=a+' '+b;mesh.append(line);
  }
  area.append(mesh);
  const group=$$('.toolkit h3');
  let pinned=null;
  function highlight(i){
    const active=i!==null;
    buttons.forEach((b,n)=>{
      b.classList.toggle('lit',n===i);
      b.setAttribute('aria-pressed',String(pinned===n));
    });
    list.forEach((row,k)=>row.classList.toggle('selected-skill',active&&nodes[i][3]===k));
    for(const edge of mesh.children)edge.classList.toggle('lit',active&&edge.dataset.edge.split(' ').includes(String(i)));
  }
  const buttons=nodes.map(([name,x,y,k,shape],i)=>{
    const button=createNode('button','','skill-star');
    button.type='button';button.setAttribute('aria-label',name+', '+group[k].textContent);
    button.setAttribute('aria-pressed','false');
    button.style.left=x+'%';button.style.top=y+'%';button.style.setProperty('--lag',(-i*1.39)+'s');
    button.innerHTML='<svg viewBox="0 0 30 30" aria-hidden="true">'+shape+'</svg><span>'+name+'</span>';
    button.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(i)};
    button.onfocus=()=>highlight(i);
    button.onpointerleave=button.onblur=()=>highlight(pinned);
    button.onclick=()=>{pinned=pinned===i?null:i;highlight(pinned)};
    area.append(button);return button;
  });
})();
