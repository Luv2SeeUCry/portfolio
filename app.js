'use strict';
const $ = (sel,parent=document) => parent.querySelector(sel);
const $$ = (sel,parent=document) => Array.from(parent.querySelectorAll(sel));
const root = document.documentElement;
const nav = $('#nav'), menu = $('#menu'), motion = $('#motion');
const hero = $('#home'), header = $('header');
const links = $$('a',nav);
const sections = links.map(link=>$(link.hash));
let lastScroll=0, headerWidth=innerWidth, currentLink=-1;
function positionHighlight(){
  const link=links[currentLink];
  if(!link||!link.offsetWidth||innerWidth<=720)return;
  nav.style.setProperty('--tab-x',link.offsetLeft+'px');
  nav.style.setProperty('--tab-width',link.offsetWidth+'px');
  nav.classList.add('tracked');
}
new ResizeObserver(positionHighlight).observe(nav);
function revealHeader(){
  header.classList.remove('retracted');
  lastScroll=Math.max(0,scrollY);
}
header.addEventListener('focusin',revealHeader);
function showMenu(show){
  if(show)revealHeader();
  nav.classList.toggle('open',show);
  menu.setAttribute('aria-expanded',String(show));
  menu.setAttribute('aria-label',show?'Close menu':'Open menu');
  $('use',menu).setAttribute('href',show?'#close-icon':'#bars');
}
menu.addEventListener('click',()=>showMenu(!nav.classList.contains('open')));
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)&&nav.classList.contains('open')) showMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('open')){ showMenu(false);menu.focus() }
});
header.addEventListener('focusout',event=>{
  if(!header.contains(event.relatedTarget))showMenu(false);
});
function syncNav(){
  const y=Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight));
  header.classList.toggle('solid',y>40);
  const locked=nav.classList.contains('open')||header.matches(':has(:focus-visible)')||document.querySelector('dialog[open]');
  // Measure from the last turning point so even a short reversal brings the bar back.
  const hidden=header.classList.contains('retracted');
  const hide=!locked&&y>=88&&(hidden ? y>lastScroll-6 : y>=lastScroll+22);
  if(hidden!==hide)header.classList.toggle('retracted',hide);
  if(locked||hidden!==hide||y<88)lastScroll=y;
  else lastScroll=hide?Math.max(y,lastScroll):Math.min(y,lastScroll);
  let i = 0;
  for (let j=1;j<sections.length;j++) if(sections[j].getBoundingClientRect().top <= innerHeight*.33) i=j;
  if(innerHeight+scrollY>=document.body.scrollHeight-6)i=sections.length-1;
  const scene=sections[i].id;
  if(root.dataset.scene!==scene)root.dataset.scene=scene;
  if(currentLink!==i){
    currentLink=i;
    links.forEach((a,j)=>j===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    positionHighlight();
  }
}
addEventListener('hashchange',syncNav);
// Mobile browser controls also resize the viewport during a vertical scroll.
addEventListener('resize',()=>{
  if(headerWidth===innerWidth)return;
  headerWidth=innerWidth;
  revealHeader();
  positionHighlight();
});
syncNav();
const localClock = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true});
function tellTime(){
  const now=new Date();
  $('#time').textContent=localClock.format(now)+' IST';
  $('#time').dateTime=now.toISOString();
  $('#year').textContent=now.toLocaleString('en-US',{timeZone:'Asia/Kolkata',year:'numeric'});
}
tellTime();setInterval(tellTime,15000);

