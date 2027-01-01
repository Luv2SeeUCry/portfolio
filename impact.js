'use strict';
// Public aggregates only. Supply the URL of a read-only JSON feed to opt in.
// The dated snapshot is shown immediately and whenever a source is missing or stale.
const portfolioImpact=(()=>{
  const feedURL='';
  const snapshot={
    violet:{users:1380,groups:54},
    index:{users:1015,titles:600},
    approval:{approvals:118,communities:12,today:105},
    posters:{posters:395}
  };
  const snapshotDay='1 Jan 2027';
  const format=new Intl.NumberFormat('en-IN');
  const day=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'});
  const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
  const rows={
    violet:['Violet Group Bot','users',n=>n.groups+' groups'],
    index:['Dynasty Index Bot','users',n=>n.titles+' anime titles indexed'],
    approval:['Auto Approval Bot','approvals',n=>n.communities+' active communities'],
    posters:['Digest Poster Bot','posters',()=> 'Generated for Anime Dynasty']
  };
  const container=document.querySelector('#impact');
  const current=new Map();
  function describe(id,entry,now){
    const [title,unit,caption]=rows[id];
    const stamp=Date.parse(entry?.updatedAt);
    const valid=typeof entry?.updatedAt==='string'&&stamp<=now+60000&&stamp>=now-300000
      &&Object.keys(snapshot[id]).every(k=>Number.isSafeInteger(entry[k])&&entry[k]>=0)
      &&(id!=='approval'||entry.today<=entry.approvals);
    const data=valid?entry:snapshot[id];
    const values={};
    for(const k of Object.keys(snapshot[id]))values[k]=format.format(data[k]);
    const date=valid?day.format(stamp):snapshotDay;
    const when=valid?date+' · '+time.format(stamp)+' IST':date;
    const extra=id==='approval'?' · '+values.today+' on '+date+' (IST)':'';
    return {title,value:values[unit],unit,caption:caption(values),extra,when,live:valid};
  }
  const element=(tag,text)=>{
    const node=document.createElement(tag);node.textContent=text;return node;
  };
  function render(updates={}){
    const now=Date.now(),items=document.createDocumentFragment();
    for(const id of Object.keys(snapshot))current.set(id,describe(id,updates?.[id],now));
    const fresh=[...current.values()].some(row=>row.live);
    container.querySelector('.impact-date').textContent=fresh?'Last update per bot':'As of '+snapshotDay;
    for(const row of current.values()){
      const item=document.createElement('article');
      const value=element('strong',row.value);
      value.append(element('span',' '+row.unit));
      item.append(element('h4',row.title),value,element('p',row.caption));
      if(fresh)item.append(element('small',row.when));
      items.append(item);
    }
    container.querySelector('.impact-stats').replaceChildren(items);
    container.hidden=false;
    const active=document.querySelector('[data-impact-note]');
    if(active)active.textContent=note(active.dataset.impactNote);
  }
  function note(id){
    const row=current.get(id);
    return row?row.value+' '+row.unit+' · '+row.caption+(row.extra&&!row.live?row.extra:row.extra+' · '+row.when):'';
  }
  render();
  if(feedURL){
    let busy=false;
    async function refresh(){
      if(busy||document.hidden)return;
      busy=true;
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
      try{
        const response=await fetch(feedURL,{credentials:'omit',cache:'no-store',signal:controller.signal});
        if(!response.ok)throw new Error('No update');
        render(await response.json());
      }catch{render()}
      finally{clearTimeout(timer);busy=false}
    }
    refresh();
    setInterval(refresh,60000);
    document.addEventListener('visibilitychange',refresh);
  }
  return {note,all:()=>[...current].map(([id,row])=>[row.title,note(id)])};
})();
