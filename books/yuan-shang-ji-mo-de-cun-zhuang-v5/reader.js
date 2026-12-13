'use strict';
const $=s=>document.getElementById(s), esc=s=>String(s).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]))
const X=BOOK,entries=X.entries, R=Object.fromEntries(entries.map(o=>[o.id,o])),ordered=entries.filter(e=>e.part),daily=[...entries].sort((a,b)=>a.daily-b.daily)
const part=n=>n?'第'+'一二三四五六'[n-1]+'辑':'补遗', group=n=>X.parts[(n||7)-1], short=d=>d.replaceAll('-',' . ')
const href=(o,m='part')=>'#read/'+o.id+'/'+(m==='part'&&!o.part?'date':m),storeKey='hhq.diary.rc3.v5'
let persist=true, user={size:20,dark:false,marks:[],pos:null},now=null,ignore=false
try{Object.assign(user,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{persist=false}
function write(){try{localStorage.setItem(storeKey,JSON.stringify(user))}catch{persist=false}}
function skin(){document.documentElement.style.setProperty('--sz',user.size+'px');document.documentElement.classList.toggle('dark',user.dark);$('tone').textContent=user.dark?'日间':'夜读'}
function view(){return (location.hash.slice(1)||'home').split('/')}
function route(s){if(location.hash==s)render();else location.hash=s}
const button=(txt,op,cls='')=>'<button data-op="'+op+'" class="'+cls+'">'+txt+'</button>'
function list(a,m='part',tail=o=>o.part?'':'补遗'){return a.map(o=>'<a class="item" href="'+href(o,m)+'"><time>'+o.date+'</time><span>'+esc(o.title)+'</span><small>'+tail(o)+'</small></a>').join('')}
function pathlink(t,j){return '<a class="line" href="#paths/'+j+'">'+esc(t.title)+'　<small>'+t.ids.length+' 则</small></a>'}
function box(title,main,pre='日记选　／　何华清'){return '<div class="narrow"><div class="eyebrow">'+pre+'</div><h1>'+title+'</h1>'+main+'</div>'}
function home(){
 const z=user.pos&&R[user.pos.id]
 return '<section class="hero"><img src="cover.jpg" srcset="/assets/covers/edition-20261213/yuan-shang-ji-mo-de-cun-zhuang-320.webp 320w, /assets/covers/edition-20261213/yuan-shang-ji-mo-de-cun-zhuang-640.webp 640w, cover.jpg 1024w" sizes="(max-width: 650px) 150px, 235px" fetchpriority="high" alt="封面，脚印里的一座村庄"><div><div class="eyebrow">何华清　日记选　2012 — 2016</div><h1 class="main">原上寂寞的村庄</h1><blockquote>这本来是自己的日子，为什么非要写得跟文章一样优美，我要的是真实的感觉<small>《灵感不止没有》　2013 年 4 月 2 日</small></blockquote><div class="start"><a href="#toc">按辑读</a><a href="#calendar">按日读</a></div><div class="rest">'+(z?button('接着读《'+esc(z.title)+'》','resume'):'<a href="'+href(entries[0])+'">翻开第一篇</a>')+button('随便翻一天','random')+'</div></div></section><div class="drop"><h2>接着往下读</h2><a class="small" href="#night">短读《隔了一夜》　→</a></div><div class="pair"><a href="#read/D0525/t1"><time>2013.03.06 — 03.07</time><h3>明早的约定</h3><p>“你何必这么累阿，你多睡一会就行了嘛，是不是呢？”</p></a><a href="#read/D0498/t0"><time>2013.04.02 — 04.06</time><h3>本与黄山有约，却与西湖邂逅。</h3><p>第一次用手机写日记。明天就要去安徽了。</p></a></div><div class="rest"><a href="#about">编选说明</a><a href="#find">书签与搜索</a><a href="./">书页与下载</a><a href="#paths">全部连读　→</a></div>'
}
function contents(id){
 let k=Number(id||1)
 return box('沿六辑读', '<p class="small">日记选 '+ordered.length+' 篇　　另收 '+(daily.length-ordered.length)+' 则按日补遗</p>'+X.parts.map((t,j)=>{
  let n=(j+1)%7,items=entries.filter(o=>o.part===n)
  return '<details '+(k==j+1?'open':'')+' id="group'+(j+1)+'"><summary><small>'+part(n)+'</small>'+t+'　<small>'+items.length+'</small></summary><p class="caption">'+esc(X.leads[j])+'</p>'+list(items,n?'part':'supp',o=>o.cut?'节选':'')+'</details>'
 }).join(''))
}
function opts(arr,val){return arr.map(([a,b])=>'<option value="'+a+'" '+(a===val?'selected':'')+'>'+b+'</option>').join('')}
function calendar(y='',m='',d=''){
 let years=[...new Set(daily.map(o=>o.date.slice(0,4)))],a=daily.filter(o=>!y||o.date.startsWith(y)),mth=[...new Set(a.map(o=>o.date.slice(5,7)))].sort()
 a=a.filter(o=>!m||o.date.slice(5,7)===m);let days=[...new Set(a.map(o=>o.date.slice(-2)))].sort()
 a=a.filter(o=>!d||o.date.endsWith('-'+d))
 return box('按日读','<p class="small">采用署期或原笔记创建日。空白的日子跳过，同一天可有多篇。</p><div class="tools">'+[years,mth,days].map((arr,j)=>'<select aria-label="'+['年份','月份','日'][j]+'" id="sel'+j+'">'+opts([['',['全部年份','月','日'][j]],...arr.map(v=>[v,v+'年月日'[j]])],[y,m,d][j])+'</select>').join('')+'</div><div class="mini"><small>'+a.length+' 则</small>'+button('随便翻一天','random','back')+'</div>'+list(a,'date',o=>part(o.part)))
}
function night(id){
 let j=Number(id),q=X.overnight[j],t=X.tracks[q],subtitle='隔了一夜　／　何华清日记选'
 if(!t)return box('隔了一夜','<p class="caption">八组短读，每组两三天。读完头一天，再揭开下一页。日期取原笔记创建日，组题为编者所拟。</p>'+X.overnight.map((k,j)=>{
  let t=X.tracks[k],o=R[t.ids[0]]
  return '<a class="item" href="#night/'+j+'"><time>'+o.date+'</time><span>'+esc(t.title)+'</span><small>'+t.ids.length+' 天</small></a>'
 }).join('')+'<div class="rest"><a href="#paths">全部连读</a></div>','短读　／　何华清')
 let pages=t.ids.map((i,h)=>{
  let o=R[i],rows=X.leaves[j][h]
  return '<article class="leaf"><div class="mini"><time>'+short(o.date)+'</time><small>'+(!o.cut&&rows.length===o.ps.length?'全文':'节选')+'</small></div><h2>'+esc(o.title)+'</h2><div class="prose">'+rows.map(k=>k<0?'<p class="cut">〔中略〕</p>':'<p class="'+(o.ps[k].length<18?'short':'')+'">'+esc(o.ps[k])+'</p>').join('')+'</div><a class="small" href="'+href(o,'t'+q)+'">回到书里，读这一天　→</a></article>'
 })
 const n=(j+1)%X.overnight.length
 return '<div class="tale"><a class="eyebrow" href="#night">← '+subtitle+'</a><h1>'+esc(t.title)+'</h1>'+pages[0]+'<details class="turn"><summary>再翻一天　'+R[t.ids[1]].date+'　↓</summary>'+pages.slice(1).join('')+'</details><div class="prevnext"><a href="#night">八组目录</a><a href="#night/'+n+'">'+(n?'下一组':'重读第一组')+'　'+esc(X.tracks[X.overnight[n]].title)+' →</a></div></div>'
}
function paths(id){
 if(X.tracks[id]){
  let t=X.tracks[id]
  return box(esc(t.title),'<p>'+esc(t.desc)+'</p><div class="rest"><a href="'+href(R[t.ids[0]],'t'+id)+'">从第一则读起　→</a></div><br>'+list(t.ids.map(k=>R[k]),'t'+id,o=>part(o.part)),'<a href="#paths">← 全部连读</a>')
 }
 return box('接着读','<p class="caption"><a href="#night">隔了一夜　／　八组短篇对读　→</a></p><p class="small">沿着一件事或一个念头，翻到它下一次出现的日子。组题与短引由编者拟定。</p>'+X.tracks.map((t,j)=>'<a class="item" href="#paths/'+j+'"><time>'+R[t.ids[0]].date+'</time><span>'+esc(t.title)+'</span><small>'+t.ids.length+' 则</small></a>').join(''))
}
function search(q){
 q=q.trim().toLowerCase()
 let a=q?daily.filter(o=>[o.title,o.date,...o.ps,...o.tail||[]].join('').toLowerCase().includes(q)):user.marks.map(i=>R[i]).filter(Boolean)
 $('results').innerHTML='<p class="small">'+(q?'查到 '+a.length+' 则':'我的书签　'+a.length+' 则')+'</p>'+list(a,'date',o=>part(o.part))
 if(q)document.querySelectorAll('#results a').forEach((link,j)=>{
  if(!X.previews.includes(a[j].id))return
  let ps=a[j].ps.concat(a[j].tail||[]),k=ps.findIndex(p=>p.toLowerCase().includes(q))
  if(k<0)return
  let p=ps[k],u=p.toLowerCase().indexOf(q),f=Math.max(0,u-16),z=u+q.length
  let ctx=document.createElement('div')
  ctx.className='match';ctx.innerHTML=(f?'…':'')+esc(p.slice(f,u))+'<mark>'+esc(p.slice(u,z))+'</mark>'+esc(p.slice(z,z+26))+(z+26<p.length?'…':'')
  link.append(ctx);link.dataset.jump=String(k)
 })
}
function pos(){
 if(!now)return null
 const top=document.querySelector('header').getBoundingClientRect().bottom+13,p=[...document.querySelectorAll('.prose p')]
 const k=p.findIndex(z=>z.getBoundingClientRect().bottom>=top)
 return {id:now.id,m:now.m,k:k<0?p.length-1:k,ratio:k>=0?(top-p[k].getBoundingClientRect().top)/Math.max(1,p[k].getBoundingClientRect().height):0,y:scrollY,opened:expanded()}
}
function expanded(){return [...document.querySelectorAll('#main details')].map(d=>d.open)}
function expand(list){if(list)document.querySelectorAll('#main details').forEach((d,i)=>{if(i<list.length)d.open=list[i]})}
function remember(){
 if(ignore||where!==location.hash)return
 let ctx={route:where,y:scrollY,opened:expanded(),read:now?pos():null,term:$('search')?.value}
 try{history.replaceState(ctx,'')}catch{}
}
let where='',jump=null
function restore(q){
 let p=q&&document.querySelectorAll('.prose p')[q.k]
 if(q&&p&&q.y>6){let r=p.getBoundingClientRect();scrollBy(0,r.top+q.ratio*r.height-document.querySelector('header').getBoundingClientRect().bottom-13)}
 else scrollTo(0,0)
}
function mark(){return user.marks.includes(now.id)?'取消书签':'加书签'}
function read(o,m){
 let j=Number(m.slice(1)),t=m.startsWith('t')&&X.tracks[j]
 if(t&&!t.ids.includes(o.id))t=null
 if(!t&&!['date','part','supp'].includes(m))m='date'
 if(m==='part'&&!o.part)m='supp'
 now={id:o.id,m}
 const a=t?t.ids.map(i=>R[i]):m==='date'?daily:m==='supp'?entries.filter(x=>!x.part):ordered
 const n=a.indexOf(o),k=o.part||7,[y,mo,d]=o.date.split('-')
 let dest=t?'#paths/'+j:m==='date'?'#calendar/'+y+'/'+mo:'#toc/'+k,head=t?t.title:m==='date'?y+' 年 '+mo+' 月':group(o.part)
 const flip=(b,prev)=>b?'<a href="'+href(b,m)+'"><small>'+(prev?'← 上一则　':'下一则　')+b.date+'</small>'+esc(b.title)+'</a>':'<a href="'+dest+'"><small>'+(prev?'已经是开头':'读到这里')+'</small>回目录</a>'
 // End each short sequence on a real page from the next recorded date.
 let forward=flip(a[n+1],false)
 if(t&&n===a.length-1){
  const next=daily[o.daily+1]
  if(next){
   const tie=o.id==='D0524'&&next.id==='D0523'?X.tracks.findIndex(x=>x.ids[0]===next.id):-1
   const to=tie>=0?'t'+tie:'date'
   forward='<a class="continue" href="'+href(next,to)+'"><small>'+(tie>=0?'接着读':'按日续读')+'　'+next.date+' →</small>'+esc(next.title)+'</a>'
  }else forward='<a href="#paths"><small>读到末页</small>翻到另一段日子 →</a>'
 }
 const other=daily.filter(q=>q.date.slice(4)===o.date.slice(4)&&q.date.slice(0,4)!==y)
 let rel=X.tracks.map((u,i)=>u.ids.includes(o.id)&&u!==t?pathlink(u,i):'').join('')
 let links=o.links.map(([title,url,type])=>'<a class="line" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><small>'+esc(type)+'</small>　'+esc(title)+' ↗</a>').join('')
 let ch='<div class="tale"><div class="tools"><a href="'+dest+'">← '+esc(head)+'</a><span>'+button('按辑','switch:'+(o.part?'part':'supp'),['part','supp'].includes(m)?'active':'')+button('按日','switch:date',m==='date'?'active':'')+button(mark(),'mark')+'</span></div>'
 ch+='<div class="mini"><a class="date" href="#calendar/'+y+'/'+mo+'/'+d+'">'+short(o.date)+'</a><small>'+(n+1)+' / '+a.length+'</small></div><h1>'+esc(o.title)+'</h1><small>'+part(o.part)+'　'+(o.basis==='笔记创建日'?'笔记创建日':o.basis)+(o.cut?'　节选':'')+(o.titlenote?'　'+o.titlenote:'')+'</small>'
 let txt=ps=>ps.map(p=>'<p class="'+(p==='〔中略〕'?'cut':p==='···'||o.ps.join('').length<105?'short':'')+'">'+esc(p)+'</p>').join('')
 ch+='<div class="prose '+(o.poem?'poem':'')+'">'+txt(o.ps)+'</div>'
 if(o.tail)ch+='<details '+(m==='date'?'open':'')+'><summary>同篇诗后　<small>另录三行</small></summary><div class="prose poem">'+txt(o.tail)+'</div></details>'
 ch+='<div class="prevnext">'+flip(a[n-1],true)+forward+'</div><div class="more">'
 if(m!=='date')ch+='<details><summary>这一天前后</summary>'+list(daily.slice(Math.max(0,o.daily-1),o.daily+2).filter(b=>b.id!==o.id),'date')+'</details>'
 if(other.length)ch+='<details><summary>别年的这一天</summary>'+list(other,'date')+'</details>'
 if(rel)ch+='<details><summary>沿着这段日子读</summary>'+rel+'</details>'
 if(links)ch+='<details><summary>站内另读　<small>需联网</small></summary>'+links+'</details>'
 return ch+'</div><div class="rest">'+button('随便翻一天','random')+button('回到篇首','top')+'</div></div>'
}
let pending=null
function render(){
 ignore=true;now=null;where=location.hash
 const saved=history.state?.route===where?history.state:null
 let [kind,id,param,day]=view(),v=''
 if(kind==='read'&&R[id])v=read(R[id],param||'part')
 else if(kind==='calendar')v=calendar(id,param,day)
 else if(kind==='toc')v=contents(id)
 else if(kind==='night')v=night(id)
 else if(kind==='paths')v=paths(id)
 else if(kind==='find')v=box('书签与查找','<div class="tools"><input type="search" id="search" placeholder="搜篇题、日期或原句" aria-label="全文查找"></div><div id="results"></div>')
 else if(kind==='about')v=box('编选说明',X.about.map(s=>'<p>'+esc(s)+'</p>').join('')+'<p class="small">书签、位置与字号只保存在当前浏览器。若浏览器不允许本地存储，关闭页面后这些记录不会保留。书内查找在浏览器中完成。</p>')
 else if(kind==='pending'||kind==='read')v=box('这一页暂留空白','<p>这一则暂未收入本版。旧入口保留，可以回到目录继续翻阅。</p><a class="back" href="#toc">返回目录</a>')
 else v=home()
 document.title=(now?R[now.id].title+'　':'')+'原上寂寞的村庄　何华清'
 $('main').innerHTML=v
 if($('search')){$('search').value=saved?.term||'';$('search').oninput=e=>{search(e.target.value);remember()};search($('search').value)}
 if($('sel0'))for(let i=0;i<3;i++)$('sel'+i).onchange=()=>route('#calendar/'+[0,1,2].slice(0,i+1).map(j=>$('sel'+j).value).join('/'))
 expand(saved?.opened)
 if(now&&jump!==null){
  if(jump>=R[id].ps.length&&R[id].tail)document.querySelector('.tale details').open=true
  document.querySelectorAll('.prose p')[jump]?.scrollIntoView()
  jump=null
 }
 else if(now&&(pending||saved?.read)){
  let loc=pending||saved.read
  expand(loc.opened)
  if(saved&&!pending)scrollTo(0,saved.y)
  else restore(loc)
 }
 else if(saved)scrollTo(0,saved.y)
 else if(kind==='toc'&&id&&$('group'+id))$('group'+id).scrollIntoView()
 else scrollTo(0,0)
 pending=null;ignore=false;update()
}
function update(){
 if(ignore)return
 let a=document.documentElement;$('progress').style.width=(now?100*scrollY/Math.max(1,a.scrollHeight-innerHeight):0)+'%'
 if(now){user.pos=pos();write()}
 remember()
}
let raf=0
window.onscroll=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(update)}
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a')
 if(anchor&&!e.metaKey&&!e.ctrlKey){remember();if(anchor.dataset.jump!==undefined)jump=Number(anchor.dataset.jump)}
 let b=e.target.closest('button');if(!b)return
 let act=b.dataset.op||b.id
 if(['plus','minus','tone'].includes(act)){
  let old=pos()
  if(act==='tone')user.dark=!user.dark
  else user.size=Math.max(16,Math.min(26,user.size+(act==='plus'?1:-1)))
  skin();write();if(old)restore(old)
 }else if(act==='mark'){let id=now.id;user.marks=user.marks.includes(id)?user.marks.filter(k=>k!==id):[id,...user.marks];b.textContent=mark();write()}
 else if(act==='resume'){pending=user.pos;route(href(R[pending.id],pending.m))}
 else if(act==='top')scrollTo(0,0)
 else if(act==='random'){let pool=X.random.filter(i=>i!==now?.id);route('#read/'+pool[Math.floor(Math.random()*pool.length)]+'/date')}
 else if(act.startsWith('switch:')){pending=pos();let to=href(R[now.id],act.split(':')[1]);history.replaceState(null,'',to);render()}
})
window.onhashchange=render
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.isConnected){remember();if(now){user.pos=pos();write()}}},true)
history.scrollRestoration='manual'
if(user.pos&&view()[0]==='read'&&view()[1]===user.pos.id&&view()[2]===user.pos.m&&!history.state)pending=user.pos
skin();render()