const projectData={
  approval:{
    title:'Auto Approval Bot',type:'Telegram bot · Serverless',handle:'DynastyAutoAcceptorBot',
    story:['I built this bot so each community can set its own rules for new join requests. Channels use instant approval. Groups can also set a delay, check for a visible profile photo or ask people to confirm privately.',
      'If a photo is hidden or the four-minute confirmation expires, the request stays pending for an admin. The bot never declines it.',
      'Changing the rule pauses approvals and cancels scheduled actions, so old requests aren’t processed under new rules.'],
    stack:['JavaScript','Telegram Serverless','Task queues']
  },
  frames:{
    title:'Screenshot Bot',type:'Telegram bot · Runs locally',
    story:['I built this bot to preview large videos in Telegram. I start Docker Desktop to run the local Bot API server, then send the bot a video.',
      'I can request 2, 4, 6, 8, 10 or 12 evenly spaced screenshots, check the file’s metadata or get a random 30-second clip. The original video and its metadata stay intact.',
      'The bot saves a temporary copy on my C drive for FFmpeg and FFprobe. It deletes that copy automatically after sending the result.'],
    stack:['Python','aiogram','FFmpeg','FFprobe','Docker']
  },
  posters:{
    title:'Digest Poster Bot',type:'Telegram bot · Runs locally',
    story:['I built this bot to make posters for Anime Dynasty. Send an anime title, pick a season and the bot lays out the artwork, synopsis and episode details.',
      'The bot remembers your font, theme and aspect ratio. A single tap switches the finished poster between a landscape post and a vertical story.',
      'I use AniList and MyAnimeList for show data and Pillow for rendering. The bot also combines split seasons and groups shows by airing day for weekly schedules.'],
    stack:['Python','Pillow','AniList GraphQL','MyAnimeList']
  },
  index:{
    title:'Dynasty Index Bot',type:'Telegram bot · Serverless',handle:'DynastyIndexBot',
    story:['I migrated the anime catalog to Telegram Serverless and SQLite. Members can browse A–Z or type a title in English or romaji.',
      'For private channels, the bot approves join requests automatically. The invite expires after five minutes. Searching again gives you a fresh link.',
      'Members can request missing titles. Only admins can accept or reject requests and manage the index.'],
    stack:['JavaScript','Telegram Serverless','SQLite']
  },
  violet:{
    title:'Violet Group Bot',local:true,type:'Telegram bot · Runs locally',handle:'Violet_GroupBot',
    story:['I built Violet for my Telegram community. Admins use it to keep the chat readable, and members use it to share media, find stories and play games.','I split the bot into Python plugins so I can change how one feature works without rewriting the others.'],
    stack:['Python','Telegram','Modular plugins']
  },
  invoice:{
    title:'AuraBooks',type:'Web app · Runs locally',
    story:['I wanted a way to follow an invoice after exporting the PDF. AuraBooks keeps each invoice with its line items and records when it was sent and paid.',
    'I started with Node.js and PostgreSQL and moved the app to Django. The dashboard groups invoices by status so I can spot unpaid work at a glance.'],
    stack:['Django','PostgreSQL','JavaScript','HTML','CSS']
  }
};
const dlg=$('#details'), demo=$('#demo');
function createNode(tag,txt,cls){
 const el=document.createElement(tag);
 if(txt!==undefined)el.textContent=txt;
 if(cls)el.className=cls;
 return el;
}
let releaseExample=()=>{};
dlg.addEventListener('close',()=>{if(dlg.open)return;projectViews.stop();releaseExample();releaseExample=()=>{};demo.replaceChildren()});

