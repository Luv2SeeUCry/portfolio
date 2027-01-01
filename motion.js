'use strict';
(() => {
  for(let i=0;i<4;i++)$('.sky').append(createNode('i','','ray'));

  // Keep the native pointer. Only draw a halo while moving, clicking or scrolling.
  const fine=matchMedia('(any-pointer:fine)');
  const spark=createNode('canvas');spark.id='sparks';spark.setAttribute('aria-hidden','true');
  const context=spark.getContext('2d');
  if(!context)return;
  document.body.append(spark);
  const colors={
    purple:['#efabff','#8fe3ff','#a8beff','#e9b5ff','#c5a2ff','#fcafe9'],
    blue:['#6ce4ff','#8cbaff','#80e4ff','#affbff','#75d6ff','#b0baff'],
    red:['#ff809c','#ffb18b','#ffa9b4','#ffaf83','#ff775f','#ff7794'],
    solar:['#ffc46a','#ff9461','#ffce97','#ff925f','#fff098','#ffb65f'],
    ghost:['#6bfde1','#9aefff','#88ffcf','#76ffd7','#a4ffcb','#8eeeff'],
    mono:Array(6).fill('#ededed')
  };
  let palette=colors.purple[0],x=0,y=0,tx=0,ty=0,radius=12,hover=false,active=false;
  let lastEvent=0,lastMove=0,lastScroll=0,oldY=scrollY,loop=0,prev=0,angle=0;
  let burst=[],lastBounds=null;
  function stopped(){return paused||root.dataset.cursor==='off'||dlg.open||$('#settings').open||$('#commands').open||$('#intro-film').open||document.hidden||!fine.matches}
  function erase(){
    if(lastBounds)context.clearRect(...lastBounds);
    lastBounds=null;
  }
  function clear(){
    cancelAnimationFrame(loop);loop=0;active=false;burst=[];erase();
  }
  function resize(){
    clear();
    if(!fine.matches)return;
    const dpi=Math.min(1.5,devicePixelRatio||1);
    spark.width=Math.ceil(innerWidth*dpi);spark.height=Math.ceil(innerHeight*dpi);
    context.setTransform(dpi,0,0,dpi,0,0);
  }
  function refresh(){
    lastEvent=performance.now();
    palette=(colors[root.dataset.theme]||colors.purple)[Math.max(0,links.findIndex(link=>link.hasAttribute('aria-current')))];
    if(!loop)loop=requestAnimationFrame(draw);
  }
  function particle(px,py,direction,speed,ring=false){
    if(burst.length>=38)burst.shift();
    burst.push({px,py,dx:Math.cos(direction)*speed,dy:Math.sin(direction)*speed,
      born:performance.now(),length:ring?510:340+Math.random()*390,
      size:1.6+Math.random()*3.5,ring,color:palette});
  }
  function circle(cx,cy,r){context.beginPath();context.arc(cx,cy,r,0,Math.PI*2);context.stroke()}
  function draw(time){
    loop=0;
    if(stopped()){clear();return}
    erase();
    const dt=clamp(time-prev,1,40);prev=time;
    const k=1-Math.exp(-dt/66);
    x+=(tx-x)*k;y+=(ty-y)*k;radius+=((hover?21:12)-radius)*k;
    angle+=dt*.003;
    const scrollFade=clamp(1-(time-lastScroll)/520);
    const opacity=clamp(1-(time-lastEvent-450)/440);
    const r=radius+scrollFade*7;
    let left=x-70,right=x+70,top=y-70,bottom=y+70;
    context.globalAlpha=opacity;
    const aura=context.createRadialGradient(x,y,1,x,y,58);
    aura.addColorStop(0,palette+'38');aura.addColorStop(1,palette+'00');
    context.fillStyle=aura;context.fillRect(x-58,y-58,116,116);
    context.strokeStyle=palette;context.lineWidth=1.1;
    context.globalAlpha=opacity*.76;circle(x,y,r);
    context.globalAlpha=scrollFade*opacity;context.lineWidth=2.4;
    context.beginPath();context.arc(x,y,r,angle*4,angle*4+Math.PI*.78);context.stroke();
    context.fillStyle='#fff';
    context.globalAlpha=opacity;
    context.beginPath();context.arc(x+r*Math.cos(angle),y+r*Math.sin(angle),1.8,0,Math.PI*2);context.fill();
    const points=[];
    burst=burst.filter(p=>{
      const t=clamp((time-p.born)/p.length);
      if(t>=1)return false;
      const f=t*(2-t),u=p.px+p.dx*f,v=p.py+p.dy*f;
      const margin=p.ring?64:12;
      left=Math.min(left,u-margin);right=Math.max(right,u+margin);
      top=Math.min(top,v-margin);bottom=Math.max(bottom,v+margin);
      context.globalAlpha=(1-t)*.95;
      if(p.ring){
        context.lineWidth=1.6;context.strokeStyle=p.color;circle(u,v,6+47*f);
      }else{
        const s=p.size*(1-t*.8);
        // Connect nearby stars to two neighbours at most, then dissolve the segments.
        context.strokeStyle=p.color;context.lineWidth=.9;
        let edges=0;
        for(let i=points.length-1;i>=0&&edges<2;i--){
          const q=points[i],d=Math.hypot(q.u-u,q.v-v);
          if(d<5||d>84)continue;
          context.globalAlpha=Math.min(1-t,q.alpha)*.82*(1-d/100);
          context.beginPath();context.moveTo(q.u,q.v);context.lineTo(u,v);context.stroke();edges++;
        }
        points.push({u,v,alpha:1-t});context.globalAlpha=(1-t)*.95;
        context.fillStyle=p.color;context.beginPath();
        context.moveTo(u,v-s*1.6);context.lineTo(u+s*.27,v-s*.24);
        context.lineTo(u+s*1.17,v);context.lineTo(u+s*.27,v+s*.24);
        context.lineTo(u,v+s*1.6);context.lineTo(u-s*.27,v+s*.24);
        context.lineTo(u-s*1.17,v);context.lineTo(u-s*.27,v-s*.24);
        context.closePath();context.fill();
      }
      return true;
    });
    lastBounds=[left-2,top-2,right-left+4,bottom-top+4];
    if(opacity>0||burst.length)loop=requestAnimationFrame(draw);
    else erase();
  }
  function move(event){
    if(stopped()||event.pointerType!=='mouse')return;
    const now=performance.now();
    const dist=Math.hypot(tx-event.clientX,ty-event.clientY);
    tx=event.clientX;ty=event.clientY;
    if(!active||now-lastEvent>870){x=tx;y=ty;active=true}
    else if(dist>1&&now-lastMove>35){
      particle(tx,ty,Math.random()*Math.PI*2,9+Math.random()*16);
      lastMove=now;
    }
    hover=!!event.target.closest('button,a,input');
    refresh();
  }
  addEventListener('pointermove',move,{passive:true});
  addEventListener('pointerdown',event=>{
    if(event.pointerType!=='mouse'||stopped())return;
    move(event);particle(tx,ty,0,0,true);
    for(let i=0;i<9;i++)particle(tx,ty,i*Math.PI*2/9,27+Math.random()*30);
  },{passive:true});
  addEventListener('scroll',()=>{
    const dy=scrollY-oldY;oldY=scrollY;
    if(stopped()||!active||!dy)return;
    const now=performance.now();
    hover=!!document.elementFromPoint(tx,ty)?.closest('button,a,input');
    refresh();
    if(now-lastScroll<42)return;
    lastScroll=now;
    for(let i=0;i<3;i++){
      particle(tx+Math.random()*26-13,ty,-Math.sign(dy)*Math.PI/2+Math.random()*1.6-.8,21+Math.random()*45);
    }
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',clear);
  addEventListener('blur',clear);
  addEventListener('resize',resize);
  fine.addEventListener('change',resize);
  document.addEventListener('visibilitychange',clear);
  const halt=new MutationObserver(clear);
  halt.observe(root,{attributes:true,attributeFilter:['class','data-cursor','data-theme']});
  halt.observe(dlg,{attributes:true,attributeFilter:['open']});
  halt.observe($('#settings'),{attributes:true,attributeFilter:['open']});
  resize();
})();
