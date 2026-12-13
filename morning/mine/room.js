import {checkOwner,watch} from './auth.js?v=3'
import {mount} from './page.js?v=3'
import {get,put,dateRx,today,hr} from '../state.js'
const $=id=>document.getElementById(id)
const view=mount($('frame')), dark=matchMedia('(prefers-color-scheme:dark)')
let auto=new URLSearchParams(location.search).get('auto')==='1'
let generation=0, off=()=>{}, timer, db=null, closed=false, loaded='', pdfURL='', releaseTimer, position=0, savedDay=''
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
 clearTimeout(timer)
 release()
 if(keep&&loaded){position=$('frame').firstElementChild.scrollTop;savedDay=loaded}
 if(!keep){position=0;savedDay=''}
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
 if(kind==='guest')message('请先登录，再读今天的私人版。','login')
 else if(kind==='other')message('当前账号没有私人版阅读权限。可切回公开晨报，或使用本人账号登录。')
 else message('暂时无法核验账号。请检查网络后重试，或打开本机文件。')
}
function retry(reason){
 if(closed)return
 const keep=!['SIGNED_OUT','STORAGE','USER_UPDATED'].includes(reason)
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
 for(const a of document.querySelectorAll('[data-size]'))a.setAttribute('aria-pressed',String(Number(a.dataset.size)===n))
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
for(const a of document.querySelectorAll('[data-size]'))a.onclick=()=>save('privateSize',a.dataset.size)
document.addEventListener('click',e=>{if(!$('prefs').contains(e.target))$('prefs').open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('prefs').open=false})
dark.addEventListener?.('change',preference)
preference()
async function readDay(day,seq){
 if(!dateRx.test(day)||!db||seq!==generation)return
 const {data,error}=await db.rpc('morning_read',{p_day:day,p_kind:'html'})
 if(seq!==generation)return
 if(error||!data)throw Error()
 const html=new TextDecoder('utf-8',{fatal:true}).decode(unpack(data,440000))
 if(!html.includes('data-edition="'+day+'"'))throw Error()
 $('start').hidden=true;$('read').hidden=false;$('close').hidden=false
 document.body.classList.add('reading')
 $('issues').value=day
 view.show(html)
 loaded=day
 $('feedback').textContent=day===today()?'':hr()<7?'今日版将在北京时间 7 点开放。':'正在阅读往期。'
 if(savedDay===day&&position>0)requestAnimationFrame(()=>{if(generation===seq)$('frame').firstElementChild.scrollTop=position})
 savedDay='';position=0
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
  if(status!=='owner'){needLogin(status);return}
  if(auto){auto=false;history.replaceState(null,'','/morning/mine/')}
  db=client
  if(get('edition')===null)put('edition','mine')
  preference()
  message('正在取报…','')
  const {data,error}=await db.rpc('morning_library')
  if(seq!==generation)return
  if(error||!Array.isArray(data))throw Error()
  const days=data.filter(d=>typeof d==='string'&&dateRx.test(d)).sort().reverse()
  if(!days.length){message(hr()<7?'今日私人版将在北京时间 7 点开放。':'暂时还没有可读的私人版，请稍后再试。');return}
  $('issues').replaceChildren(...days.map(d=>new Option(d.replaceAll('-','.'),d)))
  $('issues').disabled=days.length===1
  await readDay(days.includes(savedDay)?savedDay:days[0],seq)
 }catch{if(seq===generation){if(auto)needLogin('error');else failed()}}
}
$('issues').onchange=async e=>{
 const day=e.target.value,seq=++generation
 release();view.reset();loaded='';$('feedback').textContent='正在取报…'
 $('pdfBtn').disabled=false
 try{await readDay(day,seq)}catch{if(seq===generation)failed()}
}
$('pdfBtn').onclick=async()=>{
 const seq=generation,day=loaded
 if(!day||!db)return
 $('pdfBtn').disabled=true;$('feedback').textContent='正在取回 PDF…'
 try{
  const {data,error}=await db.rpc('morning_read',{p_day:day,p_kind:'pdf'})
  if(seq!==generation)return
  if(error||!data)throw Error()
  const bytes=unpack(data,11500000)
  if(String.fromCharCode(...bytes.subarray(0,5))!=='%PDF-')throw Error()
  release()
  const a=document.createElement('a')
  pdfURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
  a.href=pdfURL;a.download=day+'.pdf';a.rel='noreferrer noopener'
  document.body.append(a);a.click();a.remove()
  $('feedback').textContent='下载的 PDF 会保存在这台设备上。'
  releaseTimer=setTimeout(release,30000)
 }catch{if(seq===generation)failed()}
 finally{if(seq===generation)$('pdfBtn').disabled=false}
}
$('close').onclick=()=>{
 closed=true;off();cover()
 message('本页已合上。网站账号仍处于登录状态。','resume')
}
$('refresh').onclick=$('resume').onclick=()=>{closed=false;retry('REOPEN')}
addEventListener('pagehide',()=>{off();cover();message('已合上。','resume')})
addEventListener('pageshow',e=>{if(e.persisted&&!closed)retry('RESTORE')})
document.addEventListener('visibilitychange',()=>{if(!closed)retry('VISIBILITY')})
openRoom()
