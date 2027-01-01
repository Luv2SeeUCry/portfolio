'use strict';
// This preview stays in the browser. The eight channel names are from the supplied catalog.
function indexDemo(){
  const titles=[
    ['Dan da dan'],
    ['FX Fighter Kurumi-chan'],
    ['Horimiya'],
    ["JoJo's Bizarre Adventure",'JoJo no Kimyou na Bouken','JoJo no Kimyo na Boken'],
    ['TANK CHAIR'],
    ["Takopi's Original Sin",'Takopii no Genzai','Takopi no Genzai'],
    ['Tales of Wedding Rings','Kekkon Yubiwa Monogatari'],
    ['Tales of Zestiria the X','Tales of Zestiria the Cross']
  ];
  const normalize=t=>t.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const el=createNode;
  function button(text,style,action){
    const b=el('button',text,style);b.type='button';
    b.addEventListener('click',action);
    return b;
  }
  function group(name,style){
    const box=el('div','',style);box.setAttribute('role','group');box.setAttribute('aria-label',name);
    return box;
  }
  function select(box,index){
    Array.from(box.children).forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
  }
  const heading=el('div','Member demo','dyn-heading');
  const page=el('div','','dyn-page');
  const finePrint=el('p','','caption dyn-footnote');
  demo.append(heading,page,finePrint);

  const search=el('div','','dyn-search');
  const form=el('form','','dyn-form');
  const input=el('input');
  Object.assign(input,{type:'search',placeholder:'Anime title',maxLength:80,autocomplete:'off',required:true});
  input.setAttribute('aria-label','English or romaji title');
  const submit=el('button','Search','dyn-action');submit.type='submit';
  form.append(input,submit);
  const shortcuts=el('div','','dyn-shortcuts');
  shortcuts.append(el('span','Try'),button('Horimiya','',()=>find('Horimiya')),
    button('Takopii no Genzai','',()=>find('Takopii no Genzai')));
  const answer=el('div','','dyn-answer');
  const announcement=el('div','','dyn-readout');
  announcement.setAttribute('role','status');
  const back=button('Back to index','dyn-back',()=>{home();input.focus({preventScroll:true})});
  search.append(form,shortcuts,answer,back,announcement);
  let interval=0,view=0,initial='All';
  function stop(){clearInterval(interval);interval=0}
  releaseExample=stop;

  function home(){
    projectViews.trace(0,0);
    stop();
    input.value='';
    back.hidden=true;
    announcement.textContent='';
    const card=el('div','','dyn-result');
    const banner=el('div','','dyn-banner dyn-welcome');
    const label=el('div','','dyn-match');
    label.append(el('small','Dynasty Index'),el('strong','Find an anime channel'),el('span','Search in English or romaji, or browse by title.'));
    banner.append(label);
    const bottom=el('div','','dyn-bottom');
    bottom.append(button('Browse A–Z catalog','dyn-action',()=>{
      changeView(1);
      letters.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }));
    card.append(banner,bottom);
    answer.replaceChildren(card);
  }

  // Keep the preview clock independent of browser timer throttling.
  function showMatch(entry){
    projectViews.trace(0,2);
    const [name,alias]=entry;
    const expiry=Date.now()+5*60*1000;
    const result=el('div','','dyn-result');
    const banner=el('div','','dyn-banner');
    const label=el('div','','dyn-match');
    label.append(el('small','Private channel'),el('strong',name));
    if(alias)label.append(el('span',alias));
    banner.append(label);
    const bottom=el('div','','dyn-bottom');
    const clock=el('span','','dyn-clock');
    const join=button('Join '+name,'dyn-action',()=>{
      if(Date.now()>=expiry){tick();return}
      stop();projectViews.trace(0,3);
      bottom.replaceChildren(el('strong','Join request approved','dyn-approved'),button('Replay','dyn-text',()=>find(input.value)));
      announcement.textContent='Demo complete. The bot accepted the private channel join request.';
    });
    function tick(){
      const seconds=Math.max(0,Math.ceil((expiry-Date.now())/1000));
      const time=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
      clock.textContent=time;
      clock.setAttribute('aria-label','Invite expires in '+time);
      if(!seconds){
        stop();
        bottom.replaceChildren(el('strong','Invite expired'),button('Search again','dyn-action',()=>find(input.value)));
        announcement.textContent='This invite expired. Search again for a new link.';
      }
    }
    bottom.append(join,clock);
    result.append(banner,bottom);
    answer.replaceChildren(result);
    announcement.textContent='Found '+name+'. This example invite lasts five minutes.';
    tick();interval=setInterval(tick,1000);
  }
  // A request for a missing title goes to an admin. Joining an existing channel is automatic.
  function missing(title){
    projectViews.trace(1,2);
    const entry=el('div','','dyn-message');
    const titleBox=el('h3','No match for “'+title+'”');
    const note=el('p','Check the spelling or request this title for admin review.');
    const choices=el('div','','dyn-decisions');
    const again=button('Edit search','dyn-text',()=>{input.focus();input.select()});
    const action=button('Request title','dyn-action',()=>{
      projectViews.trace(1,3);
      titleBox.textContent='Request pending';
      note.textContent='An admin will review “'+title+'” and decide whether to add it.';
      announcement.textContent='Sample request pending admin review.';
      choices.replaceChildren(button('New search','dyn-action',()=>{home();input.focus()}));
      choices.firstChild.focus({preventScroll:true});
    });
    choices.append(action,again);
    entry.append(titleBox,note,choices);
    answer.replaceChildren(entry);announcement.textContent=titleBox.textContent;
  }
  function find(title){
    stop();
    if(view!==0)changeView(0);
    back.hidden=false;
    input.value=title.trim();
    const query=normalize(input.value);
    if(!input.value){home();return}
    if(!query){
      answer.replaceChildren(el('p','Enter an anime title to search the sample index.','dyn-prompt'));
      input.focus();return;
    }
    const entry=titles.find(names=>names.some(t=>normalize(t)===query));
    if(entry)showMatch(entry);else missing(input.value);
  }
  form.addEventListener('submit',event=>{event.preventDefault();find(input.value)});
  input.addEventListener('input',()=>{
    stop();announcement.textContent='';
    if(!input.value){home();return}
    back.hidden=false;
    if(!answer.querySelector('.dyn-prompt'))answer.replaceChildren(el('p','Search for the full title. If it’s missing, you can request it.','dyn-prompt'));
  });

  const catalog=el('div','','dyn-catalog');
  const letters=group('Filter titles by first letter','dyn-letters');
  const results=el('div','','dyn-list');
  const count=el('p','','dyn-count');count.setAttribute('role','status');
  const alphabet=['All',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ','0–9'];
  function entries(key){
    return titles.filter(([name])=>key==='All'||(key==='0–9'?/^\d/.test(name):name[0]===key));
  }
  function filter(key){
    initial=key;select(letters,alphabet.indexOf(key));
    const rows=entries(key);
    count.textContent=rows.length+(rows.length===1?' title':' titles')+' in this sample';
    results.replaceChildren(...rows.map(([name,alt])=>{
      const row=button('','dyn-row',()=>{
        find(name);
        input.focus({preventScroll:true});
      });
      row.append(el('strong',name));
      if(alt)row.append(el('span',alt));
      return row;
    }));
  }
  alphabet.forEach(letter=>{
    const b=button(letter,'',()=>filter(letter));
    b.disabled=!entries(letter).length;
    letters.append(b);
  });
  const catalogHead=el('div','','dyn-catalog-head');
  catalogHead.append(el('strong','A–Z catalog'),button('Back to index','dyn-text',()=>{
    home();changeView(0);input.focus({preventScroll:true});
  }));
  catalog.append(catalogHead,letters,count,results);

  function changeView(i){
    view=i;
    page.replaceChildren(i===1?catalog:search);
    finePrint.textContent=i===1?'Choose a title to preview its private channel invite.':'Local demo only. No requests go to Telegram.';
    if(i===1){projectViews.trace(0,1);filter(initial)}
  }
  changeView(0);home();
}
