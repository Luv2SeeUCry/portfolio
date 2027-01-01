'use strict';
// A local simulation. No requests or messages leave the browser.
function approvalDemo(){
  demo.innerHTML = `
    <div class="join-sim">
      <div class="join-heading">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 6v5c0 5 4 8 9 10 5-2 9-5 9-10V6ZM8 12l3 3 5-6"/></svg>
        <strong>Join request demo</strong>
      </div>
      <div class="join-tabs" role="group" aria-label="Community type">
        <button type="button" data-chat="group">Group</button>
        <button type="button" data-chat="channel">Channel</button>
      </div>
      <div class="join-fields">
        <label>Approval rule<select id="join-rule">
          <option value="confirm">Tap to confirm</option><option value="instant">Instant</option>
          <option value="photo">Visible photo</option><option value="delay">Delayed</option>
        </select></label>
        <label hidden>Wait time<select id="join-delay">
          <option>30 seconds</option><option>1 minute</option><option>5 minutes</option><option>10 minutes</option>
        </select></label>
      </div>
      <section class="join-ticket" aria-label="Sample request">
        <div class="join-user"><b aria-hidden="true">M</b><div><strong>Mira</strong><span></span></div></div>
        <div role="status" aria-atomic="true"><strong class="join-state"></strong><p></p></div>
        <div class="join-actions"></div>
      </section>
      <p class="caption">Sample data only. Nothing is sent to Telegram.</p>
    </div>`;
  const rule=$('#join-rule'), delay=$('#join-delay'), actions=$('.join-actions',demo);
  const tabs=$$('[data-chat]',demo), ticket=$('.join-ticket',demo);
  let chat='group',groupRule='confirm';
  function show(state,heading,copy,choices){
    const path=['instant','delay','photo','confirm'].indexOf(rule.value);
    projectViews.trace(path,state==='waiting'?2:3,state==='pending'?'Admin review':'');
    const restore=actions.contains(document.activeElement);
    ticket.dataset.state=state;
    $('.join-state',ticket).textContent=heading;
    $('p',ticket).textContent=copy;
    actions.replaceChildren(...choices.map(([name,run])=>{
      const btn=createNode('button',name);
      btn.type='button';
      btn.onclick=run;
      return btn;
    }));
    if(restore)actions.firstElementChild.focus({preventScroll:true});
  }
  function finish(ok,reason){
    show(ok?'approved':'pending',ok?'Approved':'Pending review',reason,[['Try another request',start]]);
  }
  function start(){
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.chat===chat)));
    rule.disabled=chat==='channel';
    rule.value=rule.disabled?'instant':groupRule;
    delay.parentElement.hidden=rule.value!=='delay';
    $('.join-user span',ticket).textContent=chat==='group'?'Wants to join Night Shift':'Wants to join Night Shift News';
    switch(rule.value){
      case 'confirm':
        show('waiting','Private confirmation','Mira has four minutes to confirm in a private message. Try either outcome.',
          [['Confirm & join',()=>finish(true,'Mira confirmed in time and joined the group.')],
           ['Let it expire',()=>finish(false,'Four minutes passed. An admin can still review the request in Telegram.')]]);
        break;
      case 'photo':
        show('waiting','Profile photo check','Choose what the bot can see on Mira’s Telegram profile.',
          [['Visible photo',()=>finish(true,'The bot found a visible profile photo and approved Mira.')],
           ['No visible photo',()=>finish(false,'The bot couldn’t see a photo. The request is still open for an admin.')]]);
        break;
      case 'delay':
        show('waiting','Approval scheduled','The bot will check the group’s settings again after '+delay.value+'.',
          [['Skip ahead '+delay.value,()=>finish(true,'The rule was still active, so Mira joined after '+delay.value+'.')],
           ['Pause approvals',()=>finish(false,'Pausing cancelled the scheduled approval. Mira’s request is still open.')]]);
        break;
      case 'instant':
        show('waiting','Instant approval',chat==='channel'?'Channels approve new requests immediately when enabled.':'This group doesn’t require a photo or a confirmation.',
          [['Simulate request',()=>finish(true,'Mira joined the '+chat+' immediately.')]]);
    }
  }
  tabs.forEach(b=>b.onclick=()=>{chat=b.dataset.chat;start()});
  rule.onchange=()=>{groupRule=rule.value;start()};
  delay.onchange=start;
  start();
}
