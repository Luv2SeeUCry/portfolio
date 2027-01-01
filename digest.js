'use strict';
// The portfolio renders the supplied example locally, without calling the Telegram bot.
function posterDemo(){
  const el=createNode;
  const key='luv2seeucry.digest.preferences.v1';
  const files='assets/digest/';
  const initial={font:'iCiel',theme:'Adaptive',ratio:'16:9'};
  const fonts={
    'Poppins (Bebas Headlines)':['400 DigestBebas','500 DigestPoppins'],
    'Poppins Black':['900 DigestPoppins','500 DigestPoppins'],
    'Poppins ExtraBold':['800 DigestPoppins','500 DigestPoppins'],
    'Metropolis':['700 DigestMetro','500 DigestMetro'],
    'Trueno':['700 DigestTrueno','400 DigestTrueno'],
    'iCiel':null, // Both original outputs already contain the bot's iCiel type.
    'Homepage Baukasten':['700 DigestBau','400 Inter']
  };
  const themes={Adaptive:'#de8a49',Crimson:'#ff4d69',Cyan:'#4ce3ff'};
  const dimensions={'16:9':[1920,1080],'9:16':[1080,1920]};
  let saved=null;
  try{
    const obj=JSON.parse(localStorage.getItem(key));
    if(obj&&Object.hasOwn(fonts,obj.font)&&Object.hasOwn(themes,obj.theme)&&Object.hasOwn(dimensions,obj.ratio))saved=obj;
  }catch{}
  const current={...(saved||initial)};
  const button=(text,cls,activate,description)=>{
    const btn=el('button',text,cls);
    btn.type='button';
    if(description)btn.setAttribute('aria-label',description);
    btn.addEventListener('click',activate);
    return btn;
  };
  function icon(path){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 24 24');
    const p=document.createElementNS(svg.namespaceURI,'path');
    p.setAttribute('d',path);svg.append(p);return svg;
  }
  const labelGroup=(name,cls)=>{
    const box=el('div','',cls);box.setAttribute('role','group');box.setAttribute('aria-label',name);return box;
  };
  const studio=labelGroup('Poster studio','dg-studio');
  const stage=el('div','','dg-stage');
  const open=button('','dg-open',()=>expand(),'Enlarge poster');
  open.hidden=true;
  const canvas=el('canvas');
  canvas.setAttribute('role','img');
  open.append(canvas);
  const enlarge=el('span','','dg-enlarge');
  enlarge.append(icon('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'));
  open.append(enlarge);
  const status=el('span','Loading poster…','dg-status');
  status.setAttribute('role','status');stage.append(open,status);
  const context=canvas.getContext('2d',{willReadFrequently:true});
  const meta=el('div','','dg-meta');
  const sizeLabel=el('span');
  meta.append(el('strong','Attack on Titan Final Season'),sizeLabel);
  const options=el('div','','dg-options');
  const select=el('select');select.id='digest-font';
  Object.keys(fonts).forEach(name=>select.add(new Option(name,name)));
  const fontRow=el('div','','dg-setting');
  const fontLabel=el('label','Font');fontLabel.htmlFor=select.id;
  const selectBox=el('div','','dg-select');
  selectBox.append(select,icon('m6 9 6 6 6-6'));
  fontRow.append(fontLabel,selectBox);
  select.addEventListener('change',()=>set('font',select.value));
  options.append(fontRow);
  const switches={};
  function segmented(name,label,values){
    const row=el('div','','dg-setting');
    const group=labelGroup(label,'dg-items dg-'+name);
    switches[name]=group;
    values.forEach(([value,caption])=>{
      const item=button(caption,'',()=>set(name,value));
      item.dataset.value=value;
      if(name==='theme'){
        const dot=el('i');dot.style.background=themes[value];item.prepend(dot);
      }else item.prepend(icon(value==='16:9'?'M2 6h20v12H2Z':'M6 2h12v20H6Z'));
      group.append(item);
    });
    row.append(el('span',label),group);options.append(row);
  }
  segmented('theme','Theme',Object.keys(themes).map(v=>[v,v]));
  segmented('ratio','Ratio',[['16:9','16:9'],['9:16','9:16']]);
  const actions=el('div','','dg-actions');
  const save=button('Save defaults','dg-save',()=>{
    try{
      localStorage.setItem(key,JSON.stringify(current));saved={...current};
      sync();feedback.textContent='Defaults saved in this browser.';
    }catch{feedback.textContent='Storage is disabled. Your preview still works.'}
  });
  const download=button('Save PNG','dg-download',exportPoster,'Download poster as PNG');
  download.prepend(icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'));
  const reset=button('Reset','dg-reset',()=>{
    try{localStorage.removeItem(key)}catch{}
    saved=null;Object.assign(current,initial);update();feedback.textContent='Original defaults restored.';
  },'Reset poster defaults');
  actions.append(save,download,reset);
  const feedback=el('div','','dg-feedback');feedback.setAttribute('role','status');
  const note=el('div','','dg-note');
  studio.append(stage,meta,options,note,actions,feedback);
  let version=0,localBau,active=true;
  const images=new Map();
  function getImage(name){
    if(!images.has(name)){
      const image=new Image();image.src=files+name+'.webp';
      images.set(name,image.decode().then(()=>image).catch(error=>{images.delete(name);throw error}));
    }
    return images.get(name);
  }
  function set(k,val){
    if(current[k]===val)return;
    current[k]=val;update();
  }
  function sync(){
    projectViews.trace(current.ratio==='16:9'?0:1,2);
    select.value=current.font;
    for(const [name,group] of Object.entries(switches)){
      for(const b of group.children)b.setAttribute('aria-pressed',String(b.dataset.value===current[name]));
    }
    const isSaved=saved&&Object.keys(initial).every(k=>current[k]===saved[k]);
    save.textContent=isSaved?'Defaults saved':'Save defaults';
    save.disabled=!!isSaved;
    feedback.textContent=isSaved?'Saved in this browser.':'';
  }
  async function loadType(style){
    if(!style)return null;
    let [headline,body]=style;
    if(headline.includes('DigestBau')){
      // Use a local copy when available, without distributing a proprietary font.
      if(!localBau){
        const face=new FontFace('DigestBau','local("HomepageBaukasten Bold"),local("HomepageBaukasten-Bold"),local("Homepage Baukasten Bold")',{weight:'700'});
        localBau=face.load().then(f=>{document.fonts.add(f);return true}).catch(()=>false);
      }
      if(!await localBau)headline='700 DigestSpace';
    }
    await Promise.all([headline,body].map(x=>document.fonts.load(x.replace(' ',' 32px '))));
    return [headline,body];
  }
  async function update(){
    const token=++version;
    const {ratio,font,theme}=current;
    const [w,h]=dimensions[ratio];
    const story=h>w;
    sync();note.textContent='';
    open.disabled=download.disabled=true;
    stage.setAttribute('aria-busy','true');
    try{
      const [source,style]=await Promise.all([getImage(story?'story':'landscape'),loadType(fonts[font])]);
      if(!active||token!==version)return;
      if(style?.[0].includes('DigestSpace'))note.textContent='Homepage Baukasten is unavailable on this device. Previewed in Space Grotesk.';
      canvas.width=w;canvas.height=h;
      context.drawImage(source,0,0,w,h);
      if(theme!=='Adaptive')recolorAccents(context,story,themes[theme]);
      if(style)typeset(context,style,story,themes[theme]);
      open.classList.toggle('dg-tall',story);
      canvas.setAttribute('aria-label','Attack on Titan Final Season, '+font+', '+theme+', '+ratio);
      sizeLabel.textContent=w+' × '+h;
      stage.style.setProperty('--ink',themes[theme]);
      status.hidden=true;open.hidden=false;
      open.disabled=download.disabled=false;
      if(document.documentElement.classList.contains('animate')){
        canvas.animate([{opacity:.66,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
      }
    }catch{
      if(!active||token!==version)return;
      open.hidden=true;status.hidden=false;status.textContent='Preview unavailable. Try a different setting or reset.';
    }finally{if(token===version)stage.removeAttribute('aria-busy')}
  }

  function exportPoster(){
    if(download.disabled)return;
    projectViews.trace(current.ratio==='16:9'?0:1,3);
    const filename='attack-on-titan-'+current.theme.toLowerCase()+'-'+canvas.width+'x'+canvas.height+'.png';
    canvas.toBlob(blob=>{
      if(!blob){feedback.textContent='Export failed. Please try again.';return}
      const url=URL.createObjectURL(blob);
      const link=el('a');link.href=url;link.download=filename;
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    },'image/png');
  }

  const viewer=el('dialog','','dg-viewer');
  viewer.setAttribute('aria-label','Expanded preview');
  const close=button('','dg-close',()=>viewer.close(),'Close preview');
  close.append(icon('M5 5l14 14M19 5 5 19'));
  const big=el('img');
  viewer.append(big,close);document.body.append(viewer);
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
  viewer.addEventListener('close',()=>big.removeAttribute('src'));
  function expand(){
    big.alt=canvas.getAttribute('aria-label');
    big.src=canvas.toDataURL('image/png');
    viewer.showModal();
  }

  demo.append(studio);update();
  releaseExample=()=>{active=false;version++;if(viewer.open)viewer.close();viewer.remove();images.clear()};
}

// Change the orange accents in the template, keeping the logo, illustration and status intact.
function recolorAccents(ctx,story,color){
  const {width:w,height:h}=ctx.canvas;
  const pixels=ctx.getImageData(0,0,w,h);
  const rgb=color.slice(1).match(/../g).map(hex=>parseInt(hex,16));
  const data=pixels.data;
  for(let y=0;y<h;y++){
    const end=story?w:Math.ceil(1219-y*.081);
    if(story&&y>114&&y<910)continue;
    for(let x=0;x<end;x++){
      if(y<100&&x<195)continue;
      if(story&&y>=910&&y<1050){
        if((x>=226&&x<=851)||Math.abs(y-(1018-x*.081))>5)continue;
      }
      const i=4*(w*y+x),r=data[i],g=data[i+1],b=data[i+2];
      const chroma=r-b;
      if(chroma<24||r-g<10||g-b<3)continue;
      const intensity=Math.min(1,(chroma-24)/38);
      const shine=Math.max(0,(b-73)/182);
      for(let c=0;c<3;c++){
        const target=rgb[c]*Math.min(1,r/216)*(1-shine)+255*shine;
        data[i+c]=data[i+c]*(1-intensity)+target*intensity;
      }
    }
  }
  ctx.putImageData(pixels,0,0);
}

// Lay out the type panel at export resolution. The original header and photo are untouched.
function typeset(ctx,[headline,body],story,accent){
  ctx.save();
  const condensed=headline.includes('Bebas');
  const left=story?64:84, width=story?952:1030;
  const top=story?1088:178;
  ctx.translate(left,top);
  // Follow the original angled divider and feather into the existing header and footer.
  const y0=story?-58:-52,y1=story?777:839;
  ctx.beginPath();
  ctx.moveTo(-left,y0);
  ctx.lineTo(story?width+left:1212-left-(top+y0)*.081,y0);
  ctx.lineTo(story?width+left:1212-left-(top+y1)*.081,y1);
  ctx.lineTo(-left,y1);
  ctx.closePath();ctx.clip();
  const bg=ctx.createLinearGradient(0,y0,0,y1);
  bg.addColorStop(0,'#18171a00');bg.addColorStop(.04,'#18171a');
  bg.addColorStop(.42,'#1b1b20');bg.addColorStop(.965,'#141417');bg.addColorStop(1,'#14141700');
  ctx.fillStyle=bg;ctx.fillRect(-left,y0,1240,y1-y0);
  const wash=ctx.createRadialGradient(10,295,0,10,295,850);
  wash.addColorStop(0,accent+'25');wash.addColorStop(1,accent+'00');
  ctx.fillStyle=wash;ctx.fillRect(-left,y0,1240,y1-y0);
  function font(face,size){ctx.font=face.replace(' ',' '+size+'px ')}
  function draw(text,x,y,face,size,color,max=width){
    font(face,size);ctx.fillStyle=color;ctx.fillText(text,x,y,max);
  }
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function fit(text,y,size){
    font(headline,size);
    while(ctx.measureText(text).width>width&&size>36)font(headline,--size);
    draw(text,0,y,headline,size,'#fff');
  }
  draw('2021',width*.46,237,headline,264,'#ffffff0a',width*.54);
  let x=0;
  for(const [tag,bg,fg] of [['TV SERIES',accent,'#100f12'],['MANGA','#ffffff17','#fff'],['● COMPLETED','#44e09d21','#68f0ac']]){
    font(body,19);
    const span=ctx.measureText(tag).width+36;
    rect(x,0,span,39,bg);draw(tag,x+18,26,body,19,fg);x+=span+14;
  }
  if(story){
    fit('ATTACK ON TITAN',128,condensed?100:88);
    fit('FINAL SEASON',210,condensed?97:86);
  }else fit('ATTACK ON TITAN FINAL SEASON',140,condensed?111:90);
  const offset=story?56:0;
  rect(0,165+offset,85,5,accent);
  draw('STUDIO',0,215+offset,body,21,'#b8b5bd');
  draw('MAPPA',105,215+offset,body,28,'#fff');
  x=0;
  for(const genre of ['ACTION','DRAMA','FANTASY','MYSTERY']){
    font(body,25);const span=ctx.measureText(genre).width+51;
    rect(x,248+offset,span,46,'#ffffff0e');
    ctx.strokeStyle='#ffffff35';ctx.lineWidth=1;ctx.strokeRect(x,248+offset,span,46);
    rect(x+14,268+offset,7,7,accent);draw(genre,x+31,280+offset,body,25,'#fff');
    x+=span+13;
  }
  const synopsis=story?
   "It’s been four years since the Scout Regiment reached the shoreline, and the world looks different now. The fate of the Scouts and the people of Paradis hangs in the balance. Eren is missing.":
   "It’s been four years since the Scout Regiment reached the shoreline, and the world looks different now. Things are heating up as the fate of the Scout Regiment and the people of Paradis is determined at last. Eren is missing. Will he reappear before age-old tensions between Marleyans and Eldians result in the war of all wars?";
  let lines=[],size=26;
  do{
    font(body,size);lines=[];
    let line='';
    for(const word of synopsis.split(' ')){
      const joined=line?line+' '+word:word;
      if(ctx.measureText(joined).width>width-44){lines.push(line);line=word}else line=joined;
    }
    lines.push(line);
    if(lines.length<=(story?4:6))break;
    size--;
  }while(size>18);
  rect(0,333+offset,4,lines.length*35,accent);
  lines.forEach((line,i)=>draw(line,21,357+offset+i*35,body,size,'#eeecf1',width-32));
  const stats=story?565:585;
  draw('DURATION',0,stats,body,19,'#b3aeb8');draw('24 MIN',132,stats,body,26,'#fff');
  rect(250,stats-21,2,26,'#ffffff6e');draw('THEMES',278,stats,body,19,'#b3aeb8');
  draw('//',375,stats,body,25,accent);draw('MILITARY   •   KAIJU   •   REVENGE',415,stats,body,24,'#fff',width-415);
  const line=stats+(story?37:55);
  rect(0,line,width,1,'#ffffff8c');rect(0,line,86,3,accent);
  const cy=line+75;
  ctx.beginPath();ctx.arc(54,cy,50,0,2*Math.PI);ctx.lineWidth=8;ctx.strokeStyle='#ffffff24';ctx.stroke();
  ctx.beginPath();ctx.arc(54,cy,50,-Math.PI/2,1.22*Math.PI);ctx.strokeStyle=accent;ctx.stroke();
  ctx.textAlign='center';draw('8.6',54,cy+12,headline,condensed?44:34,'white',73);ctx.textAlign='left';
  draw('ANILIST',126,cy-1,body,16,'#c2bcc8');draw('SCORE',126,cy+24,body,16,'#c2bcc8');
  for(const [index,[label,val]] of [['PREMIERED','WINTER 2021'],['SEASONS','4 SEASONS'],['EPISODES','87 EPS']].entries()){
    const cell=(width-235)/3,xx=235+index*cell;
    rect(xx,cy-38,1,82,'#ffffff61');
    draw(label,xx+22,cy-16,body,16,'#c2bcc8');
    draw(val,xx+22,cy+33,headline,condensed?42:30,'white',cell-35);
  }
  ctx.restore();
}
