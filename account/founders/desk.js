// An empty shell. Only the signed-in account's RPC responses can populate a session.
const $=id=>document.getElementById(id), block=393216, dayRx=/^\d{4}-\d\d-\d\d$/;
let api,db,epoch=0,who='',current=null,frame=null,resume=null,identity='',cancel,pulse,tipTimer,delivering=false;
let stale=()=>false, later=null;
const urls=new Set();
function closeTray(){
 $('tray').hidden=true;$('options').setAttribute('aria-expanded','false');
}
function tip(message,ms=4000){
 clearTimeout(tipTimer);$('toast').textContent=message;$('toast').hidden=!message;
 if(ms)tipTimer=setTimeout(()=>$('toast').hidden=true,ms);
}
function cover(message,{login=false,retry=false,keep=false}={}){
 if(keep&&frame&&current&&who){
   const d=frame.contentDocument,root=d?.scrollingElement;
   if(root)resume={uid:who,day:current.day,top:root.scrollTop};
 }else if(!keep)resume=null;
 ++epoch;clearTimeout(later);clearTimeout(pulse);cancel?.abort();who='';current=null;delivering=false;
 for(const url of urls)URL.revokeObjectURL(url);urls.clear();
 tip('');closeTray();$('paper').replaceChildren();frame=null;
 $('shelf').hidden=true;$('day').parentElement.hidden=true;$('day').replaceChildren();
 $('manage-reading').hidden=true;$('options').hidden=true;$('scope').textContent='';$('cover').hidden=false;
 $('state').textContent=message;$('login').hidden=!login;$('retry').hidden=!retry;
 return epoch;
}
function denied(error){
 if(['PGRST202','42883'].includes(error?.code)){
  cover('私人书库暂未就绪。\n无需重新登录，请稍后再试。',{retry:true});
  return;
 }
 const lock=['42501','PGRST301'].includes(error?.code);
 cover(lock?'此账号还未开通。可将注册邮箱私下告诉何华清，开通后点「重新核验」。':'暂时无法核对阅读权限，请检查网络后重试。',{login:lock,retry:true});
 if(lock){$('login').textContent='切换网站账号';$('login').href='/account/'}
}
async function rpc(e,name,params={}){
 if(!who||who!==api.sessionUserId()||e!==epoch||document.hidden)throw Error();
 const q=db.rpc(name,params);
 const {error,data}=await q.abortSignal(cancel.signal);
 if(error)throw error;
 if(!who||who!==api.sessionUserId()||e!==epoch||document.hidden)throw Error();
 return data;
}
async function listing(e){
 const r=await rpc(e,'founder_library');
 if(typeof r?.owner!=='boolean'||!Array.isArray(r.issues)||!r.issues.every(i=>dayRx.test(i.day)&&typeof i.label==='string'&&i.label.length<=180&&[i.pdf_bytes,i.worksheet_bytes].every(n=>Number.isInteger(n)&&n>=0&&n<=48*1024*1024)))throw Error();
 // The new series reuses a date. An old catalogue must never select its replacement by date alone.
 const issues=r.issues.filter(i=>i.day>'2026-12-14'||(i.day==='2026-12-14'&&i.label==='001 · 沃尔特·迪士尼')).sort((a,b)=>b.day.localeCompare(a.day));
 if(new Set(issues.map(i=>i.day)).size!==issues.length)throw Error();
 return {...r,issues};
}
function sameIssue(a,b){
 return a.day===b.day&&a.label===b.label&&a.pdf_bytes===b.pdf_bytes&&a.worksheet_bytes===b.worksheet_bytes;
}
function readyForDownload(issue,kind){
 if(kind==='pdf'&&issue.day==='2026-12-14')return [1421459,11976927].includes(issue.pdf_bytes);
 return issue[kind+'_bytes']>0;
}
async function part(e,i,kind,offset=0){
 const data=await rpc(e,'founder_read',{p_day:i.day,p_kind:kind,p_part:offset});
 if(typeof data!=='string'||!data.length||data.length>524288)throw Error();
 const str=atob(data),bytes=Uint8Array.from(str,x=>x.charCodeAt(0));
 if(kind!=='html'&&bytes.length!==Math.min(i[kind+'_bytes']-offset*block,block))throw Error();
 return bytes;
}
// Keep publication anchors local from the first rendered frame. A raw "#menu"
// in srcdoc otherwise resolves against /account/founders/ while images load.
function withLocalJumps(html){
 const m=html.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i);
 if(!m)throw Error('missing body');
 const fragment=document.createElement('template');
 fragment.innerHTML=m[1];
 for(const a of fragment.content.querySelectorAll('a')){
  const h=a.getAttribute('href')||'';
  if(/^#[\w-]+$/.test(h)){
   a.removeAttribute('href');a.setAttribute('role','link');a.tabIndex=0;
   a.setAttribute('data-scroll',h.slice(1));
  }else if(/^https:\/\//.test(h)&&a.target==='_blank'){
   a.rel='noopener noreferrer';
  }else a.removeAttribute('href');
 }
 const cut=m.index+m[0].indexOf('>')+1;
 return html.slice(0,cut)+fragment.innerHTML+html.slice(cut+m[1].length);
}
function showBook(e,raw,top){
 const html=new TextDecoder('utf-8',{fatal:true}).decode(raw);
 if(!/^<!doctype html>/i.test(html)||/<(?:script|iframe|frameset|form|embed|object|base|link|audio|video|svg|input)\b|\son[a-z]+\s*=|http-equiv\s*=/i.test(html))throw Error();
 if(current.day==='2026-12-14'&&!html.includes('<main id="disney-001" data-issue="001-walt-disney" data-day="2026-12-14">'))throw Error();
 const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; base-uri \'none\'; form-action \'none\'; style-src \'unsafe-inline\'; font-src https://www.hehuaqing.com/founders/assets/; img-src https://www.hehuaqing.com/founders/assets/">';
 const f=document.createElement('iframe');
 f.title='私人晨读正文';f.referrerPolicy='no-referrer';
 f.setAttribute('sandbox','allow-same-origin allow-modals allow-popups allow-popups-to-escape-sandbox');
 f.srcdoc=withLocalJumps(html).replace(/<html\b[^>]*>/i,m=>m+csp+'<style>a[data-scroll]{cursor:pointer}</style>');
 let bound=null;
 const live=()=>e===epoch&&f===frame&&!document.hidden;
 const fail=()=>{if(live())cover('读本未能正常打开，请重新核验。',{retry:true})};
 function wire(){
  if(!live())return;
  const d=f.contentDocument;
  if(!d)return fail();
  if(bound===d)return;
  if(bound)return fail();
  const main=d.querySelector('main');
  if(!main){
   if(d.readyState==='loading'||d.URL==='about:blank')return requestAnimationFrame(wire);
   return fail();
  }
  if(d.getElementById('shelf')||d.getElementById('manage-reading')||
    (main.dataset.day&&main.dataset.day!==current.day))return fail();
  bound=d;
  function follow(event){
   if(!live())return;
   const a=event.target?.closest?.('a');
   const jump=a?.getAttribute('data-scroll');
   if(event.type==='keydown'&&(!jump||event.key!=='Enter'))return;
   closeTray();
   if(!a)return;
   if(!jump&&/^https:\/\//.test(a.getAttribute('href')||'')&&a.target==='_blank')return;
   event.preventDefault();
   if(!jump)return;
   const dest=d.getElementById(jump);
   if(dest){
    for(let el=dest.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    dest.scrollIntoView();dest.tabIndex=-1;dest.focus({preventScroll:true});
   }
  }
  d.addEventListener('click',follow,true);
  d.addEventListener('keydown',follow,true);
  if(top>0)f.contentWindow.scrollTo(0,top);
  f.style.visibility='visible';
  clearTimeout(later);
 }
 f.style.visibility='hidden';
 f.onload=wire;
 $('shelf').hidden=false;$('cover').hidden=true;$('day').parentElement.hidden=false;$('options').hidden=false;
 frame=f;$('paper').replaceChildren(f);
 requestAnimationFrame(wire);
}
function monitor(e){
 clearTimeout(pulse);
 pulse=setTimeout(async()=>{
  if(e!==epoch||document.hidden)return;
  try{
   const {issues,owner}=await listing(e);
   if(e!==epoch)return;
   $('manage-reading').hidden=!owner;
   if(!issues.some(i=>sameIssue(i,current)))throw {code:'42501'};
   if(issues.map(i=>i.day).join()!==[...$('day').options].map(o=>o.value).join())fill(issues,current.day);
   monitor(e);
  }catch(err){if(e===epoch)denied(err)}
 },30000);
}
function fill(items,chosen){
 $('day').replaceChildren(...items.map(i=>new Option(i.label+'　·　'+i.day.replaceAll('-','.'),i.day)));
 $('day').value=chosen;
}
async function openLibrary(want){
 if(document.hidden)return;
 const e=cover('正在核对阅读权限…',{keep:true});
 cancel=new AbortController();
 later=setTimeout(()=>{if(e===epoch)cover('连接时间较长，请重新核验。',{retry:true})},48000);
 try{
  api=await import('/account/client.js?v=20261121-gender-1');
  if(e!==epoch)return;
  if(!api.sessionUserId()){
   $('login').textContent='登录我的账号';$('login').href='/account/#founders';
   cover('请用获准阅读的网站账号登录。',{login:true});return;
  }
  api.prepareAccount?.();
  const client=await api.getClient();if(e!==epoch)return;
  if(!db){
   db=client;
   db.auth.onAuthStateChange((event,session)=>{
    if(event==='SIGNED_OUT'||(identity&&identity!==session?.user?.id&&event!=='INITIAL_SESSION')){
     identity='';cover('登录状态已改变。',{login:true});if(!document.hidden)later=setTimeout(()=>openLibrary(),70);
    }
   });
  }
  const session=await db.auth.getSession();if(e!==epoch)return;
  const uid=session.data?.session?.user?.id;
  if(session.error)throw session.error;
  if(!uid||uid!==api.sessionUserId()){cover('请用获准阅读的网站账号登录。',{login:true});return}
  identity=who=uid;
  const {issues,owner}=await listing(e);
  if(e!==epoch)return;
  if(!issues.length){cover('暂无可阅读的期刊。',{retry:true});$('manage-reading').hidden=!owner;return}
  // An authenticated owner can leave for management without downloading the book first.
  $('manage-reading').hidden=!owner;
  $('state').textContent='正在打开本期正文…';
  const old=resume?.uid===who?resume:null;
  current=issues.find(i=>i.day===(want||old?.day))||issues[0];
  // Both RPCs enforce authorization. Keep the edition consistency check.
  const [book,check]=await Promise.all([part(e,current,'html'),listing(e)]);
  if(e!==epoch)return;
  if(!check.issues.some(i=>sameIssue(i,current))||check.owner!==owner)throw {code:'42501'};
  fill(issues,current.day);
  $('scope').textContent=owner?'我的私人读本':'本期可阅读';
  for(const k of ['pdf','worksheet'])$(k).hidden=!readyForDownload(current,k);
  $('pdf').textContent=current.day==='2026-12-14'&&current.pdf_bytes===1421459?'下载本期 PDF · 手机版':'下载本期 PDF';
  showBook(e,book,old?.day===current.day?old.top:0);resume=null;
  monitor(e);
 }catch(err){if(e===epoch)denied(err)}
}
async function download(kind){
 closeTray();
 if(!current||delivering||!readyForDownload(current,kind))return;
 const e=epoch,i=current,n=i[kind+'_bytes'],count=Math.ceil(n/block),pieces=new Array(count);
 if(!n)return;delivering=true;
 try{
  let next=0,done=0;tip('正在核对本期附件…',0);
  async function worker(){
   while(next<count){
    const idx=next++;pieces[idx]=await part(e,i,kind,idx);
    if(e!==epoch)return;
    tip('正在取阅　'+Math.round(++done/count*100)+'%',0);
   }
  }
  await Promise.all([worker(),worker()]);
  if(e!==epoch)return;
  const doc=new Blob(pieces,{type:'application/pdf'});
  if(doc.size!==n||new TextDecoder().decode(pieces[0].slice(0,5))!=='%PDF-')throw Error();
  const tail=new TextDecoder().decode(await doc.slice(-64).arrayBuffer());
  if(!tail.trimEnd().endsWith('%%EOF')){tip('附件正在传送，请稍后重新打开本期。',3800);return}
  const book=await listing(e);
  if(e!==epoch||!book.issues.some(x=>sameIssue(x,i)))throw {code:'42501'};
  const href=URL.createObjectURL(doc);urls.add(href);
  const a=document.createElement('a');a.href=href;a.download='私人晨读_'+i.day+(kind==='worksheet'?'_练习纸':'')+'.pdf';a.click();
  tip('已请求下载，请妥善保管。');
  setTimeout(()=>{URL.revokeObjectURL(href);urls.delete(href)},45000);
 }catch(err){
  if(e===epoch){if(err?.code==='42501'||who!==api.sessionUserId())denied(err);else tip('附件未取完，请稍后重试。')}
 }finally{if(e===epoch)delivering=false}
}
$('pdf').onclick=()=>download('pdf');$('worksheet').onclick=()=>download('worksheet');
$('print').onclick=async()=>{
 const e=epoch;closeTray();
 try{const r=await listing(e);if(e!==epoch)return;if(!r.issues.some(i=>sameIssue(i,current)))throw {code:'42501'};frame.contentWindow.print()}catch(err){if(e===epoch)denied(err)}
};
$('options').onclick=()=>{const show=$('tray').hidden;$('tray').hidden=!show;$('options').setAttribute('aria-expanded',String(show))};
$('retry').onclick=()=>openLibrary();
$('hide').onclick=()=>{cover('读本已收起。',{keep:true,retry:true})};
$('day').onchange=()=>openLibrary($('day').value);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTray()});
addEventListener('storage',e=>{if(!e.key||e.key===api?.storageKey){cover('正在核对账号…');if(!document.hidden)later=setTimeout(()=>openLibrary(),70)}});
addEventListener('pagehide',()=>cover('读本已收起。',{keep:true}));
addEventListener('pageshow',e=>{if(e.persisted)openLibrary()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cover('读本已收起。',{keep:true});else openLibrary()});
if(window.top===window)openLibrary();else cover('请直接打开网站阅读。');
