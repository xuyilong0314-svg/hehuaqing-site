import {shareData, publicNavigation} from './core.js?v=20261212-dream';

function meta(attribute, name, content) {
  let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, name); document.head.append(element); }
  element.setAttribute('content', content);
}
function link(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`);
  if (!element) { element = document.createElement('link'); element.rel = rel; document.head.append(element); }
  element.href = href;
}
const bookCovers = {"guangyao-xinkangmei":["/assets/covers/edition-20261213/guangyao-xinkangmei.jpg","广药新康美"],"shenti-shiheng":["/assets/covers/edition-20261213/shenti-shiheng.jpg","身体为什么总在同一个地方失衡"],"renjian-huayan":["/assets/covers/edition-20261213/renjian-huayan.jpg","在人间读华严"],"geming-de-zuzhi-luoji":["/books/geming-de-zuzhi-luoji/share-v2.jpg","革命的组织逻辑"],"jing-mi-de-kuang-chao":["/assets/covers/edition-20261213/jing-mi-de-kuang-chao.jpg","静谧的狂潮"]};
function update() {
  let data = shareData(location.pathname, location.hash);
  const route=location.hash.match(/^#(books|read)\/([\w-]+)(?:\/([\w-]+))?(?:\?|$)/);
  const physical=!location.hash && location.pathname.match(/^\/books\/([\w-]+)\/(?:[\w-]+\.html)?$/);
  const id=route?.[2] || physical?.[1];
  const book=Object.prototype.hasOwnProperty.call(bookCovers,id) && bookCovers[id];
  const useBook=book && document.querySelector('script[src^="/assets/index-"]') && !/^\/(account|team|zhongyi\/aform|analytics)\//.test(location.pathname);
  if(useBook) {
    const section = route?.[1]==='read' && route[3] ? route[3]+'.html' : '';
    const url = 'https://www.hehuaqing.com'+(physical ? location.pathname : '/books/'+id+'/'+section);
    data={...data, width:id==='geming-de-zuzhi-luoji'?'600':'1024',height:id==='geming-de-zuzhi-luoji'?'600':'1536',type:'book',image:'https://www.hehuaqing.com'+book[0],url,title:'《'+book[1]+'》 · 何华清'};
  }
  const riverChapters = {"prologue":"引子","chapter-01":"第一节","chapter-02":"第二节","chapter-03":"第三节","chapter-04":"第四节","chapter-05":"第五节","chapter-06":"第六节","chapter-07":"第七节","chapter-08":"第八节","chapter-09":"第九节","chapter-10":"第十节"};
  const riverPath = !route && location.pathname.match(/^\/books\/lun-hui-zhi-yan-1\/(?:([\w-]+)\.html)?$/);
  const isRiver = (id==='lun-hui-zhi-yan-1' || (riverPath && !/^#(?:books|read|music|articles?|home|entrance|search|about|courses|vision|contact|zhongyi)(?:[/?]|$)/.test(location.hash))) && document.querySelector('script[src^="/assets/index-"]');
  if(isRiver && !/^\/(?:account|team|zhongyi\/aform|analytics)\//.test(location.pathname)){
    const key=route ? (route[1]==='read' ? route[3] : '') : riverPath?.[1];
    const chapter=Object.prototype.hasOwnProperty.call(riverChapters,key) ? riverChapters[key] : '';
    const root='https://www.hehuaqing.com/books/lun-hui-zhi-yan-1/';
    data={title:(chapter?chapter+'｜':'')+'轮回之眼I · 远古篇｜何华清',description:"那个穿白裙子的女人想往前梦一点。每回她到的时候，他都已经死了。她想看一回他快活的样子。",url:root+(chapter?key+'.html':''),image:root+'assets/share.jpg',type:'book',width:'1200',height:'630'};
  }
  const lettersChapters={"letter-00":"收信人","letter-01":"你先跑","letter-02":"行李里少一样","letter-03":"明天的兵","letter-04":"一扇门的轻重","letter-05":"化学，化学","letter-06":"全进","letter-07":"半个圆","letter-08":"一本关于自己","letter-09":"爸爸今天没有大声说话","letter-10":"古厝的火","letter-11":"孤独的王","letter-12":"太阳底下的四千块","letter-13":"谈一谈钢琴","letter-14":"十分钟以前","letter-15":"总结改天","letter-16":"她有她的远方","letter-17":"谦虚的两种答法","letter-18":"哥们，眼睛里进沙子了","letter-19":"生日","letter-20":"村长","letter-21":"第十张","letter-22":"独白的好友","letter-23":"路上两三天","letter-24":"今儿晚，明聊","letter-25":"花店","letter-26":"我是泉州来的","letter-27":"准他睡一宿","letter-28":"给若干年后的你"};
  const letterPath=!route && location.pathname.match(/^\/books\/chuan-yue-shi-kong-de-ai\/(?:([\w-]+)\.html)?$/);
  if(id==='chuan-yue-shi-kong-de-ai' || letterPath && !/^#(?:books|read|music|articles?|home|entrance|search|about|courses|vision|contact|zhongyi)(?:[/?]|$)/.test(location.hash)){
    const key=route?route[3]:letterPath?.[1], chapter=Object.hasOwn(lettersChapters,key)?lettersChapters[key]:'';
    const root='https://www.hehuaqing.com/books/chuan-yue-shi-kong-de-ai/';
    data={title:(chapter?chapter+'｜':'')+'穿越时空的爱｜何华清',description:'2013年8月8日，二十一岁的我，给若干年后的自己写了一封信。十三年以后，我收到了它。',url:root+(chapter?key+'.html':''),image:root+'assets/share.jpg',type:chapter?'article':'book',width:'1200',height:'630'};
  }
  for (const [key,value] of Object.entries({title:data.title,description:data.description,url:data.url,image:data.image,type:data.type||'website',site_name:'何华清',locale:'zh_CN','image:width':data.width||'600','image:height':data.height||'600','image:type':'image/jpeg','image:alt':data.title,'image:secure_url':data.image})) meta('property', 'og:'+key, value);
  meta('name', 'description', data.description);
  meta('name', 'twitter:card', isRiver ? 'summary_large_image' : 'summary');
  for (const [key,value] of Object.entries({title:data.title,description:data.description,image:data.image})) meta('name','twitter:'+key,value);
  link('image_src', data.image);
  link('apple-touch-icon', data.image);
  // Only the public Vite site uses this routing. Private services retain their
  // own navigation and URL. No new request, reload, or login is introduced.
  if (document.querySelector('script[src^="/assets/index-"]')) {
    const target = publicNavigation(location.pathname, location.hash, location.search);
    if (target && target !== location.pathname + location.search + location.hash) {
      try { history.replaceState(history.state, '', target); } catch { /* Sharing metadata still works. */ }
    }
    link('canonical', data.url);
  }
}
if (!window.__hhqShareMetadataStarted) {
  window.__hhqShareMetadataStarted = true;
  update();
  addEventListener('hashchange', update);
  addEventListener('pageshow', update);
}
