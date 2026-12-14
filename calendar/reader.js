/* 每日一页 · public reader. The only data input is the published manifest. */
(() => {
  const escape = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const beijingToday=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  function updateStamp(root){
    const marker=root.querySelector('.cal-date em[data-latest]');
    if(marker)marker.textContent=marker.dataset.latest===beijingToday()?'今日':'最近一期'
  }
  const dayLink=d=>'#calendar/'+d;
  const archive='#calendar/archive';
  const dayLabel=d=>d.replaceAll('-',' · ');
  const bookList='https://www.hehuaqing.com/#books';
  // 和正式书架保持相同的目录地址。具体原文仍逐字沿用该期已核实的段落或日记地址。
  const dedicated=new Set(['lun-hui-zhi-yan-1','chuan-yue-shi-kong-de-ai','yuan-shang-ji-mo-de-cun-zhuang-v5']);
  const bookIndex=id=>dedicated.has(id)?'https://www.hehuaqing.com/books/'+id+'/':'https://www.hehuaqing.com/#book/'+encodeURIComponent(id);
  const standalone=window.HHQPageLocal;
  let controller;
  const rootURL=standalone?bookList:'#books';
  function collection(container,list){
    const opts=(title,values)=>'<option value="">'+title+'</option>'+[...new Set(values)].map(v=>'<option>'+escape(v)+'</option>').join('');
    container.innerHTML=`<div class="cal-box cal-archive"><div class="cal-head"><h1>往期台历</h1><a href="#calendar">返回每日一页　↗</a></div>
      <form aria-label="筛选台历">
      <label>年份<select name="year">${opts('全部年份',list.map(x=>x.year))}</select></label>
      <label>月份<select name="month">${opts('全部月份',Array.from({length:12},(_,i)=>(i+1)+'月'))}</select></label>
      <label>具体日期<input type="date" name="date"></label>
      <label>著作<select name="book">${opts('全部著作',list.map(x=>x.book))}</select></label>
      <label>主题<select name="topic">${opts('全部主题',list.map(x=>x.topic))}</select></label>
      <button type="reset">清除筛选</button></form>
      <p role="status"></p><div class="cal-grid"></div></div>`;
    const form=container.querySelector('form');
    function draw(){
      const f=Object.fromEntries(new FormData(form));
      const rows=list.filter(x=>Object.entries(f).every(([k,v])=>!v||v===(k==='month'?x.month+'月':x[k])));
      container.querySelector('[role=status]').textContent=rows.length?'共 '+rows.length+' 张':'没有符合条件的台历。可以换个日期，或清除筛选。';
      container.querySelector('.cal-grid').innerHTML=rows.map(x=>`<a href="${dayLink(x.date)}"><img width="540" height="720" loading="lazy" alt="${escape(x.alt)}" src="${x.thumb}"><time>${dayLabel(x.date)}</time><strong>《${escape(x.book)}》</strong><small>${escape(x.chapter)}　/　${escape(x.topic)}</small></a>`).join('');
    }
    form.oninput=draw;form.onchange=draw;form.onreset=()=>setTimeout(draw,0);form.onsubmit=e=>e.preventDefault();draw();
  }
  function display(root,data){
    const slot=location.hash.split('/')[1]||'';
    const list=data.entries;
    document.title=(slot==='archive'?'往期台历':'每日一页')+' · 何华清';
    if(slot==='archive')return collection(root,list);
    const i=slot?list.findIndex(x=>x.date===slot):0;
    const x=list[i];
    const nav=(row,text)=>row?`<a href="${dayLink(row.date)}">${text}</a>`:`<span aria-disabled="true">${text}</span>`;
    if(!x){root.innerHTML=`<div class="cal-box cal-empty"><h1>每日一页</h1><p>${slot?'这一天暂无公开台历。':'第一张台历正在准备。'}</p><a href="${slot?'#calendar':rootURL}">${slot?'看最近一期':'去著作书架'}　↗</a></div>`;return}
    const title=x.chapter.split(/·|　/).at(-1).trim(),name='何华清·每日一页_'+x.date+'_'+title;
    document.title=title+' · '+x.date+' · 何华清每日一页';
    const words=x.quote.includes('\n')?x.quote:x.quote.replace(/([。！？]”?)((?![”’])[^\n])/gu,'$1\n$2');
    const stamp=slot?'日期页':x.date===beijingToday()?'今日':'最近一期';
    const bookURL=bookIndex(x.bookId);
    root.innerHTML=`<article class="cal-box">
      <div class="cal-head"><h1>每日一页</h1><a href="${archive}">往期台历　↗</a></div>
      <div class="cal-spread">
        <button type="button" aria-label="放大台历" class="cal-print"><img fetchpriority="high" width="1080" height="1440" src="${x.share}" alt="${escape(x.alt)}"></button>
        <div class="cal-info">
          <div class="cal-date"><em${slot?'':' data-latest="'+escape(x.date)+'"'}>${stamp}</em><a href="${dayLink(x.date)}"><time datetime="${x.date}">${dayLabel(x.date)}</time></a><span>${x.weekday}　农历${x.lunar}</span></div>
          <h2>${escape(title)}</h2>
          <blockquote>${escape(words)}</blockquote>
          <p class="cal-by">何华清<a href="${bookURL}" target="_blank" rel="noopener noreferrer" style="display:inline">《${escape(x.book)}》</a>　${escape(x.chapter)}</p>
          <div class="cal-read"><a href="${escape(x.link)}" target="_blank" rel="noopener noreferrer">读原文　↗</a><a target="_blank" rel="noopener noreferrer" href="${bookURL}">打开这本书</a></div>
          <div class="cal-caption"><small>朋友圈配文</small><p>${escape(x.caption)}</p></div>
          <div class="cal-actions"><a data-save download="${escape(name)}.jpg" href="${x.share}">保存朋友圈图</a><button type="button" data-copy>复制配文</button></div>
          <div class="cal-extras"><button type="button" data-large>查看原图</button><a href="${x.hd}" download="${escape(name)}_高清.png" data-hd>下载高清 PNG</a></div>
          <div role="status" class="cal-msg"></div>
        </div>
      </div>
      <nav class="cal-turn">${nav(list[i+1],'←　上一页')}<a href="${rootURL}">浏览其他著作</a>${nav(list[i-1],'下一页　→')}</nav>
      <dialog class="cal-large"><div><span role="status" aria-live="polite"></span><button type="button" style="flex-shrink:0">关闭　×</button></div><img alt="${escape(x.alt)}"><div data-loading style="display:none;gap:20px;flex-wrap:wrap"><a data-fast href="${x.share}" download="${escape(name)}.jpg">先看朋友圈图</a><a data-retry href="${x.share}">重新加载</a></div><a href="${x.hd}" download="${escape(name)}_高清.png">下载高清 PNG</a></dialog>
    </article>`;
    const el=s=>root.querySelector(s),dialog=el('dialog'),say=m=>el('.cal-msg').textContent=m;
    const label=el('dialog [role=status]'),options=el('[data-loading]'),fast=el('[data-fast]'),retry=el('[data-retry]');
    let loadingImage=null,waiting;
    const dispose=()=>{
      clearTimeout(waiting);
      if(loadingImage){
        loadingImage.onload=loadingImage.onerror=null;
        loadingImage.removeAttribute('src');
        loadingImage=null;
      }
    };
    function large(src){
      dispose();
      const img=new Image(),kind=src===x.hd?'高清 PNG':src===x.original?'无损原图':'朋友圈图';
      loadingImage=img;
      img.alt=x.alt;img.style.display='none';
      el('dialog img').replaceWith(img);
      label.textContent='正在载入'+kind+'…';
      options.style.display='none';
      fast.style.display=src===x.share?'none':'inline-flex';
      retry.href=src;
      retry.onclick=e=>{e.preventDefault();large(src)};
      const fail=()=>{
        if(loadingImage!==img)return;
        clearTimeout(waiting);
        label.textContent=kind+'未能载入，请重试。';
        options.style.display='flex';
      };
      img.onerror=fail;
      img.onload=()=>{
        if(loadingImage!==img)return;
        if(img.naturalWidth!==(src===x.hd?2160:1080)||img.naturalHeight!==(src===x.hd?2880:1440))return fail();
        clearTimeout(waiting);
        img.style.removeProperty('display');
        options.style.display='none';
        label.textContent=kind+(src===x.hd?' ':'')+'已载入，长按图片保存';
      };
      waiting=setTimeout(()=>{
        if(loadingImage!==img)return;
        label.textContent=kind+'还在载入，可继续等待。';
        options.style.display='flex';
      },8000);
      img.src=src;
      if(!dialog.open)dialog.showModal();
    }
    fast.onclick=e=>{e.preventDefault();large(x.share)};
    dialog.addEventListener('close',()=>{if(!dialog.open)dispose()});
    el('dialog button').onclick=()=>dialog.close();
    el('.cal-print').onclick=el('[data-large]').onclick=()=>large(x.original);
    const phone=()=>matchMedia('(max-width:760px)').matches||/iPhone|iPad|Android|MicroMessenger/i.test(navigator.userAgent);
    el('[data-save]').onclick=e=>{if(phone()){e.preventDefault();large(x.share)}else say('如未开始下载，可点开原图另存。')};
    el('[data-hd]').onclick=e=>{if(phone()){e.preventDefault();large(x.hd)}};
    el('[data-copy]').onclick=async()=>{
      let copied=false;try{await navigator.clipboard.writeText(x.caption);copied=true}catch{}
      if(!copied){
        const s=getSelection(),r=document.createRange();r.selectNodeContents(el('.cal-caption p'));s.removeAllRanges();s.addRange(r);
        try{copied=document.execCommand('copy')}catch{}if(copied)s.removeAllRanges()
      }
      say(copied?'配文已复制。':'请长按已选中的配文，使用系统复制功能。')
    };
  }
  function unmount(){controller?.abort();controller=null}
  async function mount(root){
    unmount();controller=new AbortController();
    const signal=controller.signal;let last='',timer,loading=false;
    const refresh=async()=>{
      updateStamp(root);
      if(signal.aborted||loading||!root.isConnected)return;loading=true;
      try{
        const data=standalone||await fetch('/calendar/public.json',{signal,cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()});
        if(signal.aborted||!root.isConnected)return;
        const signature=standalone?'local':JSON.stringify(data);
        if(signature!==last){display(root,data);last=signature}
      }catch{
        if(!signal.aborted&&!last)root.innerHTML='<div class="cal-box cal-empty">台历暂时未能打开。<button type="button">重新加载</button></div>';
        const retry=root.querySelector('.cal-empty button');if(retry)retry.onclick=refresh;
      }finally{
        loading=false;clearTimeout(timer);
        if(!signal.aborted)timer=setTimeout(refresh,Math.min(60000,86400000-((Date.now()+8*3600000)%86400000)+500))
      }
    };
    signal.addEventListener('abort',()=>{clearTimeout(timer);root.querySelector('dialog[open]')?.close()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()},{signal});
    window.addEventListener('pageshow',refresh,{signal});
    await refresh()
  }
  window.HHQCalendar={mount,unmount};
  if(standalone){const render=()=>{scrollTo(0,0);mount(document.getElementById('hhq-calendar'))};addEventListener('hashchange',render);render()}
})();
