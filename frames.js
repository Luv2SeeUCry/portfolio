'use strict';

// Video data stays local to the tab and is released on removal or close.
function frameDemo(){
  const node=createNode;
  const icon=path=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',path);svg.append(p);return svg;
  };
  const btn=(text,cls,click,label)=>{
    const b=node('button',text,cls);b.type='button';b.addEventListener('click',click);
    if(label)b.setAttribute('aria-label',label);return b;
  };
  const time=sec=>[Math.floor(sec/3600)||null,Math.floor(sec/60)%60,Math.floor(sec)%60]
    .filter(i=>i!==null).map(i=>String(i).padStart(2,'0')).join(':');
  const bytes=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
  const shell=node('div','','ss-demo');
  const head=node('div','','ss-source');
  const logo=node('span','','ss-mark');
  logo.append(icon('M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4M7 12h10'));
  const fileName=node('strong'),summary=node('span'),info=node('div','','ss-file');
  info.append(fileName,summary);
  const file=node('input');Object.assign(file,{type:'file',accept:'video/*,.mkv,.webm,.mov,.m4v',hidden:true});
  let pendingAction;
  function pick(action){
    pendingAction=action;
    file.click();
  }
  const change=btn('Change video','ss-choose',()=>pick());
  const remove=btn('','ss-reset',()=>{empty();picker.focus()},'Remove video');remove.title='Remove video';
  remove.append(icon('M6 6l12 12M18 6 6 18'));
  head.append(logo,info,change,remove);
  const picker=btn('','ss-picker',()=>pick(),'Choose a video');
  const film=icon('M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4M10 12h4m-2-2v4');
  picker.append(film,node('span','Choose a video','ss-pick-action'),node('span','or drop a file here','ss-hint'));
  const stage=node('div','','ss-stage');
  const strip=node('div','','ss-strip');
  strip.setAttribute('role','group');strip.setAttribute('aria-label','Extracted frames');
  const label=node('div','','ss-label');
  const caption=node('span');
  label.append(node('strong','Screenshots'),caption);
  const counts=node('div','','ss-counts');
  counts.setAttribute('role','group');counts.setAttribute('aria-label','Number of screenshots');
  for(const value of [2,4,6,8,10,12]){
    const b=btn(String(value),'',()=>{
      if(video)extract(value);
      else{count=value;setMode('empty')}
    },value+' screenshots');
    b.dataset.count=value;counts.append(b);
  }
  const tools=node('div','','ss-tools');
  const clip=btn('30s random sample','',()=>video?sample():pick(sample));
  clip.prepend(icon('M3 6h18v13H3zM3 10h18M7 6l3 4M14 6l3 4m-7 2v5l4-2.5z'));
  const meta=btn('File metadata','',()=>video?metadata():pick(metadata));
  meta.prepend(icon('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.3'));
  tools.append(clip,meta);
  const footer=node('div','','ss-foot');
  const status=node('p','','ss-message');status.setAttribute('role','status');
  const privacy=node('p','Videos stay in this browser.','ss-private');
  privacy.prepend(icon('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2'));
  footer.append(status,privacy);
  shell.append(file,head,picker,stage,strip,label,counts,tools,footer);demo.append(shell);

  let video,source,src,readTimer,raf,controller,mode,count=6,disposed=false,previousStart=-1;
  const toggle=on=>{for(const b of [...counts.children,clip,meta])b.disabled=!on};
  function stop(){
    cancelAnimationFrame(raf);clearTimeout(readTimer);
    if(!video)return;
    video.onseeked=video.onended=video.ontimeupdate=video.onpause=video.onplay=null;
    video.pause();
  }
  function clear(){
    stop();controller?.abort();
    if(video){
      video.onloadedmetadata=video.onerror=null;
      video.removeAttribute('src');video.load();video=null;
    }
    if(src)URL.revokeObjectURL(src);
    src='';source=null;file.value='';previousStart=-1;
    strip.replaceChildren();stage.replaceChildren();
  }
  function setMode(next){
    stop();mode=next;shell.dataset.mode=next;
    const waiting=next==='empty';
    projectViews.trace(({clip:1,metadata:2})[next]??0,waiting?0:next==='loading'?1:2);
    head.hidden=stage.hidden=waiting;
    picker.hidden=!waiting;
    clip.setAttribute('aria-pressed',String(next==='clip'));
    meta.setAttribute('aria-pressed',String(next==='metadata'));
    for(const b of counts.children)b.setAttribute('aria-pressed',String((waiting||next==='frames')&&+b.dataset.count===count));
    strip.hidden=next!=='frames';strip.replaceChildren();stage.replaceChildren();
    caption.textContent='';status.textContent='';
  }
  function empty(message=''){
    clear();toggle(true);setMode('empty');
    fileName.textContent=fileName.title=summary.textContent='';
    status.textContent=message;
  }
  function unavailable(){
    if(!disposed)empty('This browser couldn’t read the video. Try an MP4 or WebM file.');
  }
  async function load(blob,action){
    clear();toggle(false);setMode('loading');
    fileName.textContent=blob.name;fileName.title=blob.name;
    summary.textContent='Local video';
    stage.append(node('span','Reading video…','ss-wait'));
    const request=controller=new AbortController();
    try{
      let type=blob.type;
      if(!type||type==='application/octet-stream'){
        const header=new TextDecoder('latin1').decode(await blob.slice(0,128).arrayBuffer());
        if(disposed||request.signal.aborted)return;
        if(header.includes('webm'))type='video/webm';
        else if(header.includes('matroska'))type='video/x-matroska';
        else if(header.startsWith('ftyp',4))type=header.startsWith('qt  ',8)?'video/quicktime':'video/mp4';
        else type='';
      }
      source={name:blob.name,size:blob.size,type};
      src=URL.createObjectURL(blob);
      const v=video=node('video');
      Object.assign(v,{preload:'auto',playsInline:true,muted:true});
      v.setAttribute('aria-label','Sample from '+source.name);
      v.onerror=()=>{if(video===v)unavailable()};
      v.onloadedmetadata=()=>{
        if(video!==v)return;
        clearTimeout(readTimer);
        if(!Number.isFinite(v.duration)||v.duration<=0||!v.videoWidth||!v.videoHeight){unavailable();return}
        summary.textContent='Local · '+bytes(blob.size)+' · '+time(v.duration);
        toggle(true);if(action)action();else extract(count);
      };
      readTimer=setTimeout(unavailable,20000);v.src=src;
    }catch{if(!disposed&&!request.signal.aborted)unavailable()}
  }

  function extract(amount){
    count=amount;setMode('frames');
    const v=video;
    const frames=[];
    let index=0;
    function show(i){
      const {picture,at}=frames[i];
      for(const [n,button] of Array.from(strip.children).entries())button.setAttribute('aria-pressed',String(n===i));
      const display=picture.cloneNode(false);
      display.getContext('2d').drawImage(picture,0,0);
      display.setAttribute('aria-label','Frame at '+at);display.setAttribute('role','img');
      const save=btn('','ss-save',()=>{
        picture.toBlob(blob=>{
          if(!blob)return;
          const link=node('a');link.download='frame-'+at.replaceAll(':','-')+'.png';
          link.href=URL.createObjectURL(blob);document.body.append(link);link.click();link.remove();
          setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        },'image/png');
      },'Save selected screenshot');
      save.title='Save PNG';save.append(icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'));
      const position=node('small',at,'ss-at');
      stage.replaceChildren(display,position,save);
      caption.textContent='Frame '+(i+1)+' of '+count;
    }
    strip.style.setProperty('--frames',count>6?count/2:count);
    const times=Array.from({length:count},(_,n)=>(n+1)*v.duration/(count+1));
    for(const [i,at] of times.entries()){
      const button=btn('','',()=>show(i),'Show frame '+(i+1)+' at '+time(at));
      button.disabled=true;strip.append(button);
    }
    stage.append(node('span','Extracting frames…','ss-wait'));
    const scale=Math.min(1,1280/v.videoWidth,720/v.videoHeight);
    function capture(){
      if(video!==v||mode!=='frames'||v.onseeked!==capture||v.seeking||v.readyState<2)return;
      clearTimeout(readTimer);
      const picture=node('canvas');
      picture.width=Math.max(1,Math.round(v.videoWidth*scale));
      picture.height=Math.max(1,Math.round(v.videoHeight*scale));
      picture.getContext('2d').drawImage(v,0,0,picture.width,picture.height);
      frames.push({picture,at:time(times[index])});
      const b=strip.children[index];b.append(picture);b.disabled=false;
      if(index===0)show(0);
      index++;
      if(index===count){v.onseeked=null;status.textContent='';return}
      seek();
    }
    function seek(){
      status.textContent='Extracting '+(index+1)+' of '+count+'…';
      readTimer=setTimeout(()=>{
        if(v.onseeked!==capture)return;
        stop();status.textContent='This file is slow to seek. Try fewer frames or another video.';
        if(!frames.length)stage.replaceChildren(node('span','Couldn’t read frames.','ss-wait'));
      },16000);
      v.currentTime=times[index];
    }
    v.onseeked=capture;seek();
  }

  function metadata(){
    setMode('metadata');
    const panel=node('div','','ss-data');
    panel.append(node('strong','Source file'));
    const values=[
      ['File name',source.name],
      ['File size',bytes(source.size)],
      ['File type',source.type||(source.name.includes('.')?source.name.split('.').pop().toUpperCase():'Unknown')],
      ['Duration',time(video.duration)],
      ['Resolution',video.videoWidth+' × '+video.videoHeight]
    ];
    const dl=node('dl');
    for(const [name,value] of values)dl.append(node('dt',name),node('dd',value));
    panel.append(dl);stage.append(panel);
    status.textContent='Metadata comes from the original video.';
  }

  // Play a bounded portion of the source directly. No new container or rewritten metadata.
  function sample(){
    setMode('clip');
    const v=video;
    const length=Math.min(30,v.duration),range=v.duration-length;
    let start=Math.floor(Math.random()*(Math.floor(range)+1));
    if(start===previousStart&&range>=1)start=(start+Math.ceil(range/2))%(Math.floor(range)+1);
    previousStart=start;
    const end=start+length;
    let done=false;
    const controls=node('div','','ss-playbar');
    const play=btn('','ss-play',()=>{if(v.paused)run();else v.pause()});
    const seek=node('input');Object.assign(seek,{type:'range',min:0,max:length,step:.01,value:0});
    seek.setAttribute('aria-label','Sample position');
    const clock=node('span');
    const sound=btn('','ss-sound',()=>{v.muted=!v.muted;soundIcon()});
    function soundIcon(){
      sound.setAttribute('aria-label',v.muted?'Unmute sample':'Mute sample');
      sound.replaceChildren(icon(v.muted?'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6':'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14'));
    }
    soundIcon();controls.append(play,seek,clock,sound);
    const badge=node('small',time(start)+' – '+time(end),'ss-at');
    stage.append(v,badge,controls);
    const draw=()=>{
      const elapsed=done?length:Math.min(length,Math.max(0,v.currentTime-start));
      seek.value=elapsed;clock.textContent=time(elapsed)+' / '+time(length);
      seek.setAttribute('aria-valuetext',time(elapsed));
    };
    function iconState(){
      play.setAttribute('aria-label',done?'Replay sample':v.paused?'Play sample':'Pause sample');
      play.replaceChildren(icon(done?'M4 4v6h6M4 10a8.5 8.5 0 1 1 1.4 8':v.paused?'M6 4l13 8-13 8z':'M8 5v14m8-14v14'));
    }
    function finish(){
      done=true;v.pause();cancelAnimationFrame(raf);draw();iconState();
    }
    function progress(){
      if(v.currentTime>=end-.005)finish();else draw();
    }
    function tick(){
      if(v!==video||mode!=='clip'||v.onplay!==startLoop)return;
      progress();if(!v.paused&&!done)raf=requestAnimationFrame(tick);
    }
    function startLoop(){cancelAnimationFrame(raf);iconState();tick()}
    function run(){
      if(done||v.currentTime<start||v.currentTime>=end){done=false;v.currentTime=start}
      v.play().catch(()=>{if(v.onplay===startLoop)iconState()});
    }
    seek.oninput=()=>{
      done=false;v.currentTime=start+Number(seek.value);progress();iconState();
    };
    v.onplay=startLoop;v.ontimeupdate=progress;v.onended=finish;
    v.onpause=()=>{cancelAnimationFrame(raf);iconState();draw()};
    v.currentTime=start;draw();iconState();
    status.textContent=length<30?'Under 30 seconds. Playing the whole video.':range<1?'Playing the full 30 seconds.':'Select random sample again for a different start.';
    run();
  }

  file.onchange=()=>{
    const f=file.files[0];
    if(f)load(f,pendingAction);
    pendingAction=null;
  };
  picker.ondragover=e=>{
    e.preventDefault();e.dataTransfer.dropEffect='copy';
    picker.classList.add('dragging');
  };
  picker.ondragleave=()=>picker.classList.remove('dragging');
  picker.ondrop=e=>{
    e.preventDefault();picker.classList.remove('dragging');
    const f=e.dataTransfer.files[0];if(f)load(f);
  };
  releaseExample=()=>{disposed=true;clear()};
  empty();
}