function invoiceDemo(){
  const paper=createNode('div','','bill');
  paper.innerHTML='<div class="receipt-head"><b>AuraBooks</b><span>Invoice #0042</span></div>'+
    '<div class="balance"><span>Balance due</span><strong></strong></div>'+
    '<p>Web development <span>₹10,000</span></p><p>Design <span>₹2,500</span></p>'+
    '<p class="bill-total">Total <b>₹12,500</b></p><div class="stamp"></div>';
  const preview=createNode('div','','choices');
  const text=createNode('p','','sample-text');text.setAttribute('aria-live','polite');
  const copy=['Review the line items before sending.','Sent to the client. ₹12,500 is outstanding.','Payment recorded. The balance is now ₹0.'];
  ['Draft','Sent','Paid'].forEach((name,i)=>{
    const b=createNode('button',name);b.type='button';
    b.addEventListener('click',()=>{
      $$('button',preview).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
      paper.dataset.status=name;
      projectViews.trace(i,i===2?3:2);
      $('.balance strong',paper).textContent=i===2?'₹0':'₹12,500';
      $('.stamp',paper).replaceChildren(createNode('span',name));
      text.textContent=copy[i];
    });preview.append(b);
  });
  demo.append(createNode('div','Sample invoice','sample-tag'),paper,preview,text);
  preview.firstElementChild.click();
}
function violetDemo(){
  // One preview at a time keeps the focus on what the bot can do in a group.
  const audiences=[
    {label:'For admins',plugins:[
      ['Anti-flood','M12 3 3 6v5c0 5 4 8 9 10 5-2 9-5 9-10V6Z M8 12l3 3 5-6',
       'Slow down message floods','Violet detects bursts of messages from the same member and limits the flood so other people can follow the conversation.'],
      ['Word filter','M3 5h18v3l-7 6v5l-4 2v-7L3 8Z',
       'Remove blocked words','Admins choose which words to block. Violet checks incoming messages and deletes any that contain a blocked word.'],
      ['Roles','M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M3 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1 M19 4v6m-3-3h6',
       'Manage who runs the group','Admins can promote members, demote other admins or ban someone who breaks the group rules.'],
      ['Broadcast','M4 10h3l13-6v16L7 14H4a2 2 0 0 1 0-4Z M7 10v4m0 0 2 6h3l-1-4',
       'Share an announcement','Admins can broadcast updates through Violet instead of copying the same announcement into each chat.']
    ]},
    {label:'For members',plugins:[
      ['Stickers','M4 9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v5l-6 6H9a5 5 0 0 1-5-5Z M20 14h-3a3 3 0 0 0-3 3v3 M9 9h.1 M15 9h.1 M9 13q1.5 2 3 1',
       'Turn a reply into a sticker','Members can quote a chat message as a sticker, save an image to a sticker pack or turn a GIF into an animated sticker.'],
      ['Lookups','M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M16 16l5 5 M10 8l4 3-4 3Z',
       'Look up a story mid-chat','Members can check a synopsis for an anime, manga or manhwa, or look up a film or series without leaving Telegram.'],
      ['Downloads','M12 3v12m-5-5 5 5 5-5 M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
       'Save media from a link','Violet can fetch files up to 48 MB from supported links, including Instagram Reels, YouTube Shorts, Pinterest and X.'],
      ['Games','M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z M8 8h.1 M16 8h.1 M12 12h.1 M8 16h.1 M16 16h.1',
       'Play Truth or Dare','Members pick a truth or a dare. Violet supplies the question or challenge for the group.']
    ]}
  ];
  const painting=$('.violetcover').cloneNode(true);
  painting.className='painting';
  const controls=createNode('div','','violet-switch');
  const tools=createNode('div','','violet-tools');
  for(const item of [controls,tools])item.setAttribute('role','group');
  controls.setAttribute('aria-label','Violet features by audience');
  const example=createNode('div','','violet-example');
  example.setAttribute('aria-live','polite');
  example.setAttribute('aria-atomic','true');
  const active=[0,0];
  const select=(parent,n)=>Array.from(parent.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(n===i)));
  function showAudience(index){
    const audience=audiences[index];
    painting.classList.toggle('field-view',index===1);
    select(controls,index);
    tools.setAttribute('aria-label',index?'Member plugins':'Admin plugins');
    function choose(n){
      active[index]=n;
      projectViews.trace(index,2);
      select(tools,n);
      const [,,title,description]=audience.plugins[n];
      example.replaceChildren(createNode('h3',title),createNode('p',description));
    }
    tools.replaceChildren(...audience.plugins.map(([name,line],n)=>{
      const btn=createNode('button',name);
      btn.type='button';
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      const path=document.createElementNS(svg.namespaceURI,'path');
      svg.setAttribute('viewBox','0 0 24 24');
      svg.setAttribute('aria-hidden','true');
      path.setAttribute('d',line);svg.append(path);btn.prepend(svg);
      btn.addEventListener('click',()=>choose(n));
      return btn;
    }));
    choose(active[index]);
  }
  audiences.forEach(({label},i)=>{
    const btn=createNode('button',label);
    btn.type='button';
    btn.addEventListener('click',()=>showAudience(i));
    controls.append(btn);
  });
  demo.append(painting,controls,tools,example);
  showAudience(0);
}
const demos={approval:approvalDemo,frames:frameDemo,posters:posterDemo,index:indexDemo,violet:violetDemo,invoice:invoiceDemo};
const cards=$$('.project');
const shortNames={approval:'Approval',frames:'Screenshot',posters:'Digest',index:'Dynasty',violet:'Violet',invoice:'AuraBooks'};
const tabs=$('#project-tabs');
function openProject(id,origin){
    const from=origin&&!paused&&!dlg.open?origin.getBoundingClientRect():null;
    if(dlg.open&&dlg.dataset.project===id)return;
    releaseExample();releaseExample=()=>{};
    const n=cards.findIndex(c=>c.dataset.case===id);
    $('#position').textContent=(n+1)+' / '+cards.length;
    Array.from(tabs.children).forEach((t,i)=>t.setAttribute('aria-pressed',String(n===i)));
    const data=projectData[id];
    dlg.dataset.project=id;
    if(linkedProjects.has(location.hash)&&linkedProjects.get(location.hash)!==id){
      const dest=Array.from(linkedProjects).find(([,key])=>key===id);
      history.replaceState(null,'',dest?dest[0]:'#projects');
    }
    $('#detail-title').textContent=data.title;
    $('#detail-kind').textContent=data.type;
    $('#story').replaceChildren(...data.story.map(t=>createNode('p',t)));
    $('#stack-list').replaceChildren(...data.stack.map(s=>createNode('span',s)));
    const profile=$('#bot-link');
    profile.replaceChildren();
    if(data.handle){
      const link=createNode('a','@'+data.handle,'pill glass');
      Object.assign(link,{href:'https://t.me/'+data.handle,target:'_blank',rel:'noopener noreferrer'});
      const icon=$('.socials a[href*="t.me"] svg').cloneNode(true);link.prepend(icon);
      profile.append(link);
      if(data.local)profile.append(createNode('p','I run this bot on my laptop, so replies may be unavailable.'));
    }
    demo.replaceChildren();
    if(!dlg.open)dlg.showModal();
    const body=$('.case-body');
    body.classList.remove('entering');
    projectViews.mount(id);
    demos[id]();
    body.scrollTop=0;
    void body.offsetWidth;
    body.classList.add('entering');
    if(from&&dlg.animate){
      const to=dlg.getBoundingClientRect();
      const dx=from.left+from.width/2-to.left-to.width/2;
      const dy=from.top+from.height/2-to.top-to.height/2;
      const scale=Math.min(from.width/to.width,from.height/to.height);
      dlg.animate([
        {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:.15,borderRadius:'40px'},
        {transform:'translate(0,0) scale(1)',opacity:1,borderRadius:getComputedStyle(dlg).borderRadius}
      ],{duration:480,easing:'cubic-bezier(.2,.8,.18,1)'});
    }
}
cards.forEach((card,i)=>{
  const id=card.dataset.case;
  const tab=createNode('button',shortNames[id]);
  tab.type='button';tab.setAttribute('aria-label','Show '+projectData[id].title);
  ($('.open-card',card)||card).addEventListener('click',()=>openProject(id,$('.cover',card)));
  tab.addEventListener('click',()=>openProject(id));
  tabs.append(tab);
});
function browse(offset){
  const index=cards.findIndex(card=>card.dataset.case===dlg.dataset.project);
  openProject(cards[(index+offset+cards.length)%cards.length].dataset.case);
}
$('#previous-project').addEventListener('click',()=>browse(-1));
$('#next-project').addEventListener('click',()=>browse(1));
dlg.addEventListener('keydown',event=>{
  if(event.target.closest('.views,#flow')||event.target.matches('input,select,textarea')||event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
    event.preventDefault();
    if(demo.contains(event.target))$('#close').focus({preventScroll:true});
    browse(event.key==='ArrowRight'?1:-1);
  }
});
$('#close').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',event=>{if(event.target===dlg)dlg.close()});

