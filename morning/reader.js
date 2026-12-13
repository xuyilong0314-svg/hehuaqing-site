import {base,today,hr,get,put,list,route,load,dateRx} from './state.js'
import {mountMine} from './mine.js'
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),paper=$('#paper')
const safe=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
const links=refs=>(refs||[]).filter(x=>/^https:\/\//.test(x[1])).map(x=>'<a href="'+safe(x[1])+'" rel="noreferrer noopener" target="_blank">'+safe(x[0])+' ↗</a>').join('')
const refs=arr=>arr?.length?'<div class="sources">'+links(arr)+'</div>':''
const item=x=>'<article><h3>'+safe(x.title)+'</h3><p>'+safe(x.text)+'</p>'+refs(x.refs)+'</article>'
const pad=n=>String(n).padStart(2,'0'),weekday=d=>'星期'+'日一二三四五六'[new Date(d+'T00:00Z').getUTCDay()]
let nav=[['front','头版'],['briefs','速读'],['read','深读'],['model','思维'],['question','判断'],['studio','手记'],['library','往期']]
const firstDate='2026-12-13'
const isDated=location.pathname.match(/^\/morning\/(\d{4}-\d\d-\d\d)(?:\/|$)/)?.[1]
const original=isDated===firstDate&&new URLSearchParams(location.search).get('edition')==='original'
let issue,archive,stale='',media=matchMedia('(prefers-color-scheme:dark)')
const themes=['跟随系统','日读','夜读']
function style(){
 let t=Number(get('theme',0))%3,n=Number(get('size',0))%3
 document.documentElement.dataset.night=String(t===2||t===0&&media.matches)
 document.documentElement.style.setProperty('--mobile-body',[17,19,21][n]+'px')
 document.documentElement.style.setProperty('--body',[18,20,22][n]+'px')
 if($('#theme')){$('#theme').textContent=themes[t];$('#size').textContent=['标准字','大字','特大字'][n]}
}
style();media.addEventListener?.('change',style)
function stamp(){
 let lines=''
 for(let i=0;i<13;i++){
 let y=35+i*1.67,x=3+i*.94
 lines+='<path d="M'+x+' '+y+' Q 25 '+(y-5)+' 42 '+(y+6)+' Q 60 '+(y-5)+' '+(84-x)+' '+y+'"/>'
 }
 return '<svg class="seal" aria-hidden="true" viewBox="0 0 84 65"><path fill="var(--rust)" d="M21 31a21 21 0 1 1 42 0Q52 31 42 37Q32 31 21 31Z"/><g fill="none" stroke="currentColor" stroke-width="1.05">'+lines+'</g></svg>'
}
function dial(n){
 let lines='',count=196
 for(let i=0;i<count;i++){
 let ang= -142+284*i/(count-1),col=i/count<n/100?'var(--green)':'var(--sand)'
 let long=i%7===0
 lines+='<path d="M0 -'+(long?96:93)+'V-67" stroke="'+col+'" stroke-width="1.55" transform="rotate('+ang.toFixed(3)+')"/>'
 }
 return '<svg viewBox="-100 -100 200 189" aria-hidden="true"><g>'+lines+'</g><circle r="61" stroke="var(--line)" stroke-width=".6" fill="none"/><text y="-8">新能源</text><text class="dial-num" y="27">'+n.toFixed(1)+'<tspan font-size="17">%</tspan></text><circle r="3.3" cy="77" fill="var(--rust)"/></svg>'
}
function graph(j){
 const factbox='<ul class="factual">'+j.facts.map(x=>'<li>'+safe(x)+'</li>').join('')+'</ul>'
 if(j.date==='2026-12-13')return '<div class="chart"><div class="chartkey"><span>11 月乘用车零售</span><div><button id="ratios" aria-pressed="true">看份额</button><button id="totals" aria-pressed="false">看销量</button></div></div><div id="graph" aria-live="polite"></div><p class="fine">上年数据为同比倒推的近似值。<a href="#model">读计算过程 ↓</a></p></div>'
 if(!j.chart)return '<div class="datalead"><strong>读前，记住三件事</strong>'+factbox+'</div>'
 const c=j.chart
 return '<div class="chart"><div class="chartkey">'+safe(c.title)+'　'+safe(c.unit)+'</div>'+c.values.map((v,i)=>'<div class="rowbar"><span>'+safe(c.labels[i])+'</span><div><i style="width:'+Math.max(.2,v/Math.max(...c.values,1e-7)*100)+'%"></i></div><b>'+safe(v)+'</b></div>').join('')+refs(c.refs)+'</div>'
}
function graphSetup(){
 if(!$('#graph'))return
 let data=[[2025,59.4,132.3,222.7],[2026,72.6,124.6,171.7]]
 function draw(amount){
  $('#ratios').setAttribute('aria-pressed',String(!amount));$('#totals').setAttribute('aria-pressed',String(amount))
  $('#graph').innerHTML=amount?'<div class="amount">'+data.map(([year,p,n,total])=>'<div><div class="barcap">'+year+' 年 11 月<span>总计 '+total+' 万辆</span></div><div class="bar"><i style="width:'+n/222.7*100+'%">新能源 '+n+'</i><em style="width:'+((total-n)/222.7)*100+'%">'+(total-n).toFixed(1)+'</em></div></div>').join('')+'<small>深色为新能源，浅色为其他乘用车，单位为万辆。</small></div>':'<div class="gauges">'+data.map(([year,p,n,total])=>'<div role="img" aria-label="'+year+' 年 11 月新能源占比 '+p+'%，'+n+' 万辆，共 '+total+' 万辆">'+dial(p)+'<b>'+year+' 年</b><small>'+n+' / '+total+' 万辆</small></div>').join('')+'</div>'
 }
 $('#ratios').onclick=()=>draw(false);$('#totals').onclick=()=>draw(true);draw(false)
}
function experiment(){
 return '<details class="lab" open><summary>动手算一算　·　如果你是店长</summary><p>把新能源销量固定在 124.6 万辆。单独调节总量，看看市场份额怎么走。</p><label for="den">乘用车总量 <output id="denOut">171.7 万辆</output></label><input type="range" min="124.6" max="300" step="0.1" value="171.7" id="den"><div class="lab-result"><span>新能源份额</span><strong id="ratio">72.6%</strong><button id="reset">恢复原值</button></div></details>'
}
function section(id,a,title,body,wide=false){return '<section class="chapter '+(wide?'wide':'narrow')+'" id="'+id+'"><div class="chapter-cap">'+safe(a)+'</div><h2>'+safe(title)+'</h2>'+body+'</section>'}
function one(x){return '<p>'+safe(x.text)+'</p>'+refs(x.refs)}
function digest(j){
 const row=(x,i)=>{
  const tag='<div class="tagline"><i>'+pad(i+1)+'</i>'+safe(x.tag)+'</div>'
  if(!i)return '<article class="leaditem">'+tag+'<h1>'+safe(j.title).replace(/(\d+) 日/g,'$1&nbsp;日')+'</h1>'+one(x)+'</article>'
  const id='story-'+i
  return '<article>'+tag+'<h3><button type="button" aria-expanded="false" aria-controls="'+id+'">'+safe(x.title)+'</button></h3><div class="detail" id="'+id+'">'+one(x)+'</div></article>'
 }
 return '<section id="briefs" class="digest"><div class="introline"><span>今日五件事　·　一分钟速读</span><button id="allNews" type="button" aria-expanded="false">展开全部 ＋</button></div><div class="newsgrid">'+j.briefs.map(row).join('')+'</div></section>'
}
function digestSetup(){
 const rows=$$('.digest h3 button'),all=$('#allNews')
 function sync(){
  const full=rows.every(b=>b.getAttribute('aria-expanded')==='true')
  all.textContent=full?'收起详情 −':'展开全部 ＋'
  all.setAttribute('aria-expanded',String(full))
 }
 function flip(b,state){
  b.setAttribute('aria-expanded',String(state));b.closest('article').classList.toggle('show',state)
 }
 rows.forEach(b=>b.onclick=()=>{flip(b,b.getAttribute('aria-expanded')!=='true');sync()})
 all.onclick=()=>{const on=all.getAttribute('aria-expanded')!=='true';rows.forEach(b=>flip(b,on));sync()}
}
function render(){
 const j=issue,d=j.date,B=j.briefs,perma=route(d)+(original?'?edition=original':''),digestMode=j.layout==='digest-v2',short=j.edition==='数据简版',date=d.replace('-',' 年 ').replace('-',' 月 ')+' 日'
 if(digestMode)nav=[['front','头版'],['read','深读'],['model','思维'],['watch','追踪'],['question','判断'],['studio','手记'],['library','往期']]
 paper.classList.toggle('daily',digestMode)
 document.title=j.title+' · 何华清的世界晨报 · '+d
 const facts=!digestMode&&(j.chart||d===firstDate)?'<ul class="facts">'+j.facts.map(s=>'<li>'+safe(s)+'</li>').join('')+'</ul>':''
 let first=d===firstDate
 let intro=first&&j.title==='份额涨了，车怎么卖少了？'?'<span>份额涨了，</span><span>车怎么卖少了？</span>':safe(j.title)
 const notices=(stale||d!==today()&&!isDated)?'<p class="pending">'+(stale|| (hr()<7?'今日版将在早上 7 点后更新。':'今日版更新中，正在读最近一期。'))+'</p>':''
 const oldIndex=archive.findIndex(x=>x.date===d)
 let prev=archive[oldIndex+1],next=archive[oldIndex-1]
 paper.innerHTML='<div id="front"></div><div class="top"><a href="/#home">‹　何华清书房</a><div><button id="size" title="切换字号">标准字</button><button id="theme" title="切换明暗">跟随系统</button><button id="share">分享本期</button></div></div>'+
 '<header><div class="flag"><div class="label"><b>'+date+'</b><span>'+weekday(d)+'　·　北京时间 '+safe(j.time)+' 截稿</span></div><a class="word" href="/morning/" aria-label="何华清的世界晨报">'+stamp()+'<div><small>何 华 清 的</small>世界晨报</div></a><div class="label"><b>一日，一世界。</b><span>第 '+String(j.no).padStart(3,'0')+' 期　·　'+(first?(original?'创刊初版':'创刊号'):safe(j.edition||'每日版'))+'</span></div></div></header>'+
 '<div class="editions" role="navigation" aria-label="晨报版本"><a aria-current="page" href="/morning/?edition=public">公开晨报</a><a href="/morning/mine/"><svg width="15" height="17" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M4 8V5a4 4 0 0 1 8 0v3M8 11v3"/></svg>我的晨报</a></div>'+
 '<nav aria-label="晨报目录">'+nav.map(([k,v])=>'<a href="#'+k+'">'+v+'</a>').join('')+'<i></i></nav>'+
 '<div class="pending" role="status" id="notice" hidden></div>'+notices+
 '<main>'+(digestMode?digest(j):'<div class="hero"><div class="lead"><div class="over">'+(first?'创刊特写':safe(j.model.name))+'　/　'+(short?'观测数据简版':'AI 辅助采编')+'　·　约 '+Math.max(3,Math.round(JSON.stringify(j).replace(/[^一-龥]/g,'').length/185))+' 分钟</div><h1>'+intro+'</h1><p>'+safe(j.lead)+'</p>'+facts+'</div>'+graph(j)+'</div>')+
 '<div class="by"><span>本期文字由 AI '+(short?'辅助制作，程序按实测数据编排。':'辅助生成。')+'资料见文中链接。</span><div><button id="resume" hidden>接着读</button><button id="listen">听晨报</button><button id="stop" hidden>停止</button><button id="prefs" aria-expanded="false" aria-controls="preferences">晨读设置</button></div></div>'+
 '<div id="preferences" hidden><a class="choose" href="/morning/mine/">我的晨报 · 选择默认版本 →</a><label><input id="early" type="checkbox"> 早上打开本站时，直接读今天的晨报</label><p class="fine">北京时间 7 点至 12 点，当天晨报上线后第一次从网站根地址进入时生效。只在本浏览器保存，可随时取消。</p><div id="earlyMsg" role="status"></div></div>'+
 '<article id="copy">'+(digestMode?'':section('briefs','一 分 钟 速 读','世界短札','<div class="shorts">'+B.map((x,i)=>'<article><div class="no">'+pad(i+1)+'　'+safe(x.tag)+'</div><h3>'+safe(x.title)+'</h3>'+one(x)+'</article>').join('')+'</div>',true))+
 section('read','今日深读',j.feature.title,j.feature.sections.map(item).join(''))+
 section('model','每日思维　/　'+j.model.name,j.model.title,one(j.model)+(first&&!digestMode?experiment():''))+
 section('watch','换一个角度','接下来，看什么？',j.signals.map(item).join(''))+
 (j.week?.length?section('weekly','星期日复盘','这一周，判断有何变化？',j.week.map(item).join('')):'')+
 (j.month.length?section('month','月末回望','这个月，什么变了？',j.month.map(item).join('')):'')+
 (j.fixes?.length?section('fixes','更新记录','本期更正',j.fixes.map(item).join('')):'')+'</article>'+
 '<section id="question" class="chapter narrow"></section>'+
 (j.reviews.length?section('week','证据与判断','回看过去的判断',j.reviews.map(x=>'<article><a href="'+route(x.date)+'#question">'+x.date+'　当初怎么想 ↗</a>'+one(x)+'</article>').join('')):'')+
 '<section class="chapter narrow closing"><div class="chapter-cap">留给今天的一问</div><blockquote>'+safe(j.closing)+'</blockquote></section>'+
 '<section class="chapter narrow" id="studio"></section>'+
 '<section class="chapter narrow" id="library"><div class="chapter-cap">日期 · 主题 · 思维模型</div><h2>翻阅晨报</h2><p class="founding">'+(original?'<a href="'+route(firstDate)+'">读创刊号新版　·　今日五件事 →</a>':'<a href="'+route(firstDate)+'?edition=original">创刊初版　·　份额涨了，车怎么卖少了？ →</a>')+'</p><div class="search"><input id="query" type="search" aria-label="检索晨报" placeholder="搜索标题、主题或日期"><input aria-label="按日查找" type="date" id="day" min="2026-12-13" max="'+today()+'"></div><div class="filters"><button id="all">全部</button>'+j.topics.map(t=>'<button>'+safe(t)+'</button>').join('')+'</div><div id="hits"></div></section>'+
 '<footer><div>'+(prev?'<a href="'+route(prev.date)+'">← 上一期</a>':'')+'<a href="/morning/">回到今天</a>'+(next?'<a href="'+route(next.date)+'">下一期 →</a>':'')+'</div><a href="/#home">何华清书房</a><a href="#front">回到页首 ↑</a></footer></main>'+
 '<button id="catch" hidden>摘到手记</button><div id="toast" role="status" hidden></div>'
 style();if(digestMode)digestSetup();else graphSetup();mountMine({box:$('#question'),space:$('#studio'),issue:j,archive});wire(d,perma)
}
let hide
function tell(s){let ref=$('#toast');ref.hidden=false;ref.textContent=s;clearTimeout(hide);hide=setTimeout(()=>ref.hidden=true,3600)}
function wire(d,link){
 for(let id of ['theme','size'])$('#'+id).onclick=()=>{if(!put(id,(Number(get(id,0))+1)%3))tell('当前浏览器无法保存显示偏好');style()}
 $('#prefs').onclick=()=>{$('#preferences').hidden=!$('#preferences').hidden;$('#prefs').setAttribute('aria-expanded',String(!$('#preferences').hidden))}
 $('#early').checked=get('early')==='1';$('#early').onchange=e=>{let on=e.target.checked;if(!put('early',on?1:0)){e.target.checked=!on;tell('未能保存设置');return}$('#earlyMsg').textContent=on?'已开启早晨直达。':'已关闭，恢复原入口。'}
 $('#share').onclick=async()=>{let url=location.origin+link
 try{if(navigator.share)await navigator.share({title:document.title,url});else{await navigator.clipboard.writeText(url);tell('已复制本期链接。')}}catch(e){if(e.name!=='AbortError')prompt('本期网址',url)}}
 let note='',x=$('#catch')
 document.addEventListener('selectionchange',()=>{let s=getSelection();let ok=s?.rangeCount&&!s.isCollapsed&&['#copy','#briefs'].some(k=>$(k)?.contains(s.anchorNode)&&$(k)?.contains(s.focusNode));x.hidden=!ok;if(ok)note=s.toString().slice(0,1500)})
 x.onpointerdown=e=>e.preventDefault();x.onclick=()=>{if(note){getSelection().removeAllRanges();location.hash='studio';dispatchEvent(new CustomEvent('morning:quote',{detail:note}));x.hidden=true}}
 if($('#den')){let r=$('#den');r.oninput=()=>{$('#denOut').textContent=Number(r.value).toFixed(1)+' 万辆';$('#ratio').textContent=(124.6/Number(r.value)*100).toFixed(1)+'%'};$('#reset').onclick=()=>{r.value='171.7';r.oninput()}}
 let listening=false,token=0
 function stop(){if(listening){token++;speechSynthesis.cancel();listening=false}$('#listen').textContent='听晨报';$('#stop').hidden=true}
 $('#listen').onclick=()=>{
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return tell('当前浏览器没有可用的朗读功能。')
  if(listening){if(speechSynthesis.paused){speechSynthesis.resume();$('#listen').textContent='暂停'}else{speechSynthesis.pause();$('#listen').textContent='继续听'}return}
  listening=true;let id=++token
  const blocks=[...(issue.layout==='digest-v2'?issue.briefs.flatMap(x=>[x.title,x.text]):[issue.title,issue.lead]),...$$('#copy h2,#copy h3,#copy p').map(x=>x.innerText),issue.quiz.question,issue.closing]
  function next(){if(id!==token)return;if(!blocks.length)return stop();const u=new SpeechSynthesisUtterance(blocks.shift());u.lang='zh-CN';u.onend=next;u.onerror=()=>{if(id===token){stop();tell('设备朗读暂不可用。')}};speechSynthesis.speak(u)}
  $('#stop').hidden=false;$('#listen').textContent='暂停';next()}
 $('#stop').onclick=stop;addEventListener('pagehide',stop)
 const q=$('#query'),day=$('#day')
 function search(){const term=q.value.trim().toLowerCase(),rows=archive.filter(e=>(!day.value||day.value===e.date)&&[e.title,e.question,e.model,e.date,...e.topics].join(' ').toLowerCase().includes(term))
 $('#hits').innerHTML=rows.map(e=>'<a class="hit" href="'+route(e.date)+'"><time>'+e.date+'</time><span>'+safe(e.title)+'</span><small>'+safe(e.model)+' ↗</small></a>').join('')||'<p>这一天或这个主题还没有收录。可清空筛选查看全部。</p>'}
 q.oninput=day.onchange=search;$$('.filters button').forEach(b=>b.onclick=()=>{day.value='';q.value=b.id?'':b.textContent;search()});search()
 const key=(original?'initialProgress.':'progress.')+d,paused=()=>get('private.v1.paused')==='1'
 let prior=Number(get(key,0)),erased=false,to
 const rb=$('#resume')
 if(prior>.035&&!paused()&&!location.hash){rb.hidden=false;rb.textContent='接着读 '+Math.round(prior*100)+'%';rb.onclick=()=>{scrollTo(0,prior*(document.documentElement.scrollHeight-innerHeight));rb.hidden=true}}
 let anchors=nav.map(([id])=>$('#'+id))
 function watch(save){let progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)
 $('nav i').style.width=(progress*100)+'%';let index=0
 for(let [i,y] of anchors.entries())if(y?.getBoundingClientRect().top<Math.min(150,innerHeight*.32))index=i
 if(progress>=.999)index=location.hash==='#studio'&&$('#studio').getBoundingClientRect().top>=0?anchors.length-2:anchors.length-1
 $$('nav a').forEach((el,i)=>el.classList.toggle('on',i===index))
 if(save&&!erased&&progress>.035&&!paused()){clearTimeout(to);to=setTimeout(()=>{if(!erased&&!paused())put(key,progress)},220)}}
 addEventListener('morning:delete',e=>{let target=e.detail.date;for(let a of archive)if([a.date,'all'].includes(target))put('progress.'+a.date,null)
 if([firstDate,'all'].includes(target))put('initialProgress.'+firstDate,null)
 if([d,'all'].includes(target)){erased=true;rb.hidden=true}})
 addEventListener('morning:privacy',e=>{if(e.detail.paused)rb.hidden=true})
 addEventListener('scroll',()=>watch(true),{passive:true});addEventListener('hashchange',()=>watch(false));watch(false)
 if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())
 async function check(){if(document.hidden)return;try{let latest=(await list())[0];if(latest&&(latest.date>d||latest.date===d&&latest.rev!==archive.find(x=>x.date===d)?.rev)){await load(latest);let a=$('#notice');a.hidden=false;a.innerHTML='<a href="'+route(latest.date)+'">'+(latest.date>d?'已有更新一期':'本期有更新')+'　'+safe(latest.title)+' →</a>'}}catch{}}
 addEventListener('online',check);addEventListener('visibilitychange',check);setInterval(check,90000)
}
async function start(){
 try{archive=await list()
 if(!archive.length)throw Error('not yet')
 let e=isDated?archive.find(x=>x.date===isDated):archive[0]
 if(!e)throw Error('not yet')
 try{issue=await load(e)}catch(err){if(isDated||!archive[1])throw err;issue=await load(archive[1]);stale='新一期暂时无法完整加载，当前为上一期。'}
 if(original){
  const r=await fetch(base+firstDate+'/original.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
  if(!r.ok)throw Error('archive')
  const initial=await r.json()
  if(initial.date!==firstDate||initial.quiz?.question!==issue.quiz?.question)throw Error('archive')
  issue=initial
 }
 render()
 }catch(e){paper.innerHTML='<main class="waiting"><a href="/#home">‹ 返回书房</a><h1>世界晨报</h1><p>'+(e.message==='not yet'?'这期尚未上线或已撤回。':'这次没能读到完整晨报。请检查网络，稍后再试。')+'</p><button onclick="location.reload()">重新读取</button>　<a href="/morning/">查看最近一期</a>　<a href="/morning/mine/">我的晨报</a></main>';console.warn('Morning:',e.message)}
}
// Direct links and shared public issues always open as sent.
function defaultRoute(){
 if(isDated||location.hash||location.search||get('edition')==='public')return start()
 // Presence is only a hint to check sign-in. It never authorizes any content.
 let possible=false
 try{possible='sb-mdwbtgjyrdqfwupvadir-auth-token' in localStorage}catch{}
 if(!possible)return start()
 location.replace(base+'mine/?auto=1')
}
defaultRoute()
