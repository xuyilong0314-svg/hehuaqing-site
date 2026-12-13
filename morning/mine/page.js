// The outer document supplies desk.css and owns the frame, its visibility and controls.
// All edition content stays in this instance. No imported markup is attached directly.
export function mount(panel){
 if(!(panel instanceof HTMLElement))throw new TypeError('panel')
 const host=document.createElement('div')
 host.className='sheets'
 host.hidden=true
 const shadow=host.attachShadow({mode:'closed'})
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href='/morning/private/leaf.css?v=3'
 const body=document.createElement('div')
 body.className='leaf'
 shadow.append(css,body)
 panel.append(host)
 let expiryTimer
 function reset(){
  clearTimeout(expiryTimer)
  expiryTimer=undefined
  host.onscroll=null
  for(const btn of body.querySelectorAll('button'))btn.onclick=null
  body.replaceChildren()
  host.scrollTop=0
  host.hidden=true
 }
 function size(value){
  host.dataset.size=String([17,19,21].includes(value)?value:17)
 }
 function night(on){
  host.dataset.theme=on?'night':'day'
 }
 // Only booleans, control indices and the scroll offset leave this component.
 function snapshot(){
  return {
   cards:[...body.querySelectorAll('.rank h4 button')].map(b=>b.getAttribute('aria-expanded')==='true'),
   details:[...body.querySelectorAll('details')].map(d=>d.open),
   pick:[...body.querySelectorAll('.options button')].findIndex(b=>b.getAttribute('aria-pressed')==='true'),
   reveal:body.querySelector('.ballot button[aria-expanded]')?.getAttribute('aria-expanded')==='true',
   top:host.scrollTop
  }
 }
 function restore(state){
  if(!state)return
  body.querySelectorAll('.rank h4 button').forEach((b,i)=>{if(state.cards[i])b.click()})
  body.querySelectorAll('details').forEach((d,i)=>{d.open=!!state.details[i]})
  if(state.pick>=0)body.querySelectorAll('.options button')[state.pick]?.click()
  if(state.reveal)body.querySelector('.ballot button[aria-expanded]')?.click()
  host.scrollTop=state.top
 }
 function show(htmlText,state){
  reset()
  try{
   if(typeof htmlText!=='string'||htmlText.length>=320000||
     new TextEncoder().encode(htmlText).length>=320000)throw Error('html')
   const edition=clean(htmlText)
   if(!edition)throw Error('html')
   body.append(edition)
   host.hidden=false
   for(const bar of body.querySelectorAll('.bar [data-measure]'))bar.style.width=bar.dataset.measure
   if(edition.classList.contains('edition'))prepareEdition()
   restore(state)
  }catch(error){
   reset()
   throw error
  }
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
   status.setAttribute('aria-live','polite');status.textContent='只在本页练习，合上、换期或退出后清空。'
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
 size(17)
 night(matchMedia('(prefers-color-scheme:dark)').matches)
 return {show,reset,size,night,snapshot}
}

// Parse a typeset edition in inert template content. Rebuild text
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