// The city artwork remains still. A separate layer of faint lights drifts above it.
const dust=$('#dust'),stars=dust.getContext('2d');
let width,height;
function paint(){
  width=hero.clientWidth;height=hero.clientHeight;
  const ratio=Math.min(devicePixelRatio||1,width<720?1:1.5);
  dust.width=Math.round(width*ratio);dust.height=Math.round(height*ratio);
  stars.setTransform(ratio,0,0,ratio,0,0);
  paintStars(phase);
}
let seed=872;
const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const motes=Array.from({length:380},()=>[rand(),rand(),rand(),rand()*6.28]);
let phase=0,frame=0,stamp=0,elapsed=0,visible=true;
function paintStars(t){
 stars.clearRect(0,0,width,height);
 stars.fillStyle='#efcdff';
 const n=Math.min(motes.length,Math.floor(width*height/4200));
 for(let i=0;i<n;i++){
  const [u,v,d,a]=motes[i];
  const x=u*width+Math.sin(t*.17+a)*9;
  const y=((v*height-t*(3*d+1.4))%height+height)%height;
  stars.globalAlpha=(.13+.49*d)*(.65+Math.sin(t*.8+a)*.35);
  stars.beginPath();stars.arc(x,y,.24+d*d*1.05,0,Math.PI*2);stars.fill();
 }
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const roles=['Telegram Bot Developer','Python Automation Developer','Full-Stack Developer'];
let roleIndex=0;
function tick(now){
 if(paused||!visible||document.hidden||document.querySelector('dialog[open]'))return;
 if(!stamp)stamp=now;
 const delta=now-stamp;
 if(delta>=40){
  stamp=now;phase+=Math.min(delta,100)*.001;elapsed+=delta;
  paintStars(phase);
  if(elapsed>4900){
    elapsed=0;roleIndex=(roleIndex+1)%roles.length;
    $('#role').textContent=roles[roleIndex];
    $('#role').animate([{opacity:.15,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:460,easing:'ease-out'});
  }
 }
 frame=requestAnimationFrame(tick);
}
function startStop(){
 cancelAnimationFrame(frame);stamp=0;
 if(visible&&!paused&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(tick);
}
function setMotion(isPaused){
 paused=isPaused;root.classList.toggle('still',paused);root.classList.toggle('animate',!paused);
 if(paused)$('#role').getAnimations().forEach(a=>a.cancel());
 motion.title=paused?'Play motion':'Pause motion';motion.setAttribute('aria-label',motion.title);startStop();
}

new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;startStop()}).observe(hero);
document.addEventListener('visibilitychange',startStop);
const dialogObserver=new MutationObserver(startStop);
document.querySelectorAll('dialog').forEach(dialog=>dialogObserver.observe(dialog,{attributes:true,attributeFilter:['open']}));
new ResizeObserver(()=>{if(hero.clientWidth!==width || hero.clientHeight!==height)paint();syncNav()}).observe(hero);
paint();setMotion(paused);

let confirmationTimer;
$('#copy-email').addEventListener('click',async()=>{
  const email=$('.email');
  clearTimeout(confirmationTimer);
  try{
    await navigator.clipboard.writeText(email.textContent.trim());
    $('#copy-email use').setAttribute('href','#check');
    $('#copied').textContent='Email copied';
  }catch{
    const range=document.createRange();
    range.selectNodeContents(email);
    const selection=getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('#copied').textContent='Email selected. Use Copy to save it.';
  }
  confirmationTimer=setTimeout(()=>{
    $('#copied').textContent='';
    $('#copy-email use').setAttribute('href','#copy');
  },3000);
});

// Scroll-driven layers and entrances. Layout stays in normal document flow.
const road=$('.milestones');
const barProgress=$('.journey>div');
const city=$('.city'), splash=$('.splash'),horizon=$('.horizon');
const scenes=$$('.backdrop'), skillTitle=$('#skills .heading');
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const reveals=$$('.constellation, .work-title>*, .project, .about .heading>*, .bio>p, .career .heading>*, .milestones li, .skills .heading>*, .toolkit article, .fin>div:first-child>*, .contacts');
const appear=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue;
  e.target.classList.remove('await');
  e.target.classList.add('shown');
 }
},{threshold:0,rootMargin:'0px 0px -3% 0px'});
// Rearm entrances only when the entire item is clear of its animation distance.
const rearm=new IntersectionObserver(entries=>{
 for(const e of entries){
  const bounds=e.boundingClientRect;
  if(!e.isIntersecting&&(bounds.bottom<0||bounds.top>innerHeight)&&!e.target.matches(':focus-within')){
    e.target.classList.remove('shown');
  }
 }
},{rootMargin:'110px 0px'});
reveals.forEach(el=>{
  const siblings=Array.from(el.parentElement.children);
  const idx=siblings.indexOf(el);
  el.style.setProperty('--delay',(Math.min(idx,3)*.065)+'s');
  if(!paused&&el.getBoundingClientRect().top>innerHeight*.97)el.classList.add('await');
  appear.observe(el);rearm.observe(el);
});
const rainCanvas=$('#rainfall'),rain=rainCanvas.getContext('2d');
let rainOn=false, rainId=0, rainTime=0, rainW=0,rainH=0;
const drops=Array.from({length:160},()=>[rand(),rand(),rand(),rand()]);
function sizeRain(){
 rainW=rainCanvas.clientWidth;rainH=rainCanvas.clientHeight;
 const factor=Math.min(innerWidth<720?1:1.5,devicePixelRatio||1);
 rainCanvas.width=Math.round(rainW*factor);rainCanvas.height=Math.round(rainH*factor);
 rain.setTransform(factor,0,0,factor,0,0);
}
function rainfall(now){
 if(paused||!rainOn||document.hidden||document.querySelector('dialog[open]'))return;
 if(now-rainTime>=36){
  rainTime=now;
  rain.clearRect(0,0,rainW,rainH);
  rain.strokeStyle='#d3e6ff';
  for(let i=0;i<Math.min(drops.length,rainW/8);i++){
   const [u,v,d,k]=drops[i],l=8+19*d;
   const y=((v+now*(.00039+.00031*d))%1)*(rainH+60)-28;
   const x=u*(rainW+rainH*.3)-y*.3;
   rain.globalAlpha=.08+k*.25;rain.lineWidth=.6+.5*k;
   rain.beginPath();rain.moveTo(x,y);rain.lineTo(x-l*.3,y+l);rain.stroke();
  }
 }
 rainId=requestAnimationFrame(rainfall);
}
function restartRain(){
 cancelAnimationFrame(rainId);
 if(!paused&&rainOn&&!document.hidden&&!document.querySelector('dialog[open]'))rainId=requestAnimationFrame(rainfall);
}
new IntersectionObserver(([entry])=>{rainOn=entry.isIntersecting;restartRain()}).observe(rainCanvas);
new ResizeObserver(sizeRain).observe(rainCanvas);
document.addEventListener('visibilitychange',restartRain);
const rainObserver=new MutationObserver(restartRain);
document.querySelectorAll('dialog').forEach(dialog=>rainObserver.observe(dialog,{attributes:true,attributeFilter:['open']}));
let needsPaint=false;
function paintScroll(){
 needsPaint=false;
 syncNav();
 const bounds=road.getBoundingClientRect();
 const track=clamp((innerHeight*.74-bounds.top)/Math.max(1,bounds.height-70));
 road.style.setProperty('--travel',paused?1:track);
 const h=innerHeight,y=Math.max(0,scrollY);
 const progress=clamp(y/Math.max(1,document.documentElement.scrollHeight-h));
 barProgress.style.transform='scaleX('+progress+')';
 if(paused){
  for(const i of [splash,horizon,city,...scenes.map(s=>$('img',s))]){
   i.style.removeProperty('translate');i.style.removeProperty('scale');i.style.removeProperty('opacity');
  }
  skillTitle.style.setProperty('--draw','1');
  return;
 }
 const exit=clamp(y/Math.max(height,1));
 city.style.translate='0 '+(exit*19)+'%';
 city.style.scale=1+exit*.09;
 splash.style.translate='0 '+(-exit*14)+'%';
 splash.style.opacity=clamp(1-exit*1.32);
 for(const section of scenes){
  const r=section.getBoundingClientRect();
  if(r.top>h||r.bottom<0)continue;
  const p=clamp((h-r.top)/(h+r.height));
  const art=$('img',section);
  art.style.translate='0 '+((p-.5)*10)+'%';
  art.style.scale=1.085-p*.08;
  section.style.opacity=clamp(p*5,.14,1);
 }
 skillTitle.style.setProperty('--draw',clamp((h-skillTitle.getBoundingClientRect().top)/(h*.47)));
}
function requestPaint(){
 if(!needsPaint){needsPaint=true;requestAnimationFrame(paintScroll)}
}
function motionChanged(){
 restartRain();
 if(paused){
  scenes.forEach(layer=>layer.style.opacity=1);
  reveals.forEach(el=>el.classList.remove('await'));
  $$('.project .cover').forEach(el=>el.style.transform='');
 }
 requestPaint();
}
new MutationObserver(motionChanged).observe(root,{attributes:true,attributeFilter:['class']});
addEventListener('resize',requestPaint);
addEventListener('scroll',requestPaint,{passive:true});
paintScroll();
for(const project of $$('.project')){
 const cover=$('.cover',project);
 project.addEventListener('pointermove',e=>{
  if(paused||root.dataset.cursor==='off'||e.pointerType!=='mouse')return;
  const rect=cover.getBoundingClientRect();
  const x=clamp((e.clientX-rect.left)/rect.width),y=clamp((e.clientY-rect.top)/rect.height);
  project.style.setProperty('--lit-x',100*x+'%');
  project.style.setProperty('--lit-y',100*y+'%');
  cover.style.transform='perspective(940px) rotateX('+((.5-y)*6)+'deg) rotateY('+((x-.5)*7)+'deg) translateY(-4px)';
 });
 const reset=()=>cover.style.transform='';
 project.addEventListener('pointerleave',reset);
 project.addEventListener('pointercancel',reset);
 project.addEventListener('blur',reset);
}

// Keep the project directly shareable, with the gallery behind it on close.
const linkedProjects=new Map([['#auto-approval-bot','approval'],['#screenshot-bot','frames'],['#digest-poster-bot','posters'],['#dynasty-index-bot','index'],['#violet-group-bot','violet'],['#aurabooks','invoice']]);
function showLinkedProject(){
  const project=linkedProjects.get(location.hash);
  if(!project)return;
  const card=cards.find(item=>item.dataset.case===project);
  card.scrollIntoView({block:'center',behavior:'instant'});
  openProject(project);
}
addEventListener('hashchange',showLinkedProject);
dlg.addEventListener('close',()=>{
  if(!dlg.open&&linkedProjects.has(location.hash))history.replaceState(null,'','#projects');
});
showLinkedProject();
