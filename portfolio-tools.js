'use strict';
// Local portfolio navigator. Input only selects known responses or portfolio links.
(()=>{
  const panel=$('#terminal'),log=$('#terminal-log'),input=$('#terminal-input');
  const historyLines=[];
  let position=0,draft='';
  const recruiter=$('#recruiter-link');
  const names={whoami:'About Dhruv',projects:'Try a project',impact:'Project results',skills:'Tech stack',
    experience:'Work and education',contact:'Email and profiles',resume:'Download PDF',recruiter:'Recruiter mode'};
  const commands=[...Object.keys(names),'help','clear','exit'];
  const touch=matchMedia('(pointer:coarse)');
  const line=(parent,text,cls='')=>parent.appendChild(createNode('p',text,cls));
  function link(parent,title,href){
    const a=createNode('a',title);
    a.href=href;parent.append(a);
    return a;
  }
  function welcome(output){
    line(output,'Explore Dhruv’s portfolio','shell-welcome');
    line(output,'Type a command or choose one below.');
    const choices=createNode('div','','shell-choices');
    for(const command of Object.keys(names)){
      const el=createNode('button',command);
      el.type='button';el.title=names[command];
      el.addEventListener('click',()=>run(command));choices.append(el);
    }
    output.append(choices);
    line(output,'help · clear · exit','shell-muted');
  }
  function run(raw){
    const text=raw.trim();
    if(!text){input.focus();return}
    const command=text.toLowerCase();
    if(historyLines.at(-1)!==text)historyLines.push(text);
    if(historyLines.length>50)historyLines.shift();
    position=historyLines.length;input.value=draft='';
    if(command==='exit'){panel.close();return}
    if(command==='clear'){log.replaceChildren();input.focus();return}
    const output=createNode('div','','shell-entry');
    line(output,'$ '+text,'shell-command');
    switch(command){
      case 'whoami':
        line(output,'Dhruv Mehta · Full-stack developer · Surat, India','shell-bright');
        line(output,'I build web apps with React and Django, and automate community and media workflows with Python and JavaScript.');
        break;
      case 'skills':
        for(const group of $$('.toolkit article')){
          line(output,$('h3',group).textContent,'shell-bright');
          line(output,$('p',group).textContent);
        }
        break;
      case 'experience':
        for(const item of $$('.milestones li').reverse()){
          line(output,$('h3',item).textContent,'shell-bright');
          line(output,[$('.step-place',item)?.textContent,$('.step-meta',item).textContent].filter(Boolean).join(' · '));
        }
        break;
      case 'projects':
        line(output,'Select a project to open its interactive demo.');
        for(const [hash,id] of linkedProjects){
          const project=link(output,projectData[id].title,hash);
          project.addEventListener('click',event=>{
            if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
            event.preventDefault();panel.close();
            history.replaceState(null,'',hash);
            showLinkedProject();
          });
        }
        break;
      case 'stats index':case 'stats approval':case 'stats posters':case 'stats violet':{
        const id=command.split(' ')[1];
        line(output,portfolioImpact.describe(id).title,'shell-bright');
        line(output,portfolioImpact.note(id));
        break;
      }
      case 'stats':
      case 'impact':
        for(const [title,figures] of portfolioImpact.all()){
          line(output,title,'shell-bright');
          line(output,figures);
        }
        break;
      case 'contact':
        for(const a of $$('.contacts a')){
          const target=link(output,a.textContent.trim(),a.href);
          if(a.target){target.target='_blank';target.rel='noopener noreferrer'}
        }
        break;
      case 'resume':{
        const pdf=$('.resume-link');
        const download=link(output,'Download résumé (PDF)',pdf.href);
        download.download=pdf.download;
        download.click();break;
      }
      case 'recruiter':
        location.assign(recruiter.href);return;
      case 'help':welcome(output);break;
      default:line(output,'Unknown command. Type help to see the available commands.');
    }
    log.append(output);
    if(log.childElementCount>30)log.firstElementChild.remove();
    if(!touch.matches)input.focus({preventScroll:true});
    log.scrollTop=output.offsetTop;
  }
  function open(){
    if(panel.open)return;
    showMenu(false);
    if(dlg.open)dlg.close();
    if($('#settings').open)$('#settings').close();
    if(!log.children.length)welcome(log);
    panel.showModal();
    if(!touch.matches)input.focus({preventScroll:true});
  }
  $('#open-terminal').addEventListener('click',open);
  $('#terminal-close').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
  $('#terminal-form').onsubmit=e=>{e.preventDefault();run(input.value)};
  input.addEventListener('keydown',e=>{
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key==='Tab'&&input.value){
      const matches=commands.filter(c=>c.startsWith(input.value.toLowerCase()));
      if(matches.length===1&&matches[0]!==input.value){
        e.preventDefault();input.value=matches[0];
      }
    }
    if(!['ArrowUp','ArrowDown'].includes(e.key)||!historyLines.length)return;
    e.preventDefault();
    if(position===historyLines.length)draft=input.value;
    position=clamp(position+(e.key==='ArrowUp'?-1:1),0,historyLines.length);
    input.value=historyLines[position]??draft;
    input.setSelectionRange(input.value.length,input.value.length);
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='`'||e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.target.isContentEditable||
        e.target.closest('input,textarea,select')||$('dialog[open]'))return;
    e.preventDefault();open();
  });
})();
