const entry='https://www.hehuaqing.com/morning/mine/'
const rights='读者可查看全部已上线的往期和未来每一期，包括个人建议，也能下载 PDF。已下载的文件无法收回。'
const labelOK=s=>typeof s==='string'&&s.trim().length>0&&Array.from(s).length<=24&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(s)
const validRow=row=>row&&typeof row.id==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(row.id)&&labelOK(row.label)&&/^\d{4}-\d{2}-\d{2}$/.test(row.since)
function el(tag,cls,text){
 const node=document.createElement(tag)
 if(cls)node.className='ma-'+cls
 if(text!==undefined)node.textContent=text
 return node
}
function button(text,action,cls){
 const b=el('button',cls,text)
 b.type='button'
 b.onclick=action
 return b
}
function field(caption,hint){
 const label=el('label','label',caption)
 const input=el('input','input')
 input.type='text'
 input.autocomplete='off'
 input.spellcheck=false
 input.setAttribute('autocorrect','off')
 input.placeholder=hint
 label.append(input)
 return {label,input}
}
function detail(label,info){
 const box=el('div','detail')
 box.append(el('p','name',label),el('p','muted',info))
 return box
}

// The caller verifies the owner before mounting and calls the returned cleanup on sign-out.
export function mountManager(panel,db,{onClose}={}){
 const dialog=el('dialog')
 dialog.className='m-access'
 dialog.setAttribute('aria-label','私人晨报授权管理')
 const head=el('div','head')
 const exit=button('关闭',dismiss)
 head.append(el('h2',null,'阅读授权'),exit)
 const main=el('div','main')
 const status=el('p','status')
 status.setAttribute('role','status')
 status.setAttribute('aria-live','polite')
 const home=el('div')
 const invite=el('div','line')
 const copy=button('复制入口',copyEntry)
 invite.append(el('h3',null,'添加读者'),copy)
 const prompt=el('p','muted','请对方登录「我的晨报」，将生成的读者码私下发给你。读者码 30 分钟内有效。')
 const fallback=field('手动复制入口','')
 fallback.input.readOnly=true
 fallback.input.value=entry
 fallback.label.hidden=true
 const code=field('读者码','粘贴 12 位读者码')
 code.input.autocapitalize='characters'
 code.input.maxLength=64
 const name=field('备注名','填写 1 至 24 个字，方便日后识别')
 const actions=el('div','buttons')
 const check=button('核对授权',confirmGrant,'primary')
 actions.append(check)
 const notice=el('p','hint',rights+' 在线阅读也无法阻止截屏。')
 const list=el('section','list')
 const line=el('div','line')
 const heading=el('h3',null,'已授权读者')
 const reload=button('刷新',()=>refresh())
 line.append(heading,reload)
 const rows=el('ul')
 list.append(line,rows)
 home.append(invite,prompt,fallback.label,code.label,name.label,notice,actions,list)
 const review=el('section','check')
 review.hidden=true
 const retry=button('重新核验',()=>refresh())
 retry.hidden=true
 home.hidden=true
 main.append(status,retry,home,review)
 dialog.append(head,main)
 let closed=false,busy=false,epoch=0

 function tell(message){
  status.textContent=message
  if(message)dialog.scrollTop=0
 }
 function clear(node){
  for(const b of node.querySelectorAll('button'))b.onclick=null
  node.replaceChildren()
 }
 function destroy(){
  if(closed)return
  closed=true
  epoch++
  dialog.oncancel=dialog.onclose=null
  code.input.value=name.input.value=''
  clear(rows)
  clear(review)
  clear(dialog)
  if(dialog.open)dialog.close()
  dialog.remove()
 }
 function dismiss(){
  if(closed)return
  destroy()
  onClose?.()
 }
 function lock(on){
  busy=on
  main.setAttribute('aria-busy',String(on))
  for(const b of main.querySelectorAll('button,input'))b.disabled=on
 }
 async function copyEntry(){
  if(closed||busy)return
  const turn=++epoch
  try{
   await navigator.clipboard.writeText(entry)
   if(closed||turn!==epoch)return
   fallback.label.hidden=true
   tell('已复制登录入口。请自行发给对方。')
  }catch{
   if(closed||turn!==epoch)return
   fallback.label.hidden=false
   tell('请长按或选中下方网址，手动复制。')
   fallback.input.focus()
   fallback.input.select()
  }
 }
 function returnHome(){
  clear(review)
  review.hidden=true
  home.hidden=false
  tell('')
 }
 function confirmPage(title,identity,warning,actionText,send,source){
  if(closed||busy)return
  epoch++
  tell('')
  home.hidden=true
  review.hidden=false
  const buttons=el('div','buttons')
  const back=button('取消',()=>{
   if(closed||busy)return
   returnHome()
   source.focus()
  })
  buttons.append(back,button(actionText,send,'primary'))
  review.append(el('h3',null,title),identity,el('p','hint',warning),buttons)
  dialog.scrollTop=0
  back.focus({preventScroll:true})
 }
 function confirmGrant(){
  if(closed||busy)return
  const clean=code.input.value.replace(/[\s-]/g,'')
  if(!/^[A-Fa-f0-9]{12}$/.test(clean)){
   tell('读者码共 12 位，只含数字和字母 A 到 F。')
   code.input.focus()
   return
  }
  const p_code=clean.toUpperCase()
  const p_label=name.input.value.trim()
  if(!labelOK(p_label)){
   tell('请填写 1 至 24 个字的备注名。')
   name.input.focus()
   return
  }
  const card=detail(p_label,'读者码　'+p_code.match(/.{4}/g).join(' '))
  confirmPage('确认给这位读者开通权限？',card,rights+' 请与对方核对读者码。','确认授权',
   ()=>mutate('morning_grant',{p_code,p_label}),check)
 }
 function appendRow({id,label,since}){
  const row=el('li','row')
  const info=since+' 起 · 全部往期和未来每期 · 可下载 PDF'
  const revoke=button('收回',()=>{
   confirmPage('确定收回这位读者的权限？',detail(label,info),
    '将停止对方在线阅读和下载私人晨报。已下载的文件和截屏无法撤回。','确认收回',
    ()=>mutate('morning_revoke',{p_id:id}),revoke)
  })
  revoke.setAttribute('aria-label','收回 '+label+' 的阅读权限')
  row.append(detail(label,info),revoke)
  rows.append(row)
 }
 async function refresh(success=''){
  if(closed||busy)return
  epoch++
  lock(true)
  clear(rows)
  heading.textContent='已授权读者'
  rows.append(el('li','row','正在核对授权名单…'))
  retry.hidden=true
  tell(success||'正在核对阅读授权…')
  let missing=false
  try{
   const {data,error,status:code}=await db.rpc('morning_grants')
   missing=error?.code==='PGRST202'||code===404
   if(closed)return
   if(error||!Array.isArray(data)||!data.every(validRow))throw Error()
   clear(rows)
   home.hidden=false
   tell(success)
   heading.textContent='已授权读者 · '+data.length
   if(!data.length)rows.append(el('li','row','暂时没有已授权的读者。'))
   for(const row of data)appendRow(row)
  }catch{
   if(closed)return
   clear(rows)
   home.hidden=true
   retry.hidden=false
   tell(success+(missing?'阅读授权尚未启用。你可以照常阅读和下载私人晨报。':'暂时无法核对授权名单，请检查网络或重新登录。'))
  }finally{
   if(!closed)lock(false)
  }
 }
 async function mutate(method,params){
  if(closed||busy)return
  const grant=method==='morning_grant'
  epoch++
  lock(true)
  tell(grant?'正在开通权限…':'正在收回权限…')
  try{
   const {data,error}=await db.rpc(method,params)
   if(closed)return
   if(error||data!==true)throw Error()
  }catch{
   if(closed)return
   lock(false)
   returnHome()
   await refresh(grant?'未能确认授权结果。请核对名单、读者码和登录状态。':'未能确认收回结果。请核对名单与登录状态。')
   return
  }
  code.input.value=name.input.value=''
  fallback.label.hidden=true
  lock(false)
  returnHome()
  await refresh(grant?'已开通全部私人晨报阅读和 PDF 下载权限。':'已收回阅读和下载权限。')
 }
 dialog.oncancel=e=>{e.preventDefault();dismiss()}
 dialog.onclose=dismiss
 panel.append(dialog)
 dialog.showModal()
 refresh()
 return destroy
}
