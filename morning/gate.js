import {base,list,load,bj,hr,today,get,put,route} from './state.js'
const entry=location.pathname==='/'&&!location.search&&!location.hash && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'&&(!document.referrer||!document.referrer.startsWith(location.origin+'/'))
let ready=null,first=entry,active=false,last='',original=location.href
for(let name of ['pointerdown','keydown','hashchange','pagehide'])addEventListener(name,()=>{first=false},{once:true})
const css=document.createElement('link');css.href=base+'gate.css?v=20261213c';css.rel='stylesheet';document.head.append(css)
function destination(e){
 if(!e)return base
 try{if(get('edition')!=='public'&&'sb-mdwbtgjyrdqfwupvadir-auth-token' in localStorage)return base}catch{}
 return route(e.date)
}
function fill(a){
 const e=ready
 const href=destination(e)
 if(a.getAttribute('href')!==href)a.href=href
 if(a.dataset.today===last)return
 a.dataset.today=last
 let stamp=document.createElement('span'),h=document.createElement('b'),more=document.createElement('i')
 stamp.textContent=e?e.date.slice(5).replace('-','.')+'　世界晨报':'世界晨报'
 h.textContent=e?e.title:'一日，一世界。'
 more.textContent=(e?.date===today()?'读今天的晨报':e&&hr()>=7?'今日版更新中 · 读上期':'打开晨报')+' →'
 a.replaceChildren(stamp,h,more)
}
function mount(){
 const n=document.getElementById('site-navigation')
 if(n&&!n.querySelector('a[href="/morning/"]')){
 let a=document.createElement('a');a.href=base;a.textContent='晨报';a.className='morning-nav';n.insertBefore(a,n.querySelector('[href="#articles"]')||n.firstChild)}
 for(let box of document.querySelectorAll('.entry-copy,.home-hero:has(.home-identity)')){
 let a=box.querySelector('.morning-strip')
 if(!a){a=document.createElement('a');a.className='morning-strip';box.insertBefore(a,box.querySelector(":scope > .reader-welcome"))}
 const welcome=box.querySelector(":scope > .reader-welcome");if(welcome&&a.nextElementSibling!==welcome)box.insertBefore(a,welcome)
 fill(a)
 }
}
async function update(){
 if(active||document.hidden)return
 active=true
 try{let e=(await list())[0]
 if(!e)return
 if(ready?.date!==e.date||ready?.rev!==e.rev){await load(e);ready=e}
 last=ready.date+'-'+ready.rev+'-'+today()+'-'+hr();mount()
 if(first&&location.href===original&&hr()>=7&&hr()<12&&get('early')==='1'&&get('entered')!==today()&&e.date===today()&&put('entered',today()))location.replace(destination(e))
 }catch{}finally{first=false;active=false}
}
last='initial'
let requested=false
new MutationObserver(()=>{if(!requested){requested=true;requestAnimationFrame(()=>{requested=false;mount()})}}).observe(document.getElementById('root')||document.body,{subtree:true,childList:true})
mount();update()
function tick(){if(document.querySelector('.morning-strip'))update()}
setInterval(tick,60000)
addEventListener('visibilitychange',tick);addEventListener('online',tick);addEventListener('pageshow',e=>{if(e.persisted)tick()})

addEventListener('storage',()=>mount());addEventListener('focus',()=>mount())
