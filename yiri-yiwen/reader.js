(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const data=document.documentElement.dataset,vol=Number(data.vol),root=data.root,chapters=all('article'),rows=all('.chapters a'),start=$('#begin');
const bar=$('#progress'),header=$('header'),toggle=$('#font'),panel=$('#settings'),back=$('.return');
function get(key){try{return localStorage.getItem('yiwen-'+key)}catch{return null}}
function put(key,val){try{localStorage.setItem('yiwen-'+key,val)}catch{}}
const two=j=>String(j).padStart(2,'0');
function resume(){
 if(!start)return;
 let a;
 try{a=JSON.parse(get('place2'))}catch{}
 const [j,k]=Array.isArray(a)?a:[];
 if(!Number.isInteger(j)||j<1||j>50||!Number.isInteger(k)||k<1||k>25)return;
 start.href=(j===1?'':two(j)+'/')+'#q'+k;
 start.firstChild.textContent='继续阅读 ';
 start.setAttribute('aria-label','继续阅读第'+j+'辑第'+k+'篇');
}
resume();addEventListener('pageshow',resume);
let old=0,lastSeen=0,tick=0,watch;
function reader(){
 tick=0;
 const top=header.getBoundingClientRect().bottom;
 const startPos=chapters[0].getBoundingClientRect().top,stopPos=chapters[chapters.length-1].getBoundingClientRect().bottom;
 const y=Math.min(innerHeight*.37,top+200);
 let which=(startPos<=y && stopPos>y)?1+chapters.findIndex(a=>a.getBoundingClientRect().bottom>y):0;
 let ratio=which?Math.min(1,Math.max(0,(top-startPos)/(stopPos-startPos-innerHeight+top))):0;
 bar.style.transform='scaleX('+ratio+')';
 if(which===old)return;
 old=which;clearTimeout(watch);
 if(!which)return;
 if(lastSeen)rows[lastSeen-1].removeAttribute('aria-current');
 lastSeen=which;rows[which-1].setAttribute('aria-current','location');
 watch=setTimeout(()=>{put('place2',JSON.stringify([vol,which]));resume()},400)
}
function schedule(){if(!tick)tick=requestAnimationFrame(reader)}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('pageshow',schedule);
function sync(){
 for(const key of ['mode','font'])panel.querySelectorAll('button[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===(data[key]||(key==='font'?'0':'auto')))));
}
function settings(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)sync()}
toggle.hidden=false;toggle.onclick=()=>settings(panel.hidden);
document.addEventListener('click',e=>{
 if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))settings(false);
});
document.addEventListener('focusin',e=>{if(!panel.hidden&&!panel.contains(e.target)&&e.target!==toggle)settings(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){settings(false);toggle.focus({preventScroll:true})}});
panel.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const key='font' in b.dataset?'font':'mode';
 const page=chapters[old-1];
 const ref=page&&page.getBoundingClientRect().top>=header.offsetHeight-12?page:all('.prose p,article nav,.sectionhead,.shelf a,.chapters a').find(p=>p.getBoundingClientRect().bottom>header.offsetHeight);
 const before=ref?.getBoundingClientRect().top;
 data[key]=b.dataset[key];put(key,b.dataset[key]);sync();
 if(key==='font'&&ref&&before<innerHeight){const dest=ref.getBoundingClientRect().top+scrollY-before;window.scrollTo(0,dest)}
 schedule()
});
$('.jump').addEventListener('click',()=>{const a=old?'q'+old:location.hash.slice(1);back.href=a&&a!=='download'&&document.getElementById(a)?'#'+a:'#top';back.textContent=old?'返回阅读 ↑':'返回 ↑'});
const initial=location.hash;
let moved=false;
for(const event of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(event,()=>{moved=true},{once:true,passive:true});
function align(){if(!moved&&initial===location.hash&&/^#(?:q\d+|volumes|list|download|part\d+)$/.test(initial)&&performance.getEntriesByType('navigation')[0]?.type==='navigate')document.getElementById(initial.slice(1))?.scrollIntoView();schedule()}
document.fonts.ready.then(align);addEventListener('load',align);schedule();
const form=$('#find'),input=$('#kw'),out=$('#matches');
if(!form)return;
let loading=false;
function add(node,tag,t){const el=document.createElement(tag);el.textContent=t;node.append(el);return el}
function marked(el,text,q){
 const at=text.toLowerCase().indexOf(q);
 if(at===-1){el.textContent=text;return}
 el.append(text.slice(0,at));add(el,'mark',text.slice(at,at+q.length));el.append(text.slice(at+q.length));
}
function find(){
 const q=input.value.toLowerCase().trim();out.replaceChildren();
 if(!q)return;
 if(!window.bookText){
  add(out,'p','正在翻书…');
  if(!loading){
   loading=true;const script=document.createElement('script');script.src=form.dataset.src;
   script.onload=()=>{loading=false;if(window.bookText)find();else out.textContent='索引暂时不可用，请重试。'};
   script.onerror=()=>{loading=false;out.textContent='索引暂时打不开，请再点一次查找。';script.remove()};
   document.head.append(script);
  }return
 }
 const hits=[];
 window.bookText.forEach(([,group,path,entries],j)=>entries.forEach(([title,text],k)=>{
  const pos=text.toLowerCase().indexOf(q);
  if(pos<0&&!title.toLowerCase().includes(q))return;
  const left=Math.max(0,pos-15),right=Math.max(0,pos)+q.length+32;
  hits.push([path+'#q'+(k+1),title,two(j+1)+' · '+group+'　'+(left?'…':'')+text.slice(left,right)+(right<text.length?'…':'')]);
 }));
 const count=add(out,'p',hits.length?'找到 '+hits.length+' 篇':'没有找到，试试少输入几个字。');count.setAttribute('role','status');
 const more=document.createElement('button');more.textContent='再看二十篇';
 function draw(){
  more.remove();
  for(const [uri,title,excerpt] of hits.splice(0,20)){
   const a=add(out,'a','');a.href=uri;marked(a,title,q);marked(add(a,'small',''),excerpt,q);
  }
  if(hits.length)out.append(more)
 }
 more.onclick=draw;draw()
}
input.addEventListener('input',e=>{if(!e.isComposing)find()});input.addEventListener('compositionend',find);
form.onsubmit=e=>{e.preventDefault();input.blur();find();form.scrollIntoView()};
out.onclick=()=>input.blur();
})();
