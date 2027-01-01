'use strict';
// The diagram describes the deployed system. The live demos only use local data.
const projectViews=(()=>{
 const select=s=>document.querySelector(s);
 const dialog=select('#details'), tabs=Array.from(dialog.querySelectorAll('.views button'));
 const note=select('#view-note'), flow=select('#flow');
 const diagrams={
   approval:{
     try:'Let the confirmation expire to see what happens next, or switch to Channel for instant approval.',
     input:['Join request','Telegram sends the request and the chat it belongs to. The bot handles each community independently.'],
     service:['Telegram Serverless','The handler checks whether approvals are enabled for this chat. Channels use instant approval. Groups can choose one of four rules.'],
     routes:[
       ['Instant','Approve the request immediately while the rule is active.'],
       ['Delayed','A queued task rechecks the active rule after the chosen delay. Pausing stops outstanding approvals.'],
       ['Photo','Check for a visible profile photo. Without one, the request stays open for an admin.'],
       ['Confirm','The requester has four minutes to confirm privately. If time runs out, an admin can still review the request.']
     ],
     output:['Approval decision','The bot approves eligible requests and leaves the others pending. It never declines a request automatically.']
   },
   frames:{
     try:'Choose a video on your device to sample frames or read its metadata. This browser demo keeps the file on your device.',
     input:['Telegram video','The user sends a video to the bot and picks a screenshot count, a short clip or a metadata report.'],
     service:['Local Bot API','Docker Desktop runs the Bot API server. The Python bot copies the download into a temporary folder on my laptop.'],
     routes:[
       ['Frames','FFmpeg samples 2, 4, 6, 8, 10 or 12 frames at evenly spaced points in the video.'],
       ['Sample','FFmpeg cuts a 30-second sample at a random offset, leaving the source file intact.'],
       ['Metadata','FFprobe reads the source container and streams to report video and audio details.']
     ],
     output:['Send and clean up','The bot sends the requested output to Telegram, then deletes the temporary local files to free up disk space.']
   },
   posters:{
     try:'Switch the poster from landscape to story format. Change the font and accent, then save the finished PNG.',
     input:['Anime title','A title search starts the lookup. The user can select the season when a series has several parts.'],
     service:['Season lookup','AniList GraphQL supplies the title, artwork and episode data. MyAnimeList provides a fallback for missing data.'],
     routes:[
       ['Landscape','Pillow builds a 1920 × 1080 composition with the synopsis and credits alongside the artwork.'],
       ['Story','The vertical layout puts the cover above the text. Long titles wrap to fit a 1080 × 1920 canvas.']
     ],
     output:['Poster export','The bot sends the finished poster. The user can export the other aspect ratio without searching again.']
   },
   index:{
     try:'Search for Horimiya or browse the A–Z catalog. Try a missing title to see how requests go to admins.',
     input:['Member search','A member types an English or romaji title, or selects a letter from the catalog.'],
     service:['SQLite catalog','The JavaScript bot runs on Telegram Serverless and looks up the title and associated channel in SQLite.'],
     routes:[
       ['Match','A matching record identifies the destination channel. The bot creates a temporary link for a private channel.'],
       ['Missing title','A member can submit a missing title for review. Only admins can accept a request or add the new record.']
     ],
     output:['Member response','A member receives a five-minute invite or a request confirmation. A fresh search can replace an expired invitation.']
   },
   violet:{
     try:'Switch between admin and member tools. Select a plugin to see what it does in a group chat.',
     input:['Group message','A Telegram message or command reaches Violet’s Python handlers.'],
     service:['Plugin selection','The bot identifies the relevant plugin. Moderation tools check the user’s role before allowing admin actions.'],
     routes:[
       ['Admin','Admin plugins manage roles, moderate messages and limit flooding in the group.'],
       ['Member','Members can look up a show or turn a message into a sticker without access to moderation controls.']
     ],
     output:['Group response','The selected plugin sends a result or applies the moderation action inside Telegram.']
   },
   invoice:{
     try:'Follow invoice #0042 from draft to payment and watch the outstanding balance change.',
     input:['Invoice form','A user enters the client, line items and amounts, then saves the invoice.'],
     service:['Django and PostgreSQL','Django stores the invoice and its line items together so the dashboard can track changes after PDF export.'],
     routes:[
       ['Draft','The saved invoice can still be edited before it is sent.'],
       ['Sent','The app records when the invoice was sent. The outstanding amount remains due.'],
       ['Paid','Recording payment stores the payment time and brings the balance due to zero.']
     ],
     output:['Dashboard','The dashboard groups invoices by status so users can review what they have sent and what is still unpaid.']
   }
 };
 let info,view,branch=0,stage=0,selected=0,review='',timer=0;
 let demoBranch=0,demoReview='';
 function stop(){clearTimeout(timer);timer=0}
 function steps(){
   const out=review ? [review,'The request stays open for an admin in Telegram. No automatic rejection is sent.'] : info.output;
   return [info.input,info.service,info.routes[branch],out];
 }
 function trace(route,step,result=''){
   demoBranch=route;stage=step;demoReview=result;
   if(view==='demo'){branch=route;review=result;displayNote()}
 }
 function displayNote(){
   note.replaceChildren();
   if(view==='story'){
     const id=dialog.dataset.project;
     note.append(createNode('p',$('.project[data-case="'+id+'"] .summary').textContent));
     const result=portfolioImpact.note(id);
     if(result){
       const metric=createNode('p',result,'project-result');
       metric.dataset.impactNote=id;
       note.append(metric);
     }
   }else if(view==='demo'){
     note.append(createNode('p',info.try));
     const meter=createNode('button','','mini-flow');
     meter.type='button';meter.setAttribute('aria-label','Inspect architecture at '+steps()[stage][0]);
     const dots=createNode('span','','steps');
     dots.setAttribute('aria-hidden','true');
     steps().forEach((_,i)=>dots.append(createNode('i','',i<=stage?'lit':'')));
     meter.append(dots,createNode('span',steps()[stage][0]),createNode('b','↗'));
     meter.onclick=()=>switchTo('flow',true);
     note.append(meter);
   }else{
     const [name,detail]=steps()[selected];
     const copy=createNode('div','','step-copy');
     copy.setAttribute('aria-live','polite');
     copy.append(createNode('small','Step 0'+(selected+1)+' / 04'),createNode('h3',name),createNode('p',detail));
     note.append(copy);
   }
 }
 function paint(){
   for(const b of flow.querySelectorAll('[data-step]')){
     const idx=Number(b.dataset.step),route=idx!==2||Number(b.dataset.route)===branch;
     b.classList.toggle('reached',idx<=selected&&route);
     b.setAttribute('aria-pressed',String(idx===selected&&route));
     if(idx===3)$('span',b).textContent=steps()[3][0];
   }
   for(const wire of flow.querySelectorAll('path[data-wire]')){
     wire.classList.toggle('lit',Number(wire.dataset.wire)<=selected&&(!wire.hasAttribute('data-route')||Number(wire.dataset.route)===branch));
   }
   $('.cycle',flow).textContent=timer?'Pause':paused?'Next step':'Run flow';
   displayNote();
 }
 function wire(step){
   const count=info.routes.length;
   const lines=Array.from({length:step===1?1:count},(_,i)=>{
     const x=100*(i+.5)/count;
     const d=step===1?'M50 0V32':'M50 0V8Q50 16 '+(50+(x-50)*.22)+' 16H'+(x+(50-x)*.22)+'Q'+x+' 16 '+x+' 24V32';
     const route=step===1?'':' data-route="'+i+'"';
     return '<path data-wire="'+step+'"'+route+' d="'+d+'" vector-effect="non-scaling-stroke"/>';
   });
   const wrapper=createNode('div','','wire');
   wrapper.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 32" preserveAspectRatio="none">'+lines.join('')+'</svg>';
   return wrapper;
 }
 function draw(){
   const graph=createNode('div','','diagram');
   function node(i,label,route){
     const btn=createNode('button');btn.type='button';btn.dataset.step=i;
     if(i===2)btn.dataset.route=route;
     else btn.innerHTML='<svg aria-hidden="true"><use href="#'+['grid','stack','branch','check'][i]+'"/></svg>';
     btn.append(createNode('span',label));
     btn.onclick=()=>{
       stop();
       if(i===2&&route!==branch){branch=route;review=''}
       selected=i;paint();
     };
     return btn;
   }
   const routes=createNode('div','','routes');
   info.routes.forEach(([name],i)=>routes.append(node(2,name,i)));
   graph.append(node(0,info.input[0]),wire(1),node(1,info.service[0]),wire(2),routes,wire(3),node(3,info.output[0]));
   const controls=createNode('div','','flow-bar');
   const cycle=createNode('button','','cycle');cycle.type='button';
   cycle.onclick=()=>{
     if(timer){stop();paint();return}
     if(paused){selected=(selected+1)%4;paint();return}
     selected=0;
     function advance(){
       timer=selected===3?0:setTimeout(()=>{selected++;advance()},1450);
       paint();
     }
     advance();
   };
   controls.append(createNode('span','Select a step'),cycle);
   flow.replaceChildren(graph,controls);
   paint();
 }
 function switchTo(id,focus=false){
   stop();view=id;branch=demoBranch;review=demoReview;
   for(const tab of tabs){
     const active=tab.getAttribute('aria-controls')===id;
     tab.tabIndex=active?0:-1;tab.setAttribute('aria-selected',String(active));
     document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
     if(active&&focus)tab.focus({preventScroll:true});
   }
   if(view!=='demo')demo.querySelectorAll('video').forEach(v=>v.pause());
   if(view==='flow'){selected=stage;draw()}else displayNote();
   $('.case-body',dialog).scrollTop=0;
 }
 function mount(id){
   info=diagrams[id];demoBranch=stage=0;demoReview='';
   const labels=['The project','How it works','Design decisions'];
   Array.from(select('#story').children).forEach((p,i)=>p.prepend(createNode('strong',labels[i])));
   switchTo('demo');
 }
 tabs.forEach((tab,i)=>{
   tab.onclick=()=>switchTo(tab.getAttribute('aria-controls'));
   tab.onkeydown=e=>{
     const j={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
     if(j!=null){e.preventDefault();switchTo(tabs[j].getAttribute('aria-controls'),true)}
   };
 });
 return {mount,trace,stop,switchTo};
})();
