import {stillLife,icon} from './art.js?v=1';
import {checkLegacy} from './legacy.js?v=1';
const by=id=>document.getElementById(id);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
const date=d=>`${d.slice(0,4)} 年 ${Number(d.slice(5,7))} 月 ${Number(d.slice(8,10))} 日`;
const action=(key,title,css='',arg='')=>`<button type="button" data-do="${key}" data-to="${escape(arg)}" class="${css}">${title}</button>`;
const itemOption=(id,title)=>`<option value="${escape(id)}">${escape(title)}</option>`;
const bay=(k,title,body,intro='')=>`<section class="bay"><div class="kicker">${escape(k)}</div><h1>${escape(title)}</h1>${intro?`<p class="intro">${escape(intro)}</p>`:''}${body}</section>`;
const sectionHead=(name,meta='')=>`<div class="sectionhead"><h2>${name}</h2>${meta}</div>`;
const cover=(shape,style='')=>`<span class="jacket ${style}">${icon[shape]}</span>`;
const row=(title,caption,art='')=>`${art}<span class="info"><span class="ch-name">${escape(title)}</span><small>${escape(caption)}</small></span><span class="arr" aria-hidden="true">›</span>`;
const validLibrary=v=>v&&typeof v.owner==='boolean'&&Array.isArray(v.channels)&&Array.isArray(v.issues)
 &&v.channels.every(c=>c&&typeof c.id==='string'&&typeof c.title==='string')
 &&v.issues.every(i=>i&&typeof i.title==='string'&&typeof i.id==='string'&&/^\d{4}-\d\d-\d\d$/.test(i.day)&&typeof i.can_download==='boolean'&&v.channels.some(c=>c.id===i.channel_id));
const hasIssue=(rows,id)=>rows.find(i=>i.id===id);
const message=e=>({'23505':'已有相同内容或授权范围重叠，请先核对原记录。','22023':'请核对输入内容和读者码是否仍有效。','42501':'当前账号没有这项权限，请刷新书房。','PGRST202':'这项服务暂未开通。','file':'请选择 4 MB 以内、可正常打开的 PDF 文件。','fields':'请填写完整内容，并核对日期和字数。','busy':'服务未返回确认。请先刷新核对，避免重复提交。'}[e?.code]||'连接暂时中断，请稍后再试。');
const fail=code=>{throw Object.assign(Error(),{code})};
async function attach(file){
 if(!file?.name)return;
 if(!file.size||file.size>4194304||!file.name.toLowerCase().endsWith('.pdf'))fail('file');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')fail('file');
 let data='';
 for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(data);
}

