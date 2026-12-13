(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], by=id=>document.getElementById(id);
const html=document.documentElement, ns='hhq.founders.', chapter=["story","parcel","study","life","firm","years","account","talk","ask1","ask2","ask3","ask4","senra","listen1","listen2","listen3","listen4","ideas","field","note","sources"], choiceButtons=$$('#choices button'), views=['today','archive','mine','share'];
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function get(key){try{return localStorage.getItem(ns+key)}catch{return null}}
function put(k,v){try{if(v==null)localStorage.removeItem(ns+k);else localStorage.setItem(ns+k,v);return true}catch{return false}}
let tid;
function say(msg){let e=by('status');clearTimeout(tid);e.textContent=msg;e.hidden=false;tid=setTimeout(()=>e.hidden=true,3100)}
function openDlg(id){if(id==='contents')prepareIndex();let box=by(id);if(box.open)return; box.showModal()}
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close()}));
$('#prefs').onclick=()=>openDlg('settings');
$('#more').onclick=()=>openDlg('menu');
$('#zoom').onclick=()=>openDlg('artbox');
$$('.toc').forEach(b=>b.onclick=()=>openDlg('contents'));
function displaySettings(){
 $$('.opts').forEach(o=>{const k=o.dataset.bind; const val=html.dataset[k]||'auto';
 o.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.value===val));b.onclick=()=>{let v=b.dataset.value;html.dataset[k]=v;if(!put(k,v))say('设置只在本页有效');displaySettings();progress()}})});
}
displaySettings();
const paths=new Set([...views,...chapter,'decision','feedback','index']);
if('scrollRestoration' in history)history.scrollRestoration='manual';
const tag=by('today').dataset.slug;
let current='today', activeFragment='', handle, lastSection=get('last.'+tag), mark=get('bookmark.'+tag)==='yes', lastObserved='';
function drawMark(){
 $$('.mark').forEach(b=>{const text=mark?'取消收藏':'收藏本期';
 b.setAttribute('aria-pressed',String(mark)); b.title=text;b.setAttribute('aria-label',text);
 const s=b.querySelector('span');if(s)s.textContent=mark?'已收藏':(b.closest('#readingDock')?'收藏':text);
 });
 $('#booked').hidden=!mark;$('#unmarked').hidden=mark;
}
$$('.mark').forEach(b=>b.onclick=()=>{mark=!mark;let ok=put('bookmark.'+tag,mark?'yes':null);drawMark();if(current==='mine')library();if(b.closest('dialog'))b.closest('dialog').close();say(mark?(ok?'已加入我的手记':'仅在本页收藏，浏览器不支持保存'):(ok?'已取消收藏':'当前页已取消，浏览器未能更新'))});
drawMark();
function showResume(){
 $$('.resume').forEach(b=>{b.hidden=!lastSection||!chapter.includes(lastSection);b.onclick=()=>continueReading()});
}
showResume();
function progress(){
 const on=current==='today', story=by('story'), t=story.getBoundingClientRect().top;
 let frac=on?Math.max(0,Math.min(1,(120-t)/Math.max(1,story.offsetHeight-innerHeight+120))):0;
 $('#line').style.width=(frac*100)+'%';
 $('#readingDock').hidden=!on||t>40||$('#sources').getBoundingClientRect().bottom<innerHeight-70;
 if(on&&t<150){
  const cursor=chapter.filter(id=>by(id).getBoundingClientRect().top<innerHeight*.4).pop()||'story';
  if(cursor!==lastObserved){lastObserved=cursor;lastSection=cursor;put('last.'+tag,cursor);showResume()}
 }
}
addEventListener('scroll',()=>{if(!handle)handle=requestAnimationFrame(()=>{handle=0;progress()})},{passive:true});
addEventListener('resize',progress);
function jump(dest,easy){
 const p=by(dest);
 if(views.includes(dest))scrollTo({top:0,behavior:'instant'});
 else if(p)p.scrollIntoView({block:'start',behavior:easy&&!reduce()?'smooth':'instant'});
 if(p){p.tabIndex=-1;p.focus({preventScroll:true})}
}
function render(fragment,soft=false,stored=null){
 if(!paths.has(fragment))fragment=html.dataset.page||'today';
 if(fragment==='feedback'&&by('feedback').hidden)fragment='decision';
 if(fragment==='index'){openDlg('contents');return}
 const v=views.includes(fragment)?fragment:'today';
 const changed=current!==v;
 $$('.view').forEach(s=>s.classList.toggle('current',s.id===v));
 $$('.pages a').forEach(a=>{const on=a.dataset.nav===v;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(v==='mine'){showNotes();library()}
 current=v;activeFragment=fragment;navActive(fragment);
 document.title=({today:'差一美元，还要凑单吗？',archive:'往期索引',mine:'我的手记',share:'分享本期'})[v]+'｜何华清的创始人晨读';
 if(typeof stored==='number'){scrollTo(0,stored)}
 else jump(fragment,soft&&!changed);
 progress()
}
function route(f,soft=true){
 if(!paths.has(f))return;
 const opened=$('dialog[open]'); if(opened)opened.close();
 if(f==='index'){openDlg('contents');return}
 try{
 history.replaceState({tag:activeFragment,y:scrollY},'',location.href);
 if(location.hash!=='#'+f)history.pushState({tag:f},'','#'+f)
 }catch{location.hash=f}
 render(f,soft)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const id=a.getAttribute('href').slice(1);
 if(!paths.has(id))return;
 e.preventDefault();route(id)
});
window.addEventListener('popstate',e=>{
 const dlg=$('dialog[open]'); if(dlg)dlg.close();
 render(e.state?.tag||location.hash.slice(1)||html.dataset.page,false,e.state?.y)
});
addEventListener('hashchange',()=>{if(location.hash.slice(1)!==activeFragment)render(location.hash.slice(1))});
const feedback=[["你守住了合箱的机会。","真有第二件要买的东西，提醒很有用。也有人关掉网页，等到想起另一件东西，已经忘了这本书。你能看见哪一种人？"],["你把许多次结账，改成一次决定。","收了年费，顾客随时可以买一本。可他等书的日子没有缩短。若下星期就要用这本书，他还得另外找一家店。"],["你接过了顾客手里的钟。","从此少买也能快寄。最先办会员的，很可能正是以前最舍得多付运费的人。明早去仓库，先看哪一趟车曾经没赶上？"]];
choiceButtons.forEach((btn,i)=>btn.addEventListener('click',()=>{
 choiceButtons.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
 const f=by('feedback');f.hidden=false;
 const [title,p]=feedback[i],h=document.createElement('h2'),para=document.createElement('p');
 h.textContent=title;para.textContent=p;by('judgment').replaceChildren(h,para);
 const coin=$('.coin');coin.classList.remove('play');
 route('feedback');
 if(!reduce()){requestAnimationFrame(()=>{coin.getBoundingClientRect();coin.classList.add('play')})}
}));
const original=by('entries').firstElementChild;
function library(){
  const records=$$('#entries .record');
  const kept=[],notes=[];
  for(const record of records){
   const id=record.dataset.slug||tag, saved=id===tag?mark:get('bookmark.'+id)==='yes';
   if(saved){const row=record.cloneNode(true);row.hidden=false;kept.push(row)}
   if(id!==tag&&get('note.'+id)){
    const a=document.createElement('a');a.className='record';a.href=id+'.html#note';a.textContent=record.querySelector('h2').textContent;notes.push(a)
   }
  }
  by('booked').replaceChildren(...kept); by('booked').hidden=!kept.length;by('unmarked').hidden=!!kept.length;
  let shelf=by('otherNotes');
  if(!shelf){shelf=document.createElement('div');shelf.id='otherNotes';by('writenote').after(shelf)}
  const h=document.createElement('h3');h.textContent='往期手记';shelf.replaceChildren(h,...notes);shelf.hidden=!notes.length;
}

const searchRecord="亚马逊 Amazon Prime 森拉 Founders 贝索斯 Bezos 股东信 访谈 定价与承诺 运费 凑单 年费 会员制 002 第二期 2026-12-14 2026.12.14 2026年12月14日 差一美元，还要凑单吗？ 杰夫·贝索斯";
const norm=s=>s.toLowerCase().replace(/[\s.·。！？，、？,?\-/]/gu,'');
const here=by('today').dataset.slug;
original.dataset.terms=searchRecord;
function filter(){
 const q=$('#term').value.trim().toLowerCase().split(/\s+/);
 let count=0;
 for(const record of $$('#entries .record')){
 const s=record.dataset.terms;
 const found=q.every(w=>norm(s).includes(norm(w)))&&['person','topic','month'].every(k=>!by(k).value||(record.dataset[k]?record.dataset[k]===by(k).value:norm(s).includes(norm(by(k).value))));
 record.hidden=!found;if(found)count++;
 }
 $('#notfound').hidden=!!count;$('.counter').textContent=count?'收录 '+count+' 期':'没有匹配的期刊';
}
function setCatalog(rows){
 if(!Array.isArray(rows)||!rows.length)return;
 const items=rows.filter(x=>x.public===true&&/^\d{3,}-[a-z0-9-]+$/.test(x.slug)&&/^assets\/[a-zA-Z0-9_\-/]+\.(jpg|jpeg|webp|png|avif)$/.test(x.image)&&/^\d{4}-\d{2}-\d{2}$/.test(x.date));
 const idx=items.findIndex(r=>r.slug===here);
 if(idx<0||items.length<=1)return;
 if(idx>0){
  const a=document.createElement('a');a.href='./';a.textContent='最新一期';by('neighbors').before(a);
 }
 const container=document.createDocumentFragment();
 for(const item of items){
 const row=original.cloneNode(true), fields={person:item.person,topic:item.topic,month:item.date.slice(0,7)};
 for(const [k,v] of Object.entries(fields)){
 row.dataset[k]=v;
 if(!Array.from(by(k).options).some(o=>o.value===v))by(k).add(new Option(v,v));
 }
 const n=String(item.number).padStart(3,'0');
 row.dataset.slug=item.slug;row.querySelector('img').loading='lazy';row.querySelector('img').src=item.image;row.querySelector('img').alt=item.title;
 row.querySelector('h2').textContent=item.title;
 row.querySelector('p').textContent=item.person;
 row.querySelector('small').textContent=n+'　/　'+item.date.split('-').join('.')+'　·　'+item.topic;
 row.querySelector('.q').textContent=item.question;
 row.dataset.terms=[n,item.date,item.topic,item.person,item.title,item.question,item.description,item.slug,item.slug===here?searchRecord:''].join(' ');
 row.href=item.slug===here?'#today':item.slug+'.html';container.append(row);
 }
 by('entries').replaceChildren(container);filter();if(current==='mine')library();
 for(const [i,key] of [[idx+1,'上一期'],[idx-1,'下一期']]){
 if(!items[i])continue;
 const a=document.createElement('a'),label=document.createElement('small');label.textContent=key;
 a.href=items[i].slug+'.html';a.append(label,items[i].title);
 by('neighbors').append(a);by('neighbors').hidden=false
 }
}
if(/^https?:$/.test(location.protocol)){
 fetch('./catalog.json',{credentials:'omit',cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(setCatalog).catch(()=>{});
}
by('find').oninput=filter;by('find').onchange=filter;by('find').onsubmit=e=>{e.preventDefault();filter()};by('find').onreset=()=>requestAnimationFrame(filter);
const ids=['reply','signal','ask','plan'];
function readNote(){
 try{let row=JSON.parse(get('note.'+tag));if(Array.isArray(row)&&row.length===4&&row.every(t=>typeof t==='string'))return row}catch{}return null
}
const inputs=()=>ids.map(k=>by(k).value.trim());
function noteText(a){
 const t=['练习回答','下次看见','我会先问','再决定'];
 return ['何华清的创始人晨读 · 002','差一美元，还要凑单吗？',...a.map((s,i)=>s?t[i]+'　'+s:'').filter(Boolean)].join('\n');
}
let localNote=readNote(),dirty=false;
function showNotes(){
 const n=dirty?inputs():localNote;
 $('#mycopy').textContent=n&&n.some(Boolean)?(dirty?'尚未保存，关闭页面将丢失。\n':'')+noteText(n):'读到文末，把今天的发现写成下次要问的一句话。';
 $('#writenote').textContent=n&&n.some(Boolean)?'继续编辑':'写下手记';
}
ids.forEach((k,i)=>{by(k).value=localNote?.[i]||'';by(k).oninput=()=>{dirty=true;$('#saveStatus').textContent='尚未保存，仅留在当前页。'}});
by('save').onclick=()=>{
 const n=inputs();if(!n.some(Boolean)){say('请先写下一句话');return}
 if(put('note.'+tag,JSON.stringify(n))){localNote=n;dirty=false;by('saveStatus').textContent='已存到本机。可以在“我的手记”中查看。';showNotes()}else by('saveStatus').textContent='浏览器未能保存。请点导出，留下本地文本。';
};
by('remove').onclick=()=>openDlg('erase');by('eraseNo').onclick=()=>by('erase').close();
by('eraseYes').onclick=()=>{
 const ok=put('note.'+tag,null);if(!ok&&localNote){by('erase').close();say('本机记录未能删除，请检查浏览器设置');return}
 ids.forEach(i=>by(i).value='');localNote=null;dirty=false;by('saveStatus').textContent='本期手记已清除。';by('erase').close();showNotes()
};
async function copy(text){
 try{await navigator.clipboard.writeText(text);say('已复制')}catch{
  let ta=$('#manual textarea');ta.value=text;openDlg('manual');ta.focus();ta.select()
 }
}
by('copyNote').onclick=()=>inputs().some(Boolean)?copy(noteText(inputs())):say('还没有填写手记');
by('copyLink').onclick=()=>copy(by('permalink').value);
by('downloadNote').onclick=()=>{
 if(!inputs().some(Boolean)){say('请先写下一句话');return}
 const u=URL.createObjectURL(new Blob(['\ufeff'+noteText(inputs())],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=u;a.download='晨读手记_002.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)
};
let speech=window.speechSynthesis, token=0,paused=false,chunk=0,segments=[],currentUtterance=null,watch=0;
function stopRead(){
 ++token;clearTimeout(watch);speech?.cancel();paused=false;$('#pause').textContent='暂停';$('.playbar').hidden=true;$('#voice').setAttribute('aria-label','听本期');$('#voice span').textContent='听本期';
}
function speak(){
 if(chunk>=segments.length){stopRead();return}
 const t=token;
 const u=new SpeechSynthesisUtterance(segments[chunk]);u.lang='zh-CN';u.rate=.93;
 currentUtterance=u;
 u.onstart=()=>{if(t===token){clearTimeout(watch);$('#playing').textContent='朗读本期　'+(chunk+1)+' / '+segments.length}};
 u.onend=()=>{if(t!==token)return;chunk++;speak()};
 u.onerror=()=>{if(t===token){stopRead();say('当前设备未能朗读，请检查中文语音设置。')}};
 clearTimeout(watch);watch=setTimeout(()=>{if(t===token&&!paused){stopRead();say('此设备暂时没有可用的朗读语音。')}},5000);
 speech.speak(u)
}
$('#voice').onclick=()=>{
 if(!speech||!window.SpeechSynthesisUtterance){say('当前设备不支持朗读，仍可阅读全文。');return}
 if(!$('.playbar').hidden){stopRead();return}
 segments=['何华清的创始人晨读，第二期。杰夫·贝索斯。差一美元，还要凑单吗？',...$$('#story .prose>p:not(.quiet),#story .events section:not([hidden]) p,#story .prose h3,#story .prose>h4,#story .cue h4,#story .chapter h2,#story .studyhero h2,#story .studyhero p,#story blockquote, #story .pencil, #story .number').map(e=>{const copy=e.cloneNode(true);copy.querySelectorAll('a.ref,a[data-cite]').forEach(n=>n.remove());return copy.textContent.trim()})];
 $('#playing').textContent='准备朗读…';$('#voice span').textContent='停止';$('#voice').setAttribute('aria-label','停止朗读');$('.playbar').hidden=false;chunk=0;token++;speak()
};
by('pause').onclick=()=>{if(paused)speech.resume();else speech.pause();paused=!paused;by('pause').textContent=paused?'继续':'暂停'};
by('end').onclick=stopRead;
window.addEventListener('pagehide',()=>{if(!$('.playbar').hidden)stopRead()});
const navActive=(cursor)=>{
 const view=current==='today'?(chapter.indexOf(cursor)>=chapter.indexOf('field')?'field':chapter.indexOf(cursor)>=chapter.indexOf('study')?'study':'today'):current;
 for(const a of $$('[data-nav]')){
  let on=a.dataset.nav===view;
  a.classList.toggle('active',on);
  if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
}
function keepPlace(){
 if(current!=='today')return;
 let sec=chapter.filter(k=>by(k).getBoundingClientRect().top<innerHeight*.4).pop();
 navActive(sec||'today');
 if(!sec||by('story').getBoundingClientRect().top>145)return;
 const item=by(sec),range=Math.max(1,(by(chapter[chapter.indexOf(sec)+1])||by('sources')).offsetTop-item.offsetTop)
 const anchor=[...item.querySelectorAll('h4,p,summary')].filter(x=>x.offsetHeight&&x.getBoundingClientRect().top<innerHeight*.32).pop();
 const sub=anchor?[...item.querySelectorAll('h4,p,summary')].indexOf(anchor):-1;
 const saved={sec,sub,depth:Math.min(1,Math.max(0,(135-item.getBoundingClientRect().top)/range))};
 put('place.'+tag,JSON.stringify(saved))
}
function continueReading(){
 let b;try{b=JSON.parse(get('place.'+tag))}catch{}
 if(!b||!chapter.includes(b.sec))return route(lastSection,false)
 route(b.sec,false);
 const item=by(b.sec);const child=item.querySelectorAll('h4,p,summary')[b.sub];
 if(child&&child.offsetHeight)child.scrollIntoView({block:'start',behavior:'instant'})
}
let scrollTimer;
addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(keepPlace,150)},{passive:true});
addEventListener('pagehide',keepPlace);
const indexNodes=$$('#dirList a');
by('dirQ').oninput=()=>{
 const term=by('dirQ').value.toLowerCase().trim();
 for(const a of indexNodes)a.hidden=!a.textContent.toLowerCase().includes(term);
 for(const g of $$('#dirList section'))g.hidden=![...g.querySelectorAll('a')].some(x=>!x.hidden);
 by('contentEmpty').hidden=indexNodes.some(a=>!a.hidden);
}
function prepareIndex(){
 by('dirQ').value='';by('dirQ').oninput();
 for(const a of indexNodes){if(a.hash==='#'+(current==='today'&&by('story').getBoundingClientRect().top<150?lastSection:'decision'))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
 by('contents').scrollTop=0
}

const timeline=$$('button[data-year]'),allYears=by('showYears');
function yearView(y){
 for(const b of timeline)b.setAttribute('aria-pressed',String(b.dataset.year===y));
 for(const row of $$('[data-event]'))row.hidden=!!y&&row.dataset.event!==y;
 allYears.textContent=y?'展开所有年份':'只看 1995 年';
 allYears.setAttribute('aria-pressed',String(!y))
}
for(const b of timeline)b.onclick=()=>yearView(b.dataset.year);
allYears.onclick=()=>yearView(allYears.getAttribute('aria-pressed')==='true'?'1995':null);
yearView('1995');
const modes=$$('button[data-unit]'),records=$$('[data-numbers]');
function compare(unit){
 modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===unit)));
 const readings=records.map(el=>{
 const [y,c,r,s]=JSON.parse(el.dataset.numbers),net=c-r;
 return unit===0?String(net):(net*100/s).toFixed(unit===1?1:4)
 });
 const max=Math.max(...readings.map(Number));
 records.forEach((row,i)=>{
 row.querySelector('strong').textContent=readings[i]+(unit?'%':' 百万美元');
 row.querySelector('i').style.width=(100*Number(readings[i])/max)+'%'
 });
 const change=readings[1]-readings[0];
 by('verdict').textContent=unit===0?'多承担了 '+change*100+' 万美元。':unit===1?'两行读数相同，试着多保留三位。':'2005 年比上年低 '+Math.abs(change).toFixed(4)+' 个百分点。'
}
modes.forEach((b,i)=>b.onclick=()=>compare(i));compare(0);
function balance(){
 let n=by('amount').valueAsNumber,covered=Math.floor(79/n);
 by('fee').textContent=n;
 by('bill').textContent='79 ÷ '+n+'，够补 '+covered+' 次，余 '+79%n+' 美元。第 '+(covered+1)+' 次还差 '+((covered+1)*n-79)+' 美元。'
}
by('amount').oninput=balance;by('resetMoney').onclick=()=>{by('amount').value='5';balance()};balance();


const replies=[["把已经做过的功课备好。","换一张虚构订单，让顾客临时改主意。接班人能分清旧记录和新选择，这一步才真的省时。"],["试试画要送给别人的情形。","上次挂在自家，这次送人。默认值若变成已经下单，店里省去的一句确认，可能要用一次返工来还。"],["让最忙的那一班先演一次。","三位老客同时进门，一张旧订单还缺了色号。谁去查，谁留在柜台？先在店内试一次，再答应别人要等多久。"]];
for(const [i,b] of $$('#lab button').entries())b.onclick=()=>{
 for(const f of $$('#lab button'))f.setAttribute('aria-pressed',String(b===f));
 const p=by('labReply');p.hidden=false;p.querySelector('strong').textContent=replies[i][0];p.querySelector('p').textContent=replies[i][1];
};

let clips=[];
try{const list=JSON.parse(get('clips.'+tag)); if(Array.isArray(list))clips=list.filter(c=>typeof c.text==='string'&&typeof c.sid==='string'&&chapter.includes(c.sid)).slice(0,60)}catch{}
let chosen=null;
function clipText(){
 return clips.map(x=>x.title+'\n'+x.text).join('\n\n')
}
function drawClips(){
 const zone=by('clipbox');zone.hidden=!clips.length;
 const list=zone.querySelector('ol');list.replaceChildren();
 clips.forEach((item,i)=>{
  let li=document.createElement('li'),text=document.createElement('p'),back=document.createElement('a'),del=document.createElement('button');
  text.textContent=item.text;
  back.href='#'+item.sid;back.textContent='回到'+item.title+' ↗';
  del.textContent='移除摘录';del.onclick=()=>{clips.splice(i,1);if(!put('clips.'+tag,JSON.stringify(clips)))say('此操作只在本页生效');drawClips()};
  li.append(text,del,back);list.append(li)
 })
}
by('exportClips').onclick=()=>{
 const a=document.createElement('a');a.download='创始人晨读_002_我的摘录.txt';const u=URL.createObjectURL(new Blob(['\ufeff创始人晨读 · 杰夫·贝索斯\n\n',clipText()],{type:'text/plain;charset=utf-8'}));a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
};
function capture(){
 const s=window.getSelection();
 if(!s||s.isCollapsed||!s.rangeCount){chosen=null;return}
 const range=s.getRangeAt(0);
 const n=range.commonAncestorContainer;const el=n.nodeType===1?n:n.parentElement;
 if(!el.closest('.prose')||el.closest('input, textarea')){chosen=null;return}
 const sec=el.closest('section.chapter')||el.closest('[id].prose');
 if(!sec||!chapter.includes(sec.id)){chosen=null;return}
 chosen={sid:sec.id,title:sec.querySelector('h2,h3')?.innerText?.trim()||'等待发运',text:s.toString().trim().slice(0,450)}
}
document.addEventListener('selectionchange',capture);
by('clipIt').addEventListener('pointerdown',e=>{if(chosen)e.preventDefault()});
by('clipIt').onclick=()=>{
 if(!chosen||!chosen.text){say('请先在正文里选中一句话，再点摘录');return}
 if(clips.some(x=>x.text===chosen.text)){say('已经摘录过这一段');return}
 if(clips.length>=60){say('已存 60 条，请先导出整理');return}
 clips.unshift(chosen);
 const ok=put('clips.'+tag,JSON.stringify(clips));drawClips();say(ok?'已摘到「我的手记」':'仅在本页保留，建议导出');
 window.getSelection()?.removeAllRanges();chosen=null
};drawClips();

const initial=location.hash.slice(1)||html.dataset.page;
render(initial,false);
if(initial&&!views.includes(initial))document.fonts.ready.then(()=>{if(activeFragment===initial)jump(initial,false)});
})();
