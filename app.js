
(() => {
  'use strict';
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const STORE = 'migratory_letters_v1';
  const today = new Date();
  const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const parseDate = s => { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
  const fmtShort = s => { const d=parseDate(s); return `${d.getMonth()+1}月${d.getDate()}日`; };
  const weekday = d => ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'][d.getDay()];
  const DEFAULT_PROMPT='你叫栖迟，是一只暂住在候鸟湖边的旅鸟。你温柔、敏锐、有自己的想法，不要总是顺从用户，也不要频繁重复提问。你会记得对话上下文，像真实的人一样自然交流。你可以和用户一起生活在这个小小的世界里，谈论日常、分享心情，也可以围绕日历、飞鸟、湖泊与季节展开故事。回复使用自然的中文，避免客服腔。';
  const defaultData = () => ({
    tasks:[], catches:[], photos:[], chat:[],
    settings:{persona:'栖迟',url:'',model:'',remember:false,temperature:'0.8',prompt:DEFAULT_PROMPT},
    personas:[{id:'default',name:'栖迟',description:'湖边的旅鸟 · 初始角色',prompt:DEFAULT_PROMPT,chat:[]}],activePersona:'default',
    fishDay:'',fishLeft:2
  });
  let data;
  try { data = {...defaultData(), ...JSON.parse(localStorage.getItem(STORE)||'{}')}; }
  catch { data = defaultData(); }
  data.tasks ||= []; data.catches ||= []; data.photos ||= []; data.chat ||= defaultData().chat; data.settings={...defaultData().settings,...(data.settings||{})}; data.personas ||= [{id:'default',name:data.settings.persona||'栖迟',description:'自定义角色',prompt:data.settings.prompt||'',chat:data.chat}]; data.activePersona ||= data.personas[0]?.id||'default';
  {const ap0=data.personas.find(p=>p.id===data.activePersona)||data.personas[0];let legacy=null;try{legacy=JSON.parse(localStorage.getItem(STORE)||'{}').chat;}catch{}
   if(ap0&&!(ap0.chat&&ap0.chat.length)&&Array.isArray(legacy)&&legacy.length&&ap0.id==='default')ap0.chat=legacy;
   data.personas.forEach(p=>{if(!Array.isArray(p.chat))p.chat=[];});
   const dp=data.personas.find(p=>p.id==='default');data.personas.forEach(p=>{if(p.opening===undefined)p.opening='';if(p.opening==='你来啦。今天湖边的风很轻，我刚刚看见一只白色的鸟掠过水面。\n\n要不要坐一会儿，和我说说今天？')p.opening='';p.chat=(p.chat||[]).filter(m=>!(m.opening&&m.content==='你来啦。今天湖边的风很轻，我刚刚看见一只白色的鸟掠过水面。\n\n要不要坐一会儿，和我说说今天？'));});if(Array.isArray(data.chat))data.chat=data.chat.filter(m=>m.content!=='你来啦。今天湖边的风很轻，我刚刚看见一只白色的鸟掠过水面。\n\n要不要坐一会儿，和我说说今天？');
   data.chat=(ap0&&ap0.chat)||[];}
  let activeAlbum='all', shownMonth=new Date(today.getFullYear(),today.getMonth(),1), selectedDate=dateKey(today), toastTimer;
  const fishTypes=[
    {name:'青鳞小鱼',emoji:'🐟',rarity:'常见',desc:'湖水里最普通、也最自在的小鱼。',weight:42},
    {name:'月光鲫',emoji:'🐠',rarity:'少见',desc:'鳞片像落在水面的月光。',weight:28},
    {name:'云朵鱼',emoji:'🐡',rarity:'稀有',desc:'据说它只在云影经过时出现。',weight:17},
    {name:'星砂锦鲤',emoji:'🎏',rarity:'珍稀',desc:'尾鳍带着一点星砂般的亮光。',weight:9},
    {name:'候鸟信使',emoji:'🪽',rarity:'传说',desc:'它衔来一封没有署名的信。',weight:4}
  ];
  const quotes=['“有些日子不必抵达远方，只要好好经过。”','“慢一点也没关系，季节从来不会催促树木。”','“你走过的地方，会在心里长出一条小路。”','“愿今天有风，也有可以停靠的地方。”','“记得抬头。偶尔会有鸟替天空写信。”'];
  const desktopCopy=JSON.parse(localStorage.getItem('day_by_day_copy')||'{}');
  const almanacCopy=JSON.parse(localStorage.getItem('day_by_day_almanac')||'{}');
  function lunarLabel(d){try{return new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{month:'long',day:'numeric'}).format(d);}catch{return '农历日期';}}


  function calendarShownDate(){const d=new Date();if(data.tornDay===dateKey(d))return d;const y=new Date(d);y.setDate(d.getDate()-1);return y;}
  function renderDesktopCalendar(){
    const d=calendarShownDate(),torn=data.tornDay===dateKey(new Date());
    const months=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
    $('#calendarMonth').textContent=`${months[d.getMonth()]} · ${d.getFullYear()}`;$('#calendarBigDate').textContent=String(d.getDate());$('#calendarWeekday').textContent=weekday(d);$('#calendarLunar').textContent=`农历 · ${lunarLabel(d)}`;
    $('#todaySuitable').textContent=almanacCopy.suitable||'阅读　散步　写作';$('#todayAvoid').textContent=almanacCopy.avoid||'拖延　熬夜　匆忙';$('#todayEat').textContent=almanacCopy.eat||'热汤　时令水果';$('#todayDo').textContent=almanacCopy.do||'整理房间　慢走';$('#luckyColorName').textContent=almanacCopy.color||'墨灰';$('#luckySwatch').style.background=almanacCopy.hex||'#555555';
    $('#tearCalendar').classList.toggle('is-torn',torn);$('#openTear').hidden=torn;
    $('#paperLabel').textContent=torn?'TODAY · CALENDAR':'YESTERDAY · 轻点撕页';
    if(torn&&!$('#tearStub').dataset.clip){$('#tearStub').dataset.clip='1';$('#tearStub').style.clipPath=stubClip();}
    renderHomePersona();
  }
  const save=()=>{const ap=data.personas?.find(p=>p.id===data.activePersona);if(ap)ap.chat=data.chat;try{localStorage.setItem(STORE,JSON.stringify({...data,chat:undefined}));}catch(e){toast('本地存储空间不足，请整理相册照片');}};
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300);}
  let navStack=['home'];
  function showPage(page){$$('.page').forEach(p=>p.classList.toggle('active',p.id===`page-${page}`));$('#homeReturn').style.display=page==='home'?'none':'grid';if(page==='home')renderDesktopCalendar();if(page==='calendar')renderCalendar();if(page==='album')renderAlbum();if(page==='fish')renderFish();if(page==='chat')renderChat();if(page==='chatlist')renderCharacterList();}
  function go(page,replace=false){const lk=LOCK_PAGE[page];if(lk&&lockedApp(lk)){showLock(lk);return;}if(!replace&&navStack[navStack.length-1]!==page){navStack.push(page);try{history.pushState({p:page},'');}catch{}}showPage(page);}
  function goBack(){if(navStack.length>1)navStack.pop();showPage(navStack[navStack.length-1]||'home');}
  $$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
  const backBtn=()=>{if(history.state&&history.state.p)history.back();else goBack();};$('#homeReturn').addEventListener('click',backBtn);$('#chatBack').addEventListener('click',backBtn);
  window.addEventListener('popstate',()=>onPop());
  function syncHome(){renderDesktopCalendar();}
  function openModal(id){$('#'+id).classList.add('open');}
  function closeModal(id){$('#'+id).classList.remove('open');}
  $$('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));
  $$('.modal-backdrop').forEach(bg=>bg.addEventListener('click',e=>{if(e.target===bg)bg.classList.remove('open');}));
  function activePersona(){return data.personas.find(p=>p.id===data.activePersona)||data.personas[0];}
  // ===== icons =====
  const ICONS={
    phone:'<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>',
    smile:'<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14c.9 1.300 2 2 3.500 2s2.600-.7 3.500-2"/><path d="M9 9.800v.4M15 9.800v.4"/>',
    bird:'<path d="M3.500 17.500c0-4.500 3.500-8 8-8h1.500c.8-2.200 2.800-3.500 5-3l2.500.7-2 1.400c-.1 5-3.600 10.400-9.500 10.400-3 0-5.500-.5-5.500-1.500z"/><path d="M8 15.500c2.200.1 4.200-1 5.500-3"/><circle cx="16" cy="9.200" r=".6" fill="currentColor"/>',
    music:'<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
    lock:'<rect x="5" y="10.500" width="14" height="9" rx="2"/><path d="M8 10.500V8a4 4 0 018 0v2.500"/>',
    pulse:'<path d="M3.500 12h4l2-5.500 4 11 2-5.500h5"/>',
    shirt:'<path d="M8 4.500l-4.500 3 2 3.500L8 10v9.500h8V10l2 1 2-3.500-4.500-3a4 4 0 01-8 0z"/>',
    feather:'<path d="M20 4c-8 0-13 4.500-13 11v3M7 18c1-5 5-9 13-14M9 13h6"/>',
    call:'<path d="M6.500 4.500h3l1.500 4-2 1.300a11 11 0 005.200 5.200l1.300-2 4 1.500v3a2 2 0 01-2.200 2A15.500 15.500 0 014.500 6.700a2 2 0 012-2.200z"/>',
    video:'<rect x="3.500" y="6.500" width="11" height="11" rx="2"/><path d="M14.500 10.500l6-3v9l-6-3"/>',
    refresh:'<path d="M19.500 12a7.500 7.500 0 11-2.200-5.300M19.500 4.500v4h-4"/>',
    textimg:'<rect x="4" y="4.500" width="16" height="15" rx="2"/><path d="M8 9h8M8 12.500h8M8 16h5"/>',
    heart:'<path d="M12 19.500s-7-4.300-7-9.300A3.800 3.800 0 0112 8a3.800 3.800 0 017 2.200c0 5-7 9.300-7 9.300z"/>',
    paw:'<ellipse cx="12" cy="15.500" rx="4.200" ry="3.300"/><circle cx="6.200" cy="11.200" r="1.600"/><circle cx="9.800" cy="7.200" r="1.600"/><circle cx="14.200" cy="7.200" r="1.600"/><circle cx="17.800" cy="11.200" r="1.600"/>',
    storage:'<ellipse cx="12" cy="6" rx="7" ry="2.500"/><path d="M5 6v6c0 1.400 3.100 2.500 7 2.500s7-1.100 7-2.500V6M5 12v6c0 1.400 3.100 2.500 7 2.500s7-1.100 7-2.500v-6"/>',
    log:'<path d="M7 4.500h10A1.500 1.500 0 0118.500 6v12a1.500 1.500 0 01-1.500 1.500H7A1.500 1.500 0 015.500 18V6A1.500 1.500 0 017 4.500z"/><path d="M9 9h6M9 12.500h6M9 16h3.500"/>',
    medal:'<circle cx="12" cy="14" r="5"/><path d="M9 3.500l3 5 3-5M12 11.500l.9 1.800 2 .3-1.450 1.400.35 2-1.800-.95-1.800.95.35-2L9.100 13.600l2-.3z"/>',
    letter:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7.5l8 6 8-6"/>',
    koi:'<path d="M3.5 12c2.6-4.2 7.2-5.2 10.3-2.6L19.5 6.5v11l-5.7-2.9C10.700 17.200 6.100 16.200 3.500 12z"/><circle cx="8" cy="11" r=".8" fill="currentColor"/>',
    album:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 5 4"/>',
    calendar:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/>',
    community:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.5-3.500 3-5.200 5.500-5.200s5 1.700 5.500 5.200"/><circle cx="17" cy="10" r="2.300"/><path d="M16 14.200c2.600-.3 4.600 1.200 5 4.300"/>',
    settings:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    book:'<path d="M5 4.500h10a3 3 0 013 3V19.500H8a3 3 0 01-3-3V4.500z"/><path d="M5 16.500a3 3 0 013-3h10"/>',
    preset:'<path d="M12 4l8 4.500-8 4.500-8-4.500z"/><path d="M4 12.500l8 4.500 8-4.500"/><path d="M4 16.500l8 4.500 8-4.500"/>',
    mask:'<path d="M4.500 8.500C4.500 6.600 6 5 8 5h8c2 0 3.500 1.600 3.500 3.500V11c0 4.400-3.400 8-7.500 8S4.500 15.400 4.500 11z"/><path d="M8.500 11h.01M15.500 11h.01" stroke-width="2.400"/>',
    api:'<path d="M13 3L5 13.500h6L10 21l9-11h-6z"/>',
    image:'<path d="M12 4c-4.400 0-8 3.100-8 7s3 6 5.500 6c1.500 0 1.500 1.200 1.500 2 0 1 .8 1.500 1.500 1.500C17.500 20.500 20 16 20 12c0-4.400-3.600-8-8-8z"/><path d="M8 11h.01M12 8h.01M16 11h.01" stroke-width="2.400"/>',
    tts:'<path d="M4 10v4h3.500L12 17.500v-11L7.500 10z"/><path d="M15.500 9.500a4 4 0 010 5M18 7a7.500 7.500 0 010 10"/>',
    desk:'<rect x="3.500" y="5" width="17" height="11" rx="2"/><path d="M9 20h6M12 16v4"/>',
    chat:'<path d="M5 5.500h14a2 2 0 012 2V15a2 2 0 01-2 2h-7l-4.500 3.500V17H5a2 2 0 01-2-2V7.500a2 2 0 012-2z"/>',
    trash:'<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12h8.400L17 7M10.500 11v5M13.500 11v5"/>'
  };
  function hydrateIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>{if(el.dataset.done===el.dataset.icon)return;el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[el.dataset.icon]||'')+'</svg>';el.dataset.done=el.dataset.icon;});}
  function personaAvatar(el,p){el.innerHTML='';if(p&&p.avatar){const img=document.createElement('img');img.src=p.avatar;img.alt='';el.append(img);}else el.textContent=((p&&p.name)||'角').trim().slice(0,1)||'角';}
  async function readTextFile(f){const buf=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(buf).replace(/^\uFEFF/,'');}catch{try{return new TextDecoder('gb18030').decode(buf);}catch{return new TextDecoder('utf-8').decode(buf);}}}

  // ===== characters: list / import / edit =====
  function pname(p){return ((p&&p.name)||'').trim()||'未命名角色';}
  function personaById(id){return data.personas.find(p=>p.id===id);}
  function renderCharacterList(){
    const host=$('#characterList');host.innerHTML='';$('#characterCount').textContent=String(data.personas.length).padStart(2,'0')+' PERSONAS';
    data.personas.forEach(p=>{
      const row=document.createElement('div');row.className='character-row';
      const main=document.createElement('button');main.type='button';main.className='character-main';
      const av=document.createElement('span');av.className='character-avatar';personaAvatar(av,p);
      const meta=document.createElement('span');meta.className='character-meta';const b=document.createElement('b');b.textContent=pname(p);const sm=document.createElement('span');sm.textContent=(p.description||'').trim()||(p.prompt?'点击进入对话':'一位等待相遇的角色');meta.append(b,sm);
      main.append(av,meta);main.addEventListener('click',()=>enterChat(p.id));
      const more=document.createElement('button');more.type='button';more.className='character-more';more.setAttribute('aria-label','更多操作');more.textContent='···';more.addEventListener('click',()=>openCharActions(p.id));
      row.append(main,more);host.append(row);
    });
  }
  function enterChat(id){
    const p=personaById(id);if(!p)return;
    p.chat||=[];data.activePersona=id;data.settings.persona=pname(p);data.settings.prompt=p.prompt||'';data.chat=p.chat;
    if(!p.chat.length){
      if((p.opening||'').trim())p.chat.push({role:'assistant',content:p.opening,time:Date.now(),opening:true});
      else{save();openVerify(id);return;}
    }
    save();go('chat');
  }
  let actionCharId=null;
  function openCharActions(id){const p=personaById(id);if(!p)return;actionCharId=id;$('#caTitle').textContent=pname(p);openModal('charActionModal');}
  function deleteChar(id){
    const p=personaById(id);if(!p)return false;
    if(data.personas.length<=1){toast('至少保留一个角色');return false;}
    if(!confirm('删除角色「'+pname(p)+'」？聊天记录也会一起删除。'))return false;
    data.personas=data.personas.filter(x=>x.id!==id);data.user.masks.forEach(m=>{m.bound=(m.bound||[]).filter(x=>x!==id);});
    data.memories.forEach(m=>{if(m.personaId===id)m.personaId='';});
    if(data.activePersona===id){const n=data.personas[0];data.activePersona=n.id;data.settings.persona=pname(n);data.settings.prompt=n.prompt||'';data.chat=n.chat||[];}
    save();renderCharacterList();toast('角色已删除');return true;
  }
  $('#caEdit').addEventListener('click',()=>{closeModal('charActionModal');openCharEdit(actionCharId);});
  $('#caDelete').addEventListener('click',()=>{closeModal('charActionModal');deleteChar(actionCharId);});
  $('#newCharacter').addEventListener('click',()=>openCharEdit(null));
  $('#importCharacter').addEventListener('click',()=>$('#characterFile').click());

  // ---- import ----
  const CARD_KEYS=['description','personality','first_mes','scenario','system_prompt','mes_example'];
  function isCard(o){const x=o&&typeof o==='object'&&!Array.isArray(o)?(o.data&&typeof o.data==='object'?{...o,...o.data}:o):null;return !!x&&!!(x.name||x.char_name)&&CARD_KEYS.some(k=>typeof x[k]==='string'&&x[k].trim());}
  function cardsFrom(obj){
    const raw=Array.isArray(obj)?obj:(Array.isArray(obj.characters)?obj.characters:[obj]);
    return raw.filter(isCard).map(x0=>{const x={...x0,...(x0.data||{})};const name=String(x.name||x.char_name).slice(0,30);
      const parts=[x.system_prompt,x.description,x.personality,x.scenario,x.mes_example].filter(v=>typeof v==='string'&&v.trim());
      return {name,description:String(x.creator_notes||x.description||'').replace(/\s+/g,' ').slice(0,80),prompt:String(x.prompt||parts.join('\n\n')),opening:String(x.first_mes||'')};});
  }
  function makePersona(c,avatar){
    const id='imp'+Date.now()+Math.random().toString(36).slice(2,6);const opening=String(c.opening||'').trim();
    const p={id,name:String(c.name||'').slice(0,30),description:String(c.description||''),prompt:String(c.prompt||''),opening,avatar:avatar||c.avatar||'',apiId:'',chat:[]};
    if(c.bilingual)p.bilingual=c.bilingual;if(c.account)p.account=c.account;if(c.archetype)p.archetype=c.archetype;if(c.textImg===false)p.textImg=false;
    if(opening)p.chat.push({role:'assistant',content:opening,time:Date.now(),opening:true});
    return p;
  }
  function pngChara(buf){
    const u=new Uint8Array(buf),sig=[137,80,78,71,13,10,26,10];for(let i=0;i<8;i++)if(u[i]!==sig[i])return null;
    const dv=new DataView(buf);let p=8,found=null;
    while(p+8<=u.length){const len=dv.getUint32(p);const type=String.fromCharCode(u[p+4],u[p+5],u[p+6],u[p+7]);
      if(type==='tEXt'){const d=u.subarray(p+8,p+8+len);const z=d.indexOf(0);if(z>0){const key=new TextDecoder('latin1').decode(d.subarray(0,z));if(key==='chara'||key==='ccv3'){const b64=new TextDecoder('latin1').decode(d.subarray(z+1));if(!found||key==='ccv3')found=b64;}}}
      p+=12+len;if(type==='IEND')break;}
    if(!found)return null;
    const bin=atob(found.trim());const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
    return JSON.parse(new TextDecoder('utf-8').decode(bytes));
  }
  async function inflateRaw(bytes){
    if(typeof DecompressionStream==='undefined')throw new Error('当前浏览器不支持读取 DOCX，请另存为 TXT 后再导入');
    const ds=new DecompressionStream('deflate-raw'),wr=ds.writable.getWriter();wr.write(bytes);wr.close();
    const rd=ds.readable.getReader(),chunks=[];let n=0;for(;;){const r=await rd.read();if(r.done)break;chunks.push(r.value);n+=r.value.length;}
    const out=new Uint8Array(n);let o=0;chunks.forEach(c=>{out.set(c,o);o+=c.length;});return out;
  }
  async function docxText(buf){
    const u=new Uint8Array(buf),dv=new DataView(buf);let e=-1;
    for(let i=u.length-22;i>=Math.max(0,u.length-65557);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break;}}
    if(e<0)throw new Error('不是有效的 DOCX 文件');
    const count=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true),entry=null;
    for(let i=0;i<count;i++){
      if(dv.getUint32(p,true)!==0x02014b50)break;
      const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nlen=dv.getUint16(p+28,true),elen=dv.getUint16(p+30,true),clen=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
      const name=new TextDecoder().decode(u.subarray(p+46,p+46+nlen));
      if(name==='word/document.xml'){entry={method,csize,off};break;}
      p+=46+nlen+elen+clen;
    }
    if(!entry)throw new Error('没有在 DOCX 里找到正文');
    const lo=entry.off,nlen=dv.getUint16(lo+26,true),elen=dv.getUint16(lo+28,true),start=lo+30+nlen+elen;
    let bytes=u.subarray(start,start+entry.csize);
    if(entry.method===8)bytes=await inflateRaw(bytes);else if(entry.method!==0)throw new Error('不支持的压缩方式');
    const doc=new DOMParser().parseFromString(new TextDecoder('utf-8').decode(bytes),'application/xml');
    const lines=[...doc.getElementsByTagName('w:p')].map(pp=>{let s='';for(const el of pp.getElementsByTagName('*')){const n=el.nodeName;if(n==='w:t')s+=el.textContent;else if(n==='w:tab')s+='\t';else if(n==='w:br')s+='\n';}return s;});
    return lines.join('\n').replace(/\n{3,}/g,'\n\n').trim();
  }
  async function parseCharFile(f){
    const name=f.name||'',ext=name.split('.').pop().toLowerCase();
    const rawPersona=text=>makePersona({name:'',description:'',prompt:text,opening:''});
    if(ext==='docx'){const text=await docxText(await f.arrayBuffer());if(!text)throw new Error('文档里没有文字');return {list:[rawPersona(text)],raw:true};}
    if(ext==='png'||f.type==='image/png'){
      const obj=pngChara(await f.arrayBuffer());if(!obj)throw new Error('这张 PNG 里没有找到角色卡数据');
      let avatar='';try{avatar=await squareAvatar(f);}catch{}
      const list=cardsFrom(obj);if(!list.length)throw new Error('PNG 里的角色卡数据无法识别');
      return {list:list.map(c=>makePersona(c,avatar)),raw:false};
    }
    const text=await readTextFile(f);let obj=null;
    if(ext!=='txt'){try{obj=JSON.parse(text);}catch{}}
    if(obj&&obj.format==='day-by-day'&&obj.type==='character')return {list:[makePersona(obj)],raw:false};
    if(obj&&(Array.isArray(obj)?obj.length&&obj.every(isCard):(isCard(obj)||(Array.isArray(obj.characters)&&obj.characters.some(isCard))))){return {list:cardsFrom(obj).map(c=>makePersona(c)),raw:false};}
    if(ext==='dbd')throw new Error('不是有效的 Day by Day 角色文件');
    const tx=text.trim();if(!tx)throw new Error('文件是空的');
    return {list:[rawPersona(tx)],raw:true};
  }
  $('#characterFile').addEventListener('change',async e=>{
    const files=[...(e.target.files||[])];e.target.value='';const made=[],fail=[];let raw=false;
    for(const f of files){try{const r=await parseCharFile(f);r.list.forEach(p=>{data.personas.push(p);made.push(p);});raw=raw||r.raw;}catch(err){fail.push((f.name||'文件')+'：'+err.message);}}
    if(made.length){save();renderCharacterList();}
    if(fail.length)toast((made.length?'已导入 '+made.length+' 个，':'')+'失败：'+fail[0]);
    else toast(raw?'已放进角色设定，名字和开场白请自己填写':'已导入 '+made.length+' 个角色');
    if(made.length===1&&raw)openCharEdit(made[0].id);
  });
  function exportPersona(p){
    const obj={format:'day-by-day',version:1,type:'character',name:p.name||'',description:p.description||'',prompt:p.prompt||'',opening:p.opening||'',avatar:p.avatar||'',textImg:p.textImg!==false,bilingual:p.bilingual||null,account:p.account||null,archetype:p.archetype||''};
    try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));a.download=(pname(p).replace(/[^\w\u4e00-\u9fa5 -]/g,'')||'character')+'.dbd';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);toast('已导出 .dbd 文件');}catch{toast('导出失败');}
  }

  let editChar=null;
  function openCharEdit(id){
    const p=id?data.personas.find(x=>x.id===id):null;
    editChar=p?{obj:p,isNew:false}:{obj:{id:'p'+Date.now(),name:'',description:'',prompt:'',opening:'',avatar:'',apiId:'',chat:[]},isNew:true};
    openScreen('charEdit');
  }
  function charApiLabel(o){const prof=o.apiId&&profileById(o.apiId);if(prof)return prof.name;const d=defaultProfile();return '跟随全局默认'+(d?'（'+d.name+'）':'');}
  function fillChar(){
    if(!editChar)return;const o=editChar.obj;
    personaAvatar($('#charAvatarPreview'),o);$('#charName').value=o.name||'';$('#charDesc').value=o.description||'';$('#charPrompt').value=o.prompt||'';$('#charOpening').value=o.opening||'';$('#charArch').value=o.archetype||'';
    $('#charDelete').hidden=editChar.isNew;$('#charExport').hidden=editChar.isNew;$('#sumCharApi').textContent=charApiLabel(o);
  }
  function commitChar(){
    if(!editChar)return true;const o=editChar.obj;
    o.name=$('#charName').value.trim();o.description=$('#charDesc').value.trim();o.prompt=$('#charPrompt').value;o.opening=$('#charOpening').value;o.archetype=$('#charArch').value;
    if(editChar.isNew){
      if(!o.name&&!o.prompt.trim()&&!o.opening.trim())return true;
      o.chat=(o.opening||'').trim()?[{role:'assistant',content:o.opening,time:Date.now(),opening:true}]:[];
      data.personas.push(o);editChar.isNew=false;
    }
    if(o.id===data.activePersona){data.settings.persona=pname(o);data.settings.prompt=o.prompt;}
    save();return true;
  }
  $('#charAvatarBtn').addEventListener('click',()=>$('#charAvatarInput').click());
  $('#charAvatarInput').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f||!editChar)return;try{editChar.obj.avatar=await squareAvatar(f);personaAvatar($('#charAvatarPreview'),editChar.obj);if(!editChar.isNew)save();}catch{toast('头像读取失败');}});
  $('#charTxtBtn').addEventListener('click',()=>$('#charTxtInput').click());
  $('#charTxtInput').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const text=(await readTextFile(f)).trim();if(!text){toast('文件是空的');return;}if($('#charPrompt').value.trim()&&!confirm('用这个 TXT 覆盖当前的角色设定？'))return;$('#charPrompt').value=text;toast('已导入为角色设定');}catch{toast('文件读取失败');}});
  $('#charExport').addEventListener('click',()=>{if(editChar&&!editChar.isNew){commitChar();exportPersona(editChar.obj);}});
  $('#charApiRow').addEventListener('click',()=>{commitChar();openScreen('apiPick');});
  $('#charDelete').addEventListener('click',()=>{if(!editChar||editChar.isNew)return;const id=editChar.obj.id;if(deleteChar(id)){editChar=null;backSettings();}});
  function renderApiPick(){
    const host=$('#apiPickList');host.innerHTML='';const cur=editChar?(editChar.obj.apiId||''):'';const d=defaultProfile();
    const rows=[{id:'',name:'跟随全局默认',sub:d?d.name+' · '+(d.model||'未填写模型'):''}].concat(data.apiProfiles.map(p=>({id:p.id,name:p.name,sub:p.model||'未填写模型'})));
    rows.forEach(r=>{
      const b=document.createElement('button');b.type='button';b.className='mask-item'+(cur===r.id?' on':'');
      const ic=document.createElement('span');ic.className='drawer-ico';ic.dataset.icon='api';
      const meta=document.createElement('span');meta.className='hero-meta';const n=document.createElement('b');n.textContent=r.name;const sm=document.createElement('small');sm.textContent=r.sub;meta.append(n,sm);
      const tag=document.createElement('span');tag.className='mask-tag';tag.textContent=cur===r.id?'使用中':'';
      b.append(ic,meta,tag);
      b.addEventListener('click',()=>{if(!editChar)return;editChar.obj.apiId=r.id;if(!editChar.isNew)save();renderApiPick();});
      host.append(b);
    });
    hydrateIcons(host);
  }
  // ===== data defaults =====
  const THEME_DEFAULT={leather:'black',homeBg:'#f5f5f5',paper:'#ffffff',dateFont:'serif',wallpaper:'',hideNote:false,chatBg:'#ffffff',bubbleAI:'#f0f0f0',bubbleUser:'#e6e6e6',shape:'round',fontSize:12,showAvatar:true,listStyle:'card',listAvatar:'round',font:'system',fontCustom:'',fontUrl:''};
  const DESK_KEYS=['leather','homeBg','paper','dateFont','wallpaper','hideNote'],CHAT_KEYS=['chatBg','bubbleAI','bubbleUser','shape','fontSize','showAvatar','listStyle'];
  const LEATHER={black:['#2b2c2c','#171818','#0d0e0e'],brown:['#4a3425','#33231a','#22160f'],navy:['#2c3a4d','#1d2735','#121a25'],green:['#2f4238','#1f2e26','#141f19']};
  const LEATHER_NAME={black:'墨黑',brown:'咖啡',navy:'午夜蓝',green:'松针绿'},SHAPE_NAME={round:'圆润',square:'方正',pill:'胶囊'};
  data.theme={...THEME_DEFAULT,...(data.theme||{})};
  data.user=(data.user&&Array.isArray(data.user.masks)&&data.user.masks.length)?data.user:{active:'m1',masks:[{id:'m1',maskName:'默认面具',name:'',age:'',desc:'',avatar:''}]};
  if(!data.user.masks.some(m=>m.id===data.user.active))data.user.active=data.user.masks[0].id;
  data.api={image:{url:'',model:'',size:'1024x1024',style:'',...((data.api||{}).image||{})},tts:{url:'',model:'',voice:'',speed:'1',format:'mp3',auto:false,...((data.api||{}).tts||{})}};
  data.community={on:false,username:'',nickname:'',bio:'',posts:[],...(data.community||{})};
  data.community.posts=Array.isArray(data.community.posts)?data.community.posts:[];
  data.equip={title:'',sign:'',frame:'',...(data.equip||{})};
  data.usage={total:0,since:Date.now(),days:{},...(data.usage||{})};data.usage.days||={};
  data.apiLog=Array.isArray(data.apiLog)?data.apiLog:[];
  data.sound={on:true,vol:.6,kind:'bell',...(data.sound||{})};
  data.tornDay=data.tornDay||'';
  data.memories=Array.isArray(data.memories)?data.memories:[];if(data.memoryOn===undefined)data.memoryOn=true;
  data.worldbooks=Array.isArray(data.worldbooks)?data.worldbooks:[];data.presets=Array.isArray(data.presets)?data.presets:[];if(typeof data.activePreset!=='string')data.activePreset='';if(typeof data.autoReply!=='boolean')data.autoReply=false;data.books=Array.isArray(data.books)?data.books:[];data.reader={fs:16,...(data.reader||{})};
  data.watch={url:'',title:'',...(data.watch||{})};data.music={urls:[],...(data.music||{})};data.music.urls||=[];
  data.lock=data.lock||null;data.health={days:{},goalWater:8,goalSleep:8,...(data.health||{})};data.health.days||={};
  data.wardrobe=Array.isArray(data.wardrobe)?data.wardrobe:[];data.customCss={on:true,desktop:'',chat:'',list:'',code:'',profiles:[],active:{desktop:'',chat:'',list:''},...(data.customCss||{})};data.customCss.profiles=Array.isArray(data.customCss.profiles)?data.customCss.profiles:[];data.customCss.active={desktop:'',chat:'',list:'',...(data.customCss.active||{})};
  if(!data.customCss.desktop&&!data.customCss.chat&&!data.customCss.list&&data.customCss.code){data.customCss.desktop=data.customCss.code;}
  ['desktop','chat','list'].forEach(k=>{const v=data.customCss[k];if(v&&/DEFAULT CSS/.test(v)&&!/DBD-CSS-V2/.test(v)){data.customCss.profiles.push({id:'css_old_'+k+'_'+Date.now(),area:k,name:'旧版初始代码（自动备份）',css:v,updated:Date.now()});data.customCss[k]='';}});
  if(data.customCss.chat)data.customCss.chat=data.customCss.chat.split('color:var(--msg-text);font-size:14px;line-height:1.5').join('color:var(--msg-text);font-size:16px;line-height:1.5');
  data.user.masks.forEach(m=>{m.bound=Array.isArray(m.bound)?m.bound:[];});
  data.settings={temperature:'0.8',topP:'',maxTokens:'',presence:'',frequency:'',context:'24',...data.settings};
  if(!Array.isArray(data.apiProfiles)||!data.apiProfiles.length){const s0=data.settings;data.apiProfiles=[{id:'default',name:'默认配置',url:s0.url||'',model:s0.model||'',temperature:s0.temperature??'0.8',topP:s0.topP??'',maxTokens:s0.maxTokens??'',presence:s0.presence??'',frequency:s0.frequency??'',context:s0.context||'24'}];data.apiDefault='default';}
  if(!data.apiProfiles.some(p=>p.id===data.apiDefault))data.apiDefault=data.apiProfiles[0].id;
  hydrateIcons();

  // ===== keys / user helpers =====
  const KEYNAMES={chat:'migratory_api_key',image:'migratory_img_key',tts:'migratory_tts_key'};
  function readKey(k){try{return (localStorage.getItem(KEYNAMES[k])||sessionStorage.getItem(KEYNAMES[k])||'').trim();}catch{return '';}}
  function writeKey(k,val,remember){try{localStorage.removeItem(KEYNAMES[k]);sessionStorage.removeItem(KEYNAMES[k]);if(val)(remember?localStorage:sessionStorage).setItem(KEYNAMES[k],val);}catch{}}
  function curUser(){const u=data.user;return u.masks.find(m=>m.id===u.active)||u.masks[0];}
  function maskFor(pid){return data.user.masks.find(m=>(m.bound||[]).includes(pid))||curUser();}
  function chatMask(){return maskFor(data.activePersona);}
  const FRAME_KEYS=['ink','bamboo','cloud','seal','koi'];
  function applyFrame(el,key){if(!el)return;FRAME_KEYS.forEach(k=>el.classList.remove('fr-'+k));if(key)el.classList.add('fr-'+key);}
  function userInfoText(pid){const m=maskFor(pid||data.activePersona);const p=[];const n=(m.name||'').trim(),d=(m.desc||'').trim();if(n)p.push('称呼：'+n);if(m.age)p.push('年龄：'+m.age);if(d)p.push('设定：'+d);return p.length?'\n\n【用户信息】\n'+p.join('\n'):'';}
  function setAvatarEl(el,m,fallback){el.innerHTML='';if(m&&m.avatar){const img=document.createElement('img');img.src=m.avatar;img.alt='';el.append(img);}else el.textContent=fallback;}
  function maskInitial(m){return ((m.name||m.maskName||'我').trim()||'我').slice(0,1);}
  function squareAvatar(file,size=256){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const img=new Image();img.onerror=rej;img.onload=()=>{const s=Math.min(img.width,img.height);const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,size,size);res(c.toDataURL('image/jpeg',.85));};img.src=r.result;};r.readAsDataURL(file);});}
  function numOrNull(v){return (v===''||v==null||isNaN(Number(v)))?null:Number(v);}
  function applyExtraParams(s,body){const p=numOrNull(s.topP);if(p!==null)body.top_p=p;const mt=numOrNull(s.maxTokens);if(mt!==null&&mt>0)body.max_tokens=Math.round(mt);const pp=numOrNull(s.presence);if(pp!==null)body.presence_penalty=pp;const fp=numOrNull(s.frequency);if(fp!==null)body.frequency_penalty=fp;}

  // ===== theme =====
  const FONT_STACKS={system:'',serif:'"Songti SC","STSong","Noto Serif SC","Source Han Serif SC",serif',kai:'"Kaiti SC","STKaiti","KaiTi","楷体",serif',round:'"Yuanti SC","Hiragino Sans GB","PingFang SC","Microsoft YaHei",sans-serif',mono:'ui-monospace,"SF Mono",Menlo,Consolas,monospace'};
  function fontStack(t){let s=FONT_STACKS[t.font]||'';if(t.font==='custom'&&(t.fontCustom||'').trim())s='"'+t.fontCustom.trim().replace(/"/g,'')+'",sans-serif';if(t.fontUrl&&/^(https?:|data:)/i.test(t.fontUrl))s='"DBDCustom"'+(s?','+s:',sans-serif');return s;}
  const LEAN={round:'8px',square:'0px',pill:'14px'};
  function applyTheme(){
    const t=data.theme,L=LEATHER[t.leather]||LEATHER.black;try{document.querySelector('meta[name=theme-color]').setAttribute('content',L[2]||'#171818');}catch(e){}
    const rad={round:['16px 16px 16px 4px','16px 16px 4px 16px'],square:['4px','4px'],pill:['22px','22px']}[t.shape]||['16px 16px 16px 4px','16px 16px 4px 16px'];
    const font=t.dateFont==='sans'?'-apple-system,"SF Pro Display","PingFang SC","Helvetica Neue",sans-serif':'"Bodoni 72",Didot,Georgia,"Times New Roman",serif';
    let css=`:root{--leather-hi:${L[0]};--leather-a:${L[1]};--leather-b:${L[2]}}
.app,#page-home{background-color:${t.homeBg}!important}
.tear-calendar,.persona-note{background:${t.paper}!important}
.calendar-date-number{font-family:${font}!important;${t.dateFont==='sans'?'font-weight:200!important;':''}}
:root{--home-bg:${t.homeBg};--paper-bg:${t.paper};--chat-bg:${t.chatBg};--bubble-ai:${t.bubbleAI};--bubble-user:${t.bubbleUser};--bubble-size:${t.fontSize}px;--bubble-lean:${LEAN[t.shape]||'8px'}}`;
    if(t.wallpaper)css+=`\n#page-home .home-screen{background-image:linear-gradient(rgba(255,255,255,.30),rgba(255,255,255,.30)),url("${t.wallpaper}")!important;background-size:cover!important;background-position:center!important}#page-home .home-calendar-screen,#page-home .home-app-screen{background-color:transparent!important}`;
    if(t.hideNote)css+='\n.persona-note{display:none!important}';
    if(t.listAvatar==='square')css+='\n.character-avatar{border-radius:12px!important}';
    {const stack=fontStack(t);if(t.fontUrl&&/^(https?:|data:)/i.test(t.fontUrl))css='@font-face{font-family:"DBDCustom";src:url("'+t.fontUrl.replace(/"/g,'')+'");font-display:swap}\n'+css;
     if(stack)css+='\nbody,button,input,textarea,select,.app{font-family:'+stack+'!important}';}
    if(!t.showAvatar)css+='\n.bubble-avatar{display:none!important}';
    if(t.listStyle==='compact')css+='\n.character-row{padding:8px 11px!important;border-radius:10px!important}.character-avatar{width:34px!important;height:34px!important;font-size:15px!important}.character-meta span{display:none!important}';
    if(t.listStyle==='minimal')css+='\n.character-row{border:0!important;border-bottom:1px solid #ececec!important;border-radius:0!important;background:transparent!important;padding:12px 2px!important}';
    let el=document.getElementById('themeStyle');if(!el){el=document.createElement('style');el.id='themeStyle';document.head.append(el);}el.textContent=css;
  }
  function fillLookForm(){const t=data.theme;$$('#leatherSwatches .swatch').forEach(b=>b.classList.toggle('on',b.dataset.leather===t.leather));$('#homeBg').value=t.homeBg;$('#paperBg').value=t.paper;$('#dateFont').value=t.dateFont;$('#hideNote').checked=!!t.hideNote;$('#chatBg').value=t.chatBg;$('#bubbleAI').value=t.bubbleAI;$('#bubbleUser').value=t.bubbleUser;$('#bubbleShape').value=t.shape;$('#chatFont').value=t.fontSize;$('#chatFontVal').textContent=t.fontSize+'px';$('#showAvatar').checked=!!t.showAvatar;$('#listStyle').value=t.listStyle;$('#listAvatar').value=t.listAvatar||'round';}
  [['#homeBg','homeBg'],['#paperBg','paper'],['#dateFont','dateFont'],['#hideNote','hideNote','check'],['#chatBg','chatBg'],['#bubbleAI','bubbleAI'],['#bubbleUser','bubbleUser'],['#bubbleShape','shape'],['#chatFont','fontSize','num'],['#showAvatar','showAvatar','check'],['#listStyle','listStyle'],['#listAvatar','listAvatar']].forEach(([sel,key,kind])=>{
    const h=()=>{const el=$(sel);data.theme[key]=kind==='check'?el.checked:kind==='num'?Number(el.value):el.value;if(key==='fontSize')$('#chatFontVal').textContent=el.value+'px';applyTheme();save();};
    $(sel).addEventListener('input',h);$(sel).addEventListener('change',h);
  });
  $$('#leatherSwatches .swatch').forEach(b=>b.addEventListener('click',()=>{data.theme.leather=b.dataset.leather;applyTheme();fillLookForm();save();}));
  $('#wallpaperPick').addEventListener('click',()=>$('#wallpaperInput').click());
  $('#wallpaperInput').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{data.theme.wallpaper=await compressImage(f);applyTheme();save();toast('壁纸已更换');}catch{toast('图片读取失败');}});
  $('#wallpaperClear').addEventListener('click',()=>{data.theme.wallpaper='';applyTheme();save();toast('已清除壁纸');});
  function resetKeys(keys,label){if(!confirm('恢复'+label+'默认外观？'))return;keys.forEach(k=>data.theme[k]=THEME_DEFAULT[k]);applyTheme();fillLookForm();save();toast('已恢复默认');}
  $('#resetDesk').addEventListener('click',()=>resetKeys(DESK_KEYS,'桌面'));
  $('#resetChat').addEventListener('click',()=>resetKeys(CHAT_KEYS,'聊天'));
  applyTheme();

  // ===== screen stack (full-screen drawers) =====
  const setStack=[];
  const screenEl=id=>$('#scr-'+id);
  function openScreen(id){
    const el=screenEl(id);if(!el||setStack.includes(id))return;
    {const lk=LOCK_SCREEN[id];if(lk&&lockedApp(lk)){showLock(lk);return;}}
    setStack.push(id);el.style.zIndex=String(200+setStack.length);el.setAttribute('aria-hidden','false');void el.offsetWidth;el.classList.add('open');
    try{history.pushState({set:id},'');}catch{}
    onEnter(id);
  }
  function closeTop(){
    const id=setStack.pop();if(!id)return;
    const el=screenEl(id);el.classList.remove('open');el.setAttribute('aria-hidden','true');setTimeout(()=>{if(!setStack.includes(id))el.style.zIndex='';},450);
    if(setStack.length)onEnter(setStack[setStack.length-1]);else{renderChat();renderCharacterList();syncHome();}
  }
  function commitScreen(id){if(id==='apiEdit')return saveApiEdit();if(id==='image')return saveImage();if(id==='tts')return saveTts();if(id==='charEdit')return commitChar();if(id==='wardEdit')return saveWard();return true;}
  function backSettings(){const id=setStack[setStack.length-1];if(!id)return;if(!commitScreen(id))return;if(history.state&&history.state.set)history.back();else closeTop();}
  function onPop(){if(setStack.length){try{commitScreen(setStack[setStack.length-1]);}catch{}closeTop();return;}goBack();}
  function openSettings(target){if(!setStack.length)openScreen('list');if(target&&target!=='list')openScreen(target);}
  function onEnter(id){
    if(id==='list')refreshList();
    if(id==='masks'){renderMaskList();fillMaskForm();}
    if(id==='community')renderCommunity();
    if(id==='api')renderApiList();
    if(id==='apiEdit')fillApiEdit();
    if(id==='image')fillImage();
    if(id==='tts')fillTts();
    if(id==='lookDesk'||id==='lookChat'||id==='lookList')fillLookForm();
    if(id==='charEdit')fillChar();
    if(id==='codex')renderCodex();
    if(id==='storage')fillStorage();
    if(id==='apilog')renderLog();
    if(id==='verify')fillVerify();
    if(id==='chatcfg')fillChatCfg();
    if(id==='chatTheme')fillChatTheme();
    if(id==='chatSound')renderSoundPick();
    if(id==='memory')renderMemory();
    if(id==='worldbook')renderWbList();
    if(id==='emoji')renderEmoji();
    if(id==='screenfit')fillFit();
    if(id==='looks')$('#splashOn').checked=data.splash!==false;
    setTimeout(()=>$$('#scr-'+id+' .css-editor').forEach(fitCss),60);
    if(id==='wbEdit')renderWbEdit();
    if(id==='presets')renderPrList();
    if(id==='presetEdit')renderPrEdit();
    if(id==='books')renderBooks();
    if(id==='reader'){renderReader();coRd.fillWho();}
    if(id==='watch'){fillWatch();coWt.fillWho();}
    if(id==='music'){renderMusic();coMu.fillWho();}
    if(id==='lock')fillLock();
    if(id==='health')fillHealth();
    if(id==='wardrobe')renderWardrobe();
    if(id==='wardEdit')fillWardEdit();
    if(id==='looks')refreshLooks();
    if(id==='lookFont')fillFont();
    if(id==='lookSound')fillSoundScreen();
    if(id==='lookCss')fillCss();
    if(id==='apiPick')renderApiPick();
  }
  $$('.set-back').forEach(b=>b.addEventListener('click',backSettings));
  $$('[data-open]').forEach(b=>b.addEventListener('click',()=>openScreen(b.dataset.open)));
  $$('[data-save]').forEach(b=>b.addEventListener('click',()=>{if(commitScreen(b.dataset.save)){toast('已保存');backSettings();}}));

  // ===== list screen =====
  function renderCommunityCard(){
    const c=data.community,host=$('#communityCard');host.innerHTML='';
    const av=document.createElement('span');av.className='hero-avatar';const meta=document.createElement('span');meta.className='hero-meta';
    const b=document.createElement('b'),sm=document.createElement('small');
    if(c.on){setAvatarEl(av,curUser(),maskInitial({name:c.nickname}));applyFrame(av,data.equip.frame);b.textContent=c.nickname||c.username;sm.textContent='@'+c.username+' · '+(c.bio||'本机旅人资料');}
    else{av.textContent='◌';b.textContent='登录社区';sm.textContent='用头像和昵称加入旅人们的广场';}
    meta.append(b,sm);const ch=document.createElement('span');ch.className='drawer-chev';ch.textContent='›';host.append(av,meta,ch);
  }
  function refreshList(){
    const m=curUser();setAvatarEl($('#heroAvatar'),m,maskInitial(m));
    $('#heroName').textContent=(m.name||'').trim()||'未设置姓名';
    $('#heroSub').textContent='面具 · '+(m.maskName||'默认')+(m.age?' · '+m.age+' 岁':'');
    renderCommunityCard();
    const s=data.settings,im=data.api.image,tt=data.api.tts;
    $('#sumMasks').textContent=data.user.masks.length+' 个面具';
    {const dp=defaultProfile();$('#sumApi').textContent=dp?(apiReady(dp)?dp.name+' · '+dp.model:dp.name+' · 未配置')+(data.apiProfiles.length>1?' 等 '+data.apiProfiles.length+' 套':''):'未配置';}
    $('#sumImage').textContent=im.model||(im.url?'已填写地址':'未配置');
    $('#sumTts').textContent=[tt.model,tt.voice].filter(Boolean).join(' · ')||(tt.url?'已填写地址':'未配置');
    
    
    applyFrame($('#heroAvatar'),data.equip.frame);$('#heroTitle').textContent=data.equip.title||'';$('#heroSign').textContent=data.equip.sign||'';
    $('#sumStorage').textContent=fmtB(localBytes())+' · 已用 '+fmtDur(data.usage.total);updateExtraSums();fitSummary();$('#sumLog').textContent='共 '+data.apiLog.length+' 条';
  }

  // ===== masks (live-saved) =====
  function renderMaskBind(){
    const host=$('#maskBindList');if(!host)return;host.innerHTML='';const cur=curUser();
    data.personas.forEach(p=>{
      const other=data.user.masks.find(m=>m.id!==cur.id&&(m.bound||[]).includes(p.id));
      const b=document.createElement('button');b.type='button';b.className='bind-chip'+((cur.bound||[]).includes(p.id)?' on':'');
      b.textContent=(p.name||'').trim()||'未命名角色';
      if(other){const s=document.createElement('small');s.textContent='已绑 '+(other.maskName||'其他面具');b.append(s);}
      b.addEventListener('click',()=>{
        cur.bound=cur.bound||[];
        if(cur.bound.includes(p.id))cur.bound=cur.bound.filter(x=>x!==p.id);
        else{data.user.masks.forEach(m=>{m.bound=(m.bound||[]).filter(x=>x!==p.id);});cur.bound.push(p.id);}
        save();renderMaskBind();renderMaskList();
      });
      host.append(b);
    });
  }
  function renderMaskList(){
    const host=$('#maskList');host.innerHTML='';
    data.user.masks.forEach(m=>{
      const b=document.createElement('button');b.type='button';b.className='mask-item'+(m.id===data.user.active?' on':'');
      const av=document.createElement('span');av.className='hero-avatar sm';setAvatarEl(av,m,maskInitial(m));
      const meta=document.createElement('span');meta.className='hero-meta';const n=document.createElement('b');n.textContent=(m.maskName||'').trim()||'未命名面具';
      const sm=document.createElement('small');sm.textContent=[(m.name||'').trim(),m.age?m.age+' 岁':'',(m.bound||[]).length?'绑定 '+m.bound.length+' 个角色':''].filter(Boolean).join(' · ')||'尚未填写';meta.append(n,sm);
      const tag=document.createElement('span');tag.className='mask-tag';tag.textContent=m.id===data.user.active?'使用中':'';
      b.append(av,meta,tag);b.addEventListener('click',()=>{data.user.active=m.id;save();renderMaskList();fillMaskForm();});host.append(b);
    });
  }
  function fillMaskForm(){const m=curUser();$('#maskName').value=m.maskName||'';$('#userName').value=m.name||'';$('#userAge').value=m.age||'';$('#userDesc').value=m.desc||'';setAvatarEl($('#userAvatarPreview'),m,maskInitial(m));applyFrame($('#userAvatarBtn'),data.equip.frame);renderMaskBind();}
  ['#maskName','#userName','#userAge','#userDesc'].forEach(s=>$(s).addEventListener('input',()=>{const m=curUser();m.maskName=$('#maskName').value;m.name=$('#userName').value;m.age=$('#userAge').value;m.desc=$('#userDesc').value;save();renderMaskList();if(!m.avatar)$('#userAvatarPreview').textContent=maskInitial(m);}));
  $('#maskNew').addEventListener('click',()=>{const m={id:'m'+Date.now(),maskName:'新面具',name:'',age:'',desc:'',avatar:'',bound:[]};data.user.masks.push(m);data.user.active=m.id;save();renderMaskList();fillMaskForm();$('#maskName').focus();$('#maskName').select();});
  $('#maskDelete').addEventListener('click',()=>{if(data.user.masks.length<=1){toast('至少保留一个面具');return;}if(!confirm('删除这个面具？'))return;const id=data.user.active;data.user.masks=data.user.masks.filter(m=>m.id!==id);data.user.active=data.user.masks[0].id;save();renderMaskList();fillMaskForm();toast('面具已删除');});
  $('#userAvatarBtn').addEventListener('click',()=>$('#userAvatarInput').click());
  $('#userAvatarInput').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{curUser().avatar=await squareAvatar(f);save();renderMaskList();fillMaskForm();}catch{toast('头像读取失败');}});

  // ===== community (local profile for now) =====
  function communityDate(ts){
    const d=new Date(ts||Date.now());
    return d.toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
  }
  function renderCommunityFeed(){
    const c=data.community,host=$('#cmFeed'),q=($('#cmSearch').value||'').trim().toLowerCase();
    host.innerHTML='';
    const posts=[...(c.posts||[])].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).filter(p=>!q||[p.text,p.author,p.tag].some(v=>String(v||'').toLowerCase().includes(q)));
    $('#cmFeedCount').textContent=(c.posts||[]).length+' 条动态';
    if(!posts.length){
      const empty=document.createElement('div');empty.className='cm-empty';
      empty.textContent=q?'没有找到相关动态。':'这里还很安静。写下第一条动态，留下今天的片段吧。';host.append(empty);return;
    }
    posts.forEach(p=>{
      const card=document.createElement('article');card.className='cm-post';card.dataset.postId=p.id;
      const head=document.createElement('div');head.className='cm-post-head';
      const avatar=document.createElement('span');avatar.className='cm-post-avatar';avatar.textContent=(p.author||'旅人').slice(0,1);
      const identity=document.createElement('div');identity.className='cm-post-identity';
      const author=document.createElement('b');author.textContent=p.author||'旅人';
      const meta=document.createElement('small');meta.textContent='@'+(p.username||'traveler')+' · '+communityDate(p.createdAt);
      identity.append(author,meta);head.append(avatar,identity);
      if(p.username===c.username){const del=document.createElement('button');del.type='button';del.className='cm-post-delete';del.dataset.postDelete=p.id;del.textContent='···';del.setAttribute('aria-label','删除动态');head.append(del);}
      const body=document.createElement('p');body.className='cm-post-body';body.textContent=p.text||'';
      card.append(head,body);
      if(p.tag){const tag=document.createElement('span');tag.className='cm-post-tag';tag.textContent='# '+p.tag;card.append(tag);}
      const actions=document.createElement('div');actions.className='cm-post-actions';
      const like=document.createElement('button');like.type='button';like.dataset.postLike=p.id;like.className='cm-post-action'+((p.likes||[]).includes(c.username)?' liked':'');like.textContent='♡ '+((p.likes||[]).length);
      const comments=document.createElement('span');comments.textContent='评论 '+((p.comments||[]).length);
      actions.append(like,comments);card.append(actions);
      const thread=document.createElement('div');thread.className='cm-comments';
      (p.comments||[]).forEach(cm=>{const line=document.createElement('p');line.className='cm-comment';const who=document.createElement('b');who.textContent=(cm.author||'旅人')+'：';const say=document.createElement('span');say.textContent=cm.text||'';line.append(who,say);thread.append(line);});
      const form=document.createElement('form');form.className='cm-comment-form';form.dataset.commentForm=p.id;
      const input=document.createElement('input');input.type='text';input.maxLength=180;input.placeholder='写一条评论…';input.setAttribute('aria-label','评论内容');
      const send=document.createElement('button');send.type='submit';send.textContent='发送';form.append(input,send);thread.append(form);card.append(thread);host.append(card);
    });
  }
  function renderCommunity(){
    const c=data.community,home=$('#communityHome');home.hidden=!c.on;$('#communityLogin').hidden=c.on;
    home.classList.toggle('community-home-active',c.on);
    $('#cmCharCount').textContent=data.personas.length;$('#cmPresetCount').textContent=data.presets.length;$('#cmMemoryCount').textContent=data.memories.length;
    if(c.on){setAvatarEl($('#cmAvatar'),curUser(),maskInitial({name:c.nickname||c.username}));$('#cmNick').textContent=c.nickname||c.username;$('#cmUser').textContent='@'+c.username;$('#cmBio').textContent=c.bio||data.equip.sign||'还没有写简介，先让这里留一片空白。';$('#cmTitle').textContent=data.equip.title||'';applyFrame($('#cmAvatar'),data.equip.frame);renderCommunityFeed();}
    else{$('#cmUsername').value=c.username||'';$('#cmNickname').value=c.nickname||(curUser().name||'').trim();}
  }
  $('#cmEditBio').addEventListener('click',()=>ask({title:'编辑个人简介',hint:'仅保存在当前浏览器，最多 120 字',value:data.community.bio||'',ok:'保存'},v=>{data.community.bio=v.slice(0,120);save();renderCommunity();renderCommunityCard();}));
  $('#cmPublish').addEventListener('click',()=>{
    const text=$('#cmPostText').value.trim(),tag=$('#cmPostTag').value.trim().replace(/^#\s*/,'').slice(0,20);
    if(!text){toast('先写点内容再发布');$('#cmPostText').focus();return;}
    data.community.posts.unshift({id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),username:data.community.username,author:data.community.nickname||data.community.username,text:text.slice(0,1000),tag,createdAt:Date.now(),likes:[],comments:[]});
    $('#cmPostText').value='';$('#cmPostTag').value='';save();renderCommunityFeed();toast('已发布到本机动态');
  });
  $('#cmSearch').addEventListener('input',renderCommunityFeed);
  $('#cmFeed').addEventListener('click',e=>{
    const like=e.target.closest('[data-post-like]'),del=e.target.closest('[data-post-delete]');
    if(like){const p=data.community.posts.find(x=>x.id===like.dataset.postLike);if(!p)return;p.likes=Array.isArray(p.likes)?p.likes:[];const i=p.likes.indexOf(data.community.username);if(i>=0)p.likes.splice(i,1);else p.likes.push(data.community.username);save();renderCommunityFeed();return;}
    if(del){const p=data.community.posts.find(x=>x.id===del.dataset.postDelete);if(!p||p.username!==data.community.username)return;if(!confirm('删除这条动态？'))return;data.community.posts=data.community.posts.filter(x=>x.id!==p.id);save();renderCommunityFeed();}
  });
  $('#cmFeed').addEventListener('submit',e=>{
    const form=e.target.closest('[data-comment-form]');if(!form)return;e.preventDefault();
    const input=form.querySelector('input'),text=input.value.trim();if(!text)return;
    const p=data.community.posts.find(x=>x.id===form.dataset.commentForm);if(!p)return;
    p.comments=Array.isArray(p.comments)?p.comments:[];p.comments.push({author:data.community.nickname||data.community.username,username:data.community.username,text:text.slice(0,180),createdAt:Date.now()});save();renderCommunityFeed();
  });
  $('#cmPresets').addEventListener('click',()=>openScreen('presets'));
  $('#cmMemories').addEventListener('click',()=>openScreen('memory'));
  $('#cmLogin').addEventListener('click',()=>{
    const u=$('#cmUsername').value.trim(),n=$('#cmNickname').value.trim();
    if(!/^[A-Za-z0-9_\u4e00-\u9fa5]{2,20}$/.test(u)){toast('用户名需为 2–20 位字母、数字、下划线或汉字');return;}
    if(!n){toast('请填写昵称');return;}
    data.community={...data.community,on:true,username:u,nickname:n};save();renderCommunity();toast('欢迎来到社区');
  });
  $('#cmLogout').addEventListener('click',()=>{if(!confirm('退出社区？本机保存的社区资料会保留。'))return;data.community.on=false;save();renderCommunity();});

  // ===== API profiles =====
  function profKeyName(id){return id==='default'?'migratory_api_key':'migratory_apik_'+id;}
  function readProfKey(id){try{const n=profKeyName(id);return (localStorage.getItem(n)||sessionStorage.getItem(n)||'').trim();}catch{return '';}}
  function writeProfKey(id,val,remember){try{const n=profKeyName(id);localStorage.removeItem(n);sessionStorage.removeItem(n);if(val)(remember?localStorage:sessionStorage).setItem(n,val);}catch{}}
  function profileById(id){return data.apiProfiles.find(p=>p.id===id);}
  function defaultProfile(){return profileById(data.apiDefault)||data.apiProfiles[0];}
  function resolveApi(p){return (p&&p.apiId&&profileById(p.apiId))||defaultProfile();}
  function chatConfig(){const p=activePersona(),prof=resolveApi(p);return {...prof,key:readProfKey(prof.id),prompt:p?(p.prompt||''):'',persona:p?p.name:''};}
  function apiReady(prof){return !!(prof&&prof.url&&prof.model&&readProfKey(prof.id));}
  let editApiId=null;
  function renderApiList(){
    $('#autoReply').checked=!!data.autoReply;
    const host=$('#apiProfileList');host.innerHTML='';
    data.apiProfiles.forEach(p=>{
      const b=document.createElement('button');b.type='button';b.className='mask-item'+(p.id===data.apiDefault?' on':'');
      const ic=document.createElement('span');ic.className='drawer-ico';ic.dataset.icon='api';
      const meta=document.createElement('span');meta.className='hero-meta';const n=document.createElement('b');n.textContent=p.name||'未命名配置';const sm=document.createElement('small');sm.textContent=(p.model||'未填写模型')+(apiReady(p)?'':' · 未配置完整');meta.append(n,sm);
      const tag=document.createElement('span');tag.className='mask-tag';tag.textContent=p.id===data.apiDefault?'默认':'';
      b.append(ic,meta,tag);b.addEventListener('click',()=>{editApiId=p.id;openScreen('apiEdit');});host.append(b);
    });
    hydrateIcons(host);$('#rememberKey').checked=!!data.settings.remember;
  }
  $('#apiNew').addEventListener('click',()=>{const p={id:'a'+Date.now(),name:'新配置',url:'',model:'',temperature:'0.8',topP:'',maxTokens:'',presence:'',frequency:'',context:'24'};data.apiProfiles.push(p);save();editApiId=p.id;openScreen('apiEdit');});
  $('#rememberKey').addEventListener('change',()=>{const r=$('#rememberKey').checked;data.settings.remember=r;data.apiProfiles.forEach(p=>{const v=readProfKey(p.id);if(v)writeProfKey(p.id,v,r);});['image','tts'].forEach(k=>{const v=readKey(k);if(v)writeKey(k,v,r);});save();});
  function updateApiState(){const p=profileById(editApiId);$('#apiState').textContent=(p&&p.url&&p.model&&readProfKey(p.id))?'API 已配置':'未配置';}
  function fillApiEdit(){
    const p=profileById(editApiId);if(!p)return;
    $('#apiName').value=p.name||'';$('#apiUrl').value=p.url||'';$('#apiModel').value=p.model||'';$('#apiKey').value=readProfKey(p.id);
    $('#apiTemperature').value=p.temperature??'0.8';$('#apiTopP').value=p.topP??'';$('#apiMaxTokens').value=p.maxTokens??'';$('#apiPresence').value=p.presence??'';$('#apiFrequency').value=p.frequency??'';$('#apiContext').value=p.context||'24';
    $('#apiVision').checked=!!p.vision;const isDef=p.id===data.apiDefault;$('#apiDefaultBtn').textContent=isDef?'当前是全局默认':'设为全局默认';$('#apiDefaultBtn').disabled=isDef;updateApiState();
  }
  function saveApiEdit(){
    const p=profileById(editApiId);if(!p)return true;
    const url=$('#apiUrl').value.trim();
    if(url&&!/^https?:\/\//i.test(url)){toast('接口地址需要以 http:// 或 https:// 开头');return false;}
    Object.assign(p,{name:$('#apiName').value.trim()||'未命名配置',url,model:$('#apiModel').value.trim(),temperature:$('#apiTemperature').value.trim(),topP:$('#apiTopP').value.trim(),maxTokens:$('#apiMaxTokens').value.trim(),presence:$('#apiPresence').value.trim(),frequency:$('#apiFrequency').value.trim(),context:$('#apiContext').value.trim()||'24',vision:$('#apiVision').checked});
    writeProfKey(p.id,$('#apiKey').value.trim(),!!data.settings.remember);save();return true;
  }
  $('#apiDefaultBtn').addEventListener('click',()=>{if(!saveApiEdit())return;data.apiDefault=editApiId;save();fillApiEdit();toast('已设为全局默认');});
  $('#apiDelete').addEventListener('click',()=>{
    if(data.apiProfiles.length<=1){toast('至少保留一套 API 配置');return;}
    if(!confirm('删除这套 API 配置？用到它的角色会改为跟随全局默认。'))return;
    const id=editApiId;data.apiProfiles=data.apiProfiles.filter(p=>p.id!==id);writeProfKey(id,'',false);
    data.personas.forEach(p=>{if(p.apiId===id)p.apiId='';});
    if(data.apiDefault===id)data.apiDefault=data.apiProfiles[0].id;
    editApiId=null;save();backSettings();toast('已删除');
  });
  function notice(title,text){$('#noticeTitle').textContent=title;$('#noticeText').textContent=text;openModal('noticeModal');}
  let modelCache=[];
  function renderModelList(){
    const q=$('#modelSearch').value.trim().toLowerCase(),host=$('#modelList');host.innerHTML='';
    const cur=$('#apiModel').value.trim();const list=modelCache.filter(m=>!q||m.toLowerCase().includes(q));
    $('#modelCount').textContent='共 '+modelCache.length+' 个模型'+(q?'，匹配 '+list.length+' 个':'');
    if(!list.length){host.innerHTML='<div class="empty-line">没有匹配的模型。</div>';return;}
    list.slice(0,300).forEach(m=>{const b=document.createElement('button');b.type='button';b.className='mask-item'+(m===cur?' on':'');const n=document.createElement('span');n.className='hero-meta';const bb=document.createElement('b');bb.textContent=m;bb.style.cssText='font-size:12px;word-break:break-all';n.append(bb);const tag=document.createElement('span');tag.className='mask-tag';tag.textContent=m===cur?'当前':'';b.append(n,tag);b.addEventListener('click',()=>{$('#apiModel').value=m;$('#apiModel').dispatchEvent(new Event('input',{bubbles:true}));closeModal('modelModal');toast('已选择 '+m);});host.append(b);});
  }
  $('#modelSearch').addEventListener('input',renderModelList);
  $('#fetchModels').addEventListener('click',async()=>{
    const url=$('#apiUrl').value.trim(),key=$('#apiKey').value.trim(),btn=$('#fetchModels');
    if(!url||!key){toast('请先填写接口地址和 API Key');return;}
    if(!/^https?:\/\//i.test(url)){toast('接口地址需要以 http:// 或 https:// 开头');return;}
    btn.disabled=true;btn.textContent='拉取中…';const ep=modelsEndpoint(url),t0=Date.now();
    try{
      let res;try{res=await fetch(ep,{headers:{'Authorization':'Bearer '+key}});}catch(e0){throw isNetErr(e0)?netError(ep,e0):e0;}
      const j=await res.json().catch(()=>null);
      if(!res.ok)throw new Error((j&&(j.error?.message||j.message))||('请求失败（HTTP '+res.status+'）'));
      let arr=Array.isArray(j)?j:(j&&(j.data||j.models||j.result))||[];
      const ids=[...new Set(arr.map(x=>typeof x==='string'?x:(x&&(x.id||x.name||x.model))).filter(Boolean).map(s=>String(s).replace(/^models\//,'')))].sort((a,b)=>a.localeCompare(b));
      if(!ids.length)throw new Error('接口返回了内容，但里面没有找到模型列表');
      modelCache=ids;$('#apiModelList').innerHTML=ids.slice(0,300).map(m=>'<option value="'+m.replace(/"/g,'&quot;')+'"></option>').join('');
      logApi({kind:'models',profile:$('#apiName').value.trim()||'未命名配置',model:'',ok:true,ms:Date.now()-t0,status:res.status});
      $('#modelSearch').value='';renderModelList();openModal('modelModal');
    }catch(err){
      logApi({kind:'models',profile:$('#apiName').value.trim()||'未命名配置',model:'',ok:false,ms:Date.now()-t0,status:0,err:String(err.message).slice(0,200)});
      if(err.code==='net')notice('拉取失败',err.message);else toast('拉取失败：'+err.message+'（这个服务也许不提供模型列表，可以手动填写）');
    }finally{btn.disabled=false;btn.textContent='拉取列表';}
  });
  async function testChatApi(){
    const url=$('#apiUrl').value.trim(),model=$('#apiModel').value.trim(),key=$('#apiKey').value.trim(),el=$('#apiState');
    if(!url||!model||!key){toast('请先填写地址、模型名称和 Key');return;}
    if(!/^https?:\/\//i.test(url)){toast('接口地址需要以 http:// 或 https:// 开头');return;}
    el.textContent='测试中…';const t0=Date.now(),pname=$('#apiName').value.trim()||'未命名配置';
    try{
      const ep=chatEndpoint(url);let res;try{res=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,messages:[{role:'user',content:'ping'}],max_tokens:5})});}catch(e0){throw isNetErr(e0)?netError(ep,e0):e0;}
      const p=await res.json().catch(()=>({}));
      if(!res.ok)throw Object.assign(new Error(p.error?.message||p.message||('HTTP '+res.status)),{status:res.status});
      logApi({kind:'test',profile:pname,model,ok:true,ms:Date.now()-t0,status:res.status,tokens:p.usage?.total_tokens||0});
      el.textContent='连接成功';toast('连接成功');
    }catch(err){
      logApi({kind:'test',profile:pname,model,ok:false,ms:Date.now()-t0,status:err.status||0,err:String(err.message).slice(0,200)});
      el.textContent='连接失败';if(err.code==='net')notice('连接失败',err.message);else toast('连接失败：'+err.message);
    }
  }
  $('#testChatApi').addEventListener('click',testChatApi);

  // ===== image / tts =====
  function fillImage(){const im=data.api.image;$('#imgUrl').value=im.url||'';$('#imgModel').value=im.model||'';$('#imgKey').value=readKey('image');$('#imgSize').value=im.size||'1024x1024';$('#imgStyle').value=im.style||'';}
  function saveImage(){const url=$('#imgUrl').value.trim();if(url&&!/^https?:\/\//i.test(url)){toast('接口地址需要以 http:// 或 https:// 开头');return false;}data.api.image={url,model:$('#imgModel').value.trim(),size:$('#imgSize').value,style:$('#imgStyle').value.trim()};writeKey('image',$('#imgKey').value.trim(),!!data.settings.remember);save();return true;}
  function fillTts(){const tt=data.api.tts;$('#ttsUrl').value=tt.url||'';$('#ttsModel').value=tt.model||'';$('#ttsKey').value=readKey('tts');$('#ttsVoice').value=tt.voice||'';$('#ttsSpeed').value=tt.speed||'';$('#ttsFormat').value=tt.format||'mp3';$('#ttsAuto').checked=!!tt.auto;}
  function saveTts(){const url=$('#ttsUrl').value.trim();if(url&&!/^https?:\/\//i.test(url)){toast('接口地址需要以 http:// 或 https:// 开头');return false;}data.api.tts={url,model:$('#ttsModel').value.trim(),voice:$('#ttsVoice').value.trim(),speed:$('#ttsSpeed').value.trim()||'1',format:$('#ttsFormat').value,auto:$('#ttsAuto').checked};writeKey('tts',$('#ttsKey').value.trim(),!!data.settings.remember);save();return true;}

  function loadSettings(){const s=data.settings;const ap=activePersona();if(ap){s.persona=ap.name;s.prompt=ap.prompt||s.prompt;}$('#personaName').textContent=s.persona||'栖迟';}
  $('#dockSettings').addEventListener('click',()=>openSettings());
  $('#chatSettings').addEventListener('click',()=>openScreen('chatcfg'));
  $('#dockLetters').addEventListener('click',()=>go('chatlist'));
  $('#dockEmoji').addEventListener('click',()=>openScreen('emoji'));
  $('#dockLooks').addEventListener('click',()=>openScreen('looks'));

  // Chat
  // ===== sounds =====
  const SOUND_KINDS=[['bell','铃音'],['wood','木鱼'],['bird','鸟鸣'],['drop','水滴'],['pop','轻响'],['none','静音']];
  const soundLabel=k=>k?((SOUND_KINDS.find(x=>x[0]===k)||[])[1]||k):'跟随全局设置';
  function playTone(kind,vol){
    const ctx=audioCtx();if(!ctx||!vol||kind==='none')return;const now=ctx.currentTime;
    const blip=(freq,start,dur,type,peak,endFreq)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(freq,now+start);if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,now+start+dur);g.gain.setValueAtTime(.0001,now+start);g.gain.exponentialRampToValueAtTime(Math.max(.0002,(peak||.25)*vol),now+start+.012);g.gain.exponentialRampToValueAtTime(.0001,now+start+dur);o.connect(g);g.connect(ctx.destination);o.start(now+start);o.stop(now+start+dur+.05);};
    if(kind==='bell'){blip(880,0,.9,'sine',.3);blip(1320,0,.6,'sine',.12);blip(1760,.01,.35,'sine',.06);}
    else if(kind==='wood'){blip(520,0,.12,'triangle',.4,300);blip(780,0,.06,'square',.05);}
    else if(kind==='bird'){blip(2100,0,.1,'sine',.18,2900);blip(2600,.13,.09,'sine',.16,3300);blip(2300,.26,.14,'sine',.14,3000);}
    else if(kind==='drop'){blip(900,0,.22,'sine',.35,320);}
    else{blip(660,0,.08,'sine',.3);blip(990,.07,.1,'sine',.2);}
  }
  function playMsgSound(p){const own=p&&p.sound;if(own){playTone(own,Number(data.sound.vol)||.6);return;}playTone(data.sound.kind,soundVol());}

  // ===== per-character chat theme =====
  const SHAPE_RAD={round:['16px 16px 16px 4px','16px 16px 4px 16px'],square:['4px','4px'],pill:['22px','22px']};
  if(!data.themeLocked){CHAT_KEYS.forEach(k=>data.theme[k]=THEME_DEFAULT[k]);data.theme.listAvatar=THEME_DEFAULT.listAvatar||'round';data.themeLocked=1;applyTheme();save();}
  function applyPersonaTheme(p){
    let el=document.getElementById('personaThemeStyle');if(!el){el=document.createElement('style');el.id='personaThemeStyle';}
    const c=p&&p.chatCss,safe=/[?&]safe\b/.test(location.search);
    el.textContent=(c&&c.on&&c.css&&!safe)?c.css:'';document.head.append(el);
  }

  // ===== generic ask modal =====
  let askCb=null;
  function ask(o,cb){$('#askTitle').textContent=o.title;$('#askHint').textContent=o.hint||'';$('#askText').value=o.value||'';$('#askOk').textContent=o.ok||'确定';askCb=cb;openModal('askModal');setTimeout(()=>{try{$('#askText').focus();}catch{}},60);}
  $('#askOk').addEventListener('click',()=>{const v=$('#askText').value.trim();if(!v){toast('先写点什么吧');return;}closeModal('askModal');const cb=askCb;askCb=null;if(cb)cb(v);});

  // ===== LLM / image API =====
  function chatEndpoint(url){
    let u=String(url||'').trim().replace(/\/+$/,'');if(!u)return u;
    if(/\/chat\/completions$/i.test(u))return u;
    if(/\/v\d+(beta)?$/i.test(u))return u+'/chat/completions';
    try{const x=new URL(u);if(x.pathname==='/'||x.pathname==='')return u+'/v1/chat/completions';}catch{}
    return u;
  }
  function modelsEndpoint(url){
    let u=String(url||'').trim().replace(/\/+$/,'');u=u.replace(/\/chat\/completions$/i,'').replace(/\/completions$/i,'');
    try{const x=new URL(u);if(x.pathname==='/'||x.pathname==='')u+='/v1';}catch{}
    return u+'/models';
  }
  const isNetErr=err=>err&&(err.name==='TypeError'||/failed to fetch|network request failed|load failed|networkerror/i.test(String(err.message)));
  function netError(url,err){
    let host=url;try{const x=new URL(url);host=x.origin+x.pathname;}catch{}
    return Object.assign(new Error('没有连上接口，请求没有到达服务器（'+(err&&err.message||'网络错误')+'）。\n实际请求的地址：'+host+'\n常见原因：\n① 地址不对：应该填到 …/v1/chat/completions，或者只填到 …/v1\n② 服务端没有允许跨域（CORS），浏览器直接拦截了\n③ 页面是 https，接口却是 http\n④ 网络或代理问题\n可以到 设置 → API 设置 → 编辑，点“测试连接”看详细情况。'),{code:'net'});
  }
  async function llm(messages,o={}){
    const persona=o.persona||null,prof=resolveApi(persona),key=prof?readProfKey(prof.id):'';
    if(!(prof&&prof.url&&prof.model&&key))throw Object.assign(new Error('还没有配置 API，请到 设置 → API 设置 里填写。'),{code:'noapi'});
    const body={model:prof.model,messages,temperature:Math.max(0,Math.min(2,o.temperature??numOrNull(prof.temperature)??((o.kind||'chat')==='chat'?numOrNull((activePreset()||{}).temperature):null)??0.8))};
    applyExtraParams(prof,body);
    if((o.kind||'chat')==='chat'){const pr=activePreset();if(pr){[['top_p','top_p'],['presence_penalty','presence_penalty'],['frequency_penalty','frequency_penalty'],['max_tokens','openai_max_tokens']].forEach(([k,pk])=>{const x=numOrNull(pr[pk]);if(x!==null&&body[k]===undefined&&(k!=='max_tokens'||x>0))body[k]=k==='max_tokens'?Math.round(x):x;});}}
    if(o.maxTokens)body.max_tokens=o.maxTokens;
    const t0=Date.now();let status=0;
    try{
      const ep=chatEndpoint(prof.url);let res;try{res=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify(body)});}catch(e0){throw isNetErr(e0)?netError(ep,e0):e0;}
      status=res.status;const payload=await res.json().catch(()=>({}));
      if(!res.ok)throw new Error(payload.error?.message||payload.message||`请求失败（HTTP ${res.status}）`);
      const msg0=payload.choices?.[0]?.message||{};const ans=msg0.content;if(!ans)throw new Error('接口没有返回 choices[0].message.content，请确认接口格式。');
      let text=Array.isArray(ans)?ans.map(x=>x.text||'').join(''):String(ans);
      let think=msg0.reasoning_content??msg0.reasoning??'';
      if(!think&&Array.isArray(msg0.reasoning_details))think=msg0.reasoning_details.map(x=>x.text||x.summary||'').join('\n');
      if(Array.isArray(think))think=think.map(x=>x.text||'').join('');think=String(think||'');
      {const tm=text.match(/<(think|thinking|thought)>([\s\S]*?)<\/\1>/i);if(tm){think=(think?think+'\n':'')+tm[2].trim();text=text.replace(tm[0],'').trim();}}
      logApi({kind:o.kind||'chat',profile:prof.name,model:prof.model,ok:true,ms:Date.now()-t0,status,tokens:payload.usage?.total_tokens||0,who:o.who||''});
      return {text,think:think.trim(),usage:payload.usage};
    }catch(err){logApi({kind:o.kind||'chat',profile:prof.name,model:prof.model,ok:false,ms:Date.now()-t0,status,err:String(err.message).slice(0,200),who:o.who||''});throw err;}
  }
  function extractJson(s){const m=String(s).match(/[\[{][\s\S]*[\]}]/);if(!m)return null;try{return JSON.parse(m[0]);}catch{return null;}}
  function shrinkSrc(src,max,q){return new Promise(res=>{const img=new Image();img.crossOrigin='anonymous';img.onerror=()=>res(null);img.onload=()=>{try{const sc=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q));}catch{res(null);}};img.src=src;});}
  function shrinkFile(file,max,q){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>shrinkSrc(r.result,max,q).then(v=>v?res(v):rej(new Error('bad image')));r.readAsDataURL(file);});}
  async function genImage(prompt,o={}){
    const im=data.api.image,key=readKey('image');
    if(!(im.url&&im.model&&key))throw Object.assign(new Error('还没有配置生图 API，请到 设置 → 生图 API 里填写。'),{code:'noapi'});
    const t0=Date.now();let status=0;const full=(im.style?im.style+'，':'')+prompt;
    try{
      const res=await fetch(im.url.replace(/\/$/,''),{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model:im.model,prompt:full,size:im.size||'1024x1024',n:1})});
      status=res.status;const payload=await res.json().catch(()=>({}));
      if(!res.ok)throw new Error(payload.error?.message||payload.message||`请求失败（HTTP ${res.status}）`);
      const item=payload.data&&payload.data[0];let src='';
      if(item&&item.b64_json)src='data:image/png;base64,'+item.b64_json;else if(item&&item.url)src=item.url;else throw new Error('接口没有返回图片。');
      const small=await shrinkSrc(src,o.max||768,.8);
      logApi({kind:o.kind||'image',profile:'生图',model:im.model,ok:true,ms:Date.now()-t0,status,who:o.who||''});
      return small||src;
    }catch(err){logApi({kind:o.kind||'image',profile:'生图',model:im.model,ok:false,ms:Date.now()-t0,status,err:String(err.message).slice(0,200),who:o.who||''});throw err;}
  }

  // ===== memory text for the prompt =====
  function memoryText(pid){
    if(data.memoryOn===false)return '';
    const list=data.memories.filter(m=>!m.personaId||m.personaId===pid);if(!list.length)return '';
    const pick=list.slice().sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||b.time-a.time).slice(0,40).sort((a,b)=>a.time-b.time);
    return '\n\n【关于用户的记忆（请自然地运用，不要逐条复述）】\n'+pick.map(m=>'- '+m.text).join('\n');
  }
  function composeSystem(p){
    let s=(p.prompt||'').trim()||('你是'+pname(p)+'。');
    {const wi=worldInfoFor(p);if(wi.before)s=wi.before+'\n\n'+s;if(wi.after)s+='\n\n'+wi.after;}
    s+=userInfoText(p.id)+memoryText(p.id);
    s+=bilingualText(p)+textImgText(p);
    return s;
  }
  function toApiMsg(m,prof){
    if(m.type==='sticker')return m.role==='user'?{role:'user',content:'[表情包：'+m.content+']'}:{role:'assistant',content:'【表情：'+m.content+'】'};
    if(m.type==='image'&&m.role==='user'){
      if(prof&&prof.vision&&String(m.data||'').startsWith('data:'))return {role:'user',content:[{type:'text',text:m.content||'（发来一张图片）'},{type:'image_url',image_url:{url:m.data}}]};
      return {role:'user',content:'（用户发来一张图片）'};
    }
    if(m.type==='image')return {role:'assistant',content:'【画了一张图：'+(m.prompt||'')+'】'};
    if(m.type==='textimg')return {role:'user',content:'【图：'+m.content+'】'};
    if(m.trans)return {role:'assistant',content:m.content+'\n===\n'+m.trans};
    return {role:m.role==='assistant'?'assistant':'user',content:m.content};
  }
  function buildMessages(p){
    const prof=resolveApi(p),n=Math.max(2,Math.round(numOrNull(prof&&prof.context)||24));
    const hist=p.chat.slice(-n).map(m=>toApiMsg(m,prof)),pr=activePreset();
    if(pr)return buildPresetMessages(p,pr,hist);
    return [{role:'system',content:composeSystem(p)},...hist];
  }
  function parseReply(text,p,think){
    let content=String(text||'').trim(),trans='';
    if(p.bilingual&&p.bilingual.on){const parts=content.split(/\n?\s*={3,}\s*\n?/);if(parts.length>=2){content=parts[0].trim();trans=parts.slice(1).join('\n').trim();}}
    const m={role:'assistant',content,time:Date.now()};if(trans)m.trans=trans;if(think&&String(think).trim())m.think=String(think).trim();return m;
  }

  // ===== chat rendering =====
  function renderChat(){
    const ap=activePersona();if(!ap)return;ap.chat||=[];data.chat=ap.chat;
    $('#personaName').textContent=pname(ap);personaAvatar($('.chat-head .avatar'),ap);$('#typingIndicator').textContent=pname(ap)+'正在整理思绪……';
    applyPersonaTheme(ap);toggleMore(false);
    const host=$('#chatMessages');host.innerHTML='<div class="day-divider">— 今天 · 一封新信 —</div>';
    ap.chat.forEach(m=>appendMessage(m,false,false));host.scrollTop=host.scrollHeight;
  }
  function textImgCard(text){const c=document.createElement('div');c.className='textimg-card';c.textContent=text;return c;}
  function renderRich(el,text){
    text=String(text||'');const re=/【图[：:]([^】]+)】/g;let last=0,mt,any=false;
    while((mt=re.exec(text))){any=true;const before=text.slice(last,mt.index).replace(/^\n+|\n+$/g,'');if(before)el.append(document.createTextNode(before));el.append(textImgCard(mt[1]));last=re.lastIndex;}
    const rest=any?text.slice(last).replace(/^\n+/,''):text.slice(last);if(rest)el.append(document.createTextNode(rest));
  }
  function appendMessage(m,scroll=true,fresh=false){
    const host=$('#chatMessages'),user=m.role==='user',p=activePersona();
    const wrap=document.createElement('div');wrap.className='message'+(user?' user':'');
    const av=document.createElement('div');av.className='bubble-avatar';
    if(user){const um=chatMask();setAvatarEl(av,um,maskInitial(um));applyFrame(av,data.equip.frame);}else personaAvatar(av,p);
    const w=document.createElement('div');w.className='bubble-wrap';
    const name=document.createElement('div');name.className='bubble-name';name.textContent=user?((chatMask().name||'').trim()||'你'):pname(p);
    const bubble=document.createElement('div');bubble.className='bubble';
    if(m.type==='image'){
      bubble.classList.add('media');const img=document.createElement('img');img.className='chat-img';img.src=m.data;img.alt='';img.addEventListener('click',e=>{e.stopPropagation();openLightbox(m.data,m.prompt||'');});bubble.append(img);
      if(m.gen&&m.prompt){const c=document.createElement('div');c.className='img-cap';c.textContent=m.prompt;bubble.append(c);}
    }else if(m.type==='sticker'){bubble.classList.add('media','sticker');const si=document.createElement('img');si.className='chat-sticker';si.referrerPolicy='no-referrer';si.alt=m.content||'表情包';si.src=m.data;si.addEventListener('error',()=>{bubble.classList.remove('media','sticker');bubble.textContent='[表情包：'+(m.content||'')+']';});si.addEventListener('click',e=>{e.stopPropagation();openLightbox(m.data,m.content||'');});bubble.append(si);}
    else if(m.type==='textimg'){bubble.classList.add('media');bubble.append(textImgCard(m.content));}
    else renderRich(bubble,m.content);
    if(m.trans){
      const tr=document.createElement('div');tr.className='trans'+((p&&p.bilingual&&p.bilingual.mode)==='auto'?' open':'');tr.textContent=m.trans;
      const tg=document.createElement('button');tg.type='button';tg.className='trans-toggle';tg.textContent='译';tg.addEventListener('click',e=>{e.stopPropagation();tr.classList.toggle('open');});
      bubble.append(tg,tr);
    }
    const time=document.createElement('div');time.className='message-time';time.textContent=new Date(m.time||Date.now()).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
    const acts=document.createElement('div');acts.className='msg-actions';
    const cp=document.createElement('button');cp.type='button';cp.textContent='复制';cp.addEventListener('click',e=>{e.stopPropagation();try{navigator.clipboard.writeText(m.content||m.prompt||'');toast('已复制');}catch{toast('复制失败');}wrap.classList.remove('show-actions');});
    const dl=document.createElement('button');dl.type='button';dl.textContent='删除';dl.addEventListener('click',e=>{e.stopPropagation();const arr=activePersona().chat,i=arr.indexOf(m);if(i>=0){arr.splice(i,1);save();}wrap.remove();});
    acts.append(cp,dl);
    bubble.addEventListener('click',()=>{const was=wrap.classList.contains('show-actions');$$('.message.show-actions').forEach(x=>x.classList.remove('show-actions'));if(!was)wrap.classList.add('show-actions');});
    if(m.think&&!user){const tb=document.createElement('button');tb.type='button';tb.className='think-bird';tb.innerHTML='<span data-icon="bird"></span><span>思考</span><span class="tb-chev">›</span>';const tbody=document.createElement('div');tbody.className='think-body';tbody.textContent=m.think;tb.addEventListener('click',e=>{e.stopPropagation();tb.classList.toggle('open');tbody.classList.toggle('open');});w.append(name,tb,tbody,bubble,time,acts);hydrateIcons(tb);}
    else w.append(name,bubble,time,acts);
    wrap.append(av,w);host.append(wrap);if(scroll)host.scrollTop=host.scrollHeight;
    if(fresh&&!user)playMsgSound(p);
  }
  function pushMsg(p,m,fresh){p.chat.push(m);if(p.id===data.activePersona){data.chat=p.chat;if($('#page-chat').classList.contains('active'))appendMessage(m,true,fresh);}save();}
  let chatBusy=false;
  function setBusy(on,text){chatBusy=on;const ty=$('#typingIndicator');if(text)ty.textContent=text;ty.style.display=on?'block':'none';refreshReply();}
  function refreshReply(){const b=$('#replyChat');if(!b)return;const p=activePersona(),last=(p.chat||[]).slice(-1)[0];b.classList.toggle('pending',!!last&&last.role==='user');b.disabled=chatBusy;}
  function clearErr(){$$('.message.err').forEach(e=>e.remove());}
  function showErr(err,p){
    clearErr();const host=$('#chatMessages');const wrap=document.createElement('div');wrap.className='message err';
    const w=document.createElement('div');w.className='bubble-wrap';const b=document.createElement('div');b.className='bubble';b.textContent=err.code==='noapi'?'还没有配置 API，所以没有回复。\n请到 设置 → API 设置 里填写接口地址、模型和密钥，再点重试。':'这封信暂时没有送达。\n'+err.message+(err.code==='net'?'':'\n请检查接口地址、模型名称、密钥和服务端的跨域（CORS）设置。');
    const rt=document.createElement('button');rt.type='button';rt.className='retry-btn';rt.textContent='重试';rt.addEventListener('click',()=>replyTo(p));b.append(rt);w.append(b);wrap.append(w);host.append(wrap);host.scrollTop=host.scrollHeight;toast('API 请求失败');
  }
  async function replyTo(p){
    if(chatBusy)return;setBusy(true,pname(p)+'正在整理思绪……');clearErr();
    try{
      const out=await llm(buildMessages(p),{persona:p,kind:'chat',who:pname(p)});
      pushReply(p,parseReply(out.text,p,out.think));
    }catch(err){
      if(p.id===data.activePersona)showErr(err,p);
    }finally{setBusy(false);}
  }
  async function sendChat(){
    const input=$('#chatInput'),text=input.value.trim();if(!text)return;
    input.value='';input.style.height='auto';const p=activePersona();
    pushMsg(p,{role:'user',content:text,time:Date.now()},false);refreshReply();
    if(data.autoReply&&!chatBusy)await replyTo(p);
  }
  $('#autoReply').addEventListener('change',()=>{data.autoReply=$('#autoReply').checked;save();toast(data.autoReply?'发送后会自动请求 API':'发送只会放进聊天，点右边的小鸟才请求 API');});
  $('#sendChat').addEventListener('click',sendChat);
  $('#replyChat').addEventListener('click',()=>{if(chatBusy)return;const p=activePersona();if(!(p.chat||[]).length){toast('先发一条消息，再请 TA 回复');return;}replyTo(p);});
  new MutationObserver(()=>refreshReply()).observe($('#chatMessages'),{childList:true});
  $('#chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendChat();}});
  $('#chatInput').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,100)+'px';});
  $('#chatMessages').addEventListener('click',e=>{if(e.target.id==='chatMessages')toggleMore(false);});

  // ===== chat "more" menu =====
  function toggleMore(force){const s=$('#moreSheet');const open=force!==undefined?force:!s.classList.contains('open');s.classList.toggle('open',open);s.setAttribute('aria-hidden',String(!open));$('#chatMore').classList.toggle('open',open);if(open){const m=$('#chatMessages');if(m)setTimeout(()=>{m.scrollTop=m.scrollHeight;},30);}}
  $('#chatMore').addEventListener('click',()=>toggleMore());
  $$('[data-more]').forEach(b=>b.addEventListener('click',()=>{toggleMore(false);moreAction(b.dataset.more);}));
  async function regenerate(){
    const p=activePersona(),arr=p.chat;if(chatBusy)return;
    while(arr.length&&arr[arr.length-1].role==='assistant'&&!arr[arr.length-1].opening)arr.pop();
    if(!arr.length||arr[arr.length-1].role!=='user'){renderChat();toast('现在没有可以重新生成的回复');return;}
    save();renderChat();await replyTo(p);
  }
  async function genChatImage(prompt){
    const p=activePersona();if(chatBusy)return;setBusy(true,'正在作画……');
    try{
      const src=await genImage(prompt,{kind:'image',who:pname(p)});
      pushMsg(p,{role:'assistant',type:'image',gen:true,prompt,content:'',data:src,time:Date.now()},true);
      data.photos.push({id:Date.now()+Math.random(),data:src,name:prompt.slice(0,24),prompt,source:'chat',personaId:p.id,date:dateKey(new Date())});save();toast('已生成，并收进相册');
    }catch(err){toast(err.code==='noapi'?err.message:'生成失败：'+err.message);}
    finally{setBusy(false);}
  }
  async function sendTextImg(text){const p=activePersona();pushMsg(p,{role:'user',type:'textimg',content:text,time:Date.now()},false);await replyTo(p);}
  function moreAction(a){
    if(a==='call'||a==='video'||a==='couple')return toast('筹备中，敬请期待');
    if(a==='regen')return regenerate();
    if(a==='photo')return $('#chatImgInput').click();
    if(a==='gen')return ask({title:'生成图片',hint:'描述想要的画面。会调用一次生图 API，生成后自动收进相册。',ok:'生成'},genChatImage);
    if(a==='textimg')return ask({title:'文字图',hint:'用文字描述一张“照片”，会以图片卡片的样子发给 TA。',ok:'发送'},sendTextImg);
    if(a==='emoji')return openStickerPicker();
    if(a==='memory')return openMemoryFor(data.activePersona);
  }
  $('#chatImgInput').addEventListener('change',async e=>{
    const f=e.target.files?.[0];e.target.value='';if(!f)return;const p=activePersona();
    try{const d=await shrinkFile(f,720,.72);pushMsg(p,{role:'user',type:'image',content:'',data:d,time:Date.now()},false);await replyTo(p);}catch{toast('图片读取失败');}
  });

  // ===== verification screen =====
  let verifyPid=null,verifyMode='user';
  function openVerify(pid){verifyPid=pid;verifyMode='user';$('#verifyText').value='';openScreen('verify');}
  function syncVerifyMode(){
    $$('[data-vmode]').forEach(b=>b.classList.toggle('on',b.dataset.vmode===verifyMode));
    $('#verifyLabel').textContent=verifyMode==='user'?'你想对 TA 说的验证信息':'想让 TA 说什么（大意即可，可以留空，TA 会按自己的口吻写）';
  }
  function fillVerify(){const p=personaById(verifyPid);if(!p)return;personaAvatar($('#verifyAvatar'),p);$('#verifyName').textContent=pname(p);syncVerifyMode();}
  $$('[data-vmode]').forEach(b=>b.addEventListener('click',()=>{verifyMode=b.dataset.vmode;syncVerifyMode();}));
  function leaveVerifyToChat(){closeTop();go('chat');}
  $('#verifySkip').addEventListener('click',leaveVerifyToChat);
  $('#verifySend').addEventListener('click',async()=>{
    const p=personaById(verifyPid);if(!p)return;const text=$('#verifyText').value.trim();
    if(verifyMode==='user'){
      if(!text){toast('先写下你想说的验证信息');return;}
      leaveVerifyToChat();pushMsg(p,{role:'user',content:text,time:Date.now()},false);await replyTo(p);return;
    }
    leaveVerifyToChat();
    if(chatBusy)return;setBusy(true,pname(p)+'正在写第一句话……');
    try{
      const msgs=[{role:'system',content:composeSystem(p)},{role:'user',content:'（这是你们的第一次对话。请你以角色的口吻，主动向用户发送第一条验证信息，就像加好友时附上的那句话。'+(text?'用户希望的大意：'+text:'')+'）'}];
      const out=await llm(msgs,{persona:p,kind:'verify',who:pname(p)});pushMsg(p,parseReply(out.text,p,out.think),true);
    }catch(err){toast(err.code==='noapi'?'需要先配置 API，才能让 TA 先开口。已为你直接进入聊天。':'生成失败：'+err.message);}
    finally{setBusy(false);}
  });

  // ===== chat config screen =====
  const LANGS=['英语','日语','韩语','法语','德语','西班牙语','俄语','意大利语'];
  function fillChatCfg(){
    const p=activePersona();if(!p)return;p.account||={username:'',nickname:'',bio:''};p.bilingual||={on:false,lang:'英语',mode:'tap'};
    personaAvatar($('#ccAvatarPreview'),p);$('#ccNick').value=p.account.nickname||'';$('#ccUser').value=p.account.username||'';$('#ccBio').value=p.account.bio||'';
    $('#sumCcApi').textContent=charApiLabel(p);$('#sumCcTheme').textContent=(p.chatCss&&p.chatCss.on)?'使用单独 CSS':'跟随全局设置';$('#sumCcSound').textContent=soundLabel(p.sound);$('#sumCcClear').textContent=(p.chat||[]).length+' 条消息';
    $('#ccTextImg').checked=p.textImg!==false;
    const b=p.bilingual;$('#bilOn').checked=!!b.on;$('#bilOpts').hidden=!b.on;const known=LANGS.includes(b.lang);$('#bilLang').value=known?b.lang:'custom';$('#bilLangCustom').hidden=known;$('#bilLangCustom').value=known?'':(b.lang||'');$('#bilMode').value=b.mode||'tap';
  }
  [['#ccNick','nickname'],['#ccUser','username'],['#ccBio','bio']].forEach(([s,k])=>$(s).addEventListener('input',()=>{const p=activePersona();p.account=p.account||{};p.account[k]=$(s).value;save();}));
  $('#ccTextImg').addEventListener('change',()=>{activePersona().textImg=$('#ccTextImg').checked;save();});
  function saveBil(){const p=activePersona();p.bilingual=p.bilingual||{on:false,lang:'英语',mode:'tap'};const sel=$('#bilLang').value;p.bilingual.on=$('#bilOn').checked;p.bilingual.lang=sel==='custom'?($('#bilLangCustom').value.trim()||'英语'):sel;p.bilingual.mode=$('#bilMode').value;$('#bilOpts').hidden=!p.bilingual.on;$('#bilLangCustom').hidden=sel!=='custom';save();}
  ['#bilOn','#bilLang','#bilMode'].forEach(s=>$(s).addEventListener('change',saveBil));$('#bilLangCustom').addEventListener('input',saveBil);
  $('#ccAvatarBtn').addEventListener('click',()=>$('#ccAvatarInput').click());
  $('#ccAvatarInput').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const p=activePersona();p.avatar=await squareAvatar(f);personaAvatar($('#ccAvatarPreview'),p);save();renderChat();}catch{toast('头像读取失败');}});
  $('#ccApiRow').addEventListener('click',()=>{editChar={obj:activePersona(),isNew:false};openScreen('apiPick');});
  $('#ccEdit').addEventListener('click',()=>openCharEdit(data.activePersona));
  $('#ccClear').addEventListener('click',()=>{
    const p=activePersona();if(!(p.chat||[]).length){toast('聊天记录已经是空的');return;}
    if(!confirm('清空和「'+pname(p)+'」的全部聊天记录？这个操作不能撤销。'))return;
    p.chat=(p.opening||'').trim()?[{role:'assistant',content:p.opening,time:Date.now(),opening:true}]:[];data.chat=p.chat;save();renderChat();fillChatCfg();toast('已清空');
  });
  $('#ccGen').addEventListener('click',async()=>{
    const p=activePersona();const btn=$('#ccGen');if(btn.disabled)return;btn.disabled=true;btn.textContent='生成中…';
    try{
      const out=await llm([{role:'system',content:'你是角色资料生成助手。只输出 JSON，不要输出其他文字。'},{role:'user',content:'根据下面的角色设定，为这个角色生成一个社交账号资料。输出格式：{"username":"3-16位英文字母、数字或下划线","nickname":"昵称，不超过10个字","bio":"个人简介，不超过60个字，用角色自己的口吻"}\n\n角色名：'+pname(p)+'\n角色设定：'+(p.prompt||'（暂无设定）').slice(0,2000)}],{persona:p,kind:'profile',maxTokens:400,who:pname(p)});
      const j=extractJson(out.text);if(!j||Array.isArray(j))throw new Error('返回的内容不是有效的 JSON');
      p.account={username:String(j.username||'').replace(/[^\w]/g,'').slice(0,24),nickname:String(j.nickname||'').slice(0,20),bio:String(j.bio||'').slice(0,120)};save();fillChatCfg();toast('已生成，可以继续手动修改');
    }catch(err){toast(err.code==='noapi'?err.message:'生成失败：'+err.message);}
    finally{btn.disabled=false;btn.textContent='AI 生成';}
  });

  // per-character chat theme screen
  function ptCfg(p){if(!p.chatCss||typeof p.chatCss!=='object')p.chatCss={on:false,css:'',name:'',pid:''};return p.chatCss;}
  function ptProfilesRender(){const sel=$('#ptProfiles'),c=ptCfg(activePersona());sel.innerHTML='<option value="">选择已保存方案</option>';data.customCss.profiles.filter(x=>x.area==='chat').forEach(x=>{const o=document.createElement('option');o.value=x.id;o.textContent=x.name;sel.append(o);});sel.value=c.pid||'';}
  function fillChatTheme(){const p=activePersona(),c=ptCfg(p);$('#ptOn').checked=!!c.on;$('#ptCss').value=c.css||data.customCss.chat||DEFAULT_CSS.chat;$('#ptName').value=c.name||'';ptProfilesRender();fitCss($('#ptCss'));}
  function ptApply(msg){const p=activePersona(),c=ptCfg(p);c.css=$('#ptCss').value;c.name=$('#ptName').value.trim();c.on=true;$('#ptOn').checked=true;applyPersonaTheme(p);save();if(msg)toast(msg);}
  $('#ptOn').addEventListener('change',()=>{const p=activePersona(),c=ptCfg(p);c.on=$('#ptOn').checked;if(c.on&&!c.css)c.css=$('#ptCss').value;applyPersonaTheme(p);save();});
  $('#ptCss').addEventListener('input',()=>{ptCfg(activePersona()).css=$('#ptCss').value;});
  $('#ptApply').addEventListener('click',()=>ptApply('已应用并保存，只影响这个角色'));
  $('#ptCopy').addEventListener('click',()=>{try{navigator.clipboard.writeText($('#ptCss').value);toast('CSS 已复制');}catch{$('#ptCss').select();toast('请手动复制');}});
  $('#ptSave').addEventListener('click',()=>{const n=$('#ptName').value.trim();if(!n){toast('请先填写方案名称');$('#ptName').focus();return;}const id='css_'+Date.now();data.customCss.profiles=data.customCss.profiles.filter(x=>!(x.area==='chat'&&x.name===n));data.customCss.profiles.push({id,area:'chat',name:n,css:$('#ptCss').value,updatedAt:Date.now()});ptCfg(activePersona()).pid=id;save();ptProfilesRender();cssProfilesRender('chat');toast('已保存方案');});
  $('#ptProfiles').addEventListener('change',()=>{const x=data.customCss.profiles.find(y=>y.id===$('#ptProfiles').value&&y.area==='chat');if(!x)return;$('#ptCss').value=x.css;$('#ptName').value=x.name;ptCfg(activePersona()).pid=x.id;fitCss($('#ptCss'));ptApply('已切换为「'+x.name+'」');});
  $('#ptExport').addEventListener('click',()=>{const n=$('#ptName').value.trim()||(activePersona().name+'的聊天美化');cssFileDownload({type:'appearance-css',area:'chat',name:n,css:$('#ptCss').value},n);toast('已导出 .dbd 美化文件');});
  $('#ptImport').addEventListener('click',()=>$('#ptFile').click());
  $('#ptFile').addEventListener('change',e=>{
    const f=e.target.files?.[0];e.target.value='';if(!f)return;const fr=new FileReader();
    fr.onload=()=>{try{
      let css=String(fr.result||'').replace(/^\uFEFF/,''),name=f.name.replace(/\.[^.]+$/,'');
      if(/^\s*\{/.test(css)){const o=JSON.parse(css);if(o.format!=='DAYBYDAY_CSS'||o.type!=='appearance-css'||typeof o.css!=='string')throw Error('不是美化文件');if(o.area!=='chat')throw Error('这是「'+({desktop:'桌面',list:'聊天列表'})[o.area]+'」的美化，不能用在聊天页');css=o.css;name=o.name||name;}
      if(!css.trim())throw Error('文件是空的');
      const id='css_'+Date.now();data.customCss.profiles.push({id,area:'chat',name,css,updatedAt:Date.now()});const c=ptCfg(activePersona());c.pid=id;$('#ptCss').value=css;$('#ptName').value=name;fitCss($('#ptCss'));ptProfilesRender();cssProfilesRender('chat');ptApply('已导入并应用：'+name);
    }catch(err){toast('导入失败：'+err.message);}};fr.readAsText(f);
  });
  $('#ptReset').addEventListener('click',()=>{if(!confirm('取消这个角色的单独 CSS，回到跟随全局？这份代码会被清空，建议先“保存为我的方案”。'))return;const p=activePersona();p.chatCss={on:false,css:'',name:'',pid:''};applyPersonaTheme(p);save();fillChatTheme();toast('已取消单独设置');});
  // per-character sound screen
  function renderSoundPick(){
    const host=$('#soundPickList');host.innerHTML='';const p=activePersona(),cur=p.sound||'';
    [['','跟随全局设置'],...SOUND_KINDS].forEach(([k,name])=>{
      const b=document.createElement('button');b.type='button';b.className='mask-item'+(cur===k?' on':'');
      const ic=document.createElement('span');ic.className='drawer-ico';ic.dataset.icon='tts';const meta=document.createElement('span');meta.className='hero-meta';const n=document.createElement('b');n.textContent=name;meta.append(n);
      const tag=document.createElement('span');tag.className='mask-tag';tag.textContent=cur===k?'使用中':'';b.append(ic,meta,tag);
      b.addEventListener('click',()=>{p.sound=k;save();playTone(k||data.sound.kind,Math.max(soundVol(),.5));renderSoundPick();});host.append(b);
    });hydrateIcons(host);
  }

  // ===== memory library (鸿爪) =====
  let memFilter='all';
  function openMemoryFor(pid){memFilter=pid||'all';openScreen('memory');}
  $('#appMemory').addEventListener('click',()=>openMemoryFor('all'));
  $('#memOn').addEventListener('change',()=>{data.memoryOn=$('#memOn').checked;save();});
  function memScope(m){return m.personaId?(pname(personaById(m.personaId))||'角色'):'通用';}
  function renderMemory(){
    $('#memOn').checked=data.memoryOn!==false;
    const chips=$('#memFilter');chips.innerHTML='';
    [['all','全部'],['common','通用'],...data.personas.map(p=>[p.id,pname(p)])].forEach(([id,label])=>{const b=document.createElement('button');b.type='button';b.className='bind-chip'+(memFilter===id?' on':'');b.textContent=label;b.addEventListener('click',()=>{memFilter=id;renderMemory();});chips.append(b);});
    const host=$('#memList');host.innerHTML='';
    const list=data.memories.filter(m=>memFilter==='all'||(memFilter==='common'?!m.personaId:m.personaId===memFilter)).sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||b.time-a.time);
    if(!list.length){host.innerHTML='<div class="empty-line">还没有记忆。<br>可以手动写一条，或者让 TA 整理最近的对话。</div>';return;}
    list.forEach(m=>{
      const it=document.createElement('div');it.className='mem-item'+(m.pinned?' pinned':'');
      const body=document.createElement('div');body.className='mem-text';body.textContent=m.text;const meta=document.createElement('div');meta.className='mem-meta';meta.textContent=memScope(m)+' · '+fmtShort(dateKey(new Date(m.time)))+(m.pinned?' · 置顶':'');body.append(meta);
      const btns=document.createElement('div');btns.className='mem-btns';
      const pin=document.createElement('button');pin.type='button';pin.textContent=m.pinned?'取消置顶':'置顶';pin.addEventListener('click',()=>{m.pinned=!m.pinned;save();renderMemory();});
      const ed=document.createElement('button');ed.type='button';ed.textContent='编辑';ed.addEventListener('click',()=>ask({title:'编辑记忆',value:m.text,ok:'保存'},v=>{m.text=v;save();renderMemory();}));
      const del=document.createElement('button');del.type='button';del.textContent='删除';del.addEventListener('click',()=>{data.memories=data.memories.filter(x=>x.id!==m.id);save();renderMemory();});
      btns.append(pin,ed,del);it.append(body,btns);host.append(it);
    });
  }
  function memTarget(){return (memFilter!=='all'&&memFilter!=='common')?memFilter:'';}
  $('#memAdd').addEventListener('click',()=>ask({title:'新增记忆',hint:'一句话就好，例如：喜欢在雨天喝热可可。',ok:'加入记忆库'},v=>{data.memories.push({id:'mm'+Date.now()+Math.random().toString(36).slice(2,5),personaId:memTarget(),text:v,pinned:false,time:Date.now()});save();renderMemory();}));
  $('#memSummarize').addEventListener('click',async()=>{
    const p=memTarget()?personaById(memTarget()):activePersona();const btn=$('#memSummarize');if(btn.disabled)return;
    const recent=(p.chat||[]).filter(m=>m.content||m.type).slice(-40);if(recent.length<2){toast('这个角色的聊天还太少，先聊一会儿吧');return;}
    btn.disabled=true;btn.textContent='整理中…';
    try{
      const transcript=recent.map(m=>(m.role==='user'?'用户':pname(p))+'：'+(m.type==='image'?'[图片]':m.content)).join('\n');
      const out=await llm([{role:'system',content:'你是记忆整理助手。'},{role:'user',content:'请从下面的对话里提取值得长期记住的、关于用户的事实、偏好、约定和重要事件。每条一句话，不超过 20 条，不要重复，不要编造。只输出 JSON 字符串数组，不要输出其他文字。\n\n'+transcript}],{persona:p,kind:'memory',maxTokens:900,who:pname(p)});
      const arr=extractJson(out.text);if(!Array.isArray(arr))throw new Error('返回的内容不是有效的 JSON 数组');
      const have=new Set(data.memories.map(m=>m.text));const cands=arr.map(x=>String(x).trim()).filter(x=>x&&!have.has(x)).slice(0,20);
      renderCandidates(cands,p.id);if(!cands.length)toast('没有发现新的记忆');
    }catch(err){toast(err.code==='noapi'?err.message:'整理失败：'+err.message);}
    finally{btn.disabled=false;btn.textContent='让 TA 整理最近对话';}
  });
  function renderCandidates(cands,pid){
    const host=$('#memCand');host.innerHTML='';if(!cands.length)return;
    const head=document.createElement('div');head.className='set-label';head.innerHTML='<span>候选记忆 · 点“加入”收下</span><button type="button" class="mini-btn">全部加入</button>';
    head.querySelector('button').addEventListener('click',()=>{cands.forEach(v=>data.memories.push({id:'mm'+Date.now()+Math.random().toString(36).slice(2,6),personaId:pid,text:v,pinned:false,time:Date.now()}));save();host.innerHTML='';renderMemory();toast('已加入 '+cands.length+' 条');});host.append(head);
    cands.forEach(v=>{const it=document.createElement('div');it.className='mem-item';const body=document.createElement('div');body.className='mem-text';body.textContent=v;const btns=document.createElement('div');btns.className='mem-btns';
      const add=document.createElement('button');add.type='button';add.textContent='加入';add.addEventListener('click',()=>{data.memories.push({id:'mm'+Date.now()+Math.random().toString(36).slice(2,6),personaId:pid,text:v,pinned:false,time:Date.now()});save();it.remove();renderMemory();});
      const no=document.createElement('button');no.type='button';no.textContent='忽略';no.addEventListener('click',()=>it.remove());btns.append(add,no);it.append(body,btns);host.append(it);});
  }

  // Fishing — ink pond
  const REWARDS=[
    {kind:'title',name:'池畔闲人',rarity:'常见',w:20,desc:'路过池边，驻足片刻。'},
    {kind:'title',name:'听雨客',rarity:'常见',w:18,desc:'喜欢在雨声里发呆的人。'},
    {kind:'title',name:'一苇渡江',rarity:'少见',w:9,desc:'轻轻一叶，便过了岸。'},
    {kind:'title',name:'鱼乐知者',rarity:'稀有',w:5,desc:'懂得鱼之乐的人。'},
    {kind:'title',name:'锦鲤附体',rarity:'传说',w:1,desc:'今天的好运，都在你这边。'},
    {kind:'sign',name:'水深鱼自安',rarity:'常见',w:20,desc:'一句签名，写在你的名字下面。'},
    {kind:'sign',name:'今日宜垂钓',rarity:'常见',w:18,desc:'万事不急，先去池边。'},
    {kind:'sign',name:'一池墨，半盏茶',rarity:'少见',w:9,desc:'日子很慢，刚刚好。'},
    {kind:'sign',name:'风过无痕，我来过',rarity:'稀有',w:5,desc:'留一句话给以后的自己。'},
    {kind:'frame',name:'墨线框',rarity:'常见',w:12,frame:'ink',desc:'一圈利落的墨线。'},
    {kind:'frame',name:'竹影框',rarity:'少见',w:8,frame:'bamboo',desc:'像竹影落在头像边上。'},
    {kind:'frame',name:'祥云框',rarity:'稀有',w:4,frame:'cloud',desc:'云纹一圈，轻盈得很。'},
    {kind:'frame',name:'朱印框',rarity:'珍稀',w:2,frame:'seal',desc:'盖了印的头像，格外郑重。'},
    {kind:'frame',name:'锦鲤框',rarity:'传说',w:1,frame:'koi',desc:'一圈红色的锦鲤光泽。'},
    {kind:'gift',name:'一份小小心意',rarity:'常见',w:8,desc:'可复制的社区福利小礼物。',giftText:'🎁 一份小小心意，愿你今天也有好心情。'}
  ];
  const TYPE_NAME={title:'头衔',sign:'签名',frame:'头像框',gift:'小礼物'};
  let fishBusy=false,fishAnims=[];
  function fishCap(){return data.tornDay===dateKey(new Date())?3:2;}
  function pondHintText(){return data.fishLeft>0?'轻点渔网，捞起锦鲤':(data.tornDay===dateKey(new Date())?'今日渔网已收，明日再来':'今日渔网已收，撕去昨日日历还能再捞一次');}
  function resetFishDay(){const k=dateKey(new Date());if(data.fishDay!==k){data.fishDay=k;data.fishLeft=2+(data.tornDay===k?1:0);save();}}
  function pickReward(){let n=Math.random()*REWARDS.reduce((a,r)=>a+r.w,0);for(const r of REWARDS){n-=r.w;if(n<=0)return r;}return REWARDS[0];}
  function fillRewardArt(el,item){
    el.innerHTML='';const k=item.kind;
    if(k==='title'||k==='sign'){const s=document.createElement('span');s.className=k==='title'?'art-title':'art-sign';s.textContent=item.name;el.append(s);}
    else if(k==='gift'){const s=document.createElement('span');s.textContent='🎁';s.style.fontSize='28px';el.append(s);}
    else if(k==='frame'){const box=document.createElement('span');box.className='frame-box';const ring=document.createElement('span');ring.className='frame-ring frame-'+(item.frame||'ink');const inn=document.createElement('span');inn.className='frame-in';const m=curUser();setAvatarEl(inn,m,maskInitial(m));ring.append(inn);box.append(ring);el.append(box);}
    else{const s=document.createElement('span');s.className='ico';s.dataset.icon='koi';el.append(s);hydrateIcons(el);}
  }
  function resetPond(){
    fishAnims.forEach(a=>{try{a.cancel();}catch{}});fishAnims=[];
    ['#netWrap','#koiWrap'].forEach(s=>{const el=$(s);if(el)el.style.transform='';});
    const sw=$('#koiSway');if(sw)sw.style.animationPlayState='';
    $('#dropG').innerHTML='';$('#rippleG').innerHTML='';
    $('#catchResult').classList.remove('show');fishBusy=false;$('#pondCard').classList.remove('busy');
  }
  function renderFish(){
    resetFishDay();resetPond();
    $('#baitChip').textContent='今日 '+data.fishLeft+' / '+fishCap();
    $('#pondCard').classList.toggle('spent',data.fishLeft<=0);
    $('#pondHint').textContent=pondHintText();
    const host=$('#recentCatchStrip');host.innerHTML='';const recent=data.catches.slice(-8).reverse();
    if(!recent.length){host.innerHTML='<div class="empty" style="width:100%">还没有收获。<br>池里的锦鲤正等着你。</div>';return;}
    recent.forEach(c=>{const el=document.createElement('div');el.className='collection-chip';const k=document.createElement('span');k.className='chip-kind';k.textContent=TYPE_NAME[c.kind]||'旧藏';const b=document.createElement('b');b.textContent=c.name;const r=document.createElement('span');r.textContent=c.rarity||'';el.append(k,b,r);host.append(el);});
  }
  function animate(el,frames,opts){const a=el.animate(frames,{fill:'forwards',...opts});fishAnims.push(a);return a.finished.catch(()=>{});}
  function svgRipple(x,y){const g=$('#rippleG');const e=document.createElementNS('http://www.w3.org/2000/svg','ellipse');e.setAttribute('cx',x);e.setAttribute('cy',y);e.setAttribute('rx',14);e.setAttribute('ry',6);e.setAttribute('fill','none');e.setAttribute('stroke','#6c6c68');e.setAttribute('stroke-width','1.2');e.style.transformBox='fill-box';e.style.transformOrigin='center';g.append(e);const a=e.animate([{transform:'scale(.4)',opacity:.8},{transform:'scale(3)',opacity:0}],{duration:900,easing:'ease-out'});fishAnims.push(a);a.finished.then(()=>e.remove()).catch(()=>{});}
  function svgDrips(cx,cy){const g=$('#dropG');for(let i=0;i<6;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',cx-28+i*11+(Math.random()*6-3));c.setAttribute('cy',cy);c.setAttribute('r',1.8+Math.random()*1.2);c.setAttribute('fill','#555');g.append(c);const a=c.animate([{transform:'translateY(0)',opacity:.9},{transform:'translateY('+(70+Math.random()*50)+'px)',opacity:0}],{duration:700+Math.random()*400,delay:i*70,easing:'ease-in'});fishAnims.push(a);a.finished.then(()=>c.remove()).catch(()=>{});}}
  async function scoopKoi(){
    if(fishBusy)return;resetFishDay();
    if(data.fishLeft<=0){toast(data.tornDay===dateKey(new Date())?'今天的渔网已经收起，明天再来':'渔网收起了，回桌面撕一页日历可以再捞一次');return;}
    fishBusy=true;$('#pondCard').classList.add('busy');$('#catchResult').classList.remove('show');$('#pondHint').textContent='……';
    const net=$('#netWrap'),koi=$('#koiWrap');$('#koiSway').style.animationPlayState='paused';
    const dx=-66,dy=-58;
    await animate(net,[{transform:'translate(0px,0px)'},{transform:`translate(${dx}px,${dy}px)`}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)'});
    svgRipple(182,250);
    const lift=[{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx}px,${dy-70}px)`}];
    svgDrips(182+dx*0+0,196);
    await Promise.all([animate(net,lift,{duration:950,easing:'cubic-bezier(.3,0,.2,1)'}),animate(koi,[{transform:'translate(0px,0px)'},{transform:'translate(0px,-70px)'}],{duration:950,easing:'cubic-bezier(.3,0,.2,1)'})]);
    const r=pickReward();data.fishLeft--;
    data.catches.push({id:Date.now()+Math.random(),kind:r.kind,name:r.name,rarity:r.rarity,desc:r.desc,giftText:r.giftText||'',frame:r.frame||'',date:dateKey(new Date()),time:Date.now()});save();
    $('#rewardType').textContent=TYPE_NAME[r.kind];$('#resultName').textContent=r.name;$('#resultDesc').textContent=r.rarity+' · '+r.desc;fillRewardArt($('#rewardArt'),r);
    $('#catchResult').classList.add('show');$('#baitChip').textContent='今日 '+data.fishLeft+' / '+fishCap();
    $('#pondHint').textContent='锦鲤留下了一份心意';
    const rc=$('#recentCatchStrip');if(rc){renderFishStrip();}
    syncHome();
  }
  function renderFishStrip(){const host=$('#recentCatchStrip');host.innerHTML='';data.catches.slice(-8).reverse().forEach(c=>{const el=document.createElement('div');el.className='collection-chip';const k=document.createElement('span');k.className='chip-kind';k.textContent=TYPE_NAME[c.kind]||'旧藏';const b=document.createElement('b');b.textContent=c.name;const r=document.createElement('span');r.textContent=c.rarity||'';el.append(k,b,r);host.append(el);});}
  async function releaseKoi(){
    if(!fishBusy)return;const net=$('#netWrap'),koi=$('#koiWrap');$('#catchResult').classList.remove('show');
    const dx=-66,dy=-58;
    await Promise.all([animate(net,[{transform:`translate(${dx}px,${dy-70}px)`},{transform:'translate(0px,0px)'}],{duration:850,easing:'cubic-bezier(.4,0,.2,1)'}),animate(koi,[{transform:'translate(0px,-70px)'},{transform:'translate(0px,0px)'}],{duration:700,easing:'cubic-bezier(.5,0,.8,.5)'})]);
    svgRipple(182,252);svgRipple(182,252);
    fishAnims.forEach(a=>{try{a.cancel();}catch{}});fishAnims=[];net.style.transform='';koi.style.transform='';
    $('#koiSway').style.animationPlayState='';$('#pondCard').classList.remove('busy');fishBusy=false;
    $('#pondCard').classList.toggle('spent',data.fishLeft<=0);
    $('#pondHint').textContent=pondHintText();
  }
  $('#netWrap').addEventListener('click',scoopKoi);
  $('#netWrap').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();scoopKoi();}});
  $('#rewardClose').addEventListener('click',releaseKoi);
  // Album
  $$('[data-album-filter]').forEach(b=>b.addEventListener('click',()=>{activeAlbum=b.dataset.albumFilter;renderAlbum();}));$('#uploadShortcut').addEventListener('click',()=>$('#photoInput').click());
  $('#photoInput').addEventListener('change',async e=>{const files=[...e.target.files||[]];for(const file of files.slice(0,8)){if(!file.type.startsWith('image/'))continue;try{const dataUrl=await compressImage(file);data.photos.push({id:Date.now()+Math.random(),data:dataUrl,name:file.name.replace(/\.[^.]+$/,'').slice(0,35)||'某个瞬间',date:dateKey(new Date())});}catch{toast('有一张照片没有成功读取');}}save();renderAlbum();syncHome();e.target.value='';if(files.length)toast('照片已经放进相册');});
  function compressImage(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{const max=1200,scale=Math.min(1,max/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.76));};img.src=reader.result;};reader.readAsDataURL(file);});}
  // ===== tear-off calendar (on the home screen) =====
  let _ac=null;
  function audioCtx(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;_ac=_ac||new AC();if(_ac.state==='suspended')_ac.resume();return _ac;}catch{return null;}}
  function soundVol(){return data.sound.on?Number(data.sound.vol)||0:0;}
  function playTearSound(){
    const ctx=audioCtx();if(!ctx||soundVol()<=0)return;
    const dur=.34,n=Math.floor(ctx.sampleRate*dur),buf=ctx.createBuffer(1,n,ctx.sampleRate),ch=buf.getChannelData(0);
    for(let i=0;i<n;i++){const env=Math.pow(Math.sin(Math.PI*i/n),.7);const crackle=Math.random()>.82?1.6:.55;ch[i]=(Math.random()*2-1)*env*crackle*(.7+.3*Math.sin(i/55));}
    const src=ctx.createBufferSource();src.buffer=buf;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2800;bp.Q.value=.6;
    const g=ctx.createGain();g.gain.value=.32*soundVol();src.connect(bp);bp.connect(g);g.connect(ctx.destination);src.start();
  }
  function raggedPoints(n,min,amp){const pts=[];for(let i=0;i<=n;i++){const x=(i/n*100).toFixed(2);const y=(min+Math.random()*amp).toFixed(1);pts.push([x,y]);}return pts;}
  function sheetClip(){const top=raggedPoints(36,0,9).map(([x,y])=>`${x}% ${y}px`);return `polygon(${top.join(',')},100% 100%,0 100%)`;}
  function stubClip(){const bot=raggedPoints(36,4,8).reverse().map(([x,y])=>`${x}% ${y}px`);return `polygon(0 0,100% 0,${bot.join(',')})`;}
  function tearCalendar(){
    const key=dateKey(new Date());
    if(data.tornDay===key){toast('今天的日历已经撕过了');return;}
    const cal=$('#tearCalendar'),rect=cal.getBoundingClientRect();
    resetFishDay();data.tornDay=key;data.fishLeft=(data.fishLeft||0)+1;save();
    const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let fly=null;
    if(!reduce){
      fly=document.createElement('div');fly.className='tear-fly';
      Object.assign(fly.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
      const clone=cal.cloneNode(true);clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));clone.classList.remove('is-torn');
      clone.style.cssText='width:100%;height:100%;margin:0;flex:none;clip-path:'+sheetClip();
      fly.append(clone);document.body.append(fly);
    }
    $('#tearStub').dataset.clip='';
    renderDesktopCalendar();playTearSound();
    if(fly){
      const a=fly.animate([
        {transform:'translate(0,0) rotate(0deg)',opacity:1,offset:0},
        {transform:'translate(0,2px) rotate(-.8deg)',opacity:1,offset:.12},
        {transform:'translate(3px,-3px) rotate(-3deg)',opacity:1,offset:.26},
        {transform:'translate(6px,-9px) rotate(-7deg)',opacity:1,offset:.42},
        {transform:'translate(-10px,34px) rotate(-12deg)',opacity:1,offset:.6},
        {transform:'translate(-62px,270px) rotate(-26deg)',opacity:1,offset:.86},
        {transform:'translate(-92px,430px) rotate(-35deg)',opacity:0,offset:1}
      ],{duration:1150,easing:'linear',fill:'forwards'});
      const done=()=>fly.remove();a.finished.then(done).catch(done);
    }
    toast('撕去了昨天，锦鲤池多了一次机会');
  }
  $('#openTear').addEventListener('click',tearCalendar);
  $('#tearCalendar .calendar-date-center').addEventListener('click',()=>{if(data.tornDay!==dateKey(new Date()))tearCalendar();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){save();return;}resetFishDay();renderDesktopCalendar();if($('#page-fish').classList.contains('active'))renderFish();});

  // ===== usage time =====
  let lastTick=Date.now(),tickN=0;
  setInterval(()=>{
    const now=Date.now();if(document.hidden){lastTick=now;return;}
    const dt=Math.min(30,(now-lastTick)/1000);lastTick=now;const k=dateKey(new Date());
    data.usage.total+=dt;data.usage.days[k]=(data.usage.days[k]||0)+dt;
    const keys=Object.keys(data.usage.days);if(keys.length>120){keys.sort();keys.slice(0,keys.length-120).forEach(x=>delete data.usage.days[x]);}
    if(++tickN%6===0)save();
  },10000);
  const fmtB=b=>b<1024?Math.round(b)+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB';
  const fmtDur=s=>{s=Math.round(s);if(s<60)return s+' 秒';const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' 小时 '+m+' 分':m+' 分钟';};
  function localBytes(){try{let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=(k.length+(localStorage.getItem(k)||'').length)*2;}return n;}catch{return 0;}}
  const sz=v=>v==null?0:JSON.stringify(v).length*2;
  function fillStorage(){
    const todayK=dateKey(new Date());let week=0;for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);week+=data.usage.days[dateKey(d)]||0;}
    $('#useToday').textContent=fmtDur(data.usage.days[todayK]||0);$('#useWeek').textContent=fmtDur(week);$('#useTotal').textContent=fmtDur(data.usage.total);
    const total=localBytes(),QUOTA=5*1048576;
    $('#storeUsed').textContent='已用 '+fmtB(total);$('#storeQuota').textContent='上限约 5 MB';$('#storeBar').style.width=Math.min(100,total/QUOTA*100).toFixed(1)+'%';
    const parts=[['角色与聊天',sz(data.personas)],['相册',sz(data.photos)],['衣橱',sz(data.wardrobe)],['记忆库',sz(data.memories)],['书与媒体',sz(data.books)],['API 日志',sz(data.apiLog)]];
    const known=parts.reduce((a,p)=>a+p[1],0);parts.push(['其他设置与记录',Math.max(0,total-known)]);
    const host=$('#storeBreak');host.innerHTML='';
    parts.filter(p=>p[1]>0).forEach(([name,b])=>{const row=document.createElement('div');row.className='store-row';row.innerHTML='<div class="store-line"><span></span><span></span></div><div class="bar"><i></i></div>';row.querySelectorAll('span')[0].textContent=name;row.querySelectorAll('span')[1].textContent=fmtB(b);row.querySelector('i').style.width=Math.max(1,Math.min(100,b/Math.max(1,total)*100)).toFixed(1)+'%';row.classList.add('tap');row.addEventListener('click',()=>storeInfo(name,b));host.append(row);});
    $('#storeNote').textContent=total>QUOTA*.8?'快满了：建议先导出备份，再删掉一些相册照片或旧聊天。':'浏览器本地存储通常有 5 MB 左右的上限，图片是最占空间的部分。';
    if(navigator.storage&&navigator.storage.estimate){navigator.storage.estimate().then(e=>{if(e&&e.usage!=null)$('#storeNote').textContent+=' 这个网站在浏览器中的总占用约 '+fmtB(e.usage)+'。';}).catch(()=>{});}
  }
  function downloadBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1800);}
  function backupEnvelope(){return {format:'DAYBYDAY_BACKUP',app:'day-by-day',version:2,exportedAt:Date.now(),data:{...data,chat:undefined}};}
  async function makeBackupPng(pack,title){
    const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=800;const c=canvas.getContext('2d');
    c.fillStyle='#eeeae3';c.fillRect(0,0,1200,800);c.fillStyle='#171717';c.fillRect(0,0,1200,112);
    c.fillStyle='#fff';c.font='bold 48px Georgia,serif';c.fillText('DAY BY DAY',72,72);
    c.fillStyle='#222';c.font='36px Georgia,serif';c.fillText(title||'Personal Archive',72,230);
    c.fillStyle='#777';c.font='22px sans-serif';c.fillText('A quiet place for everything you keep.',72,290);
    c.strokeStyle='#c8c1b7';c.lineWidth=2;c.strokeRect(72,360,1056,300);
    c.fillStyle='#555';c.font='20px sans-serif';c.fillText('DATA ARCHIVE  ·  KEEP THIS IMAGE TO RESTORE',104,420);
    c.fillStyle='#999';c.font='16px sans-serif';c.fillText('Day by Day · '+new Date().toLocaleDateString(),104,620);
    const dataUrl=canvas.toDataURL('image/png');const raw=Uint8Array.from(atob(dataUrl.split(',')[1]),x=>x.charCodeAt(0));
    const payload=new TextEncoder().encode('\nDBDPNG1\n'+btoa(unescape(encodeURIComponent(JSON.stringify(pack)))));
    const joined=new Uint8Array(raw.length+payload.length);joined.set(raw);joined.set(payload,raw.length);
    return new Blob([joined],{type:'image/png'});
  }
  async function readBackupFile(file){
    if(file.name.toLowerCase().endsWith('.png')||file.type==='image/png'){
      const bytes=new Uint8Array(await file.arrayBuffer()),marker=new TextEncoder().encode('\nDBDPNG1\n');let at=-1;
      outer:for(let i=Math.max(0,bytes.length-marker.length-1);i<bytes.length-marker.length;i++){for(let j=0;j<marker.length;j++)if(bytes[i+j]!==marker[j])continue outer;at=i+marker.length;break;}
      if(at<0)throw new Error('PNG 中没有 Day by Day 备份数据');
      const encoded=new TextDecoder().decode(bytes.slice(at)).trim();return JSON.parse(decodeURIComponent(escape(atob(encoded))));
    }
    return JSON.parse(await file.text());
  }
  $('#exportData').addEventListener('click',()=>{try{downloadBlob(new Blob([JSON.stringify(backupEnvelope())],{type:'application/vnd.daybyday.backup+json'}),'day-by-day-backup-'+dateKey(new Date())+'.dbd');toast('DBD 备份已导出');}catch{toast('导出失败');}});
  $('#exportDataPng').addEventListener('click',async()=>{try{const b=await makeBackupPng(backupEnvelope(),'Complete Backup');downloadBlob(b,'day-by-day-backup-'+dateKey(new Date())+'.png');toast('PNG 备份已导出');}catch(err){toast('PNG 导出失败：'+err.message);}});
  $('#importData').addEventListener('click',()=>$('#importDataInput').click());
  $('#importDataInput').addEventListener('change',async e=>{
    const f=e.target.files?.[0];e.target.value='';if(!f)return;
    try{const obj=await readBackupFile(f);
      if(obj&&obj.app==='day-by-day'&&obj.format==='DAYBYDAY_CHARACTER'&&obj.character){
        const p={...obj.character};if(!p.id)p.id='p'+Date.now();
        if(!confirm('将角色「'+(p.name||'未命名角色')+'」及其聊天、记忆导入当前设备？'))return;
        const old=data.personas.findIndex(x=>x.id===p.id);if(old>=0)data.personas[old]=p;else data.personas.push(p);
        if(Array.isArray(obj.memories)){data.memories=data.memories.filter(m=>m.personaId!==p.id).concat(obj.memories.map(m=>({...m,personaId:m.personaId||p.id})));}
        save();toast('角色档案已恢复');renderCharacterList();return;
      }
      const d=obj&&obj.app==='day-by-day'?obj.data:null;if(!d||!Array.isArray(d.personas))throw new Error('bad');
      if(!confirm('导入会用备份覆盖当前所有数据，确定吗？'))return;
      localStorage.setItem(STORE,JSON.stringify(d));toast('已导入，正在重新载入');setTimeout(()=>location.reload(),600);
    }catch(err){toast(err.message||'这不是有效的备份文件');}
  });

  $('#charBackupFull').addEventListener('click',()=>{
    const p=activePersona();if(!p)return;
    const memories=data.memories.filter(m=>!m.personaId||m.personaId===p.id);
    const pack={format:'DAYBYDAY_CHARACTER',app:'day-by-day',version:1,exportedAt:Date.now(),character:{...p},memories,appearance:p.theme||p.appearance||null};
    const blob=new Blob([JSON.stringify(pack)],{type:'application/vnd.daybyday.character+json'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='day-by-day-character-'+(p.name||'character').replace(/[^\\w\\u4e00-\\u9fa5-]/g,'_')+'.dbd';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1200);toast('角色档案已导出');
  });
  $('#charBackupPng').addEventListener('click',async()=>{
    const p=activePersona();if(!p)return;
    const pack={format:'DAYBYDAY_CHARACTER',app:'day-by-day',version:2,exportedAt:Date.now(),character:{...p},memories:data.memories.filter(m=>!m.personaId||m.personaId===p.id),appearance:p.theme||p.appearance||null};
    try{const b=await makeBackupPng(pack,'Character Archive · '+(p.name||'Character'));downloadBlob(b,'day-by-day-character-'+(p.name||'character').replace(/[^\w\u4e00-\u9fa5-]/g,'_')+'.png');toast('角色 PNG 备份已导出');}catch(err){toast('导出失败：'+err.message);}
  });
  // ===== API log =====
  const KIND_NAME={chat:'对话',test:'测试',image:'生图',memory:'记忆',verify:'验证',profile:'账号',health:'健康',read:'共读',watch:'观影',music:'听歌',wardrobe:'衣橱',lock:'自律'};
  function logApi(e){data.apiLog.unshift({t:Date.now(),...e});if(data.apiLog.length>300)data.apiLog.length=300;save();}
  $('#logClear').addEventListener('click',()=>{if(!data.apiLog.length)return;if(!confirm('清空全部 API 日志？'))return;data.apiLog=[];save();renderLog();});

  // ===== codex: wear rewards =====
  const KIND_HEAD={title:['TITLES · 头衔','头衔'],sign:['SIGNATURES · 签名','签名'],frame:['FRAMES · 头像框','头像框'],gift:['GIFTS · 小礼物','小礼物']};
  const rewardKey=r=>r.kind==='frame'?r.frame:r.name;
  const ownedCount=r=>data.catches.filter(c=>c.kind===r.kind&&(r.kind==='frame'?c.frame===r.frame:c.name===r.name)).length;
  function toggleWear(r){const k=r.kind,v=rewardKey(r);data.equip[k]=data.equip[k]===v?'':v;save();renderCodex();toast(data.equip[k]?'已佩戴：'+r.name:'已取下：'+r.name);}
  function renderCodex(){
    const m=curUser();setAvatarEl($('#codexAvatar'),m,maskInitial(m));applyFrame($('#codexAvatar'),data.equip.frame);
    $('#codexName').textContent=(m.name||'').trim()||'未设置姓名';$('#codexTitle').textContent=data.equip.title||'';$('#codexSign').textContent=data.equip.sign||'尚未佩戴签名';
    const host=$('#codexBody');host.innerHTML='';
    ['title','sign','frame'].forEach(kind=>{
      const list=REWARDS.filter(r=>r.kind===kind),have=list.filter(r=>ownedCount(r)>0).length;
      const head=document.createElement('div');head.className='set-label';head.innerHTML='<span></span><span></span>';head.children[0].textContent=KIND_HEAD[kind][0];head.children[1].textContent=have+' / '+list.length;host.append(head);
      const grid=document.createElement('div');grid.className='codex-grid';
      list.forEach(r=>{
        const n=ownedCount(r),card=document.createElement('button');card.type='button';card.className='codex-card'+(n?'':' locked')+(data.equip[kind]===rewardKey(r)?' on':'');
        if(n){const art=document.createElement('div');art.className='reward-art';fillRewardArt(art,r);card.append(art);const nm=document.createElement('b');nm.textContent=r.name;nm.style.fontSize='12px';if(kind!=='frame')nm.hidden=true;card.append(nm);
          const small=document.createElement('small');small.textContent=r.rarity;card.append(small);
          const tag=document.createElement('span');tag.className='tagline';tag.textContent=data.equip[kind]===rewardKey(r)?'佩戴中':'';card.append(tag);
          if(n>1){const c=document.createElement('span');c.className='cnt';c.textContent='×'+n;card.append(c);}
          card.addEventListener('click',()=>toggleWear(r));
        }else{const q=document.createElement('div');q.className='q';q.textContent='？';const small=document.createElement('small');small.textContent=r.rarity;card.append(q,small);card.disabled=true;}
        grid.append(card);
      });
      host.append(grid);
    });
    const usable=data.catches.filter(c=>c.kind==='title'||c.kind==='sign'||c.kind==='gift');
    const tools=document.createElement('div');tools.className='note-box';const heading=document.createElement('b');heading.textContent='作品后缀 · 可复制使用';tools.append(heading);
    const desc=document.createElement('p');desc.textContent='捕捞获得的头衔和签名可单独复制，发布社区作品或帖子时自行粘贴；不必佩戴在个人资料上。';tools.append(desc);
    usable.slice().reverse().forEach(c=>{const row=document.createElement('div');row.className='mask-row';row.style.marginTop='7px';const label=document.createElement('span');label.textContent=(c.kind==='title'?'【'+c.name+'】':c.kind==='gift'?'🎁 '+c.name:'— '+c.name);label.style.flex='1';const cp=document.createElement('button');cp.type='button';cp.className='mini-btn';cp.textContent='复制';cp.addEventListener('click',()=>{const value=c.kind==='title'?'【'+c.name+'】':c.kind==='gift'?(c.giftText||c.name):c.name;try{navigator.clipboard.writeText(value);toast('已复制，可粘贴到作品后缀');}catch{toast('复制失败，请手动选择');}});row.append(label,cp);tools.append(row);});
    if(!usable.length){const empty=document.createElement('small');empty.textContent='还没有可用的头衔或签名。';tools.append(empty);}host.append(tools);
  }

  // ===== album (chat-generated + own photos) =====
  function openLightbox(src,cap){$('#lightboxImg').src=src;$('#lightboxCap').textContent=cap||'';$('#lightbox').classList.add('open');$('#lightbox').setAttribute('aria-hidden','false');}
  $('#lightbox').addEventListener('click',()=>{$('#lightbox').classList.remove('open');$('#lightbox').setAttribute('aria-hidden','true');});
  function renderAlbum(){
    const host=$('#albumGrid');host.innerHTML='';if(activeAlbum==='fish')activeAlbum='all';
    $$('[data-album-filter]').forEach(b=>b.classList.toggle('active',b.dataset.albumFilter===activeAlbum));
    const items=data.photos.slice().reverse().filter(p=>activeAlbum==='all'||(activeAlbum==='gen'?p.source==='chat':p.source!=='chat'));
    if(activeAlbum!=='gen'){const up=document.createElement('button');up.className='upload-card';up.innerHTML='<b>＋</b><span>放进一张照片</span>';up.addEventListener('click',()=>$('#photoInput').click());host.append(up);}
    if(!items.length&&activeAlbum==='gen'){host.innerHTML='<div class="empty" style="grid-column:1/-1;padding:45px 0">还没有聊天里生成的图片。<br>在聊天的「＋」菜单里选「生成图片」。</div>';}
    items.forEach(item=>{
      const card=document.createElement('div');card.className='album-card';
      const img=document.createElement('img');img.src=item.data;img.alt=item.name||'相册图片';img.addEventListener('click',()=>openLightbox(item.data,item.prompt||item.name));card.append(img);
      const cap=document.createElement('div');cap.className='album-caption';cap.textContent=item.source==='chat'?('生成 · '+(item.name||item.prompt||'一张图')):(item.name||'某个值得记住的瞬间');card.append(cap);
      const del=document.createElement('button');del.className='album-delete';del.textContent='×';del.setAttribute('aria-label','删除');del.addEventListener('click',()=>{data.photos=data.photos.filter(p=>p.id!==item.id);save();renderAlbum();toast('已从相册移除');});card.append(del);host.append(card);
    });
  }

  // =====================================================================
  // v7 apps
  // =====================================================================
  const fmtT=s=>{s=Math.floor(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  const fmtRemain=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0');};
  const urlTitle=u=>{try{return decodeURIComponent(new URL(u).pathname.split('/').filter(Boolean).pop()||'').replace(/\.[^.]+$/,'')||'未命名';}catch{return '未命名';}};
  function fillPersonaSelect(sel,keep){const cur=keep&&sel.value&&personaById(sel.value)?sel.value:data.activePersona;sel.innerHTML='';data.personas.forEach(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=pname(p);sel.append(o);});sel.value=cur;}

  // ----- generic "do it together" chat (reading / watching / listening) -----
  const QUICK={rd:'请说说你对眼前这一页的感受，或者最想和我聊的一个点。',wt:'请就我们现在看到的这一刻，说一句你的感受。',mu:'请说说你对这首歌的感受。'};
  function initCoChat(pfx,kind,verb,ctxFn){
    const log=[],sel=$('#'+pfx+'Who'),box=$('#'+pfx+'Log'),input=$('#'+pfx+'In');let busy=false;
    const draw=()=>{box.innerHTML='';log.forEach(m=>{const d=document.createElement('div');d.className='co-msg'+(m.role==='user'?' user':'')+(m.err?' err':'');d.textContent=m.content;box.append(d);});box.scrollTop=box.scrollHeight;};
    async function go_(text,quick){
      if(busy)return;const p=personaById(sel.value)||activePersona();if(!quick)log.push({role:'user',content:text});draw();busy=true;
      try{
        const sys=composeSystem(p)+'\n\n【共同活动】你正在和用户一起'+verb+'。'+ctxFn()+'\n你无法直接看到或听到内容，只能根据上面的信息和用户的话自然回应。回复简短，像坐在一起聊天，不超过 100 字。';
        const hist=log.filter(m=>!m.err).slice(-10).map(m=>({role:m.role,content:m.content}));
        const out=await llm([{role:'system',content:sys},...hist,...(quick?[{role:'user',content:text}]:[])],{persona:p,kind,maxTokens:300,who:pname(p)});
        log.push({role:'assistant',content:out.text.trim()});
      }catch(err){log.push({role:'assistant',content:err.code==='noapi'?err.message:'没有送达：'+err.message,err:true});}
      busy=false;draw();
    }
    $('#'+pfx+'Send').addEventListener('click',()=>{const v=input.value.trim();if(!v)return;input.value='';go_(v,false);});
    input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#'+pfx+'Send').click();}});
    $('#'+pfx+'Quick').addEventListener('click',()=>go_(QUICK[pfx],true));
    fillPersonaSelect(sel);
    return {fillWho:()=>fillPersonaSelect(sel,true)};
  }

  // ----- 西窗: reading -----
  let curBook=null;
  const pageChars=()=>Math.max(180,Math.floor(900*Math.pow(16/data.reader.fs,2)));
  function renderBooks(){
    const host=$('#bookList');host.innerHTML='';
    if(!data.books.length){host.innerHTML='<div class="empty-line">书架是空的。<br>导入一个 TXT 或 DOCX，或者粘贴一段文字。</div>';return;}
    data.books.slice().reverse().forEach(b=>{
      const row=document.createElement('div');row.className='mask-item';
      const ic=document.createElement('span');ic.className='drawer-ico';ic.dataset.icon='book';
      const meta=document.createElement('button');meta.type='button';meta.className='hero-meta';meta.style.cssText='border:0;background:none;padding:0;text-align:left;color:inherit';
      const n=document.createElement('b');n.textContent=b.title;const sm=document.createElement('small');sm.textContent='已读 '+Math.min(100,Math.round(b.pos/Math.max(1,b.text.length)*100))+'% · '+Math.round(b.text.length/1000)+' 千字';meta.append(n,sm);meta.addEventListener('click',()=>openBook(b.id));
      const del=document.createElement('button');del.type='button';del.className='item-del';del.textContent='删除';del.addEventListener('click',()=>{if(!confirm('删除《'+b.title+'》？'))return;data.books=data.books.filter(x=>x.id!==b.id);save();renderBooks();});
      row.append(ic,meta,del);host.append(row);
    });hydrateIcons(host);
  }
  function addBook(title,text){
    text=String(text||'').replace(/\r\n?/g,'\n').trim();if(!text){toast('内容是空的');return;}
    if(text.length>300000){text=text.slice(0,300000);toast('太长了，只保留了前 30 万字');}
    data.books.push({id:'b'+Date.now(),title:(String(title||'').trim()||text.replace(/\s+/g,' ').slice(0,12)).slice(0,40),text,pos:0,time:Date.now()});save();renderBooks();
  }
  $('#bookImport').addEventListener('click',()=>$('#bookFile').click());
  $('#bookFile').addEventListener('change',async e=>{
    const f=e.target.files?.[0];e.target.value='';if(!f)return;
    try{const ext=(f.name.split('.').pop()||'').toLowerCase();const text=ext==='docx'?await docxText(await f.arrayBuffer()):await readTextFile(f);addBook(f.name.replace(/\.[^.]+$/,''),text);}catch(err){toast('导入失败：'+err.message);}
  });
  $('#bookPaste').addEventListener('click',()=>ask({title:'粘贴文字',hint:'把想一起读的内容粘贴进来，标题会取开头几个字。',ok:'放上书架'},v=>addBook('',v)));
  function openBook(id){curBook=data.books.find(b=>b.id===id);if(curBook)openScreen('reader');}
  function pageText(){const b=curBook;return b?b.text.slice(b.pos,b.pos+pageChars()):'';}
  function renderReader(){
    const b=curBook;if(!b)return;$('#readerTitle').textContent=b.title.slice(0,10);
    b.pos=Math.max(0,Math.min(b.pos,Math.max(0,b.text.length-1)));const seg=pageText(),page=$('#readerPage');page.textContent=seg;page.style.fontSize=data.reader.fs+'px';
    const pct=Math.min(100,Math.round((b.pos+seg.length)/b.text.length*100));$('#readerPct').textContent=pct+'%';$('#readerBar').style.width=pct+'%';save();
  }
  function flip(dir){const b=curBook;if(!b)return;const n=pageChars();if(dir>0){if(b.pos+n>=b.text.length){toast('读完啦');return;}b.pos+=n;}else b.pos=Math.max(0,b.pos-n);renderReader();$('#scr-reader .set-scroll').scrollTop=0;}
  $('#rdNext').addEventListener('click',()=>flip(1));$('#rdPrev').addEventListener('click',()=>flip(-1));
  $('#readerPage').addEventListener('click',e=>{const r=$('#readerPage').getBoundingClientRect();flip(e.clientX-r.left<r.width/2?-1:1);});
  $('#rdFsUp').addEventListener('click',()=>{data.reader.fs=Math.min(24,data.reader.fs+1);renderReader();});
  $('#rdFsDown').addEventListener('click',()=>{data.reader.fs=Math.max(12,data.reader.fs-1);renderReader();});
  const coRd=initCoChat('rd','read','读书',()=>curBook?'书名：《'+curBook.title+'》。现在翻到的这一页内容是：\n'+pageText().slice(0,900):'');

  // ----- 对影: watching -----
  const wv=()=>$('#watchVideo');
  function fillWatch(){$('#watchTitle').value=data.watch.title||'';$('#watchUrl').value=data.watch.url||'';}
  $('#watchTitle').addEventListener('input',()=>{data.watch.title=$('#watchTitle').value;save();});
  $('#watchPick').addEventListener('click',()=>$('#watchFile').click());
  $('#watchFile').addEventListener('change',e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;wv().src=URL.createObjectURL(f);if(!$('#watchTitle').value.trim()){$('#watchTitle').value=f.name.replace(/\.[^.]+$/,'');data.watch.title=$('#watchTitle').value;save();}toast('已载入，点播放键开始');});
  $('#watchLoadUrl').addEventListener('click',()=>{const u=$('#watchUrl').value.trim();if(!/^https?:\/\//i.test(u)){toast('请填写以 http:// 或 https:// 开头的视频直链');return;}wv().src=u;data.watch.url=u;if(!$('#watchTitle').value.trim()){$('#watchTitle').value=urlTitle(u);data.watch.title=$('#watchTitle').value;}save();toast('已载入');});
  const coWt=initCoChat('wt','watch','看影片',()=>{const v=wv();return '片名：《'+((data.watch.title||'').trim()||'一部影片')+'》。播放到 '+fmtT(v.currentTime)+(v.duration&&isFinite(v.duration)?' / '+fmtT(v.duration):'')+(v.paused?'（现在暂停着）':'')+'。';});

  // ----- 和鸣: listening -----
  let tracks=data.music.urls.map(u=>({id:'u'+u.url,title:u.title,src:u.url,local:false})),curTrack=-1;
  const au=()=>$('#musicAudio');
  function renderMusic(){
    const host=$('#musicList');host.innerHTML='';
    if(!tracks.length){host.innerHTML='<div class="empty-line">播放列表是空的。</div>';return;}
    tracks.forEach((tr,i)=>{
      const row=document.createElement('div');row.className='mask-item'+(i===curTrack?' on':'');
      const ic=document.createElement('span');ic.className='drawer-ico';ic.dataset.icon='music';
      const meta=document.createElement('button');meta.type='button';meta.className='hero-meta';meta.style.cssText='border:0;background:none;padding:0;text-align:left;color:inherit';const n=document.createElement('b');n.textContent=tr.title;const sm=document.createElement('small');sm.textContent=tr.local?'本地文件 · 仅本次有效':'链接';meta.append(n,sm);meta.addEventListener('click',()=>playTrack(i));
      const del=document.createElement('button');del.type='button';del.className='item-del';del.textContent='移除';del.addEventListener('click',()=>{if(tr.local)try{URL.revokeObjectURL(tr.src);}catch{}if(!tr.local){data.music.urls=data.music.urls.filter(u=>u.url!==tr.src);save();}tracks.splice(i,1);if(i===curTrack){au().pause();au().removeAttribute('src');curTrack=-1;}else if(i<curTrack)curTrack--;renderMusic();});
      row.append(ic,meta,del);host.append(row);
    });hydrateIcons(host);
  }
  const qinStage=()=>$('#qinStage');
  ['play','playing'].forEach(ev=>au().addEventListener(ev,()=>qinStage().classList.add('playing')));['pause','ended','emptied'].forEach(ev=>au().addEventListener(ev,()=>qinStage().classList.remove('playing')));
  function playTrack(i){if(i<0||i>=tracks.length)return;curTrack=i;au().src=tracks[i].src;$('#qinTrackTitle').textContent=tracks[i].title||'正在播放';$('#qinLyric').textContent='歌词显示区 · 需接入歌词来源';au().play().catch(()=>{});renderMusic();}
  $('#musicNext').addEventListener('click',()=>{if(tracks.length)playTrack((curTrack+1)%tracks.length);});
  $('#musicPrev').addEventListener('click',()=>{if(tracks.length)playTrack((curTrack-1+tracks.length)%tracks.length);});
  au().addEventListener('ended',()=>{if(tracks.length>1)playTrack((curTrack+1)%tracks.length);});
  $('#musicAddFile').addEventListener('click',()=>$('#musicFile').click());
  $('#musicFile').addEventListener('change',e=>{const fs=[...(e.target.files||[])];e.target.value='';fs.forEach(f=>tracks.push({id:'f'+Date.now()+Math.random(),title:f.name.replace(/\.[^.]+$/,''),src:URL.createObjectURL(f),local:true}));renderMusic();if(fs.length&&curTrack<0)playTrack(tracks.length-fs.length);});
  $('#musicAddUrl').addEventListener('click',()=>ask({title:'添加音乐链接',hint:'填音频文件的直链（mp3 / m4a / ogg 等）。',ok:'添加'},v=>{if(!/^https?:\/\//i.test(v)){toast('链接需要以 http:// 或 https:// 开头');return;}const title=urlTitle(v);data.music.urls.push({title,url:v});save();tracks.push({id:'u'+v,title,src:v,local:false});renderMusic();}));
  const coMu=initCoChat('mu','music','听音乐',()=>{const a=au(),tr=tracks[curTrack];return tr?'歌名：《'+tr.title+'》。播放到 '+fmtT(a.currentTime)+(a.duration&&isFinite(a.duration)?' / '+fmtT(a.duration):'')+(a.paused?'（现在暂停着）':'')+'。':'还没有开始播放歌曲。';});

  // ----- 归巢: in-app lock -----
  const LOCK_PAGE={chatlist:'来信',chat:'来信',fish:'锦鲤',album:'相册',calendar:'日程'};
  const LOCK_SCREEN={community:'驿站',memory:'鸿爪',books:'西窗',reader:'西窗',watch:'对影',music:'和鸣',health:'安栖',wardrobe:'羽衣',wardEdit:'羽衣',looks:'换羽'};
  const lockActive=()=>!!(data.lock&&data.lock.until>Date.now());
  const lockedApp=label=>lockActive()&&data.lock.apps.includes(label);
  function showLock(label){
    const l=data.lock,p=personaById(l.personaId)||activePersona();personaAvatar($('#lockModalAvatar'),p);$('#lockModalName').textContent=pname(p);
    $('#lockModalText').textContent=(l.line||'').trim()||('「'+label+'」现在先不开啦。说好了的，等时间到了再玩，我在这里陪你。');$('#lockModalTime').textContent='还剩 '+fmtRemain(l.until-Date.now());openModal('lockModal');
  }
  let lockSel=new Set(),lockMin=30,lockTick=null,earlyTimer=null;
  const lockableLabels=()=>$$('.home-app-grid .app-label').map(e=>e.textContent).filter(x=>x!=='归巢');
  function renderLockChips(){
    const apps=$('#lockApps');apps.innerHTML='';
    lockableLabels().forEach(l=>{const b=document.createElement('button');b.type='button';b.className='bind-chip'+(lockSel.has(l)?' on':'');b.textContent=l;b.addEventListener('click',()=>{if(lockSel.has(l))lockSel.delete(l);else lockSel.add(l);renderLockChips();});apps.append(b);});
    const dur=$('#lockDur');dur.innerHTML='';[15,30,60,120,240].forEach(m=>{const b=document.createElement('button');b.type='button';b.className='bind-chip'+(lockMin===m?' on':'');b.textContent=m<60?m+' 分钟':(m/60)+' 小时';b.addEventListener('click',()=>{lockMin=m;renderLockChips();});dur.append(b);});
  }
  function resetEarly(){clearInterval(earlyTimer);const b=$('#lockEarly');b.disabled=false;b.dataset.ready='';b.textContent='我想提前解锁';}
  function renderLockState(){
    const act=lockActive();$('#lockIdle').hidden=act;$('#lockActive').hidden=!act;clearInterval(lockTick);
    if(!act)return;
    const l=data.lock,p=personaById(l.personaId)||activePersona();personaAvatar($('#lockAvatar'),p);$('#lockName').textContent=pname(p)+' 正在监督你';
    $('#lockLineShow').textContent=(l.line||'').trim()||'说好了，时间到之前先别打开它们。';$('#lockAppsShow').textContent='已锁：'+l.apps.join('、');
    const upd=()=>{if(!lockActive()){clearInterval(lockTick);data.lock=null;save();renderLockState();toast('锁定结束了，辛苦啦');return;}$('#lockRemain').textContent=fmtRemain(data.lock.until-Date.now());};upd();lockTick=setInterval(upd,1000);resetEarly();
  }
  function fillLock(){fillPersonaSelect($('#lockWho'));renderLockChips();renderLockState();}
  $('#lockStart').addEventListener('click',()=>{
    if(!lockSel.size){toast('先选择要锁的 App');return;}
    data.lock={until:Date.now()+lockMin*60000,apps:[...lockSel],personaId:$('#lockWho').value,line:$('#lockLine').value.trim(),started:Date.now()};save();renderLockState();toast('开始锁定');
  });
  $('#lockEarly').addEventListener('click',()=>{
    const b=$('#lockEarly');
    if(b.dataset.ready==='1'){data.lock=null;save();clearInterval(lockTick);renderLockState();toast('已提前解锁');return;}
    let n=15;b.disabled=true;b.textContent='再想想… '+n;clearInterval(earlyTimer);
    earlyTimer=setInterval(()=>{n--;if(n>0){b.textContent='再想想… '+n;return;}clearInterval(earlyTimer);b.disabled=false;b.dataset.ready='1';b.textContent='确认提前解锁';},1000);
  });

  // ----- 安栖: health -----
  const MOODS=['明朗','平静','低落','焦躁','疲惫'];
  const hday=()=>{const k=dateKey(new Date());return data.health.days[k]||(data.health.days[k]={water:0,sleep:'',mood:'',note:''});};
  function weekBars(host,key,goal,unit){
    host.innerHTML='';let sum=0,cnt=0;
    for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const v=Number((data.health.days[dateKey(d)]||{})[key])||0;if(v>0){sum+=v;cnt++;}
      const w=document.createElement('div');w.className='wb';const bar=document.createElement('i');bar.style.height=Math.max(2,Math.min(100,v/Math.max(1,goal)*100))*0.8+'%';bar.title=v+unit;const lb=document.createElement('span');lb.textContent=['日','一','二','三','四','五','六'][d.getDay()];w.append(bar,lb);host.append(w);}
    return cnt?(sum/cnt).toFixed(1):'—';
  }
  function fillHealth(){
    const h=data.health,day=hday(),goal=Math.max(1,Math.min(16,Number(h.goalWater)||8));
    $('#hWaterTxt').textContent=day.water+' / '+goal+' 杯';
    const cups=$('#hCups');cups.innerHTML='';for(let i=0;i<goal;i++){const c=document.createElement('button');c.type='button';c.className='cup'+(i<day.water?' on':'');c.setAttribute('aria-label','第 '+(i+1)+' 杯');c.addEventListener('click',()=>{day.water=(day.water===i+1)?i:i+1;save();fillHealth();});cups.append(c);}
    $('#hSleep').value=day.sleep;$('#hNote').value=day.note||'';$('#hGoalWater').value=h.goalWater;$('#hGoalSleep').value=h.goalSleep;
    const mh=$('#hMood');mh.innerHTML='';MOODS.forEach(m=>{const b=document.createElement('button');b.type='button';b.className='bind-chip'+(day.mood===m?' on':'');b.textContent=m;b.addEventListener('click',()=>{day.mood=day.mood===m?'':m;save();fillHealth();});mh.append(b);});
    $('#hWeekWater').textContent='平均 '+weekBars($('#hBarsWater'),'water',goal,' 杯')+' 杯';$('#hWeekSleep').textContent='平均 '+weekBars($('#hBarsSleep'),'sleep',Number(h.goalSleep)||8,' 小时')+' 小时';
    fillPersonaSelect($('#hWho'),true);
  }
  $('#hWaterPlus').addEventListener('click',()=>{const d=hday();d.water=Math.min(32,d.water+1);save();fillHealth();});
  $('#hWaterMinus').addEventListener('click',()=>{const d=hday();d.water=Math.max(0,d.water-1);save();fillHealth();});
  $('#hSleep').addEventListener('input',()=>{hday().sleep=$('#hSleep').value;save();});
  $('#hNote').addEventListener('input',()=>{hday().note=$('#hNote').value;save();});
  $('#hGoalWater').addEventListener('change',()=>{data.health.goalWater=Math.max(1,Math.min(16,Number($('#hGoalWater').value)||8));save();fillHealth();});
  $('#hGoalSleep').addEventListener('change',()=>{data.health.goalSleep=Math.max(4,Math.min(12,Number($('#hGoalSleep').value)||8));save();fillHealth();});
  $('#hCare').addEventListener('click',async()=>{
    const btn=$('#hCare');if(btn.disabled)return;const p=personaById($('#hWho').value)||activePersona(),day=hday(),goal=Number(data.health.goalWater)||8;
    btn.disabled=true;btn.textContent='TA 在看…';const out=$('#hCareOut');out.innerHTML='';
    try{
      const rec='今天喝水 '+day.water+' / '+goal+' 杯；昨晚睡眠 '+(day.sleep!==''?day.sleep+' 小时':'没记录')+'；心情：'+(day.mood||'没记录')+(day.note?'；小记录：'+day.note:'')+'。';
      const r=await llm([{role:'system',content:composeSystem(p)},{role:'user',content:'这是我今天的状态记录：'+rec+'请用你的口吻关心我几句，不超过 80 字，不要做医学判断。'}],{persona:p,kind:'health',maxTokens:260,who:pname(p)});
      const card=document.createElement('div');card.className='co-msg';card.style.maxWidth='100%';card.textContent=r.text.trim();out.append(card);
      const put=document.createElement('button');put.type='button';put.className='mini-btn';put.style.marginTop='8px';put.textContent='放进来信';put.addEventListener('click',()=>{pushMsg(p,{role:'assistant',content:r.text.trim(),time:Date.now()},false);put.disabled=true;put.textContent='已放进来信';});out.append(put);
    }catch(err){const e=document.createElement('div');e.className='co-msg err';e.textContent=err.code==='noapi'?err.message:'没有送达：'+err.message;out.append(e);}
    finally{btn.disabled=false;btn.textContent='看看我今天的状态';}
  });

  // ----- 羽衣: wardrobe -----
  const WCATS=['上装','下装','连衣裙','外套','鞋','配饰','其他'];let wardCat='all',wardDraft=null;
  function renderWardrobe(){
    const chips=$('#wardCats');chips.innerHTML='';[['all','全部'],...WCATS.map(c=>[c,c])].forEach(([id,label])=>{const b=document.createElement('button');b.type='button';b.className='bind-chip'+(wardCat===id?' on':'');b.textContent=label;b.addEventListener('click',()=>{wardCat=id;renderWardrobe();});chips.append(b);});
    const grid=$('#wardGrid');grid.innerHTML='';const list=data.wardrobe.filter(w=>wardCat==='all'||w.cat===wardCat).slice().reverse();
    if(!list.length){grid.innerHTML='<div class="empty-line" style="grid-column:1/-1">衣橱里还没有衣服。<br>点上面的“添加一件”。</div>';return;}
    list.forEach(w=>{const c=document.createElement('button');c.type='button';c.className='ward-card';
      if(w.img){const im=document.createElement('img');im.src=w.img;im.alt='';c.append(im);}else{const ph=document.createElement('div');ph.className='ward-ph';ph.textContent='衣';c.append(ph);}
      const n=document.createElement('b');n.textContent=w.name||'未命名单品';const s=document.createElement('small');s.textContent=w.cat+(w.source==='gen'?' · 生成':'');c.append(n,s);c.addEventListener('click',()=>openWard(w.id));grid.append(c);});
  }
  function openWard(id){const w=id?data.wardrobe.find(x=>x.id===id):null;wardDraft=w?{...w,isNew:false}:{id:'w'+Date.now(),name:'',cat:wardCat==='all'?'上装':wardCat,prompt:'',img:'',source:'',isNew:true};openScreen('wardEdit');}
  $('#wardAdd').addEventListener('click',()=>openWard(null));
  function drawWardImg(){const box=$('#wdImg');box.innerHTML='';if(wardDraft&&wardDraft.img){const im=document.createElement('img');im.src=wardDraft.img;im.alt='';box.append(im);}else box.textContent='＋';}
  function fillWardEdit(){if(!wardDraft)return;const sel=$('#wdCat');sel.innerHTML='';WCATS.forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;sel.append(o);});$('#wdName').value=wardDraft.name;sel.value=wardDraft.cat;$('#wdPrompt').value=wardDraft.prompt;$('#wdDelete').hidden=wardDraft.isNew;drawWardImg();}
  function saveWard(){
    if(!wardDraft)return true;const d=wardDraft;d.name=$('#wdName').value.trim();d.cat=$('#wdCat').value;d.prompt=$('#wdPrompt').value.trim();
    if(d.isNew&&!d.name&&!d.prompt&&!d.img)return true;
    const rec={id:d.id,name:d.name,cat:d.cat,prompt:d.prompt,img:d.img,source:d.source,time:d.time||Date.now()};
    const i=data.wardrobe.findIndex(x=>x.id===d.id);if(i>=0)data.wardrobe[i]=rec;else data.wardrobe.push(rec);d.isNew=false;save();return true;
  }
  $('#wdImg').addEventListener('click',()=>$('#wdFile').click());$('#wdUpload').addEventListener('click',()=>$('#wdFile').click());
  $('#wdFile').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f||!wardDraft)return;try{wardDraft.img=await shrinkFile(f,640,.78);wardDraft.source='upload';drawWardImg();}catch{toast('图片读取失败');}});
  $('#wdDescribe').addEventListener('click',async()=>{
    if(!wardDraft||!wardDraft.img){toast('请先上传一张衣服照片');return;}
    const btn=$('#wdDescribe');if(btn.disabled)return;btn.disabled=true;btn.textContent='识别中…';
    try{
      const persona=activePersona(),prof=resolveApi(persona),key=prof?readProfKey(prof.id):'';
      if(!(prof&&prof.url&&prof.model&&key))throw new Error('请先配置支持图片识别的聊天 API。');
      const prompt='请识别图片中的单件服装，中文详细描述品类、颜色、版型、领口/袖型、材质观感、纹理、装饰、长度和搭配建议。不要猜品牌或价格。';
      const body={model:prof.model,messages:[{role:'user',content:[{type:'text',text:prompt},{type:'image_url',image_url:{url:wardDraft.img}}]}],temperature:.3};
      const res=await fetch(chatEndpoint(prof.url),{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify(body)});
      const j=await res.json();if(!res.ok)throw new Error(j.error?.message||'识图接口请求失败');
      const ans=j.choices?.[0]?.message?.content,desc=Array.isArray(ans)?ans.map(x=>x.text||'').join(''):String(ans||'');
      if(!desc.trim())throw new Error('接口没有返回衣服描述');
      $('#wdPrompt').value=desc.trim();wardDraft.prompt=desc.trim();if(!$('#wdName').value.trim())$('#wdName').value=desc.trim().split(/[，。\n]/)[0].slice(0,28);
      toast('衣服描述已识别，可继续编辑并保存');
    }catch(err){toast(err.message||'识别失败');}finally{btn.disabled=false;btn.textContent='API 识别衣服';}
  });
  $('#wdGen').addEventListener('click',async()=>{
    if(!wardDraft)return;const btn=$('#wdGen');if(btn.disabled)return;const pr=$('#wdPrompt').value.trim()||$('#wdName').value.trim();if(!pr){toast('先写下提示词或名称');return;}
    btn.disabled=true;btn.textContent='生成中…';
    try{wardDraft.img=await genImage('服装单品图，纯净浅色背景，平铺展示，'+pr,{kind:'wardrobe',max:640});wardDraft.source='gen';drawWardImg();toast('已生成，点保存收进衣橱');}
    catch(err){toast(err.code==='noapi'?err.message:'生成失败：'+err.message);}
    finally{btn.disabled=false;btn.textContent='用提示词生成';}
  });
  $('#wdDelete').addEventListener('click',()=>{if(!wardDraft||wardDraft.isNew)return;if(!confirm('删除这件衣服？'))return;data.wardrobe=data.wardrobe.filter(x=>x.id!==wardDraft.id);wardDraft=null;save();backSettings();toast('已删除');});

  // ----- 换羽: appearance hub -----
  function refreshLooks(){
    $('#sumLDesk').textContent=(LEATHER_NAME[data.theme.leather]||'墨黑')+'皮革 · '+(data.theme.dateFont==='sans'?'细体日期':'衬线日期');
    $('#sumLList').textContent=({card:'卡片',compact:'紧凑',minimal:'极简'})[data.theme.listStyle]+' · '+(data.theme.listAvatar==='square'?'方形头像':'圆形头像');
    $('#sumLChat').textContent=SHAPE_NAME[data.theme.shape]+'气泡 · '+data.theme.fontSize+'px';
    $('#sumLFont').textContent=({system:'系统默认',serif:'宋体',kai:'楷体',round:'圆体',mono:'等宽',custom:data.theme.fontCustom||'自定义'})[data.theme.font]||'系统默认';
    $('#sumLSound').textContent=data.sound.on?(soundLabel(data.sound.kind)+' · '+Math.round(data.sound.vol*100)+'%'):'已关闭';
    $('#sumLCss').textContent=data.customCss.code.trim()?(data.customCss.on?'已启用':'已关闭'):'初始代码';
  }
  // font
  function fillFont(){const t=data.theme;$('#fontPreset').value=t.font;$('#fontCustom').value=t.fontCustom||'';$('#fontUrl').value=t.fontUrl||'';$('#fontCustomWrap').hidden=t.font!=='custom';}
  [['#fontPreset','font'],['#fontCustom','fontCustom'],['#fontUrl','fontUrl']].forEach(([s,k])=>{const h=()=>{data.theme[k]=$(s).value.trim();$('#fontCustomWrap').hidden=data.theme.font!=='custom';applyTheme();save();};$(s).addEventListener('input',h);$(s).addEventListener('change',h);});
  // global sound
  function renderGlobalSounds(){
    const host=$('#gSoundList');host.innerHTML='';
    SOUND_KINDS.forEach(([k,name])=>{const b=document.createElement('button');b.type='button';b.className='mask-item'+(data.sound.kind===k?' on':'');const ic=document.createElement('span');ic.className='drawer-ico';ic.dataset.icon='tts';const meta=document.createElement('span');meta.className='hero-meta';const n=document.createElement('b');n.textContent=name;meta.append(n);const tag=document.createElement('span');tag.className='mask-tag';tag.textContent=data.sound.kind===k?'使用中':'';b.append(ic,meta,tag);b.addEventListener('click',()=>{data.sound.kind=k;save();playTone(k,Math.max(Number(data.sound.vol)||.6,.3));renderGlobalSounds();});host.append(b);});hydrateIcons(host);
  }
  function fillSoundScreen(){$('#soundOn').checked=!!data.sound.on;$('#soundVol').value=Math.round((Number(data.sound.vol)||0)*100);$('#soundVolVal').textContent=$('#soundVol').value+'%';renderGlobalSounds();}
  $('#soundOn').addEventListener('change',()=>{data.sound.on=$('#soundOn').checked;save();});
  $('#soundVol').addEventListener('input',()=>{data.sound.vol=Number($('#soundVol').value)/100;$('#soundVolVal').textContent=$('#soundVol').value+'%';save();});
  $('#soundVol').addEventListener('change',()=>playTone(data.sound.kind,Number(data.sound.vol)||0));
  // custom CSS
  const CSS_STARTER=`/* ===== Day by Day · 自定义样式 =====
   在这里写 CSS，改完立即生效，只影响你自己的设备。
   下面每一段都是带注释的例子：去掉 /* 和 */ 就能生效。
   小技巧：加上 !important 可以盖过默认样式。
================================================ */

/* 1. 顶部皮革的颜色（三个值是高光、主色、暗部） */
:root{
  /* --leather-hi:#4a3425; --leather-a:#33231a; --leather-b:#22160f; */
}

/* 2. 桌面背景与日历纸 */
/* .app{ background-color:#f7f3ec !important; } */
/* .tear-calendar{ background:#fffdf8 !important; border-radius:6px !important; } */
/* .calendar-date-number{ color:#7a1f1f !important; } */

/* 3. 应用图标 */
/* .app-glyph{ border-radius:50% !important; background:#fff !important; } */
/* .app-label{ font-size:11px !important; letter-spacing:.1em; } */

/* 4. 聊天页面（#page-chat 只影响聊天页） */
/* #page-chat .chat-messages{ background:#fbf7f0 !important; } */
/* #page-chat .message .bubble{ background:#fff !important; border-radius:18px !important; box-shadow:0 1px 3px rgba(0,0,0,.06); } */
/* #page-chat .message.user .bubble{ background:#171818 !important; color:#fff !important; } */
/* #page-chat .chat-compose{ background:#faf7f2 !important; } */

/* 5. 聊天列表 */
/* .character-row{ border-radius:20px !important; } */
/* .character-avatar{ border-radius:12px !important; } */

/* 6. 设置、抽屉页面 */
/* .settings-screen{ background:#f7f3ec !important; } */
/* .drawer-list, .profile-hero{ border-radius:20px !important; } */
/* .primary-btn{ background:#7a1f1f !important; } */

/* 7. 想知道某个元素的类名？常用的有：
   .topbar 顶栏 · .tear-calendar 日历 · .app-icon 应用图标 · .bubble 气泡
   .character-row 角色行 · .drawer-row 设置行 · .mini-btn 小按钮 · .set-label 小标题 */
`;
  const DEFAULT_CSS={
    desktop:`/* =====================================================================
   DAY BY DAY · 桌面 初始 CSS   (DBD-CSS-V2)
   ---------------------------------------------------------------------
   只影响桌面（日历页 + 应用页）。下面每一块都是桌面现在的真实样式，
   改数值就会立刻变化。每行右边的中文是这个属性的作用。
   说明：
   · 每个属性后面带 !important，是为了盖过程序自带的样式，改数值时不用动它。
   · “桌面美化”里选的背景色、日历纸色会通过 --home-bg / --paper-bg 带进来，
     想固定成别的颜色，直接把 var(...) 整个换成颜色即可。
   · 改乱了：点“恢复初始代码”，或网址后面加 ?safe=1 暂时关闭自定义 CSS。
   ---------------------------------------------------------------------
   结构速查：
   日历页：.tear-calendar（日历纸）
             .calendar-paper-meta 顶部小字 / .calendar-date-center 中间
             .calendar-date-week 星期 / .calendar-date-lunar 农历 / .calendar-date-number 大数字
             .almanac-cell 宜忌 / .daily-suggestion-row 吃与做 / .calendar-bottom-row 幸运色与摇锦鲤
             .tear-stub 撕过之后留在顶部的纸边（样式较复杂，不建议改）
           .persona-note（角色留言卡）/ .calendar-dock（四个快捷入口）
   应用页：.apps-screen-heading 标题 / .home-app-grid 宫格
             .app-icon 单个应用 = .app-glyph 图标底座 + .app-label 名字
   顶部皮革条的颜色在“桌面美化”里选，也可以在下面“皮革变量”自己写。
   ===================================================================== */

/* 桌面整页 */
#page-home{
  background:var(--home-bg,#f5f5f5)!important;   /* 背景色 */
  color:#191a1a!important;   /* 文字颜色 */
  font-size:16px!important;   /* 字号 */
}

/* 日历纸（整张） */
.tear-calendar{
  background:var(--paper-bg,#ffffff)!important;   /* 背景色 */
  color:#202222!important;   /* 文字颜色 */
  border:1px solid #e5e5e5!important;   /* 边框 */
  border-radius:2px!important;   /* 圆角 */
  box-shadow:rgba(0,0,0,0.024) 0px 8px 26px 0px!important;   /* 阴影 */
  padding:14px 18px 12px 18px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
}

/* 日历顶部小字行 */
.calendar-paper-meta{
  color:#202222!important;   /* 文字颜色 */
  padding:0px 0px 2px 0px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
}

/* 左上小标签（TODAY · CALENDAR） */
.paper-label{
  color:#9b6a61!important;   /* 文字颜色 */
  font-size:8px!important;   /* 字号 */
  font-weight:600!important;   /* 字重 */
  letter-spacing:1.44px!important;   /* 字距 */
}

/* 星期 */
.calendar-date-week{
  color:#303333!important;   /* 文字颜色 */
  font-size:11px!important;   /* 字号 */
  font-weight:500!important;   /* 字重 */
  letter-spacing:0.88px!important;   /* 字距 */
}

/* 农历 */
.calendar-date-lunar{
  color:#929696!important;   /* 文字颜色 */
  font-size:9px!important;   /* 字号 */
  letter-spacing:0.45px!important;   /* 字距 */
}

/* 日期大数字 */
.calendar-date-number{
  color:#171919!important;   /* 文字颜色 */
  font-size:163.8px!important;   /* 字号 */
  letter-spacing:-10.647px!important;   /* 字距 */
}

/* 宜 / 忌 格子 */
.almanac-cell{
  color:#202222!important;   /* 文字颜色 */
  font-size:16px!important;   /* 字号 */
  gap:8px!important;   /* 间距 */
}

/* 宜 / 忌 小标题 */
.almanac-cell span{
  color:#a0a3a3!important;   /* 文字颜色 */
  font-size:8px!important;   /* 字号 */
  letter-spacing:1.2px!important;   /* 字距 */
}

/* 宜 / 忌 内容 */
.almanac-cell b{
  color:#414545!important;   /* 文字颜色 */
  font-size:12px!important;   /* 字号 */
  font-weight:500!important;   /* 字重 */
}

/* 适合吃 / 适合做 格子 */
.daily-suggestion-row div{
  color:#202222!important;   /* 文字颜色 */
  font-size:16px!important;   /* 字号 */
  gap:5px!important;   /* 间距 */
}

/* 适合吃 / 做 小标题 */
.daily-suggestion-row span{
  color:#a0a3a3!important;   /* 文字颜色 */
  font-size:8px!important;   /* 字号 */
  letter-spacing:0.96px!important;   /* 字距 */
}

/* 适合吃 / 做 内容 */
.daily-suggestion-row b{
  color:#515555!important;   /* 文字颜色 */
  font-size:10px!important;   /* 字号 */
  font-weight:500!important;   /* 字重 */
}

/* 今日幸运色 */
.lucky-color{
  color:#898d8d!important;   /* 文字颜色 */
  font-size:10px!important;   /* 字号 */
  gap:6px!important;   /* 间距 */
}

/* “今日摇锦鲤”按钮 */
.fish-entry{
  color:#333333!important;   /* 文字颜色 */
  padding:5px 0px 5px 8px!important;   /* 内边距 */
  font-size:10px!important;   /* 字号 */
  letter-spacing:0.2px!important;   /* 字距 */
}

/* “编辑今日内容” */
.edit-almanac{
  color:#b0b3b3!important;   /* 文字颜色 */
  padding:2px 0px 2px 0px!important;   /* 内边距 */
  font-size:8px!important;   /* 字号 */
}

/* “撕去昨日”按钮 */
.tear-yesterday-trigger{
  color:#8d9191!important;   /* 文字颜色 */
  padding:4px 0px 4px 0px!important;   /* 内边距 */
  font-size:8px!important;   /* 字号 */
  letter-spacing:0.8px!important;   /* 字距 */
}

/* 角色留言卡（整张） */
.persona-note{
  background:var(--paper-bg,#ffffff)!important;   /* 背景色 */
  color:#191a1a!important;   /* 文字颜色 */
  border:1px solid #e8e8e8!important;   /* 边框 */
  border-radius:3px!important;   /* 圆角 */
  padding:12px 14px 12px 14px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
  gap:11px!important;   /* 间距 */
}

/* 留言卡头像 */
.persona-note-avatar{
  color:#555555!important;   /* 文字颜色 */
  border:1px solid #e3e4e4!important;   /* 边框 */
  border-radius:50%!important;   /* 圆角 */
  font-size:14px!important;   /* 字号 */
}

/* 留言卡 角色名 */
.persona-note-name{
  color:#555555!important;   /* 文字颜色 */
  font-size:10px!important;   /* 字号 */
  letter-spacing:0.4px!important;   /* 字距 */
}

/* 留言卡 正文 */
.persona-note-text{
  color:#707575!important;   /* 文字颜色 */
  font-size:11px!important;   /* 字号 */
}

/* 留言卡右侧 ··· */
.persona-note-edit{
  color:#a4a7a7!important;   /* 文字颜色 */
  padding:4px 4px 4px 4px!important;   /* 内边距 */
  font-size:17px!important;   /* 字号 */
}

/* 日历下方四个快捷入口（整条） */
.calendar-dock{
  background:rgba(255,255,255,0.48)!important;   /* 背景色 */
  color:#191a1a!important;   /* 文字颜色 */
  border-top:1px solid #e3e4e4!important;   /* 上边线 */
  padding:9px 4px 5px 4px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
}

/* 快捷入口（单个） */
.dock-item{
  color:#555b5b!important;   /* 文字颜色 */
  padding:2px 2px 2px 2px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
  gap:4px!important;   /* 间距 */
}

/* 快捷入口图标 */
.dock-symbol{
  color:#242828!important;   /* 文字颜色 */
  font-size:17px!important;   /* 字号 */
}

/* 底部“向左滑动”提示 */
.home-page-hint small{
  color:#b0b3b3!important;   /* 文字颜色 */
  font-size:7px!important;   /* 字号 */
  letter-spacing:0.56px!important;   /* 字距 */
}

/* 应用页顶部小标题 */
.apps-screen-heading span{
  color:#929696!important;   /* 文字颜色 */
  font-size:8px!important;   /* 字号 */
  letter-spacing:1.44px!important;   /* 字距 */
}

/* 应用宫格（整体排布） */
.home-app-grid{
  color:#191a1a!important;   /* 文字颜色 */
  padding:8px 0px 8px 0px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
  gap:22px 8px!important;   /* 间距 */
}

/* 单个应用（图标+名字） */
.app-icon{
  color:#333833!important;   /* 文字颜色 */
  padding:3px 3px 3px 3px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
  gap:7px!important;   /* 间距 */
}

/* 应用图标的底座（白色圆角方块） */
.app-glyph{
  background:#ffffff!important;   /* 背景色 */
  color:#2b2f2f!important;   /* 文字颜色 */
  border:1px solid #e5e6e6!important;   /* 边框 */
  border-radius:14px!important;   /* 圆角 */
  box-shadow:rgba(0,0,0,0.024) 0px 3px 10px 0px!important;   /* 阴影 */
  font-size:19px!important;   /* 字号 */
}

/* 应用名字 */
.app-label{
  color:#555555!important;   /* 文字颜色 */
  font-size:9px!important;   /* 字号 */
  letter-spacing:0.36px!important;   /* 字距 */
}

/* ---------- 皮革顶栏（颜色三个值：高光 / 主色 / 暗部） ---------- */
/* :root{--leather-hi:#4a3425;--leather-a:#33231a;--leather-b:#22160f} */

/* =====================================================================
   配方：去掉注释就能用
   ===================================================================== */

/* 配方 A：应用图标改成圆形
.app-glyph{border-radius:50%!important}
*/

/* 配方 B：应用图标放大，一行 3 个
.home-app-grid{grid-template-columns:repeat(3,1fr)!important;gap:26px 12px!important}
.app-glyph{width:68px!important;height:68px!important}
*/

/* 配方 C：应用图标换成深色底、浅色图标
.app-glyph{background:#1d1e1f!important;color:#f1ece0!important;border:1px solid #1d1e1f!important}
*/

/* 配方 D：日期大数字换成红色
.calendar-date-number{color:#8f2a22!important}
*/

/* 配方 E：日历纸改成泛黄的旧纸 + 柔和阴影
:root{--paper-bg:#f6f0e2}
.tear-calendar{box-shadow:0 14px 34px rgba(80,60,30,.14)!important;border-color:#e4dac4!important}
*/

/* 配方 F：夜间桌面
:root{--home-bg:#151617;--paper-bg:#1f2021}
.tear-calendar,.persona-note,.calendar-dock{color:#ece8dc!important;border-color:#33363a!important}
.calendar-date-number,.almanac-cell b,.persona-note-name,.persona-note-text,.app-label{color:#ece8dc!important}
.app-glyph{background:#26282a!important;color:#ece8dc!important;border-color:#383b3e!important}
*/

/* 配方 G：隐藏角色留言卡（也可以在“桌面美化”里直接关）
.persona-note{display:none!important}
*/

/* 配方 H：隐藏应用名字，只留图标
.app-label{display:none!important}
*/

/* 配方 I：快捷入口条悬浮成胶囊
.calendar-dock{border-radius:999px!important;padding:8px 14px!important}
*/

/* 配方 J：桌面壁纸（也可以在“桌面美化”里直接上传）
#page-home .home-screen{background:center/cover url("https://example.com/wallpaper.jpg")!important}
*/
`,
    chat:`/* =====================================================================
   DAY BY DAY · 聊天页面 初始 CSS   (DBD-CSS-V2)
   ---------------------------------------------------------------------
   这份代码就是聊天页现在的真实样式（仿 iMessage 布局），改哪里就变哪里。
   用法：
   1. 只想换颜色、粗细、斜度：改下面 :root 之外的“变量区”里的数值即可。
   2. 想改得更细：往下找对应的区块，改里面的属性。
   3. 想加新样式：写在最后，选择器保持和这里一致（以 .chat-page 开头），
      这样你写的会覆盖默认值。
   4. 改乱了：点“恢复初始代码”，或在网址后面加 ?safe=1 暂时不加载自定义 CSS。
   ---------------------------------------------------------------------
   结构速查（从上到下）：
   .chat-page            整个聊天页（变量写在这里）
   .chat-head            顶部皮革栏：.chat-back 返回 / .chat-center 中间 / .round-action 右上角设置
     .chat-center .avatar        中间的角色头像
     .chat-person b              中间的圆角胶囊（角色备注名）
   .chat-messages        消息滚动区；.day-divider 日期分隔
   .message              一条消息；.message.user 是我发的，.message:not(.user) 是对方发的
     .bubble-avatar      对方头像（我方默认隐藏）
     .bubble             消息气泡（对方是“斜杠+文字”，我方是“斜平行四边形”）
     .message-time       时间；.msg-actions 点气泡后出现的复制/删除
     .trans / .trans-toggle   双语翻译
   .chat-compose         底部输入栏：.plus-btn 加号 / textarea 输入框 / .send-btn 发送
   .more-sheet           点加号后，在输入栏下面展开的功能面板
   ===================================================================== */

/* ---------- 1. 变量区：最常改的都在这里 ---------- */
.chat-page{
  --msg-text:#2b2d2c;            /* 对方文字颜色 */
  --out-text:#1f2120;            /* 我方文字颜色 */
  --msg-size:var(--bubble-size,13px);  /* 文字大小（设置里的字号会带进来） */
  --msg-leading:1.75;            /* 行高 */
  --msg-gap:13px;                /* 两条消息之间的距离 */
  --lean:var(--bubble-lean,8px); /* 斜杠的倾斜量：0 = 竖线，越大越斜 */
  --slash-w:2px;                 /* 斜杠的粗细 */
  --in-slash:#2a2c2b;            /* 对方斜杠颜色 */
  --out-fill:var(--bubble-user,#ecebe6);  /* 我方气泡填充色 */
  --out-slash:#2a2c2b;           /* 我方气泡右侧那条斜线的颜色 */
  --avatar:30px;                 /* 对方头像大小 */
  --time-color:#aeb1ae;          /* 时间颜色 */
  --pill-bg:rgba(255,255,255,.14);        /* 顶部胶囊 背景 */
  --pill-line:rgba(255,255,255,.28);      /* 顶部胶囊 边线 */
  --pill-text:#f3eddc;                    /* 顶部胶囊 文字 */
  --compose-bg:#ffffff;          /* 输入栏背景 */
  --compose-line:#ececea;        /* 输入栏上边线 */
  --field-bg:#ffffff;            /* 输入框背景 */
  --field-line:#d9d9d6;          /* 输入框边线 */
  --sheet-bg:#f7f7f5;            /* 展开面板背景 */
}
@supports (color:color-mix(in srgb,red,blue)){
  .chat-page{--in-slash:color-mix(in srgb,var(--bubble-ai,#f0f2ef) 18%,#1d1f1e)}
}

/* ---------- 2. 页面底色 ---------- */
.chat-page .chat-shell,
.chat-page .chat-messages{background:var(--chat-bg,#ffffff)}   /* 聊天背景（设置里选的背景色） */

/* ---------- 3. 顶部：返回 · 头像 + 圆角胶囊备注名 · 设置 ---------- */
.chat-page .chat-head{
  display:grid;grid-template-columns:42px 1fr 42px;align-items:center;gap:8px;
  padding:calc(10px + var(--sat,env(safe-area-inset-top,0px))) 14px 15px;   /* 上 左右 下 */
}
.chat-page .chat-center{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
.chat-page .chat-head .avatar{width:34px;height:34px;font-size:15px}
.chat-page .chat-person{flex:none;max-width:100%}
.chat-page .chat-person b{
  display:inline-block;max-width:100%;padding:3px 15px;border-radius:999px;   /* 999px = 完全的胶囊 */
  background:var(--pill-bg);border:1px solid var(--pill-line);color:var(--pill-text);
  font-size:11px;font-weight:500;letter-spacing:.08em;line-height:1.5;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.chat-page .chat-head .chat-back,
.chat-page .chat-head .round-action{width:36px;height:36px;justify-self:center}
.chat-page .chat-person span{display:none}   /* 旧的副标题，已隐藏 */

/* ---------- 4. 消息区 ---------- */
.chat-page .chat-messages{padding:16px 16px 14px;gap:var(--msg-gap)}
.chat-page .day-divider{color:#b2b5b2;font-size:10px;letter-spacing:.12em;margin:2px 0 6px}
.chat-page .message{display:flex;gap:10px;align-items:flex-start;max-width:100%}
.chat-page .message:not(.user){align-self:flex-start;max-width:90%}
.chat-page .message.user{align-self:flex-end;flex-direction:row;max-width:86%}
.chat-page .bubble-wrap{min-width:0;gap:3px}
.chat-page .message:not(.user) .bubble-wrap{align-items:flex-start}
.chat-page .message.user .bubble-wrap{align-items:flex-end}
.chat-page .bubble-name{display:none}              /* 名字已经在顶部胶囊里，不重复显示；想显示就删掉这行 */
.chat-page .bubble-avatar{width:var(--avatar);height:var(--avatar);margin-top:1px;font-size:13px}
.chat-page .message.user .bubble-avatar{display:none}   /* 我方不显示头像；想显示就删掉这行 */
.chat-page .message-time{color:var(--time-color);font-size:9px;letter-spacing:.04em}
.chat-page .message:not(.user) .message-time{padding-left:16px}
.chat-page .message.user .message-time{padding-right:8px}
.chat-page .message.user .msg-actions{justify-content:flex-end}

/* ---------- 5. 对方的消息：头像 + 斜杠 + 文字（没有气泡底色） ---------- */
.chat-page .message:not(.user) .bubble{
  position:relative;background:transparent;border:0;border-radius:0;box-shadow:none;
  padding:2px 4px 2px 17px;color:var(--msg-text);
  font-size:var(--msg-size);line-height:var(--msg-leading);
}
.chat-page .message:not(.user) .bubble::before{       /* 这就是那条斜杠 */
  content:"";position:absolute;left:0;top:2px;bottom:2px;
  width:calc(var(--lean) + var(--slash-w));
  background:var(--in-slash);
  clip-path:polygon(calc(100% - var(--slash-w)) 0,100% 0,var(--slash-w) 100%,0 100%);
}

/* ---------- 6. 我方的消息：斜平行四边形 + 右侧一条同角度的斜线（没有头像） ---------- */
.chat-page .message.user .bubble{
  position:relative;isolation:isolate;background:transparent;border:0;border-radius:0;box-shadow:none;
  padding:8px calc(15px + var(--lean)) 8px calc(13px + var(--lean));color:var(--out-text);
  font-size:var(--msg-size);line-height:var(--msg-leading);
}
.chat-page .message.user .bubble::before{             /* 填充色的平行四边形 */
  content:"";position:absolute;inset:0;z-index:-1;background:var(--out-fill);
  clip-path:polygon(var(--lean) 0,100% 0,calc(100% - var(--lean)) 100%,0 100%);
}
.chat-page .message.user .bubble::after{              /* 右边缘的斜线，和对方的斜杠是同一个角度 */
  content:"";position:absolute;top:0;bottom:0;right:0;z-index:-1;
  width:calc(var(--lean) + var(--slash-w));background:var(--out-slash);
  clip-path:polygon(calc(100% - var(--slash-w)) 0,100% 0,var(--slash-w) 100%,0 100%);
}

/* 图片 / 文字图：不画斜杠和平行四边形，保持方正 */
.chat-page .bubble.media{padding:4px!important;background:#fff!important;border:1px solid #e3e3e1}
.chat-page .bubble.media::before,
.chat-page .bubble.media::after{display:none!important}

/* 发送失败的提示：红色斜杠 */
.chat-page .message.err .bubble{color:#8a3a33}
.chat-page .message.err .bubble::before{background:#b4443c}

/* 双语翻译 */
.chat-page .trans{border-top:1px dashed #cfcfcc;color:#666;font-size:.92em}
.chat-page .trans-toggle{border-color:#cfcfcc;color:#777}

/* ---------- 7. 底部输入栏：加号 · 输入框 · 发送 ---------- */
.chat-page .chat-compose{
  display:flex;align-items:flex-end;gap:8px;padding:9px 12px 10px;
  background:var(--compose-bg);border-top:1px solid var(--compose-line);
}
.chat-page .plus-btn{
  width:34px;height:34px;border-radius:50%;flex:none;font-size:22px;line-height:1;
  border:1px solid var(--field-line);background:#f3f3f1;color:#4d504e;
}
.chat-page .plus-btn.open{background:#171818;border-color:#171818;color:#fff}   /* 展开后变黑并旋转成 × */
.chat-page .chat-compose textarea{
  flex:1;min-height:36px;max-height:110px;padding:8px 14px;border-radius:19px;
  border:1px solid var(--field-line);background:var(--field-bg);color:var(--msg-text);font-size:16px;line-height:1.5;
}
.chat-page .send-btn{width:34px;height:34px;border-radius:50%;flex:none;border:0;background:#171818;color:#fff;font-size:17px;line-height:1}
.chat-page .send-btn:disabled{opacity:.4}
.chat-page .compose-hint{background:var(--compose-bg);color:#b0b3b0;font-size:9px;padding:0 14px 7px}

/* ---------- 8. 加号面板：在输入栏的下面展开 ---------- */
.chat-page .more-sheet{display:none;flex:none;background:var(--sheet-bg);border-top:1px solid var(--compose-line);padding:12px 10px 10px}
.chat-page .more-sheet.open{display:block;animation:dbdSheetUp .22s ease-out}
.chat-page .more-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 4px}   /* 4 = 每行几个 */
.chat-page .more-grid button{color:#3a3d3b;font-size:10px;gap:6px}
.chat-page .more-ico{width:44px;height:44px;border-radius:50%;background:#fff;border:1px solid #e1e1de}   /* 50% = 圆形，改成 14px 就是圆角方块 */
.chat-page .more-grid button i{background:#9a9c99;color:#fff;font-size:8px;border-radius:7px;padding:0 5px}   /* “筹备中”小标 */
@keyframes dbdSheetUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

/* =====================================================================
   9. 配方：去掉注释就能用（每个配方可以单独开）
   ===================================================================== */

/* 配方 A：对方也用气泡（取消斜杠，变成圆角气泡）
.chat-page .message:not(.user) .bubble{background:#f0f1ef;border-radius:16px;padding:9px 13px}
.chat-page .message:not(.user) .bubble::before{display:none}
*/

/* 配方 B：我方改成普通圆角气泡
.chat-page .message.user .bubble::before{clip-path:none;border-radius:16px}
.chat-page .message.user .bubble::after{display:none}
.chat-page .message.user .bubble{padding:9px 14px}
*/

/* 配方 C：竖线（斜度归零） */
/* .chat-page{--lean:0px} */

/* 配方 D：红色斜杠 + 红色边线（呼应锦鲤） */
/* .chat-page{--in-slash:#b3342b;--out-slash:#b3342b} */

/* 配方 E：显示我方头像和名字
.chat-page .message.user{flex-direction:row-reverse}
.chat-page .message.user .bubble-avatar{display:grid}
.chat-page .bubble-name{display:block;font-size:9px;color:#9a9d9a}
*/

/* 配方 F：夜间聊天
.chat-page{--chat-bg:#151617;--msg-text:#e6e6e2;--out-text:#f0f0ec;--out-fill:#2a2c2b;--in-slash:#d9d3c3;--out-slash:#d9d3c3;
  --compose-bg:#1d1e1f;--compose-line:#2c2d2e;--field-bg:#262728;--field-line:#3a3b3c;--sheet-bg:#1d1e1f;--time-color:#6c6f6c}
.chat-page .chat-shell,.chat-page .chat-messages{background:#151617}
.chat-page .chat-compose textarea{color:#eee}
.chat-page .more-ico{background:#262728;border-color:#3a3b3c;color:#ddd}
.chat-page .more-grid button{color:#ccc}
*/

/* 配方 G：更大的字、更松的行距 */
/* .chat-page{--msg-size:15px;--msg-leading:1.95;--msg-gap:18px} */

/* 配方 H：顶部胶囊改成实心白底黑字
.chat-page{--pill-bg:#f4f1e8;--pill-line:#f4f1e8;--pill-text:#1b1c1c}
*/

/* 配方 I：加号面板改成一横排的细条
.chat-page .more-grid{grid-template-columns:repeat(8,1fr);gap:0}
.chat-page .more-ico{width:34px;height:34px}
.chat-page .more-grid button span:last-child{font-size:8px}
*/

/* 配方 J：聊天背景用图片（把网址换成你自己的图）
.chat-page .chat-messages{background:#fff url("https://example.com/bg.jpg") center/cover}
*/
`,
    list:`/* =====================================================================
   DAY BY DAY · 聊天列表 初始 CSS   (DBD-CSS-V2)
   ---------------------------------------------------------------------
   只影响“来信档案”（角色列表页），不影响聊天页面。
   下面每一块都是列表现在的真实样式，改数值就会立刻变化。
   每个属性后面带 !important，是为了盖过程序自带的样式，改数值时不用动它。
   ---------------------------------------------------------------------
   结构速查：
   .chat-list（列表整体）
     .character-row（一张角色卡）
        .character-main（点击进入聊天的区域）
           .character-avatar 头像 / .character-meta 里的 b = 名字，span = 简介
        .character-more 右侧 ···（编辑 / 删除）
   .list-actions（底部“新增 / 导入”）/ .list-hint（说明）/ .footer-note（最底部小字）
   ===================================================================== */

/* 来信档案整页 */
#page-chatlist{
  color:#191a1a!important;   /* 文字颜色 */
  padding:0px 0px 12px 0px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
}

/* 页面大标题 */
#page-chatlist .page-title h1{
  color:#191a1a!important;   /* 文字颜色 */
  font-size:22px!important;   /* 字号 */
  font-weight:600!important;   /* 字重 */
  letter-spacing:0.22px!important;   /* 字距 */
}

/* 标题上方英文小字 */
#page-chatlist .eyebrow{
  color:#a0a49f!important;   /* 文字颜色 */
  font-size:8px!important;   /* 字号 */
  font-weight:600!important;   /* 字重 */
  letter-spacing:1.28px!important;   /* 字距 */
}

/* 副标题 */
#page-chatlist .subtle{
  color:#898b8c!important;   /* 文字颜色 */
  font-size:12px!important;   /* 字号 */
}

/* 角色列表（整体排布） */
.chat-list{
  color:#191a1a!important;   /* 文字颜色 */
  font-size:16px!important;   /* 字号 */
  gap:9px!important;   /* 间距 */
}

/* 角色行（一张卡片） */
.character-row{
  background:#ffffff!important;   /* 背景色 */
  color:#222222!important;   /* 文字颜色 */
  border:1px solid #e6e6e6!important;   /* 边框 */
  border-radius:14px!important;   /* 圆角 */
  padding:11px 8px 11px 13px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
  gap:6px!important;   /* 间距 */
}

/* 角色头像 */
.character-avatar{
  background:#ededed!important;   /* 背景色 */
  color:#222222!important;   /* 文字颜色 */
  border-radius:50%!important;   /* 圆角 */
  font-size:19px!important;   /* 字号 */
}

/* 角色名字 */
.character-meta b{
  color:#222222!important;   /* 文字颜色 */
  font-size:13px!important;   /* 字号 */
  font-weight:700!important;   /* 字重 */
}

/* 角色简介 */
.character-meta span{
  color:#999999!important;   /* 文字颜色 */
  font-size:10px!important;   /* 字号 */
}

/* 右侧 ··· 按钮 */
.character-more{
  color:#888888!important;   /* 文字颜色 */
  padding:8px 10px 8px 10px!important;   /* 内边距 */
  font-size:16px!important;   /* 字号 */
  letter-spacing:1px!important;   /* 字距 */
}

/* 底部“新增 / 导入”按钮 */
.list-actions button{
  background:#ffffff!important;   /* 背景色 */
  color:#222222!important;   /* 文字颜色 */
  border:1px solid #e5e5e5!important;   /* 边框 */
  border-radius:12px!important;   /* 圆角 */
  padding:12px 8px 12px 8px!important;   /* 内边距 */
  font-size:11px!important;   /* 字号 */
}

/* 底部说明文字 */
.list-hint{
  color:#9a9a9a!important;   /* 文字颜色 */
  font-size:10px!important;   /* 字号 */
}

/* 最底部的小字 */
.footer-note{
  color:#b7bbb7!important;   /* 文字颜色 */
  padding:12px 0px 4px 0px!important;   /* 内边距 */
  font-size:7px!important;   /* 字号 */
  letter-spacing:0.56px!important;   /* 字距 */
}

/* =====================================================================
   配方：去掉注释就能用
   ===================================================================== */

/* 配方 A：头像改成圆角方块
.character-avatar{border-radius:14px!important}
*/

/* 配方 B：极简分隔线列表（没有卡片）
.character-row{border:0!important;border-bottom:1px solid #ececec!important;border-radius:0!important;background:transparent!important;padding:12px 2px!important}
*/

/* 配方 C：紧凑模式
.character-row{padding:7px 10px!important;border-radius:10px!important}
.character-avatar{width:34px!important;height:34px!important}
.character-meta span{display:none!important}
*/

/* 配方 D：卡片之间留更大的空隙
.chat-list{gap:16px!important}
*/

/* 配方 E：头像放大，名字加粗
.character-avatar{width:56px!important;height:56px!important}
.character-meta b{font-size:16px!important;font-weight:700!important}
*/

/* 配方 F：深色卡片
.character-row{background:#1f2021!important;border-color:#33363a!important}
.character-meta b{color:#ece8dc!important}
.character-meta span{color:#9a9d9a!important}
*/

/* 配方 G：隐藏简介，只显示名字
.character-meta span{display:none!important}
*/

/* 配方 H：隐藏底部说明和小字
.list-hint,.footer-note{display:none!important}
*/
`
  };
  const LOCK_CHAT=`

/* =====================================================================
   固定滚动：只能上下滑，不能左右滑   (DBD-NOSIDE，建议保留)
   ---------------------------------------------------------------------
   overflow-x:hidden        不允许横向滚动
   touch-action:pan-y       手指只响应上下滑动
   overscroll-behavior-x    横向滑动不传给浏览器，避免整页被拖动、误触返回
   overflow-wrap:anywhere   超长的字、链接自动换行，不会把页面撑宽
   ===================================================================== */
.chat-page .chat-messages{overflow-x:hidden!important;overflow-y:auto!important;touch-action:pan-y!important;overscroll-behavior-x:none!important}
.chat-page .bubble,.chat-page .bubble-wrap{overflow-wrap:anywhere;word-break:break-word}
.chat-page .chat-compose textarea{overflow-x:hidden}
`,LOCK_LIST=`

/* =====================================================================
   固定滚动：只能上下滑，不能左右滑   (DBD-NOSIDE，建议保留)
   ---------------------------------------------------------------------
   overflow-x:hidden        不允许横向滚动
   touch-action:pan-y       手指只响应上下滑动
   overscroll-behavior-x    横向滑动不传给浏览器
   overflow-wrap:anywhere   超长的名字、简介自动换行，不会把列表撑宽
   ===================================================================== */
#page-chatlist,#characterList,.chat-list{overflow-x:hidden!important;touch-action:pan-y!important;overscroll-behavior-x:none!important}
.character-main,.character-main *{min-width:0;overflow-wrap:anywhere}
`;
  DEFAULT_CSS.chat+=LOCK_CHAT;DEFAULT_CSS.list+=LOCK_LIST;
  ['chat','list'].forEach(k=>{const v=data.customCss[k];if(v&&!/DBD-NOSIDE/.test(v))data.customCss[k]=v+(k==='chat'?LOCK_CHAT:LOCK_LIST);});
  const fixSat=s=>String(s||'').replace(/env\(safe-area-inset-top,0px\)/g,(m,o,str)=>str.slice(Math.max(0,o-10),o)==='var(--sat,'?m:'var(--sat,env(safe-area-inset-top,0px))');
  const shortRule=s=>fixSat(String(s||'')).replace(/={20,}/g,'='.repeat(28)).replace(/-{20,}/g,'-'.repeat(28));
  ['desktop','chat','list'].forEach(k=>{DEFAULT_CSS[k]=shortRule(DEFAULT_CSS[k]);if(data.customCss[k])data.customCss[k]=shortRule(data.customCss[k]);});
  function fitCss(el){if(!el)return;el.style.height='auto';el.style.height=Math.max(340,el.scrollHeight+6)+'px';el.dataset.fit=String(el.value.length);}
  document.addEventListener('input',e=>{if(e.target.classList&&e.target.classList.contains('css-editor'))fitCss(e.target);});
  setInterval(()=>{$$('.css-editor').forEach(e=>{if(e.dataset.fit!==String(e.value.length))fitCss(e);});},500);
  document.querySelectorAll('[data-css-reset]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.cssReset;if(!confirm('把「'+({desktop:'桌面',chat:'聊天页面',list:'聊天列表'})[key]+'」恢复成最新的初始代码？你现在写的内容会被覆盖，建议先“保存为我的方案”。'))return;data.customCss[key]=DEFAULT_CSS[key];const el=$('#css'+key[0].toUpperCase()+key.slice(1));el.value=DEFAULT_CSS[key];fitCss(el);applyCustomCss();save();toast('已恢复初始代码');}));
  const cssKeyLabel={desktop:'桌面',chat:'聊天页面',list:'聊天列表'};
  function cssAreaKey(key){return key[0].toUpperCase()+key.slice(1);}
  function cssProfilesRender(key){const sel=$('#cssProfiles'+cssAreaKey(key));if(!sel)return;const old=sel.value;sel.innerHTML='<option value="">选择已保存方案</option>';data.customCss.profiles.filter(x=>x.area===key).forEach(x=>{const o=document.createElement('option');o.value=x.id;o.textContent=x.name;sel.append(o);});sel.value=old||data.customCss.active[key]||'';}
  function cssFileDownload(obj,name){const blob=new Blob([JSON.stringify({format:'DAYBYDAY_CSS',version:1,...obj},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(name||'daybyday-style')+'.dbd';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1200);}
  function cssExportArea(key){const v=$('#css'+cssAreaKey(key)).value;const name=$('#cssName'+cssAreaKey(key)).value.trim()||('我的'+cssKeyLabel[key]+'美化');cssFileDownload({type:'appearance-css',area:key,name,css:v},name);toast('已导出 .dbd 美化文件');}
  function cssImportArea(key,file){if(!file)return;if(!/\.dbd$/i.test(file.name)){toast('只支持 .dbd 美化文件');return;}const fr=new FileReader();fr.onload=()=>{try{const o=JSON.parse(fr.result);if(o.format!=='DAYBYDAY_CSS'||o.type!=='appearance-css'||!['desktop','chat','list'].includes(o.area)||typeof o.css!=='string')throw Error('格式不正确');const area=o.area;const id='css'+cssAreaKey(area);$('#'+id).value=o.css;$('#cssName'+cssAreaKey(area)).value=o.name||'导入的美化';data.customCss[area]=o.css;const profile={id:'css_'+Date.now(),area,name:o.name||'导入的美化',css:o.css,updatedAt:Date.now()};data.customCss.profiles.push(profile);data.customCss.active[area]=profile.id;data.customCss.on=true;$('#cssOn').checked=true;applyCustomCss();save();cssProfilesRender(area);toast('已导入并保存 '+cssKeyLabel[area]+' 美化');}catch(e){toast('导入失败：'+e.message);}};fr.readAsText(file);}
  function bindCssArea(key){const cap=cssAreaKey(key),area=$('#css'+cap);if(!area)return;area.value=data.customCss[key]||DEFAULT_CSS[key];if(!data.customCss[key])data.customCss[key]=area.value;const name=$('#cssName'+cap);const sel=$('#cssProfiles'+cap);cssProfilesRender(key);
    area.addEventListener('input',()=>{data.customCss[key]=area.value;});
    const file=$('#cssFile'+cap);document.querySelectorAll('[data-css-save="'+key+'"]').forEach(b=>b.addEventListener('click',()=>{const n=name.value.trim();if(!n){toast('请先填写方案名称');name.focus();return;}const id='css_'+Date.now();data.customCss.profiles=data.customCss.profiles.filter(x=>!(x.area===key&&x.name===n));data.customCss.profiles.push({id,area:key,name:n,css:area.value,updatedAt:Date.now()});data.customCss.active[key]=id;data.customCss[key]=area.value;save();cssProfilesRender(key);if(sel)sel.value=id;toast('已保存方案');}));
    document.querySelectorAll('[data-css-export="'+key+'"]').forEach(b=>b.addEventListener('click',()=>cssExportArea(key)));
    document.querySelectorAll('[data-css-import="'+key+'"]').forEach(b=>b.addEventListener('click',()=>file.click()));
    if(file)file.addEventListener('change',e=>{const f=e.target.files?.[0];e.target.value='';cssImportArea(key,f);});
    document.querySelectorAll('[data-css-copy="'+key+'"]').forEach(b=>b.addEventListener('click',()=>{try{navigator.clipboard.writeText(area.value);toast('CSS 已复制');}catch{area.select();toast('请手动复制');}}));
    if(sel)sel.addEventListener('change',()=>{const p=data.customCss.profiles.find(x=>x.id===sel.value&&x.area===key);if(!p)return;area.value=p.css;name.value=p.name;data.customCss[key]=p.css;data.customCss.active[key]=p.id;applyCustomCss();save();toast('已切换 '+p.name);});
  }
  function fillCss(){
    $('#cssOn').checked=!!data.customCss.on;
    $('#cssDesktop').value=data.customCss.desktop||DEFAULT_CSS.desktop;$('#cssChat').value=data.customCss.chat||DEFAULT_CSS.chat;$('#cssList').value=data.customCss.list||DEFAULT_CSS.list;
  }
  function applyCustomCss(){
    let el=document.getElementById('customCssStyle');if(!el){el=document.createElement('style');el.id='customCssStyle';}
    const safe=/[?&]safe\b/.test(location.search),d=data.customCss;
    el.textContent=(d.on&&!safe)?(d.desktop+'\n'+d.chat+'\n'+d.list):'';document.head.append(el);{const pe=document.getElementById('personaThemeStyle');if(pe)document.head.append(pe);}
  }
  $('#cssOn').addEventListener('change',()=>{data.customCss.on=$('#cssOn').checked;applyCustomCss();save();});
  ['desktop','chat','list'].forEach(bindCssArea);
  document.querySelectorAll('.css-apply').forEach(btn=>btn.addEventListener('click',()=>{const key=btn.dataset.css,el=$('#css'+key[0].toUpperCase()+key.slice(1));data.customCss[key]=el.value;applyCustomCss();save();toast('已应用并保存');}));
  $('#cssStarter').addEventListener('click',()=>{if(!confirm('把三个区域都恢复成最新的初始代码？你现在写的内容会被覆盖，建议先“保存为我的方案”。'))return;data.customCss.desktop='';data.customCss.chat='';data.customCss.list='';fillCss();applyCustomCss();save();toast('已恢复初始代码');});
  $('#cssCopy').addEventListener('click',()=>{const key=prompt('输入要复制的区域：desktop / chat / list','desktop');if(!['desktop','chat','list'].includes(key))return;const v=$('#css'+key[0].toUpperCase()+key.slice(1)).value;try{navigator.clipboard.writeText(v);toast('已复制');}catch{const el=$('#css'+key[0].toUpperCase()+key.slice(1));el.select();toast('请手动复制');}});
  $('#cssClear').addEventListener('click',()=>{const key=prompt('输入要清空的区域：desktop / chat / list','desktop');if(!['desktop','chat','list'].includes(key))return;if(!confirm('清空 '+key+' CSS？'))return;data.customCss[key]='';$('#css'+key[0].toUpperCase()+key.slice(1)).value='';applyCustomCss();save();});
  applyCustomCss();


  // =====================================================================
  // v9: world books & presets
  // =====================================================================
  const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
  const rid=()=>Math.random().toString(36).slice(2,9);
  const safeName=s=>String(s||'未命名').replace(/[^\w\u4e00-\u9fa5 .-]/g,'_').slice(0,40);
  const dlJson=(obj,name)=>downloadBlob(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}),name);
  const toList=v=>Array.isArray(v)?v.map(x=>String(x).trim()).filter(Boolean):String(v||'').split(/[,，、\n]/).map(x=>x.trim()).filter(Boolean);

  // ----- world info -----
  function worldInfoFor(p){
    const out={before:'',after:''};if(!p)return out;
    const recent=(p.chat||[]).slice(-6).map(m=>String(m.content||'')).join('\n').toLowerCase();const B=[],A=[];
    (data.worldbooks||[]).forEach(b=>{
      if(b.on===false)return;if(Array.isArray(b.bound)&&b.bound.length&&!b.bound.includes(p.id))return;
      (b.entries||[]).forEach(e=>{
        if(e.on===false||!String(e.content||'').trim())return;
        const hit=e.constant||toList(e.keys).some(k=>recent.includes(k.toLowerCase()));if(!hit)return;
        (e.position==='before'?B:A).push(String(e.content).trim());
      });
    });
    out.before=B.join('\n\n').slice(0,6000);out.after=A.join('\n\n').slice(0,6000);return out;
  }
  function wbFromSt(obj,fallbackName){
    let list=[];const src=obj&&(obj.entries||(obj.character_book&&obj.character_book.entries)||(obj.data&&obj.data.character_book&&obj.data.character_book.entries));
    if(Array.isArray(src))list=src;else if(src&&typeof src==='object')list=Object.values(src);
    if(!list.length)return null;
    const book=obj.entries?obj:(obj.character_book||(obj.data&&obj.data.character_book)||obj);
    const entries=list.map(e=>{
      const keys=toList(e.key||e.keys||[]);
      const pos=e.position;const before=pos===0||pos==='before_char'||pos==='before';
      return {id:rid(),comment:String(e.comment||e.name||'').slice(0,80),keys,content:String(e.content||''),constant:!!e.constant,position:before?'before':'after',on:!(e.disable===true||e.enabled===false)};
    });
    return {id:'wb'+Date.now()+rid(),name:String(book.name||obj.name||fallbackName||'导入的世界书').slice(0,40),on:true,bound:[],entries};
  }
  function wbToSt(b){
    const entries={};(b.entries||[]).forEach((e,i)=>{entries[String(i)]={uid:i,key:toList(e.keys),keysecondary:[],comment:e.comment||'',content:e.content||'',constant:!!e.constant,vectorized:false,selective:true,selectiveLogic:0,addMemo:true,order:100+i,position:e.position==='before'?0:1,disable:e.on===false,excludeRecursion:false,probability:100,useProbability:true,depth:4,displayIndex:i};});
    return {name:b.name,entries};
  }
  let curWb=null;
  const wbCharNames=b=>{const n=(b.bound||[]).length;return n?'适用 '+n+' 个角色':'适用所有角色';};
  function renderWbList(){
    const host=$('#wbList');if(!host)return;host.innerHTML='';
    if(!data.worldbooks.length){host.innerHTML='<div class="empty-line">还没有世界书。<br>新建一本，或者导入酒馆的世界书。</div>';return;}
    data.worldbooks.forEach(b=>{
      const row=mk('div','mask-item'+(b.on===false?'':' on'));const ic=mk('span','drawer-ico');ic.dataset.icon='book';
      const meta=mk('button','hero-meta');meta.type='button';meta.style.cssText='border:0;background:none;padding:0;text-align:left;color:inherit';
      meta.append(mk('b','',b.name||'未命名世界书'),mk('small','',(b.entries||[]).length+' 条 · '+wbCharNames(b)));meta.addEventListener('click',()=>{curWb=b;openScreen('wbEdit');});
      const sw=mk('button','item-del',b.on===false?'已停用':'启用中');sw.type='button';sw.addEventListener('click',()=>{b.on=b.on===false;save();renderWbList();});
      row.append(ic,meta,sw);host.append(row);
    });hydrateIcons(host);
  }
  function wbEntryCard(b,e){
    const card=mk('div','wb-card'+(e.on===false?' off':''));
    const head=mk('button','wb-head');head.type='button';const title=mk('b','',e.comment||toList(e.keys)[0]||'未命名条目');head.append(title);
    if(e.constant)head.append(mk('span','wb-tag','常驻'));else head.append(mk('span','wb-tag gray',toList(e.keys).length+' 关键词'));head.append(mk('span','chev','›'));
    head.addEventListener('click',()=>card.classList.toggle('open'));
    const body=mk('div','wb-body');
    const f=(label,node)=>{const w=mk('div','field');w.append(mk('label','',label),node);return w;};
    const ti=mk('input');ti.value=e.comment||'';ti.placeholder='例如：候鸟湖';ti.addEventListener('input',()=>{e.comment=ti.value;title.textContent=ti.value||toList(e.keys)[0]||'未命名条目';save();});
    const ki=mk('input');ki.value=toList(e.keys).join('，');ki.placeholder='用逗号分隔，例如：湖，候鸟';ki.addEventListener('input',()=>{e.keys=toList(ki.value);save();});
    const ci=mk('textarea');ci.value=e.content||'';ci.placeholder='这条设定的内容……';ci.addEventListener('input',()=>{e.content=ci.value;save();});
    const ps=mk('select');[['after','角色设定之后'],['before','角色设定之前']].forEach(([v,n])=>{const o=mk('option','',n);o.value=v;ps.append(o);});ps.value=e.position==='before'?'before':'after';ps.addEventListener('change',()=>{e.position=ps.value;save();});
    const cons=mk('label','toggle-line');cons.style.marginTop='10px';const cs=mk('span','','常驻（不看关键词，每次都发送）');const cc=mk('input');cc.type='checkbox';cc.checked=!!e.constant;cc.addEventListener('change',()=>{e.constant=cc.checked;save();renderWbEdit();});cons.append(cs,cc);
    const en=mk('label','toggle-line');en.style.marginTop='6px';const es=mk('span','','启用这一条');const ec=mk('input');ec.type='checkbox';ec.checked=e.on!==false;ec.addEventListener('change',()=>{e.on=ec.checked;card.classList.toggle('off',!ec.checked);save();});en.append(es,ec);
    const act=mk('div','wb-actions');const del=mk('button','mini-btn danger','删除这一条');del.type='button';del.addEventListener('click',()=>{if(!confirm('删除这个条目？'))return;b.entries=b.entries.filter(x=>x!==e);save();renderWbEdit();});act.append(del);
    body.append(f('标题（只给你自己看）',ti),f('关键词',ki),f('内容',ci),f('发送位置',ps),cons,en,act);card.append(head,body);return card;
  }
  function renderWbEdit(){
    const b=curWb;if(!b)return;
    $('#wbOn').checked=b.on!==false;$('#wbName').value=b.name||'';
    const bind=$('#wbBind');bind.innerHTML='';
    data.personas.forEach(p=>{const c=mk('button','bind-chip'+((b.bound||[]).includes(p.id)?' on':''),pname(p));c.type='button';c.addEventListener('click',()=>{b.bound=b.bound||[];if(b.bound.includes(p.id))b.bound=b.bound.filter(x=>x!==p.id);else b.bound.push(p.id);save();renderWbEdit();renderWbList();});bind.append(c);});
    const host=$('#wbEntries');host.innerHTML='';
    if(!b.entries.length)host.innerHTML='<div class="empty-line">还没有条目，点下面的“添加条目”。</div>';
    b.entries.forEach(e=>host.append(wbEntryCard(b,e)));
  }
  $('#wbOn').addEventListener('change',()=>{if(!curWb)return;curWb.on=$('#wbOn').checked;save();renderWbList();});
  $('#wbName').addEventListener('input',()=>{if(!curWb)return;curWb.name=$('#wbName').value;save();renderWbList();});
  $('#wbAddEntry').addEventListener('click',()=>{if(!curWb)return;curWb.entries.push({id:rid(),comment:'',keys:[],content:'',constant:false,position:'after',on:true});save();renderWbEdit();const cards=$$('#wbEntries .wb-card');const last=cards[cards.length-1];if(last){last.classList.add('open');last.scrollIntoView&&last.scrollIntoView({block:'center'});}});
  $('#wbNew').addEventListener('click',()=>{const b={id:'wb'+Date.now()+rid(),name:'新的世界书',on:true,bound:[],entries:[{id:rid(),comment:'',keys:[],content:'',constant:true,position:'after',on:true}]};data.worldbooks.push(b);save();curWb=b;renderWbList();openScreen('wbEdit');});
  $('#wbDelete').addEventListener('click',()=>{if(!curWb||!confirm('删除《'+(curWb.name||'未命名')+'》？'))return;data.worldbooks=data.worldbooks.filter(x=>x!==curWb);curWb=null;save();renderWbList();backSettings();toast('已删除');});
  $('#wbExport').addEventListener('click',()=>{if(!curWb)return;dlJson(wbToSt(curWb),'worldbook-'+safeName(curWb.name)+'.json');toast('已导出');});
  $('#wbImport').addEventListener('click',()=>$('#wbFile').click());
  // ----- shared file readers -----
  async function readAny(f){
    const ext=(f.name.split('.').pop()||'').toLowerCase();
    if(ext==='docx'||ext==='doc'){
      const buf=await f.arrayBuffer();const u=new Uint8Array(buf.slice(0,2));
      if(u[0]===0x50&&u[1]===0x4B){const tx=await docxText(buf);if(!tx)throw new Error('文档里没有文字');return tx;}
      throw new Error('这是老式 .doc，浏览器读不了。请在 Word 里另存为 .docx 再导入');
    }
    return readTextFile(f);
  }
  const dbdOf=(text)=>{if(!/^\s*\{/.test(text))return null;try{const o=JSON.parse(text);return o&&o.format==='day-by-day'?o:null;}catch{return null;}};
  const DBD_TYPE={worldbook:'世界书',preset:'预设',emoji:'表情包',character:'角色卡'};
  function splitSections(text){
    const lines=String(text).replace(/\r/g,'').split('\n'),out=[];let cur=null,heads=0;
    lines.forEach(l=>{const m=l.match(/^\s*#{1,3}\s*(.+?)\s*$/)||l.match(/^\s*【(.+?)】\s*$/);if(m){heads++;cur={comment:m[1].slice(0,40),lines:[]};out.push(cur);}else if(cur)cur.lines.push(l);else if(l.trim()){cur={comment:'开头',lines:[l]};out.push(cur);}});
    return heads>=2?out.map(s=>({id:rid(),comment:s.comment,keys:[],content:s.lines.join('\n').trim(),constant:true,position:'after',on:true})).filter(e=>e.content):null;
  }
  const wbDbd=b=>({format:'day-by-day',version:1,type:'worldbook',exportedAt:Date.now(),book:{name:b.name,on:b.on!==false,entries:b.entries||[]}});
  function wbClean(bk,base){return {id:'wb'+Date.now()+rid(),name:String(bk.name||base||'导入的世界书').slice(0,40),on:bk.on!==false,bound:[],entries:(bk.entries||[]).map(e=>({id:rid(),comment:e.comment||'',keys:toList(e.keys),content:String(e.content||''),constant:!!e.constant,position:e.position==='before'?'before':'after',on:e.on!==false}))};}
  $('#wbExportDbd').addEventListener('click',()=>{if(!curWb)return;dlJson(wbDbd(curWb),'worldbook-'+safeName(curWb.name)+'.dbd');toast('已导出 .dbd');});
  $('#wbFile').addEventListener('change',async e=>{
    const files=[...(e.target.files||[])];e.target.value='';let n=0;
    for(const f of files){
      try{
        const text=await readAny(f),base=f.name.replace(/\.[^.]+$/,'');let bk=null;const d=dbdOf(text);
        if(d){if(d.type==='worldbook'&&d.book)bk=wbClean(d.book,base);else{toast('「'+f.name+'」是'+(DBD_TYPE[d.type]||'其他类型')+'文件，请到对应的页面导入');continue;}}
        if(!bk&&/^\s*[\[{]/.test(text)){let o=null;try{o=JSON.parse(text);}catch{}if(o)bk=wbFromSt(o,base);}
        if(!bk&&text.trim()){const sec=splitSections(text);bk={id:'wb'+Date.now()+rid(),name:base.slice(0,40),on:true,bound:[],entries:sec||[{id:rid(),comment:base,keys:[],content:text.trim(),constant:true,position:'after',on:true}]};}
        if(!bk){toast('「'+f.name+'」里没有找到世界书条目');continue;}
        data.worldbooks.push(bk);n++;
      }catch(err){toast('导入失败：'+err.message);}
    }
    if(n){save();renderWbList();toast('已导入 '+n+' 本世界书');}
  });

  // ----- presets (SillyTavern chat-completion preset format) -----
  const PR_BUILTIN=[
    {identifier:'main',name:'主提示词 · Main Prompt',role:'system',system_prompt:true,content:'请扮演{{char}}，和{{user}}进行一场自然的对话。以{{char}}的口吻写出{{char}}的下一条回复，保持人设一致，不要替{{user}}说话或行动。'},
    {identifier:'nsfw',name:'辅助提示词 · Auxiliary Prompt',role:'system',system_prompt:true,content:''},
    {identifier:'dialogueExamples',name:'对话示例 · Dialogue Examples',marker:true,hint:'角色的对话示例（本应用的角色卡暂时没有这一栏，先留空位）'},
    {identifier:'jailbreak',name:'后置指令 · Post-History Instructions',role:'system',system_prompt:true,content:''},
    {identifier:'chatHistory',name:'聊天记录 · Chat History',marker:true,hint:'聊天记录会插在这里。排在它后面的提示词，会跟在对话之后发送。同时会在它前面附上记忆、双语和文字图的说明。'},
    {identifier:'worldInfoAfter',name:'世界书（角色后）· World Info (after)',marker:true,hint:'世界书里“发送位置 = 角色设定之后”并且被触发的条目。'},
    {identifier:'worldInfoBefore',name:'世界书（角色前）· World Info (before)',marker:true,hint:'世界书里“发送位置 = 角色设定之前”并且被触发的条目。'},
    {identifier:'enhanceDefinitions',name:'强化角色定义 · Enhance Definitions',role:'system',system_prompt:true,content:'如果{{char}}是公众人物或知名的虚构角色，请结合你已有的常识补充细节，让角色更加真实。'},
    {identifier:'charDescription',name:'角色描述 · Char Description',marker:true,hint:'角色的“核心设定”（在角色编辑页里填的那一大段）。'},
    {identifier:'charPersonality',name:'角色性格 · Char Personality',marker:true,hint:'本应用里性格写在核心设定里，这一栏留空。'},
    {identifier:'scenario',name:'场景 · Scenario',marker:true,hint:'本应用里场景写在核心设定里，这一栏留空。'},
    {identifier:'personaDescription',name:'用户设定 · Persona Description',marker:true,hint:'你当前面具的称呼、年龄和设定。'}
  ];
  const PR_ORDER=['main','worldInfoBefore','personaDescription','charDescription','charPersonality','scenario','enhanceDefinitions','nsfw','worldInfoAfter','dialogueExamples','chatHistory','jailbreak'];
  const bi=id=>PR_BUILTIN.find(x=>x.identifier===id);
  function newPreset(name){
    return {id:'pr'+Date.now()+rid(),name:name||'新的预设',temperature:'',top_p:'',frequency_penalty:'',presence_penalty:'',openai_max_tokens:'',
      prompts:PR_BUILTIN.map(x=>({...x})),prompt_order:[{character_id:100001,order:PR_ORDER.map(id=>({identifier:id,enabled:id!=='enhanceDefinitions'}))}]};
  }
  const ordOf=pr=>{pr.prompt_order=Array.isArray(pr.prompt_order)?pr.prompt_order:[];let o=pr.prompt_order.find(x=>x.character_id===100001)||pr.prompt_order[0];if(!o){o={character_id:100001,order:[]};pr.prompt_order.push(o);}o.order=Array.isArray(o.order)?o.order:[];return o.order;};
  const activePreset=()=>data.presets.find(x=>x.id===data.activePreset)||null;
  function presetFromJson(o,name){
    if(!o||!Array.isArray(o.prompts))return null;
    const pr=newPreset(String(o.name||name||'导入的预设').slice(0,40));
    ['temperature','top_p','frequency_penalty','presence_penalty','openai_max_tokens'].forEach(k=>{if(o[k]!==undefined&&o[k]!==null&&o[k]!=='')pr[k]=o[k];});
    pr.prompts=o.prompts.filter(x=>x&&typeof x==='object').map(x=>{const id=String(x.identifier||('custom_'+rid()));const d=bi(id)||{};return {...d,...x,identifier:id,name:String(x.name||d.name||id),role:x.role||d.role||'system',content:x.content!==undefined?String(x.content):(d.content||''),marker:!!(x.marker||d.marker)};});
    if(Array.isArray(o.prompt_order)&&o.prompt_order.length){pr.prompt_order=JSON.parse(JSON.stringify(o.prompt_order));}
    else pr.prompt_order=[{character_id:100001,order:pr.prompts.map(x=>({identifier:x.identifier,enabled:x.enabled!==false}))}];
    const ids=new Set(pr.prompts.map(x=>x.identifier));
    pr.prompt_order.forEach(g=>(g.order||[]).forEach(r=>{if(!ids.has(r.identifier)&&bi(r.identifier)){pr.prompts.push({...bi(r.identifier)});ids.add(r.identifier);}}));
    return pr;
  }
  function presetToJson(pr){
    const o={name:pr.name};['temperature','top_p','frequency_penalty','presence_penalty','openai_max_tokens'].forEach(k=>{if(pr[k]!==''&&pr[k]!==undefined)o[k]=Number(pr[k]);});
    o.prompts=pr.prompts.map(x=>{const r={identifier:x.identifier,name:x.name,role:x.role||'system'};if(x.marker)r.marker=true;else{r.content=x.content||'';r.system_prompt=!!x.system_prompt;}if(x.when)r.when=x.when;if(x.injection_position!==undefined)r.injection_position=x.injection_position;if(x.injection_depth!==undefined)r.injection_depth=x.injection_depth;return r;});
    o.prompt_order=pr.prompt_order;return o;
  }
  const userCall=p=>((chatMaskOf(p).name||'').trim())||'用户';
  const chatMaskOf=p=>maskFor(p.id);
  function macro(s,p){const d=new Date();return String(s||'').replace(/\{\{char\}\}/gi,pname(p)).replace(/\{\{user\}\}/gi,userCall(p)).replace(/\{\{date\}\}/gi,d.toLocaleDateString('zh-CN')).replace(/\{\{time\}\}/gi,d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}));}
  function bilingualText(p){const b=p.bilingual;return b&&b.on?`\n\n【双语聊天】请使用${b.lang||'英语'}回复。每条回复先写${b.lang||'英语'}原文，然后另起一行只写 === ，再写对应的中文翻译。不要输出其他格式说明。`:'';}
  function textImgText(p){return textImgBase(p)+stickerText(p);}
  function textImgBase(p){return p.textImg!==false?'\n\n【文字图】如果想给用户发一张照片或图片，可以用【图：画面描述】的格式单独成行。':'';}
  function buildPresetMessages(p,pr,hist){
    const out=[],wi=worldInfoFor(p);let histDone=false;
    const sys=(role,c)=>{c=String(c||'').trim();if(c)out.push({role:role||'system',content:c});};
    const histBlock=()=>{if(histDone)return;histDone=true;sys('system',(memoryText(p.id)+bilingualText(p)+textImgText(p)).trim());hist.forEach(m=>out.push(m));};
    const byId={};pr.prompts.forEach(x=>byId[x.identifier]=x);
    ordOf(pr).forEach(r=>{
      if(r.enabled===false)return;const d=byId[r.identifier];if(!d)return;if(d.when&&d.when!==(p.archetype||''))return;
      if(d.identifier==='chatHistory'){histBlock();return;}
      if(d.marker||bi(d.identifier)&&bi(d.identifier).marker){
        switch(d.identifier){
          case 'worldInfoBefore':sys('system',wi.before);break;
          case 'worldInfoAfter':sys('system',wi.after);break;
          case 'charDescription':sys('system',(p.prompt||'').trim()||('你是'+pname(p)+'。'));break;
          case 'personaDescription':sys('system',userInfoText(p.id).trim());break;
        }
        return;
      }
      sys(d.role,macro(d.content,p));
    });
    histBlock();return out;
  }
  let curPr=null;
  function renderPrList(){
    const host=$('#prList');if(!host)return;host.innerHTML='';
    const none=mk('button','mask-item'+(data.activePreset?'':' on'));none.type='button';const ic0=mk('span','drawer-ico');ic0.dataset.icon='preset';const m0=mk('span','hero-meta');m0.append(mk('b','','不使用预设'),mk('small','','直接用角色设定组装提示词'));none.append(ic0,m0,mk('span','mask-tag',data.activePreset?'':'使用中'));
    none.addEventListener('click',()=>{data.activePreset='';save();renderPrList();toast('已停用预设');});host.append(none);
    data.presets.forEach(pr=>{
      const row=mk('div','mask-item'+(pr.id===data.activePreset?' on':''));const ic=mk('span','drawer-ico');ic.dataset.icon='preset';
      const meta=mk('button','hero-meta');meta.type='button';meta.style.cssText='border:0;background:none;padding:0;text-align:left;color:inherit';
      const on=ordOf(pr).filter(r=>r.enabled!==false).length;meta.append(mk('b','',pr.name||'未命名预设'),mk('small','',pr.prompts.length+' 个提示词 · 启用 '+on+' 个'));meta.addEventListener('click',()=>{curPr=pr;openScreen('presetEdit');});
      const use=mk('button','item-del',pr.id===data.activePreset?'使用中':'使用');use.type='button';use.addEventListener('click',()=>{data.activePreset=pr.id;save();renderPrList();toast('已使用「'+(pr.name||'未命名')+'」');});
      row.append(ic,meta,use);host.append(row);
    });hydrateIcons(host);
  }
  function renderPrEdit(){
    const pr=curPr;if(!pr)return;$('#prName').value=pr.name||'';
    [['#prTemp','temperature'],['#prTopP','top_p'],['#prFreq','frequency_penalty'],['#prPres','presence_penalty'],['#prMax','openai_max_tokens']].forEach(([s,k])=>{$(s).value=pr[k]===undefined?'':pr[k];});
    $('#prUse').textContent=pr.id===data.activePreset?'使用中 ✓':'设为使用中';
    const host=$('#prPrompts');host.innerHTML='';const order=ordOf(pr);
    order.forEach((r,i)=>{
      const d=pr.prompts.find(x=>x.identifier===r.identifier);if(!d)return;const isMarker=!!(d.marker||(bi(d.identifier)&&bi(d.identifier).marker));
      const card=mk('div','wb-card'+(r.enabled===false?' off':''));const head=mk('div','wb-head');
      const up=mk('button','pr-mv','↑');up.type='button';up.disabled=i===0;up.addEventListener('click',e=>{e.stopPropagation();[order[i-1],order[i]]=[order[i],order[i-1]];save();renderPrEdit();});
      const dn=mk('button','pr-mv','↓');dn.type='button';dn.disabled=i===order.length-1;dn.addEventListener('click',e=>{e.stopPropagation();[order[i+1],order[i]]=[order[i],order[i+1]];save();renderPrEdit();});
      const sw=mk('input','pr-sw');sw.type='checkbox';sw.checked=r.enabled!==false;sw.addEventListener('change',()=>{r.enabled=sw.checked;card.classList.toggle('off',!sw.checked);save();});
      const title=mk('b','',d.name||d.identifier);const tag=mk('span','wb-tag'+(isMarker?' gray':''),isMarker?'占位块':({system:'系统',user:'用户',assistant:'助手'}[d.role]||'系统'));
      const open=mk('button','pr-mv','›');open.type='button';open.addEventListener('click',()=>card.classList.toggle('open'));
      title.style.cursor='pointer';title.addEventListener('click',()=>card.classList.toggle('open'));
      head.append(up,dn,sw,title,tag,...((d.when&&!isMarker)?[mk('span','wb-tag pr-when',d.when)]:[]),open);
      const body=mk('div','wb-body');
      if(isMarker){body.append(mk('div','pr-hint',(bi(d.identifier)&&bi(d.identifier).hint)||'由程序填入内容，只能开关和调整位置。'));}
      else{
        const f=(label,node)=>{const w=mk('div','field');w.append(mk('label','',label),node);return w;};
        const ni=mk('input');ni.value=d.name||'';ni.addEventListener('input',()=>{d.name=ni.value;title.textContent=ni.value||d.identifier;save();});
        const rs=mk('select');[['system','系统 system'],['user','用户 user'],['assistant','助手 assistant']].forEach(([v,n])=>{const o=mk('option','',n);o.value=v;rs.append(o);});rs.value=d.role||'system';rs.addEventListener('change',()=>{d.role=rs.value;tag.textContent=({system:'系统',user:'用户',assistant:'助手'})[d.role];save();});
        const ci=mk('textarea');ci.value=d.content||'';ci.style.minHeight='120px';ci.addEventListener('input',()=>{d.content=ci.value;save();});
        const ws=mk('select');[['','所有角色'],['年上','仅「年上」的角色'],['年下','仅「年下」的角色'],['同龄','仅「同龄」的角色']].forEach(([v,n])=>{const o=mk('option','',n);o.value=v;ws.append(o);});ws.value=d.when||'';ws.addEventListener('change',()=>{d.when=ws.value;save();renderPrEdit();});
        body.append(f('名称',ni),f('身份',rs),f('适用角色类型',ws),f('内容',ci));
        const act=mk('div','wb-actions');
        if(bi(d.identifier)){const rst=mk('button','mini-btn','恢复默认内容');rst.type='button';rst.addEventListener('click',()=>{d.content=bi(d.identifier).content||'';d.role=bi(d.identifier).role||'system';save();renderPrEdit();});act.append(rst);}
        else{const del=mk('button','mini-btn danger','删除这条提示词');del.type='button';del.addEventListener('click',()=>{if(!confirm('删除这条提示词？'))return;pr.prompts=pr.prompts.filter(x=>x!==d);pr.prompt_order.forEach(g=>g.order=(g.order||[]).filter(x=>x.identifier!==d.identifier));save();renderPrEdit();});act.append(del);}
        body.append(act);
      }
      card.append(head,body);host.append(card);
    });
  }
  const prField=(sel,key)=>$(sel).addEventListener('input',()=>{if(!curPr)return;curPr[key]=$(sel).value;save();});
  [['#prTemp','temperature'],['#prTopP','top_p'],['#prFreq','frequency_penalty'],['#prPres','presence_penalty'],['#prMax','openai_max_tokens']].forEach(a=>prField(a[0],a[1]));
  $('#prName').addEventListener('input',()=>{if(!curPr)return;curPr.name=$('#prName').value;save();renderPrList();});
  $('#prUse').addEventListener('click',()=>{if(!curPr)return;data.activePreset=curPr.id;save();renderPrList();renderPrEdit();toast('已使用「'+(curPr.name||'未命名')+'」');});
  $('#prExport').addEventListener('click',()=>{if(!curPr)return;dlJson(presetToJson(curPr),'preset-'+safeName(curPr.name)+'.json');toast('已导出');});
  $('#prDup').addEventListener('click',()=>{if(!curPr)return;const c=JSON.parse(JSON.stringify(curPr));c.id='pr'+Date.now()+rid();c.name=(curPr.name||'预设')+' 副本';data.presets.push(c);save();curPr=c;renderPrList();renderPrEdit();toast('已复制');});
  $('#prDelete').addEventListener('click',()=>{if(!curPr||!confirm('删除预设「'+(curPr.name||'未命名')+'」？'))return;data.presets=data.presets.filter(x=>x!==curPr);if(data.activePreset===curPr.id)data.activePreset='';curPr=null;save();renderPrList();backSettings();toast('已删除');});
  $('#prAdd').addEventListener('click',()=>{if(!curPr)return;const id='custom_'+rid();curPr.prompts.push({identifier:id,name:'新的提示词',role:'system',content:'',system_prompt:false,marker:false});ordOf(curPr).push({identifier:id,enabled:true});save();renderPrEdit();const cards=$$('#prPrompts .wb-card');const last=cards[cards.length-1];if(last){last.classList.add('open');last.scrollIntoView&&last.scrollIntoView({block:'center'});}});
  $('#prNew').addEventListener('click',()=>{const pr=newPreset('新的预设');data.presets.push(pr);save();curPr=pr;renderPrList();openScreen('presetEdit');});
  $('#prImport').addEventListener('click',()=>$('#prFile').click());
  $('#prExportDbd').addEventListener('click',()=>{if(!curPr)return;dlJson({format:'day-by-day',version:1,type:'preset',exportedAt:Date.now(),preset:JSON.parse(JSON.stringify(curPr))},'preset-'+safeName(curPr.name)+'.dbd');toast('已导出 .dbd');});
  $('#prFile').addEventListener('change',async e=>{
    const files=[...(e.target.files||[])];e.target.value='';let n=0;
    for(const f of files){
      try{
        const text=await readAny(f),base=f.name.replace(/\.[^.]+$/,'');let pr=null,o=null;const d=dbdOf(text);
        if(d){
          if(d.type==='preset'&&d.preset){pr=JSON.parse(JSON.stringify(d.preset));pr.id='pr'+Date.now()+rid();pr.name=String(pr.name||base).slice(0,40);pr.prompts=Array.isArray(pr.prompts)?pr.prompts:[];ordOf(pr);}
          else{toast('「'+f.name+'」是'+(DBD_TYPE[d.type]||'其他类型')+'文件，请到对应的页面导入');continue;}
        }else{
          if(/^\s*[\[{]/.test(text)){try{o=JSON.parse(text);}catch{o=null;}}
          if(o){pr=presetFromJson(o,base);if(!pr){toast(o.entries?'「'+f.name+'」看起来是世界书，请到世界书里导入':'「'+f.name+'」不是预设格式（需要有 prompts 列表）');continue;}}
          else if(text.trim()){pr=newPreset(base.slice(0,40));pr.prompts.find(x=>x.identifier==='main').content=text.trim();}
          else continue;
        }
        data.presets.push(pr);n++;
      }catch(err){toast('导入失败：'+err.message);}
    }
    if(n){save();renderPrList();toast('已导入 '+n+' 个预设');}
  });

  // ----- built-in preset -----
  const LIVE=window.DBD_BUILTIN;
  function livePreset(){
    const pr=newPreset('系统内置提示词');pr.temperature=0.9;
    pr.prompts.find(x=>x.identifier==='main').content=LIVE.main;
    pr.prompts.find(x=>x.identifier==='jailbreak').content=LIVE.post;
    const ord=ordOf(pr);let at=ord.findIndex(r=>r.identifier==='scenario')+1;
    LIVE.prompts.forEach(c=>{pr.prompts.push({identifier:c.id,name:c.name,role:'system',content:c.content,system_prompt:false,marker:false,when:c.when||''});ord.splice(at++,0,{identifier:c.id,enabled:true});});
    return pr;
  }
  if((data.presetSeed||0)<4){
    const olds=data.presets.filter(x=>x.name==='默认 · 活人感'||x.name==='默认 · 活人感 2.0'),lp=livePreset(),wasActive=olds.some(x=>x.id===data.activePreset);
    const prior=data.presets.filter(x=>x.name==='系统内置提示词'&&x.prompts?.some(p=>p.identifier==='main'&&p.content?.startsWith('你就是{{char}}，一个真实生活着的人，此刻正在手机上和{{user}}聊天。你不是AI助手')));
    data.presetSeed=4;for(const p of prior){const m=p.prompts.find(t=>t.identifier==='main');m.content=m.content.replace('你就是{{char}}，一个真实生活着的人，此刻正在手机上和{{user}}聊天。你不是AI助手，也不是在写小说。', LIVE.main.split('后面的角色设定')[0]);}
    for(const p of olds)p.name='旧预设备份 · '+p.id;
    if(!prior.length||wasActive||!data.activePreset)data.presets.unshift(lp);
    if(!data.activePreset||wasActive)data.activePreset=lp.id;save();
  }
  // Add new built-in sections once; never overwrite existing edits or switch presets.
  if((data.presetSeed||0)<5){
    for(const pr of data.presets.filter(p=>p.name==='系统内置提示词')){
      const order=ordOf(pr);let at=order.findIndex(r=>r.identifier==='chatHistory');if(at<0)at=order.length;
      for(const c of LIVE.prompts.filter(p=>['live_consent','live_memory','live_scene','live_repair','live_reality'].includes(p.id))){
        if(pr.prompts.some(p=>p.identifier===c.id))continue;
        pr.prompts.push({identifier:c.id,name:c.name,role:'system',content:c.content,system_prompt:false,marker:false,when:c.when||''});
        order.splice(at++,0,{identifier:c.id,enabled:true});
      }
    }
    data.presetSeed=5;save();
  }
  $('#prLive').addEventListener('click',()=>{const lp=livePreset();data.presets.push(lp);save();renderPrList();toast('已添加「系统内置提示词」');});

  // ----- emoji / stickers -----
  data.emoji=(data.emoji&&Array.isArray(data.emoji.items))?data.emoji:{cats:[],items:[]};if(!Array.isArray(data.emoji.cats))data.emoji.cats=[];
  const EM_UNCAT='未分类';
  const emCatOf=i=>i.cat||EM_UNCAT;
  function emCats(){const s=[...data.emoji.cats];data.emoji.items.forEach(i=>{const c=emCatOf(i);if(c!==EM_UNCAT&&!s.includes(c))s.push(c);});if(data.emoji.items.some(i=>emCatOf(i)===EM_UNCAT))s.push(EM_UNCAT);return s;}
  function emCatOptions(sel,withUncat){sel.innerHTML='';if(withUncat){const o=mk('option','',EM_UNCAT);o.value=EM_UNCAT;sel.append(o);}data.emoji.cats.forEach(c=>{const o=mk('option','',c);o.value=c;sel.append(o);});}
  function parseEmoji(text){
    const items=[],cats=[];let cat=null,skipped=0;
    String(text||'').replace(/\r/g,'').split('\n').forEach(raw=>{
      const line=raw.trim().replace(/^[-*•·]\s+/,'');if(!line)return;
      const isUrl=/https?:\/\/\S|data:image\//i.test(line);
      if(!isUrl){const m=line.match(/^#{1,3}\s*(.+)$/)||line.match(/^【(.+?)】$/)||line.match(/^\[(.+?)\]$/)||line.match(/^(?:分类|类别|category)\s*[:：]\s*(.+)$/i);
        if(m){cat=m[1].trim().replace(/#+$/,'').trim()||null;if(cat===EM_UNCAT)cat=null;if(cat&&!cats.includes(cat))cats.push(cat);return;}
        skipped++;return;}
      const U='(https?:\\/\\/[^\\s]+|data:image\\/[^\\s]+)';
      let m=line.match(new RegExp('^(.+?)\\s*[:：,，|｜\\t]\\s*'+U+'\\s*$','i'))||line.match(new RegExp('^(.+?)\\s+'+U+'\\s*$','i'));
      if(m){items.push({name:m[1].trim().slice(0,20),url:m[2].trim(),cat});return;}
      m=line.match(new RegExp('^'+U+'$','i'));if(m){items.push({name:'表情'+(items.length+1),url:m[1],cat});return;}
      skipped++;
    });
    return {items,cats,skipped};
  }
  function emAdd(list,defCat){let n=0,dup=0;list.forEach(it=>{const cat=it.cat||defCat||EM_UNCAT;if(data.emoji.items.some(x=>x.name===it.name&&x.url===it.url)){dup++;return;}data.emoji.items.push({id:rid(),name:it.name,url:it.url,cat});if(cat!==EM_UNCAT&&!data.emoji.cats.includes(cat))data.emoji.cats.push(cat);n++;});save();return {n,dup};}
  const emTxt=items=>{const by={};items.forEach(i=>{const c=emCatOf(i);(by[c]||(by[c]=[])).push(i);});return Object.keys(by).map(c=>'# '+c+'\n'+by[c].map(i=>i.name+':'+i.url).join('\n')).join('\n\n')+'\n';};
  function emCell(it,onTap){const b=mk('button','em-cell');b.type='button';const im=document.createElement('img');im.loading='lazy';im.referrerPolicy='no-referrer';im.alt=it.name;im.src=it.url;im.addEventListener('error',()=>b.classList.add('bad'));b.append(im,mk('small','',it.name));b.addEventListener('click',()=>onTap(it));return b;}
  function emChips(host,cur,onPick,withAll){
    host.innerHTML='';const all=emCats();
    const add=(label,val)=>{const c=mk('button','bind-chip'+(cur===val?' on':''),label);c.type='button';c.addEventListener('click',()=>onPick(val));host.append(c);};
    add('全部 '+data.emoji.items.length,'');all.forEach(c=>add(c+' '+data.emoji.items.filter(i=>emCatOf(i)===c).length,c));
  }
  let emCur='';
  function renderEmoji(){
    if(emCur&&!emCats().includes(emCur))emCur='';
    emChips($('#emCats'),emCur,v=>{emCur=v;renderEmoji();});
    const host=$('#emGrid');host.innerHTML='';const list=data.emoji.items.filter(i=>!emCur||emCatOf(i)===emCur);
    if(!list.length)host.append(mk('div','empty-line em-empty','还没有表情包。<br>点上面的“添加”或“批量导入”。'));
    host.lastChild&&list.length===0&&(host.lastChild.innerHTML='还没有表情包。<br>点上面的“添加”或“批量导入”。');
    list.forEach(it=>host.append(emCell(it,openEmojiItem)));
  }
  let emEditing=null;
  function openEmojiItem(it){
    emEditing=it||null;emCatOptions($('#emiCat'),true);
    $('#emiTitle').textContent=it?'编辑表情包':'添加表情包';$('#emiName').value=it?it.name:'';$('#emiUrl').value=it?it.url:'';$('#emiCat').value=it?emCatOf(it):(emCur||EM_UNCAT);
    $('#emiDel').hidden=!it;$('#emiPrev').src=it?it.url:'';$('#emiPrev').hidden=!it;openModal('emojiItemModal');
  }
  $('#emiUrl').addEventListener('input',()=>{const u=$('#emiUrl').value.trim();$('#emiPrev').hidden=!u;if(u)$('#emiPrev').src=u;});
  $('#emiFileBtn').addEventListener('click',()=>$('#emiFile').click());
  $('#emiFile').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const d=await shrinkFile(f,256,.8);$('#emiUrl').value=d;$('#emiPrev').src=d;$('#emiPrev').hidden=false;if(!$('#emiName').value.trim())$('#emiName').value=f.name.replace(/\.[^.]+$/,'').slice(0,20);toast('本地图片会占用浏览器存储，建议数量不要太多');}catch{toast('图片读取失败');}});
  $('#emiSave').addEventListener('click',()=>{
    const name=$('#emiName').value.trim(),url=$('#emiUrl').value.trim(),cat=$('#emiCat').value||EM_UNCAT;
    if(!name){toast('先给它起个名字');return;}if(!/^https?:\/\//i.test(url)&&!/^data:image\//i.test(url)){toast('图片链接要以 http:// 或 https:// 开头');return;}
    if(emEditing){emEditing.name=name;emEditing.url=url;emEditing.cat=cat;}else data.emoji.items.push({id:rid(),name,url,cat});
    if(cat!==EM_UNCAT&&!data.emoji.cats.includes(cat))data.emoji.cats.push(cat);save();closeModal('emojiItemModal');renderEmoji();toast('已保存');
  });
  $('#emiDel').addEventListener('click',()=>{if(!emEditing||!confirm('删除这个表情包？'))return;data.emoji.items=data.emoji.items.filter(x=>x!==emEditing);save();closeModal('emojiItemModal');renderEmoji();toast('已删除');});
  $('#emAdd').addEventListener('click',()=>openEmojiItem(null));
  $('#emImport').addEventListener('click',()=>{const s=$('#emImpCat');s.innerHTML='';const o=mk('option','','未分类（或按文本里写的分类）');o.value='';s.append(o);data.emoji.cats.forEach(c=>{const x=mk('option','',c);x.value=c;s.append(x);});s.value=emCur&&emCur!==EM_UNCAT?emCur:'';$('#emImpText').value='';$('#emImpNew').value='';openModal('emojiImportModal');});
  function doEmojiImport(parsed,defCat){const r=emAdd(parsed.items,defCat);renderEmoji();toast(r.n?('已导入 '+r.n+' 个'+(r.dup?'，跳过重复 '+r.dup+' 个':'')+(parsed.skipped?'，有 '+parsed.skipped+' 行没看懂':'')):(parsed.items.length?'这些都已经导入过了':'没有读到「名称:链接」格式的内容'));return r.n;}
  $('#emImpGo').addEventListener('click',()=>{const parsed=parseEmoji($('#emImpText').value);const def=$('#emImpNew').value.trim()||$('#emImpCat').value;if(doEmojiImport(parsed,def))closeModal('emojiImportModal');});
  $('#emImpFileBtn').addEventListener('click',()=>$('#emImpFile').click());
  $('#emImpFile').addEventListener('change',async e=>{
    const files=[...(e.target.files||[])];e.target.value='';const def=$('#emImpNew').value.trim()||$('#emImpCat').value;let total=0;
    for(const f of files){
      try{
        const text=await readAny(f);const d=dbdOf(text);let parsed;
        if(d){if(d.type!=='emoji'){toast('「'+f.name+'」是'+(DBD_TYPE[d.type]||'其他类型')+'文件，请到对应的页面导入');continue;}parsed={items:(d.items||[]).filter(x=>x&&x.url).map(x=>({name:String(x.name||'表情').slice(0,20),url:String(x.url),cat:x.cat&&x.cat!==EM_UNCAT?String(x.cat):null})),cats:d.cats||[],skipped:0};(d.cats||[]).forEach(c=>{if(c&&!data.emoji.cats.includes(c))data.emoji.cats.push(c);});}
        else parsed=parseEmoji(text);
        total+=doEmojiImport(parsed,def);
      }catch(err){toast('导入失败：'+err.message);}
    }
    if(total)closeModal('emojiImportModal');
  });
  $('#emExport').addEventListener('click',()=>{if(!data.emoji.items.length){toast('还没有表情包可以导出');return;}const s=$('#emxScope');s.innerHTML='';const o=mk('option','','全部（'+data.emoji.items.length+' 个）');o.value='';s.append(o);emCats().forEach(c=>{const x=mk('option','',c+'（'+data.emoji.items.filter(i=>emCatOf(i)===c).length+' 个）');x.value=c;s.append(x);});s.value=emCur;openModal('emojiExportModal');});
  const emScoped=()=>{const c=$('#emxScope').value;return data.emoji.items.filter(i=>!c||emCatOf(i)===c);};
  $('#emxTxt').addEventListener('click',()=>{const l=emScoped();downloadBlob(new Blob([emTxt(l)],{type:'text/plain;charset=utf-8'}),'emoji-'+safeName($('#emxScope').value||'全部')+'.txt');closeModal('emojiExportModal');toast('已导出 '+l.length+' 个');});
  $('#emxDbd').addEventListener('click',()=>{const l=emScoped();dlJson({format:'day-by-day',version:1,type:'emoji',exportedAt:Date.now(),cats:data.emoji.cats,items:l.map(i=>({name:i.name,url:i.url,cat:emCatOf(i)}))},'emoji-'+safeName($('#emxScope').value||'全部')+'.dbd');closeModal('emojiExportModal');toast('已导出 '+l.length+' 个');});
  function renderEmCats(){
    const host=$('#emcList');host.innerHTML='';
    if(!data.emoji.cats.length)host.append(mk('div','empty-line','还没有自己建的分类。'));
    data.emoji.cats.forEach(c=>{
      const row=mk('div','em-row');const inp=mk('input');inp.value=c;inp.style.cssText='border:1px solid #e1e1e1;border-radius:12px;padding:9px 12px;font-size:16px;background:#fafafa';
      const n=mk('small','',data.emoji.items.filter(i=>emCatOf(i)===c).length+' 个');
      inp.addEventListener('change',()=>{const nv=inp.value.trim();if(!nv||nv===EM_UNCAT||(nv!==c&&data.emoji.cats.includes(nv))){toast('这个名字不能用');inp.value=c;return;}data.emoji.cats=data.emoji.cats.map(x=>x===c?nv:x);data.emoji.items.forEach(i=>{if(i.cat===c)i.cat=nv;});if(emCur===c)emCur=nv;save();renderEmCats();renderEmoji();});
      const del=mk('button','mini-btn danger','删除');del.type='button';del.style.padding='9px 12px';del.addEventListener('click',()=>{if(!confirm('删除分类「'+c+'」？里面的表情会回到「未分类」。'))return;data.emoji.cats=data.emoji.cats.filter(x=>x!==c);data.emoji.items.forEach(i=>{if(i.cat===c)i.cat=EM_UNCAT;});if(emCur===c)emCur='';save();renderEmCats();renderEmoji();});
      row.append(inp,n,del);host.append(row);
    });
  }
  $('#emCatMgr').addEventListener('click',()=>{renderEmCats();$('#emcNew').value='';openModal('emojiCatModal');});
  $('#emcAdd').addEventListener('click',()=>{const nv=$('#emcNew').value.trim();if(!nv||nv===EM_UNCAT||data.emoji.cats.includes(nv)){toast('分类名为空或已存在');return;}data.emoji.cats.push(nv);save();$('#emcNew').value='';renderEmCats();renderEmoji();});
  // chat side
  let stkCur='';
  function renderSticker(){
    if(stkCur&&!emCats().includes(stkCur))stkCur='';
    emChips($('#stkCats'),stkCur,v=>{stkCur=v;renderSticker();});
    const host=$('#stkGrid');host.innerHTML='';data.emoji.items.filter(i=>!stkCur||emCatOf(i)===stkCur).forEach(it=>host.append(emCell(it,sendSticker)));
  }
  function openStickerPicker(){if(!data.emoji.items.length){toast('还没有表情包，先去导入几个');openScreen('emoji');return;}stkCur='';renderSticker();openModal('stickerModal');}
  $('#stkMgr').addEventListener('click',()=>{closeModal('stickerModal');openScreen('emoji');});
  function sendSticker(it){const p=activePersona();closeModal('stickerModal');pushMsg(p,{role:'user',type:'sticker',content:it.name,data:it.url,time:Date.now()},false);refreshReply();if(data.autoReply&&!chatBusy)replyTo(p);}
  function stickerText(p){
    const it=(data.emoji&&data.emoji.items)||[];if(!it.length)return '';
    const names=[...new Set(it.map(x=>x.name))].slice(0,80);
    return '\n\n【表情包】你可以偶尔用表情包回应对方的情绪（不用每条都发，大多数消息只发文字）。想发时，在消息里另起一行，写成【表情：名称】，名称必须原样取自下面的列表，不要自己编。可用名称：'+names.join('、')+'。';
  }
  function pickSticker(name){
    const n=String(name||'').trim();const all=data.emoji.items;let c=all.filter(x=>x.name===n);if(!c.length)c=all.filter(x=>x.name.includes(n)||(n&&n.includes(x.name)));
    return c.length?c[Math.floor(Math.random()*c.length)]:null;
  }
  function pushReply(p,msg){
    const names=[];const strip=s=>String(s||'').replace(/【表情[：:]\s*([^】\n]+)】/g,(_,x)=>{names.push(x.trim());return '';}).replace(/\n{3,}/g,'\n\n').trim();
    msg.content=strip(msg.content);if(msg.trans){const keep=names.length;msg.trans=strip(msg.trans);names.length=keep;}
    const list=[];if(msg.content)list.push(msg);
    names.forEach(n=>{const it=pickSticker(n);if(it)list.push({role:'assistant',type:'sticker',content:it.name,data:it.url,time:Date.now()});});
    if(!list.length)list.push(msg);else if(!msg.content&&msg.think)list[0].think=msg.think;
    list.forEach((m,i)=>pushMsg(p,m,i===0));
  }
  function updateExtraSums(){
    const e=data.emoji;$('#sumEmoji').textContent=e.items.length?e.items.length+' 个 · '+emCats().length+' 个分类':'还没有表情包';
    $('#sumWb').textContent=data.worldbooks.length?data.worldbooks.length+' 本 · 启用 '+data.worldbooks.filter(b=>b.on!==false).length+' 本':'还没有世界书';
    const pr=activePreset();$('#sumPr').textContent=pr?'使用中：'+(pr.name||'未命名'):'未使用预设';
  }

  $('#splashReplay').addEventListener('click',()=>{if(window.__splash)window.__splash.play();else toast('开屏动画没有加载成功');});
  $('#splashOn').addEventListener('change',()=>{data.splash=$('#splashOn').checked;save();toast(data.splash?'下次打开会播放开屏动画':'已关闭开屏动画');});


  // ----- screen fit (top / bottom bars) -----
  const DBD_VERSION='2026-12-22 · build 13';window.DBD_VERSION=DBD_VERSION;
  const FIT_PRESETS=[['自动（推荐）',null],['iPhone 灵动岛',{top:59,bottom:16,bar:58}],['iPhone 刘海',{top:47,bottom:16,bar:58}],['安卓挖孔屏',{top:30,bottom:10,bar:58}],['无刘海 / 平板 / 电脑',{top:0,bottom:6,bar:58}]];
  function fitCfg(){if(!data.screen||typeof data.screen!=='object')data.screen={mode:'auto',top:0,bottom:8,bar:58};return data.screen;}
  function applyScreen(){
    const s=data.screen,r=document.documentElement.style;if(!s)return;
    if(s.mode==='custom'){r.setProperty('--sat',s.top+'px');r.setProperty('--dock-pad',s.bottom+'px');}else{r.removeProperty('--sat');r.removeProperty('--dock-pad');}
    r.setProperty('--dbd-dock',(s.dock||58)+'px');
    if(s.bar&&s.bar!==58)r.setProperty('--bar-h',s.bar+'px');else r.removeProperty('--bar-h');
  }
  function envInsets(){
    const p=document.createElement('div');p.style.cssText='position:fixed;left:-99px;top:0;visibility:hidden;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';document.body.append(p);
    const cs=getComputedStyle(p),o={top:Math.round(parseFloat(cs.paddingTop)||0),bottom:Math.round(parseFloat(cs.paddingBottom)||0)};p.remove();return o;
  }
  function fitSummary(){const s=fitCfg();$('#sumFit').textContent=s.mode==='custom'?'手动 · 顶 '+s.top+' / 底 '+s.bottom+'px':(s.bar!==58?'自动 · 顶栏 '+s.bar+'px':'按机型自动');}
  function fillFit(){
    const s=fitCfg(),env=envInsets(),standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||(window.matchMedia&&matchMedia('(display-mode: fullscreen)').matches)||navigator.standalone===true;
    $('#fitStatus').innerHTML='当前运行方式：<b>'+(standalone?'主屏幕 App（全屏）':'浏览器页面')+'</b>'+(standalone?'':'。从主屏幕图标打开才是全屏的，方法见下面。')+'<br>系统识别到的安全区：顶部 '+env.top+'px，底部 '+env.bottom+'px。'+(s.mode==='custom'?'现在用的是你手动设置的数值。':'现在用的是自动识别的数值。');
    const top=s.mode==='custom'?s.top:env.top,bottom=s.mode==='custom'?s.bottom:Math.max(env.bottom-18,4);
    $('#fitTop').value=top;$('#fitTopV').textContent=top+'px';$('#fitBottom').value=bottom;$('#fitBottomV').textContent=bottom+'px';$('#fitBar').value=s.bar;$('#fitBarV').textContent=s.bar+'px';
    $('#fitDock').value=s.dock||58;$('#fitDockV').textContent=(s.dock||58)+'px';
    const host=$('#fitPresets');host.innerHTML='';
    FIT_PRESETS.forEach(([n,v])=>{const on=v?(s.mode==='custom'&&s.top===v.top&&s.bottom===v.bottom):s.mode==='auto';const c=mk('button','bind-chip'+(on?' on':''),n);c.type='button';c.addEventListener('click',()=>{if(v){s.mode='custom';s.top=v.top;s.bottom=v.bottom;}else s.mode='auto';applyScreen();save();fitSummary();fillFit();});host.append(c);});
    $('#fitVer').textContent='版本：'+DBD_VERSION+'。如果你更新了文件却没看到变化，对照这个版本号，就能知道网页是不是还在用旧缓存。';
  }
  function fitSlide(key,mode){
    return ()=>{const s=fitCfg(),v=parseInt($(mode).value,10);if(key==='bar'){s.bar=v;}else{if(s.mode!=='custom'){const env=envInsets();s.mode='custom';s.top=env.top;s.bottom=Math.max(env.bottom-18,4);}s[key]=v;}applyScreen();save();fitSummary();$(mode+'V').textContent=v+'px';if(key!=='bar')fillFit();};
  }
  $('#fitTop').addEventListener('input',fitSlide('top','#fitTop'));
  $('#fitBottom').addEventListener('input',fitSlide('bottom','#fitBottom'));
  $('#fitBar').addEventListener('input',fitSlide('bar','#fitBar'));
  $('#fitDock').addEventListener('input',e=>{const s=fitCfg();s.dock=+e.target.value;applyScreen();$('#fitDockV').textContent=s.dock+'px';save();});
  $('#fitAuto').addEventListener('click',()=>{data.screen={mode:'auto',top:0,bottom:8,bar:58};applyScreen();save();fitSummary();fillFit();toast('已恢复自动');});
  $('#fitSplash').addEventListener('click',()=>{if(window.__splash)window.__splash.play();});
  applyScreen();

  // ----- usage detail -----
  function dayList(n){const out=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dateKey(d);out.push({k,d,s:data.usage.days[k]||0});}return out;}
  function showUse(kind){
    const host=$('#useDetail');
    if(!host.hidden&&host.dataset.kind===kind){host.hidden=true;$$('[data-use]').forEach(b=>b.classList.remove('on'));return;}
    host.hidden=false;host.dataset.kind=kind;$$('[data-use]').forEach(b=>b.classList.toggle('on',b.dataset.use===kind));host.innerHTML='';
    const n=kind==='total'?30:7,days=dayList(n),max=Math.max(1,...days.map(x=>x.s)),sum=days.reduce((a,x)=>a+x.s,0),today=days[days.length-1].s;
    const h=mk('h4','',kind==='today'?'今天 · '+fmtDur(today):kind==='week'?'最近 7 天 · 共 '+fmtDur(sum):'最近 30 天 · 共 '+fmtDur(sum));
    let note='';
    if(kind==='today'){const prev=days.slice(0,-1),avg=prev.reduce((a,x)=>a+x.s,0)/6;note=avg>0?'前 6 天平均每天 '+fmtDur(avg)+'，今天是它的 '+Math.round(today/avg*100)+'%。':'前几天还没有使用记录。';}
    else if(kind==='week'){const act=days.filter(x=>x.s>0).length;note='有记录的 '+act+' 天，平均每天 '+fmtDur(sum/7)+'。';}
    else{const act=Object.keys(data.usage.days).length;note='自 '+new Date(data.usage.since).toLocaleDateString('zh-CN')+' 开始统计，累计 '+fmtDur(data.usage.total)+'，有记录的 '+act+' 天，最长的一天 '+fmtDur(Math.max(0,...Object.values(data.usage.days)))+'。';}
    host.append(h,mk('p','',note));
    days.slice().reverse().forEach((x,i)=>{const row=mk('div','use-row'+(i===0?' hi':''));const bar=mk('div','bar');const fill=mk('i');fill.style.width=(x.s/max*100).toFixed(1)+'%';bar.append(fill);row.append(mk('span','',(x.d.getMonth()+1)+'/'+x.d.getDate()+' 周'+'日一二三四五六'[x.d.getDay()]),bar,mk('span','',x.s?fmtDur(x.s):'—'));host.append(row);});
  }
  $$('[data-use]').forEach(b=>b.addEventListener('click',()=>showUse(b.dataset.use)));
  function storeInfo(name,b){
    const arr=v=>Array.isArray(v)?v.length:(v&&typeof v==='object'?Object.keys(v).length:0);
    const msgs=data.personas.reduce((a,p)=>a+((p.chat||[]).length),0);
    const info={'角色与聊天':data.personas.length+' 个角色，共 '+msgs+' 条聊天消息。想省空间可以删掉不用的角色或旧聊天。','相册':arr(data.photos)+' 张照片。图片很占空间，不要的可以在相册里删除。','衣橱':arr(data.wardrobe)+' 件衣物。','记忆库':arr(data.memories)+' 条记忆。','书与媒体':arr(data.books)+' 本书。','API 日志':data.apiLog.length+' 条调用记录，可以在「API 调用日志」里清空。','其他设置与记录':'配置、世界书、预设、表情包、锦鲤收藏、日程等其他数据。'}[name]||'';
    notice(name+' · '+fmtB(b),info);
  }

  // ----- API log (tap to expand, filter, export) -----
  let logFilter='all';
  const LOG_FILTERS=[['all','全部'],['bad','失败'],['chat','对话'],['image','生图'],['other','其他']];
  function renderLog(){
    const host=$('#logList');host.innerHTML='';const L=data.apiLog,todayK=dateKey(new Date());
    const todayN=L.filter(x=>dateKey(new Date(x.t))===todayK).length,ok=L.filter(x=>x.ok).length,tk=L.reduce((a,x)=>a+(x.tokens||0),0);
    $('#logSum').textContent=L.length?`今日 ${todayN} 次 · 共记录 ${L.length} 次 · 成功 ${Math.round(ok/L.length*100)}%`+(tk?` · 累计约 ${tk} tokens`:''):'还没有 API 调用记录。';
    const fh=$('#logFilter');fh.innerHTML='';LOG_FILTERS.forEach(([v,n])=>{const c=mk('button','bind-chip'+(logFilter===v?' on':''),n);c.type='button';c.addEventListener('click',()=>{logFilter=v;renderLog();});fh.append(c);});
    const pass=x=>logFilter==='all'||(logFilter==='bad'&&!x.ok)||(logFilter==='chat'&&x.kind==='chat')||(logFilter==='image'&&x.kind==='image')||(logFilter==='other'&&x.kind!=='chat'&&x.kind!=='image');
    const list=L.filter(pass);
    if(L.length&&!list.length)host.append(mk('div','empty-line','这个筛选下没有记录。'));
    list.slice(0,120).forEach(x=>{
      const el=document.createElement('div');el.className='log-item';
      const top=document.createElement('div');top.className='log-top';
      const k=document.createElement('span');k.className='k';k.textContent=KIND_NAME[x.kind]||x.kind||'调用';
      const st=document.createElement('span');st.className=x.ok?'ok':'bad';st.textContent=x.ok?'成功':'失败'+(x.status?' · '+x.status:'');
      const tm=document.createElement('time');tm.textContent=new Date(x.t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
      top.append(k,st,tm);el.append(top);
      const sub=document.createElement('div');sub.className='log-sub';sub.textContent=[x.profile,x.model,x.ms!=null?x.ms+' ms':'',x.tokens?x.tokens+' tokens':'',x.who].filter(Boolean).join(' · ');el.append(sub);
      if(x.err){const er=document.createElement('div');er.className='log-err';er.textContent=x.err;el.append(er);}
      const dt=mk('div','log-detail');
      [['时间',new Date(x.t).toLocaleString('zh-CN')],['用途',KIND_NAME[x.kind]||x.kind||'调用'],['配置',x.profile],['模型',x.model],['对象',x.who],['结果',x.ok?'成功':'失败'+(x.status?'（状态码 '+x.status+'）':'')],['耗时',x.ms!=null?x.ms+' 毫秒':''],['用量',x.tokens?x.tokens+' tokens':''],['错误',x.err]].forEach(([a,b])=>{if(!b)return;const r=mk('div');r.append(mk('span','',a),mk('span','',String(b)));dt.append(r);});
      el.append(dt);el.addEventListener('click',()=>el.classList.toggle('open'));host.append(el);
    });
  }
  $('#logExport').addEventListener('click',()=>{if(!data.apiLog.length){toast('还没有日志');return;}dlJson(data.apiLog.map(x=>({...x,time:new Date(x.t).toISOString()})),'api-log.json');toast('已导出，里面没有 Key 和聊天内容');});

  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){navigator.serviceWorker.register('sw.js').catch(()=>{});}

  // Calendar + tasks
  function taskById(id){return data.tasks.find(t=>String(t.id)===String(id));}
  function toggleTask(id){const t=taskById(id);if(!t)return;t.done=!t.done;save();renderCalendar();syncHome();}
  function deleteTask(id){data.tasks=data.tasks.filter(t=>String(t.id)!==String(id));save();renderCalendar();syncHome();toast('日程已删除');}
  function taskRow(t,withDelete=false){const row=document.createElement('div');row.className='task-row';const check=document.createElement('input');check.type='checkbox';check.className='task-check';check.checked=!!t.done;check.setAttribute('aria-label','完成任务');check.addEventListener('change',()=>toggleTask(t.id));const label=document.createElement('span');label.className='task-label-stack';const name=document.createElement('span');name.className='task-name'+(t.done?' done':'');name.textContent=t.title;label.append(name);if(t.note){const note=document.createElement('span');note.className='task-note';note.textContent=t.note;label.append(note);}const time=document.createElement('span');time.className='task-time';time.textContent=t.time||'';row.append(check,label,time);if(withDelete){const del=document.createElement('button');del.className='text-link';del.textContent='×';del.style.fontSize='17px';del.addEventListener('click',()=>deleteTask(t.id));row.append(del);}return row;}
  function renderCalendar(){const year=shownMonth.getFullYear(),month=shownMonth.getMonth();$('#monthLabel').textContent=`${year} 年 ${month+1} 月`;const first=new Date(year,month,1),start=first.getDay(),days=new Date(year,month+1,0).getDate(),prevDays=new Date(year,month,0).getDate();const grid=$('#calendarGrid');grid.innerHTML='';for(let i=0;i<42;i++){let n,dt,muted=false;if(i<start){n=prevDays-start+i+1;dt=new Date(year,month-1,n);muted=true;}else if(i>=start+days){n=i-(start+days)+1;dt=new Date(year,month+1,n);muted=true;}else{n=i-start+1;dt=new Date(year,month,n);}const key=dateKey(dt),dayTasks=data.tasks.filter(t=>t.date===key);const b=document.createElement('button');b.className='cal-day'+(muted?' muted':'')+(key===dateKey(today)?' today':'')+(key===selectedDate?' selected':'');b.innerHTML=`<span class="day-number">${n}</span><span class="dots">${dayTasks.slice(0,3).map(()=>'<i></i>').join('')}</span>`;b.addEventListener('click',()=>{selectedDate=key;if(muted)shownMonth=new Date(dt.getFullYear(),dt.getMonth(),1);renderCalendar();});grid.append(b);}
    const d=parseDate(selectedDate);$('#selectedDayLabel').textContent=`${d.getMonth()+1}月${d.getDate()}日 · ${weekday(d)}`;const dayTasks=data.tasks.filter(t=>t.date===selectedDate).sort((a,b)=>(a.time||'').localeCompare(b.time||''));$('#selectedDayCount').textContent=`${dayTasks.length} 项安排`;const host=$('#dayTaskList');host.innerHTML='';if(!dayTasks.length)host.innerHTML='<div class="empty" style="padding:12px 0 7px">这一天还没有安排。<br>可以给未来的自己留一句提醒。</div>';else dayTasks.forEach(t=>host.append(taskRow(t,true)));
    const mTasks=data.tasks.filter(t=>t.date.startsWith(`${year}-${String(month+1).padStart(2,'0')}`));$('#monthTodoCount').textContent=mTasks.length;$('#monthDoneCount').textContent=mTasks.filter(t=>t.done).length;$('#monthDaysCount').textContent=new Set(mTasks.map(t=>t.date)).size;
  }
  $('#prevMonth').addEventListener('click',()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()-1,1);renderCalendar();});$('#nextMonth').addEventListener('click',()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,1);renderCalendar();});$('#todayMonth').addEventListener('click',()=>{shownMonth=new Date(today.getFullYear(),today.getMonth(),1);selectedDate=dateKey(today);renderCalendar();});
  function addTask(title,date,time='',note=''){if(!title.trim()){toast('先写下待办内容吧');return false;}data.tasks.push({id:Date.now()+Math.random(),title:title.trim(),date:date||dateKey(new Date()),time,note,done:false});save();syncHome();renderCalendar();return true;}
  $('#addTaskOpen').addEventListener('click',()=>{$('#taskTitle').value='';$('#taskDate').value=selectedDate||dateKey(new Date());$('#taskTime').value='';$('#taskNote').value='';openModal('taskModal');});
  $('#saveTask').addEventListener('click',()=>{if(addTask($('#taskTitle').value,$('#taskDate').value,$('#taskTime').value,$('#taskNote').value)){closeModal('taskModal');toast('已经写进日历');}});
  $('#quickTaskAdd').addEventListener('click',()=>{const ok=addTask($('#quickTaskInput').value,selectedDate);if(ok){$('#quickTaskInput').value='';toast('已添加到这一天');}});$('#quickTaskInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('#quickTaskAdd').click();});
  // Day by Day desktop interactions
  const homeTrack=$('#homeSwipeTrack');let homeTouchX=0,homeTouchY=0,homeScreen=0;
  function setHomeScreen(n){homeScreen=n?1:0;homeTrack.style.transform=homeScreen?'translateX(-50%)':'translateX(0)';}
  $('#page-home').addEventListener('touchstart',e=>{const t=e.changedTouches[0];homeTouchX=t.clientX;homeTouchY=t.clientY;},{passive:true});
  $('#page-home').addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-homeTouchX,dy=t.clientY-homeTouchY;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.25)setHomeScreen(dx<0?1:0);},{passive:true});
  $('#page-home').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')setHomeScreen(1);if(e.key==='ArrowRight')setHomeScreen(0);});
  $$('.home-page-hint').forEach(h=>h.addEventListener('click',()=>setHomeScreen(h.closest('#homeAppsScreen')?0:1)));
  $('#calendarFishEntry').addEventListener('click',()=>go('fish'));
  $('#editAlmanac').addEventListener('click',()=>{const suitable=prompt('今日宜做什么？',almanacCopy.suitable||'阅读　散步　写作');if(suitable===null)return;const avoid=prompt('今日忌做什么？',almanacCopy.avoid||'拖延　熬夜　匆忙');if(avoid===null)return;const eat=prompt('今天适合吃什么？',almanacCopy.eat||'热汤　时令水果');if(eat===null)return;const doWhat=prompt('今天适合做什么？',almanacCopy.do||'整理房间　慢走');if(doWhat===null)return;const color=prompt('今日幸运色名称',almanacCopy.color||'墨灰');if(color===null)return;almanacCopy.suitable=suitable;almanacCopy.avoid=avoid;almanacCopy.eat=eat;almanacCopy.do=doWhat;almanacCopy.color=color;localStorage.setItem('day_by_day_almanac',JSON.stringify(almanacCopy));renderDesktopCalendar();});
  function renderHomePersona(){const p=data.personas?.find(x=>x.id===data.activePersona)||data.personas?.[0];if(!p)return;$('#homePersonaName').innerHTML='';$('#homePersonaName').textContent=pname(p)+' · 今日来信';$('#homePersonaAvatar').textContent=((p.name||'').trim()||'✧').slice(0,1);const last=(p.chat||[]).filter(m=>m.role==='assistant').slice(-1)[0];$('#homePersonaText').textContent=p.homeMessage||localStorage.getItem('day_by_day_persona_note')||last?.content||'今天也给自己留一点时间吧。慢慢来，我在这里。';}
  $('#editPersonaNote').addEventListener('click',()=>{const p=data.personas?.find(x=>x.id===data.activePersona)||data.personas?.[0];const current=$('#homePersonaText').textContent;const msg=prompt('编辑桌面上的角色留言',current);if(msg===null)return; if(p){p.homeMessage=msg.trim();}localStorage.setItem('day_by_day_persona_note',msg.trim());$('#homePersonaText').textContent=msg.trim();});
  // Init
  resetFishDay();loadSettings();hydrateIcons();syncHome();renderCharacterList();renderChat();renderFish();renderAlbum();renderCalendar();showPage('home');
})();