// Each mount lives for one signed-in identity only. No reader data in URLs or browser storage.
export function mount({rpc,demo=null,leave,alive,lock}){
 const desk=by('desk'),dialog=by('prompt'),back=by('back');
 let lib=null,legacy={},status='loading',screen='home',current='',busy=false,closed=false;
 let revision=0,prev,noticeTimer,monitor,objectURL,codeValue='',ticket=0,writePending=false;
 const ok=()=>!closed&&alive();
 const cancel=()=>{if(dialog.open)dialog.close('no');clearTimeout(monitor);clearTimeout(noticeTimer);
   by('notice').hidden=true;by('notice').textContent='';if(objectURL)URL.revokeObjectURL(objectURL);objectURL=null};
 const study=async(p_action,p_data={})=>{
   if(!ok())fail('stale');
   const data=await rpc('study_action',{p_action,p_data});
   if(!ok())fail('stale');
   return data;
 };
 function flash(s){
   if(!ok())return;
   by('notice').textContent=s;by('notice').hidden=false;
   clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{if(ok())by('notice').hidden=true},4600);
 }
 function ask(title,text,label){
   clearTimeout(noticeTimer);by('notice').hidden=true;
   by('question').textContent=title;by('detail').textContent=text;
   dialog.querySelector('[value="yes"]').textContent=label;dialog.returnValue='no';
   return new Promise(resolve=>{
     dialog.onclose=()=>{const yes=dialog.returnValue==='yes';by('question').textContent='';by('detail').textContent='';resolve(yes&&ok())};
     dialog.showModal();dialog.querySelector('[value="no"]').focus();
   });
 }
 function display(name,html,onBack=null,key=''){
   if(!ok())return;
   cancel();revision++;screen=name;current=key;codeValue='';prev=onBack;
   by('hide').hidden=false;
   back.innerHTML='<span aria-hidden="true">‹</span> '+(onBack?'返回书房':'我的阅读');
   back.href=onBack||demo?'#':'/account/';
   desk.innerHTML=html;window.scrollTo(0,0);desk.focus({preventScroll:true});
   if(!demo&&lib&&!lib.owner)watch(revision);
 }
 function watch(r){
   monitor=setTimeout(async()=>{
     if(!ok()||r!==revision)return;
     try{
       const v=await study('library');
       if(r!==revision)return;
       if(!validLibrary(v)||JSON.stringify(v)!==JSON.stringify(lib)){await reload();return}
       watch(r);
     }catch{if(ok()&&r===revision)lock()}
   },30000);
 }
 const info=id=>lib?.channels.find(c=>c.id===id);
 const find=id=>lib?.issues.find(i=>i.id===id);
 const within=id=>lib.issues.filter(i=>i.channel_id===id);
 const listChannels=()=>lib.channels.map(c=>itemOption(c.id,c.title)).join('');
 const toolbar=()=>lib?.owner?
   `<nav class="tools" aria-label="站主操作">${action('write',icon.write+'写文章','primary')}${action('create',icon.add+'新建栏目')}${action('access',icon.key+'授权管理','trailing')}</nav>`:
   lib?`<nav class="tools" aria-label="读者操作">${action('code',icon.key+'我的读者码','primary')}${action('reload','刷新书房','trailing')}</nav>`:'';
 const accessLink=()=>!demo&&(legacy.morning?.owner===true||legacy.founders?.owner===true)
   ? '<a class="link" href="/account/reading-access/">阅读授权　›</a>' : '';
 const periodicals=()=>legacyRow('morning')+legacyRow('founders')+accessLink();
 const nameOf=id=>id==='morning'?'世界晨报':'创始人晨读';
 function legacyRow(id){
   const v=legacy[id],m=id==='morning';
   const note=({ready:v?.latest?`${v.latest.replaceAll('-','.')}　·　共 ${v.count} 期`:'已开放',denied:m&&!demo?'可凭注册邮箱或读者码申请':'此账号尚未获授权',pending:m?'读者授权尚未开通':'私人书库暂未就绪',empty:'暂无已发行的刊物',error:'暂时无法核验，可打开原入口'})[v?.status]||'正在核对…';
   const body=row(nameOf(id),note,cover(id,m?'':'clay'));
   return !demo&&['ready','error','empty'].includes(v?.status)||(!demo&&m&&v?.status==='denied')
       ?`<a class="line" href="${escape(v.href)}">${body}</a>`:action('legacy',body,'line',id);
 }
 const paper=(i,showChannel)=>action('read',row(i.title, [showChannel?info(i.channel_id)?.title:i.day.slice(0,4)+' 年',i.can_download?'附 PDF':''].filter(Boolean).join('　·　'),`<span class="num">${i.day.slice(5).replace('-','.')}</span>`),'line',i.id);
 function myColumns(){
   if(status==='loading')return '<p class="note" role="status">正在核对自建栏目…</p>';
   if(!lib)return `<p class="note">${status==='pending'?'自建栏目尚未开通。你仍可进入已有期刊。':'暂时未能读取自建栏目。'}<br>${action('reload','重新检查')}</p>`;
   if(!lib.channels.length)return lib.owner?`<p class="empty">从一个栏目开始。新建后，默认只有你能阅读。</p>`:`<p class="empty">还没有获准阅读的文章。将读者码交给站主，由站主选择开放的内容。</p>`;
   return lib.channels.map((c,i)=>{
     const rows=within(c.id);
     return action('channel',row(c.title,rows.length?`${rows.length} 篇　·　最近更新 ${rows[0].day.replaceAll('-','.')}`:'暂无文章',cover(i%2?'leaf':'notes',i%2?'celadon':'linen')),'line',c.id);
   }).join('');
 }
 function home(){
   const t=today();
   const suffix=lib?.owner?'我的栏目':'获准阅读';
   const tag=lib?`<span>${lib.channels.length} 栏</span>`:'';
   display('home',`<div class="hero"><div><p class="kicker">何华清</p><h1>私人书房</h1><p class="date">${date(t)}　周${'日一二三四五六'[new Date(t).getUTCDay()]}</p></div>${stillLife}</div>
   ${toolbar()}<div class="shelves"><section>${sectionHead('每日晨读',action('reload','刷新'))}<div id="legacyRows">${periodicals()}</div></section>
   <section>${sectionHead(lib?suffix:'自建栏目',tag)}${myColumns()}</section></div>
   ${lib?.issues.length?`<section class="recent">${sectionHead('最近文章','<span>按刊发日期</span>')}${lib.issues.slice(0,4).map(i=>paper(i,true)).join('')}</section>`:''}
   ${demo?`<div class="try"><span>本地体验用的是虚构示例。操作只保留在本页，刷新页面即重置。</span>${action('help','体验指引')}</div>`:''}`);
 }
 async function reload(then){
   const n=++ticket;cancel();legacy={};status='loading';lib=null;
   desk.innerHTML='<div class="idle"><h1>私人书房</h1><p role="status">正在打开书房…</p></div>';
   // A slow new service must not block the original publication links.
   const advance=setTimeout(()=>{if(ok()&&ticket===n&&status==='loading'&&!demo&&!then)home()},550);
   const pending=['morning','founders'].map(async id=>{
     const v=await checkLegacy(id,rpc);
     if(ok()&&n===ticket){legacy[id]=v;const el=by('legacyRows');if(el)el.innerHTML=periodicals()}
   });
   try{
     const data=await study('library');if(!ok()||n!==ticket)return;
     if(!validLibrary(data))throw Error();lib=data;status='ready';
   }catch(e){if(!ok()||n!==ticket)return;lib=null;status=['PGRST202','42883'].includes(e.code)?'pending':'error'}
   clearTimeout(advance);if(!ok()||n!==ticket)return;
   if(then&&lib)await then();else home();
   void Promise.all(pending);
 }
 function channel(id){
   const c=info(id);if(!c)return home();
   const a=within(id);
   display('channel',bay('私人书房',c.title,`<div class="list">${sectionHead(`共 ${a.length} 篇`,lib.owner?action('write','写入本栏','',id):'')}${a.map(i=>paper(i,false)).join('')||'<p class="empty">这个栏目还没有文章。</p>'}</div>`),home,id);
 }
 async function read(id){
   const i=find(id);if(!i)return home();
   const result=await study('read',{issue_id:id});
   if(typeof result?.body!=='string')throw Error();
   display('read',`<article class="bay"><p class="kicker">${escape(info(i.channel_id).title)}</p><h1>${escape(i.title)}</h1>
   <div class="folio">${date(i.day)}　·　${lib.owner?'站主阅读':'获准阅读'}${i.has_pdf&&!i.can_download?'　·　仅在线阅读':''}</div>
   <div class="prose">${escape(result.body)}</div><div class="actions">${action('channel','本栏目录','outline',i.channel_id)}${i.can_download?action('pdf','下载 PDF','primary',id):''}</div></article>`,home,id);
 }
 async function download(id){
   if(!find(id)?.can_download||screen!=='read'||current!==id)return;
   const {pdf_b64}=await study('pdf',{issue_id:id});
   if(!pdf_b64||pdf_b64.length>5592408)throw Error();
   const bytes=atob(pdf_b64);
   if(!bytes.startsWith('%PDF-')||bytes.length>4194304)throw Error();
   const again=await study('library');
   if(!validLibrary(again)||!hasIssue(again.issues,id)?.can_download)fail('42501');
   if(!ok()||screen!=='read'||id!==current)return;
   if(objectURL)URL.revokeObjectURL(objectURL);
   objectURL=URL.createObjectURL(new Blob([Uint8Array.from(bytes,s=>s.charCodeAt(0))],{type:'application/pdf'}));
   const link=document.createElement('a');link.href=objectURL;link.download='书房_'+find(id).day+'.pdf';link.click();flash('已请求下载。请妥善保管本地副本。');
   const local=objectURL;setTimeout(()=>URL.revokeObjectURL(local),45000);
 }
 function submitButton(label){return `<div class="actions">${action('home','取消')}<button class="primary" type="submit">${label}</button></div>`}
 function create(){
   display('create',bay('站主 · 栏目','新建栏目',`<form id="create" autocomplete="off"><label>栏目名称<input name="title" maxlength="60" placeholder="例如，读书札记" required></label>${submitButton('创建栏目')}</form>`,'新栏目只有你能看。以后可以按文章或整栏开放阅读。'),home);
 }
 function write(id){
   if(!lib.channels.length){create();return flash('先建一个栏目，再写第一篇文章。')}
   display('write',bay('站主 · 发文','写文章',`<form id="write" autocomplete="off">
    <div class="pair"><label>收录栏目<select id="chosen" name="channel_id">${listChannels()}</select></label><label>刊发日期<input type="date" name="day" required max="${today()}" value="${today()}"></label></div>
    <p id="audience" class="fine"></p>
    <label>标题<input name="title" maxlength="120" required placeholder="给文章起一个名字"></label>
    <label>正文<textarea name="body" required maxlength="100000" placeholder="写下正文，或粘贴已整理的纯文字。" spellcheck="false"></textarea></label>
    <label>附上 PDF（选填）<input type="file" name="pdf" accept=".pdf,application/pdf"><small>文件最大 4 MB。下载权限由你在授权时单独决定。</small></label>
    ${submitButton('核对并刊发')}</form>`,demo?'仅供体验，请使用虚构内容。关闭或刷新页面后不会保留。':'正文只支持纯文字。请先保存你的原稿，离开本页不会保留草稿。'),home);
   if(id&&info(id))by('chosen').value=id;
   by('audience').textContent='获准阅读整栏的读者，也能读到这篇新文章。';
 }
 async function access(){
   const {grants}=await study('grants');
   const table=grants.map(g=>`<div class="access"><div><b>${escape(g.label)}</b><small>${escape(info(g.channel_id)?.title)}　·　${escape(g.issue_id?find(g.issue_id)?.title:'整栏，含以后新增文章')}<br>${g.can_download?'允许下载 PDF':'仅在线阅读'}</small></div>${action('revoke','收回','',g.id)}</div>`).join('');
   const existing=sectionHead('已开放的阅读',`<span>${grants.length} 项</span>`)+(table||'<p class="empty">目前只有你能阅读自建栏目的文章。</p>');
   display('access',bay('站主 · 自建栏目','授权管理',`${grants.length?existing+sectionHead('新增授权'):''}${lib.channels.length?`<form id="grant" autocomplete="off"><div class="pair">
    <label>读者码<input name="code" id="grantCode" placeholder="读者提供的 16 位码" autocapitalize="characters" maxlength="23" required></label>
    <label>读者备注<input name="label" placeholder="仅自己可见的称呼" maxlength="40" required></label></div>
    <label>栏目<select id="scope" name="channel_id">${listChannels()}</select></label>
    <label>开放范围<select id="piece" name="issue_id" required></select></label>
    <label class="check"><input type="checkbox" name="allow" id="allow"><span>允许下载 PDF<br><small>已下载的文件和截图无法远程收回。</small></span></label>
    <div class="actions">${action('home','返回')}<button type="submit" class="primary">核对授权</button></div>
    </form>`:action('create','先新建栏目','outline')}
    ${grants.length?'':existing}
    <p class="note">本页只管理自建栏目。两份晨刊的权限请在「阅读授权」中管理。${!demo&&legacy.morning?.owner?'<br><a class="link" href="/account/reading-access/">阅读授权</a>':''}</p>`,demo?'可直接模拟读者申请，也可以切换成读者，亲自生成一次性读者码。':'请读者用自己的账号生成一次性读者码。核实对方身份后，选择开放范围。'),home);
   if(!by('scope'))return;
   if(demo&&demo.code&&by('grant').elements.label)by('grant').elements.label.value='示例读者';
   if(demo&&!demo.code){by('grant').insertAdjacentHTML('afterbegin',action('exampleReader','模拟读者申请，填入示例码','link'))}
   if(demo?.code)by('grantCode').value=demo.code;
   const choices=()=>{
     by('piece').innerHTML=itemOption('','请选择开放范围')+within(by('scope').value).map(i=>itemOption(i.id,i.day+' · '+i.title)).join('')+itemOption('*','整栏，含全部往期与以后新增文章');
     by('allow').checked=false;by('allow').disabled=false;
   };
   by('scope').onchange=choices;choices();
   by('piece').onchange=()=>{const i=find(by('piece').value);by('allow').checked=false;by('allow').disabled=!!i&&!i.has_pdf};
 }
 async function revoke(id){
   const g=(await study('grants')).grants.find(x=>x.id===id);if(!g)fail('22023');
   if(!await ask('收回阅读权限？',`${g.label}　·　${info(g.channel_id).title}\n${g.issue_id?find(g.issue_id).title:'整栏，含全部往期与以后新增文章'}\n收回后无法再次打开或下载。已保存的副本仍会保留。`,'收回权限'))return;
   const v=await change('revoke',{grant_id:id});if(v.ok!==true)fail('busy');
   if(demo)demo.code='';
   await access();flash('已收回这项阅读权限。');
 }
 function reader(code=null){
   display('code',bay('读者 · 自建栏目','我的读者码',`${code?`<p class="code" id="pass">${escape(code.code.match(/.{4}/g).join(' '))}</p><p class="fine">有效至北京时间 ${new Date(Date.parse(code.expires_at)+28800000).toISOString().slice(11,16)}。只能使用一次。</p>`:''}
    <div class="actions">${code?action('copy','复制读者码','outline'):''}${action('generate',code?'重新生成':'生成读者码','primary')}</div>
    <p class="note">${demo?'切换到站主，进入「授权管理」即可试着给自己开放一篇文章。':'只交给站主。读者码 30 分钟有效，重新生成会使旧码失效。'}<br>自建栏目和《世界晨报》的读者码不通用。</p>`,'生成后交给站主。站主确认开放的范围后，回到书房刷新即可阅读。'),home);
   codeValue=code?.code||'';
 }
 async function change(name,data){
   if(writePending)return fail('busy');
   writePending=true;
   try{return await study(name,data)}
   catch(e){if(!['22023','42501','23505','PGRST202'].includes(e.code))fail('busy');throw e}
   finally{writePending=false}
 }
 async function submit(f){
   const fields=new FormData(f),v=k=>String(fields.get(k)||'').trim();
   if(!lib?.owner)fail('42501');
   if(f.id==='create'){
     if(!v('title'))fail('fields');
     if(['创始人晨读','世界晨报','私人晨读','何华清的世界晨报','何华清的创始人晨读'].includes(v('title')))return flash('请与已有期刊区分，换一个栏目名。');
     const r=await change('create',{title:v('title')});
     await reload(()=>channel(r.id));flash('新栏目已创建，目前仅自己可见。');return;
   }
   const cid=v('channel_id'),c=info(cid);if(!c)fail('fields');
   if(f.id==='write'){
     const item={channel_id:cid,title:v('title'),body:fields.get('body'),day:v('day')};
     if(!item.title||!item.body?.trim()||item.day>today()||!item.day)fail('fields');
     const pdf=await attach(fields.get('pdf'));if(pdf)item.pdf_b64=pdf;
     const shared=(await study('grants')).grants.filter(g=>g.channel_id===cid&&!g.issue_id);
     if(!await ask('刊发到「'+c.title+'」？',`《${item.title}》\n${item.day}　·　${pdf?'附件 '+fields.get('pdf').name:'仅正文'}\n${shared.length?'已有 '+shared.length+' 位整栏读者可阅读本篇。':'目前只有你能阅读本篇。'}${demo?'\n仅在本次体验中生效。':'\n请核对定稿，刊发后暂不支持修改。'}`,'确认刊发'))return;
     const r=await change('publish',item);await reload(()=>read(r.id));flash('文章已收入书房。');return;
   }
   if(f.id==='grant'){
     const code=v('code').toUpperCase().replace(/[\s-]/g,''),label=v('label'),issue_id=v('issue_id')==='*'?null:v('issue_id'),can_download=fields.has('allow');
     if(!/^[A-F0-9]{16}$/.test(code)||!label)return flash('请填写 16 位读者码和读者备注。');
     if(issue_id!==null&&find(issue_id)?.channel_id!==cid)fail('fields');
     const summary=issue_id?'仅限《'+find(issue_id).title+'》':'整栏，含全部往期与以后新增文章';
     if(!await ask('确认开放阅读？',`${label}　·　读者码末四位 ${code.slice(-4)}\n${c.title}\n${summary}\n${can_download?'允许下载 PDF，已下载文件无法收回。':'只开放在线阅读。'}`,'确认授权'))return;
     await change('grant',{code,label,channel_id:cid,issue_id,can_download});if(demo)demo.code='';
     await access();flash('阅读权限已开放。');
   }
 }
 function openLegacy(id){
   const s=legacy[id]?.status;
   if(demo&&s==='ready')return demo.sample(id,display,home);
   const text=s==='pending'?(demo?'这份刊物的私人阅读服务还没有开通。另一份已开通的刊物仍可照常阅读。':'私人书库尚未开通。你无需重新登录，可以先读公开版。'):s==='denied'?'当前账号还没有这份刊物的阅读权限。自建栏目的授权不会改变这里的权限。':'正在核对这份刊物的状态，请稍后刷新。';
   display('legacy',bay('每日晨读',nameOf(id),`<p class="note">${text}</p><div class="actions">${action('reload','刷新书房','outline')}${demo?'':`<a class="primary" href="${id==='morning'?'/morning/?edition=public':'/founders/'}">阅读公开版</a>`}</div>`),home);
 }
 async function act(name,id){
   switch(name){
     case 'home':case 'back':return prev?prev():home();
     case 'reload':return reload();
     case 'legacy':return openLegacy(id);
     case 'channel':return channel(id);
     case 'read':return read(id);
     case 'pdf':return download(id);
     case 'help':return demo?.help(display,home);
     case 'exampleReader':if(demo){
       const token=await demo.request();
       if(!ok())return;
       by('grantCode').value=demo.code=token.code;
       if(!by('grant').elements.label.value)by('grant').elements.label.value='示例读者';
       desk.querySelector('[data-do="exampleReader"]').remove();
       by('piece').focus();
     }return;
     case 'togglePending':return demo?.togglePending();
     case 'create':if(lib?.owner)return create();break;
     case 'write':if(lib?.owner)return write(id);break;
     case 'access':if(lib?.owner)return access();break;
     case 'revoke':if(lib?.owner)return revoke(id);break;
     case 'code':if(lib&&!lib.owner)return reader();break;
     case 'generate':{
       if(codeValue&&!await ask('重新生成读者码？','先前的读者码将会失效。','重新生成'))return;
       const fresh=await change('code',{});if(demo)demo.code=fresh.code;
       reader(fresh);return;
     }
     case 'copy':try{await navigator.clipboard.writeText(codeValue);flash('读者码已复制。')}catch{flash('请选中上方读者码复制。')}break;
   }
 }
 async function run(task){
   if(busy||!ok())return;
   busy=true;desk.setAttribute('aria-busy','true');
   try{await task()}
   catch(e){
     if(!ok())return;
     if(e.code==='42501'){await reload();flash('阅读权限已变化，书房已刷新。')}
     else flash(message(e));
   }finally{busy=false;if(ok())desk.removeAttribute('aria-busy')}
 }
 async function canExit(){return !((screen==='write'&&by('write')&&(by('write').elements.body.value||by('write').elements.title.value||by('write').elements.pdf.files.length)))||await ask('离开编辑？','尚未刊发的内容不会保存。','离开')}
 desk.onclick=e=>{const b=e.target.closest('[data-do]');if(b)run(async()=>{
   if(['home','back'].includes(b.dataset.do)&&!await canExit())return;
   await act(b.dataset.do,b.dataset.to);
 })};
 desk.onsubmit=e=>{e.preventDefault();run(()=>submit(e.target))};
 back.onclick=e=>{if(prev||demo){e.preventDefault();run(async()=>{if(await canExit())prev?prev():demo.account(display,home)})}};
 by('hide').onclick=()=>{if(!busy)run(async()=>{if(await canExit())leave()});else if(!dialog.open)lock()};
 void run(()=>reload());
 return {
   canExit,dispose(){closed=true;ticket++;cancel();by('hide').hidden=true;by('hide').onclick=desk.onclick=desk.onsubmit=back.onclick=null;
     desk.removeAttribute('aria-busy');desk.replaceChildren();back.innerHTML='<span aria-hidden="true">‹</span> 我的阅读';back.href='/account/';lib=null;prev=null;legacy={};codeValue=''},
   get editing(){return screen==='write'||screen==='access'||screen==='create'},
   get writing(){return writePending}
 };
}

