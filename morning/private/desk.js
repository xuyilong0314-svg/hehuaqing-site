'use strict'
;(() => {
const $=s=>document.getElementById(s)
const mark='hhq.morning.localDesk', pdfName=/^20\d\d-\d\d-\d\d\.pdf$/
let root=null, saved=null, current=null, objectURL='', markup='', operation=0
const capable=typeof showDirectoryPicker==='function'&&window.self===window.top
const mobile=matchMedia('(max-width:700px)').matches
// Mount the reader stylesheet once, before any local file has been selected.
const panel=$('frame'),host=document.createElement('div')
host.className='sheets'
host.hidden=true
const shadow=host.attachShadow({mode:'closed'})
const css=document.createElement('link');css.rel='stylesheet';css.href='leaf.css?v=3'
const body=document.createElement('div');body.className='leaf'
shadow.append(css,body);panel.append(host)
const prefs=$('prefs'),night=$('night'),dark=matchMedia('(prefers-color-scheme:dark)')
let manualTheme=false
function theme(on){
 host.dataset.theme=document.documentElement.dataset.theme=on?'night':'day'
 night.setAttribute('aria-pressed',String(on))
 night.textContent=on?'夜读已开 · 切换日间':'开启夜读'
}
theme(dark.matches)
dark.addEventListener('change',()=>{if(!manualTheme)theme(dark.matches)})
night.onclick=()=>{manualTheme=true;theme(host.dataset.theme!=='night')}
const sizes=prefs.querySelectorAll('button[data-size]')
for(const item of sizes)item.onclick=()=>{
 host.dataset.size=item.dataset.size
 for(const btn of sizes)btn.setAttribute('aria-pressed',String(btn===item))
}
document.addEventListener('click',e=>{if(prefs.open&&!prefs.contains(e.target))prefs.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&prefs.open){prefs.open=false;prefs.querySelector('summary').focus()}})
let expiryTimer
function emptyReader(){
 prefs.open=false;clearTimeout(expiryTimer)
 panel.querySelector('iframe')?.remove()
 host.onscroll=null
 body.replaceChildren()
 host.hidden=true
}
function say(msg=''){$('status').textContent=msg}
function stamp(flag){
 try{if(flag)localStorage.setItem(mark,'1');else localStorage.removeItem(mark)}catch{}
}
function toggle(){
 $('connect').hidden=!capable
 $('permission').hidden=!capable
 $('pick').classList.toggle('solid',!capable)
 $('connect').classList.toggle('solid',!saved)
 $('resume').hidden=!saved
 let active=false;try{active=localStorage.getItem(mark)==='1'}catch{}
 $('forget').hidden=!(root||saved||active)
 $('badge').hidden=!$('forget').hidden
 $('help').textContent=saved?'点击「读我的晨报」才会读取文件。':capable?'请选择「我的私人晨报」专用文件夹，也可拖入 HTML 或 PDF。':'在「文件」中选择晨报。适屏版可调字号和夜读。'
 $('connect').textContent=saved?'更换文件夹':'连接晨报文件夹'
}
async function permission(action,handle){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('hhq.morning.desk',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('directory')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('directory',action==='get'?'readonly':'readwrite'),os=tx.objectStore('directory')
   const result=action==='get'?os.get('books'):action==='set'?os.put(handle,'books'):os.delete('books')
   tx.oncomplete=()=>{db.close();resolve(result.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function reset(){
 operation++;emptyReader();$('open').removeAttribute('href')
 if(objectURL)URL.revokeObjectURL(objectURL)
 objectURL='';markup='';current=null
 $('issues').replaceChildren()
 document.body.classList.remove('reading')
 $('start').hidden=false;$('read').hidden=true
 $('file').value='';say();toggle()
}
function draw(mode){
 const useFit=!!markup&&(!objectURL||mode==='fit')
 $('open').hidden=!objectURL||useFit
 $('pdf').hidden=!objectURL
 prefs.hidden=!useFit
 $('fit').hidden=!markup
 $('fit').setAttribute('aria-pressed',String(useFit))
 $('pdf').setAttribute('aria-pressed',String(!useFit))
 emptyReader()
 if(!useFit){
  const reader=document.createElement('iframe')
  reader.title='本机原报 PDF'
  reader.referrerPolicy='no-referrer'
  const zoom=Math.max(64,Math.min(112,Math.round((innerHeight-168)/11.22)))
  reader.src=objectURL+'#page=1&navpanes=0&'+(mobile?'view=FitH':'zoom='+zoom)
  panel.append(reader)
  return
 }
 body.append(markup.cloneNode(true))
 host.hidden=false;host.scrollTop=0
 for(const bar of body.querySelectorAll('.bar [data-measure]'))bar.style.width=bar.dataset.measure
 if(body.querySelector('main.edition'))prepareEdition()
}
// All controls are created by the reader. The file never supplies executable UI.
function button(label,action){
 const btn=document.createElement('button')
 btn.type='button';btn.textContent=label;btn.onclick=action
 return btn
}
function prepareEdition(){
 const menu=document.createElement('nav')
 menu.setAttribute('aria-label','版面导航')
 const pages=[...body.querySelectorAll('main > section.page')]
 const tabs=pages.map((page,i)=>{
  page.tabIndex=-1
  const tab=button(['十大','中国','世界','深读'][i]??(page.dataset.supplement==='month'?'月末':'复盘'),()=>{
   page.focus({preventScroll:true})
   host.scrollTop+=page.getBoundingClientRect().top-host.getBoundingClientRect().top-menu.offsetHeight
  })
  menu.append(tab);return tab
 })
 body.prepend(menu)
 function markTab(){
  const offset=menu.getBoundingClientRect().bottom+32
  let index=0
  pages.forEach((page,i)=>{if(page.getBoundingClientRect().top<=offset)index=i})
  tabs.forEach((tab,i)=>i===index?tab.setAttribute('aria-current','location'):tab.removeAttribute('aria-current'))
 }
 host.onscroll=markTab;markTab()
 const cards=[]
 for(const card of pages[0].querySelectorAll('.rank > article')){
  const heading=card.querySelector('h4'),text=card.querySelector('p')
  if(!heading||!text)continue
  const toggle=button(heading.textContent,()=>{set(text.hidden);sync()})
  heading.replaceChildren(toggle)
  function set(show){text.hidden=!show;toggle.setAttribute('aria-expanded',String(show))}
  set(false);cards.push({text,set})
 }
 const quick=pages[0].querySelector('.quickbar')
 if(quick&&cards.length){
  const batch=button('',()=>{
   const show=cards.some(c=>c.text.hidden)
   for(const c of cards)c.set(show)
   sync()
  })
  quick.append(batch)
 }
 function sync(){
  const batch=quick?.querySelector('button')
  if(!batch)return
  const open=cards.every(c=>!c.text.hidden)
  batch.textContent=open?'收起全部 −':'展开全部 ＋'
  batch.setAttribute('aria-expanded',String(open))
 }
 sync()
 const ballot=pages[3].querySelector('.ballot'),answer=pages[3].querySelector('.editor-note')
 if(ballot&&answer){
  const group=document.createElement('div')
  group.className='options';group.setAttribute('role','group');group.setAttribute('aria-label','先选你的判断')
  const status=document.createElement('small')
  status.setAttribute('aria-live','polite');status.textContent='只在本页练习，合上或切换版式后清空。'
  const stamp=ballot.dataset.deadline
  const deadline=stamp?Date.parse(stamp):Infinity
  function locked(){
   if(!ballot.classList.contains('invalid-date')&&Date.now()<deadline)return false
   for(const b of group.children)b.disabled=true
   status.textContent=stamp?'本期判断已截止，仍可展开编辑判断。':'截止时间格式异常，已关闭答题。'
   return true
  }
  function checkTime(){
   if(!locked()&&stamp)expiryTimer=setTimeout(checkTime,Math.min(2147483647,deadline-Date.now()))
  }
  for(const label of ['会','不会','证据不足']){
   const pick=button(label,()=>{
    if(locked())return
    for(const b of group.children)b.setAttribute('aria-pressed',String(b===pick))
    status.textContent='你选了“'+label+'”。什么新证据会让你改变判断？'
   })
   pick.setAttribute('aria-pressed','false');group.append(pick)
  }
  function reveal(show){
   answer.hidden=!show
   peek.textContent=show?'收起编辑判断':'展开编辑判断'
   peek.setAttribute('aria-expanded',String(show))
  }
  const peek=button('',()=>reveal(answer.hidden))
  reveal(false);ballot.append(group,status,peek);checkTime()
 }
}
// Parse a companion local typeset edition in inert template content. Rebuild text
// and approved formatting only. Never adopt file scripts, style sheets or resources.
function clean(text){
 const region=text.match(/<main(?:\s[^>]*)?>[\s\S]*?<\/main>/i)?.[0]
 if(!region)return null
 const tmp=document.implementation.createHTMLDocument('').createElement('template')
 tmp.innerHTML=region.replace(/ style="width:([0-9.]+%)"/g,' data-measure="$1"')
 const source=tmp.content.querySelector('main')
 if(!source)return null
 const pages=[...source.querySelectorAll(':scope > section.page')]
 const modern=!!pages[0]?.querySelector('.rank')
 if(pages.length<4||pages.length>6||(!modern&&pages.length!==4))return null
 const extras=pages.slice(4)
 if(!pages[0].querySelector('h1')?.textContent.includes('世界晨报')||!pages[0].querySelector(modern?'.rank article':'.news'))return null
 if(extras.some(page=>!page.classList.contains('desk')||!['review','month'].includes(page.id)))return null
 if(extras.length===2&&(extras[0].id!=='review'||extras[1].id!=='month'))return null
 const tags=new Set('section header footer div p article aside h1 h2 h3 h4 b strong small span i em br table thead tbody tr th td blockquote a details summary'.split(' '))
 const formatting=new Set('page inner eng info mem kicker deck news num sources flow rule chart cap key bar speech printonly wide tail dateline summary quickbar rank rankno by edge hed cols brief feature quotes note signals ballot analysis reading cal desk lead'.split(' '))
 function copy(node,depth=0){
  if(depth>40)throw Error('depth')
  if(node.nodeType===3)return document.createTextNode(node.data)
  if(!tags.has(node.localName)||node.namespaceURI!=='http://www.w3.org/1999/xhtml'||node.classList.contains('webonly'))return null
  if(node.classList.contains('choose')||node.id==='response')return null
  const out=document.createElement(node.localName)
  out.className=Array.from(node.classList).filter(c=>formatting.has(c)).join(' ')
  if(node.localName==='div'&&node.id==='answer')out.classList.add('editor-note')
  if(node.localName==='div'&&out.classList.contains('ballot')&&node.hasAttribute('data-deadline')){
   const d=node.dataset.deadline,value=Date.parse(d)
   if(/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+08:00$/.test(d)&&Number.isFinite(value)&&
     new Date(value+28800000).toISOString().slice(0,19)===d.slice(0,19))out.dataset.deadline=d
   else out.classList.add('invalid-date')
  }
  if(node.localName==='a'){
   try{const url=new URL(node.getAttribute('href'))
    if(url.protocol==='https:'&&!url.username&&!url.password){out.href=url.href;out.target='_blank';out.rel='noopener noreferrer nofollow';out.referrerPolicy='no-referrer'}
   }catch{}
  }
  if(['i','em'].includes(node.localName)&&/^\d{1,3}(\.\d+)?%$/.test(node.dataset.measure)&&parseFloat(node.dataset.measure)<=100)out.dataset.measure=node.dataset.measure
  for(const child of node.childNodes){const clone=copy(child,depth+1);if(clone)out.append(clone)}
  return out
 }
 const main=document.createElement('main')
 if(modern)main.className='edition'
 for(const [i,page] of pages.entries()){
  const item=copy(page);if(!item)return null
  if(i>=4)item.dataset.supplement=page.id
  main.append(item)
 }
 return main
}
async function openFile(pdf,dir=null){
 const op=++operation
 const html=!dir&&pdf&&/\.html$/i.test(pdf.name)
 let normal=null
 if(html){
  if(pdf.size<320000)normal=clean(await pdf.text())
  if(!normal)throw Error('html')
 }else if(!pdf||pdf.size>48*1024*1024||!pdf.name.toLowerCase().endsWith('.pdf')||await pdf.slice(0,5).text()!=='%PDF-')throw Error('pdf')
 if(dir){
  try{
   const alt=await (await dir.getFileHandle(pdf.name.slice(0,-4)+'.html')).getFile()
   if(alt.size<320000)normal=clean(await alt.text())
  }catch{}
 }
 if(op!==operation)return
 const url=html?'':URL.createObjectURL(pdf.slice(0,pdf.size,'application/pdf'))
 if(objectURL)URL.revokeObjectURL(objectURL)
 objectURL=url;markup=normal;current=pdf.name
 if(url)$('open').href=url
 else $('open').removeAttribute('href')
 if(!dir)$('issues').replaceChildren(new Option(/^20\d\d-\d\d-\d\d\.(pdf|html)$/i.test(pdf.name)?pdf.name.slice(0,10):'本机单期',pdf.name))
 $('issues').value=pdf.name;$('issues').disabled=!dir
 $('start').hidden=true;$('read').hidden=false;document.body.classList.add('reading');say()
 draw(mobile||navigator.pdfViewerEnabled===false?'fit':'pdf')
 if(!markup&&navigator.pdfViewerEnabled===false)say('浏览器不支持内嵌 PDF，可点「单独打开」。')
}
async function readDay(dir,name){
 if(!pdfName.test(name))throw Error('name')
 const file=await (await dir.getFileHandle(name)).getFile()
 await openFile(file,dir)
}
async function use(dir,keep){
 if(dir.name!=='我的私人晨报')throw Error('folder')
 const names=[]
 for await(const name of dir.keys())if(pdfName.test(name))names.push(name)
 if(!names.length)throw Error('empty')
 names.sort().reverse()
 $('issues').replaceChildren(...names.map(name=>new Option(name.slice(0,10),name)))
 await readDay(dir,names[0])
 root=dir
 if(keep){
  try{await permission('set',dir);saved=dir}catch{say('本次可以阅读。浏览器没有保存文件夹许可。')}
 }else if(saved){await permission('clear');saved=null}
 stamp(true);toggle()
}
function fail(e){
 if(e.name==='AbortError')return
 say(({folder:'只选择名为「我的私人晨报」的专用文件夹，请勿选择上级目录。',empty:'这个文件夹没有按日期命名的晨报 PDF。',html:'无法识别这份晨报。请选择配套的 HTML 文件，或打开原版 PDF。',pdf:'请选择晨报 HTML 或有效的 PDF，PDF 最大 48 MB。'})[e.message]||'未能读取本机文件。请重新选择，或选择另一份晨报。')
}
$('day').textContent=new Date(Date.now()+28800000).toISOString().slice(0,10).replaceAll('-','.')
$('connect').onclick=async()=>{
 try{const dir=await showDirectoryPicker({id:'morning-private-folder',mode:'read'});await use(dir,$('remember').checked)}catch(e){fail(e)}
}
$('resume').onclick=async()=>{
 try{if(!saved||await saved.requestPermission({mode:'read'})!=='granted')throw Error('permission');await use(saved,$('remember').checked)}catch(e){fail(e)}
}
$('issues').onchange=async()=>{
 try{await readDay(root,$('issues').value)}catch(e){$('issues').value=current;fail(e)}
}
$('pick').onclick=()=>$('file').click()
async function single(file){
 if(!file)return
 try{await openFile(file);toggle()}catch(e){fail(e)}finally{$('file').value=''}
}
$('file').onchange=()=>single($('file').files[0])
$('fit').onclick=()=>{if(host.hidden&&markup)draw('fit')}
$('pdf').onclick=()=>{if(!host.hidden&&objectURL)draw('pdf')}
$('close').onclick=()=>{root=null;reset();$('resume').hidden?$('pick').focus():$('resume').focus()}
$('forget').onclick=async()=>{
 root=null;saved=null;reset();$('remember').checked=false;stamp(false);toggle()
 try{await permission('clear');say('连接已断开，文件仍在本机。若曾允许浏览器长期访问，也可在地址栏的网站设置中撤销文件夹权限。')}catch{say('无法清除目录许可，请在浏览器的网站设置中撤销。')}
}
addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('drag')})
addEventListener('dragleave',()=>document.body.classList.remove('drag'))
addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('drag');if(!$('start').hidden)single(e.dataTransfer.files[0])})
addEventListener('pagehide',()=>{root=null;reset()})
toggle()
if(capable)permission('get').then(h=>{if(h&&!root){saved=h;$('remember').checked=true;toggle()}}).catch(()=>{})
})()
