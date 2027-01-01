'use strict';
let toastTimeout;
function showToast(message){
  const toast=$('#toast');toast.textContent=message;
  clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>{toast.textContent=''},3500);
}
(()=>{
  const opener=$('#command-key'),panel=$('#commands'),field=$('#query'),list=$('#results'),settings=$('#settings');
  const normalize=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const shortcut=/mac|iphone|ipad/i.test(navigator.platform)?'⌘ K':'Ctrl K';
  $('kbd',opener).textContent=shortcut;opener.title='Search and commands ('+shortcut+')';
  let matches=[],index=-1;
  function navigate(id){
    if(dlg.open)dlg.close();
    if(settings.open)settings.close();
    if(location.hash!==id)history.pushState(null,'',id);
    $(id).scrollIntoView({block:'start',behavior:paused?'instant':'smooth'});
    const target=$(id);
    target.tabIndex=-1;target.focus({preventScroll:true});
  }
  function project(id,architecture){
    if(settings.open)settings.close();
    const card=cards.find(c=>c.dataset.case===id);
    const hash=Array.from(linkedProjects).find(([,key])=>key===id)[0];
    if(location.hash!==hash)history.replaceState(null,'',hash);
    card.scrollIntoView({block:'center',behavior:'instant'});
    openProject(id);
    projectViews.switchTo(architecture?'flow':'demo',true);
  }
  function commands(){
    const row=[];
    const add=(title,group,icon,run,keywords='')=>row.push({title,group,icon,run,words:normalize([title,group,keywords].join(' '))});
    for(const [key,p] of Object.entries(projectData)){
      add(p.title,'Project',p.handle||p.type.includes('bot')?'bot':'work',()=>project(key,false),[...p.stack,p.handle||'','live demo',p.type].join(' '));
    }
    add('Open terminal','Tools','prompt-icon',()=>$('#open-terminal').click(),'shell console command line');
    add('Recruiter mode','Profile','work',()=>location.assign($('#recruiter-link').href),'hiring overview dhruv mehta');
    add('Project impact','Section','grid',()=>navigate('#impact'),'stats results metrics tests');
    add('Download résumé','PDF','download',()=>$('.resume-link').click(),'cv resume dhruv mehta');
    add('Copy email address','Contact','copy',async()=>{
      const address=$('.email').textContent.trim();
      try{await navigator.clipboard.writeText(address);showToast('Email copied')}
      catch{navigate('#contact');$('#copy-email').click()}
    });
    add(($('#ambience').paused?'Play':'Pause')+' Orbit After Dark','Music','sound',()=>$('#transport').click(),'music sound audio ambient stop');
    add('Open music player','Music','sound',()=>{
      if(dlg.open)dlg.close();
      if(settings.open)settings.close();
      if($('#deck-panel').hidden)$('#expand-player').click();
      $('#gain').focus({preventScroll:true});
    },'volume audio track song');
    add('Customize portfolio','Settings','palette',()=>{if(dlg.open)dlg.close();$('#customize').click()},'motion cursor effects');
    for(const a of links)add(a.textContent,'Section','grid',()=>navigate(a.hash),a.hash==='#experience'?'education journey internship timeline':'');
    const skills=new Set();
    for(const b of $$('.skill-star')){
      const title=$('span',b).textContent;
      skills.add(title);
      add(title,'Skill','code',()=>{
        navigate('#skills');
        if(b.getAttribute('aria-pressed')!=='true')b.click();
        b.focus({preventScroll:true});
      },b.getAttribute('aria-label'));
    }
    for(const topic of $$('.toolkit article')){
      for(const name of $('p',topic).textContent.split(', ')){
        if(skills.has(name))continue;
        add(name,'Skill','code',()=>{
          navigate('#skills');
          topic.tabIndex=-1;
          topic.focus({preventScroll:true});
          topic.scrollIntoView({block:'center',behavior:paused?'instant':'smooth'});
        },$('h3',topic).textContent);
      }
    }
    for(const option of $$('.palettes input:enabled')){
      const title=option.parentElement.textContent.trim();
      add(title,'Theme','palette',()=>{option.click();showToast(title+' selected')},'color appearance');
    }
    for(const a of $$('.socials a'))add(a.textContent.trim(),'Social','arrow-up-right',()=>a.click(),a.href);
    for(const [id,p] of Object.entries(projectData)){
      add(p.title+' architecture','Diagram','branch',()=>project(id,true),'flow steps');
      if(p.handle)add('@'+p.handle,'Telegram','telegram',()=>window.open('https://t.me/'+p.handle,'_blank','noopener,noreferrer'),p.title);
    }
    if(!paused)add('Replay intro','Motion','grid',()=>{
      navigate('#home');window.scrollTo({top:0,behavior:'instant'});window.replayIntro();
    },'opening loading screen');
    if(normalize(field.value)==='404'){
      add('Lost in Night City','404','grid',()=>location.assign('404.html'));
    }
    return row;
  }
  function highlight(i,scroll=true){
    if(!matches.length)return;
    list.children[index]?.setAttribute('aria-selected','false');
    index=(i+matches.length)%matches.length;
    const el=list.children[index];el.setAttribute('aria-selected','true');
    field.setAttribute('aria-activedescendant',el.id);
    if(scroll)el.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function filter(){
    const q=normalize(field.value),parts=q.split(/\s+/);
    const score=item=>normalize(item.title).startsWith(q)?0:normalize(item.title).includes(q)?1:2;
    matches=commands().filter(item=>parts.every(part=>item.words.includes(part)));
    if(q)matches.sort((a,b)=>score(a)-score(b));
    list.replaceChildren();index=-1;field.removeAttribute('aria-activedescendant');
    $('#result-count').textContent=matches.length+(matches.length===1?' result':' results');
    if(!matches.length){
      list.append(createNode('div','No matches. Try “Django”, “music” or “theme”.','no-command'));return;
    }
    matches.forEach(({title,group,icon},i)=>{
      const item=createNode('div','','cmd-row');
      item.id='cmd-'+i;item.setAttribute('role','option');item.setAttribute('aria-selected','false');
      item.innerHTML='<svg aria-hidden="true"><use href="#'+icon+'"/></svg>';
      item.append(createNode('span',title),createNode('small',group));
      item.onpointermove=e=>{if(e.pointerType==='mouse'&&i!==index)highlight(i,false)};
      item.onmousedown=e=>e.preventDefault();
      item.onclick=()=>execute(i);
      list.append(item);
    });
    list.scrollTop=0;highlight(0,false);
  }
  function execute(i){
    const command=matches[i];if(!command)return;
    panel.close();command.run();
  }
  function toggle(){
    if(panel.open){panel.close();return}
    $('#intro-film[open]')?.close();
    $('#terminal[open]')?.close();
    showMenu(false);field.value='';panel.showModal();field.focus({preventScroll:true});filter();
  }
  opener.onclick=toggle;
  $('#dismiss').onclick=()=>panel.close();
  panel.onclick=e=>{if(e.target===panel)panel.close()};
  field.oninput=filter;
  field.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();highlight(index+(e.key==='ArrowDown'?1:-1))}
    if(e.key==='Enter'){e.preventDefault();execute(index)}
  };
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){
      e.preventDefault();if(!e.repeat)toggle();
    }
  });
})();
