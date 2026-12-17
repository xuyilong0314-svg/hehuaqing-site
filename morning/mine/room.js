import {checkOwner,watch,readerToken} from './auth.js?v=4'
import {mount} from './page.js?v=4'
import {get,put,dateRx,today,hr} from '../state.js'
const $=id=>document.getElementById(id)
const view=mount($('frame')), dark=matchMedia('(prefers-color-scheme:dark)')
let auto=new URLSearchParams(location.search).get('auto')==='1'
let generation=0, off=()=>{}, timer, db=null, closed=false, loaded='', pdfURL='', releaseTimer, saved=null, identity=null, updateTimer, days=[]
let role='',clearPanel=null,pendingCode=null,expiry,accessCheck
function clearAccess(keep){
 clearTimeout(accessCheck);clearTimeout(expiry)
 if(clearPanel)clearPanel()
 clearPanel=null
 if(!keep)pendingCode=null
 role=''
 for(const k of ['request','makeCode','account','generated','manage'])$(k).hidden=true
 $('manage').disabled=false
 $('makeCode').disabled=false
 $('readerCode').textContent=''
 $('codeMsg').textContent=''
 $('manager').replaceChildren()
}
function noAccess(){
 cover()
 message('访问权限需要重新核验。请重新核验或切换账号。')
 $('account').hidden=false
}
function checkAgain(seq){
 clearTimeout(accessCheck)
 if(seq!==generation||role!=='reader'||!db||closed||document.hidden)return
 accessCheck=setTimeout(async()=>{
  if(seq!==generation||role!=='reader'||!db)return
  try{
   const {data,error}=await db.rpc('morning_reader_status')
   if(seq!==generation)return
   if(error||data!==true){noAccess();return}
   checkAgain(seq)
  }catch{if(seq===generation)noAccess()}
 },60000)
}
function presentCode(){
 clearTimeout(expiry)
 if(!pendingCode||pendingCode.identity!==identity||Date.now()>=pendingCode.end){
  pendingCode=null
  $('readerCode').textContent=''
  $('generated').hidden=true
  $('makeCode').textContent='生成读者码'
  return
 }
 $('generated').hidden=false
 $('readerCode').textContent=pendingCode.code.match(/.{4}/g).join(' ')
 $('makeCode').textContent='重新生成'
 const seq=generation
 expiry=setTimeout(()=>{
  if(generation!==seq)return
  pendingCode=null;presentCode()
  $('codeMsg').textContent='读者码已失效，请重新生成。'
 },Math.max(0,pendingCode.end-Date.now()))
}
function showRequest(client){
 role='request';db=client;identity=readerToken(client)
 if(!identity){noAccess();return}
 message('此账号还没有私人晨报阅读权限。')
 for(const k of ['request','makeCode','account'])$(k).hidden=false
 presentCode()
}
$('makeCode').onclick=async()=>{
 if(role!=='request'||!db||$('makeCode').disabled)return
 const seq=generation,started=Date.now()
 $('makeCode').disabled=true
 pendingCode=null;presentCode()
 $('codeMsg').textContent='正在生成…'
 try{
  const {data,error}=await db.rpc('morning_code')
  if(seq!==generation)return
  if(error||typeof data!=='string'||!/^[A-F0-9]{12}$/.test(data))throw Error()
  pendingCode={identity,code:data,end:started+1800000}
  presentCode()
  $('codeMsg').textContent='请将上面的读者码发给何华清本人。'
 }catch{if(seq===generation)$('codeMsg').textContent='生成未完成。若已开通，请点「重新核验」。'}
 finally{if(seq===generation)$('makeCode').disabled=false}
}
$('copyCode').onclick=async()=>{
 const seq=generation
 if(role!=='request'||!pendingCode||Date.now()>=pendingCode.end)return presentCode()
 try{await navigator.clipboard.writeText(pendingCode.code)
  if(seq===generation)$('codeMsg').textContent='已复制。请私下发给何华清本人。'
 }catch{if(seq===generation)$('codeMsg').textContent='请长按上方读者码，选中后复制。'}
}
$('manage').onclick=()=>{
 if(role==='owner'&&db&&!clearPanel)location.assign('/account/reading-access/')
}
async function openCodeDialog(){
 if(role!=='owner'||!db||clearPanel||$('manage').disabled)return
 const seq=generation
 $('manage').disabled=true
 try{
  const {mountManager}=await import('./manage.js?v=4')
  if(seq!==generation||role!=='owner')return
  clearPanel=mountManager($('manager'),db,{onClose:()=>{
    clearPanel=null
    if(seq===generation)$('manage').focus()
  }})
 }catch{if(seq===generation)$(loaded?'feedback':'status').textContent='授权管理暂时无法打开，请重试。'}
 finally{if(seq===generation)$('manage').disabled=false}
}

