'use strict';
const portfolioImpact=(()=>{
  const baseline='2027-01-01';
  const initial={
    index:{users:1015,titles:600,top:[
      {title:'Horimiya',count:15},{title:'Tales of Zestiria the X',count:4},
      {title:'Dan da dan',count:3},{title:'Teogonia',count:3},{title:'FX Fighter Kurumi-chan',count:2}]},
    approval:{approvals:118,communities:12,today:105,users:6},
    posters:{posters:395},
    violet:{users:1380,groups:54}
  };
  const labels={
    index:['Dynasty Index Bot','users',x=>fmt(x.titles)+' anime titles indexed'],
    approval:['Auto Approval Bot','approvals',x=>fmt(x.communities)+' active communities'],
    posters:['Digest Poster Bot','posters',()=> 'Generated for Anime Dynasty'],
    violet:['Violet Group Bot','users',x=>fmt(x.groups)+' groups']
  };
  const ids=Object.keys(labels);
  const fmt=n=>n.toLocaleString('en-IN');
  const iso=t=>new Date(t+19800000).toISOString().slice(0,10);
  const date=d=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'});
  const stamp=t=>date(iso(t))+' · '+new Date(t).toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+' IST';
  const plot=(id,x)=>id==='approval'?x.today:x[labels[id][1]];
  const times={index:new Map(),approval:new Map(),posters:new Map()};
  for(const id of Object.keys(times))times[id].set(baseline,plot(id,initial[id]));
  const last={},listeners=new Set();
  const container=document.getElementById('impact'),compact=container.querySelector('.impact-stats');
  let connected=false;
  function describe(id){
    const [title,unit,describeCount]=labels[id],x=last[id]||initial[id];
    const archived=id==='violet',available=x.at&&Date.now()-x.at<300000;
    const live=!!(connected&&available&&id!=='posters'&&iso(Date.now())===iso(x.at));
    const state=archived?'Archived':id==='posters'?'On demand':live?'Live':x.at?'Last sync':'Snapshot';
    const when=archived?'Last recorded totals':x.at?stamp(x.at):date(baseline);
    const day=x.at?iso(x.at):baseline;
    const extra=id==='approval'?' · '+fmt(x.today)+' on '+date(day)+' (IST)':'';
    return {title,unit,value:x[unit],caption:describeCount(x),state,when,day,extra,x,live};
  }
  function note(id){
    if(!ids.includes(id))return '';
    const r=describe(id);
    return fmt(r.value)+' '+r.unit+' · '+r.caption+r.extra+' · '+r.state+' · '+r.when;
  }
  function render(change){
    if(compact){
      const put=(p,tag,text)=>{const el=document.createElement(tag);el.textContent=text;p.append(el);return el};
      const frag=document.createDocumentFragment();
      for(const id of ids){
        const r=describe(id),article=put(frag,'article','');
        put(article,'h4',r.title);put(article,'strong',fmt(r.value)+' '+r.unit);
        put(article,'p',r.caption);put(article,'small',r.state+' · '+r.when);
      }
      compact.replaceChildren(frag);
      container.querySelector('.impact-date').textContent='Each bot counts its own users.';
    }
    const active=document.querySelector('[data-impact-note]');
    if(active)active.textContent=note(active.dataset.impactNote);
    container.hidden=false;
    for(const f of listeners)f(change);
  }
  const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e10;
  function ingest(id,x,history){
    if(typeof id!=='string'||!Object.hasOwn(times,id)||!x||!Number.isSafeInteger(x.at)||x.at<1e12||x.at>Date.now()+60000||
      x.at<(last[id]?.at||0)||Object.keys(initial[id]).some(k=>k!=='top'&&!count(x[k])))return;
    if(id==='index'&&(!Array.isArray(x.top)||x.top.length>5||!x.top.every(i=>i&&typeof i.title==='string'&&i.title.length<=160&&count(i.count))))return;
    if(id==='approval'&&x.today>x.approvals)return;
    const past=last[id],d=iso(x.at),points=times[id];
    if(Array.isArray(history))for(const item of history.slice(-30)){
      if(item&&/^\d{4}-\d\d-\d\d$/.test(item.date)&&item.date<=d&&count(item.value))points.set(item.date,item.value);
    }
    points.set(d,plot(id,x));
    const min=iso(x.at-29*86400000);
    for(const k of points.keys())if(k<min)points.delete(k);
    last[id]=x;
    if(past&&x.at>past.at)return {id,diff:x[labels[id][1]]-past[labels[id][1]]};
  }
  function consume(data,socket){
    if(data?.version!==1)return;
    if(data.bots&&data.history){
      for(const id of Object.keys(times))ingest(id,data.bots[id],data.history[id]);
      if(socket)connected=true;
      render();
    }else if(socket&&connected&&data.row){
      const change=ingest(data.id,data.row);
      if(change)render(change);
    }
  }
  const base=window.IMPACT_URL;
  render();
  if(/^https:\/\/[a-z\d-]+\.[a-z\d-]+\.workers\.dev$/.test(base)){
    let ws,waiting,timer,attempts=0,lastPong=0,httpBusy=false,lastFetch=0;
    async function fallback(){
      if(document.hidden||httpBusy||Date.now()-lastFetch<55000)return;
      httpBusy=true;lastFetch=Date.now();
      try{
        const response=await fetch(base+'/stats',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(8000)});
        if(response.ok&&!connected)consume(await response.json(),false);
      }catch{}finally{httpBusy=false}
    }
    function stop(){
      clearTimeout(timer);clearTimeout(waiting);
      const old=ws;ws=null;connected=false;
      if(old)old.close();
      render();
    }
    function retry(){
      stop();
      if(document.hidden)return;
      fallback();
      timer=setTimeout(connect,Math.min(60000,2500*2**Math.min(attempts++,5))+Math.random()*800);
    }
    function connect(){
      if(document.hidden||ws)return;
      try{ws=new WebSocket(base.replace(/^https:/,'wss:')+'/live')}catch{retry();return}
      const current=ws;
      waiting=setTimeout(()=>{if(current===ws&&!connected)retry()},10500);
      current.onmessage=e=>{
        if(ws!==current)return;
        lastPong=Date.now();
        if(e.data==='pong')return;
        try{consume(JSON.parse(e.data),true)}catch{return}
        if(connected){clearTimeout(waiting);attempts=0}
      };
      current.onclose=()=>{if(current===ws)retry()};
      current.onerror=()=>{if(current===ws)retry()};
    }
    setInterval(()=>{
      if(document.hidden)return;
      if(connected){
        if(Date.now()-lastPong>49000)return retry();
        try{ws.send('ping')}catch{retry();return}
      }else if(attempts)fallback();
      render();
    },20000);
    document.addEventListener('visibilitychange',()=>document.hidden?stop():connect());
    window.addEventListener('pagehide',stop);window.addEventListener('pageshow',connect);
    connect();
  }
  return {ids,describe,note,fmt,iso,date,points:id=>new Map(times[id]),subscribe:f=>{listeners.add(f);f()},
    all:()=>ids.map(id=>[labels[id][0],note(id)])};
})();
