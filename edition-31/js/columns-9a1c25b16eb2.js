(()=>{"use strict";const l="https://www.hehuaqing.com",x={contact:l+"/classic.html#contact",account:l+"/account/",privacy:l+"/analytics/privacy.html",home:l+"/zhongyi/aform/#/home",numbers:l+"/zhongyi/aform/numbers/",clients:l+"/zhongyi/aform/#/clients",students:l+"/zhongyi/aform/#/students",team:l+"/team/"},j=`<style>
.extra{padding-top:clamp(28px,4vw,64px);padding-bottom:clamp(48px,7vw,100px);color:var(--ink)}
.extra .x-start{display:grid;grid-template-columns:minmax(0,1.23fr) minmax(0,1fr);align-items:center;gap:4vw;padding:0 2.8% clamp(38px,5vw,78px) 0}
.extra .x-start h1{font:500 clamp(36px,4.35vw,66px)/1.38 var(--song);letter-spacing:.04em;margin:23px 0 24px;text-wrap:balance}
.extra.x-about .x-start h1{font-size:clamp(27px,3.86vw,54px)}
.extra .x-start .lead{line-height:1.95;max-width:30em;text-wrap:pretty}
.extra .x-start .actions{margin-top:32px}
.extra .x-start .eyebrow,.extra .x-side .eyebrow{letter-spacing:.15em}
.extra .x-way{color:var(--jade);font-size:15px;display:inline-flex;align-items:baseline;gap:.8em;min-height:40px;line-height:1.65;padding-block:8px;text-wrap:pretty;max-width:100%}
.extra .x-way:hover,.extra summary:hover strong,.extra .x-art a:hover figcaption{color:var(--red)}
.extra .x-arrow{display:inline-block;flex-shrink:0;font-family:var(--sans);transition:transform .22s}
.extra a:hover .x-arrow{transform:translateX(3px)}
.extra .x-art{text-align:center;justify-self:center;width:min(96%,385px);margin:0}
.extra .x-art a{display:block}
.extra .x-art img{width:100%;height:auto;mix-blend-mode:multiply;transition:transform .55s ease}
.extra .x-art a:hover img{transform:translateY(-4px)}
.extra .x-art img.x-round{aspect-ratio:1;object-fit:cover;clip-path:circle(49% at 50% 50%)}
.extra .x-art figcaption{font:13px/1.6 var(--sans);color:var(--muted);letter-spacing:.06em;margin-top:18px}
.extra .x-art.x-volume{width:clamp(196px,19vw,274px)}
.extra .x-volume img{mix-blend-mode:normal;box-shadow:0 22px 32px -20px #122f266e,0 3px 4px #122f2620;border-radius:1px 4px 4px 1px}
.extra .x-volume figcaption{margin-top:25px}
.extra .x-art.x-orbit{width:112%;max-width:640px;align-self:stretch;display:grid;align-content:center}
.extra .x-orbit img{mask-image:radial-gradient(ellipse 56% 62% at 57% 51%,black 53%,transparent 94%)}
html.dark .extra .x-art img{mix-blend-mode:normal;filter:brightness(.88)}
html.dark .extra .x-art img.x-round{filter:invert(1) hue-rotate(180deg) brightness(1.65);mix-blend-mode:screen}
html.dark .extra .x-orbit img{filter:invert(1) hue-rotate(180deg) brightness(1.5);mix-blend-mode:screen}
.extra .x-part{display:grid;grid-template-columns:minmax(0,34%) minmax(0,1fr);column-gap:6%;border-top:1px solid var(--rule);padding:clamp(34px,4.5vw,70px) 0}
.extra .x-part:last-child{padding-bottom:0}
.extra .x-side h2{margin-top:14px;font-weight:500}
.extra .x-side p{font-size:15px;line-height:1.9;margin-top:16px;max-width:23em;text-wrap:pretty}
.extra .x-body{min-width:0}
.extra details{border-bottom:1px solid var(--rule)}
.extra details:first-child{margin-top:-17px}
.extra details summary{display:flex;position:relative;align-items:center;gap:18px;min-height:75px;list-style:none;cursor:pointer;line-height:1.6;padding:15px 0;user-select:none}
.extra summary::-webkit-details-marker{display:none}
.extra summary strong{font:500 clamp(21px,1.85vw,29px)/1.55 var(--song);letter-spacing:.035em;color:var(--ink);transition:color .2s}
.extra summary em,.extra .x-time time{font:15px/1.6 Georgia,var(--song);color:var(--red);letter-spacing:.04em;min-width:34px}
.extra .x-zh em{font:500 29px var(--song)}
.extra .x-sign{position:relative;margin-left:auto;display:block;flex:0 0 19px;height:19px}
.extra .x-sign:before,.extra .x-sign:after{content:"";width:16px;height:1px;background:var(--jade);position:absolute;left:1px;top:9px}
.extra .x-sign:after{transform:rotate(90deg);transition:transform .22s}
.extra [open] .x-sign:after{transform:none}
.extra .x-text{padding:0 4% 26px 52px;max-width:44em;font-size:16px;line-height:1.95}
.extra .x-text p+p{margin-top:14px}
.extra .x-text .actions{margin-top:9px;gap:2px 22px}
.extra .x-text ol{list-style:none;margin:15px 0;padding:0;display:flex;gap:7px 20px;flex-wrap:wrap;font-size:14px;color:var(--ink)}
.extra .x-text li{display:flex;align-items:center;gap:8px}
.extra .x-text li:before{content:"";background:var(--red);width:4px;height:4px;border-radius:50%}
.extra .x-list{display:flex;flex-direction:column;align-items:flex-start;margin-top:12px}
.extra .x-list a{width:100%;justify-content:space-between;border-top:1px dashed var(--rule);padding:13px 0;font-size:16px}
.extra .x-time{display:grid;grid-template-columns:130px 1fr;gap:20px;align-items:baseline;padding:26px 0;border-bottom:1px solid var(--rule)}
.extra .x-time:first-child{padding-top:0}
.extra .x-time h3{font-size:22px;font-weight:500}
.extra .x-time p{line-height:1.9;margin:9px 0 0}
.extra .x-note{color:var(--muted);font-size:14px;line-height:1.9;margin-top:20px}
.extra .x-copy{font:500 clamp(21px,2vw,30px)/1.9 var(--song);color:var(--ink);text-wrap:pretty}
.extra .x-copy+.actions{margin-top:24px}
.extra .x-last{display:flex;gap:18px 30px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding-top:35px;border-top:1px solid var(--rule)}
.extra .x-last p{font:500 clamp(20px,2vw,27px)/1.55 var(--song);color:var(--ink)}
.extra .x-slim .x-art{max-width:312px}
@media(max-width:900px){
.extra .x-start{grid-template-columns:1.35fr minmax(0,1fr);padding-right:0}
.extra .x-art.x-orbit{width:100%}
.extra .x-part{grid-template-columns:31% 1fr}
.extra .x-text{padding-right:0}
.extra summary em{min-width:24px}
.extra .x-time{grid-template-columns:100px 1fr;gap:12px}
}
@media(max-width:690px){
.extra{padding-top:34px}
.extra .x-start{display:flex;flex-direction:column;align-items:stretch;gap:26px;padding-bottom:34px}
.extra .x-start h1{font-size:clamp(30px,7.8vw,44px);margin:18px 0 17px;line-height:1.42}
.extra.x-about .x-start h1{font-size:clamp(24px,8vw,41px)}
.extra .x-start .lead{font-size:16px;line-height:1.85}
.extra .x-start .actions{margin-top:21px;gap:8px 16px}
.extra .x-art,.extra .x-art.x-volume{align-self:center;width:min(71%,242px)}
.extra .x-art.x-volume{width:164px}
.extra .x-art.x-orbit{width:min(92%,337px);margin:-10px auto}
.extra .x-slim .x-art{max-width:180px}
.extra .x-art figcaption,.extra .x-volume figcaption{font-size:12px;margin-top:11px}
.extra .x-part{display:block}
.extra .x-side{margin-bottom:26px}
.extra .x-side h2{margin-top:8px}
.extra .x-side p{max-width:34em;margin-top:11px}
.extra details summary{min-height:65px;gap:10px}
.extra summary strong{font-size:20px}
.extra .x-zh em{font-size:23px}
.extra .x-text{padding:0 0 20px;font-size:15.5px}
.extra .x-list a{font-size:15px;line-height:1.6}
.extra .x-time{display:block;padding:19px 0}
.extra .x-time h3{font-size:21px;margin-top:6px}
.extra .x-last{padding-top:28px}
.extra .x-way{font-size:15px}
}
@media(prefers-reduced-motion:reduce){.extra *,.extra *:before,.extra *:after{transition:none!important}}
</style>`,g=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),a=(t,e,i="x-way")=>{const r=t.startsWith("https://");return`<a class="${i}" href="${g(t)}"${r?' target="_blank" rel="noopener noreferrer"':""}><span>${g(e)}</span><span class="x-arrow" aria-hidden="true">${r?"↗":"→"}</span></a>`},n=(...t)=>`<div class="actions">${t.join("")}</div>`,d=(t,e,i,r,p,f=!1,z="")=>`<section class="x-start${f?" x-slim":""}"><div><div class="eyebrow">${t}</div><h1>${e}</h1><p class="lead">${i}</p>${r}${z?`<p class="x-note">${z}</p>`:""}</div>${p}</section>`,o=(t,e,i,r="")=>`<section class="x-part"><div class="x-side"><div class="eyebrow">${t}</div><h2>${e}</h2>${r?`<p>${r}</p>`:""}</div><div class="x-body">${i}</div></section>`,m=(t,e,i,r=!1)=>`<details${r?" open":""}${/[元核形]/.test(t)?' class="x-zh"':""}><summary><em>${t}</em><strong>${e}</strong><i class="x-sign" aria-hidden="true"></i></summary><div class="x-text">${i}</div></details>`,c=(t,...e)=>`<div class="x-last"><p>${t}</p>${n(...e)}</div>`,$=t=>`<ol>${t.map(e=>`<li>${e}</li>`).join("")}</ol>`,v=t=>`<div class="x-list">${t.join("")}</div>`,u=t=>window.HHQBOOKS.find(e=>e.id===t),h=(t,e,i)=>{const r=u(t),p=r.chapters.findIndex(f=>f.id===e);return a("#read/"+t+"/"+p,i||r.chapters[p].title)},S=t=>window.HHQESSAYS.find(e=>e.id===t),w=t=>a("#essay/"+t,S(t).title),b=t=>{const e="jing-mi-de-kuang-chao",i=u(e).chapters[t-1];return`<figure class="x-art"><a href="#read/${e}/${t-1}" aria-label="读《${g(i.title)}》，赏亮子插画"><img class="x-round" src="${g(i.image)}" alt="${g(i.imageAlt)}"><figcaption>${g(i.imageAlt.replace("亮子绘制的原书插画",""))}　亮子绘 <span aria-hidden="true">↗</span></figcaption></a></figure>`},s="shenti-shiheng",H=[["元","生命的本根","人在尚未被外部评价体系完全定义之前，更本初、更清明、更完整的存在状态。","yuan-shengming-de-ben-gen","ren-bu-shi-canque"],["核","生命的中轴","从本体中生长出来、能够长期组织人生的方向与愿心，是“我真正为何而活”的深处召唤。","he-fang-xiang-cong-ben-ti-zhong-sheng-zhang","yuan-xin-bu-ken-xi-mie-de-huo"],["形","进入现实的身体","行动、作品、关系、事业与共同体，让内在之光被现实承载、被时间看见。","xing-yuan-jing-jin-ru-shi-jie-de-shen-ti","jian-kang-yuan-jing-de-zhou-yu-zai-ti"]],q=[["家庭","愿景也要能在亲密与养育中留下温度。"],["事业","从工作与创造里，看一个人选定的方向怎样落在现实里。"],["精神","人在时间、苦难与无常里，怎样越来越清明？"],["知识建构","一时的感动，怎样长成可以说清、可以传递的思想？"],["社会关系","从一个人到一群人，看看相遇与相处中各自的分寸。"],["健康","身体承载着理想，也承载着每一天的生活。"]],y=([t,e,i,r,p],f)=>m(t,e,`<p>${i}</p>${n(a(r,p))}`,f===0),k={courses:()=>d("课程　／　学习与实践","把理解，<br>带回行动。","在阅读中建立认识，在交流中辨清问题，再把学到的东西，放回自己的生活。",n(a("#health","古中医","btn"),a("#vision","愿景思维","btn line")),b(71))+o("两条学习路径","从哪里开始？",m("01","古中医","<p>从阴阳五行到日常观察，从理解生命到照顾生活。通过阅读与实践，学习把人放在方法之前。</p>"+$(["阴阳与五行","记录与理解","饮食、活动与起居"])+n(a("#book/"+s,"读古中医著作"),h(s,"ch08","从日常观察读起")),!0)+m("02","愿景思维","<p>从理解一个人出发，逐渐走向方向、关系与行动。现有课程路径包括愿景基础、线下徒步与愿景师培训的雏形。</p>"+$(["一阶　愿景基础","二阶　线下徒步","三阶　愿景师培训"])+n(a("#vision","读元、核、形与六艺"),w("yuan-shengming-de-ben-gen"))),"这里介绍长期学习方向。具体日期与参加方式，请到官网联系。")+c("让学习有节律，让行动有来处。",a("#essays","阅读公开文章"),a(x.contact,"课程咨询与邀请","btn")),health:()=>d("古中医　／　健康与服务","从理解生命，<br>到照顾生活。","用古中医的语言，看见生命的往来。让每一次学习，都能回到具体的日常。",n(a("#book/"+s,"从一本书开始","btn"),a(x.home,"上医健康管理服务表")),`<figure class="x-art x-volume"><a href="#book/${s}"><img width="1024" height="1536" style="height:auto" src="${u(s).cover}" alt="《${u(s).title}》封面"><figcaption>身体与日常　／　何华清 著</figcaption></a></figure>`,!1,"本栏用于传统文化学习与日常健康观察，不作为诊断或治疗建议。")+o("学习　／　观察　／　实践","读进去，也用起来。",m("01","先看见人，再学习方法。","<p>从一本完整的书开始，理解阴阳五行的传统表达，也把目光放回一个人的生活。</p>"+n(a("#read/"+s+"/0","从卷首开始读")),!0)+m("02","观察日常，留下真实记录。","<p>读懂观察的方法与边界，再去记录睡眠、饮食、活动和自己的感受。</p>"+v([h(s,"ch08"),h(s,"appendix4")]))+m("03","把照顾，做成一件小事。","<p>在饮食、活动、情绪与起居之间，找到一件可以慢慢坚持的事。</p>"+n(h(s,"ch12"))))+o("官网服务","健康记录",`<p class="x-copy">建立档案，记录变化，持续跟进。</p>${n(a(x.home,"到官网填写服务表","btn"))}<p class="x-note">健康资料请在官网登录后填写。此页不收集健康资料。</p>`,"服务表和跟进记录在官网打开。")+c("也请留意观察的边界。",h(s,"appendix4","什么时候停止自我观察并求助")),vision:()=>d("愿景思维　／　思想与实践","元、核、形","元是本根，核是中轴，形是进入现实后的身体。它们帮助我们看见，一个人如何从内在成立，再进入现实。",n(a("#essay/yuan-shengming-de-ben-gen","读《元》","btn"),a("#essays","浏览文章")),b(48))+o("从理解到生活","看见根，也看见方向。",H.map(([t,e,i,...r],p)=>m(t,e,`<p>${i}</p>${v(r.map(w))}`,!p)).join(""))+o("六艺","从具体的生活读起。",q.map(([t,e],i)=>m("0"+(i+1),t,`<p>${e}</p>${v(window.HHQESSAYS.filter(r=>r.kind==="文章"&&r.topic===t).map(r=>w(r.id)))}`,!i)).join(""),"六个日常主题。展开其中一项，选一篇此刻想读的文章。")+c("从一篇文章，走到一次实践。",a("#courses","学习与实践"),a("#poems","走进诗歌")),about:()=>d("关于何华清　／　医生与作者","先理解一个人，<br>再谈如何帮助他生长。","以医学面对身体，以写作保存思考。也以音乐，留下一段可以安静相伴的时间。",n(a("#books","阅读著作","btn"),a("#music/shixu","听《时序》")),'<figure class="x-art x-orbit"><img src="/edition-31/art/pages/paper-orbit.jpg" alt="薄薄的书页在自然光中展开，形成一个开放的环"></figure>')+o("同一条路，不同的表达","身体、写作与愿景",'<p class="x-copy">我所关心的，是一个人怎样重新安顿自己的身体、家庭、事业与精神。医学、写作与愿景思维，共同指向这条仍在生长的生命主线。</p>'+n(a("#health","从身体读起"),a("#vision","理解愿景思维")))+o("一路走来","在时间里，慢慢成形。",[["2012—2014","从书写开始","日记、散文与思考，保存关于时间、孤独、信念与人的追问。","/books/chuan-yue-shi-kong-de-ai/","读《穿越时空的爱》"],["2021—2023","走入真实的现场","《一周一会》把长期思考带回人与人的相遇，在讲述中继续检验。","#book/yizhou-yihui","读《一周一会》"],["2024","从问题走入日常","《一日一问》与《愿景法则》的整理，为深的问题寻找更短、更清楚的入口。","#vision","走进愿景思维"],["此后","继续写，也继续实践","持续整理书稿、音乐与学习路径，让理解能够被保存、被学习，也被传递。","#music","听音乐"]].map(([t,e,i,r,p])=>`<div class="x-time"><time>${t}</time><div><h3>${e}</h3><p>${i}</p>${a(r,p)}</div></div>`).join(""))+c("认识一个人，也从他的作品开始。",a("#poems","读一首诗"),a("#contact","联系与交流","btn")),contact:()=>d("联系　／　交流与合作","从一次真诚的<br>沟通开始。","课程交流、讲座邀请、写作与内容合作，欢迎清楚地说说你的来意。",n(a(x.contact,"查看官网联系方式","btn")),b(26),!0,"请在官网查看微信与邮箱。")+o("写信之前","说说你的来意。",[["01","课程交流与讲座邀请","可以说明希望交流的主题、时间与参加人数。","#courses","先看课程方向"],["02","写作与内容合作","可以说明计划发布的平台、合作形式与期待。","#books","浏览著作"]].map(y).join(""))+c("适合完整说明的事情，可以写一封邮件。",a(x.contact,"到官网查看邮箱")),account:()=>d("账号　／　个人服务","我的账号","登录、注册、个人资料与阅读记录，都在官网账号页处理。",n(a(x.account,"到官网登录或注册","btn")),'<figure class="x-art"><a href="#read/jing-mi-de-kuang-chao/poem-059"><img class="x-round" src="/edition-31/library/images/jing-mi-de-kuang-chao-poem-059.webp" alt="亮子绘制的原书插画《门》"><figcaption>《门》　亮子绘 ↗</figcaption></a></figure>',!0,"请在账号页完成身份验证。")+o("账号与阅读","你想去哪里？",[["01","账号与个人资料","请在官网账号页登录，查看或管理自己的个人资料。",x.account,"打开官网账号页"],["02","私人晨读","登录后核验私人阅读权限。","/account/founders/","打开私人晨读"],["03","我的晨报","请在官网核验账号权限。","https://www.hehuaqing.com/morning/mine/","去官网验证"],["04","阅读记录","本机的阅读进度只保存在当前浏览器。","#study/recent","接着读"],["05","阅读隐私","了解官网如何处理阅读记录。",x.privacy,"查看隐私说明"],["06","本机书房","继续阅读这台设备上打开过的作品。","#study","回到我的书房"]].map(y).join(""))+c("还想再读一会儿？",a("#books","走进著作"),a("#essays","浏览文章")),team:()=>d("团队　／　协作与服务","团队工作台","团队协作、任务与服务安排，请在官网登录后按团队权限进入。",n(a(x.team,"进入官网工作台","btn")),b(41),!0,"本页只提供入口，不显示成员或客户资料。")+o("官网服务","按需进入。",[["01","我的客户","查看自己服务的客户档案与跟进记录。登录后进入。",x.clients,"在官网查看我的客户"],["02","学员列表","学员资料、本人记录与数字性格，仅向有权限的管理账号开放。",x.students,"在官网打开学员列表"],["03","数字性格","生日三角形与数字特征，登录并获授权后查看。",x.numbers,"在官网查看数字性格"]].map(y).join(""),"所有服务均在官网新标签页打开，能看到的内容由当前登录账号的权限决定。")+c("建立档案，记录变化，持续跟进。",a("#health","健康与服务"),a(x.home,"打开上医健康管理服务表"))};window.extraPage=t=>Object.hasOwn(k,t)?j+'<div class="extra wrap x-'+t+'">'+k[t]()+"</div>":""})();