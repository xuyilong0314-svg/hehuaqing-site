// The service verifies the signed-in owner on every directory and change request.
// No user identity, search query, or permission state is persisted by this page.
const $ = id => document.getElementById(id)
const labels = {morning:'我的晨报',founders:'创始人晨读'}
const filters = Array.from(document.querySelectorAll('[data-scope]'))
const make = (tag, text, cls) => {
  const el=document.createElement(tag)
  if (text!=null) el.textContent=text
  if (cls) el.className=cls
  return el
}
const fmt = (value, hour=false) => {
  const str=new Date(Date.parse(value)+28800000).toISOString()
  return str.slice(0,10).replaceAll('-','.')+(hour?' '+str.slice(11,16):'')
}
let searchDelay, api, client, sub, abort, actor, epoch=0, seq=0, busy=false, paused=false, scheduled
let scope='all', query='', page=0, pending=null, interval
const live = t => t===epoch && !!actor && actor===api?.sessionUserId() && !document.hidden && !abort?.signal.aborted
function note(text,tone='') {
  $('note').textContent=text
  $('note').dataset.tone=tone
}
function resetReview(){
  pending=null
  if ($('review').open) $('review').close()
  for (const k of ['email','name','decision','scope','warn']) $(k).textContent=''
  $('memo').value=''
}
function lock(text,login=false,retry=true){
  epoch++;seq++;clearInterval(interval);clearTimeout(scheduled);clearTimeout(searchDelay)
  abort?.abort();sub?.unsubscribe();sub=null;actor=null;busy=false
  resetReview()
  $('admin').hidden=$('hide').hidden=true
  $('gate').hidden=false
  $('rows').replaceChildren();$('position').textContent='';$('pager').hidden=true
  note('');$('query').value='';scope='all';query='';page=0
  $('gate-note').textContent=text
  $('login').hidden=!login;$('retry').hidden=!retry
  $('retry').textContent=paused?'展开名单':'重新核验'
  return epoch
}
function recheck(){
  lock('正在核对账号…',false,false)
  if(!paused&&!document.hidden) scheduled=setTimeout(start,50)
}
async function rpc(t,name,args={}){
  if(!live(t)) throw Error('stale')
  const {data,error}=await client.rpc(name,args).abortSignal(abort.signal)
  if(!live(t)) throw Error('stale')
  if(error) throw error
  return data
}
function caught(t,e){
  if(t!==epoch) return
  const code=e?.code
  if(['42501','PGRST301','PGRST303'].includes(code))
    return lock('只有站主可以管理两份刊物的阅读权限。',true)
  if(['PGRST202','42883'].includes(code))
    return lock('授权服务暂时不可用，请稍后重新核验。')
  lock('暂时无法核对名单，请检查连接后重新核验。')
}
async function start(){
  if(window.top!==window.self) return lock('请在独立页面打开阅读授权。',false,false)
  if(document.hidden||paused) return
  const t=lock('正在核对站主身份…',false,false)
  try{
    api=await import('/account/client.js?v=20261121-gender-1')
    if(t!==epoch) return
    if(!api.sessionUserId()) return lock('请用站主账号登录。登录后回到这里，点「重新核验」。',true)
    api.prepareAccount?.()
    const db=await api.getClient()
    if(t!==epoch)return
    const {data,error}=await db.auth.getSession()
    if(t!==epoch)return
    if(error) throw error
    const id=data.session?.user?.id
    if(!id||id!==api.sessionUserId()) return lock('请先登录站主账号。',true)
    client=db;actor=id;abort=new AbortController()
    sub=db.auth.onAuthStateChange((event,session)=>{
      if(t===epoch && (event==='SIGNED_OUT'||session?.user?.id!==id)) recheck()
    }).data.subscription
    // reading_accounts checks the owner server-side before any directory lookup.
    // The gated UI stays closed until a validated first page has actually arrived.
    const first=await read(t,'all','',0)
    if(!live(t))return
    $('admin').hidden=$('hide').hidden=false;$('gate').hidden=true
    busy=false;setBusy(false)
    await load('','',first)
    if(live(t)) interval=setInterval(async()=>{
      try{
        if(!live(t))return
        const r=await rpc(t,'number_character_context')
        if(live(t)&&r?.is_owner!==true) lock('站主身份已变更，请重新核验。',true)
      }catch(e){caught(t,e)}
    },30000)
  }catch(e){caught(t,e)}
}
function setBusy(value){
  busy=value
  for(const n of document.querySelectorAll('#admin button,#admin input,#review button,#memo'))
    n.disabled=value||n.dataset.unavailable==='true'
  $('rows').setAttribute('aria-busy',String(value))
}
function valid(d){
  return d && Number.isSafeInteger(d.total) && d.total>=0 && d.size===12 && Number.isInteger(d.page) &&
    Array.isArray(d.accounts)&&d.accounts.length<=12&&d.accounts.every(r=>
      typeof r?.uid==='string' && !!r.uid && typeof r.display_name==='string'&&typeof r.email==='string'&&
      typeof r.available==='boolean'&&typeof r.revision==='string'&&!!r.revision&&
      [r.morning,r.founders].every(v=>v===null||Number.isFinite(Date.parse(v)))&&
      Number.isInteger(r.individual)&&Array.isArray(r.history))
}
async function read(t,filter,q,n){
  const d=await rpc(t,'reading_accounts',{p_scope:filter,p_query:q,p_page:n})
  if(!valid(d)||d.page!==n)throw Error('invalid response')
  return d
}
function row(r){
  const item=make('article'),who=make('div',null,'identity'),acts=make('div',null,'grants')
  const email=make('bdi',r.email||'未登记邮箱','email')
  who.append(make('h3',r.display_name),email)
  if(!r.available)who.append(make('small','该账号已停用，只能收回权限。'))
  if(r.individual>0)who.append(make('small','另有 '+r.individual+' 期晨读单独授权。'))
  item.append(who,acts)
  for(const [key,title] of Object.entries(labels)){
    const granted=!!r[key], verb=granted?'收回':'开通', line=make('div',null,'grant')
    const btn=make('button',verb,granted?'withdraw':'enable')
    btn.setAttribute('aria-label',verb+r.display_name+'的《'+title+'》')
    btn.dataset.unavailable=String(!granted&&!r.available)
    btn.disabled=btn.dataset.unavailable==='true'
    btn.onclick=()=>review(r,key)
    line.append(make('strong',title),make('small',granted?'已开通':key==='founders'&&r.individual?'仅单期':'未开通',granted?'on':''),btn)
    acts.append(line)
  }
  if(r.history.length||r.morning||r.founders){
    const detail=make('details'), body=make('div',null,'log')
    for(const [key,title] of Object.entries(labels)){
      if(r[key])body.append(make('p',title+'　'+fmt(r[key])+' 起　'+(r[key+'_note']||'')))
    }
    if(r.history.length)body.append(make('p','最近操作 · 北京时间'))
    for(const h of r.history)body.append(make('p',fmt(h.at_time,true)+'　'+(h.enabled?'开通':'收回')+'《'+labels[h.section]+'》'))
    detail.append(make('summary','授权记录'),body);item.append(detail)
  }
  return item
}
async function load(info='',tone='',initial=null){
  const t=epoch,s=++seq
  if(!live(t))return
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scope)))
  $('pager').hidden=true;$('rows').replaceChildren();note('正在核对名单…')
  try{
    let d=initial||await read(t,scope,query,page)
    if(!live(t)||s!==seq)return
    if(page>0&&!d.accounts.length){page=Math.max(0,Math.ceil(d.total/d.size)-1);d=await read(t,scope,query,page)}
    if(!live(t)||s!==seq)return
    note(info||((query?'找到 ':'共 ')+d.total+' 个账号'),tone)
    const rows=$('rows')
    if(!d.accounts.length){
      const empty=make('div',null,'empty')
      const noQuery=scope==='active'&&!query
      empty.append(make('h3',query?'没有找到匹配的账号':noQuery?'还没有授权读者':'暂无符合条件的账号'))
      if(noQuery)empty.append(make('p','输入姓名或邮箱，或从注册账号中选择。'))
      const btn=make('button',query?'清除搜索':'查看全部账号')
      btn.onclick=()=>{if(!busy){$('query').value='';select('all')}}
      empty.append(btn);rows.append(empty)
    }else rows.append(...d.accounts.map(row))
    $('pager').hidden=d.total<=d.size
    $('position').textContent=(page+1)+' / '+Math.max(1,Math.ceil(d.total/d.size))
    for(const [k,off] of [['prev',page===0],['next',(page+1)*d.size>=d.total]]){
      $(k).disabled=off;$(k).dataset.unavailable=String(off)
    }
  }catch(e){if(s===seq)caught(t,e)}
}
function select(next,n=0){
  clearTimeout(searchDelay)
  if(busy)return
  scope=next;page=n;query=$('query').value.trim();load()
}
function review(r,key){
  if(busy||!live(epoch)||$('review').open)return
  const on=!r[key], title=labels[key]
  pending={r,key,on}
  $('decision').textContent=(on?'开通':'收回')+'《'+title+'》'
  $('name').textContent=r.display_name
  $('email').textContent=r.email||'未登记邮箱'
  const extra=key==='founders'&&r.individual>0?'另有 '+r.individual+' 期单独授权，仍可阅读。':''
  const rights=key==='morning'?'含个人建议，可下载 PDF。':'可下载已提供的 PDF 和练习纸。'
  $('scope').textContent=(on?'可读全部往期，今后每期发行后也可读。'+rights+'已下载的副本无法收回。':'收回整刊权限后，无法再凭此权限阅读或下载。'+extra+'已下载的副本仍会保留。')+'另一份刊物的权限不变。'
  $('annotation').hidden=!on;$('memo').value='';$('warn').textContent=''
  $('apply').textContent=on?'确认开通':'确认收回'
  $('apply').classList.toggle('danger',!on)
  $('review').showModal();$('cancel').focus()
}
async function save(){
  const t=epoch
  if(!pending||busy||!live(t))return
  const {r,key,on}=pending, label=on?$('memo').value.trim():''
  if(Array.from(label).length>24||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(label)){
    $('warn').textContent='请用不超过 24 个字的普通文字作备注。';return
  }
  ++seq;setBusy(true);$('warn').textContent='正在提交并核对…'
  let error
  try{
    const ok=await rpc(t,'reading_change',{p_user:r.uid,p_channel:key,p_enabled:on,p_match:r.revision,p_label:label})
    if(ok!==true)error=Error('missing confirmation')
  }catch(e){error=e}
  if(!live(t))return
  resetReview()
  if(error?.code==='42501')return caught(t,error)
  try{
    // Never automatically replay a write, even on timeout. Read the selected uid back.
    const refreshed=await read(t,scope,query,page)
    let after=refreshed.accounts.find(x=>x.uid===r.uid)
    if(!after){
      const check=await read(t,'all',r.email||r.display_name,0)
      after=check.accounts.find(x=>x.uid===r.uid)
    }
    if(!live(t))return
    const title='《'+labels[key]+'》'
    let text='未能核实本次结果，请刷新名单后再操作。',tone='warn'
    if(!error&&after&&!!after[key]===on){
      text='已为 '+after.display_name+' '+(on?'开通':'收回')+title+'。';tone='ok'
    }else if(error?.code==='40001')text='账号或权限刚有变化，已刷新名单，请重新核对。'
    else if(error?.code==='22023')text='未完成，请核对账号状态和备注。'
    else if(after)text='未收到完整确认。重新核对后，'+after.display_name+' 的'+title+'当前'+(after[key]?'已开通。':'未开通整刊。')
    await load(text,tone,refreshed)
  }catch(e){
    if(live(t))lock('操作已提交，暂时无法核实结果。请先重新核验名单，避免重复操作。')
  }finally{if(t===epoch)setBusy(false)}
}
$('search').onsubmit=e=>{e.preventDefault();select('all')}
function searchSoon(e){
  clearTimeout(searchDelay)
  if(busy)return
  ++seq;$('rows').replaceChildren();$('pager').hidden=true
  note('正在查找账号…')
  if(!e.isComposing)searchDelay=setTimeout(()=>select('all'),320)
}
$('query').addEventListener('input',searchSoon)
$('query').addEventListener('compositionend',searchSoon)
filters.forEach(b=>b.onclick=()=>select(b.dataset.scope))
$('prev').onclick=()=>{select(scope,page-1);$('search').scrollIntoView()}
$('next').onclick=()=>{select(scope,page+1);$('search').scrollIntoView()}
$('refresh').onclick=()=>select(scope,page)
$('cancel').onclick=resetReview;$('apply').onclick=save
$('review').oncancel=e=>{e.preventDefault();if(!busy)resetReview()}
$('hide').onclick=()=>{paused=true;lock('名单已收起。')}
$('retry').onclick=()=>{paused=false;start()}
addEventListener('pagehide',()=>lock('名单已收起。'))
addEventListener('pageshow',e=>{if(e.persisted)recheck()})
addEventListener('storage',e=>{if(!paused&&(!e.key||e.key===api?.storageKey))recheck()})
document.addEventListener('visibilitychange',()=>{
  if(paused)return
  if(document.hidden)lock('名单已收起。')
  else start()
})
start()
