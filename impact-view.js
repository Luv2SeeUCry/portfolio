'use strict';
(()=>{
  const {ids,describe,points,fmt,date,subscribe}=portfolioImpact;
  const box=document.getElementById('impact'),q=s=>box.querySelector(s);
  const el=(tag,label='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=label;return e};
  const set=(s,text)=>{if(q(s).textContent!==text)q(s).textContent=text};
  const still=()=>document.documentElement.classList.contains('still');
  const choices=new Map(),ranges=[...box.querySelectorAll('[data-range]')];
  const symbols={
    index:'M3 4h6v6H3zM14 4h6v6h-6zM3 15h6v6H3zM14 15h6v6h-6z',
    approval:'M12 2l8 3v6c0 6-8 11-8 11S4 17 4 11V5zM8 11l3 3 5-5',
    posters:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 8h2',
    violet:'M2 4h20v5H2zM4 9v12h16V9M9 13h6'
  };
  const short={index:'Dynasty Index',approval:'Auto Approval',posters:'Digest Poster',violet:'Violet Group'};
  let selected='index',range='top',lastGraph='',deltaTimer;
  function icon(d){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);
    svg.append(path);return svg;
  }
  for(const id of ids){
    const btn=el('button'),name=el('span',short[id]),number=el('strong'),mode=el('small');
    btn.type='button';btn.append(icon(symbols[id]),name,number,mode);
    btn.addEventListener('click',()=>{
      if(selected===id)return;
      selected=id;range=id==='index'?'top':'7';set('#im-delta','');update();
    });
    choices.set(id,{btn,number,mode});q('.im-choices').append(btn);
  }
  for(const b of ranges)b.addEventListener('click',()=>{range=b.dataset.range;update()});
  function chart(row){
    const graph=q('.im-graph'),data=points(selected);
    const signature=JSON.stringify([selected,range,[...data],row.x.top,row.x.today,row.x.users,row.x.communities]);
    if(lastGraph===signature)return;
    lastGraph=signature;
    const out=q('#im-chart');out.replaceChildren();
    graph.hidden=selected==='violet';
    if(graph.hidden)return;
    for(const b of ranges){
      b.hidden=b.dataset.range==='top'&&selected!=='index';
      b.setAttribute('aria-pressed',b.dataset.range===range);
    }
    set('#im-detail','');
    if(range==='top'){
      set('#im-title','Most searched anime');
      const max=Math.max(1,...row.x.top.map(x=>x.count));
      for(const item of row.x.top){
        const line=el('div','','im-rank'),track=el('div'),bar=el('i');
        bar.style.width=(item.count/max*100)+'%';track.append(bar);
        const label=el('span',item.title);label.title=item.title;
        line.append(label,track,el('strong',fmt(item.count)));out.append(line);
      }
      if(!row.x.top.length)set('#im-detail','No searches recorded.');
      return;
    }
    const title={approval:'Approvals per day',index:'Total users',posters:'Total posters'}[selected];
    set('#im-title',title+' · IST');
    const days=Number(range),end=Date.parse(row.day+'T00:00Z');
    const dates=Array.from({length:days},(_,i)=>new Date(end-(days-i-1)*86400000).toISOString().slice(0,10));
    const totals=dates.map(d=>data.get(d)).filter(Number.isFinite),max=Math.max(1,...totals);
    const bars=el('div','','im-bars'),axis=el('div','','im-axis');
    bars.style.setProperty('--days',days);
    for(const d of dates){
      const value=data.get(d);
      if(value==null){bars.append(el('i','','im-gap'));continue}
      const label=date(d)+' · '+fmt(value)+' '+row.unit;
      const bar=el('button'),fill=el('i');
      bar.type='button';bar.setAttribute('aria-label',label);bar.title=label;
      fill.style.height=value?Math.max(3,100*value/max)+'%':'2px';bar.append(fill);
      function highlight(){
        for(const b of bars.querySelectorAll('button'))b.setAttribute('aria-pressed',b===bar);
        set('#im-detail',label+'  ·  '+totals.length+' of '+days+' days recorded');
      }
      for(const event of ['focus','pointerenter','click'])bar.addEventListener(event,highlight);
      bars.append(bar);if(d===row.day)highlight();
    }
    axis.append(el('span',date(dates[0])),el('span',date(row.day)));
    out.append(bars,axis);
  }
  // Draw one particle for each item, sampling large totals. Crossbars are decorative.
  const canvas=q('#im-helix'),ctx=canvas.getContext('2d'),control=q('#im-pause');
  let angle=.18,drag=null,hold=false,visible=false,frame=0,prev=0,total=0,flash=0;
  const palettes={index:['#cea6ff','#73e8ff'],approval:['#88ffe6','#86afff'],posters:['#ff9dbe','#ffe6a4'],violet:['#cb99ff','#f8d3fe']};
  const random=n=>{const value=Math.sin(127.1*n+79.3)*43758.545;return value-Math.floor(value)};
  const noise=Array.from({length:2400},(_,i)=>[random(i),random(i+3721),random(i+7812),random(i+9983)]);
  function paint(){
    if(!ctx)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(2,window.devicePixelRatio||1);
    if(!w||!h)return;
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    }
    const palette=palettes[selected],n=Math.min(total,2400);
    ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
    if(!n)return;
    const span=w*.81,rad=Math.min(h*.20,w*.105);
    function pos(t,s,r=1,jitter=0){
      const a=angle+t*15.8+s*Math.PI+jitter;
      const z=Math.cos(a)*r,offset=Math.sin(a)*rad*r;
      return [w*.5+(t-.5)*span+offset*.26,h*.48-(t-.5)*h*.37+offset,z];
    }
    ctx.globalCompositeOperation='lighter';
    ctx.lineWidth=.75;
    const gl=ctx.createLinearGradient(0,h,w,0);
    gl.addColorStop(0,palette[0]);gl.addColorStop(.5,'#f5e9ff');gl.addColorStop(1,palette[1]);
    ctx.strokeStyle=gl;ctx.globalAlpha=.21;ctx.beginPath();
    for(let i=0;i<=76;i++){
      const t=i/76,a=pos(t,0),b=pos(t,1);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
    }
    ctx.stroke();
    for(let s=0;s<2;s++){
      ctx.globalAlpha=.76;ctx.strokeStyle=palette[s];ctx.beginPath();
      for(let i=0;i<=210;i++){
        const [x,y]=pos(i/210,s);if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.shadowBlur=8*scale;ctx.shadowColor=palette[s];ctx.stroke();ctx.shadowBlur=0;
    }
    const pulse=still()?0:Math.max(0,(flash-performance.now())/800);
    for(let i=0;i<n;i++){
      const [u,v,d,l]=noise[i],s=i%2,t=(i+u)/n;
      const spread=.035+Math.pow(v,6)*.6;
      const [x,y,z]=pos(t,s,1+(d-.5)*spread*2,(l-.5)*spread*2);
      const radius=(.55+1.35*u*u+.3*z)*(1+pulse*.38);
      ctx.globalAlpha=Math.min(1,.66+z*.28+pulse*.2);
      ctx.fillStyle=u>.77?'#fff':palette[s];
      if(u>.9){
        ctx.shadowColor=palette[s];ctx.shadowBlur=9*scale;
        ctx.fillRect(x-radius*.35,y-radius*2,.7*radius,4*radius);
      }
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  function tick(now){
    if(now-prev>32){angle+=Math.min(70,now-prev)*.00039;prev=now;paint()}
    frame=requestAnimationFrame(tick);
  }
  function motion(){
    cancelAnimationFrame(frame);
    const paused=still()||hold;
    control.hidden=still()||!ctx;
    control.setAttribute('aria-label',paused?'Play rotation':'Pause rotation');
    control.replaceChildren(icon(paused?'M7 4l12 8-12 8z':'M8 5v14M16 5v14'));
    if(!visible||document.hidden)return;
    paint();
    if(!paused&&drag===null&&ctx)frame=requestAnimationFrame(tick);
  }
  control.addEventListener('click',()=>{hold=!hold;motion()});
  canvas.addEventListener('pointerdown',e=>{
    drag={id:e.pointerId,x:e.clientX,origin:angle};canvas.setPointerCapture(e.pointerId);motion();
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId){angle=drag.origin+(e.clientX-drag.x)*.018;paint()}
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;motion()});
  new ResizeObserver(()=>{if(visible)paint()}).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;motion()}).observe(canvas);
  new MutationObserver(motion).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',motion);
  function update(change){
    const r=describe(selected);
    set('.impact-date','Select a bot to explore its stats');
    set('#im-name',r.title);set('#im-state',r.state);set('#im-stamp',r.when);
    q('#im-state').classList.toggle('im-live',r.live);
    set('#im-number',fmt(r.value));set('#im-unit',r.unit);
    const detail=selected==='approval'?' · '+fmt(r.x.users)+' private users':'';
    set('#im-caption',r.caption+detail);
    for(const [id,{btn,number,mode}] of choices){
      const row=describe(id);
      btn.setAttribute('aria-pressed',id===selected);
      number.textContent=fmt(row.value)+' '+row.unit;mode.textContent=row.state;
      mode.classList.toggle('im-live',row.live);
      if(id===change?.id&&change.diff&&!still())number.animate([{color:'#8affe3',transform:'translateY(-3px)'},{}],750);
    }
    if(change?.id===selected&&change.diff){
      set('#im-delta',(change.diff>0?'+':'')+fmt(change.diff));
      clearTimeout(deltaTimer);deltaTimer=setTimeout(()=>set('#im-delta',''),2450);
      if(!still()){
        flash=performance.now()+800;
        q('#im-number').animate([{opacity:.48,transform:'translateY(7px)'},{opacity:1,transform:'none'}],360);
      }
    }
    total=r.value;
    if(visible)paint();
    chart(r);
  }
  subscribe(update);
})();
