// All pre-existing shells load this public entry. No change to the music player.
const sheet = document.createElement('link');
sheet.rel='stylesheet';
sheet.href='/assets/volume-20261213.css';
document.head.append(sheet);
const riverSheet=document.createElement('link');
riverSheet.rel='stylesheet';
riverSheet.href='/assets/river-50014be45d9c.css';
if (!Array.from(document.styleSheets).some(item=>item.href===riverSheet.href)) document.head.append(riverSheet);
export {App} from "./SiteApp-river-28d7d08e1901.js?v=letters-20261213";

// Independent optional newspaper entrance for other reader routes.
import("/morning/gate.js").catch(()=>{});

// Optional endpaper music. The recording only loads on a reader's tap.
import('/assets/river-song-13e5d75da6a7.js').catch(()=>{});


;(()=>{
 const slug='geming-de-zuzhi-luoji'
 const legacy=()=>{
  const m=location.hash.match(/^#(?:books?|read)\/geming-de-zuzhi-luoji(?:\/(chapter-(?:0[1-9]|[12][0-9]|3[0-4])))?(?:[/?]|$)/)
  if(m){location.replace('/#'+(m[1]?'read/'+slug+'/'+m[1]:'book/'+slug));return}
 }
 legacy()
 window.addEventListener('hashchange',legacy)
 const rewrite=()=>{
  for(const a of document.querySelectorAll('a[href*="geming-de-zuzhi-luoji"]')){
   const u=new URL(a.href,location.href)
   if(u.origin!==location.origin||!/geming-de-zuzhi-luoji\/?$/.test(u.pathname+u.hash))continue
   if(a.getAttribute('href')!=='/#book/'+slug)a.setAttribute('href','/#book/'+slug)
   const walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
    const n=walker.currentNode
    if(n.nodeValue.includes('凭密码阅读'))n.nodeValue=n.nodeValue.replace('审阅版 · 凭密码阅读','免费在线阅读').replace('凭密码阅读','免费在线阅读')
   }
  }
 }
 const host=document.getElementById('root')
 if(host){
  let frame
  new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;rewrite()})}).observe(host,{subtree:true,childList:true})
  rewrite()
 }
})()


;(()=>{function lettersRoute(){
 const r=location.hash.match(/^#(?:books?|read)\/(chuan-yue-shi-kong-de-ai|yuan-shang-ji-mo-de-cun-zhuang)(?:\/(letter-(?:[01]\d|2[0-8])))?(?:$|[/?])/)
 if(r)location.replace('/books/'+r[1]+'/'+(r[2]&&r[1].startsWith('chuan-')?r[2]+'.html':''))
} lettersRoute();addEventListener('hashchange',lettersRoute)})();