const fresh=$('todayBtn')||document.createElement('button')
fresh.type='button';fresh.id='todayBtn';fresh.hidden=true
if(!fresh.isConnected)$('feedback').before(fresh)
if(!fresh.textContent.trim()){
 const label=document.createElement('strong')
 label.textContent='今日已更新 · 阅读今天 →'
 fresh.append(label)
}
fresh.onclick=()=>{
 if(!days.includes(today())){updateLibrary(generation);return}
 $('issues').value=today()
 $('issues').dispatchEvent(new Event('change'))
}
function message(t,action='refresh'){
 $('status').textContent=t
 for(const name of ['login','resume','refresh'])$(name).hidden=name!==action
 $('hint').hidden=action!=='login'
}
function release(){
 clearTimeout(releaseTimer)
 if(pdfURL)URL.revokeObjectURL(pdfURL)
 pdfURL=''
}
function cover(keep=false){
 generation++
 clearAccess(keep)
 clearTimeout(timer)
 release()
 clearTimeout(updateTimer)
 if(keep&&loaded&&identity)saved={identity,day:loaded,state:view.snapshot()}
 if(!keep)saved=null
 days=[];identity=null;fresh.hidden=true
 db=null;loaded=''
 $('feedback').textContent=''
 $('prefs').open=false
 $('issues').replaceChildren()
 $('read').hidden=true
 $('close').hidden=true
 $('start').hidden=false
 document.body.classList.remove('reading')
 $('pdfBtn').disabled=false
 view.reset()
}
function needLogin(kind){
 if(auto){location.replace('/morning/?edition=public');return}
 if(kind==='guest')message('请用自己的网站账号登录。','login')
 else if(kind==='pending'){message('私人晨报暂时只对站主开放。你可以先读公开晨报。');$('account').hidden=false}
 else if(kind==='other')message('当前账号没有私人版阅读权限。可切回公开晨报，或换用获授权的账号。')
 else message('暂时无法核验账号。请检查网络后重试，或打开本机文件。')
}
function retry(reason){
 if(closed)return
 const keep=!['SIGNED_OUT','REOPEN','PERMISSION'].includes(reason)
 cover(keep)
 message('正在核对登录状态…','')
 if(!document.hidden)timer=setTimeout(openRoom,60)
}
function unpack(str,limit){
 if(typeof str!=='string'||!str||str.length>limit)throw Error()
 const b=atob(str)
 return Uint8Array.from(b,c=>c.charCodeAt(0))
}
function preference(){
 $('prefer').checked=get('edition')!=='public'
 const n=Number(get('privateSize','17'))
 view.size(n)
 for(const a of document.querySelectorAll('#prefs [data-size]'))a.setAttribute('aria-pressed',String(Number(a.dataset.size)===n))
 const on=get('privateNight')===null?dark.matches:get('privateNight')==='1'
 view.night(on)
 document.documentElement.dataset.theme=on?'night':'day'
 $('night').setAttribute('aria-pressed',String(on))
 $('night').textContent=on?'切换到日读':'切换到夜读'
}
function save(name,value){
 if(!put(name,value))$('feedback').textContent='此浏览器无法保存设置。'
 preference()
}
$('prefer').onchange=e=>save('edition',e.target.checked?'mine':'public')
$('night').onclick=()=>save('privateNight',$('night').getAttribute('aria-pressed')==='true'?'0':'1')
for(const a of document.querySelectorAll('#prefs [data-size]'))a.onclick=()=>save('privateSize',a.dataset.size)
document.addEventListener('click',e=>{if(!$('prefs').contains(e.target))$('prefs').open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('prefs').open=false})
dark.addEventListener?.('change',preference)
preference()
// A visible issue stays in place. The server remains authoritative about publication.
function announcement(){
 const now=today()
 fresh.hidden=!(loaded&&loaded!==now&&days.includes(now))
 $('feedback').textContent=!fresh.hidden||loaded===now?'':hr()<7?'今日版将在北京时间 7 点开放。':'今日版更新中，正在阅读往期。'
}
function setLibrary(data){
 if(!Array.isArray(data))throw Error()
 const now=today()
 days=[...new Set(data.filter(d=>typeof d==='string'&&dateRx.test(d)&&(d<now||d===now&&hr()>=7)))].sort().reverse()
 $('issues').replaceChildren(...days.map(d=>new Option(d.replaceAll('-','.'),d)))
 $('issues').disabled=days.length<=1
 if(loaded)$('issues').value=loaded
}
// After 07:00 use a bounded backoff for late publication, then wait for focus or the next edition.
function schedule(seq,attempt=0){
 clearTimeout(updateTimer)
 if(!db||seq!==generation||closed||document.hidden)return
 const at=Date.parse(today()+'T07:00:00+08:00')
 const delay=at-Date.now()
 const extra=[15000,15000,30000,60000,60000,120000,300000,600000,1200000]
 const waiting=delay<=0&&!days.includes(today())&&attempt<extra.length
 const ms=waiting?extra[attempt]:delay>0?delay:delay+86400000
 updateTimer=setTimeout(()=>updateLibrary(seq,waiting?attempt+1:0),ms+200)
}
function denied(e){
 return [401,403].includes(Number(e?.status))||/^(42501|PGRST30[0-9]|P0001)$/.test(e?.code)
}
async function updateLibrary(seq,attempt=0){
 if(seq!==generation||closed||document.hidden||!db||!['reader','owner'].includes(role))return
 if(!loaded&&days.length)return
 try{
  const {data,error,status}=await db.rpc(role==='owner'?'morning_library':'morning_reader_library')
  if(seq!==generation)return
  if(denied(error)||denied({status})){noAccess();return}
  if(error)throw error
  setLibrary(data)
  if(!loaded){
   if(days.length){
    try{await readDay(days[0],seq)}catch{if(seq===generation)failed()}
   }else{
    message('今日版更新中，稍后可重新核验。')
    schedule(seq,attempt)
   }
   return
  }
  if(!days.includes(loaded)){noAccess();return}
  announcement()
 }catch{
  if(seq!==generation)return
  $('feedback').textContent='暂时无法刷新目录，仍可阅读当前期。'
 }
 schedule(seq,attempt)
}
async function readDay(day,seq){
 if(!dateRx.test(day)||!db||seq!==generation)return
 const {data,error}=await db.rpc(role==='owner'?'morning_read':'morning_reader_read',{p_day:day,p_kind:'html'})
 if(seq!==generation)return
 if(denied(error)){noAccess();return}
 if(error||!data)throw Error()
 const html=new TextDecoder('utf-8',{fatal:true}).decode(unpack(data,440000))
 if(!html.includes('data-edition="'+day+'"'))throw Error()
 $('start').hidden=true;$('read').hidden=false;$('close').hidden=false
 document.body.classList.add('reading')
 $('issues').value=day
 const state=saved&&saved.day===day&&identity&&saved.identity===identity?saved.state:null
 view.show(html,state)
 loaded=day
 saved=null
 announcement()
 if(state?.top)requestAnimationFrame(()=>{if(generation===seq)$('frame').firstElementChild.scrollTop=state.top})
 schedule(seq)
}
function failed(){
 cover()
 message('这次未能打开私人版。请重新核验，或打开本机文件。')
}
async function openRoom(){
 if(closed||self!==top)return
 clearTimeout(timer)
 off();off=()=>{}
 const seq=++generation
 message('正在核对登录状态…','')
 try{
  const {status,client}=await checkOwner()
  if(seq!==generation||closed)return
  if(client)off=watch(client,retry)
  if(status==='other'&&!auto){
   saved=null
   showRequest(client)
   return
  }
  if(!['owner','reader'].includes(status)){pendingCode=null;saved=null;needLogin(status);return}
  if(status==='reader'&&auto&&get('edition')!=='mine'){location.replace('/morning/?edition=public');return}
  role=status
  pendingCode=null
  identity=readerToken(client)
  if(!identity||saved?.identity!==identity)saved=null
  if(auto){auto=false;history.replaceState(null,'','/morning/mine/')}
  db=client
  if(get('edition')===null)put('edition',role==='owner'?'mine':'public')
  $('manage').hidden=role!=='owner'
  if(role==='owner'&&location.hash==='#code'){
   history.replaceState(null,'',location.pathname)
   void openCodeDialog()
  }
  if(role==='reader')checkAgain(seq)
  preference()
  message('正在取报…','')
  const {data,error}=await db.rpc(role==='owner'?'morning_library':'morning_reader_library')
  if(seq!==generation)return
  if(error||!Array.isArray(data))throw Error()
  setLibrary(data)
  if(!days.length){
   saved=null
   message(hr()<7?'今日私人版将在北京时间 7 点开放。':'暂时还没有可读的私人版，请稍后再试。')
   schedule(seq)
   return
  }
  await readDay(days.includes(saved?.day)?saved.day:days[0],seq)
 }catch{if(seq===generation){if(auto)needLogin('error');else failed()}}
}
$('issues').onchange=async e=>{
 const day=e.target.value,seq=++generation
 if(role==='reader')checkAgain(seq)
 clearTimeout(updateTimer);fresh.hidden=true;saved=null
 release();view.reset();loaded='';$('feedback').textContent='正在取报…'
 $('pdfBtn').disabled=false
 try{await readDay(day,seq)}catch{if(seq===generation)failed()}
}
$('pdfBtn').onclick=async()=>{
 const seq=generation,day=loaded
 if(!day||!db)return
 $('pdfBtn').disabled=true;$('feedback').textContent='正在取回 PDF…'
 try{
  const {data,error,status}=await db.rpc(role==='owner'?'morning_read':'morning_reader_read',{p_day:day,p_kind:'pdf'})
  if(seq!==generation)return
  if(denied(error)||denied({status})){noAccess();return}
  if(error||!data)throw error||Error()
  const bytes=unpack(data,11500000)
  if(String.fromCharCode(...bytes.subarray(0,5))!=='%PDF-')throw Error()
  release()
  const a=document.createElement('a')
  pdfURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
  a.href=pdfURL;a.download=day+'.pdf';a.rel='noreferrer noopener'
  document.body.append(a);a.click();a.remove()
  $('feedback').textContent='下载的 PDF 会保存在这台设备上。'
  releaseTimer=setTimeout(release,30000)
 }catch(error){
  if(seq!==generation)return
  if(denied(error)){noAccess();return}
  $('feedback').textContent='PDF 下载未完成。可继续阅读，稍后再试。'
 }
 finally{if(seq===generation)$('pdfBtn').disabled=false}
}
$('close').onclick=()=>{
 closed=true;off();cover()
 message('本页已合上。网站账号仍处于登录状态。','resume')
}
$('refresh').onclick=$('resume').onclick=()=>{closed=false;retry('REOPEN')}
addEventListener('online',()=>{if(db&&role!=='request'&&!closed&&!document.hidden)updateLibrary(generation)})
addEventListener('pagehide',()=>{off();cover();message('已合上。','resume')})
addEventListener('pageshow',e=>{if(e.persisted&&!closed)retry('RESTORE')})
document.addEventListener('visibilitychange',()=>{if(!closed)retry('VISIBILITY')})
openRoom()
