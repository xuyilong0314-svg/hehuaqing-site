'use strict'
;(() => {
const $=s=>document.getElementById(s)
const mark='hhq.morning.localDesk', pdfName=/^20\d\d-\d\d-\d\d\.pdf$/
let root=null, saved=null, current=null, objectURL='', markup='', operation=0
const capable=typeof showDirectoryPicker==='function'&&window.self===window.top
const mobile=matchMedia('(max-width:700px)').matches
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
 $('help').textContent=saved?'点击「读我的原报」才会读取文件。':capable?'请选择「我的私人晨报」专用文件夹，也可拖入单份 PDF。':'选择设备里的原报 PDF，文件只在这里打开。'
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
 operation++;$('frame').replaceChildren();$('open').removeAttribute('href')
 if(objectURL)URL.revokeObjectURL(objectURL)
 objectURL='';markup='';current=null
 $('issues').replaceChildren()
 document.body.classList.remove('reading')
 $('start').hidden=false;$('read').hidden=true
 $('file').value='';say();toggle()
}
function draw(mode){
 const useFit=!!markup&&mode==='fit'
 $('fit').hidden=!markup
 $('fit').setAttribute('aria-pressed',String(useFit))
 $('pdf').setAttribute('aria-pressed',String(!useFit))
 const panel=$('frame')
 panel.replaceChildren()
 if(!useFit){
  const reader=document.createElement('iframe')
  reader.title='本机原报 PDF'
  reader.referrerPolicy='no-referrer'
  const zoom=Math.max(64,Math.min(112,Math.round((innerHeight-168)/11.22)))
  reader.src=objectURL+'#page=1&navpanes=0&'+(mobile?'view=FitH':'zoom='+zoom)
  panel.append(reader)
  return
 }
 const host=document.createElement('div')
 host.className='sheets'
 const shadow=host.attachShadow({mode:'closed'})
 const css=document.createElement('link');css.rel='stylesheet';css.href='leaf.css?v=1'
 const body=document.createElement('div');body.className='leaf'
 body.append(markup.cloneNode(true))
 shadow.append(css,body);panel.append(host)
 for(const bar of body.querySelectorAll('.bar [data-measure]'))bar.style.width=bar.dataset.measure
}
// Parse a companion local typeset edition in inert template content. Rebuild text
// and approved formatting only. Never adopt file scripts, style sheets or resources.
function clean(text){
 const region=text.match(/<main(?:\s[^>]*)?>[\s\S]*?<\/main>/i)?.[0]
 if(!region)return null
 const tmp=document.createElement('template')
 tmp.innerHTML=region.replace(/ style="width:([0-9.]+%)"/g,' data-measure="$1"')
 const pages=tmp.content.querySelectorAll('main > section.page')
 if(pages.length!==4)return null
 const tags=new Set('section header footer div p article aside h1 h2 h3 b strong small span i em br table thead tbody tr th td blockquote a'.split(' '))
 function copy(node){
  if(node.nodeType===3)return document.createTextNode(node.data)
  if(!tags.has(node.localName)||node.namespaceURI!=='http://www.w3.org/1999/xhtml'||node.classList.contains('webonly'))return null
  const out=document.createElement(node.localName)
  out.className=Array.from(node.classList).filter(c=>/^[a-z][a-z0-9-]{0,24}$/.test(c)).join(' ')
  if(node.localName==='a'){
   try{const url=new URL(node.getAttribute('href'))
    if(url.protocol==='https:'&&!url.username&&!url.password){out.href=url.href;out.target='_blank';out.rel='noopener noreferrer'}
   }catch{}
  }
  if(['i','em'].includes(node.localName)&&/^\d{1,3}(\.\d+)?%$/.test(node.dataset.measure))out.dataset.measure=node.dataset.measure
  for(const child of node.childNodes){const clone=copy(child);if(clone)out.append(clone)}
  return out
 }
 const main=document.createElement('main')
 for(const page of pages){const item=copy(page);if(!item)return null;main.append(item)}
 return main
}
async function openFile(pdf,dir=null){
 const op=++operation
 if(!pdf||pdf.size>48*1024*1024||!pdf.name.toLowerCase().endsWith('.pdf')||await pdf.slice(0,5).text()!=='%PDF-')throw Error('pdf')
 let normal=null
 if(dir){
  try{
   const alt=await (await dir.getFileHandle(pdf.name.slice(0,-4)+'.html')).getFile()
   if(alt.size<320000)normal=clean(await alt.text())
  }catch{}
 }
 if(op!==operation)return
 const url=URL.createObjectURL(pdf.slice(0,pdf.size,'application/pdf'))
 if(objectURL)URL.revokeObjectURL(objectURL)
 objectURL=url;markup=normal;current=pdf.name
 $('open').href=url
 if(!dir)$('issues').replaceChildren(new Option(pdfName.test(pdf.name)?pdf.name.slice(0,10):'本机单期',pdf.name))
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
 say(({folder:'只选择名为「我的私人晨报」的专用文件夹，请勿选择上级目录。',empty:'这个文件夹没有按日期命名的晨报 PDF。',pdf:'请选择有效的晨报 PDF，最大 48 MB。'})[e.message]||'未能读取本机文件。请重新选择，或直接打开本机 PDF。')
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
 try{await openFile(file);stamp(true);toggle()}catch(e){fail(e)}
}
$('file').onchange=()=>single($('file').files[0])
$('fit').onclick=()=>draw('fit')
$('pdf').onclick=()=>draw('pdf')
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
