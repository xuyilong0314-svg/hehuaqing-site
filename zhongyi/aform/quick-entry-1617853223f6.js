import { e as birthDateFromParts, f as birthDateField, g as syncBirthDate$1, h as birthBadges$1, i as genderBadge$1, j as ageFromBirthDate$1, k as genderLabel$1, m as captureReturn, n as safeHealthRoute, d as authIssue, o as pendingReturn, q as clearReturn, t as birthSummary$1, u as caseIdentity$1, v as genderField$1, w as normalizeIdentity$1, x as normalizeGender$1, y as signupFields, s as sessionPersistence, z as temporarySessionNotice, B as profileFields, C as rememberReturn, D as syncBirthSummary$1, E as syncCaseIdentity$1, F as syncStudyField, G as profileFromForm, H as savePersonalProfile, I as authReturnUrl, J as signupProfileFromForm, K as ProfileError, r as readPersonalProfile, L as authCallback, l as loadAccountSdk, b as browserSessionStorage, p as publicApiFetch } from './quick-lib-8103d849605a.js';

// Keep compressed input in the File; never turn a camera original into a preview or a data URL.
const LONG_EDGE = 1600;
const invalidPhoto = () => Error('无法读取照片，请重新选择 JPG、PNG 或 WebP 图片。');
const oversized = () => Object.assign(Error('照片分辨率过高，请选用较小的照片。'),{code:'photo_resolution'});
const fit = (w, h, scale = Math.min(1, LONG_EDGE / Math.max(w,h))) =>
  [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];

// EXIF's orientation is applied by the browser. Only the fallback resize needs
// to know whether to swap its requested dimensions. Ignore all other metadata.
function swapsAxes(view, offset, end) {
  if (end-offset < 14 || view.getUint32(offset)!==0x45786966 || view.getUint16(offset+4)!==0) return false;
  const start = offset + 6, little = view.getUint16(start)===0x4949;
  if (view.getUint16(start+2, little)!==42) return false;
  let p = start + view.getUint32(start+4, little);
  if (p+2 > end) return false;
  const count = view.getUint16(p, little);
  p += 2;
  for (let i=0; i<count && p+12<=end; i++, p+=12) {
    if (view.getUint16(p,little)!==0x112 || view.getUint16(p+2,little)!==3 || view.getUint32(p+4,little)!==1) continue;
    const orientation = view.getUint16(p+8,little);
    return orientation>=5 && orientation<=8;
  }
  return false;
}

async function dimensions(file) {
  // Bound the header read even when a malformed file announces enormous dimensions.
  const head = file.slice(0, 512*1024);
  const buffer = head.arrayBuffer ? await head.arrayBuffer() : await new Response(head).arrayBuffer();
  const bytes = new Uint8Array(buffer), v = new DataView(buffer), n = bytes.length;
  if (n<12) throw invalidPhoto();
  if (v.getUint16(0)===0xffd8) {
    let swap = false, p = 2;
    while (p+4<=n && bytes[p]===0xff) {
      while (bytes[p]===0xff) p++;
      const kind = bytes[p++];
      if (kind===0xda || kind===0xd9 || p+2>n) break;
      const len = v.getUint16(p), end = p+len;
      if (len<2 || end>n) break;
      if (kind===0xe1 && swapsAxes(v,p+2,end)) swap = true;
      if (kind>=0xc0 && kind<=0xcf && ![0xc4,0xc8,0xcc].includes(kind) && len>=8)
        return {w:v.getUint16(p+5),h:v.getUint16(p+3),jpeg:true,swap};
      p = end;
    }
  }
  if (n>=24 && v.getUint32(0)===0x89504e47 && v.getUint32(12)===0x49484452)
    return {w:v.getUint32(16),h:v.getUint32(20)};
  if (n>=30 && v.getUint32(0)===0x52494646 && v.getUint32(8)===0x57454250) {
    switch (v.getUint32(12)) {
      case 0x56503858: return {w:1+(v.getUint32(24,true)&0xffffff),h:1+(v.getUint32(26,true)>>>8)}; // VP8X
      case 0x5650384c: return {w:1+(v.getUint16(21,true)&16383),h:1+((v.getUint32(21,true)>>>14)&16383)}; // VP8L
      case 0x56503820: return {w:v.getUint16(26,true)&16383,h:v.getUint16(28,true)&16383}; // VP8
    }
  }
  throw invalidPhoto();
}

async function drawPhoto(file, paint) {
  const {w,h,jpeg,swap} = await dimensions(file);
  if (!w || !h) throw invalidPhoto();
  if (w*h>80e6 || Math.max(w,h)>32768) throw oversized();
  const edge = Math.max(w,h);
  if (jpeg && edge>LONG_EDGE && typeof ImageDecoder==='function' && file.stream &&
      typeof VideoFrame==='function' && 'rotation' in VideoFrame.prototype) {
    // JPEG decoders commonly support native 1/8 scale steps. Ask for the
    // smallest step at or above our output, then finish the resize on canvas.
    const step = Math.ceil(8*LONG_EDGE/edge)/8;
    const [desiredWidth,desiredHeight] = fit(w,h,step);
    let decoder, frame;
    try {
      decoder = new ImageDecoder({type:'image/jpeg', data:file.stream(), desiredWidth, desiredHeight});
      ({image:frame} = await decoder.decode({frameIndex:0}));
      paint(frame,frame.displayWidth,frame.displayHeight);
      return;
    } catch { /* Older embedded engines may expose only some WebCodecs operations. */ }
    finally { frame?.close(); decoder?.close(); }
  }
  // An engine without scaled JPEG decode can allocate the entire source buffer.
  if (w*h>32e6) throw oversized();
  if (jpeg && edge>LONG_EDGE && typeof createImageBitmap==='function') {
    const [resizeWidth,resizeHeight] = swap ? fit(h,w) : fit(w,h);
    let bitmap;
    try {
      bitmap = await createImageBitmap(file,{imageOrientation:'from-image',resizeWidth,resizeHeight,resizeQuality:'high'});
      paint(bitmap,bitmap.width,bitmap.height);
      return;
    } catch { /* Fall back to the platform image element. */ }
    finally { bitmap?.close(); }
  }
  const image = new Image(), url = URL.createObjectURL(file);
  try {
    await new Promise((resolve,reject)=>{
      image.onload=resolve;
      image.onerror=()=>reject(invalidPhoto());
      image.src=url;
    });
    paint(image,image.naturalWidth,image.naturalHeight);
  } finally {
    image.onload=image.onerror=null;
    image.removeAttribute('src');
    URL.revokeObjectURL(url);
  }
}

async function preparePhoto(file) {
  const canvas = document.createElement('canvas');
  try {
    await drawPhoto(file,(source,w,h)=>{
      if (!w || !h) throw invalidPhoto();
      [canvas.width,canvas.height] = fit(w,h);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw invalidPhoto();
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(source,0,0,canvas.width,canvas.height);
    });
    const encode = quality => new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    const jpeg = await encode(.88);
    if (!jpeg?.size) throw invalidPhoto();
    if (jpeg.size>480*1024) {
      const smaller = await encode(.78);
      if (smaller?.size && smaller.size<jpeg.size) return smaller;
    }
    return jpeg;
  } finally { canvas.width=canvas.height=0; }
}

// The WebView can be rebuilt by the host while the system picker is open.
// A ticket is only a short-lived hint. The signed-in account, current ownership,
// consent, and currently available stages are all checked again on return.
const inWechat = /MicroMessenger/i.test(globalThis.navigator?.userAgent || '');
const key = 'hhq-photo-resume-v1';
const ttl = 5 * 60 * 1000;
function read(storage) {
  try { return JSON.parse(globalThis[storage].getItem(key)); } catch { return null; }
}
function write(storage,ticket) {
  try {
    if (ticket) globalThis[storage].setItem(key,JSON.stringify(ticket));
    else globalThis[storage].removeItem(key);
  } catch { /* The picker must work in private browsing too. */ }
}
function valid(t) {
  const age = Date.now()-t?.at;
  return age>=0 && age<ttl && /^[a-f0-9]{32}$/.test(t.nonce) &&
    /^[a-f0-9]{64}$/.test(t.binding) && /^d[1-9]\d{0,4}$/.test(t.stage) &&
    ['picker','selected','preparing','uploading','confirming'].includes(t.phase);
}
function current(storage) {
  const t=read(storage);
  if(valid(t))return t;
  if(t)write(storage,null);
  return null;
}
function hex(buffer) {return Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');}
async function binding(nonce,viewer,id,stage) {
  const bytes=new TextEncoder().encode(JSON.stringify([nonce,viewer,id,stage]));
  return hex(await crypto.subtle.digest('SHA-256',bytes));
}
async function prepareReturn(viewer,c,stage) {
  if(!inWechat || !viewer || c?.owner_id!==viewer || !c.consent_photo)return null;
  try {
    const nonce=hex(crypto.getRandomValues(new Uint8Array(16)));
    return {nonce,stage,binding:await binding(nonce,viewer,c.id,stage)};
  } catch {return null;}
}
function rememberPicker(scope,phase='picker'){
  if(!scope)return;
  const ticket={...scope,at:Date.now(),phase};
  write('sessionStorage',ticket);
  write('localStorage',ticket);
}
function forgetPicker(scope){
  if(!scope)return;
  try{if(sessionStorage.getItem(key+'-once')===scope.nonce)sessionStorage.removeItem(key+'-once');}catch{}
  for(const storage of ['sessionStorage','localStorage']){
    if(read(storage)?.nonce===scope.nonce)write(storage,null);
  }
}
function clearMyPicker(){
  forgetPicker(current('sessionStorage'));
}
async function matchPicker(viewer,cases,route,hasStage){
  if(!inWechat || !viewer)return null;
  const explicit=route==='/resume-photo';
  const inTab=current('sessionStorage'), shared=current('localStorage');
  const ticket=inTab||shared;
  if(!ticket)return null;
  const entry=['/','/home','/resume-photo'].includes(route);
  if(!entry && !/^\/case\/[a-zA-Z0-9_-]+(?:\?stage=d\d+)?$/.test(route))return null;
  // New tabs may only enter a different route after an explicit "continue".
  if(entry && !explicit && !inTab)return null;
  try {
    for(const c of cases){
      if(c.owner_id!==viewer || c.deleted_at || !c.consent_photo)continue;
      const destination='/case/'+c.id+'?stage='+ticket.stage;
      if(!entry && destination!==route && '/case/'+c.id!==route)continue;
      if(await binding(ticket.nonce,viewer,c.id,ticket.stage)!==ticket.binding)continue;
      if(hasStage(c,ticket.stage)&&valid(ticket))return {destination,ticket};
      break;
    }
  } catch { /* A failed match can never grant access or fabricate a record. */ }
  if(inTab || explicit)forgetPicker(ticket);
  return null;
}
function showReturn(ticket,count) {
  const section=document.querySelector('#observation-form .upload');
  if(!section)return;
  forgetPicker(ticket);
  for(let d=section.closest('details');d;d=d.parentElement?.closest('details'))d.open=true;
  const message=document.createElement('div');
  message.id='photo-reopened';
  message.className='notice';
  message.setAttribute('role','status');
  const step={picker:'选择照片时',selected:'选好照片后',preparing:'处理照片时',uploading:'上传时',confirming:'确认保存时'}[ticket.phase];
  message.textContent=step+'页面重新打开，已回到原记录。'+(count?'本次已保存 '+count+' 张，请先核对，只补选缺少的照片。':'本次还没有已保存的照片，请重新选一张或直接拍摄。');
  const grid=section.parentElement.querySelector('.photo-grid');
  (grid||section).before(message);
  requestAnimationFrame(()=>{if(message.isConnected)message.scrollIntoView({block:'center',behavior:'instant'});});
}

function offerReturn(root){
  const ticket=current('localStorage');
  if(!ticket || current('sessionStorage') || root.querySelector('#photo-continue'))return;
  const main=root.querySelector('main');
  if(!main)return;
  const note=document.createElement('div');
  note.id='photo-continue';note.className='notice';
  note.innerHTML='刚才的操作可能中断了。 <a class="btn tiny secondary" href="./#/resume-photo">继续核对</a> <button type="button" class="text-btn">关闭</button>';
  // This destination needs a fresh server list to re-check ownership and consent.
  note.querySelector('a').addEventListener('click',event=>{
    event.preventDefault();event.stopPropagation();
    if(!valid(ticket)||current('localStorage')?.nonce!==ticket.nonce){note.remove();return;}
    const dest=new URL('./',location.href);dest.searchParams.set('continue','photo');
    dest.hash='/resume-photo';location.replace(dest.href);
  });
  note.querySelector('button').onclick=()=>{forgetPicker(ticket);note.remove();};
  main.prepend(note);
  setTimeout(()=>note.remove(),Math.max(0,ticket.at+ttl-Date.now()));
}

const STAGES$4 = [1,3,7,14,21];
const ITEMS$5 = [['spirit','精神'],['sleep','睡眠'],['appetite','食欲'],['bowel','排便'],['mood','情绪']];
const PRODUCTS$3=['人参双茅饮','人参葛根饮','黄精枸杞饮','陈皮四季饮','康美铁玛','灵芝孢子油','睡眠兽'];
const NEEDS$3=['日常养护，保持状态','近期劳累，希望恢复','有具体困扰，希望改善'];
const FEELINGS$3=['精神不足','睡眠不稳','食欲变化','排便不畅','情绪波动','体力下降'];
const esc$a=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const today$5=(date=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
const addDays$3=(date,n)=>{const [y,m,d]=date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);};
const dayNumber$3=(date,now=today$5())=>Math.round((Date.parse(now+'T00:00:00Z')-Date.parse(date+'T00:00:00Z'))/86400000)+1;
const stageName$3=s=>s==='extra'?'补充记录':s==='d1'?'首次观察':`第 ${s.slice(1)} 天`;
const validStage$3=s=>/^d[1-9]\d{0,4}$/.test(s||'')&&(STAGES$4.includes(Number(s.slice(1)))||(Number(s.slice(1))>21&&Number(s.slice(1))<=36500&&Number(s.slice(1))%7===0));
const validDate$3=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
function firstPlanDates$3(c,stage,plan){
 const startDate=c?.progress?.actual_started_on;
 return stage==='d1'&&validDate$3(startDate)&&plan?.manualDateAnchor!==startDate?{startDate,endDate:addDays$3(startDate,6)}:null;
}
const keepsFollowupSchedule$3=data=>data?.entrySource==='paper'&&data.schedulePolicy==='keep';
function schedulingActualDate$3(record){
 const date=keepsFollowupSchedule$3(record?.data)?record.data.scheduleAnchor:record?.actual_date;
 return validDate$3(date)?date:null;
}
function preserveFollowupSchedule$3(data,existing){
 const prior=existing?.status==='submitted'?existing:null;
 const previous=prior?.data||{};
 return {...data,scheduleAnchor:schedulingActualDate$3(prior),nextDate:previous.nextDate||'',
  nextDateSetAt:previous.nextDateSetAt||null,nextDateSource:previous.nextDateSource||null,nextService:previous.nextService||''};
}
function stageDays$3(c,observations=[]){
 const last=Math.max(21,Number(c?.progress?.last_day)||21,...observations.filter(o=>o.case_id===c?.id&&validStage$3(o.stage)).map(o=>Number(o.stage.slice(1))));
 return [...STAGES$4,...Array.from({length:Math.max(0,Math.floor((Math.min(last,36500)-21)/7))},(_,i)=>28+i*7)];
}
function caseStageActivity$3(c,observations=[],photos=[]){
 const statuses=new Map(),counts=new Map();
 for(const o of observations){
  if(o.case_id!==c.id||!o.id)continue;
  if(o.status==='submitted'||(o.status==='draft'&&!statuses.has(o.stage)))statuses.set(o.stage,o.status);
 }
 let photoCount=0;
 for(const photo of photos){
  if(photo.case_id!==c.id||!photo.id)continue;
  counts.set(photo.stage,(counts.get(photo.stage)||0)+1);
  photoCount++;
 }
 const stages=stageDays$3(c,observations).map(day=>{
  const stage='d'+day;
  return {day,stage,status:statuses.get(stage)||'',photoCount:counts.get(stage)||0};
 });
 return {stages,photoCount,submitted:stages.filter(item=>item.status==='submitted').length,drafts:stages.filter(item=>item.status==='draft').length};
}
function caseActivityText$3({submitted,drafts,photoCount}){
 return [submitted?'已提交 '+submitted+' 次':'',drafts?'待提交草稿 '+drafts+' 份':'',photoCount?'照片已保存 '+photoCount+' 张':''].filter(Boolean).join(' · ')||'尚未保存观察';
}
function stageRecord$3(c,observations,day){return observations.filter(o=>o.case_id===c.id&&o.stage==='d'+day&&o.status==='submitted').sort((a,b)=>String(b.updated_at||b.actual_date||'').localeCompare(String(a.updated_at||a.actual_date||'')))[0]||null;}
function stageSchedule$3(c,observations=[]){
 const dates={},days=stageDays$3(c,observations);
 days.forEach((day,i)=>{
  const prior=i?stageRecord$3(c,observations,days[i-1]):null,override=c.progress?.dates?.['d'+day];
  const agreed=validDate$3(prior?.data?.nextDate)?prior.data.nextDate:null;
  const useAgreed=agreed&&(!override||String(prior.data.nextDateSetAt||'')>String(override.updated_at||''));
  dates['d'+day]=useAgreed?agreed:validDate$3(override?.date)?override.date:agreed|| (i?addDays$3(schedulingActualDate$3(prior)||dates['d'+days[i-1]],day-days[i-1]):c.created_on);
 });
 return dates;
}
function stageDateInfo$3(c,day,observations=[],responses=[]){
 const own=responses.filter(r=>r.case_id===c.id&&r.stage==='d'+day).sort((a,b)=>String(b.submitted_at).localeCompare(String(a.submitted_at)))[0],record=stageRecord$3(c,observations,day);
 return {actual:own?.actual_date||record?.actual_date||'',source:own?'客户记录':record?'上医记录':'',planned:stageSchedule$3(c,observations)['d'+day],original:(day>21?c.progress?.history?.find(h=>h.action==='extend'&&h.stage==='d'+day)?.date:null)||addDays$3(c.created_on,day-1),completed:Boolean(record)};
}
function nextFollow$3(c,observations=[]){
 const days=stageDays$3(c,observations),lastDone=Math.max(0,...days.filter(n=>stageRecord$3(c,observations,n))),pending=days.find(n=>n>lastDone&&!stageRecord$3(c,observations,n));
 if(pending)return {day:pending,date:stageSchedule$3(c,observations)['d'+pending],state:c.progress?.state||'active'};
 const final=stageRecord$3(c,observations,days.at(-1));
 return validDate$3(final?.data?.nextDate)&&final.data.nextService!=='结束本阶段'?{day:days.at(-1),date:final.data.nextDate,continuing:true,state:c.progress?.state||'active'}:null;
}
function extensionReady$3(c,observations=[]){return Boolean(stageRecord$3(c,observations,stageDays$3(c,observations).at(-1)));}

function csv$3(rows){return '\ufeff'+rows.map(r=>r.map(v=>{let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');}
const canTeach$3=c=>c.consent_teaching===true;
// Stored plans, observations and follow-up state use JSON data.
function cloneRecordData$3(value){
 return typeof globalThis.structuredClone==='function' ? globalThis.structuredClone(value) : JSON.parse(JSON.stringify(value));
}
function cleanImageType$3(file){if(/\.hei[cf]$/i.test(file.name)||/hei[cf]/i.test(file.type))throw Error('请先将 HEIC 照片转换为 JPG，再上传。');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('支持 JPG、PNG、WebP 图片。');if(file.size>10*1024*1024)throw Error('单张照片请小于 10MB。');return true;}
// Mirrors the server rule for the isolated demonstration and date-rule tests.
function applyActualFollowup$3(c,observations,record,existing=null,stamp=new Date().toISOString()){
 if(record.status!=='submitted'||!validStage$3(record.stage))return {record,progress:c.progress};
 if(keepsFollowupSchedule$3(record.data))return {record:{...record,data:preserveFollowupSchedule$3(record.data,existing)},progress:c.progress};
 const day=Number(record.stage.slice(1)),days=stageDays$3(c,observations);
 if(observations.some(o=>o.case_id===c.id&&o.id!==record.id&&o.status==='submitted'&&validStage$3(o.stage)&&Number(o.stage.slice(1))>day))return {record,progress:c.progress};
 const before=stageSchedule$3(c,observations),next=days.find(n=>n>day);
 const anchor=(existing?.status==='submitted'?schedulingActualDate$3(existing):null)||before[record.stage];
 let delta=Math.round((Date.parse(record.actual_date)-Date.parse(anchor))/86400000);
 const explicit=record.data?.nextDateSetAt&&record.data.nextDateSetAt!==existing?.data?.nextDateSetAt;
 if(!explicit&&firstPlanDates$3(c,record.stage))return {record,progress:c.progress};
 if(explicit&&next&&validDate$3(record.data.nextDate))delta=Math.round((Date.parse(record.data.nextDate)-Date.parse(before['d'+next]))/86400000);
 if(!delta||!Number.isFinite(delta))return {record,progress:c.progress};
 const progress=cloneRecordData$3(c.progress||{case_id:c.id,last_day:21,state:'active',dates:{},history:[],version:0}),saved=cloneRecordData$3(record);
 for(const n of days)if(n>day&&!stageRecord$3(c,observations,n))progress.dates['d'+n]={date:addDays$3(before['d'+n],delta),updated_at:stamp};
 if(next)saved.data={...saved.data,nextDate:addDays$3(before['d'+next],delta),nextDateSetAt:stamp,nextDateSource:explicit?'agreed':'actual_followup'};
 else if(!explicit&&validDate$3(saved.data?.nextDate))saved.data={...saved.data,nextDate:addDays$3(saved.data.nextDate,delta),nextDateSetAt:stamp,nextDateSource:'actual_followup'};
 progress.version++;progress.updated_at=stamp;progress.history.push({action:'actual',stage:saved.stage,date:saved.actual_date,state:progress.state,shift:true,note:explicit?'按本次明确约定调整后续日期':'按实际回访日期调整后续未完成节点',at:stamp,before,days_changed:delta});
 return {record:saved,progress};
}

const STAGES$3=['d1','d3','d7','d14','d21'];
const ITEMS$4=[['spirit','精神'],['sleep','睡眠'],['appetite','食欲'],['bowel','排便'],['mood','情绪']];
const ACTIONS$1=[['diet','饮食有节'],['movement','运动有度'],['emotion','情志有恒'],['rest','起居有常']];
const ACTION_VALUES=['已落实','部分落实','未落实','尚未约定'];
const esc$9=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const stageLabel=s=>s==='d1'?'第 1 天 · 首次自评':validStage$3(s)?'第 '+s.slice(1)+' 天 · 回访自评':'客户自评';
const today$4=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const validToken$1=t=>/^[a-f0-9]{64}$/.test(t||'');
function readPayload(form,stage){
 const f=new FormData(form),ratings={},actions={};
 for(const [k,label] of ITEMS$4){const v=f.get(k);if(v===null)throw Error('请为“'+label+'”选择分数，或选择暂不评价。');if(v!=='none'&&!/^[1-5]$/.test(v))throw Error('请重新选择评分。');ratings[k]=v==='none'?null:Number(v);}
 if(stage!=='d1')for(const [k] of ACTIONS$1){const v=f.get('action_'+k);if(v!==null){if(!ACTION_VALUES.includes(v))throw Error('请重新选择行动情况。');actions[k]=v;}}
 if(!f.has('consent'))throw Error('请确认这是您本人的反馈，并同意用于本次服务记录。');
 const quote=String(f.get('quote')||'').trim();if(quote.length>2000)throw Error('补充感受请控制在 2000 字以内。');
 const actual_date=String(f.get('actual_date')||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(actual_date)||actual_date>today$4())throw Error('请选择今天或之前的实际记录日期。');
 return {ratings,actions,quote,actual_date,consent:true};
}
function userError(error){
 const message=String(error?.message||'');
 if(/self_link_(unavailable|not_allowed)/.test(message))return '这条自评链接已失效，请联系上医重新发送。';
 if(/self_invalid/.test(message))return '有内容尚未填完整或日期不正确，请检查后重新提交。';
 if(/timeout|network|fetch|load failed|连接|超时/i.test(message)||error?.name==='TimeoutError')return '网络暂未确认提交结果，已填写内容仍在。请点“重试提交”，不会重复保存。';
 return '暂未确认提交结果，已填写内容仍在。请重试或联系上医。';
}

function requestUUID(cryptoObject=crypto){
 if(cryptoObject.randomUUID)return cryptoObject.randomUUID();
 const bytes=cryptoObject.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const h=[...bytes].map(n=>n.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}

const currentChecks = new WeakMap();

function hasScoreboardAccess(access) {
  return access?.status === 200 && (
    access.admin === true || access.canCreate === true ||
    (Array.isArray(access.rooms) && access.rooms.length > 0)
  );
}

async function mountScoreboardEntries(db, root, stillCurrent) {
  const links = [...root.querySelectorAll("[data-scoreboard-access]")];
  if (!links.length) return;
  const check = {};
  currentChecks.set(root, check);
  for (const link of links) {
    link.hidden = true;
    link.style.display = "none";
  }
  try {
    let query = db.rpc("longhubang_call", {action: "access", payload: {}});
    if (typeof AbortSignal.timeout === "function") {
      query = query.abortSignal(AbortSignal.timeout(8000));
    }
    const {data, error} = await query;
    if (error || !hasScoreboardAccess(data) || currentChecks.get(root) !== check || !stillCurrent()) return;
    for (const link of links) {
      if (link.isConnected && (link.dataset.scoreboardAccess !== "admin" || data.admin === true)) {
        link.hidden = false;
        link.style.removeProperty("display");
      }
    }
  } catch {
    // Account and health records still work if the scoring service is unavailable.
  }
}

function messageFor(field) {
  if (field.validity.customError) return field.validationMessage;
  if (!field.validity.valueMissing) return '请检查此项的格式或填写范围。';
  const birthParts = {year:'出生年份', month:'出生月份', day:'出生日'};
  const part = birthParts[field.dataset.birthPart];
  if (part) return (field.tagName === 'SELECT' ? '请选择' : '请填写') + part + '。';
  if (field.type === 'checkbox') return '请勾选此项。';
  if (field.type === 'radio' || field.tagName === 'SELECT') return '请选择一项。';
  return '请填写此项。';
}

function fieldAnchor(field) {
  return field.closest('[data-birth-date]') ||
    (field.type === 'radio' && field.closest('.paper-choice')) ||
    field.closest('label, .password-control') || field;
}

function installFormValidation(root = document) {
  const active = new WeakMap();
  let hintNumber = 0;

  const clear = form => {
    const entry = active.get(form);
    if (!entry) return;
    const {field, hint, marked, originalInvalid} = entry;
    marked.classList.remove('field-needs-attention');
    if (originalInvalid === null) field.removeAttribute('aria-invalid');
    else field.setAttribute('aria-invalid', originalInvalid);
    const ids = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== hint.id);
    if (ids.length) field.setAttribute('aria-describedby', ids.join(' '));
    else field.removeAttribute('aria-describedby');
    hint.remove();
    active.delete(form);
  };

  root.addEventListener('invalid', event => {
    const field = event.target;
    const form = field.form;
    if (!form || !field.willValidate) return;
    // The browser still rejects the submission; the page supplies the focus and message.
    event.preventDefault();
    const first = Array.from(form.elements).find(control => control.willValidate && !control.validity.valid);
    if (first !== field) return;

    clear(form);
    for (let details = field.closest('details'); details; details = details.parentElement?.closest('details')) {
      details.open = true;
    }
    const anchor = fieldAnchor(field);
    const marked = field.type === 'radio' ? anchor : field;
    const hint = field.ownerDocument.createElement('span');
    hint.id = 'field-validation-' + ++hintNumber;
    hint.className = 'field-validation-hint';
    hint.setAttribute('role', 'alert');
    hint.textContent = messageFor(field);
    anchor.after(hint);
    active.set(form, {field, hint, marked, originalInvalid:field.getAttribute('aria-invalid')});
    const previousHint = field.getAttribute('aria-describedby');
    field.setAttribute('aria-describedby', previousHint ? previousHint + ' ' + hint.id : hint.id);
    field.setAttribute('aria-invalid', 'true');
    marked.classList.add('field-needs-attention');
    field.focus({preventScroll:true});
    anchor.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
  }, true);

  const clearAfterEdit = event => {
    const form = event.target.form;
    if (!form || !active.has(form)) return;
    // Allow compound inputs such as the birthday controls to update validity first.
    queueMicrotask(() => {
      const field = active.get(form)?.field;
      if (field?.validity.valid) clear(form);
    });
  };
  root.addEventListener('input', clearAfterEdit);
  root.addEventListener('change', clearAfterEdit);
}

// These are two addresses for the same private Supabase project.
const PHOTO_ORIGINS = [
  'https://mdwbtgjyrdqfwupvadir.storage.supabase.co',
  'https://mdwbtgjyrdqfwupvadir.supabase.co'
];
const bucket = 'case-photos';
const uuid = '[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}';
const pathPattern = new RegExp('^' + uuid + '/' + uuid + '\\.jpg$');
const networkMessage = /Load failed|Failed to fetch|NetworkError|network request|connection.*failed/i;
const transientCodes = new Set(['photo_network', 'photo_timeout', 'photo_service', 'photo_unconfirmed']);
const retryLimitMs = 10000;

const photoFailure = (code, status = 0) => Object.assign(new Error(code), {code, status});
function checkSignal(signal) {
  if (signal?.aborted) throw new DOMException('上传已停止', 'AbortError');
}
function canRetry(error) {
  return transientCodes.has(error?.code) || networkMessage.test(error?.message || '');
}
function waitForRetry(ms, signal) {
  checkSignal(signal);
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new DOMException('上传已停止', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop);
      resolve();
    }, ms);
    signal?.addEventListener('abort', stop, {once:true});
  });
}

function photoUploadMessage(error, item) {
  const {code, name} = error || {};
  const status = Number(error?.status || error?.statusCode) || 0;
  const message = String(error?.message || '');
  if (name === 'AbortError' || code === 'photo_account_changed') return '账号或页面已变化，上传已停止。请确认登录账号后重新打开档案。';
  if (status === 401 || code === 'photo_login_required') return '登录状态需要重新确认。请先保留本页填写内容，再重新登录。';
  if (status === 403 || /row.level|permission|Unauthorized/i.test(message)) return '当前账号没有保存这张照片的权限，请确认是自己的客户档案且已取得照片保存授权。';
  if (status === 413 || code === 'photo_too_large') return '这张照片较大，请选择较小的照片后重试。';
  if (code === 'photo_mismatch') return '云端照片与本次文件不一致。请移出这张待传照片，再重新选择。';
  if (code === 'photo_rate_limited' || status === 429) return '照片服务正在限制请求频率。请保留本页，稍后再点「重试未成功照片」。';
  if (code === 'photo_resolution') return '照片分辨率超过当前设备的处理能力，请选择一张较小的照片。';
  if (item?.failedPhase === 'preparing') return '手机未能处理这张照片。请移出这张照片，再从相册选取可打开的 JPG、PNG 或 WebP。';
  if (item?.failedPhase === 'confirming' && canRetry(error)) return '照片已传到存储，档案还没确认保存。请保留本页，重试会接着确认。';
  if (code === 'photo_timeout') return '照片传输超时，尚未确认保存。请保留本页，连接恢复后重试。';
  if (code === 'photo_service' || status >= 500) return '照片服务暂时异常。照片仍保留在本页，请稍后重试。';
  if (code === 'photo_network' || networkMessage.test(message)) return '照片连接中断，尚未确认保存。请保留本页，切换 Wi-Fi 或移动数据后重试。';
  if (code === 'photo_unconfirmed') return '照片可能已送达。请保留本页，重试时会核对同一张照片。';
  return '照片尚未保存。请保留本页重试。若仍失败，请复制排查信息。';
}

function retryAfterMs(value) {
  if (!value) return 0;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  return Math.max(0, Date.parse(value) - Date.now()) || 0;
}

function xhrPhotoRequest(url, {method = 'GET', headers = {}, body, signal, onProgress, timeout = 45000, binary = false} = {}, factory = () => new XMLHttpRequest()) {
  return new Promise((resolve, reject) => {
    checkSignal(signal);
    const xhr = factory();
    let settled = false;
    const finish = (error, response) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener('abort', abort);
      xhr.onload = xhr.onerror = xhr.ontimeout = xhr.onabort = null;
      if (xhr.upload) xhr.upload.onprogress = null;
      if (error) reject(error);
      else resolve(response);
    };
    const abort = () => {
      xhr.abort();
      finish(new DOMException('上传已停止', 'AbortError'));
    };
    xhr.open(method, url, true);
    xhr.timeout = timeout;
    xhr.withCredentials = false;
    xhr.responseType = binary ? 'arraybuffer' : 'text';
    for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value);
    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = event => {
        if (event.lengthComputable && !settled) onProgress(event.loaded, event.total);
      };
    }
    xhr.onload = () => {
      if (!xhr.status) {
        finish(photoFailure('photo_network'));
        return;
      }
      let data = xhr.response;
      if (!binary || xhr.status >= 400) {
        try {
          data = JSON.parse(binary ? new TextDecoder().decode(data) : xhr.responseText);
        } catch {
          data = null;
        }
      }
      const response = {status:xhr.status, data};
      const retryHeader = (xhr.getAllResponseHeaders?.() || '').match(/^retry-after:\s*([^\r\n]+)/im)?.[1];
      if (retryHeader) response.retryAfterMs = retryAfterMs(retryHeader.trim());
      finish(null, response);
    };
    xhr.onerror = () => finish(photoFailure('photo_network'));
    xhr.ontimeout = () => { xhr.abort(); finish(photoFailure('photo_timeout')); };
    xhr.onabort = () => finish(signal?.aborted ? new DOMException('上传已停止', 'AbortError') : photoFailure('photo_timeout'));
    signal?.addEventListener('abort', abort, {once:true});
    if (signal?.aborted) {
      abort();
      return;
    }
    try {
      xhr.send(body ?? null);
    } catch {
      finish(photoFailure('photo_network'));
    }
  });
}

const accepted = response => response.status >= 200 && response.status < 300;
function duplicate(response) {
  return response.status === 409 ||
    ['Duplicate', 'ResourceAlreadyExists', 'KeyAlreadyExists', 'already_exists'].includes(response.data?.code) ||
    /already exists/i.test(response.data?.message || '');
}
function missingObject(response) {
  return ['NoSuchKey', 'not_found', 'ObjectNotFound'].includes(response.data?.code) ||
    (response.status === 404 && !response.data?.code) ||
    (response.status === 400 && /^(object|key) not found$/i.test(response.data?.message || ''));
}
function statusError(response) {
  const legacyStatus = Number(response.data?.statusCode || response.data?.httpStatusCode);
  const status = response.status === 400 && legacyStatus >= 400 && legacyStatus <= 599 ? legacyStatus : response.status;
  const rateLimited = status === 429 || ['SlowDown', 'RateLimitExceeded', 'TooManyRequests'].includes(response.data?.code);
  let code = 'photo_rejected';
  if (rateLimited) code = 'photo_rate_limited';
  else if (status === 408) code = 'photo_timeout';
  else if (status >= 500 && status !== 507) code = 'photo_service';
  const error = photoFailure(code, status);
  error.httpStatus = response.status;
  error.retryAfterMs = response.retryAfterMs || 0;
  return error;
}
function rememberFailure(item, operation, error) {
  item.transferErrors = [
    ...(item.transferErrors || []).slice(-5),
    {operation, connection:item.connection, code:error.code || 'photo_unknown', http:error.httpStatus || error.status || 0}
  ];
}

// POST's create-only path is stable for every retry. A transient read failure
// can leave the object status unknown; it cannot turn the next POST into an overwrite.
async function transferPhoto({
  db, key, item, expectedUserId, signal, phase = () => {}, progress = () => {},
  request = xhrPhotoRequest, wait = waitForRetry
}) {
  if (!pathPattern.test(item.path) || !key?.startsWith('sb_publishable_') || !item.blob?.size) throw photoFailure('photo_invalid_input');
  if (item.blob.size > 10 * 1024 * 1024) throw photoFailure('photo_too_large');
  checkSignal(signal);
  phase('connecting');
  if (item.retryAt > Date.now()) throw photoFailure('photo_rate_limited');
  const result = await db.auth.getSession();
  checkSignal(signal);
  if (result.error) throw result.error;
  const session = result.data?.session;
  if (!session?.access_token) throw photoFailure('photo_login_required');
  if (!expectedUserId || session.user?.id !== expectedUserId) throw photoFailure('photo_account_changed');

  const headers = {apikey:key, Authorization:'Bearer ' + session.access_token};
  const objectPath = '/storage/v1/object/' + bucket + '/' + item.path;
  const verify = async origin => {
    phase('checking');
    const response = await request(origin + '/storage/v1/object/authenticated/' + bucket + '/' + item.path, {
      headers, signal, binary:true, timeout:12000
    });
    checkSignal(signal);
    if (missingObject(response)) return false;
    if (!accepted(response)) throw statusError(response);
    const received = new Uint8Array(response.data);
    const expected = new Uint8Array(await item.blob.arrayBuffer());
    checkSignal(signal);
    if (received.length !== expected.length || received.some((byte, index) => byte !== expected[index])) {
      throw photoFailure('photo_mismatch');
    }
    return true;
  };

  const started = Date.now();
  let originIndex = 0;
  let rateRetried = false;
  for (let attempt = 0; attempt < 3; attempt++) {
    checkSignal(signal);
    const origin = PHOTO_ORIGINS[originIndex];
    item.connection = originIndex ? 'alternate' : 'direct';
    let operation = 'read';
    try {
      if (item.uploadAttempted) {
        try {
          if (await verify(origin)) return;
        } catch (error) {
          if (!canRetry(error)) throw error;
          rememberFailure(item, 'read', error);
        }
      }
      operation = 'write';
      item.progress = null;
      item.uploadAttempted = true;
      phase(originIndex ? 'reconnecting' : 'uploading');
      const response = await request(origin + objectPath, {
        method:'POST', headers:{...headers, 'Content-Type':'image/jpeg', 'x-upsert':'false'},
        body:item.blob, signal, timeout:45000,
        onProgress:(loaded, total) => {
          const percent = Math.min(100, Math.floor(loaded / total * 100));
          if (percent !== item.progress) {
            item.progress = percent;
            progress();
          }
        }
      });
      checkSignal(signal);
      if (accepted(response) && response.data?.Key === bucket + '/' + item.path) return;
      if (accepted(response) || duplicate(response)) {
        operation = 'read';
        if (await verify(origin)) return;
        throw photoFailure('photo_unconfirmed');
      }
      throw statusError(response);
    } catch (error) {
      checkSignal(signal);
      rememberFailure(item, operation, error);
      const rateLimited = error.code === 'photo_rate_limited';
      if (!rateLimited && !canRetry(error)) throw error;
      const baseDelay = rateLimited ? 2400 : error.code === 'photo_service' ? 700 : 0;
      const jitter = Math.round(Math.random() * 450);
      const delay = Math.max(error.retryAfterMs || 0, (baseDelay || (attempt ? 750 : 0)) * (attempt + 1) + jitter);
      if (rateLimited) item.retryAt = Date.now() + delay;
      if (attempt === 2 || (attempt === 1 && Date.now() - started >= 55000) ||
          delay > retryLimitMs || (rateLimited && rateRetried)) throw error;
      if (rateLimited) rateRetried = true;
      else originIndex = 1 - originIndex;
      phase('retrying');
      await wait(delay, signal);
    }
  }
}

async function photoRecordRequest(query, signal) {
  checkSignal(signal);
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, 30000);
  signal?.addEventListener('abort', abort, {once:true});
  let result;
  try {
    result = await query.abortSignal(controller.signal);
  } catch (error) {
    if (!controller.signal.aborted) throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
  checkSignal(signal);
  if (controller.signal.aborted) throw photoFailure('photo_timeout');
  if (result.error && result.status === 0) throw photoFailure('photo_network');
  return result;
}

function photoRecordData(result) {
  if (!result.error) return result.data;
  const error = statusError({status:result.status || 0, data:result.error});
  if (error.code === 'photo_rejected' && /^[\w]{1,20}$/.test(result.error.code || '')) error.code = result.error.code;
  throw error;
}

async function savePhotoRecord({db, item, signal, wait = waitForRetry}) {
  const find = async () => photoRecordData(await photoRecordRequest(
    db.from('photos').select('*').eq('id', item.id).maybeSingle(), signal
  ));
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let saved = item.metadataAttempted ? await find() : null;
      if (!saved) {
        item.metadataAttempted = true;
        const result = await photoRecordRequest(
          db.from('photos').insert({...item.metadata, storage_path:item.path}).select().single(), signal
        );
        saved = result.error?.code === '23505' ? await find() : photoRecordData(result);
      }
      if (!saved) throw photoFailure('photo_unconfirmed');
      if (saved.id !== item.id || saved.storage_path !== item.path ||
          saved.case_id !== item.metadata.case_id || saved.stage !== item.metadata.stage) {
        throw photoFailure('photo_mismatch');
      }
      return saved;
    } catch (error) {
      checkSignal(signal);
      if (attempt || !canRetry(error)) throw error;
      await wait(600 + Math.round(Math.random() * 350), signal);
    }
  }
}

function photoDiagnostic(batch) {
  const safeCode = code => /^[a-z0-9_]{1,40}$/i.test(String(code)) ? code : 'photo_unknown';
  const http = value => Number(value) >= 100 && Number(value) <= 599 ? 'HTTP ' + Number(value) : '无 HTTP 状态';
  const failures = batch.items.filter(item => item.status !== 'success').map((item, index) => {
    const history = (item.transferErrors || []).map(entry =>
      (entry.connection === 'alternate' ? '备用' : '专用') + (entry.operation === 'read' ? '核对' : '上传') +
      ' ' + safeCode(entry.code) + ' ' + http(entry.http)
    );
    const status = item.errorCode ?
      '步骤 ' + safeCode(item.failedPhase) + ' · ' + safeCode(item.errorCode) + ' · ' + http(item.errorHttp) + (item.errorAt ? ' · ' + item.errorAt : '') :
      '等待上传';
    return '照片 ' + (index + 1) + ' · ' + status + (history.length ? '\n  ' + history.join(' / ') : '');
  });
  return ['照片上传排查 · 20261121-photo-2 · 时间为 UTC', ...failures,
    '内容仅含步骤、状态、时间和入口。'].join('\n');
}

const esc$8=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Copy is chosen once per wait. These are wishes, never promises about health or outcomes.
const LOADING_THEMES={
 health:{label:'我就是上医',wishes:['愿你照顾好自己，也温暖身边的人。','愿每一份关照，都落在具体的日常里。','愿我们带着耐心，认真对待每一份感受。']},
 numbers:{label:'认识自己',wishes:['愿每一次认识自己，都多一份理解与从容。','愿你看见自己的特点，也留有成长的空间。','愿你带着好奇认识自己，带着宽容理解彼此。']},
 records:{label:'用心记录',wishes:['愿每一份用心，都留下被看见的痕迹。','愿这些真实的记录，陪你更好地理解自己。','愿每一次回看，都能发现曾经的用心。']},
 self:{label:'听见自己',wishes:['愿你听见身体的感受，按自己的节奏慢慢来。','愿你给今天的自己，多一点耐心与关照。','愿每一次如实记录，都让你更了解自己。']},
 save:{label:'留下这一刻',wishes:['愿今天的小小行动，成为明天的好习惯。','愿你认真走过的每一步，都有迹可循。','愿日常的点滴用心，慢慢积累成自己的力量。']},
 journey:{label:'一路有回应',wishes:['愿一路的变化被看见，一路的努力有回应。','愿回望这些日子时，你能看见自己的坚持。','愿这份记录，让关心你的人更懂你一点。']},
 account:{label:'为你留一盏灯',wishes:['欢迎来到这里，愿你有所收获。','愿这里有一份安静，容得下你的日常。','愿每一次相逢，都带来一点新的收获。']},
 reading:{label:'翻开新的看见',wishes:['愿这一页，为你打开一种新的看见。','愿文字陪你片刻，也留下一点回响。','愿你在别人的故事里，读到自己的答案。']},
 music:{label:'让心安静片刻',wishes:['愿这一段旋律，陪你安放心情。','愿此刻的声音，为你的日常留一点余韵。','愿你在旋律里，遇见一份自在。']},
 welcome:{label:'慢慢相逢',wishes:['愿你在这里，遇见值得停留的片刻。','愿今天的相逢，带来一点新的看见。','愿生活的细微之处，也有光亮。']}
};
function resolveLoadingTheme({theme,title='',pathname='',hash=''}={}){
 if(LOADING_THEMES[theme])return theme;
 if(/保存|提交.*(记录|自评|感受)|上传|生成方案/.test(title))return 'save';
 if(/登录|注册|账号|邮箱|验证|密码|权限/.test(title))return 'account';
 if(/分享|历程/.test(title))return 'journey';
 const route=pathname+hash;
 if(/\/numbers(?:\/|$)/.test(pathname))return 'numbers';
 if(/\/self(?:\/|$)/.test(pathname))return 'self';
 if(/\/journey(?:\/|$)/.test(pathname))return 'journey';
 if(/\/account(?:\/|$)|#\/(?:auth|login|account|registration)/.test(route))return 'account';
 if(/\/aform(?:\/|$)/.test(pathname))return !hash||hash==='#/'?'health':'records';
 if(/\/zhongyi(?:\/|$)|#(?:zhongyi|health)/.test(route))return 'health';
 if(/\/music(?:\/|$)|#music/.test(route))return 'music';
 if(/\/(?:books|articles|poetry|reading)(?:\/|\.)|#(?:books|articles|article|poetry|reading|read)/.test(route))return 'reading';
 return 'welcome';
}
function loadingBlessing(theme,random=Math.random){const wishes=(LOADING_THEMES[theme]||LOADING_THEMES.welcome).wishes;return wishes[Math.min(wishes.length-1,Math.max(0,Math.floor(random()*wishes.length)))];}
const paths={
 health:'<circle class="hhq-glow" cx="70" cy="60" r="39"/><path class="hhq-line" d="M70 12C96 25 113 44 113 65S95 108 70 108 27 87 27 65 44 25 70 12Z"/><text class="hhq-motto-small" x="70" y="52">我就是</text><text class="hhq-motto" x="70" y="81">上医</text>',
 numbers:'<path class="hhq-track" d="M70 15 121 103H19Z"/><path class="hhq-line hhq-triangle" d="M70 15 121 103H19Z"/><g class="hhq-number n1"><circle cx="70" cy="20" r="15"/><text x="70" y="26">1</text></g><g class="hhq-number n2"><circle cx="24" cy="99" r="15"/><text x="24" y="105">3</text></g><g class="hhq-number n3"><circle cx="116" cy="99" r="15"/><text x="116" y="105">9</text></g><path class="hhq-track" d="M70 52V88M52 70H88"/>',
 records:'<path class="hhq-paper" d="M32 18H94L110 34V105H32Z"/><path class="hhq-line" d="M94 18V35H110M46 45H89M46 61H96M46 77H90M46 93H75"/><path class="hhq-track" d="M23 28V113H101"/>',
 self:'<path class="hhq-line" d="M69 108V60M69 83C42 85 29 68 29 46 54 45 70 58 69 83M70 68C96 69 112 46 108 25 84 27 68 41 70 68"/><path class="hhq-leaf" d="M75 60C88 51 96 40 101 34M63 76C51 65 42 57 36 53"/><circle class="hhq-drop" cx="47" cy="22" r="4"/>',
 save:'<path class="hhq-paper" d="M28 43Q50 39 70 51 90 39 112 43V107Q90 101 70 112 50 101 28 107Z"/><path class="hhq-track" d="M70 52V111M39 62H57M39 77H57M83 62H101M83 77H101"/><g class="hhq-falling"><path d="M61 12H80M58 23H83M64 34H77"/></g>',
 journey:'<path class="hhq-track" d="M30 101C103 98 30 34 109 20"/><path class="hhq-line" d="M30 101C103 98 30 34 109 20"/><circle class="hhq-stop s1" cx="30" cy="101" r="7"/><circle class="hhq-stop s2" cx="66" cy="70" r="7"/><circle class="hhq-stop s3" cx="67" cy="42" r="7"/><circle class="hhq-stop s4" cx="109" cy="20" r="7"/>',
 account:'<circle class="hhq-glow" cx="70" cy="58" r="40"/><path class="hhq-line" d="M70 12V26M42 40H98L111 81H29ZM70 82V107M47 109H93"/><path class="hhq-track" d="M62 40 55 80M78 40 85 80"/>',
 reading:'<path class="hhq-paper" d="M23 31Q48 25 70 40 92 25 117 31V101Q91 95 70 111 49 95 23 101Z"/><path class="hhq-track" d="M70 40V111M34 47 57 54M34 63 57 70M34 79 57 86M83 54 106 47M83 70 106 63M83 86 106 79"/><path class="hhq-turn" d="M70 40Q80 17 98 15V84Q79 86 70 110Z"/>',
 music:'<path class="hhq-track" d="M18 97H122"/><path class="hhq-note" d="M59 78V28L102 18V68M59 40 102 30"/><ellipse class="hhq-note" cx="48" cy="81" rx="11" ry="7"/><ellipse class="hhq-note" cx="91" cy="71" rx="11" ry="7"/><path class="hhq-wave w1" d="M22 56V76"/><path class="hhq-wave w2" d="M31 46V86"/><path class="hhq-wave w3" d="M119 47V83"/>',
 welcome:'<circle class="hhq-glow" cx="70" cy="60" r="35"/><path class="hhq-line" d="M27 87Q70 104 113 87M38 78Q70 91 102 78M70 32V71M50 51H90"/><circle class="hhq-stop" cx="70" cy="18" r="4"/>'
};
function loadingArt(theme){const key=paths[theme]?theme:'welcome';return `<div class="hhq-loading-art" data-loading-art="${key}" aria-hidden="true"><svg viewBox="0 0 140 130" focusable="false">${paths[key]}</svg><span class="hhq-art-label">${esc$8(LOADING_THEMES[key].label)}</span></div>`;}

const esc$7=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const themeFor=options=>resolveLoadingTheme({pathname:globalThis.location?.pathname||'',hash:globalThis.location?.hash||'',...options});
function loadingMarkup(title='正在打开页面',detail='已经收到您的点击，请稍候。',options={}){
 const theme=themeFor({...options,title}),wish=options.blessing??loadingBlessing(theme);
 return `<div class="hhq-loading" data-loading-theme="${theme}" role="status" aria-live="polite" aria-atomic="true">${loadingArt(theme)}<strong data-loading-title>${esc$7(title)}</strong><p data-loading-detail>${esc$7(detail)}</p><p class="hhq-loading-wish" data-loading-wish>${esc$7(wish)}</p><small data-loading-note>${esc$7(options.note??'无需重复点击，完成后会自动显示。')}</small><div class="hhq-loading-breath" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
}
function singleFlight(){const tasks=new Map();return (key,work)=>{if(tasks.has(key))return tasks.get(key);const job=Promise.resolve().then(work);const pending=job.finally(()=>{if(tasks.get(key)===pending)tasks.delete(key);});tasks.set(key,pending);return pending;};}
// One foreground wait owns the visual until all nested work is finished.
function createLoadingController(doc=globalThis.document,{delay=160,slowAfter=8000,setTimer=setTimeout,clearTimer=clearTimeout}={}){
 const tasks=new Map();let serial=0,host=null,showTimer=null,slowTimer=null,previousFocus=null,installed=false,busyRegion=null,wasInert=false,session=null;
 const canRecover=()=>tasks.size>0&&[...tasks.values()].every(t=>t.readOnly);
 const blocked=e=>{const action=e.target?.closest?.('[data-loading-recover]');if(action&&host?.contains?.(action)&&canRecover()){e.preventDefault();e.stopImmediatePropagation();if(action.dataset.loadingRecover==='retry')globalThis.location.reload();else globalThis.location.assign('/#home');return;}if(tasks.size&&e.target?.closest?.('button,a,input,select,textarea,form')){e.preventDefault();e.stopImmediatePropagation();}};
 function mount(){const parent=doc.querySelector('dialog[open]')||doc.body;if(host.parentElement!==parent)parent.append(host);}
 function ensure(){if(!installed){doc.addEventListener('click',blocked,true);doc.addEventListener('submit',blocked,true);doc.addEventListener('cancel',e=>{if(tasks.size)e.preventDefault();},true);installed=true;}if(!host){host=doc.createElement('div');host.className='hhq-loading-overlay';host.hidden=true;}mount();}
 function draw(){const current=[...tasks.values()].at(-1);if(!current)return;mount();host.querySelector('[data-loading-title]').textContent=current.title;host.querySelector('[data-loading-detail]').textContent=current.detail;host.querySelector('[data-loading-note]').textContent=current.slow?(canRecover()?'连接较慢，可以继续等待、重新读取，或返回首页。':'仍在确认本次操作。请先等待结果，不要重复提交或刷新；填写内容仍保留。'):'无需重复点击，完成后会自动显示。';const actions=host.querySelector('[data-loading-actions]');if(actions)actions.hidden=!current.slow||!canRecover();}
 function end(id){const entry=tasks.get(id);if(!entry)return;tasks.delete(id);if(entry.button){entry.button.disabled=entry.wasDisabled;entry.button.innerHTML=entry.label;entry.button.removeAttribute('aria-busy');}if(tasks.size){draw();return;}clearTimer(showTimer);clearTimer(slowTimer);showTimer=slowTimer=null;host.hidden=true;doc.body.append(host);if(busyRegion){busyRegion.removeAttribute('aria-busy');busyRegion.inert=wasInert;busyRegion=null;}doc.body.classList.remove('hhq-is-loading');if(previousFocus?.isConnected&&doc.activeElement===doc.body)previousFocus.focus?.({preventScroll:true});previousFocus=null;session=null;}
 function begin({title='正在打开页面',detail='已经收到您的点击，请稍候。',button=null,theme,readOnly=false}={}){
  ensure();const id=++serial,wasEmpty=!tasks.size,entry={title,detail,button,readOnly,wasDisabled:button?.disabled,label:button?.innerHTML,slow:false};tasks.set(id,entry);
  if(button){button.disabled=true;button.setAttribute('aria-busy','true');button.textContent=title+'…';}
  if(wasEmpty){session={theme:themeFor({title,theme})};session.blessing=loadingBlessing(session.theme);host.innerHTML=loadingMarkup(title,detail,session)+'<div class="hhq-loading-actions" data-loading-actions hidden><button type="button" data-loading-recover="retry">重新读取</button><button type="button" data-loading-recover="home">返回首页</button></div>';previousFocus=doc.activeElement;busyRegion=doc.querySelector('#app')||doc.querySelector('#account-app')||doc.querySelector('#workspace');if(busyRegion&&!busyRegion.contains?.(host)){wasInert=busyRegion.inert;busyRegion.inert=true;busyRegion.setAttribute('aria-busy','true');}else busyRegion=null;doc.body.classList.add('hhq-is-loading');showTimer=setTimer(()=>{if(tasks.size){host.hidden=false;draw();}},delay);slowTimer=setTimer(()=>{for(const entry of tasks.values())entry.slow=true;draw();},slowAfter);}
  draw();return {update(nextTitle,nextDetail){if(!tasks.has(id))return;entry.title=nextTitle;if(nextDetail!==undefined)entry.detail=nextDetail;draw();},finish(){end(id);}};
 }
 return {begin,isBusy:()=>tasks.size>0};
}
let shared;
function beginLoading(options){return (shared||(shared=createLoadingController())).begin(options);}
async function withLoading(options,work){const feedback=beginLoading(options);try{return await work(feedback);}finally{feedback.finish();}}

// The same birth-date and mobile-number rules apply to registration and intake.
const clean = value => String(value ?? '').trim();
const esc$6 = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function identityToday(now = new Date()) {
  return new Date(now.getTime() + 8 * 3600000).toISOString().slice(0, 10);
}
function ageFromBirthDate(birthDate, referenceDate = identityToday()) {
  const value = String(birthDate ?? '').trim();
  const [year, month, day] = value.split('-');
  if (!value || birthDateFromParts(year, month, day, referenceDate).date !== value) return null;

  const birthdayPending = referenceDate.slice(5) < value.slice(5);
  return Number(referenceDate.slice(0, 4)) - Number(year) - (birthdayPending ? 1 : 0);
}

function normalizePhone(value) {
  let phone = clean(value).replace(/[\s()-]/g, '');
  if (/^\+861[3-9]\d{9}$/.test(phone)) phone = phone.slice(3);
  return phone;
}
function validPhone(value) {
  return /^(?:1[3-9]\d{9}|\+[1-9]\d{7,14})$/.test(normalizePhone(value));
}
function normalizeIdentity(values, today = identityToday()) {
  const birth_date = clean(values.birth_date), phone = normalizePhone(values.phone);
  if (!birth_date) throw Error('请填写出生年月日。');
  const d = new Date(birth_date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birth_date) || !Number.isFinite(d.getTime()) || d.toISOString().slice(0,10) !== birth_date || birth_date < '1900-01-01' || birth_date > today) throw Error('请填写正确的出生年月日，不能晚于今天。');
  if (!phone) throw Error('请填写手机号。');
  if (!validPhone(phone)) throw Error('请填写正确的手机号：大陆手机号填 11 位，其他地区请加国际区号（如 +852）。');
  return {birth_date, phone};
}
const genders = {male:'男', female:'女'};
function normalizeGender(value) {
  const key = clean(value).toLowerCase();
  if (key === 'male' || key === '男') return 'male';
  if (key === 'female' || key === '女') return 'female';
  return '';
}
function genderLabel(value) {
  return genders[normalizeGender(value)] || '';
}
function genderField(value = '', prefix = 'personal') {
  const selected = normalizeGender(value), id = esc$6(prefix) + '-gender';
  const options = Object.entries(genders).map(([key,label]) =>
    `<option value="${key}"${key===selected?' selected':''}>${label}</option>`
  ).join('');
  return `<label class="field profile-field" for="${id}">性别
    <select class="input" id="${id}" name="gender"><option value="">未填写</option>${options}</select>
  </label>`;
}
function genderBadge(value) {
  const label = genderLabel(value);
  return label ? `<span class="birth-badge" data-gender>${label}</span>` :
    '<span class="list-gender-unavailable">性别待填</span>';
}
function identityFields(profile = {}, prefix = 'personal') {
  return `${birthDateField(profile.birth_date,prefix)}${genderField(profile.gender,prefix)}
  <label class="field profile-field" for="${prefix}-phone">手机号 <span class="profile-required">必填</span><input id="${prefix}-phone" name="phone" type="tel" value="${esc$6(profile.phone)}" required maxlength="24" autocomplete="tel" inputmode="tel" placeholder="大陆 11 位手机号；其他地区加国际区号"></label>${birthSummary(profile.birth_date,{showAge:true})}`;
}
// Old optional contact fields may also contain WeChat IDs or notes: preserve them.
function caseIdentity(record = {}) {
  return {birth_date: record.birth_date || '', phone: record.phone || (validPhone(record.contact) ? normalizePhone(record.contact) : '')};
}
// Only the explicit self-record mode can use the signed-in person's profile.
// Track auto-filled values so switching back never leaks the provider's details.
function syncCaseIdentity(form, profile) {
  if (form.dataset.id) return;
  const own = form.elements.kind.value === 'self';
  for (const [key, value] of Object.entries({name:profile.display_name, birth_date:profile.birth_date, phone:profile.phone, gender:normalizeGender(profile.gender)})) {
    const field = form.elements[key];
    if (!field) continue;
    if (own && !field.value && value) { field.value = value; field.dataset.identityAutofill = value; }
    if (!own && field.dataset.identityAutofill) {
      if (field.value === field.dataset.identityAutofill) field.value = '';
      delete field.dataset.identityAutofill;
    }
  }
}

// Conventional Gregorian date ranges, not a birth-chart calculation.
function zodiacFromBirth(value) {
  const date=String(value||''), parsed=new Date(date+'T00:00:00Z');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date<'1900-01-01'||date>identityToday())return '';
  const md=Number(date.slice(5,7))*100+Number(date.slice(8));
  const boundaries=[[120,'水瓶座'],[219,'双鱼座'],[321,'白羊座'],[420,'金牛座'],[521,'双子座'],[621,'巨蟹座'],[723,'狮子座'],[823,'处女座'],[923,'天秤座'],[1023,'天蝎座'],[1122,'射手座'],[1222,'摩羯座']];
  let sign='摩羯座';for(const [start,label] of boundaries){if(md<start)break;sign=label;}return sign;
}
const digitSum = value => String(value).split('').reduce((total,digit)=>total+Number(digit),0);
function reduceDigits(value) { let n=Number(value);while(n>9)n=digitSum(n);return n; }
function additionStep(a,b) { let n=a+b, text=`${a}＋${b}＝${n}`;while(n>9){n=digitSum(n);text+=' → '+n;}return text; }
function birthdayTriangle(birth_date) {
  if(!zodiacFromBirth(birth_date))return null;
  const parts=[birth_date.slice(8,10),birth_date.slice(5,7),birth_date.slice(0,2),birth_date.slice(2,4)];
  const base=parts.map(reduceDigits),middle=[reduceDigits(base[0]+base[1]),reduceDigits(base[2]+base[3])];
  return {parts,base,middle,result:reduceDigits(middle[0]+middle[1]),steps:[additionStep(base[0],base[1]),additionStep(base[2],base[3]),additionStep(middle[0],middle[1])]};
}
function birthdayNumber(birth_date) { return birthdayTriangle(birth_date)?.result??null; }
function birthDateLabel(birth_date) {
  return zodiacFromBirth(birth_date)?`${birth_date.slice(8,10)}日 ${birth_date.slice(5,7)}月 ${birth_date.slice(0,4)}年`:'';
}
function triangleMarkup(birth_date) {
  const t=birthdayTriangle(birth_date);if(!t)return '';
  return `<section class="birth-calculation" aria-label="完整生日三角形"><p class="birth-date-caption">${birthDateLabel(birth_date)}</p><div class="birth-triangle"><svg viewBox="0 0 320 286" role="img" aria-label="${birthDateLabel(birth_date)}，生日三角算法：底层 ${t.base.join('、')}；中层 ${t.middle.join('、')}；结果 ${t.result} 号"><path d="M160 12 L16 218 L304 218 Z M112 80 H208 M66 146 H254 M160 80 V218 M88 146 V218 M232 146 V218"/><g class="triangle-numbers"><text x="160" y="58">${t.result}</text><text x="128" y="126">${t.middle[0]}</text><text x="192" y="126">${t.middle[1]}</text>${t.base.map((n,i)=>`<text x="${[58,124,196,262][i]}" y="193">${n}</text>`).join('')}</g><g class="triangle-parts">${t.parts.map((n,i)=>`<text x="${[58,124,196,262][i]}" y="242">${n}${i===0?'日':i===1?'月':''}</text>`).join('')}</g><path class="triangle-year-bracket" d="M178 250 V255 H280 V250"/><text class="triangle-year" x="229" y="277">${birth_date.slice(0,4)}年</text></svg></div><p class="birth-equations">${t.steps.map(step=>`<span>${step}</span>`).join('')}</p><small>日、月、年份前两位、年份后两位分别相加，再逐层相加；两位数继续拆开相加。</small></section>`;
}
function birthBadges({zodiac,birthday_number,age_years}={}) {
  const age=Number.isInteger(age_years)&&age_years>=0?`<span class="birth-badge" data-age-years="${age_years}">${age_years} 周岁</span>`:'';
  return age+(zodiac?`<span class="birth-badge">${esc$6(zodiac)}</span>`:'')+(Number.isInteger(birthday_number)&&birthday_number>=1&&birthday_number<=9?`<span class="birth-badge" title="按公历生日三角加法计算">数字性格 · ${birthday_number} 号（生日算法）</span>`:'');
}
function birthSummary(birth_date,{compact=false,showAge=false}={}) {
  const zodiac=zodiacFromBirth(birth_date);
  const badges=birthBadges({zodiac,age_years:showAge?ageFromBirthDate(birth_date):null});
  if(compact)return badges;
  return `<div class="birth-summary" data-birth-summary${showAge?' data-show-age':''} aria-live="polite">${zodiac?`<strong>${badges}</strong><p class="birth-date-caption">${birthDateLabel(birth_date)}</p><small>星座按公历常用日期划分，交界日期仅供参考。数字性格在获授权的专属页面查看。</small>`:'<span>请填写公历出生年月日。</span>'}</div>`;
}
function syncBirthSummary(form) {
  const summary=form?.querySelector('[data-birth-summary]'),field=form?.elements?.birth_date;
  if(summary&&field){const html=birthSummary(field.value,{showAge:summary.hasAttribute('data-show-age')});summary.innerHTML=html.slice(html.indexOf('>')+1,html.lastIndexOf('</div>'));}
}

function syncBirthDate(form, options) {
  const result = syncBirthDate$1(form, options);
  const output = form?.querySelector?.('[data-case-age]');
  if (output) {
    const age = String(ageFromBirthDate(result?.date) ?? '—');
    if (output.value !== age) output.value = age;
  }
  return result;
}

const STAGES$2 = [1,3,7,14,21];
const ITEMS$3 = [['spirit','精神'],['sleep','睡眠'],['appetite','食欲'],['bowel','排便'],['mood','情绪']];
const PRODUCTS$2=['人参双茅饮','人参葛根饮','黄精枸杞饮','陈皮四季饮','康美铁玛','灵芝孢子油','睡眠兽'];
const NEEDS$2=['日常养护，保持状态','近期劳累，希望恢复','有具体困扰，希望改善'];
const FEELINGS$2=['精神不足','睡眠不稳','食欲变化','排便不畅','情绪波动','体力下降'];
const esc$5=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const today$3=(date=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
const addDays$2=(date,n)=>{const [y,m,d]=date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);};
const dayNumber$2=(date,now=today$3())=>Math.round((Date.parse(now+'T00:00:00Z')-Date.parse(date+'T00:00:00Z'))/86400000)+1;
const stageName$2=s=>s==='extra'?'补充记录':s==='d1'?'首次观察':`第 ${s.slice(1)} 天`;
const validStage$2=s=>/^d[1-9]\d{0,4}$/.test(s||'')&&(STAGES$2.includes(Number(s.slice(1)))||(Number(s.slice(1))>21&&Number(s.slice(1))<=36500&&Number(s.slice(1))%7===0));
const validDate$2=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
function firstPlanDates$2(c,stage,plan){
 const startDate=c?.progress?.actual_started_on;
 return stage==='d1'&&validDate$2(startDate)&&plan?.manualDateAnchor!==startDate?{startDate,endDate:addDays$2(startDate,6)}:null;
}
const keepsFollowupSchedule$2=data=>data?.entrySource==='paper'&&data.schedulePolicy==='keep';
function schedulingActualDate$2(record){
 const date=keepsFollowupSchedule$2(record?.data)?record.data.scheduleAnchor:record?.actual_date;
 return validDate$2(date)?date:null;
}
function preserveFollowupSchedule$2(data,existing){
 const prior=existing?.status==='submitted'?existing:null;
 const previous=prior?.data||{};
 return {...data,scheduleAnchor:schedulingActualDate$2(prior),nextDate:previous.nextDate||'',
  nextDateSetAt:previous.nextDateSetAt||null,nextDateSource:previous.nextDateSource||null,nextService:previous.nextService||''};
}
function stageDays$2(c,observations=[]){
 const last=Math.max(21,Number(c?.progress?.last_day)||21,...observations.filter(o=>o.case_id===c?.id&&validStage$2(o.stage)).map(o=>Number(o.stage.slice(1))));
 return [...STAGES$2,...Array.from({length:Math.max(0,Math.floor((Math.min(last,36500)-21)/7))},(_,i)=>28+i*7)];
}
function caseStageActivity$2(c,observations=[],photos=[]){
 const statuses=new Map(),counts=new Map();
 for(const o of observations){
  if(o.case_id!==c.id||!o.id)continue;
  if(o.status==='submitted'||(o.status==='draft'&&!statuses.has(o.stage)))statuses.set(o.stage,o.status);
 }
 let photoCount=0;
 for(const photo of photos){
  if(photo.case_id!==c.id||!photo.id)continue;
  counts.set(photo.stage,(counts.get(photo.stage)||0)+1);
  photoCount++;
 }
 const stages=stageDays$2(c,observations).map(day=>{
  const stage='d'+day;
  return {day,stage,status:statuses.get(stage)||'',photoCount:counts.get(stage)||0};
 });
 return {stages,photoCount,submitted:stages.filter(item=>item.status==='submitted').length,drafts:stages.filter(item=>item.status==='draft').length};
}
function caseActivityText$2({submitted,drafts,photoCount}){
 return [submitted?'已提交 '+submitted+' 次':'',drafts?'待提交草稿 '+drafts+' 份':'',photoCount?'照片已保存 '+photoCount+' 张':''].filter(Boolean).join(' · ')||'尚未保存观察';
}
function stageRecord$2(c,observations,day){return observations.filter(o=>o.case_id===c.id&&o.stage==='d'+day&&o.status==='submitted').sort((a,b)=>String(b.updated_at||b.actual_date||'').localeCompare(String(a.updated_at||a.actual_date||'')))[0]||null;}
function stageSchedule$2(c,observations=[]){
 const dates={},days=stageDays$2(c,observations);
 days.forEach((day,i)=>{
  const prior=i?stageRecord$2(c,observations,days[i-1]):null,override=c.progress?.dates?.['d'+day];
  const agreed=validDate$2(prior?.data?.nextDate)?prior.data.nextDate:null;
  const useAgreed=agreed&&(!override||String(prior.data.nextDateSetAt||'')>String(override.updated_at||''));
  dates['d'+day]=useAgreed?agreed:validDate$2(override?.date)?override.date:agreed|| (i?addDays$2(schedulingActualDate$2(prior)||dates['d'+days[i-1]],day-days[i-1]):c.created_on);
 });
 return dates;
}
function stageDateInfo$2(c,day,observations=[],responses=[]){
 const own=responses.filter(r=>r.case_id===c.id&&r.stage==='d'+day).sort((a,b)=>String(b.submitted_at).localeCompare(String(a.submitted_at)))[0],record=stageRecord$2(c,observations,day);
 return {actual:own?.actual_date||record?.actual_date||'',source:own?'客户记录':record?'上医记录':'',planned:stageSchedule$2(c,observations)['d'+day],original:(day>21?c.progress?.history?.find(h=>h.action==='extend'&&h.stage==='d'+day)?.date:null)||addDays$2(c.created_on,day-1),completed:Boolean(record)};
}
function nextFollow$2(c,observations=[]){
 const days=stageDays$2(c,observations),lastDone=Math.max(0,...days.filter(n=>stageRecord$2(c,observations,n))),pending=days.find(n=>n>lastDone&&!stageRecord$2(c,observations,n));
 if(pending)return {day:pending,date:stageSchedule$2(c,observations)['d'+pending],state:c.progress?.state||'active'};
 const final=stageRecord$2(c,observations,days.at(-1));
 return validDate$2(final?.data?.nextDate)&&final.data.nextService!=='结束本阶段'?{day:days.at(-1),date:final.data.nextDate,continuing:true,state:c.progress?.state||'active'}:null;
}
function extensionReady$2(c,observations=[]){return Boolean(stageRecord$2(c,observations,stageDays$2(c,observations).at(-1)));}

function csv$2(rows){return '\ufeff'+rows.map(r=>r.map(v=>{let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');}
const canTeach$2=c=>c.consent_teaching===true;
// Stored plans, observations and follow-up state use JSON data.
function cloneRecordData$2(value){
 return typeof globalThis.structuredClone==='function' ? globalThis.structuredClone(value) : JSON.parse(JSON.stringify(value));
}
function cleanImageType$2(file){if(/\.hei[cf]$/i.test(file.name)||/hei[cf]/i.test(file.type))throw Error('请先将 HEIC 照片转换为 JPG，再上传。');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('支持 JPG、PNG、WebP 图片。');if(file.size>10*1024*1024)throw Error('单张照片请小于 10MB。');return true;}
// Mirrors the server rule for the isolated demonstration and date-rule tests.
function applyActualFollowup$2(c,observations,record,existing=null,stamp=new Date().toISOString()){
 if(record.status!=='submitted'||!validStage$2(record.stage))return {record,progress:c.progress};
 if(keepsFollowupSchedule$2(record.data))return {record:{...record,data:preserveFollowupSchedule$2(record.data,existing)},progress:c.progress};
 const day=Number(record.stage.slice(1)),days=stageDays$2(c,observations);
 if(observations.some(o=>o.case_id===c.id&&o.id!==record.id&&o.status==='submitted'&&validStage$2(o.stage)&&Number(o.stage.slice(1))>day))return {record,progress:c.progress};
 const before=stageSchedule$2(c,observations),next=days.find(n=>n>day);
 const anchor=(existing?.status==='submitted'?schedulingActualDate$2(existing):null)||before[record.stage];
 let delta=Math.round((Date.parse(record.actual_date)-Date.parse(anchor))/86400000);
 const explicit=record.data?.nextDateSetAt&&record.data.nextDateSetAt!==existing?.data?.nextDateSetAt;
 if(!explicit&&firstPlanDates$2(c,record.stage))return {record,progress:c.progress};
 if(explicit&&next&&validDate$2(record.data.nextDate))delta=Math.round((Date.parse(record.data.nextDate)-Date.parse(before['d'+next]))/86400000);
 if(!delta||!Number.isFinite(delta))return {record,progress:c.progress};
 const progress=cloneRecordData$2(c.progress||{case_id:c.id,last_day:21,state:'active',dates:{},history:[],version:0}),saved=cloneRecordData$2(record);
 for(const n of days)if(n>day&&!stageRecord$2(c,observations,n))progress.dates['d'+n]={date:addDays$2(before['d'+n],delta),updated_at:stamp};
 if(next)saved.data={...saved.data,nextDate:addDays$2(before['d'+next],delta),nextDateSetAt:stamp,nextDateSource:explicit?'agreed':'actual_followup'};
 else if(!explicit&&validDate$2(saved.data?.nextDate))saved.data={...saved.data,nextDate:addDays$2(saved.data.nextDate,delta),nextDateSetAt:stamp,nextDateSource:'actual_followup'};
 progress.version++;progress.updated_at=stamp;progress.history.push({action:'actual',stage:saved.stage,date:saved.actual_date,state:progress.state,shift:true,note:explicit?'按本次明确约定调整后续日期':'按实际回访日期调整后续未完成节点',at:stamp,before,days_changed:delta});
 return {record:saved,progress};
}

const scoreOptions = ['1 · 差', '2 · 偏差', '3 · 一般', '4 · 较好', '5 · 很好'];
const scores = {
 spirit: ['今天大部分时间都很疲倦。', '上午做事比较容易累。', '今天和平时差不多。', '白天大部分时间都挺有精神。', '今天从早到晚都觉得精力充足。'],
 sleep: ['昨晚几乎没睡着。', '夜里醒了几次，醒后很久才睡着。', '夜里醒过一次，后来又睡着了。', '基本睡了一整晚，醒来比较舒服。', '一觉睡到早上，醒来觉得休息得很足。'],
 appetite: ['今天几乎没有胃口。', '今天想吃的量比平时少。', '能照平时的量吃饭。', '到饭点有胃口，吃得比较舒服。', '今天几餐都很有食欲，吃饭很舒适。'],
 bowel: ['本人说今天排便很困难。', '本人说比平时费力些。', '本人说今天和往常差不多。', '本人说今天排便较顺畅。', '本人说今天很顺畅，排完很舒服。'],
 mood: ['本人说今天大半天心情很低落。', '本人说今天有一段时间比较烦躁。', '本人说今天心情和平时差不多。', '本人说今天多数时候比较放松。', '本人说今天心情舒畅，觉得很自在。'],
};

const actions = {
 diet: ['本人愿意简记午餐吃了什么。', '工作日午餐后记一次。'],
 movement: ['本人愿意记下当天做过的活动。', '做完当天的活动后记一次。'],
 emotion: ['本人愿意用一句话记下当下的感受。', '睡前想记录时写一句。'],
 rest: ['本人愿意记下上床和起床时间。', '起床后补记昨晚和今早的时间。'],
};

const guides = {
 actual_date: {
  how: '填第一次实际观察的日期。补录纸质记录时，照纸上记载的观察日期填。',
  example: '12 月 1 日做的首次观察，12 月 3 日补录，日期选 12 月 1 日。',
 },
 quote: {
  how: '记本人最在意的一件事，可以沿用原话。评分旁已经能看见打分。',
  example: '“我最想先记一周夜里醒几次，看看作息有没有规律。”',
 },
 entrySource: {
  how: '按这份观察的最初记录方式选择。',
  choices: [
   ['电子录入', '观察时直接在这张电子表里记录。'],
   ['纸质补录', '先写在纸表上，之后按原记录日期和内容录入。'],
  ],
 },
 paperNextDate: {
  how: '纸表已写明下一次约定时，照纸上日期填写。纸上空白可留空。',
  example: '纸上写“12 月 4 日电话联系”，这里选 12 月 4 日。',
 },
 paper_sync_followup: {
  how: '决定本次补录是否改动后续的回访排期。',
  choices: [
   ['留空', '补录上周纸表，接下来仍按已有约定联系。'],
   ['勾选', '双方确认需要以这次观察日期重新排期，可同时填写新约定。'],
  ],
 },
 recordedBy: {
  how: '核对默认带出的姓名。由同事代录时，按实际记录人修改。',
  example: '示例记录人填“李记录员”。',
 },
 photoStatus: {
  how: '记录本次是否拍过舌象。上传完成后会显示“已保存”。',
  choices: [
   ['已拍', '本次已有照片，已上传的可核对下面的图片。'],
   ['未拍', '本次只做了文字观察，没有实际拍照。'],
  ],
 },
 photoReference: {
  how: '已上传的照片会带出编号。已有外部照片时，可以填原记录上的编号。',
  example: '纸表的照片编号为 P003，就填 P003。',
 },
 photo_input: {
  how: '在档案已授权保存照片时，选择一种方式加入本次照片。',
  choices: [
   ['选择舌象照片', '本次照片已经存在手机相册，从相册选取。'],
   ['拍摄舌象', '本次还需要现场拍照，用手机相机拍摄。'],
  ],
 },
 gloss: {
  how: '在光线合适时，按课程观察口径记录舌面光泽。',
  choices: [
   ['好', '自然光下能清楚观察到光泽，按观察口径确认记为好。'],
   ['不好', '在相同光线下复看，按观察口径确认光泽不足。'],
   ['待定', '照片反光或光线太暗，无法确认。'],
  ],
 },
 strength: {
  how: '结合伸出、保持、收回的动作记录力度。只拿到静态照片时选待定。',
  choices: [
   ['好', '现场看清完整动作，记录员按课程口径确认记为好。'],
   ['不好', '例如现场观察到保持有困难，经复核按原表口径记为不好。'],
   ['待定', '只有照片，或没有看到完整动作。'],
  ],
 },
 source: {
  how: '说明力度观察来自哪里，便于下一次复核。',
  choices: [
   ['未观察', '本次收到了照片，尚未看本人做动作。'],
   ['现场动作观察', '当面看到伸出、保持和收回。'],
   ['本人描述', '只记录到本人说保持时比较费力。'],
  ],
 },
 coating: {
  how: '按原表观察口径核对苔象，可在观察补充里写清看到了哪一处。',
  choices: [
   ['好', '苔象看得清，按观察口径确认完整度记为好。'],
   ['不好', '复看后能明确记录一处缺或凹，按原表口径记为不好。'],
   ['待定', '取景只拍到局部，完整度看不清。'],
  ],
 },
 yinyang: {
  how: '光泽、力度和苔象完整度三项都明确后，按这张表的取二规则填写。',
  choices: [
   ['阳舌', '例如光泽好、力度好、苔象完整度不好。'],
   ['阴舌', '例如光泽不好、力度不好、苔象完整度好。'],
   ['待定', '例如光泽为待定，三判结果也留待定。'],
  ],
 },
 shape_elements: {
  how: '对照课程图谱，勾选本次确认的类别。确认有两个类别时可以同时勾选。',
  choices: [
   ['金', '对照后本次已确认记录为金形，勾金。'],
   ['木', '对照后本次已确认记录为木形，勾木。'],
   ['土', '对照后本次已确认记录为土形，勾土。'],
   ['水', '对照后本次已确认记录为水形，勾水。'],
  ],
 },
 form: {
  how: '填本次确认的形态组合。常用组合可以在下方点选。',
  example: '本次确认同时有金和木，组合填“金木”。',
 },
 shape_presets: {
  how: '点组合会同时勾选对应形态，并填入上面的组合框。',
  choices: [
   ['金木', '选中金、木，组合写入“金木”。'],
   ['木土', '选中木、土，组合写入“木土”。'],
   ['土水', '选中土、水，组合写入“土水”。'],
  ],
 },
 axis: {
  how: '按本次已核对的记录填写主轴。可以组合记录已经确认的项。',
  choices: [
   ['火扶正', '例如本次商定记录的主轴写了“火扶正”，勾这一项。'],
   ['土水固本', '本次主轴经核对记为“土水固本”，勾这一项。'],
   ['金木起势', '本次主轴经核对记为“金木起势”，勾这一项。'],
   ['待定', '观察刚完成，主轴还要与记录伙伴复核。'],
  ],
  example: '已有两个确认的主轴时分别勾选，页面会取消“待定”。',
 },
 observationNote: {
  how: '写清观察条件、看到的细节和需要复看的地方。',
  example: '“在窗边自然光下观察，舌缘拍清了。力度这次没有看到动作，下次补记。”',
 },
 plan_basis: {
  how: '结合本人希望跟进的问题，简要写下本次打算核对什么。',
  example: '“本人最想跟进夜里醒来的次数，先记录睡眠和方案执行情况，第 3 天再核对。”',
 },
 plan_decision: {
  how: '选当前已经确认的处理状态。',
  choices: [
   ['待填写', '方案还在讨论，先暂存观察。'],
   ['拟定', '第一套方案已有初步安排，正在记录。'],
   ['暂不安排', '本次做观察和记录，双方约定这次先不排产品。'],
   ['专业咨询', '本次先记录需向专业人员确认的问题。'],
  ],
 },
 plan_startDate: {
  how: '核对本套方案的实际约定开始日。系统带出的日期可以按约定自定。',
  example: '双方约好 12 月 2 日开始，就填 12 月 2 日。',
 },
 plan_endDate: {
  how: '填本套方案约定的结束日，核对结束日和开始日的先后。',
  example: '方案写明“12 月 2 日至 12 月 8 日”，这里填 12 月 8 日。',
 },
 plan_custom_dates: {
  how: '决定沿用系统日期，还是录入已有的特别约定。',
  choices: [
   ['留空', '照系统带出的本套方案日期执行记录。'],
   ['勾选', '双方另约了起止日，打开日期框录入约定。'],
  ],
 },
 product_group: {
  how: '分组可以帮你快速找到产品。切换分组会保留已经填过的字段。',
  choices: [
   ['金木起势', '查看金、火、木与可选调和项。'],
   ['土水固本', '查看土、火、水与可选调和项。'],
   ['全部产品', '查看本套方案中的全部产品行，便于最后核对。'],
  ],
 },
 add_plan_product: {
  how: '把本次已有约定、还没有出现在清单里的产品加进来。',
  choices: [
   ['睡眠兽', '原记录已有这项安排时，选中并点“添加”。'],
   ['其他产品（手填）', '清单里没有这个品名时，选这一项，再照原记录输入名称。'],
  ],
 },
 plan_product_status: {
  how: '逐项核对这份方案有没有安排。状态反映已经商定的内容。',
  choices: [
   ['待填写', '这一项还没确认，留待下次核对。'],
   ['拟用', '这项已有安排，接着照约定填写时间和数量。'],
   ['未用', '本套方案确定没有安排这一项。'],
  ],
 },
 plan_product_time: {
  how: '核对已经约定的使用时间，可以按原记录改写表里的时间。',
  example: '原记录写“晚餐后”，这里照原话填写“晚餐后”。',
 },
 plan_product_unit: {
  how: '核对该产品的计量单位。清单里的固定单位会带出，新增产品可以按包装填写。',
  example: '原记录以“袋”计量，这一栏记“袋”。',
 },
 plan_product_amount: {
  how: '按本次已经确认的每次用量录入，计量单位记在旁边的单位栏。',
  example: '原记录把用量写成“数字＋袋”，这里录原记录中的数字，单位栏填“袋”。',
 },
 plan_product_times: {
  how: '按已经约定的每日使用次数录入。',
  example: '原记录写“每日若干次”，把双方确认的次数填到这一栏。',
 },
 plan_product_note: {
  how: '补记这项产品单独需要核对的情况。',
  example: '“本次先记下品名和时间，下一次联系时对照原记录确认其余安排。”',
 },
 plan_note: {
  how: '记录整套方案需要交接的事。单个产品的说明可写在它自己的补充说明里。',
  example: '“第 3 天联系时询问能否按约定记录，遇到变化再记明细。”',
 },
 plan_image: {
  how: '按需要保存当前方案或打开已保存的版本。',
  choices: [
   ['保存并生成方案图片', '填好方案后点这里，保存当次填写并生成本套方案图片。'],
   ['查看已保存方案', '需要回看已有方案、按版本核对或截图时点这里。'],
  ],
 },
 nextDate: {
  how: '页面带出建议日期。和本人另外约定后，按双方确认的日子录入。',
  example: '双方约在 12 月 4 日联系，这里填 12 月 4 日。',
 },
 nextMethod: {
  how: '选择双方已经约好的联系渠道。',
  choices: [
   ['微信', '约好在微信里发消息或语音反馈。'],
   ['电话', '约好打电话简短回访。'],
   ['面访', '约好到店或见面复看。'],
  ],
 },
 nextFocus: {
  how: '写下下一次联系时首先需要确认的事。',
  example: '“先问夜里醒过几次，再核对是否按约定记录。”',
 },
 save_options: {
  how: '填写完成度和你下一步要做的事，决定用哪个保存入口。',
  choices: [
   ['暂存草稿', '这次先写到这里，下次打开本次记录继续。'],
   ['提交并查看对照', '本次已经填完，提交后去看观察对照。'],
   ['提交并进入第 3 天', '本次已经填完，接着直接打开下一节点。'],
  ],
 },
 first_form_kind: {
  how: '先选这份档案记录的是谁。',
  choices: [['为他人记录','与一位服务对象约定记录，填写本人的资料。'],['为自己记录','记录自己的状态，可以补记所在期次。']],
 },
 class_name: {how:'为自己建档时，按参加的班级或期次填写。',example:'第五期 · 泉州。'},
 name: {how:'填写本人同意使用的姓名或称呼。',example:'可填“林女士”。'},
 created_on: {how:'填写建立这份档案的日期。首次观察和实际开始日可以分别核对。',example:'12 月 1 日建立档案，建档日期选 12 月 1 日。'},
 birth_date: {how:'按本人确认的出生日期依次填年、月、日，页面据此显示年龄。',example:'出生于 1990 年 2 月 28 日，年填 1990，月填 2，日填 28。'},
 age: {how:'周岁由已填出生年月日自动显示。核对年、月、日即可。',example:'改正出生月份后，页面会重新计算周岁。'},
 gender: {how:'按本人提供的信息填，未提供时选择未填写。',choices:[['未填写','本人还没有提供这项信息。'],['男','本人提供的信息为男。'],['女','本人提供的信息为女。']]},
 phone: {how:'填写已核对的手机号。大陆号码用 11 位，其他地区带国际区号。',example:'大陆号码写成 13800000000 这样的 11 位格式。'},
 contact: {how:'补记双方已确认的其他联系方式，可留空。',example:'“已加微信，后续通过微信联系。”'},
 partner_name: {how:'核对负责本次服务的伙伴称呼。',example:'由李记录员负责时填“李记录员”。'},
 service_code: {how:'首次保存后系统生成服务编号，回看已有档案时用编号核对。',example:'保存后档案页会显示 A 开头的编号。'},
 consent_record: {how:'先和本人说明记录用途，再按本人答复选择。',choices:[['同意','本人明确同意为本次观察和跟进建档。'],['不同意','本人没有同意建档，先和本人确认意愿。']]},
 needs: {how:'用本人表达的需要来选，可以多选。',choices:[['日常养护，保持状态','本人想定期记一记平时的状态。'],['近期劳累，希望恢复','本人说最近比较忙，想先观察休息和精力。'],['有具体困扰，希望改善','本人能说出一件最想跟进的事，例如夜里反复醒。']]},
 feelings: {how:'按本人当前描述选择，可以同时记录几项。',choices:[['精神不足','本人说近来做事没精神。'],['睡眠不稳','本人说近日夜里反复醒。'],['食欲变化','本人说胃口比平时有变化。'],['排便不畅','本人说排便比平时费力。'],['情绪波动','本人说近来情绪起伏比较多。'],['体力下降','本人说平常的活动做得比之前吃力。']]},
 wish: {how:'优先写本人最想跟进的一件事，用本人自己的说法。',example:'“想先了解最近为什么夜里容易醒，希望连续记一周。”'},
 detail: {how:'记当前具体发生了什么，有时间或频次时一同写下。',example:'“本人说近一周大约有三晚夜里醒，醒后半小时左右才再睡着。”'},
 extra: {how:'补记本人还想交代、本页其他位置尚未记录的事。',example:'“工作日晚上联系比较方便。”'},
 allergy: {how:'照实记录本人报告的过敏情况。尚未核对时可写明待确认。',example:'“本人说曾对某个产品有过反应，名称待本人查原记录。”'},
 meds: {how:'记录本人报告仍在用的药品或产品及已确认的安排。',example:'“本人正在按医嘱用药，具体名称等本人核对包装后补录。”'},
 consent_photo: {how:'单独询问本人是否同意拍摄和保存本次舌象照片。',choices:[['同意','本人明确同意拍摄并用于本次观察记录。'],['不同意','本人只同意文字记录，按其选择记录。']]},
 consent_teaching: {how:'依据本人对去标识教学用途的独立答复。',choices:[['勾选','本人已单独同意将去除个人标识的记录用于教学案例。'],['留空','本人没有明确同意教学用途，或还没有询问。']]},
 followup_date: {how:'填写本次实际联系或完成观察的日期。跨日补填时照真实发生日填写。',example:'12 月 3 日电话联系，12 月 4 日补填，记录日期选 12 月 3 日。'},
 followup_quote: {how:'把本人这次说的感受按原话记下来。可以写时间、变化和本人最关心的事。',example:'“昨晚比前几天早睡，夜里还是醒过一次。”'},
 usage: {how:'先核对这段时间实际怎么用，发生变化再补写。',choices:[['按原方案或上次安排','本人确认按页面对应的上一套方案或上次实际安排使用。'],['有变化','有一项漏用、停用或时间改了，打开明细记清。'],['未使用','本人明确说这一段没有实际使用。'],['未核对','本次没有问到或对方还没确认。']]},
 action: {how:'先记本人确认的整体执行情况，具体变化可记在相应行动下。',choices:[['已落实','本人确认这段时间按约定做了。'],['部分落实','本人做了其中一部分。'],['未落实','本人确认这段时间没有执行。'],['未核对','这次暂未确认执行情况。']]},
 usageNote: {how:'记实际发生的变动，写明哪一项、何时和怎么变。',example:'“本人说周二漏记，周三恢复按原约定记录。仍需复核具体时间。”'},
 discomfort_status: {how:'询问本人这段时间有没有新出现的不适，或原有不适加重。',choices:[['未核对','这次还没有核对此事。'],['没有','本人明确表示这段时间没有新不适，也没有原不适加重。'],['有','本人报告新不适或原来的不适变明显，可补记出现时间和原话。']]},
 discomfort_time: {how:'按本人记得的起始时间写，可以写大致时段。',example:'“本人说是昨天晚饭后开始的，具体时间记不清。”'},
 discomfort_note: {how:'如实记录本人怎样描述这次感觉，后续处理另填在本次处理。',example:'“本人说昨晚开始头晕，比前几天明显。”'},
 followup_plan_decision: {how:'核对下一段已经商定的方案处理。',choices:[['待填写','本次仍在核对，决定稍后记录。'],['沿用','双方已确认继续沿用已有安排。'],['调整','双方已确认变动，记清改的是哪一项。'],['暂停','双方已确认暂缓执行，记录后续联系。'],['专业咨询','需要先向专业人员核对相关问题。']]},
 add_actual_product: {how:'只添加本人已经实际使用过的产品，已知名称可在清单中选择。',choices:[['清单中的品名','照原记录或包装选择对应品名，再填实际用法。'],['其他产品（手填）','清单没有相符品名时，录入完整的原名称。']]},
 product_status: {how:'按本人确认的实际情况记录这一个产品。',choices:[['待核对','本次还没有确认这一项。'],['已使用','本人确认这段时间实际使用过。'],['未使用','本人明确表示没有使用这一项。'],['已填写','实际使用的具体信息已经录入，可以核对下面的字段。']]},
 product_time: {how:'记录本人说的实际使用时间，可写时间点或相对时段。',example:'“本人说是在晚餐后”，实际时间照其原话填写。'},
 product_amount: {how:'据实录入本人报告的每次量，单位独立填写。',example:'原话里有“数字＋单位”，这里照实记录数字，在单位栏另填单位。'},
 product_unit: {how:'按原包装或原记录填写实际使用的计量单位。',example:'原记录以“袋”计量，就填“袋”。'},
 product_times: {how:'填这段时间本人报告的实际每日次数。',example:'本人已经核对了实际次数时，将确认的次数填在这里。'},
 product_note: {how:'补记这一个产品出现的实际变化或仍待核对的信息。',example:'“本人说周二漏用一次，具体时间待核对。”'},
 handling: {how:'根据本次回访实际确认的处理选一项，原因另写。',choices:[['待定','本次问题还在核对。'],['维持','双方确认目前按原安排跟进。'],['复核','发现信息未核实，安排再次核对。'],['调整','双方已确认变动，记清下一步。'],['暂停','已经确认暂缓相关安排。'],['咨询','双方确认先向专业人员核对问题。']]},
 handlingReason: {how:'说明为什么作出上述处理，以及已经约定的下一步。',example:'“这次没有核对到原包装，双方约定下次联系时对照照片再确认。”'},
 compare: {how:'对照所选节点，在相同条件下记录本项的观察变化。',choices:[['好转','两次资料都清楚，按原表的记录口径确认本项向好。'],['不变','两次都看得清，本项没有明显变化。'],['变差','两次资料可比，按原表的记录口径确认本项变差。'],['未评','条件不同、照片看不清，或还没有复看。']]},
 week_compare_reference: {how:'选这一次要对照的既有观察。切换后可分别填写各次对照。',choices:[['首次观察','想核对从服务开始到现在的变化。'],['上一周','想核对最近一周的变化。'],['其他已记录节点','需要回看某一次明确观察时，选对应的现场日期。']]},
 lifeChange: {how:'根据本人的说法记录和此前相比的生活体感。',choices:[['好转','本人说这段时间睡得比之前踏实。'],['不变','本人说和平常差不多。'],['变差','本人说近日比上一次更觉得疲惫。'],['未评','还没有问到或本人暂未作评价。']]},
 tongueChange: {how:'记录本次与参照观察在舌象资料中能看清的变化。',choices:[['向好','复核可比资料后，按表内口径确认向好。'],['不变','复核后没有明显变化。'],['变差','复核可比资料后，按表内口径确认变差。'],['未评','资料不足或本次没有复看。']]},
 partnerReview: {how:'总结这段服务中确认的变化、困难和下次重点。',example:'“睡眠记录已补齐，产品实际情况仍待确认。下次用电话核对约定。”'},
 nextService: {how:'按已经商定的服务方向选择。',choices:[['继续服务','双方确认继续下一阶段，并约定下一次联系。'],['结束本阶段','双方确认这一阶段到此，记好当前回执。'],['专业咨询','继续前需要向专业人员核对相关问题。']]},
 finish_followup: {how:'确认本次已经记录完，再完成本次回访。',choices:[['暂存草稿','本次还要继续写，下次回到当前节点续填。'],['完成本次回访','已核对好本次记录和约定，点击后可查看回执。']]},
 save_later_visit: {how:'按记录完成度和接下来要做的事选择。',choices:[['暂存草稿','先保存当前进度，下次继续填写。'],['提交并查看对照','本次写完后打开观察对照。'],['提交并进入下一阶段或继续服务','本次写完后打开下一个节点。到当前最后一周时，可选择新增一次回访。']]},
 schedule_start: {how:'实际开始日算作第 1 天。选已经确认的实际开始日期。',example:'双方确认是 12 月 2 日开始，日期选 12 月 2 日，并核对系统带出的节点。'},
 schedule_stage: {how:'选择要调整的那个未完成回访节点。续周时页面会列出将新增的节点。',example:'只要改第 7 天的联系，选择“第 7 天节点”。'},
 schedule_date: {how:'把双方新约定的回访日期填到这里。',example:'双方改约 12 月 6 日，日期选 12 月 6 日。'},
 schedule_state: {how:'按当前已经确认的服务执行状态选择。',choices:[['按约跟进','双方仍按约定继续联系和记录。'],['尚未开始','实际服务尚未开始，先按已有安排联系。'],['暂停使用','实际使用已经暂缓，仍可保留后续联系。']]},
 schedule_shift: {how:'决定这次改约是否同时移动后面的未完成节点。',choices:[['勾选','后续未完成节点随本节点一起顺延或提前。'],['留空','只修改选中的那次联系。']]},
 schedule_note: {how:'用一句话记录改约原因或双方的特别约定。',example:'“对方本周出差，已商定改到下周同一天联系。”'},
 self_date: {how:'选您实际填写这次感受的日期，页面通常会带出今天。',example:'补填昨天实际记录的感受时，选昨天。'},
 self_quote: {how:'用自己的话，说最想让上医了解的一件事。',example:'“这两天夜里比平时容易醒，想在下次联系时聊一下。”'},
 self_action: {how:'按您这段时间实际做的情况选择。',choices:[['已落实','这段时间已经按约定做了。'],['部分落实','做了一部分，还有没做到的地方。'],['未落实','这段时间没有做这项约定。'],['尚未约定','还没有和上医约定这项行动。']]},
 self_consent: {how:'读清本次反馈的用途，再根据您的实际选择确认。',choices:[['勾选','这是您本人的反馈，也同意交给有权处理本档案的人用于跟进。'],['留空','您还在考虑，或希望先向上医了解用途。']]},
 org_status: {how:'按老师整理工作的实际进度选择。',choices:[['待整理','还在阅读或等待补充。'],['已整理','本次整理完毕，可以回看评语和标签。']]},
 tags: {how:'输入能帮助检索的主题词，多个词用逗号隔开。',example:'作息记录，连续观察。'},
 comment: {how:'记录老师自己的观察、教学要点或建议复核的问题。',example:'“两次照片的光线不同，下次可在相同条件下复看。”'},
};

function formGuideFor(key) {
 if (typeof key !== 'string') return null;
 const score = /^(self_)?rating_(\w+)$/.exec(key);
 if (score && Object.hasOwn(scores, score[2])) return {
  how: '按本人这一阶段的实际感受选分。下面是理解各档的例子。',
  choices: scoreOptions.map((label, i) => [label, scores[score[2]][i]])
   .concat([[score[1]?'暂不评价':'未评', score[1]?'这一项拿不准，可以选择暂不评价。':'本次未问到这一项，或本人还没有评分。']]),
 };
 const action = /^action_(agree|agreement|frequency|status|feedback)_(\w+)$/.exec(key);
 if (action && Object.hasOwn(actions, action[2])) {
  const [example, time] = actions[action[2]];
  if (action[1] === 'agree') return {
   how: '确认双方已经商定具体行动后，再勾选。',
   choices: [['勾选', example], ['留空', '还没有约定，完成讨论后再记录。']],
  };
  if (action[1] === 'status') return guides.action;
  if (action[1] === 'feedback') return {
   how: '补记已做到的内容、没有做到的原因，或双方确认的调整。',
   example: '“本人说这几天忙，有两天遗漏。下次联系时一起核对记录。”',
  };
  return action[1] === 'agreement'
   ? {how: '用一句话写清本人已经同意做什么。', example}
   : {how: '写清约定的频次、时间或触发条件。', example:time};
 }
 const field = key.replace(/^((?:plan_)?product_\w+)_\d+$/, '$1').replace(/^compare_\d+$/, 'compare');
 return Object.hasOwn(guides, field) ? guides[field] : null;
}

function formGuideButton(key, label, caption = '', contentKey = key) {
 if (!formGuideFor(contentKey)) return '';
 const title = label.replace(/<[^>]*>/g,'').replace(/\s+(?:\*|必填)$/,'').trim();
 const content = caption ? esc$5(caption)+'<span class="form-guide-icon" aria-hidden="true">?</span>' : '示例';
 return '<button type="button" class="form-guide-trigger'+(caption?' form-guide-score':'')+
  '" data-form-guide="'+esc$5(key)+'" data-form-guide-key="'+esc$5(contentKey)+'" data-form-guide-label="'+esc$5(title)+
  '" aria-haspopup="dialog" aria-controls="form-guide-dialog" aria-label="查看'+esc$5(title)+'的填写示例">'+content+'</button>';
}

function withFormGuide(label, button) {
 return button ? '<span class="form-guide-caption">'+label+button+'</span>' : label;
}

function formGuideDialog() {
 return '<dialog id="form-guide-dialog" aria-labelledby="form-guide-title">'+
  '<div class="form-guide-heading"><h2 id="form-guide-title"></h2>'+
  '<button type="button" class="text-btn" data-form-guide-close autofocus>关闭</button></div>'+
  '<div data-form-guide-content></div></dialog>';
}

function openFormGuide(dialog, trigger) {
 const guide = formGuideFor(trigger.dataset.formGuideKey);
 if (!guide || !dialog || dialog.open) return;
 dialog.querySelector('#form-guide-title').textContent = trigger.dataset.formGuideLabel+' · 填写示例';
 const key = trigger.dataset.formGuideKey;
 const priorPlanLabel = key === 'usage'
  ? trigger.closest('fieldset')?.querySelector('input[value="按原记录"] + span')?.textContent.trim()
  : null;
 const nextStepLabel = key === 'save_later_visit'
  ? trigger.form?.querySelector('button[value="continue"]')?.textContent.trim()
  : null;
 const choices = guide.choices?.map(([label, description], index) => {
  const shownLabel = (index === 0 && priorPlanLabel) || (index === 2 && nextStepLabel) || label;
  return '<div><dt>'+esc$5(shownLabel)+'</dt><dd>'+esc$5(description)+'</dd></div>';
 }).join('');
 dialog.querySelector('[data-form-guide-content]').innerHTML =
  '<p>'+esc$5(guide.how)+'</p>'+
  (choices ? '<dl class="form-guide-options">'+choices+'</dl>' : '')+
  (guide.example ? '<p class="form-guide-sample"><strong>填写示例</strong>'+esc$5(guide.example)+'</p>' : '');
 trigger.focus({preventScroll:true});
 dialog.showModal();
}

function installFormGuides(document, available = () => true) {
 let dialog;
 document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-form-guide]');
  if (trigger && available()) {
   if (!dialog) {
    document.body.insertAdjacentHTML('beforeend', formGuideDialog());
    dialog = document.getElementById('form-guide-dialog');
   }
   openFormGuide(dialog, trigger);
  }
  if (event.target.closest('[data-form-guide-close]')) dialog?.close();
 });
}

const stateLabel=s=>({active:'按约跟进',not_started:'尚未开始',paused:'暂停使用'}[s]||'按约跟进');
const date$2=s=>esc$5((s||'').replaceAll('-','.'));
const canSetStart=(c,observations)=>!observations.some(o=>o.case_id===c.id&&o.status==='submitted'&&o.stage!=='d1'&&validStage$2(o.stage));
function stageButtons(c,observations,responses,active,photos=[]){
 return caseStageActivity$2(c,observations,photos).stages.map(({day,stage,status,photoCount})=>{
  const d=stageDateInfo$2(c,day,observations,responses);
  const state=(status==='submitted'?'已提交':status==='draft'?'草稿待提交':'')+(photoCount?(status?' · ':'')+'照片 '+photoCount+' 张':'');
  return '<button class="stage-button '+(active===stage?'active ':'')+(d.completed?'done':status==='draft'?'draft':'')+'" data-stage="'+stage+'"'+(!status&&!photoCount&&!d.actual?' data-empty-stage':'')+(active===stage?' aria-current="step"':'')+'><strong>'+(day===1?'首次观察':'第'+day+'天')+'</strong><small>'+(d.actual?'实际 ':'约定 ')+date$2((d.actual||d.planned).slice(5))+'</small>'+(state?'<span class="stage-save-state">'+state+'</span>':'')+(d.actual&&d.actual!==d.original?'<em>原计划 '+date$2(d.original.slice(5))+'</em>':'')+'</button>';
 }).join('');
}
function stageRail(c,observations,responses,active,photos=[],{collapsed=false}={}){
 const buttons=stageButtons(c,observations,responses,active,photos);
 return (buttons.includes('data-empty-stage')?'<div class="stage-view-actions"><button type="button" class="text-btn" data-toggle-empty-stages aria-controls="case-stage-rail" aria-expanded="'+(!collapsed)+'">'+(collapsed?'展开待填写节点':'收起未填节点')+'</button></div>':'')+
  '<div id="case-stage-rail" data-collapse-empty="'+collapsed+'" class="stage-rail case-stage-rail" aria-label="回访节点，可左右滑动">'+buttons+'</div><details class="stage-explanation"><summary>日期随实际回访调整 <span>查看规则</span></summary><p class="small muted">按实际回访日期自动调整后续安排；补填旧记录按实际日期计算。节点不代表连续使用天数。</p></details>';
}
function syncSuggestion(c,observations){
 const next=nextFollow$2(c,observations);if(!next||next.continuing)return null;
 const previous=stageDays$2(c,observations).filter(n=>n<next.day&&schedulingActualDate$2(stageRecord$2(c,observations,n))).at(-1);if(!previous||(previous===1&&firstPlanDates$2(c,'d1')))return null;
 const expected=addDays$2(schedulingActualDate$2(stageRecord$2(c,observations,previous)),next.day-previous);
 return expected===next.date?null:{day:next.day,date:expected};
}
function progressPanel(c,observations,{owner=false}={}){
 const days=stageDays$2(c,observations),ready=extensionReady$2(c,observations),next=nextFollow$2(c,observations),state=c.progress?.state||'active',history=c.progress?.history||[];
 const start=firstPlanDates$2(c,'d1');
 const startInfo=start?'<p>实际开始 <strong>'+date$2(start.startDate)+'</strong> · 第 1–7 天 '+date$2(start.startDate)+' — '+date$2(start.endDate)+'</p>':'';
 const startButton=canSetStart(c,observations)?'<button class="btn tiny" data-action="service-start">'+(start?'修改实际开始日':'设置实际开始日')+'</button>':'';
 return '<section class="service-progress"><div><strong>服务进度 · '+stateLabel(state)+'</strong>'+startInfo+'<p>'+(next?(state==='active'?'下次回访':'下次联系')+' '+date$2(next.date)+(next.date<today$3()?' · 已到约定日期':''):'当前阶段已完成')+'</p></div>'+(owner?'<div class="service-progress-actions">'+startButton+(days.some(n=>!stageRecord$2(c,observations,n))?'<button class="btn secondary tiny" data-action="service-reschedule">调整回访日期</button>':'')+(syncSuggestion(c,observations)?'<button class="btn secondary tiny" data-action="service-sync">按最近回访同步日期</button>':'')+(ready?'<button class="btn tiny" data-action="service-extend">继续服务7天 · 新增第'+(days.at(-1)+7)+'天</button>':'')+'</div>':'')+(history.length?'<details><summary>查看 '+history.length+' 次进度调整</summary>'+history.slice().reverse().map(h=>'<p class="small">'+date$2(String(h.at||'').slice(0,10))+' · '+(h.action==='start'?'确认实际开始':h.action==='rollback'?'撤回后续误填':h.action==='restore_rollback'?'恢复撤回内容':(h.action==='extend'?'新增':h.action==='actual'?'实际回访':'调整')+'第'+esc$5(String(h.stage).slice(1))+'天')+' · '+date$2(h.date)+' · '+stateLabel(h.state)+(h.shift?' · 后续未完成节点一并调整':'')+(h.note?'<br>'+esc$5(h.note):'')+'</p>').join('')+'</details>':'')+'</section>';
}
function progressError(e){const m=String(e?.message||'');return m.includes('service_conflict')?'服务进度刚刚有更新，请刷新档案后重试。':m.includes('service_start_after_followup')?'这份档案已有完成的后续回访。请在「调整回访日期」里安排下一次回访。':m.includes('service_invalid_start_date')?'实际开始日须为今天或更早。':m.includes('service_complete_current_first')?'请先完成当前最后一个回访节点，再增加下一周。':m.includes('service_completed_immutable')?'这个节点已经完成，请调整下一个未完成节点。':m.includes('service_invalid_date')?'日期不能早于建档或上一次已完成的回访。':m.includes('service_not_allowed')?'只有负责这份档案的上医可以调整进度。':'暂未确认保存结果。请重试；重复点击不会重复增加节点。';}
function openActualStart(c,{dialog,save,onSaved}){
 const currentDay=today$3(), start=firstPlanDates$2(c,'d1')?.startDate||currentDay;
 const requestId=requestUUID(), version=c.progress?.version||0;
 dialog('<h2>设置实际开始日</h2><p>实际开始日算第 1 天。待回访节点和第一套产品方案会按这一天重新排期。</p>'+
  '<form id="actual-start-form"><div class="field">'+withFormGuide('<label class="label" for="actual-start-date">实际开始日</label>',formGuideButton('date','实际开始日','','schedule_start'))+
  '<input class="input" type="date" id="actual-start-date" name="date" value="'+esc$5(start)+'" max="'+currentDay+'" required></div>'+
  '<div class="small muted" id="actual-start-preview" aria-live="polite"></div><p role="alert"></p>'+
  '<div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">返回</button>'+
  '<button class="btn" type="submit">保存实际开始日</button></div></form>');
 const form=document.querySelector('#actual-start-form'), input=form.elements.date;
 const preview=form.querySelector('#actual-start-preview'), button=form.querySelector('[type=submit]');
 const update=()=>{
  const value=input.value;
  preview.textContent=input.validity.valid&&validDate$2(value)?
   '第一套方案 '+date$2(value)+' — '+date$2(addDays$2(value,6))+'。第 3 天回访 '+date$2(addDays$2(value,2))+'。第 7 天回访 '+date$2(addDays$2(value,6))+'。':'';
 };
 input.addEventListener('input',update);
 update();
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  e.stopPropagation();
  if(button.disabled||!form.reportValidity())return;
  const payload={p_case_id:c.id,p_action:'start',p_stage:'d1',p_date:input.value,p_state:'active',
   p_shift:true,p_note:'',p_expected_version:version,p_request_id:requestId};
  button.disabled=true;
  const error=form.querySelector('[role=alert]');
  error.textContent='';
  try{await onSaved(await save(payload),payload);}
  catch(err){error.textContent=progressError(err);button.disabled=false;}
 });
}
function openProgress(c,observations,action,{dialog,save,onSaved,suggestedDate=null}){
 const days=stageDays$2(c,observations),extend=action==='extend',pending=days.filter(n=>!stageRecord$2(c,observations,n)),last=days.at(-1),target=extend?last+7:(nextFollow$2(c,observations)?.day||pending[0]),schedule=stageSchedule$2(c,observations);
 if(!target)return;
 const defaultDate=suggestedDate||(extend?addDays$2(stageRecord$2(c,observations,last).actual_date,7):schedule['d'+target]),requestId=requestUUID(),version=c.progress?.version||0;
 dialog('<h2>'+(extend?'再陪伴一周':'调整回访日期')+'</h2><p>'+(extend?'将在原档案中新增第'+target+'天回访，保留此前全部记录。完成后仍可继续增加7天。':'修改下一次回访或联系的约定日期。')+'</p><form id="service-progress-form"><div class="field">'+withFormGuide('<label class="label" for="service-stage">回访节点</label>',formGuideButton('stage','回访节点','','schedule_stage'))+'<select class="input" id="service-stage" name="stage">'+(extend?[target]:[target,...pending.filter(n=>n!==target)]).map(n=>'<option value="d'+n+'">第'+n+'天节点</option>').join('')+'</select></div><div class="field">'+withFormGuide('<label class="label" for="service-date">'+(extend?'下一次回访日期':'新的回访 / 联系日期')+'</label>',formGuideButton('date','回访日期','','schedule_date'))+'<input class="input" type="date" id="service-date" name="date" value="'+defaultDate+'" min="'+(extend?addDays$2(stageRecord$2(c,observations,last).actual_date,1):c.created_on)+'" required></div><div class="field">'+withFormGuide('<label class="label" for="service-state">实际执行状态</label>',formGuideButton('state','实际执行状态','','schedule_state'))+'<select class="input" id="service-state" name="state">'+['active','not_started','paused'].map(s=>'<option value="'+s+'"'+((extend?'active':c.progress?.state||'active')===s?' selected':'')+'>'+stateLabel(s)+'</option>').join('')+'</select></div>'+(!extend?withFormGuide('<label class="service-shift"><input type="checkbox" name="shift" checked> 后续未完成节点按相同天数一起调整</label>',formGuideButton('shift','同步调整后续节点','','schedule_shift')):'')+'<p class="small muted" id="service-preview"></p><div class="field">'+withFormGuide('<label class="label" for="service-note">调整说明（选填）</label>',formGuideButton('note','调整说明','','schedule_note'))+'<textarea class="input" id="service-note" name="note" rows="2" maxlength="500" placeholder="例如：本周未使用，改到下一周；按约保持联系。"></textarea></div><p class="small muted">暂停使用期间仍按约定联系日提醒，不会自动记成已使用。</p><p id="service-error" role="alert"></p><div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">返回</button><button type="submit" class="btn">'+(extend?'确认增加7天':'保存调整')+'</button></div></form>');
 const form=document.querySelector('#service-progress-form'),preview=form.querySelector('#service-preview');
 const update=()=>{const f=new FormData(form),n=Number(String(f.get('stage')).slice(1)),d=f.get('date');if(!validDate$2(d)){preview.textContent='';return;}const shift=Math.round((Date.parse(d)-Date.parse(schedule['d'+n]||d))/86400000);preview.textContent=(extend?'新增节点：':'调整后：')+(extend?[n]:pending.filter(x=>x===n||(f.has('shift')&&x>n))).map(x=>'第'+x+'天 '+(x===n?d:addDays$2(schedule['d'+x],shift)).replaceAll('-','.')).join('；');};
 form.querySelector('[name=stage]').onchange=()=>{form.elements.date.value=schedule[form.elements.stage.value];update();};form.addEventListener('input',update);update();
 form.addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();const b=form.querySelector('[type=submit]');if(b.disabled)return;const f=new FormData(form),payload={p_case_id:c.id,p_action:action,p_stage:f.get('stage'),p_date:f.get('date'),p_state:f.get('state'),p_shift:!extend&&f.has('shift'),p_note:String(f.get('note')||''),p_expected_version:version,p_request_id:requestId};b.disabled=true;form.querySelector('#service-error').textContent='';try{const result=await save(payload);await onSaved(result,payload);}catch(err){form.querySelector('#service-error').textContent=progressError(err);b.disabled=false;}});
}
function demoProgress(c,observations,p){
 const progress=cloneRecordData$2(c.progress||{case_id:c.id,last_day:21,dates:{},history:[],version:0,state:'active'}),before=stageSchedule$2(c,observations),n=Number(p.p_stage.slice(1)),stamp=new Date().toISOString();
 if(p.p_action==='start'){
  if(!canSetStart(c,observations))throw Error('service_start_after_followup');
  if(!validDate$2(p.p_date)||p.p_date>today$3())throw Error('service_invalid_start_date');
  progress.actual_started_on=p.p_date;
  for(const day of stageDays$2(c,observations)){
   if(!stageRecord$2(c,observations,day))progress.dates['d'+day]={date:addDays$2(p.p_date,day-1),updated_at:stamp};
  }
 }else if(p.p_action==='extend'){if(!extensionReady$2(c,observations))throw Error('service_complete_current_first');progress.last_day=n;progress.dates[p.p_stage]={date:p.p_date,updated_at:stamp};}
 else {const delta=Math.round((Date.parse(p.p_date)-Date.parse(before[p.p_stage]))/86400000);for(const day of stageDays$2(c,observations))if(day>=n&&!stageRecord$2(c,observations,day))progress.dates['d'+day]={date:addDays$2(before['d'+day],day===n||p.p_shift?delta:0),updated_at:stamp};}
 progress.state=p.p_state;progress.version++;progress.updated_at=stamp;progress.history.push({action:p.p_action,stage:p.p_stage,date:p.p_date,shift:p.p_shift,state:p.p_state,note:p.p_note,at:stamp,before});return progress;
}

const DAYS=[1,3,7,14,21];
const ITEMS$2=[['spirit','精神'],['sleep','睡眠'],['appetite','食欲'],['bowel','排便'],['mood','情绪']];
const ACTIONS=[['diet','饮食有节'],['movement','运动有度'],['emotion','情志有和'],['rest','起居有常']];
const esc$4=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
function healthRecordTitle(recordName) {
 const name = typeof recordName === 'string' ? recordName.trim() : '';
 return name ? name + '的健康记录' : '我的健康记录';
}
const validToken=t=>/^[a-f0-9]{64}$/.test(t||'');
const dateText$2=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?d.replaceAll('-','.'):'日期未填写';
// Photo labels follow the actual date of their record, including old publication snapshots.
// taken_on is historical upload metadata and may predate a correction to the visit date.
function recordPhotoDate(stage,photo){
 if(stage?.withheld)return null;
 return /^\d{4}-\d{2}-\d{2}$/.test(stage?.actual_date||'')?stage.actual_date:photo?.taken_on||null;
}
function journeyPhotoCandidates(content,photos=[]){
 const stages=new Map((content?.stages||[]).map(s=>[s.stage,s]));
 return photos.map((photo,index)=>({photo,index,stage:stages.get(photo.stage)}))
 .filter(x=>x.stage?.recorded&&!x.stage.withheld)
 .sort((a,b)=>Number(a.stage.day)-Number(b.stage.day)||a.index-b.index)
 .map(({photo,stage})=>({...photo,record_date:recordPhotoDate(stage,photo)}));
}
const imageSafe=s=>/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(s||'')&&s.length<=180000;
const today$2=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function link$1(mode,token,base=globalThis.location?.href){if(!['manage','share'].includes(mode)||!validToken(token))throw Error('链接暂不可用');const u=new URL(base);u.search='';u.hash=(mode==='manage'?'m=':'s=')+token;return u.href;}
function initialOptions(content){return {stages:content.stages.filter(s=>s.recorded).map(s=>s.stage),ratings:true,quote:true,actions:false,photos:[],days:7,title:'我的健康记录',note:'',consent:false};}
function previewContent(content,o){return {title:o.title.trim()||'我的健康记录',note:o.note,stages:content.stages.map(a=>{if(!o.stages.includes(a.stage))return {stage:a.stage,day:a.day,recorded:false,withheld:true,photos:[]};const {ratings,quote,actions,photos,...v}=a;return {...v,...(o.ratings&&ratings?{ratings}:{}),...(o.quote&&quote?{quote}:{}),...(o.actions&&actions?{actions}:{}),photos:(photos||[]).filter(p=>o.photos.includes(p.id))};})};}
function stageStatus(s,current=today$2()){return s.withheld?'留给自己':s.recorded?'已记录':s.scheduled_date>current?'慢慢走到这里':'等你留下记录';}
function scoresHTML(r){return '<div class="scores">'+ITEMS$2.map(([k,l])=>'<div><span>'+l+'</span><strong>'+(Number.isInteger(r?.[k])&&r[k]>=1&&r[k]<=5?r[k]:'—')+'</strong><small>/ 5</small></div>').join('')+'</div><p class="caption">1 差 · 2 偏差 · 3 一般 · 4 较好 · 5 很好；“—”表示未评价。</p>';}
function stageHTML(s,{interactivePhotos=true}={}){
 if(!s)return '';
 const title={1:'从认识此刻的自己开始',3:'停一停，听听自己的感受',7:'把这一周，轻轻记下来',14:'回头看看走过的日子',21:'这一段的记录，留给以后的自己'}[s.day]||'继续把这一周，认真留下来';
 let body='';
 if(s.recorded){
  if(s.ratings)body+=scoresHTML(s.ratings);
  if(s.source)body+='<p class="source">记录来源 · '+esc$4(s.source)+'</p>';
  if(s.quote)body+='<blockquote><span>当时留下的话</span><p>'+esc$4(s.quote)+'</p></blockquote>';
  if(s.actions&&Object.keys(s.actions).length)body+='<dl class="habits">'+ACTIONS.filter(([k])=>s.actions[k]).map(([k,l])=>'<div><dt>'+l+'</dt><dd>'+esc$4(s.actions[k])+'</dd></div>').join('')+'</dl>';
  if(s.photos?.length)body+='<div class="photos">'+s.photos.filter(p=>imageSafe(p.image)).map(p=>'<figure>'+(interactivePhotos?'<button class="photo-open" data-photo="'+esc$4(p.id)+'" aria-label="放大第'+s.day+'天照片">':'<div>')+'<img src="'+esc$4(p.image)+'" alt="第'+s.day+'天，经选择的记录照片" loading="lazy">'+(interactivePhotos?'</button>':'</div>')+'<figcaption>'+dateText$2(recordPhotoDate(s,p))+'</figcaption></figure>').join('')+'</div>';
  if(!s.ratings&&!s.quote&&!s.photos?.length&&!Object.keys(s.actions||{}).length)body+='<p class="empty-note">这一天，留下过一次记录。具体内容留给了自己。</p>';
 }else body='<p class="empty-note">'+(s.withheld?'这一页，暂时留给自己。':'不必赶进度。愿意的时候，再把真实的感受记下来。')+'</p>';
 return '<article class="stage-story"><div class="story-heading"><div><p class="eyebrow">第 '+s.day+' 天</p><h2>'+title+'</h2></div><span class="date">'+(s.recorded?dateText$2(s.actual_date):stageStatus(s))+'</span></div>'+body+'</article>';
}
const DEMO_CONTENT={started_on:'2026-11-12',stages:DAYS.map((n,i)=>({stage:'d'+n,day:n,scheduled_date:new Date(Date.UTC(2026,10,11+n)).toISOString().slice(0,10),recorded:i<3,photos:[],...(i<3?{actual_date:'2026-11-'+String(11+n).padStart(2,'0'),source:'本人自评',ratings:{spirit:[3,3,4][i],sleep:[2,3,3][i],appetite:[3,4,3][i],bowel:[3,null,4][i],mood:[3,3,4][i]},quote:['想试着认真记下自己的状态，从今天开始。','这两天工作比较忙。昨晚早点放下手机，给自己留了一会儿安静的时间。','一周过去，状态也有起伏。能停下来听听自己的感受，我觉得很好。'][i],actions:i?{diet:'部分落实',movement:'部分落实',rest:'已落实',emotion:'尚未约定'}:{}}:{})}))};

const journeyEntry=c=>'<button type="button" class="btn secondary tiny" data-journey-case="'+esc$4(c.id)+'">记录分享 ↗</button>';
function openJourneyOwner(c,context){return withLoading({theme:'journey',title:'正在整理服务历程'},()=>openJourneyContent(c,context));}
async function openJourneyContent(c,{db,demo,dialog,notify}){
 if(demo){dialog('<h2>一份有温度的记录</h2><p>客户打开自己的记录页后，可以选择内容、预览，再点击分享。</p><p class="small muted">此处为虚构示例，不包含客户资料。</p><div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">关闭</button><a class="btn" href="./journey/#demo" target="_blank" rel="noopener noreferrer">看看示例 ↗</a></div>');return;}
 const title=healthRecordTitle(c.name);
 const result=await db.rpc('preview_record_journey',{p_case_id:c.id});if(result.error)throw result.error;const state=result.data;
 if(state?.status!=='ready')throw Error('暂时无法打开这份记录。');
 state.photo_candidates=journeyPhotoCandidates(state.content,state.photo_candidates);
 const photoUrls=new Map();if(state.photo_candidates.length){const r=await db.storage.from('case-photos').createSignedUrls(state.photo_candidates.map(p=>p.storage_path),120);if(!r.error)for(const p of r.data||[])if(p.signedUrl)photoUrls.set(p.path,p.signedUrl);}
 const url=t=>new URL('./journey/#m='+t,location.href).href;
 dialog('<div class="journey-owner"><div class="eyebrow">把记录，还给认真生活的本人</div><h2>'+esc$4(title)+'</h2><p>让本人回看，也能自己分享。</p><p class="small muted">本人入口可以查看和管理分享，请只发给本人。客户想分享给朋友时，会在页面里生成另一条只读链接。</p><details class="journey-owner-preview"><summary>预览将交给本人的文字与评分</summary>'+state.content.stages.filter(s=>s.recorded).map(stageHTML).join('')+(!state.content.stages.some(s=>s.recorded)?'<p>目前还没有完成的记录。后续记录完成后，回来更新这份页面。</p>':'')+'</details>'+(state.photo_candidates.length?'<fieldset class="journey-owner-photos"><legend>交给本人回看的照片（选填，最多10张）</legend>'+state.photo_candidates.map(p=>'<label>'+(photoUrls.has(p.storage_path)?'<img src="'+esc$4(photoUrls.get(p.storage_path))+'" alt="第'+p.stage.slice(1)+'天待选照片" loading="lazy">':'<span class="small">照片预览暂未载入，请重新打开后再选择。</span>')+'<span><input type="checkbox" name="journey-photo" value="'+esc$4(p.id)+'" '+(!photoUrls.has(p.storage_path)?'disabled':'')+'>第 '+p.stage.slice(1)+' 天 · '+dateText$2(p.record_date)+'</span></label>').join('')+'<p class="small muted">保留原照片另存预览图。本人再次分享时，还要单独勾选照片。</p></fieldset>':'')+'<label class="journey-owner-consent"><input type="checkbox" id="journey-owner-consent"><span>我已向本人说明并征得同意，将以上记录交给本人查看；本人入口只发给本人。</span></label><p class="small muted">页面保留确认时的记录。新增内容后，请回到这里更新；客户已发给朋友的分享页由客户自己决定是否更新。</p><p id="journey-owner-error" class="small" role="alert"></p><div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">关闭</button><button class="btn" id="publish-journey">'+(state.manage_token?'确认并更新本人记录页':'确认并开启本人记录页')+'</button></div>'+(state.manage_token?'<div class="journey-existing"><a class="text-btn" href="'+esc$4(url(state.manage_token))+'" target="_blank" rel="noopener noreferrer">打开现有本人记录页 ↗</a><button class="text-btn" id="close-journey">关闭本人入口及全部分享</button></div>':'')+'</div>');
 let pending=false;const modal=document.querySelector('#dialog'),cancelSaving=e=>{if(pending)e.preventDefault();};modal.addEventListener('cancel',cancelSaving);modal.addEventListener('close',()=>modal.removeEventListener('cancel',cancelSaving),{once:true});
 document.querySelector('#publish-journey').addEventListener('click',async event=>{
  if(pending)return;const error=document.querySelector('#journey-owner-error');error.textContent='';
  if(!document.querySelector('#journey-owner-consent').checked){error.textContent='请先确认已经征得本人同意。';return;}
  const ids=[...document.querySelectorAll('[name="journey-photo"]:checked')].map(x=>x.value);if(ids.length>10){error.textContent='一次最多选择10张照片。';return;}
  const button=event.currentTarget,loading=beginLoading({theme:'journey',title:'正在准备本人记录页'});pending=true;modal.querySelectorAll('button,input,a').forEach(el=>{if(el.tagName!=='A')el.disabled=true;});button.textContent='正在准备本人记录页…';
  try{const previews=[];for(const id of ids){const photo=state.photo_candidates.find(p=>p.id===id);button.textContent='正在准备照片 '+(previews.length+1)+' / '+ids.length;loading.update(button.textContent);const r=await db.storage.from('case-photos').download(photo.storage_path);if(r.error)throw r.error;previews.push({id,image:await thumbnail(r.data)});}
   button.textContent='正在保存记录页…';loading.update('正在保存记录页');const r=await db.rpc('publish_record_journey',{p_case_id:c.id,p_photo_previews:previews,p_confirm:true});if(r.error)throw r.error;
   const target=url(r.data.token),text=title+'\n\n给你留了一份这段时间的记录。\n有空时，慢慢看看自己的感受。页面里的“分享我的记录”，可以挑选内容分享给你信任的人。\n这是你的本人管理入口，请自己保管：\n'+target;
   dialog('<h2>'+esc$4(title)+'</h2><p class="small muted">本人入口有效至 '+dateText$2(r.data.expires_at.slice(0,10))+'。请只发给本人；分享给朋友请在记录页内点“分享我的记录”。</p><textarea id="journey-owner-copy" class="input" rows="7" readonly>'+esc$4(text)+'</textarea><p id="journey-owner-copy-status" class="small" role="status"></p><div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">关闭</button><a class="btn secondary" href="'+esc$4(target)+'" target="_blank" rel="noopener noreferrer">打开记录页 ↗</a><button class="btn" id="copy-journey">复制本人入口与说明</button></div>');
   document.querySelector('#copy-journey').addEventListener('click',async()=>{const area=document.querySelector('#journey-owner-copy');try{await navigator.clipboard.writeText(area.value);document.querySelector('#journey-owner-copy-status').textContent='已复制，请发给本人。';}catch{area.focus();area.select();document.querySelector('#journey-owner-copy-status').textContent='请长按以上文字复制。';}});
  }catch(e){error.textContent='这次没有完成，请稍后重试。原有记录保持不变。';modal.querySelectorAll('button,input').forEach(el=>el.disabled=false);button.textContent='重试准备记录页';}finally{loading.finish();pending=false;}
 });
 document.querySelector('#close-journey')?.addEventListener('click',async event=>{if(pending)return;if(!confirm('关闭后，本人入口和已经发出的分享链接都将失效。原档案保留。确定关闭吗？'))return;pending=true;event.currentTarget.disabled=true;try{const r=await withLoading({theme:'journey',title:'正在关闭记录入口'},()=>db.rpc('close_record_journey',{p_case_id:c.id}));if(r.error)throw r.error;document.querySelector('#dialog').close();notify('本人入口与分享已关闭，原档案仍保留。');}catch{document.querySelector('#journey-owner-error').textContent='暂时没有完成关闭，请稍后重试。';event.currentTarget.disabled=false;}finally{loading.finish();pending=false;}});
}
async function thumbnail(blob){
 const src=URL.createObjectURL(blob);
 try{
  const img=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  // Ten previews and their JSON wrapper stay below the existing 1 MiB account gateway.
  for(const edge of [600,500,400,320]){
   const ratio=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const quality of [.72,.6,.48]){const result=canvas.toDataURL('image/jpeg',quality);if(result.startsWith('data:image/jpeg;base64,/9j/')&&result.length<=85000)return result;}
  }
  throw Error('照片暂时无法准备，请换一张或稍后再试。');
 }finally{URL.revokeObjectURL(src);}
}

function latestSelf(rows,caseId,stage){return rows.filter(r=>r.case_id===caseId&&r.stage===stage).sort((a,b)=>String(b.submitted_at).localeCompare(String(a.submitted_at))||String(b.id).localeCompare(String(a.id)))[0]||null;}
function projectedSelf(record,rows,caseId,stage){
 const saved=record?.data?.clientSelfId&&rows.find(r=>r.id===record.data.clientSelfId&&r.case_id===caseId&&r.stage===stage);
 if(saved)return saved;
 if(record?.data?.clientSelfId)return {id:record.data.clientSelfId,ratings:record.data.ratings,quote:record.data.quote||'',submitted_at:record.data.clientSelfSubmittedAt};
 // Existing manual records are not silently replaced. A new/empty stage can use the received self-report.
 if(record&&(record.data?.quote||ITEMS$4.some(([k])=>record.data?.ratings?.[k]!=null)))return null;
 return latestSelf(rows,caseId,stage);
}
function selfRatings(ratings){return '<div class="ratings self-readonly-ratings">'+ITEMS$4.map(([k,l])=>'<div class="rating-row"><span>'+l+'</span><strong>'+(ratings?.[k]??'未评')+'</strong><input type="hidden" name="rating_'+k+'" value="'+(ratings?.[k]??0)+'"></div>').join('')+'<p class="small muted">来自客户自评，原始评分保留。需要更正时请重新邀请客户填写。</p></div>';}
const time=v=>v?new Date(v).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'';
function responseBody(r){return '<div class="self-score-strip">'+ITEMS$4.map(([k,l])=>'<span>'+l+'<b>'+(r.ratings?.[k]??'未评')+'</b></span>').join('')+'</div>'+(r.stage!=='d1'?'<dl class="self-action-list">'+ACTIONS$1.map(([k,l])=>'<div><dt>'+l+'</dt><dd>'+esc$9(r.actions?.[k]||'未填写')+'</dd></div>').join('')+'</dl>':'')+(r.quote?'<blockquote class="self-quote"><span>客户原话</span><p>'+esc$9(r.quote)+'</p></blockquote>':'<p class="small muted">客户未补充文字感受。</p>')+'<p class="small muted">实际记录 '+esc$9(r.actual_date)+' · 提交 '+esc$9(time(r.submitted_at))+'</p>';}
function selfPanel(c,stage,rows,observations,{owner=false,error='',demo=false}={}){
 const list=rows.filter(r=>r.case_id===c.id&&r.stage===stage).sort((a,b)=>String(b.submitted_at).localeCompare(String(a.submitted_at))),latest=list[0],record=observations.find(o=>o.case_id===c.id&&o.stage===stage),used=projectedSelf(record,rows,c.id,stage);
 return '<section class="panel client-self-panel" data-self-panel><div class="self-panel-heading"><div><h2>'+esc$9(stageLabel(stage))+'</h2><p>客户自评与上医记录分别保存。</p></div><div class="self-status"><span class="badge '+(latest?'':'outline')+'">客户'+(error?'待刷新':latest?'已填写':'待填写')+'</span><span class="badge outline">上医记录'+(record?.status==='submitted'?'已完成':'待完成')+'</span></div></div>'+(owner?'<div class="self-tools"><button type="button" class="btn" data-self-case="'+esc$9(c.id)+'" data-self-action="copy" data-self-stage="'+stage+'">复制自评链接</button><button type="button" class="btn secondary" data-self-case="'+esc$9(c.id)+'" data-self-action="refresh">刷新客户反馈</button></div>':'')+(error?'<p class="self-load-error" role="alert">'+esc$9(error)+'</p>':'')+(latest?responseBody(latest)+(owner&&used?.id!==latest.id?'<button type="button" class="btn secondary" data-self-case="'+esc$9(c.id)+'" data-self-action="apply" data-response-id="'+esc$9(latest.id)+'">将这份自评填入本次记录</button>':''):'<p class="self-empty">把本节点链接发给客户，收到的评分与感受会显示在这里。照片、舌象判断与方案继续由上医填写。</p>')+(list.length>1?'<details class="self-history"><summary>查看之前的 '+(list.length-1)+' 份自评原记录</summary>'+list.slice(1).map(r=>'<article>'+responseBody(r)+'</article>').join('')+'</details>':'')+(owner?'<details class="self-link-options"><summary>链接管理</summary><p class="small muted">有效期 45 天，仅供本客户本节点填写。更正会生成新链接并保留原记录。</p><button type="button" class="text-btn" data-self-case="'+esc$9(c.id)+'" data-self-action="renew" data-self-stage="'+stage+'">重新邀请填写 / 更正</button><button type="button" class="text-btn" data-self-case="'+esc$9(c.id)+'" data-self-action="revoke" data-self-stage="'+stage+'">停用当前链接</button></details>':'')+'</section>';
}
function selfOverview(c,rows,observations,{owner=false,error=''}={}){
 return '<section class="panel"><div class="self-panel-heading"><h2>服务节点 · 客户自评</h2><button type="button" class="btn secondary tiny" data-self-case="'+esc$9(c.id)+'" data-self-action="refresh">刷新客户反馈</button></div><p class="small muted">选择对应节点发送，一人一条链接；客户无需注册。舌象照片与判断由上医记录。</p>'+(error?'<p role="alert">'+esc$9(error)+'</p>':'')+'<div class="self-stage-list">'+stageDays$2(c,observations).map(day=>{const stage='d'+day,r=latestSelf(rows,c.id,stage),o=observations.find(o=>o.case_id===c.id&&o.stage===stage);return '<div><a href="#/case/'+esc$9(c.id)+'?stage='+stage+'"><strong>第 '+day+' 天</strong><small>客户'+(error?'待刷新':r?'已填写':'待填写')+' · 上医记录'+(o?.status==='submitted'?'已完成':'待完成')+'</small></a>'+(owner?'<button type="button" class="btn secondary tiny" data-self-case="'+esc$9(c.id)+'" data-self-action="copy" data-self-stage="'+stage+'">复制自评链接</button>':'')+'</div>';}).join('')+'</div></section><section class="panel"><h2>客户评分对照</h2><div class="self-table-wrap"><table class="self-score-table"><thead><tr><th>项目</th>'+stageDays$2(c,observations).map(n=>'<th>第'+n+'天</th>').join('')+'</tr></thead><tbody>'+ITEMS$4.map(([k,l])=>'<tr><th>'+l+'</th>'+stageDays$2(c,observations).map(n=>'<td>'+(latestSelf(rows,c.id,'d'+n)?.ratings?.[k]??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="small muted">显示各节点最新的客户自评。“—”表示尚未填写或本人未评，分数不代表诊断结论。</p></section>';
}
function selfLink(token,location){if(!/^[a-f0-9]{64}$/.test(token||''))throw Error('未获得有效链接，请重试。');return new URL('./self/',location.origin+location.pathname).href+'#'+token;}
async function loadSelf(db,caseId){const r=await db.from('client_self_responses').select('id,case_id,stage,actual_date,ratings,actions,quote,submitted_at').eq('case_id',caseId).order('submitted_at',{ascending:false});if(r.error)throw r.error;return r.data||[];}

// Email confirmation only. Never log or persist verification tokens.
const pendingKey = 'hhq-pending-signup-email';
function rememberPendingEmail(email, storage) {
  try { (storage || globalThis.sessionStorage)?.setItem(pendingKey, String(email || '').trim()); } catch {}
}
function pendingEmail(storage) {
  try { return (storage || globalThis.sessionStorage)?.getItem(pendingKey) || ''; } catch { return ''; }
}
function forgetPendingEmail(storage) {
  try { (storage || globalThis.sessionStorage)?.removeItem(pendingKey); } catch {}
}
function verificationUrl(location) {
  const base = new URL(location.href || location.origin + location.pathname);
  if (['www.hehuaqing.com', 'hehuaqing.com', 'xuyilong0314-svg.github.io'].includes(base.hostname)) return 'https://www.hehuaqing.com/account/verify/';
  return new URL('/account/verify/', base).href;
}
function readVerificationLink(location) {
  const hash = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
  const query = new URLSearchParams(location.search || '');
  const token = hash.get('token_hash') || query.get('token_hash') || '';
  const type = hash.get('type') || query.get('type') || '';
  if (!token) return null;
  if (!['email', 'signup', 'magiclink'].includes(type) || !/^[a-f0-9]{40,128}$/i.test(token)) return {invalid: true};
  return {token_hash: token, type: 'email'};
}
function linkCredentials(value) {
  const invalid = () => Object.assign(Error('请长按邮件里的验证按钮，复制完整链接后再粘贴。'), {code: 'confirmation_input'});
  let url; try { url = new URL(String(value || '').trim()); } catch { throw invalid(); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) throw invalid();
  if (url.hostname === 'www.hehuaqing.com' && url.pathname === '/account/verify/') {
    const parsed = readVerificationLink(url); if (parsed && !parsed.invalid) return parsed;
  }
  if (url.hostname !== 'mdwbtgjyrdqfwupvadir.supabase.co' || url.pathname !== '/auth/v1/verify') throw invalid();
  const token = url.searchParams.get('token') || url.searchParams.get('token_hash') || '';
  const type = url.searchParams.get('type');
  if (!['email', 'signup', 'magiclink'].includes(type) || !/^[a-f0-9]{40,128}$/i.test(token)) throw invalid();
  return {token_hash: token, type: 'email'};
}
async function confirmEmail(auth, credentials) {
  const result = await auth.verifyOtp(credentials);
  if (result.error) throw result.error;
  const session = result.data?.session;
  if (!session?.access_token || !session.user?.id) throw Object.assign(Error('verification_session_missing'), {code: 'confirmation_incomplete'});
  const verified = await auth.getUser(session.access_token);
  if (verified.error) throw verified.error;
  const user = verified.data?.user;
  if (!user || user.id !== session.user.id || !user.email_confirmed_at || (credentials.email && user.email?.toLowerCase() !== credentials.email.toLowerCase())) {
    throw Object.assign(Error('verification_identity_mismatch'), {code: 'confirmation_incomplete'});
  }
  return user;
}
async function resendConfirmation(auth, email, redirectTo) {
  email = String(email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(Error('请填写注册时使用的邮箱。'), {code: 'confirmation_input'});
  const result = await auth.resend({type: 'signup', email, options: {emailRedirectTo: redirectTo}});
  if (result.error) throw result.error;
}
function confirmationError(error) {
  if (error?.code === 'confirmation_input') return error.message;
  if (['otp_expired', 'otp_disabled', 'validation_failed'].includes(error?.code)) return '验证链接已失效。若已经验证过，请直接登录；否则重新发送验证邮件，并使用最新一封。';
  if (error?.status === 429 || String(error?.code || '').startsWith('over_')) return '发送或验证过于频繁，请稍后使用原邮箱再试。';
  if (error?.code === 'confirmation_incomplete') return '暂时未能确认登录状态。若邮箱已验证，请用原邮箱和密码登录。';
  if (error?.code === 'email_address_not_authorized') return '邮件服务暂时无法发送，请联系网站管理员。';
  return '暂时连接不到账号服务，请稍后重试。也可在手机浏览器中打开本页面重试。';
}

const esc$3=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function emailStatus(db){
  const {data,error}=await db.rpc('site_email_status');if(error)throw error;
  if(!data||typeof data.verified!=='boolean'||!data.email)throw Error('email_status_unavailable');
  return data;
}
async function completeEmailVerification(db,expectedUserId){
  const {data:session,error:sessionError}=await db.auth.getSession();if(sessionError)throw sessionError;
  const token=session?.session?.access_token;if(!token)throw {code:'confirmation_incomplete'};
  const {data,error}=await db.auth.getUser(token);if(error)throw error;
  const user=data?.user;
  if(!user||user.id!==session.session.user.id||(expectedUserId&&user.id!==expectedUserId))throw {code:'verification_account_mismatch'};
  const result=await db.rpc('complete_site_email_verification');if(result.error)throw result.error;
  if(result.data?.verified!==true||result.data.email.toLowerCase()!==user.email?.toLowerCase())throw {code:'confirmation_incomplete'};
  return {user,status:result.data,session:session.session};
}
async function requestEmailVerification(db,location,expectedEmail){
  const {data,error}=await db.auth.getUser();if(error)throw error;
  const user=data?.user;if(!user?.id||!user.email)throw {code:'login_required'};
  if(expectedEmail&&user.email.toLowerCase()!==expectedEmail.toLowerCase())throw {code:'verification_account_mismatch'};
  const status=await emailStatus(db);
  if(status.email.toLowerCase()!==user.email.toLowerCase())throw {code:'verification_account_mismatch'};
  if(status.verified)return {alreadyVerified:true,user};
  const response=await db.auth.signInWithOtp({email:user.email,options:{shouldCreateUser:false,emailRedirectTo:verificationUrl(location)}});
  if(response.error)throw response.error;
  return {alreadyVerified:false,user};
}
function emailError(error){
  if(error?.code==='login_required')return '请先登录，再验证您的邮箱。';
  if(error?.code==='verification_account_mismatch')return '这封邮件与当前登录的账号不同。请返回个人页，确认账号后再验证。';
  if(error?.message?.includes('email_proof_required'))return '还没有收到有效的邮件验证凭证。请打开最新邮件中的链接后再确认。';
  if(error?.status===429||String(error?.code||'').startsWith('over_'))return '邮件发送或验证暂时受限，请稍后再试。您的账号已注册，可以继续使用。';
  return confirmationError(error);
}
async function mountEmailPanel(db,element,location=globalThis.location){
  if(!element)return;
  element.innerHTML='<h2>邮箱验证</h2><div class="hhq-loading-inline">'+loadingMarkup('正在读取邮箱状态','您可以先使用其他功能。',{theme:'account',note:'状态就绪后会自动显示。'})+'</div>';
  let status;
  try{status=await emailStatus(db);}catch{
    if(element.isConnected)element.innerHTML='<h2>邮箱验证</h2><p>暂时无法读取邮箱状态，不影响继续使用账号。</p><button type="button" class="secondary" data-email-retry>重试</button>';
    element.querySelector('[data-email-retry]')?.addEventListener('click',()=>mountEmailPanel(db,element,location));return;
  }
  if(!element.isConnected)return;
  element.innerHTML='<div class="email-heading"><h2>邮箱验证</h2><span class="email-badge '+(status.verified?'verified':'')+'">'+(status.verified?'已验证':'尚未验证')+'</span></div><p class="email-address">'+esc$3(status.email)+'</p>'+(status.verified?'<p>已确认这个邮箱由您使用。</p>':'<p>账号已经注册，可以先使用。方便时验证邮箱，便于找回密码和接收账号通知。</p><button type="button" class="secondary" data-send-email>验证邮箱</button><a class="email-link" href="'+esc$3(verificationUrl(location))+'">已有验证邮件？</a><p class="email-feedback" role="status" aria-live="polite"></p>');
  const button=element.querySelector('[data-send-email]');if(!button)return;
  let remaining=0,timer;
  const tick=()=>{if(!element.isConnected){clearInterval(timer);return;}remaining--;button.textContent=remaining>0?remaining+' 秒后可重新发送':'重新发送验证邮件';button.disabled=remaining>0;if(remaining<=0)clearInterval(timer);};
  button.addEventListener('click',async()=>{
    if(button.disabled)return;button.disabled=true;button.textContent='正在发送…';
    const feedback=element.querySelector('.email-feedback'),loading=beginLoading({theme:'account',title:'正在发送验证邮件'});
    try{
      const result=await requestEmailVerification(db,location,status.email);
      if(result.alreadyVerified){await mountEmailPanel(db,element,location);return;}
      feedback.textContent='请求已提交，请查看收件箱和垃圾箱，打开最新邮件中的链接完成验证。您也可以稍后再验证。';
      remaining=60;button.textContent='60 秒后可重新发送';timer=setInterval(tick,1000);
    }catch(error){feedback.textContent=emailError(error);button.disabled=false;button.textContent='重新发送验证邮件';}finally{loading.finish();}
  });
}

// Images stay in this browser, including private health plans. No upload is needed.
function blobToImageURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('图片读取失败，请关闭后重新生成。'));
    reader.readAsDataURL(blob);
  });
}
function imageFile(blob, filename) {
  try { return new File([blob], filename, {type:blob.type || 'image/png'}); } catch { return null; }
}
function canShareImages(files, nav = navigator) {
  try { return Boolean(files.every(Boolean) && typeof nav.share === 'function' && typeof nav.canShare === 'function' && nav.canShare({files})); } catch { return false; }
}
function canShareImage(file, nav = navigator) {
  return canShareImages([file], nav);
}
function element(tag, text, cls) {
  const node = document.createElement(tag); if (text) node.textContent = text; if (cls) node.className = cls; return node;
}
function styles() {
  if (document.getElementById('hhq-image-save-style')) return;
  const style = element('style'); style.id = 'hhq-image-save-style';
  style.textContent = `.hhq-image-save{box-sizing:border-box;width:min(620px,calc(100% - 24px));max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px);margin:auto;padding:0;border:1px solid #d9dfd6;border-radius:16px;background:#faf9f4;color:#214638;box-shadow:0 24px 100px #0005;overflow:auto;font:16px/1.6 system-ui,sans-serif;text-align:left}.hhq-image-save::backdrop{background:#10251ed1}.hhq-image-save.hhq-image-save-fallback{position:fixed;inset:12px;z-index:2147483647;box-shadow:0 0 0 100vmax #10251ed1}.hhq-image-save *{box-sizing:border-box}.hhq-image-save [hidden]{display:none!important}.hhq-image-save header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;background:#faf9f4;border-bottom:1px solid #d9dfd6}.hhq-image-save h2{margin:0;font:600 21px/1.5 Georgia,"Songti SC",serif}.hhq-image-save button,.hhq-image-save a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:10px 14px;border:1px solid #becbc2;border-radius:7px;background:transparent;color:#214638;font:500 15px/1.5 system-ui,sans-serif;text-decoration:none;cursor:pointer}.hhq-image-save button:focus-visible,.hhq-image-save a:focus-visible{outline:3px solid #a6874b;outline-offset:2px}.hhq-image-save p{margin:14px 18px;font:inherit}.hhq-image-save .hhq-image-save-guide{font-weight:600}.hhq-image-save img{display:block;width:calc(100% - 36px);height:auto;max-width:none;max-height:none;margin:16px 18px;border-radius:2px;-webkit-touch-callout:default!important;-webkit-user-select:auto!important;user-select:auto!important;touch-action:auto;pointer-events:auto!important}.hhq-image-save-actions{display:flex;gap:10px;flex-wrap:wrap;margin:16px 18px}.hhq-image-save-actions>*{flex:1 1 160px}.hhq-image-save-actions button{background:#214638;color:#fff;border-color:#214638}.hhq-image-save .hhq-image-save-status{font-size:13px;color:#596a60;padding-bottom:max(6px,env(safe-area-inset-bottom))}.hhq-image-save button:disabled{opacity:.6;cursor:wait}`;
  style.textContent += '.hhq-image-save .hhq-image-save-pages{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:16px 18px;font-size:14px}.hhq-image-save .hhq-image-save-pages button:disabled{cursor:default}';
  document.head.append(style);
}
function openImageSave({blob, filename = '分享图片.png', title = '保存图片', alt = '长按这张图片保存', width, height, pages}) {
  styles();
  const images = pages?.length ? pages : [{blob,filename,width,height}];
  const multiple = images.length > 1;
  const opener = document.activeElement, modal = element('dialog', '', 'hhq-image-save');
  modal.setAttribute('aria-label',title); modal.setAttribute('aria-modal','true');
  const head = element('header'), heading = element('h2',title), closeButton = element('button','关闭'); closeButton.type = 'button';
  head.append(heading,closeButton);
  const guide = element('p','长按下方图片，选择“保存图片”或“存储图像”。','hhq-image-save-guide');
  const img = element('img'); img.alt = alt; img.hidden = true;
  const actions = element('div','','hhq-image-save-actions');
  const native = element('button',multiple?'系统保存 / 分享全部':'系统保存 / 分享'); native.type = 'button'; native.hidden = true;
  const download = element('a',multiple?'下载本张图片':'下载图片文件'); download.hidden = true;
  const status = element('p','正在准备图片…','hhq-image-save-status'); status.setAttribute('role','status');
  const pageNav = element('nav','','hhq-image-save-pages');
  pageNav.setAttribute('aria-label','图片页码');
  const previous = element('button','上一张'), next = element('button','下一张'), position = element('span');
  previous.type = next.type = 'button'; position.setAttribute('aria-live','polite');
  pageNav.append(previous,position,next);
  actions.append(native,download); modal.append(head,guide);
  if (multiple) modal.append(pageNav);
  modal.append(actions,img,status); document.body.append(modal);
  let disposed = false;
  const cleanup = () => { if (disposed) return; disposed = true; modal.remove(); if (opener?.isConnected) opener.focus({preventScroll:true}); };
  const close = () => { if (typeof modal.close === 'function' && modal.open) modal.close(); cleanup(); };
  closeButton.onclick = close; modal.addEventListener('close',cleanup,{once:true});
  modal.addEventListener('keydown',e => {if (e.key === 'Escape') {e.preventDefault();close();}});
  modal.addEventListener('click',e => {if(e.target === modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
  if (typeof modal.showModal === 'function') modal.showModal();
  else {modal.setAttribute('open','');modal.setAttribute('role','dialog');modal.classList.add('hhq-image-save-fallback');}
  closeButton.focus({preventScroll:true});
  const files = images.map(image => imageFile(image.blob,image.filename));
  const mobile = /Android|iPhone|iPad|iPod|MicroMessenger/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1;
  guide.textContent = multiple ? '共 '+images.length+' 张，可逐张长按保存或下载。' : mobile ? '长按下方图片，选择“保存图片”或“存储图像”。' : '点击“下载图片文件”保存；手机上可长按图片保存。';
  let active = 0, request = 0;
  function showImage(index) {
    active = index;
    const id = ++request, image = images[index];
    previous.disabled = index === 0; next.disabled = index === images.length-1;
    position.textContent = (index+1)+' / '+images.length;
    img.hidden = download.hidden = true;
    img.removeAttribute('src'); download.removeAttribute('href');
    status.textContent = '正在准备图片…';
    blobToImageURL(image.blob).then(url => {
      if (disposed || id !== request) return;
      img.src = url; img.hidden = false;
      download.href = url; download.download = image.filename; download.hidden = false;
      native.hidden = !canShareImages(files);
      status.textContent = (image.width && image.height ? `${image.width} × ${image.height} · PNG 图片。` : '') + (native.hidden ? '如未出现保存选项，可下载图片文件，在浏览器下载记录中查看。' : multiple ? '可用系统面板一次分享全部图片。' : '也可点“系统保存 / 分享”，在系统面板中选择保存图像；未提供保存选项时，可长按图片或下载文件。');
    }).catch(error => {if (!disposed && id === request) status.textContent = error.message;});
  }
  previous.onclick = () => showImage(active-1);
  next.onclick = () => showImage(active+1);
  showImage(0);
  download.onclick = () => {status.textContent = '已发起文件下载，请在浏览器下载记录中查看。需要存入相册时，可长按上方图片选择保存。';};
  native.onclick = async () => {
    native.disabled = true;
    try {
      // Call within the click: preparing images here would lose user activation on mobile.
      await navigator.share({files,title});
      if (!disposed) status.textContent = '系统面板已关闭，请到相册或所选应用中查看。';
    } catch (error) {
      if (!disposed) status.textContent = error.name === 'AbortError' ? '已返回图片。可继续长按保存，或重新打开系统面板。' : '当前浏览器无法打开系统面板。请长按图片保存，或下载图片文件。';
    } finally {native.disabled = false;}
  };
  return modal;
}

function paperEntryFields(data={},example=()=> ''){
 const paper=data.entrySource==='paper';
 const sync=paper&&data.schedulePolicy==='adjust';
 return '<div class="observation-entry-source">'+withFormGuide('<label for="entry-source">录入方式</label>',example('entrySource','录入方式'))+
  '<select class="input" id="entry-source" name="entrySource"><option value="online">电子录入</option>'+
  '<option value="paper"'+(paper?' selected':'')+'>纸质补录</option></select>'+
  '<div data-paper-entry-fields'+(paper?'':' hidden')+'>'+
  withFormGuide('<label class="field" for="paper-next-date">纸上约定的下次日期（选填）<input class="input" id="paper-next-date" type="date" name="paperNextDate" value="'+esc$5(data.paperNextDate||'')+'"'+(paper?'':' disabled')+'></label>',example('paperNextDate','纸上约定的下次日期'))+
  withFormGuide('<label class="service-shift"><input type="checkbox" name="paper_sync_followup"'+(sync?' checked':'')+(paper?'':' disabled')+'> 同步调整后续回访</label>',example('paper_sync_followup','同步调整后续回访'))+
  '<p class="small muted" data-paper-followup-note>'+paperFollowupNote(sync)+'</p></div></div>';
}

function paperFollowupNote(sync){
 return sync?'按本次实际回访日期安排后续节点。填写新的下次约定时，按所填日期排期。':'按纸上实际日期补录，保留现有回访安排。';
}

function syncPaperEntry(form,{sourceChanged=false}={}){
 const paper=form.elements.entrySource.value==='paper';
 const sync=form.elements.paper_sync_followup.checked;
 const keep=paper&&!sync;
 const actual=form.elements.actual_date;
 form.querySelector('[data-paper-entry-fields]').hidden=!paper;
 form.elements.paper_sync_followup.disabled=!paper;
 form.elements.paperNextDate.disabled=!paper;
 form.querySelector('[data-paper-followup-note]').textContent=paperFollowupNote(sync);
 form.querySelectorAll('[data-active-followup]').forEach(element=>{element.hidden=keep;});
 form.elements.nextDate.disabled=keep;
 const summary=form.querySelector('[data-followup-summary]');
 if(summary)summary.textContent=keep?'本次补录保留现有回访安排。':'后续未完成节点按实际回访日期或所填下次约定调整。';
 if(sourceChanged&&!form.dataset.id&&actual.dataset.dateTouched!=='true'){
  if(paper&&actual.value===today$3())actual.value='';
  if(!paper&&!actual.value)actual.value=today$3();
 }
}

function captureEntry(data,fields,existing){
 if(!fields.has('entrySource'))return data;
 const paper=fields.get('entrySource')==='paper';
 const {scheduleAnchor,...saved}=data;
 if(!paper){
  delete saved.schedulePolicy;
  return {...saved,entrySource:'online'};
 }
 const adjusted=fields.has('paper_sync_followup');
 const paperNextDate=String(fields.get('paperNextDate')||'');
 if(paperNextDate&&!validDate$2(paperNextDate))throw Error('请填写有效的纸上约定日期。');
 const entry={...saved,entrySource:'paper',schedulePolicy:adjusted?'adjust':'keep',paperNextDate,
   paperNextService:String(fields.get('nextService')||'')};
 return keepsFollowupSchedule$2(entry)?preserveFollowupSchedule$2(entry,existing):entry;
}

function updatePlanDateControls(form){
 const toggle=form.elements.plan_custom_dates;
 if(!toggle)return;
 const manual=toggle.checked;
 const start=form.elements.plan_startDate,end=form.elements.plan_endDate;
 start.readOnly=end.readOnly=!manual;
 if(!manual){
  toggle.dataset.manualStart=start.value;
  toggle.dataset.manualEnd=end.value;
  start.value=toggle.dataset.start;
  end.value=toggle.dataset.end;
 }else if(toggle.dataset.manualStart!==undefined){
  start.value=toggle.dataset.manualStart;
  end.value=toggle.dataset.manualEnd;
 }
 form.querySelector('[data-recalculate-plan-dates]').hidden=!manual;
}

function recalculatePlanDates(form){
 const actual=form.elements.actual_date;
 if(!validDate$2(actual.value)){actual.reportValidity();actual.focus();return;}
 const start=form.elements.plan_startDate,end=form.elements.plan_endDate;
 if(start.readOnly||end.readOnly)return;
 const first=form.querySelector('[data-recalculate-plan-dates]').dataset.first==='true';
 start.value=addDays$2(actual.value,first?0:1);
 end.value=addDays$2(actual.value,first?6:7);
 start.dataset.dateTouched=end.dataset.dateTouched='true';
}

const DISCOMFORT_STATES = ['未核对', '没有', '有'];

function discomfortFields(data, {field, area, choiceGroup}) {
  const current = data.discomfort || {};
  const open = current.status === '有';
  return '<div class="followup-discomfort">' +
    choiceGroup('这段时间有新的不适，或原有不适加重吗？', 'discomfort_status',
      DISCOMFORT_STATES.includes(current.status) ? current.status : '未核对', DISCOMFORT_STATES) +
    '<fieldset class="followup-discomfort-detail" data-discomfort-detail' + (open ? '' : ' hidden disabled') + '>' +
    '<legend>补充不适情况（选填）</legend>' +
    field('什么时候出现', 'discomfort_time', current.time || '', 'text',
      'maxlength="80" placeholder="大概时间也可以"') +
    area('本人怎么描述', 'discomfort_note', current.note || '') +
    '</fieldset></div>';
}

function syncDiscomfortFields(form) {
  const detail = form.querySelector('[data-discomfort-detail]');
  if (!detail) return;
  const open = form.elements.discomfort_status.value === '有';
  detail.hidden = detail.disabled = !open;
}

function readDiscomfort(fields) {
  const status = fields.get('discomfort_status');
  if (!DISCOMFORT_STATES.includes(status)) return null;
  if (status !== '有') return {status};
  return {
    status,
    time: String(fields.get('discomfort_time') || '').trim(),
    note: String(fields.get('discomfort_note') || '').trim()
  };
}

function firstScorePreview(ratings) {
  return '<dl class="first-score-preview">' + ITEMS$3.map(([key, label]) =>
    '<div><dt>' + label + '</dt><dd>' + esc$5(ratings[key] ?? '未评') + '</dd></div>').join('') + '</dl>';
}

function quickFollowupContext(caseRecord, previous) {
  const concern = String(caseRecord.baseline?.wish || '').trim();
  const agreement = Object.values(previous?.data?.actions || {})
    .find(action => action?.agreed && String(action.agreement || '').trim());
  const previousFocus = agreement ? [agreement.agreement, agreement.frequency].filter(Boolean).join(' · ') :
    String(previous?.data?.nextFocus || '').trim();
  return '<dl class="followup-context"><div><dt>本人最想跟进</dt><dd>' + esc$5(concern || '待了解') +
    '</dd></div>' + (previousFocus ? '<div><dt>上次约定</dt><dd>' + esc$5(previousFocus) + '</dd></div>' : '') + '</dl>';
}

function followupReceipt(caseRecord, observation, nextDate) {
  if (observation?.status !== 'submitted') return '';
  const {data, id, actual_date: date} = observation;
  const formatDate = value => esc$5(value?.replace(/-(\d{2})-(\d{2})$/, ' 年 $1 月 $2 日') || '待约定');
  return '<section id="followup-receipt" class="followup-receipt" tabindex="-1" aria-labelledby="followup-receipt-title">' +
    '<h3 id="followup-receipt-title">本次回访已完成</h3>' +
    '<p>实际回访 ' + formatDate(date) + '</p>' +
    '<p>下次联系 ' + formatDate(nextDate) + (nextDate && data?.nextMethod ? ' · ' + esc$5(data.nextMethod) : '') + '</p>' +
    '<a class="btn secondary" href="#/case/' + esc$5(caseRecord.id) + '/compare?visit=' + encodeURIComponent(id) +
    '">查看评分和照片对照</a></section>';
}

function hasFollowupContent(data, hasPhoto) {
  const notes = [data.quote, data.usageNote, data.observationNote, data.photoReference, data.handlingReason, data.paperNextDate];
  const checked = value => Boolean(value && value !== '未核对' && value !== '待定');
  const tongue = data.tongue;
  return Boolean(hasPhoto || data.clientSelfId || notes.some(value => value?.trim()) ||
    Object.values(data.ratings).some(score => score > 0) ||
    checked(data.usage) || checked(data.action) || checked(data.handling) || checked(data.discomfort?.status) ||
    Object.values(data.actions).some(action => checked(action.status) || action.feedback?.trim()) ||
    tongue.elements?.length || checked(tongue.form) || checked(tongue.axis) ||
    Object.values(tongue).some(value => ['好', '不好', '阴舌', '阳舌'].includes(value)) ||
    data.products.some(product => (product.useStatus && product.useStatus !== '待核对') ||
      [product.time, product.amount, product.perDay, product.note].some(value => value?.trim())));
}

// Printed constants from the six-page A-form V1.1. Quantities/frequency stay blank.
const PRODUCT_TABLE$1=Object.freeze([
 {element:'金',organs:'肺、大肠',name:'人参双茅饮',time:'07:00-09:00',unit:'袋'},
 {element:'木',organs:'肝、胆',name:'人参葛根饮',time:'17:00-19:00',unit:'袋'},
 {element:'火·必用',organs:'心、小肠',name:'黄精枸杞饮',time:'11:00-13:00',unit:'袋'},
 {element:'土',organs:'脾、胃',name:'陈皮四季饮',time:'07:00-09:00',unit:'袋'},
 {element:'水',organs:'肾、膀胱',name:'康美铁玛',time:'17:00-19:00',unit:'粒'},
 {element:'调和',name:'灵芝孢子油',time:'晨起、睡前',unit:'粒'}
].map(Object.freeze));
const PRODUCT_PLAN_TIMES$1=Object.freeze(Object.fromEntries(PRODUCT_TABLE$1.map(p=>[p.name,p.time])));
const productTemplate$1=name=>PRODUCT_TABLE$1.find(p=>p.name===name);
function productElementLabel$1(product){
 const fixed=productTemplate$1(product.name);
 if((fixed?.element||product.element)==='火·必用')return '火 心 小肠';
 if(!fixed)return product.element||'';
 if(fixed.element==='调和')return '五脏调和';
 return fixed.element+' · '+fixed.organs;
}
function productWithPlanTime$1(product,scope='plan'){
 const fixed=productTemplate$1(product.name);
 if(scope!=='plan'||!fixed)return {...product};
 const time=typeof product.time==='string'?product.time:fixed.time;
 return {...product,element:fixed.element,time:time.replace(/[—–]/g,'-')===fixed.time?fixed.time:time,unit:product.unit||fixed.unit};
}
function paperPlanRows$1(rows=[]){
 return [...PRODUCT_TABLE$1.map(p=>productWithPlanTime$1(rows.find(r=>r.name===p.name)||{name:p.name,useStatus:'待填写'})),...rows.filter(p=>!productTemplate$1(p.name)).map(p=>({...p}))];
}
function choiceGroup$1(label,name,value,options,{required=false,example=''}={}){
 const choices=options.map(option=>{
  const [v,l]=Array.isArray(option)?option:[option,option];
  return '<label><input type="radio" name="'+esc$5(name)+'" value="'+esc$5(v)+'"'+(v===value?' checked':'')+(required?' required':'')+'><span>'+esc$5(l)+'</span></label>';
 }).join('');
 return '<fieldset class="paper-choice"><legend>'+withFormGuide(label,example)+'</legend><div class="paper-options">'+choices+'</div></fieldset>';
}
const AXIS_OPTIONS$1=['火扶正','土水固本','金木起势','待定'];
function axisValues$1(value){
 const values=[...new Set((Array.isArray(value)?value:String(value??'').split(/[、,，]/)).map(x=>String(x).trim()).filter(Boolean))];
 return values.length>1?values.filter(x=>x!=='待定'):values;
}
const readAxis$1=f=>axisValues$1(f.getAll('axis')).join('、');
function axisChoices$1(value='待定',example=''){
 const selected=axisValues$1(value),options=[...new Set([...AXIS_OPTIONS$1,...selected])];
 return '<fieldset class="paper-choice"><legend>'+withFormGuide('本次主轴（可多选）',example)+'</legend><div class="paper-options">'+options.map(x=>'<label><input type="checkbox" name="axis" value="'+esc$5(x)+'"'+(selected.includes(x)?' checked':'')+'><span>'+esc$5(x)+'</span></label>').join('')+'</div></fieldset>';
}
function syncAxisChoices$1(form,changed){
 if(!changed.checked)return;
 for(const input of form.querySelectorAll('input[name="axis"]')){
  if(input!==changed&&(changed.value==='待定'||input.value==='待定'))input.checked=false;
 }
}
function shapeControls$1(t,field,example=()=> ''){
 const selected=t.elements||[...String(t.form||'')].filter(x=>['金','木','土','水'].includes(x));
 return '<fieldset class="paper-choice"><legend>'+withFormGuide('整体形态（可多选）',example('shape_elements','整体形态'))+'</legend><div class="paper-options">'+['金','木','土','水'].map(x=>'<label><input type="checkbox" name="shape_elements" value="'+x+'"'+(selected.includes(x)?' checked':'')+'><span>'+x+'</span></label>').join('')+'</div></fieldset>'+field('组合','form',t.form||'','text','maxlength="80" placeholder="按本次观察填写组合"')+'<div class="shape-presets"><span>常用组合</span>'+['金木','木土','土水'].map(x=>'<button type="button" class="btn tiny secondary" data-shape-combo="'+x+'">'+x+'</button>').join('')+example('shape_presets','常用组合')+'</div>';
}

const FOUR_ACTIONS$1=[['diet','饮食有节'],['movement','运动有度'],['emotion','情志有恒'],['rest','起居有常']];
const STAGE_FLOW$1={
 d1:{page:'A-01 / A-02',title:'首次观察与第一套方案',plan:'第一套产品方案 · 第1—7天',from:0,to:6,next:2,nextTitle:'第3天联系',execution:false},
 d3:{page:'A-03',title:'第3天反馈',next:6,nextTitle:'第7天复看',execution:true,previous:'第一套方案'},
 d7:{page:'A-04',title:'第7天跟进与第二套方案',plan:'第二套产品方案 · 第8—14天',from:7,to:13,next:13,nextTitle:'第14天复看',execution:true,previous:'第一套方案'},
 d14:{page:'A-05',title:'第14天跟进与第三套方案',plan:'第三套产品方案 · 第15—21天',from:14,to:20,next:20,nextTitle:'第21天总结',execution:true,previous:'第二套方案'},
 d21:{page:'A-06',title:'第21天复盘与后续服务',plan:'第四套产品方案 · 第22—28天',from:21,to:27,next:null,nextTitle:'下次约定',execution:true,previous:'第三套方案'}
};
function stageFlow$1(stage){
 if(STAGE_FLOW$1[stage])return STAGE_FLOW$1[stage];
 if(!validStage$2(stage))return STAGE_FLOW$1.d21;
 const n=Number(stage.slice(1));
 return {page:'持续服务',title:'第'+n+'天回访与下一周安排',plan:'持续服务方案 · 第'+(n+1)+'—'+(n+7)+'天',from:n,to:n+6,next:n+6,nextTitle:'下次约定',execution:true,previous:'上次实际安排'};
}
function readProductRows$1(f,scope='actual'){
 const prefix=scope==='plan'?'plan_product_':'product_';
 const indices=f.getAll(prefix+'index');
 if(scope==='plan')indices.sort((a,b)=>Number(a)-Number(b));
 return indices.map(i=>({name:String(f.get(prefix+'name_'+i)||''),time:String(f.get(prefix+'time_'+i)||''),amount:String(f.get(prefix+'amount_'+i)||''),unit:String(f.get(prefix+'unit_'+i)||''),perDay:String(f.get(prefix+'times_'+i)||''),note:String(f.get(prefix+'note_'+i)||''),useStatus:String(f.get(prefix+'status_'+i)||'待核对'),element:productTemplate$1(String(f.get(prefix+'name_'+i)||''))?.element||'',unused:['未使用','不安排'].includes(f.get(prefix+'status_'+i))}));
}
function readWorkflow$1(f,stage,previous={},caseRecord){
 const flow=stageFlow$1(stage);
 const actions=Object.fromEntries(FOUR_ACTIONS$1.map(([key])=>[key,{agreed:f.has('action_agree_'+key),agreement:String(f.get('action_agreement_'+key)||''),frequency:String(f.get('action_frequency_'+key)||''),status:flow.execution?String(f.get('action_status_'+key)||'未核对'):'尚未开始',feedback:flow.execution?String(f.get('action_feedback_'+key)||''):''}]));
 const result={actions,observationNote:String(f.get('observationNote')||''),recordedBy:String(f.get('recordedBy')||''),photoStatus:String(f.get('photoStatus')||''),photoReference:String(f.get('photoReference')||'')};
 const discomfort=readDiscomfort(f);
 if(discomfort)result.discomfort=discomfort;
 if(flow.plan){const plan={...(previous.plan||{}),title:flow.plan};for(const key of ['basis','decision','startDate','endDate','note'])plan[key]=String(f.get('plan_'+key)||'');plan.products=readProductRows$1(f,'plan');
  const anchor=firstPlanDates$2(caseRecord,stage);
  if(anchor&&f.has('plan_date_anchor')){
   if(f.has('plan_custom_dates'))plan.manualDateAnchor=anchor.startDate;
   else delete plan.manualDateAnchor;
  }
  if(plan.startDate&&plan.endDate&&plan.startDate>plan.endDate)throw Error('方案结束日期不能早于开始日期。');result.plan=plan;}
 return result;
}
const TONGUE_COMPARE_FIELDS$1=['光泽','力度','苔象完整度','整体形态'];
function activeTongueReview$1(data={}){
 const stage=data.weekComparison?.reference;
 const comparison=data.weekComparison?.byStage?.[stage];
 return comparison&&validStage$2(stage)?{stage,on:comparison.on,ratings:comparison.ratings}:{stage:'d1',ratings:data.compare};
}
const DETAIL_COLUMNS$1=['首次服务需求','当下体感','最希望记录或改善','目前具体怎样','过敏情况','在用药或产品','本人建档补充','本次记录人','光泽','力度','力度来源','苔象完整度','三判结果','整体形态','本次主轴','观察依据','方案名称','方案依据','方案处理','计划开始','计划结束','计划产品明细','方案补充','实际执行状态','日常行动执行','执行变化说明','实际产品明细',...FOUR_ACTIONS$1.flatMap(([,name])=>[name+'已约定',name+'具体约定',name+'频次',name+'执行情况',name+'反馈调整']),'本次处理','处理原因','联系方法','下次重点','生活体感变化','舌象变化','伙伴复盘','后续服务','建档记录同意','拍摄保存同意','本次舌象拍摄','手记照片编号','整体形态单项','光泽较首次','力度较首次','苔象完整度较首次','整体形态较首次','舌象回访对照','录入方式','纸上约定的下次日期','纸上记录的后续服务'];
const productText$1=rows=>(rows||[]).map(p=>[productElementLabel$1(p),p.name,p.useStatus||(p.unused?'未使用':''),p.time,p.amount,p.unit,p.perDay?'每日'+p.perDay+'次':'',p.note].filter(Boolean).join('；')).join('\n');
function detailValues$1(c,o){const b=c.baseline||{},d=o.data||{},t=d.tongue||{},p=d.plan?{...d.plan,...firstPlanDates$2(c,o.stage,d.plan)}:{};
 const comparison=activeTongueReview$1(d);
 const followupTongue=comparison.stage==='d1'?'':[
  stageName$2(comparison.stage),comparison.on,...TONGUE_COMPARE_FIELDS$1.map((label,i)=>label+' '+(comparison.ratings?.[i]||'未评'))
 ].filter(Boolean).join(' · ');
 return [(b.needs||[]).join('、'),(b.feelings||[]).join('、'),b.wish,b.detail,b.allergy,b.meds,b.extra,d.recordedBy,t.gloss,t.strength,t.source,t.coating,t.yinyang,t.form,axisValues$1(t.axis).join('、'),d.observationNote,p.title,p.basis,p.decision,p.startDate,p.endDate,productText$1(p.products),p.note,d.usage,d.action,d.usageNote,productText$1(d.products),...FOUR_ACTIONS$1.flatMap(([key])=>{const a=d.actions?.[key]||{};return [a.agreed?'是':'未约定',a.agreement,a.frequency,a.status,a.feedback];}),d.handling,d.handlingReason,d.nextMethod,d.nextFocus,d.lifeChange,d.tongueChange,d.partnerReview,d.nextService,c.consent_record?'同意':'未同意',c.consent_photo?'同意':'未同意',d.photoStatus,d.photoReference,(t.elements||[]).join('、'),...[0,1,2,3].map(i=>d.compare?.[i]||'未评'),followupTongue,o.id?(d.entrySource==='paper'?'纸质补录':'电子录入'):'',d.paperNextDate,d.paperNextService].map(v=>v??'');}
function syncActualDateFields$1(form){
 const actual=form.elements.actual_date,initial=actual?.dataset.initialDate;if(!initial||!actual.value)return;
 const delta=Math.round((Date.parse(actual.value)-Date.parse(initial))/86400000);if(!Number.isFinite(delta))return;
 for(const name of ['nextDate','plan_startDate','plan_endDate']){const input=form.elements[name];if(input?.dataset.initialDate&&!input.disabled&&!input.readOnly&&input.dataset.dateTouched!=='true')input.value=addDays$2(input.dataset.initialDate,delta);}
}
const PLAN_PRODUCT_VIEWS$1=[
 ['metal-wood','金木起势',['金','火·必用','木','调和']],
 ['earth-water','土水固本',['土','火·必用','水','调和']],
 ['all','全部产品',[]]
];
function setPlanProductView$1(editor,view){
 const option=PLAN_PRODUCT_VIEWS$1.find(([key])=>key===view);
 const list=editor.querySelector('#plan-product-rows');
 if(!option||!list)return;
 const ranks=new Map(option[2].map((element,index)=>[element,index]));
 const rows=[...list.children].map(row=>({
  row,index:Number(row.dataset.index),rank:ranks.get(row.dataset.planElement)??ranks.size
 }));
 rows.sort((a,b)=>a.rank-b.rank||a.index-b.index);
 for(const {row,rank} of rows)row.hidden=Boolean(ranks.size&&row.dataset.planElement&&rank===ranks.size);
 list.append(...rows.map(({row})=>row));
 editor.dataset.planProductView=view;
 for(const control of (editor.closest('form')||editor).querySelectorAll('[data-plan-product-group]')){
  control.setAttribute('aria-pressed',String(control.dataset.planProductGroup===view));
 }
}
function planProductButtons$1(example=''){
 const buttons=PLAN_PRODUCT_VIEWS$1.map(([view,label])=>'<button type="button" class="btn tiny secondary" data-action="plan-product-view" data-plan-product-group="'+view+
  '" aria-pressed="'+(view==='all')+'" aria-controls="plan-product-rows">'+label+'</button>').join('');
 return '<div class="plan-product-buttons" role="group" aria-label="切换方案产品组">'+buttons+example+'</div>';
}
function renderStageForm$1(c,o,stage,ctx,h){
 const flow=stageFlow$1(stage),d=o?.data||{},t=d.tongue||{},plan=d.plan||{},first=stage==='d1';
 const {ratingControls,productsHTML,icon}=h;
 const showExamples=ctx.isOwner;
 const followupGuideKeys={actual_date:'followup_date',quote:'followup_quote',plan_decision:'followup_plan_decision',save_options:'save_later_visit'};
 const example=(key,label,caption)=>showExamples
  ? formGuideButton(key,label,caption,first?key:(followupGuideKeys[key]||key))
  : '';
 const field=(label,name,value,type,attrs)=>h.field(label,name,value,type,attrs,example(name,label));
 const area=(label,name,value,placeholder)=>h.area(label,name,value,placeholder,example(name,label));
 const select=(label,name,value,options)=>h.select(label,name,value,options,example(name,label));
 const optionGroup=(label,name,value,options,settings)=>choiceGroup$1(label,name,value,options,{...settings,example:example(name,label)});
 const quick=stage==='d3';
 const actual=o?.actual_date||today$3(),day=Number(stage.slice(1)),nextDay=stageDays$2(c,ctx.observations||[]).find(n=>n>day),scheduled=stageSchedule$2(c,ctx.observations||[]);
 const paperOnly=keepsFollowupSchedule$2(d);
 const scheduledNext=scheduled['d'+nextDay];
 const savedDraftDate=quick&&!paperOnly&&o?.status==='draft'&&d.nextDateSetAt&&d.nextDate;
 const pastAppointment=quick&&!paperOnly&&!savedDraftDate&&o?.status!=='submitted'&&
  validDate$2(scheduledNext)&&scheduledNext<actual;
 const suggestedNext=nextDay?addDays$2(actual,nextDay-day):'';
 const nextDate=nextDay?(pastAppointment?suggestedNext:savedDraftDate||
  (paperOnly||quick||c.progress?.dates?.['d'+nextDay]?scheduledNext:d.nextDate)||suggestedNext):d.nextDate||'';
 const anchor=firstPlanDates$2(c,stage);
 const planDates=firstPlanDates$2(c,stage,plan);
 const planStart=planDates?.startDate??plan.startDate??addDays$2(actual,first?0:1);
 const planEnd=planDates?.endDate??plan.endDate??addDays$2(actual,first?6:7);
 const planDateField=(label,key,value)=>field(label,'plan_'+key,value,'date',
  planDates?'readonly':anchor||typeof plan[key]==='string'?'':'data-initial-date="'+esc$5(value)+'"');
 const planDatesTools=(anchor?'<input type="hidden" name="plan_date_anchor" value="'+esc$5(anchor.startDate)+'">'+
  withFormGuide('<label class="service-shift"><input type="checkbox" name="plan_custom_dates" data-start="'+esc$5(anchor.startDate)+'" data-end="'+esc$5(anchor.endDate)+'"'+(!planDates?' checked':'')+'> 自定本套方案日期</label>',example('plan_custom_dates','自定本套方案日期')):'')+
  (ctx.isOwner?'<button type="button" class="text-btn" data-recalculate-plan-dates data-first="'+first+'"'+(planDates?' hidden':'')+'>按本次实际日期重填方案日期</button>':'');
 const productEditor=(rows,scope)=>{
  const isPlan=scope==='plan';
  const choices=isPlan?PRODUCTS$2.filter(name=>!productTemplate$1(name)):PRODUCTS$2;
  const selectId=(isPlan?'plan-':'')+'product-select';
  const addLabel=isPlan?'添加其他产品':'添加实际使用产品';
  const title=isPlan?'<h3 id="plan-product-heading" tabindex="-1">逐项填写产品方案</h3>'+
   (ctx.isOwner?planProductButtons$1(example('product_group','产品分组')):'')+
   '<p class="small muted">使用时间可按实际约定修改。每次量和每日次数按本次安排填写，未用项选「未用」。</p>':'';
  return '<div class="product-editor"'+(isPlan?' id="plan-product-editor" data-plan-product-view="all"':'')+'>'+title+productsHTML(rows,scope,showExamples)+'<div class="product-add">'+withFormGuide('<label class="label" for="'+selectId+'">'+addLabel+'</label>',example(isPlan?'add_plan_product':'add_actual_product',addLabel))+'<div class="row"><select id="'+selectId+'">'+choices.map(p=>'<option>'+esc$5(p)+'</option>').join('')+'<option value="other">其他产品（手填）</option></select><button type="button" class="btn tiny secondary" data-action="add-product" data-scope="'+scope+'">添加</button></div>'+
   (isPlan?'':'<button type="button" class="text-btn" data-action="add-product-template" data-scope="'+scope+'">展开原表六项产品清单</button>')+'</div></div>';
 };
 const overallAction=optionGroup('日常行动','action',d.action||'未核对',['已落实','部分落实','未落实','未核对']);
 const usage=optionGroup(quick?'产品实际怎么用':'实际使用','usage',d.usage||'未核对',
  [['按原记录',quick?'按原方案':'按'+flow.previous],'有变化','未使用','未核对']);
 const changes=area(quick?'哪一项有变化':'体感与执行','usageNote',d.usageNote,
  quick?'例如，哪一项没有用，或使用时间有变化。':'按哪套方案执行？有没有漏用、变化或未落实的地方？');
 const productDetails='<p class="small muted">这里只记录已发生的使用情况。</p>'+productEditor(d.products||[],'actual');
 const discomfort=flow.execution?discomfortFields(d,{field,area,choiceGroup:optionGroup}):'';
 const discomfortSection=quick?'<details class="followup-disclosure"'+(d.discomfort?.status==='有'?' open':'')+
  '><summary>不适情况</summary><div class="followup-disclosure-body">'+discomfort+'</div></details>':discomfort;
 const execution=flow.execution?(quick?
  '<section class="followup-section followup-usage" aria-label="实际使用">'+usage+
  '<details class="followup-disclosure" data-followup-product-detail'+(d.usage==='有变化'||d.usageNote||d.products?.length?' open':'')+
  '><summary>补充使用变化与明细</summary><div class="followup-disclosure-body">'+changes+productDetails+'</div></details>'+
  discomfortSection+'</section>':
  '<section class="form-section"><h3>执行核对 · 回看'+flow.previous+'</h3><div class="record-select-grid">'+usage+
  overallAction+'</div>'+changes+'<details class="record-detail"'+(d.products?.length?' open':'')+
  '><summary>补充实际产品使用明细</summary>'+productDetails+'</details>'+discomfort+'</section>'):'';
 const photos='<section class="form-section"><h3>本次舌象</h3>'+optionGroup('拍摄情况','photoStatus',ctx.photoNumbers?.length?'已拍':(d.photoStatus||''),['已拍','未拍'])+field('编号','photoReference',d.photoReference||ctx.photoNumbers?.join(' / ')||'','text','maxlength="240" placeholder="上传后自动编号；外部照片可填写原编号"')+'<p class="small muted">尽量同一时段、自然光、同一角度，不美颜、不滤镜。</p><div class="photo-grid">'+ctx.photosHTML+'</div>'+(c.consent_photo?'<div class="upload">'+icon('camera')+'<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn tiny secondary" data-action="pick-photo">选择舌象照片</button><button type="button" class="btn tiny soft" data-action="take-photo">拍摄舌象</button>'+example('photo_input','舌象照片')+'</div><p>每次最多3张 · JPG / PNG / WebP · 单张≤10MB<br>选择照片后自动保存记录并上传；看到“已保存”才表示完成。</p><div id="upload-status">'+(ctx.uploadHTML||'')+'</div><input id="photo-input" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden><input id="camera-input" type="file" accept="image/*" capture="environment" hidden></div>':'<div class="well"><p>本档案尚未同意保存照片，可继续填写文字记录。</p>'+(ctx.isOwner?'<a class="small" href="#/edit/'+esc$5(c.id)+'">编辑拍照授权 ↗</a>':'')+'</div>')+'</section>';
 const tongue='<section id="tongue-observation" class="record-detail paper-section" tabindex="-1"><h3>舌象观察与判断</h3><div class="record-select-grid">'+optionGroup('光泽','gloss',t.gloss||'待定',['好','不好','待定'])+optionGroup('力度','strength',t.strength||'待定',['好','不好','待定'])+select('力度观察来源','source',t.source||'未观察',['未观察','现场动作观察','本人描述'])+optionGroup('苔象完整度','coating',t.coating||'待定',['好','不好','待定'])+optionGroup('三判结果','yinyang',t.yinyang||'待定',['阳舌','阴舌','待定'])+'</div>'+shapeControls$1(t,field,example)+axisChoices$1(t.axis,example('axis','本次主轴'))+'<div class="paper-guidance"><p>三项明确后再取二；两好为阳、两不好为阴；不清楚选待定。</p><p>力度看伸出、保持、收回；苔象看缺、凹、齿痕；整体形态另记。</p></div>'+area('观察补充与判断依据','observationNote',d.observationNote,'把观察到的细节写清楚；不清楚的项目保留待定。')+(!first&&!ctx.weekReviewHTML?'<h3>与首次观察比较</h3><div class="record-select-grid">'+TONGUE_COMPARE_FIELDS$1.map((x,i)=>optionGroup(x+'与首次相比','compare_'+i,d.compare?.[i]||'未评',[['主观感觉改善','好转'],'不变',['主观感觉变差','变差'],'未评'])).join('')+'</div><p class="small muted">同条件观察；未观察或看不清选“未评”。</p>':'')+'<p class="small muted">静态图片无法判断动作力度；没有观察动作时请保留“待定”。</p></section>';
 const planSection=flow.plan?'<section id="week-plan-form" class="record-detail plan-section paper-section" tabindex="-1"><h3>'+flow.plan+'</h3>'+(ctx.isOwner?'<button type="button" class="text-btn" data-jump-tongue-observation aria-controls="tongue-observation">回到舌象观察 ↑</button>':'')+(ctx.weekReviewHTML&&ctx.isOwner?'<button type="button" class="text-btn" data-jump-week-review aria-controls="week-review">查看上周对照 ↑</button>':'')+'<p class="small muted">'+(first?'首次填写准备执行的方案；实际执行情况从第3天再核对。':'先记录本次反馈，再填写接下来这一阶段的方案。')+'</p>'+area('方案依据与本阶段重点','plan_basis',plan.basis,'根据本次诉求、观察与反馈，写明为什么这样安排。')+optionGroup('方案处理','plan_decision',plan.decision||'待填写',first?['待填写','拟定','暂不安排','专业咨询']:['待填写','沿用','调整','暂停','专业咨询'])+'<div class="record-select-grid">'+planDateField('方案开始日期','startDate',planStart)+planDateField('方案结束日期','endDate',planEnd)+'</div>'+planDatesTools+productEditor(plan.products||[],'plan')+area('方案补充说明','plan_note',plan.note,'填写需要交代的具体安排、注意事项或暂不安排的原因。')+'<p class="small muted">实际使用按产品标签及个人情况核对。</p><button type="button" class="btn plan-saved-entry" data-action="plan-image-save">保存并生成方案图片</button> <a class="btn secondary plan-saved-entry" href="#/case/'+esc$5(c.id)+'/plans?stage='+stage+'">查看已保存方案 · 可截图 →</a>'+example('plan_image','方案保存与出图')+'</section>':'';
 const hasActionAgreements=FOUR_ACTIONS$1.some(([key])=>{
  const action=d.actions?.[key];
  return action?.agreed||action?.agreement||action?.frequency;
 });
 const openActions=!quick&&(!first||hasActionAgreements);
 const actions='<details class="'+(quick?'followup-disclosure':'record-detail')+' four-actions"'+(openActions?' open':'')+
  '><summary>四有行动'+(first?'约定':quick?'':' · 执行核对与下次约定')+'</summary><div'+
  (quick?' class="followup-disclosure-body"':'')+'><p class="small muted">'+
  (first?'和本人一起商定能做到的具体行动，写清楚怎样做、何时做。':quick?'已带入上次约定。可以补记整体情况，也可以打开某一项具体填写。':
   '先如实核对执行，再写下一阶段继续或调整的具体行动。')+'</p>'+
  (quick?'<details class="followup-disclosure"><summary>整体执行情况</summary><div class="followup-disclosure-body">'+
   overallAction+'</div></details>':'')+FOUR_ACTIONS$1.map(([key,label])=>{
    const a=d.actions?.[key]||{};
    const content=h.checkbox('action_agree_'+key,'已与本人约定',a.agreed,'',example('action_agree_'+key,label+' · 已与本人约定'))+
     h.area('具体约定','action_agreement_'+key,a.agreement,'写清楚本人准备怎么做，不只勾选。',example('action_agreement_'+key,label+' · 具体约定'))+
     h.field('执行频次 / 时间','action_frequency_'+key,a.frequency||'','text','maxlength="120" placeholder="按本人实际约定填写"',example('action_frequency_'+key,label+' · 执行频次 / 时间'))+
     (flow.execution?select('本阶段执行情况','action_status_'+key,a.status||'未核对',['未核对','已落实','部分落实','未落实'])+
     area('执行反馈 / 调整','action_feedback_'+key,a.feedback,'做到了什么？有什么困难？下一步怎样调整？'):'');
    return quick?'<details class="followup-disclosure"><summary>'+label+'</summary><div class="followup-disclosure-body">'+
     content+'</div></details>':'<section class="action-agreement"><h3>'+label+'</h3>'+content+'</section>';
   }).join('')+'</div></details>';
 const quote=area(quick?'本人怎么说':first?'本人补充（选填）':'客户原话','quote',d.quote,
  first?'补充本人当前的感受与期待。':'尽量按本人原话记录感受。');
 const handling=optionGroup('本次处理','handling',d.handling||'待定',['待定','维持','复核','调整','暂停','咨询'])+
  area('原因与行动','handlingReason',d.handlingReason);
 const contact='<div class="'+(quick?'followup-schedule-fields':'record-select-grid')+'"><div data-active-followup'+(paperOnly?' hidden':'')+'>'+
  field(first||quick?'下次联系日期':flow.nextTitle,'nextDate',nextDate,'date',
   (paperOnly?'disabled ':'')+(anchor||quick?'':'data-initial-date="'+esc$5(nextDate)+'"'))+'</div>'+
  optionGroup('联系方法','nextMethod',d.nextMethod??(quick?ctx.previous?.data?.nextMethod:'')??'',['微信','电话','面访'])+'</div>';
 const suggestDate=nextDay?'<button type="button" class="text-btn" data-action="suggest-next-date" data-active-followup data-gap="'+
  (nextDay-day)+'"'+(paperOnly?' hidden':'')+'>按本次实际日期建议下次回访（间隔'+(nextDay-day)+'天）</button>':'';
 const nextFocus=area('下次联系重点','nextFocus',d.nextFocus,'写清下次要核对的照片、体感、方案或行动。');
 const review='<section class="form-section"><h3>'+(first?'第3天联系':'本人反馈、本次处理与下次约定')+
  '</h3>'+(!first?quote+handling:'')+contact+(nextDay?suggestDate:
  '<p class="small muted">完成本次记录后，可在表单末尾选择“继续服务7天”，新增下一次回访。</p>')+nextFocus+'</section>';
 const recap=Number(stage.slice(1))>=21?'<details class="record-detail" open><summary>'+ (stage==='d21'?'21天复盘与后续服务':'本周复盘与后续服务') +'</summary><div class="record-select-grid">'+optionGroup('生活体感','lifeChange',d.lifeChange||'未评',[['主观感觉改善','好转'],'不变',['主观感觉变差','变差'],'未评'])+optionGroup('舌象变化','tongueChange',d.tongueChange||'未评',[['主观感觉改善','向好'],'不变',['主观感觉变差','变差'],'未评'])+'</div>'+area('伙伴复盘','partnerReview',d.partnerReview,'回顾本阶段的实际执行、照片、体感、困难与后续关注。')+optionGroup('后续服务','nextService',(paperOnly?d.paperNextService:d.nextService)||'',['继续服务','结束本阶段','专业咨询'])+'</details>':'';
 const advanceLabel=nextDay?'进入'+stageName$2('d'+nextDay):'继续服务7天';
 const status=o?.id?(o.status==='submitted'?'已提交':'草稿待提交')+(d.entrySource==='paper'?' · 纸质补录':''):'本次尚未记录';
 const ratingProgress='已评 '+ITEMS$3.filter(([key])=>Number(d.ratings?.[key])>0).length+' / 5 项';
 const guide=first?'':`<div class="flow-guide">
  <strong>${esc$5(flow.page)} · ${flow.title}</strong>
  <p id="observation-progress">${ratingProgress}</p>
  ${ctx.isOwner?'<button type="button" class="text-btn" data-open-paper-entry aria-controls="entry-source">补录纸质记录</button>':''}
  ${ctx.isOwner&&flow.plan?'<button type="button" class="text-btn" data-jump-week-plan aria-controls="week-plan-form">'+(day>=21?'填写下一周产品方案':'直接填写产品方案')+' ↓</button>':''}
  ${ctx.isOwner?'<button type="button" class="text-btn observation-save-jump" data-observation-save-jump aria-controls="observation-save">去保存或提交 ↓</button>':''}
 </div>`;
 const recordingDate=field(first?'首次观察日期':quick?'本次联系日期':'实际回访日期','actual_date',actual,'date',
  'required max="'+today$3()+'" data-initial-date="'+actual+'"');
 const recordingSource=paperEntryFields(d,example)+field('本次记录人','recordedBy',d.recordedBy||ctx.profile.display_name||c.partner_name||'',
  'text','maxlength="60"');
 const disabledFields='<fieldset class="observation-fields"'+(!ctx.isOwner?' disabled':'')+'>';
 const ratingScale='<p class="scale-label">请本人评分：1 差 · 2 偏差 · 3 一般 · 4 较好 · 5 很好</p>'+ratingControls(d.ratings,example);
 const followupNotice='<p class="small muted" data-followup-summary>'+ (paperOnly?'本次补录保留现有回访安排。':
  pastAppointment?'原约定日期已过，已带出建议日期，可以修改。':
  quick?'完成回访时保存这里的下次约定。':'后续未完成节点按实际回访日期或所填下次约定调整。')+'</p>';
 if(quick){
  const feedback='<section class="followup-section" aria-labelledby="followup-feedback-title"><h3 id="followup-feedback-title">这几天怎么样</h3>'+
   '<p class="followup-source" id="followup-self-source" data-followup-self-source'+(d.clientSelfId?'':' hidden')+'>已收到客户自评</p>'+
   quote+'<details class="followup-disclosure"><summary>五项评分与客户自评</summary><div class="followup-disclosure-body">'+
   ratingScale+'<details class="followup-disclosure"><summary>客户自评与链接</summary><div class="followup-disclosure-body">'+
   (ctx.selfPanelHTML||'')+'</div></details></div></details></section>';
  const schedule='<section class="followup-section" aria-labelledby="followup-next-title"><h3 id="followup-next-title">下次联系</h3>'+
   contact+followupNotice+'</section>';
  const fromPaper=d.entrySource==='paper'?' open':'';
  const extra='<details id="followup-record-details" class="followup-disclosure"'+fromPaper+
   '><summary>补充行动、舌象与记录</summary><div class="followup-disclosure-body">'+
   recordingDate+actions+'<details class="followup-disclosure"><summary>本次处理与下次联系重点</summary><div class="followup-disclosure-body">'+
   handling+nextFocus+suggestDate+'</div></details>'+
   '<details id="followup-photo-details" class="followup-disclosure"'+fromPaper+
   '><summary>舌象、照片与录入方式</summary><div class="followup-disclosure-body">'+
   recordingSource+photos+tongue+'</div></details></div></details>';
  const finish=ctx.isOwner?'<div id="observation-save" class="savebar followup-save" tabindex="-1" role="group" aria-label="保存回访">'+
   '<div id="form-error" tabindex="-1"></div><p id="save-state" role="status">'+esc$5(status)+'</p>'+
   example('finish_followup','保存回访')+'<div class="observation-save-actions">'+
   (o?.status==='submitted'?'':'<button type="submit" name="intent" value="draft" class="btn secondary">暂存草稿</button>')+
   '<button type="submit" name="intent" value="finish-followup" class="btn">完成本次回访</button>'+
   '</div></div>':'<p class="small muted">这是学员保存的原始记录。评语可在「老师整理」填写。</p>';
  return '<form id="observation-form" class="panel observation-sheet quick-followup" data-id="'+esc$5(o?.id||'')+'"'+(showExamples?' data-observation-guides':'')+'>'+
   '<p id="stage-arrival" class="stage-arrival" role="status" tabindex="-1" hidden></p>'+
   '<header class="followup-heading"><div><h2 id="observation-entry">第 3 天回访</h2><p>'+esc$5(c.name)+' · '+esc$5(status)+'</p></div>'+
   (ctx.isOwner?'<button type="button" class="text-btn" data-open-paper-entry aria-controls="followup-record-details">补录纸质记录</button>':'')+
   '</header>'+followupReceipt(c,o,scheduledNext)+quickFollowupContext(c,ctx.previous)+disabledFields+
   feedback+execution+schedule+extra+'</fieldset>'+finish+'</form>';
 }
 const shortcuts=!first&&flow.plan&&ctx.isOwner?'<div class="plan-product-quick"><strong>产品分组</strong>'+planProductButtons$1()+'</div>':'';
 const firstLinks=first&&ctx.isOwner?'<div class="row">'+
  '<button type="button" class="text-btn" data-jump-week-plan aria-controls="week-plan-form">直接填写产品方案 ↓</button>'+
  '<button type="button" class="text-btn" data-open-paper-entry aria-controls="first-record-details">补录纸质记录</button></div>':'';
 const firstRecordDetails='<details id="first-record-details" class="record-detail"'+(d.entrySource==='paper'?' open':'')+
  '><summary>记录人和录入方式</summary>'+recordingSource+'</details>';
 const scoreHeader=first?'<p class="small muted" id="observation-progress" role="status">'+ratingProgress+'</p>':'';
 const ratingSection='<section class="form-section"><h3>'+(first?'首次体感评分 · A-01':'本次体感评分')+'</h3>'+
  scoreHeader+ratingScale+(first?quote:'')+'</section>';
 const observationFields=first?ratingSection+firstRecordDetails:recordingSource+execution+ratingSection;
 const finishActions=`<div id="observation-save" class="savebar" tabindex="-1" role="group" aria-label="保存与提交">
  <div id="form-error"></div>
  <small id="save-state" role="status">${ctx.demo?'体验模式，未上传云端':status}</small>
  <p class="small muted">${withFormGuide('暂存草稿可下次继续填写。填完后请提交。',example('save_options','保存与提交'))}</p>
  ${ctx.weekReviewHTML?'<button type="button" class="text-btn" data-jump-week-review aria-controls="week-review">查看上周对照 ↑</button>':''}
  <div class="observation-save-actions">
   <button type="submit" name="intent" value="draft" class="btn secondary">暂存草稿</button>
   <button type="submit" name="intent" value="submitted" class="btn secondary">提交并查看对照</button>
   <button type="submit" name="intent" value="continue" class="btn" data-advance-label="${advanceLabel}">提交并${advanceLabel}</button>
  </div>
 </div>`;
 return '<form id="observation-form" class="panel observation-sheet" data-id="'+esc$5(o?.id||'')+'"'+(showExamples?' data-observation-guides':'')+'>'+
  '<p id="stage-arrival" class="stage-arrival" role="status" tabindex="-1" hidden></p>'+guide+shortcuts+
  '<div class="form-top"><div><h2 id="observation-entry">'+stageName$2(stage)+'</h2><p>'+esc$5(c.name)+' · '+esc$5(c.code)+'<br>'+status+'</p></div>'+
  recordingDate+'</div>'+firstLinks+disabledFields+observationFields+
  photos+tongue+(ctx.weekReviewHTML?'</fieldset>'+ctx.weekReviewHTML+disabledFields:'')+
  planSection+actions+review+recap+'</fieldset>'+
  (ctx.isOwner?followupNotice+finishActions:
   '<div class="notice">正在查看学员的原始记录。请在“老师整理”中填写评语。</div>')+'</form>';
}

function personalCases(cases,userId,{kind='client'}={}){
  if(!userId)return [];
  return cases.filter(c=>!c.deleted_at&&c.owner_id===userId&&(!kind||c.kind===kind));
}
function preferredStage(caseId,observations,{requested='',remembered='',caseRecord=null}={}){
  const valid=s=>stageDays$2(caseRecord||{id:caseId},observations).some(n=>'d'+n===s);
  if(valid(requested))return requested;
  if(valid(remembered)&&observations.some(o=>o.id&&o.case_id===caseId&&o.stage===remembered))return remembered;
  const saved=observations.filter(o=>o.case_id===caseId&&o.id&&valid(o.stage)).sort((a,b)=>
    String(b.updated_at||b.actual_date||b.created_at||'').localeCompare(String(a.updated_at||a.actual_date||a.created_at||''))||Number(b.stage.slice(1))-Number(a.stage.slice(1)));
  return saved[0]?.stage||'d1';
}
function formFingerprint(form){
  // Disabled/readonly toggles during uploads do not change the underlying form data.
  const fields=[...form.elements].filter(e=>e.name&&!['file','submit','button','reset'].includes(e.type)&&(!['checkbox','radio'].includes(e.type)||e.checked))
    .flatMap(e=>e.tagName==='SELECT'&&e.multiple?[...e.selectedOptions].map(o=>[e.name,o.value]):[[e.name,e.value??'']]);
  // Product shortcuts can reorder controls while their saved row indices stay fixed.
  const productField=([name])=>name.startsWith('plan_product_');
  const plan=fields.filter(productField).sort(([a,x],[b,y])=>a.localeCompare(b)||(a==='plan_product_index'?Number(x)-Number(y):0));
  return JSON.stringify([...fields.filter(field=>!productField(field)),...plan]);
}
function saveStateText({record,stage,dirty=false,photos=0,pending=0,demo=false}){
  const prefix=stageName$2(stage)+' · ';
  if(dirty)return prefix+'有修改待保存'+(photos?' · 已存照片 '+photos+' 张，无需重传':'');
  if(!record?.id)return prefix+'尚未填写 · 其他阶段的记录仍已保留';
  const saved=record.status==='submitted'?'本次观察已提交':'草稿已保存 · 待提交';
  return prefix+saved+(demo?'（体验）':'')+(photos?' · 照片 '+photos+' 张，无需重传':'')+(pending?' · '+pending+' 张待重试':'');
}
function stable(value){
  if(Array.isArray(value))return value.map(stable);
  if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));
  return value;
}
function comparablePlan(plan={}){
  // Derived element labels and empty paper-template fields are not an adjustment.
  const p=Object.fromEntries(['title','basis','decision','startDate','endDate','note'].map(key=>[key,plan[key]||'']));
  p.products=(plan.products||[]).filter(product=>hasPlan({products:[product]})).map(product=>{
    const normalized=productWithPlanTime$1(product);
    const row=Object.fromEntries(['name','time','amount','unit','perDay','note'].map(key=>[key,normalized[key]||'']));
    row.useStatus=normalized.useStatus||(normalized.unused?'未使用':'待填写');
    return row;
  });
  return p;
}
const samePlan=(a,b)=>JSON.stringify(stable(comparablePlan(a||{})))===JSON.stringify(stable(comparablePlan(b||{})));
function hasPlan(plan){
  return Boolean(plan&&(plan.basis?.trim()||plan.note?.trim()||(plan.decision&&plan.decision!=='待填写')||
    plan.products?.some(p=>p.unused===true||p.amount?.trim()||typeof p.time==='string'&&p.time.trim()&&p.time.replace(/[—–]/g,'-')!==productTemplate$1(p.name)?.time||p.perDay?.trim()||p.note?.trim()||(p.useStatus&&!['待填写','待核对'].includes(p.useStatus)))));
}
function planHistory(observation){
  if(!observation?.id)return [];
  const history=Array.isArray(observation.data?.planHistory)?observation.data.planHistory.filter(s=>s?.id&&s.plan):[];
  if(history.length)return history;
  const plan=observation.data?.plan;
  return hasPlan(plan)?[{id:'existing-'+observation.id,plan:cloneRecordData$2(plan),savedAt:observation.updated_at||observation.created_at||observation.actual_date||'',status:observation.status,legacy:true}]:[];
}
function nextPlanHistory(existing,data,stage,status,{now=new Date().toISOString(),id=requestUUID,planDates=null}={}){
  const history=cloneRecordData$2(planHistory(existing));
  if(!stageFlow$1(stage)?.plan)return history;
  const last=history.at(-1),plan=data.plan;
  if(!hasPlan(plan)&&!last)return history;
  if(last&&samePlan({...last.plan,...planDates},plan)){
    // Confirming an unchanged draft does not create a fictitious product adjustment.
    last.status=status;return history;
  }
  history.push({id:id(),savedAt:now,status,plan:cloneRecordData$2(plan||{})});return history;
}
function planEntries(caseId,observations,caseRecord){
  return [...new Set(['d1','d7','d14','d21',...observations.filter(o=>o.case_id===caseId&&Number(o.stage.slice(1))>21).map(o=>o.stage)])].sort((a,b)=>Number(a.slice(1))-Number(b.slice(1))).flatMap(stage=>{
    const observation=observations.find(o=>o.case_id===caseId&&o.stage===stage);
    const dates=firstPlanDates$2(caseRecord,stage,observation?.data?.plan);
    return planHistory(observation).map((entry,index,history)=>{
      const latest=index===history.length-1;
      const plan=latest&&dates?{...entry.plan,...dates}:entry.plan;
      return {...entry,plan,stage,number:index+1,latest,observationId:observation.id};
    });
  });
}
const planTime=value=>/^\d{2}:\d{2}[-—–]\d{2}:\d{2}$/.test(value||'')?'<span class="plan-time-range"><span>'+esc$5(value.slice(0,5))+'</span><span>—'+esc$5(value.slice(-5))+'</span></span>':esc$5(value||'未填写');
const planDate=value=>value?String(value).slice(0,10).replaceAll('-','.'):'未填写';
function planUsageLabel(entry){
  const {startDate,endDate}=entry.plan||{};
  if(!startDate&&!endDate)return '使用日期待填写';
  return '使用日期 '+planDate(startDate)+' — '+planDate(endDate);
}
const planStamp=value=>value?esc$5(new Date(value).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})):'';
const FIRST_PLAN_SETS={d1:'第一套',d7:'第二套',d14:'第三套',d21:'第四套'};
function planSetLabel(stage){
  const day=Number(stage?.slice(1));
  return FIRST_PLAN_SETS[stage]||(day>21&&validStage$2(stage)?'第'+(day/7+1)+'套':'');
}
function planTitle(entry){
  const title=stageFlow$1(entry.stage)?.plan;
  const followup=Number(entry.stage?.slice(1))>21&&validStage$2(entry.stage);
  return title?(followup?planSetLabel(entry.stage)+title:title):entry.plan?.title||'产品方案';
}
function planRevision(entry){
  const set=planSetLabel(entry.stage);
  if(entry.number>1)return (set?set+' · ':'')+'第'+(entry.number-1)+'次调整';
  return set+(entry.legacy?'原有版本':'初次方案');
}
const planEdition=entry=>planRevision(entry)+(entry.status==='draft'?' · 草稿':'');
function selectedPlanEntry(entries,{selected='',stage=''}={}){
  return entries.find(entry=>entry.id===selected)||entries.find(entry=>entry.latest&&entry.stage===stage)||entries.filter(entry=>entry.latest).at(-1);
}
function planCard(c,entry,{demo=false}={}){
  const p=entry.plan||{},products=p.products||[];
  const rows=products.map(product=>{
    const unused=product.unused||['不安排','未使用'].includes(product.useStatus);
    const pending=!unused&&(!product.useStatus||['待填写','待核对'].includes(product.useStatus))&&!product.amount&&!product.perDay;
    return '<tr'+(unused||pending?' class="plan-inactive"':'')+'><td><strong>'+esc$5(product.name||'未命名产品')+'</strong><small>'+esc$5(productElementLabel$1(product))+'</small>'+(product.note?'<p class="plan-product-note">'+esc$5(product.note)+'</p>':'')+'</td><td>'+planTime(product.time)+'</td><td>'+(unused?'未用':pending?'待填写':esc$5(product.amount?product.amount+(product.unit?' '+product.unit:''):'未填写'))+'</td><td>'+(unused||pending?'—':esc$5(product.perDay?product.perDay+' 次':'未填写'))+'</td></tr>';
  }).join('');
  return '<article class="plan-card" aria-label="'+esc$5(planTitle(entry))+'"><header class="plan-card-header"><div><span class="plan-brand">上医 · 健康服务档案</span><h2>'+esc$5(c.name)+'</h2></div><span class="plan-edition">'+esc$5(planEdition(entry))+'</span></header><div class="plan-card-title"><h3>'+esc$5(planTitle(entry))+'</h3><p>'+esc$5(planUsageLabel(entry))+'</p></div>'+(p.decision&&p.decision!=='待填写'?'<p class="plan-decision">本次安排 · '+esc$5(p.decision)+'</p>':'')+'<table class="plan-product-table"><colgroup><col class="product-col"><col class="time-col"><col class="amount-col"><col class="frequency-col"></colgroup><thead><tr><th>产品</th><th>时间</th><th>每次量</th><th>每日</th></tr></thead><tbody>'+rows+'</tbody></table>'+(!products.length?'<p class="plan-empty">本版未安排产品。</p>':'')+(p.note?'<section class="plan-card-note"><h4>安排说明</h4><p>'+esc$5(p.note)+'</p></section>':'')+'<footer class="plan-card-footer"><span>记录人 '+esc$5(c.partner_name||'未填写')+'<br>保存于 '+planStamp(entry.savedAt)+'</span><span>'+esc$5(c.code)+'<br>'+esc$5(planRevision(entry))+'</span></footer><p class="plan-card-footnote">'+(demo?'虚构示例 · ':'')+'按已保存内容整理；实际使用请按产品标签及个人情况核对。</p></article>';
}
function plansPage(c,observations,{selected='',stage='',owned=false,demo=false}={}){
  const entries=planEntries(c.id,observations,c);
  const selectedEntry=selectedPlanEntry(entries,{selected,stage});
  const groups=[...new Set(['d1','d7','d14',...entries.map(e=>e.stage)])].map(stage=>{
    const list=entries.filter(e=>e.stage===stage);
    return '<section class="plan-period"><h3>'+esc$5(planTitle({stage}))+'</h3>'+(list.length?'<div class="plan-versions">'+list.slice().reverse().map(entry=>'<a href="#/case/'+esc$5(c.id)+'/plans?version='+encodeURIComponent(entry.id)+'"'+(entry.id===selectedEntry?.id?' aria-current="true"':'')+'><span>'+esc$5(planRevision(entry))+'</span><small>'+(entry.savedAt?'保存于 '+planStamp(entry.savedAt):'')+(entry.status==='draft'?' · 草稿':'')+'</small></a>').join('')+'</div>':'<p>本阶段尚无已保存方案。</p>')+'</section>';
  }).join('');
  return '<section class="plans-workspace"><div class="plan-view-heading"><div><h2>产品方案</h2><p>每个阶段一张清单，每次调整保留一版。</p></div>'+(selectedEntry?'<div class="plan-view-actions"><button type="button" class="btn" data-action="plan-image">生成分享图片</button><button type="button" class="btn secondary" data-action="plan-capture">截图模式</button></div>':'')+'</div><div class="plans-layout"><aside class="plan-history" aria-label="选择阶段与版本">'+groups+'</aside><div class="plan-preview">'+(selectedEntry?planCard(c,selectedEntry,{demo})+(owned?'<a class="plan-edit-link" href="#/case/'+esc$5(c.id)+'?stage='+esc$5(selectedEntry.stage)+'">调整这个阶段的方案 →</a>':''):'<div class="empty panel"><h3>先保存一套产品方案</h3><p>填写首次观察中的第1—7天安排并保存，这里就会出现可截图的清单。</p>'+(owned?'<a class="btn" href="#/case/'+esc$5(c.id)+'?stage=d1">填写第一套方案</a>':'')+'</div>')+'</div></div><div class="plan-capture-tools"><button type="button" class="btn secondary" data-action="plan-capture-exit">返回档案</button><span>请使用手机截图；页面较长时可截长图。</span></div></section>';
}

const INK='#203e34',MUTED='#728071',GOLD='#a48c57',LINE='#dce1d5',PAPER='#fffef8';
const SERIF='"Songti SC","STSong","SimSun",serif';
const SANS='"PingFang SC","Microsoft YaHei",sans-serif';
const COMPOUND_SURNAMES=['欧阳','司马','上官','诸葛','夏侯','东方','皇甫','尉迟','公孙','慕容','宇文','司徒','司空','南宫','令狐','长孙','独孤','轩辕','澹台','申屠','太史','端木','百里','呼延','东郭','西门','拓跋','公羊','公冶','宗政','濮阳','淳于','单于','太叔','仲孙','钟离','鲜于','公良','段干','巫马','公西','颛孙','子车','梁丘','左丘','东门','羊舌','微生','闾丘','谷梁'];
function practitionerTitle(registeredName){
  const name=String(registeredName??'').trim().replace(/\s+/g,'');
  if(!/^[\p{Script=Han}]{1,6}$/u.test(name)||/^(演示|测试|未填)/.test(name))return '上医';
  return (COMPOUND_SURNAMES.find(surname=>name.startsWith(surname))||Array.from(name)[0])+'上医';
}
function imageProduct(product){
  const unused=product.unused||['不安排','未使用'].includes(product.useStatus);
  const pending=!unused&&(!product.useStatus||['待填写','待核对'].includes(product.useStatus))&&!product.amount&&!product.perDay;
  return {name:product.name||'未命名产品',element:productElementLabel$1(product),time:product.time||'未填写',note:product.note||'',inactive:unused||pending,
    amount:unused?'未用':pending?'待填写':product.amount?product.amount+(product.unit?' '+product.unit:''):'未填写',
    frequency:unused||pending?'—':product.perDay?product.perDay+' 次':'未填写'};
}
const fileName=parts=>parts.join('_').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-')+'.png';
const imageFilename=(c,entry)=>fileName([c.name,planTitle(entry),entry.plan?.startDate||'日期未填',planEdition(entry)]);
const savedDate=entry=>entry.savedAt?new Date(entry.savedAt).toLocaleDateString('zh-CN',{
  timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'
}).replaceAll('/','.'):'未填写';

function imagePages(breaks,maxHeight){
  const pages=[];
  let start=breaks[0],end=start;
  for(const next of breaks.slice(1)){
    if(next.y-start.y>maxHeight&&end!==start){
      pages.push({start,end});
      start=end;
    }
    end=next;
  }
  pages.push({start,end});
  return pages;
}

async function renderPlanImage(c,selection,{demo=false,practitionerName='',compare=false}={}){
  const entries=Array.isArray(selection)?selection:[selection];
  if(!entries.length||entries.some(entry=>!entry?.plan))throw Error('请先保存产品方案，再生成图片。');
  if(document.fonts?.ready)await document.fonts.ready;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)throw Error('当前浏览器暂不能生成图片，请使用截图模式。');
  const width=540,left=36,right=504,inner=right-left,ops=[],breaks=[{y:0,index:0,context:''}];
  const multi=entries.length>1,comparison=multi&&compare;
  const title=comparison?'产品方案对比':multi?'全部产品方案':planTitle(entries[0]);
  const practitioner=practitionerTitle(practitionerName);
  const client=c.name||'客户';
  const columns=comparison?[left,left+146,left+270,left+375]:[left,left+191,left+286,left+370];
  const widths=comparison?[135,113,94,70]:[180,84,74,70];
  const font=(size,weight=400,serif=false)=>`${weight} ${size}px ${serif?SERIF:SANS}`;
  function wrap(value,maxWidth,size,weight=400,serif=false){
    ctx.font=font(size,weight,serif);const lines=[];
    for(const paragraph of String(value??'').split('\n')){
      let line='';for(const character of paragraph){if(line&&ctx.measureText(line+character).width>maxWidth){lines.push(line);line=character;}else line+=character;}lines.push(line);
    }
    return lines;
  }
  function text(value,x,y,maxWidth,size=14,color=INK,weight=400,serif=false,lineHeight=size*1.6){
    const lines=wrap(value,maxWidth,size,weight,serif);
    lines.forEach((line,index)=>ops.push(g=>{g.fillStyle=color;g.font=font(size,weight,serif);g.fillText(line,x,y+index*lineHeight);}));
    return lines.length*lineHeight;
  }
  function rule(y,color=LINE){ops.push(g=>{g.strokeStyle=color;g.lineWidth=.75;g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();});}
  function rect(x,y,w,h,color){ops.push(g=>{g.fillStyle=color;g.fillRect(x,y,w,h);});}
  function pageBreak(y,context=''){
    if(y>breaks.at(-1).y)breaks.push({y,index:ops.length,context});
  }
  function tableHead(y,firstColumn){
    rect(left-8,y-5,inner+16,34,'#f1f2e9');
    [firstColumn,'使用时间','每次用量','每日次数'].forEach((value,i)=>text(value,columns[i],y+3,widths[i],12,MUTED));
    return y+41;
  }
  function productRow(top,item,label,subtitle='',context=''){
    const color=item.inactive?MUTED:INK;
    let labelHeight=text(label,columns[0],top,widths[0],comparison?15:17,color,600,!comparison,25);
    if(subtitle)labelHeight+=text(subtitle,columns[0],top+labelHeight+3,widths[0],11,GOLD,400,false,16)+3;
    if(item.note)labelHeight+=text(item.note,columns[0],top+labelHeight+4,widths[0],12,MUTED,400,false,19)+4;
    const time=/^\d{2}:\d{2}[-—–]\d{2}:\d{2}$/.test(item.time)?item.time.slice(0,5)+'\n— '+item.time.slice(-5):item.time;
    const timeHeight=text(time,columns[1],top+2,widths[1],13,color,400,false,21);
    const amountHeight=text(item.amount,columns[2],top+2,widths[2],15,color,500,false,23);
    const countHeight=text(item.frequency,columns[3],top+2,widths[3],15,color,500,false,23);
    const bottom=top+Math.max(34,labelHeight,timeHeight,amountHeight,countHeight)+18;
    rule(bottom-9);
    pageBreak(bottom,context);
    return bottom;
  }
  function editionHeader(y,entry,{compact=false}={}){
    y+=text(planTitle(entry),left,y,inner,compact?16:19,INK,600,false,27)+4;
    y+=text(planUsageLabel(entry),left,y,inner,16,INK,600,false,24);
    const edition=planEdition(entry)+(!compact&&entry.savedAt?' · 保存于 '+savedDate(entry):'');
    y+=text(edition,left,y,inner,12,MUTED,500,false,19);
    return y;
  }
  function planNote(y,note,context){
    if(!note)return y;
    y+=text('安排说明',left,y,inner,13,GOLD,600,false,22)+3;
    // Long free-text notes can continue on another page without shrinking the table.
    for(const line of wrap(note,inner,14)){
      y+=text(line,left,y,inner,14,INK,400,false,24);
      pageBreak(y,context+' · 安排说明');
    }
    return y;
  }
  function planSection(y,entry){
    const context=planTitle(entry);
    y=editionHeader(y,entry)+14;
    const products=(entry.plan.products||[]).map(imageProduct);
    if(products.length){
      y=tableHead(y,'产品');
      for(const item of products)y=productRow(y,item,item.name,item.element,context);
    }else y+=text('本版未安排产品。',left,y,inner,14,MUTED)+14;
    y+=12;
    const {decision,note}=entry.plan;
    if(decision&&decision!=='待填写')y+=text('本次安排 · '+decision,left,y,inner,13,MUTED,400,false,21)+5;
    return planNote(y,note,context)+18;
  }
  function comparisonSection(y){
    for(const entry of entries){
      y=editionHeader(y,entry,{compact:true});
      if(entry.plan.note)y=planNote(y+4,entry.plan.note,planSetLabel(entry.stage));
      y+=14;
      pageBreak(y);
    }
    const products=new Map();
    for(const entry of entries){
      for(const product of entry.plan.products||[]){
        const item=imageProduct(product),key=item.name.trim()||item.name;
        if(!products.has(key))products.set(key,new Map());
        const byStage=products.get(key);
        if(!byStage.has(entry.stage))byStage.set(entry.stage,[]);
        byStage.get(entry.stage).push(item);
      }
    }
    if(!products.size)y+=text('所选版本未安排产品。',left,y,inner,14,MUTED)+17;
    for(const [name,byStage] of products){
      pageBreak(y);
      y+=text(name,left,y,inner,18,INK,600,true,26)+9;
      const element=[...byStage.values()][0][0].element;
      if(element)y+=text(element,left,y,inner,11,GOLD,400,false,17)+7;
      y=tableHead(y,'方案套次');
      for(const entry of entries){
        const rows=byStage.get(entry.stage)||[{time:'—',amount:'未列入',frequency:'—',inactive:true}];
        for(const item of rows)y=productRow(y,item,planSetLabel(entry.stage),'',name);
      }
      y+=20;
    }
    return y;
  }

  text(practitioner,left,43,190,36,INK,600,true,46);
  text('健康服务档案',right-148,44,148,18,GOLD,600);
  text('产品使用安排',right-148,74,148,14,MUTED,500);
  rule(106,GOLD);
  let y=132;
  y+=text(client,left,y,inner,31,INK,600,true,43)+12;
  if(multi)y+=text(title+' · '+entries.length+' 套',left,y,inner,22,INK,600,false,32)+12;
  if(demo)y+=text('虚构示例',left,y,inner,13,GOLD,600,false,20)+8;
  if(comparison)y=comparisonSection(y);
  else for(const entry of entries){
    pageBreak(y);
    y=planSection(y,entry);
    if(entry!==entries.at(-1)){
      rule(y,GOLD);
      y+=20;
    }
  }
  y+=12;rule(y);y+=16;
  const recorder=text('记录人  '+(c.partner_name||'未填写'),left,y,inner*.68,12,MUTED,400,false,19);
  text(c.code||'',right-125,y,125,11,GOLD,500,false,17);
  y+=Math.max(recorder,19)+15;
  y+=text(demo?'虚构示例 · 不作为使用建议':'上医健康管理服务表 · 按本次已保存内容整理',left,y,inner,11,MUTED,400,false,18)+24;
  pageBreak(Math.ceil(y));

  const pages=imagePages(breaks,3400),images=[];
  const filename=multi?fileName([c.name,title]):imageFilename(c,entries[0]);
  for(const [index,{start,end}] of pages.entries()){
    const continuation=index>0?112:0;
    const height=end.y-start.y+continuation+(pages.length>1?36:0);
    const scale=Math.min(2,7500/height);
    canvas.width=Math.ceil(width*scale);
    canvas.height=Math.ceil(height*scale);
    ctx.scale(scale,scale);
    ctx.textBaseline='top';
    ctx.fillStyle=PAPER;
    ctx.fillRect(0,0,width,height);
    ctx.fillStyle=INK;
    ctx.fillRect(0,0,width,5);
    if(continuation){
      ctx.font=font(18,600);
      ctx.fillText(practitioner+' · '+client,left,24,inner);
      ctx.font=font(15,500);
      ctx.fillText(title+(demo?' · 虚构示例':''),left,52,inner);
      ctx.fillStyle=MUTED;
      ctx.font=font(13);
      ctx.fillText(start.context,left,77,inner);
    }
    ctx.save();
    ctx.translate(0,continuation-start.y);
    for(let i=start.index;i<end.index;i++)ops[i](ctx);
    ctx.restore();
    if(pages.length>1){
      ctx.fillStyle=MUTED;
      ctx.font=font(12);
      ctx.fillText('第 '+(index+1)+' / '+pages.length+' 张',left,height-24,inner);
    }
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw Error('图片生成未完成，请重试或使用截图模式。');
    const pageName=pages.length>1?filename.slice(0,-4)+'_'+(index+1)+'.png':filename;
    images.push({blob,filename:pageName,width:canvas.width,height:canvas.height});
  }
  return images.length>1?{...images[0],pages:images}:images[0];
}

async function openPlanImage(c,selection,options={}){
  const result=await renderPlanImage(c,selection,options);
  const title=options.compare?'保存方案对比图':'保存方案图片';
  openImageSave({...result,title,alt:'客户产品方案图片，包含使用日期、产品、用量和每日次数'});
  return result;
}

const STAGES$1 = [1,3,7,14,21];
const ITEMS$1 = [['spirit','精神'],['sleep','睡眠'],['appetite','食欲'],['bowel','排便'],['mood','情绪']];
const PRODUCTS$1=['人参双茅饮','人参葛根饮','黄精枸杞饮','陈皮四季饮','康美铁玛','灵芝孢子油','睡眠兽'];
const NEEDS$1=['日常养护，保持状态','近期劳累，希望恢复','有具体困扰，希望改善'];
const FEELINGS$1=['精神不足','睡眠不稳','食欲变化','排便不畅','情绪波动','体力下降'];
const esc$2=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const today$1=(date=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
const addDays$1=(date,n)=>{const [y,m,d]=date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);};
const dayNumber$1=(date,now=today$1())=>Math.round((Date.parse(now+'T00:00:00Z')-Date.parse(date+'T00:00:00Z'))/86400000)+1;
const stageName$1=s=>s==='extra'?'补充记录':s==='d1'?'首次观察':`第 ${s.slice(1)} 天`;
const validStage$1=s=>/^d[1-9]\d{0,4}$/.test(s||'')&&(STAGES$1.includes(Number(s.slice(1)))||(Number(s.slice(1))>21&&Number(s.slice(1))<=36500&&Number(s.slice(1))%7===0));
const validDate$1=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
function firstPlanDates$1(c,stage,plan){
 const startDate=c?.progress?.actual_started_on;
 return stage==='d1'&&validDate$1(startDate)&&plan?.manualDateAnchor!==startDate?{startDate,endDate:addDays$1(startDate,6)}:null;
}
const keepsFollowupSchedule$1=data=>data?.entrySource==='paper'&&data.schedulePolicy==='keep';
function schedulingActualDate$1(record){
 const date=keepsFollowupSchedule$1(record?.data)?record.data.scheduleAnchor:record?.actual_date;
 return validDate$1(date)?date:null;
}
function preserveFollowupSchedule$1(data,existing){
 const prior=existing?.status==='submitted'?existing:null;
 const previous=prior?.data||{};
 return {...data,scheduleAnchor:schedulingActualDate$1(prior),nextDate:previous.nextDate||'',
  nextDateSetAt:previous.nextDateSetAt||null,nextDateSource:previous.nextDateSource||null,nextService:previous.nextService||''};
}
function stageDays$1(c,observations=[]){
 const last=Math.max(21,Number(c?.progress?.last_day)||21,...observations.filter(o=>o.case_id===c?.id&&validStage$1(o.stage)).map(o=>Number(o.stage.slice(1))));
 return [...STAGES$1,...Array.from({length:Math.max(0,Math.floor((Math.min(last,36500)-21)/7))},(_,i)=>28+i*7)];
}
function caseStageActivity$1(c,observations=[],photos=[]){
 const statuses=new Map(),counts=new Map();
 for(const o of observations){
  if(o.case_id!==c.id||!o.id)continue;
  if(o.status==='submitted'||(o.status==='draft'&&!statuses.has(o.stage)))statuses.set(o.stage,o.status);
 }
 let photoCount=0;
 for(const photo of photos){
  if(photo.case_id!==c.id||!photo.id)continue;
  counts.set(photo.stage,(counts.get(photo.stage)||0)+1);
  photoCount++;
 }
 const stages=stageDays$1(c,observations).map(day=>{
  const stage='d'+day;
  return {day,stage,status:statuses.get(stage)||'',photoCount:counts.get(stage)||0};
 });
 return {stages,photoCount,submitted:stages.filter(item=>item.status==='submitted').length,drafts:stages.filter(item=>item.status==='draft').length};
}
function caseActivityText$1({submitted,drafts,photoCount}){
 return [submitted?'已提交 '+submitted+' 次':'',drafts?'待提交草稿 '+drafts+' 份':'',photoCount?'照片已保存 '+photoCount+' 张':''].filter(Boolean).join(' · ')||'尚未保存观察';
}
function stageRecord$1(c,observations,day){return observations.filter(o=>o.case_id===c.id&&o.stage==='d'+day&&o.status==='submitted').sort((a,b)=>String(b.updated_at||b.actual_date||'').localeCompare(String(a.updated_at||a.actual_date||'')))[0]||null;}
function stageSchedule$1(c,observations=[]){
 const dates={},days=stageDays$1(c,observations);
 days.forEach((day,i)=>{
  const prior=i?stageRecord$1(c,observations,days[i-1]):null,override=c.progress?.dates?.['d'+day];
  const agreed=validDate$1(prior?.data?.nextDate)?prior.data.nextDate:null;
  const useAgreed=agreed&&(!override||String(prior.data.nextDateSetAt||'')>String(override.updated_at||''));
  dates['d'+day]=useAgreed?agreed:validDate$1(override?.date)?override.date:agreed|| (i?addDays$1(schedulingActualDate$1(prior)||dates['d'+days[i-1]],day-days[i-1]):c.created_on);
 });
 return dates;
}
function stageDateInfo$1(c,day,observations=[],responses=[]){
 const own=responses.filter(r=>r.case_id===c.id&&r.stage==='d'+day).sort((a,b)=>String(b.submitted_at).localeCompare(String(a.submitted_at)))[0],record=stageRecord$1(c,observations,day);
 return {actual:own?.actual_date||record?.actual_date||'',source:own?'客户记录':record?'上医记录':'',planned:stageSchedule$1(c,observations)['d'+day],original:(day>21?c.progress?.history?.find(h=>h.action==='extend'&&h.stage==='d'+day)?.date:null)||addDays$1(c.created_on,day-1),completed:Boolean(record)};
}
function nextFollow$1(c,observations=[]){
 const days=stageDays$1(c,observations),lastDone=Math.max(0,...days.filter(n=>stageRecord$1(c,observations,n))),pending=days.find(n=>n>lastDone&&!stageRecord$1(c,observations,n));
 if(pending)return {day:pending,date:stageSchedule$1(c,observations)['d'+pending],state:c.progress?.state||'active'};
 const final=stageRecord$1(c,observations,days.at(-1));
 return validDate$1(final?.data?.nextDate)&&final.data.nextService!=='结束本阶段'?{day:days.at(-1),date:final.data.nextDate,continuing:true,state:c.progress?.state||'active'}:null;
}
function extensionReady$1(c,observations=[]){return Boolean(stageRecord$1(c,observations,stageDays$1(c,observations).at(-1)));}

function csv$1(rows){return '\ufeff'+rows.map(r=>r.map(v=>{let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');}
const canTeach$1=c=>c.consent_teaching===true;
// Stored plans, observations and follow-up state use JSON data.
function cloneRecordData$1(value){
 return typeof globalThis.structuredClone==='function' ? globalThis.structuredClone(value) : JSON.parse(JSON.stringify(value));
}
function cleanImageType$1(file){if(/\.hei[cf]$/i.test(file.name)||/hei[cf]/i.test(file.type))throw Error('请先将 HEIC 照片转换为 JPG，再上传。');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('支持 JPG、PNG、WebP 图片。');if(file.size>10*1024*1024)throw Error('单张照片请小于 10MB。');return true;}
// Mirrors the server rule for the isolated demonstration and date-rule tests.
function applyActualFollowup$1(c,observations,record,existing=null,stamp=new Date().toISOString()){
 if(record.status!=='submitted'||!validStage$1(record.stage))return {record,progress:c.progress};
 if(keepsFollowupSchedule$1(record.data))return {record:{...record,data:preserveFollowupSchedule$1(record.data,existing)},progress:c.progress};
 const day=Number(record.stage.slice(1)),days=stageDays$1(c,observations);
 if(observations.some(o=>o.case_id===c.id&&o.id!==record.id&&o.status==='submitted'&&validStage$1(o.stage)&&Number(o.stage.slice(1))>day))return {record,progress:c.progress};
 const before=stageSchedule$1(c,observations),next=days.find(n=>n>day);
 const anchor=(existing?.status==='submitted'?schedulingActualDate$1(existing):null)||before[record.stage];
 let delta=Math.round((Date.parse(record.actual_date)-Date.parse(anchor))/86400000);
 const explicit=record.data?.nextDateSetAt&&record.data.nextDateSetAt!==existing?.data?.nextDateSetAt;
 if(!explicit&&firstPlanDates$1(c,record.stage))return {record,progress:c.progress};
 if(explicit&&next&&validDate$1(record.data.nextDate))delta=Math.round((Date.parse(record.data.nextDate)-Date.parse(before['d'+next]))/86400000);
 if(!delta||!Number.isFinite(delta))return {record,progress:c.progress};
 const progress=cloneRecordData$1(c.progress||{case_id:c.id,last_day:21,state:'active',dates:{},history:[],version:0}),saved=cloneRecordData$1(record);
 for(const n of days)if(n>day&&!stageRecord$1(c,observations,n))progress.dates['d'+n]={date:addDays$1(before['d'+n],delta),updated_at:stamp};
 if(next)saved.data={...saved.data,nextDate:addDays$1(before['d'+next],delta),nextDateSetAt:stamp,nextDateSource:explicit?'agreed':'actual_followup'};
 else if(!explicit&&validDate$1(saved.data?.nextDate))saved.data={...saved.data,nextDate:addDays$1(saved.data.nextDate,delta),nextDateSetAt:stamp,nextDateSource:'actual_followup'};
 progress.version++;progress.updated_at=stamp;progress.history.push({action:'actual',stage:saved.stage,date:saved.actual_date,state:progress.state,shift:true,note:explicit?'按本次明确约定调整后续日期':'按实际回访日期调整后续未完成节点',at:stamp,before,days_changed:delta});
 return {record:saved,progress};
}

const optionLabel = entry => esc$2(planEdition(entry)) + (entry.savedAt ? ' · 保存于 ' + planStamp(entry.savedAt) : '');
const usageRow = entry => '<span class="plan-share-period">' + esc$2(planUsageLabel(entry)) + '</span>';
const summary = entry => '<li><strong>' + esc$2(planTitle(entry)) + '</strong>' + usageRow(entry) + '<small>' + optionLabel(entry) + '</small></li>';

function choosePlanShare(entries, current) {
  const stages = new Map();
  for (const entry of entries) {
    if (!stages.has(entry.stage)) stages.set(entry.stage, []);
    stages.get(entry.stage).push(entry);
  }
  const groups = [...stages.values()];
  const latest = groups.map(group => group.at(-1));
  const canCompare = latest.length >= 2;
  const compareRows = groups.map(group => {
    const recent = group.at(-1);
    const checked = recent.stage === current.stage;
    const initial = checked ? current : recent;
    const versions = group.slice().reverse().map(entry =>
      '<option value="' + entry.number + '"' + (entry === initial ? ' selected' : '') + '>' + optionLabel(entry) + '</option>').join('');
    return '<li><label class="plan-share-check"><input type="checkbox"' + (checked ? ' checked' : '') +
      '><strong>' + esc$2(planTitle(recent)) + '</strong></label>' +
      usageRow(initial) + (group.length === 1 ? '<small>' + optionLabel(recent) + '</small>' :
      '<select aria-label="' + esc$2(planTitle(recent) + '的版本') + '">' + versions + '</select>') + '</li>';
  }).join('');
  const opener = document.activeElement;
  const modal = document.createElement('dialog');
  modal.className = 'plan-share-dialog';
  modal.setAttribute('aria-labelledby', 'plan-share-title');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = `<form>
    <h2 id="plan-share-title">选择要分享的方案</h2>
    <fieldset class="plan-share-modes">
      <legend>分享范围</legend>
      <label><input type="radio" name="scope" value="single" checked>当前方案</label>
      <label><input type="radio" name="scope" value="all">全部方案</label>
      <label><input type="radio" name="scope" value="compare"${canCompare ? '' : ' disabled'}>多套对比</label>
    </fieldset>
    ${canCompare ? '' : '<p class="plan-share-help">保存两套方案后可生成对比图。</p>'}
    <div data-plan-share-scope="single"><ul class="plan-share-entries">${summary(current)}</ul></div>
    <div data-plan-share-scope="all" hidden>
      <p class="plan-share-help">共 ${latest.length} 套，每套选用最新保存的版本。</p>
      <ul class="plan-share-entries">${latest.map(summary).join('')}</ul>
    </div>
    <div data-plan-share-scope="compare" hidden>
      <p class="plan-share-help" role="status"></p>
      <ul class="plan-share-entries">${compareRows}</ul>
    </div>
    <div class="dialog-actions">
      <button class="btn secondary" type="button">取消</button>
      <button class="btn" type="submit">生成图片</button>
    </div>
  </form>`;
  const form = modal.querySelector('form');
  const confirm = form.querySelector('button[type=submit]');
  const comparePanel = form.querySelector('[data-plan-share-scope=compare]');
  const compareRowsInOrder = [...comparePanel.querySelectorAll('li')].map((row, index) => ({
    checkbox: row.querySelector('input'),
    version: row.querySelector('select'),
    period: row.querySelector('.plan-share-period'),
    group: groups[index]
  }));
  function selection() {
    const mode = form.elements.scope.value;
    const comparing = mode === 'compare';
    const chosen = [];
    for (const {checkbox,version,period,group} of compareRowsInOrder) {
      const entry = version ? group[Number(version.value) - 1] : group[0];
      if (version) version.disabled = !comparing || !checkbox.checked;
      period.textContent = planUsageLabel(entry);
      if (checkbox.checked) chosen.push(entry);
    }
    for (const panel of form.querySelectorAll('[data-plan-share-scope]')) {
      panel.hidden = panel.dataset.planShareScope !== mode;
    }
    comparePanel.querySelector('[role=status]').textContent = '已选 ' + chosen.length + ' 套' + (chosen.length < 2 ? '，请至少选择两套。' : '。');
    confirm.disabled = comparing && chosen.length < 2;
    return {mode,entries: comparing ? chosen : mode === 'all' ? latest : [current]};
  }
  return new Promise(resolve => {
    function finish(result) {
      if (!modal.isConnected) return;
      modal.remove();
      window.removeEventListener('hashchange', cancel);
      if (opener?.isConnected) opener.focus({preventScroll:true});
      resolve(result);
    }
    const cancel = () => finish(null);
    form.addEventListener('change', selection);
    form.addEventListener('submit', event => {
      event.preventDefault();
      event.stopPropagation();
      const selected = selection();
      if (!confirm.disabled) finish(selected);
    });
    form.querySelector('button[type=button]').addEventListener('click', cancel);
    modal.addEventListener('close', cancel, {once:true});
    modal.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      cancel();
    });
    window.addEventListener('hashchange', cancel);
    document.body.append(modal);
    if (typeof modal.showModal === 'function') modal.showModal();
    else {
      modal.setAttribute('open', '');
      modal.setAttribute('role', 'dialog');
      modal.classList.add('plan-share-fallback');
    }
    selection();
    form.querySelector('input:checked').focus({preventScroll:true});
  });
}

const STAGES = [1,3,7,14,21];
const ITEMS = [['spirit','精神'],['sleep','睡眠'],['appetite','食欲'],['bowel','排便'],['mood','情绪']];
const PRODUCTS=['人参双茅饮','人参葛根饮','黄精枸杞饮','陈皮四季饮','康美铁玛','灵芝孢子油','睡眠兽'];
const NEEDS=['日常养护，保持状态','近期劳累，希望恢复','有具体困扰，希望改善'];
const FEELINGS=['精神不足','睡眠不稳','食欲变化','排便不畅','情绪波动','体力下降'];
const esc$1=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const today=(date=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
const addDays=(date,n)=>{const [y,m,d]=date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);};
const dayNumber=(date,now=today())=>Math.round((Date.parse(now+'T00:00:00Z')-Date.parse(date+'T00:00:00Z'))/86400000)+1;
const stageName=s=>s==='extra'?'补充记录':s==='d1'?'首次观察':`第 ${s.slice(1)} 天`;
const validStage=s=>/^d[1-9]\d{0,4}$/.test(s||'')&&(STAGES.includes(Number(s.slice(1)))||(Number(s.slice(1))>21&&Number(s.slice(1))<=36500&&Number(s.slice(1))%7===0));
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
function firstPlanDates(c,stage,plan){
 const startDate=c?.progress?.actual_started_on;
 return stage==='d1'&&validDate(startDate)&&plan?.manualDateAnchor!==startDate?{startDate,endDate:addDays(startDate,6)}:null;
}
const keepsFollowupSchedule=data=>data?.entrySource==='paper'&&data.schedulePolicy==='keep';
function schedulingActualDate(record){
 const date=keepsFollowupSchedule(record?.data)?record.data.scheduleAnchor:record?.actual_date;
 return validDate(date)?date:null;
}
function preserveFollowupSchedule(data,existing){
 const prior=existing?.status==='submitted'?existing:null;
 const previous=prior?.data||{};
 return {...data,scheduleAnchor:schedulingActualDate(prior),nextDate:previous.nextDate||'',
  nextDateSetAt:previous.nextDateSetAt||null,nextDateSource:previous.nextDateSource||null,nextService:previous.nextService||''};
}
function stageDays(c,observations=[]){
 const last=Math.max(21,Number(c?.progress?.last_day)||21,...observations.filter(o=>o.case_id===c?.id&&validStage(o.stage)).map(o=>Number(o.stage.slice(1))));
 return [...STAGES,...Array.from({length:Math.max(0,Math.floor((Math.min(last,36500)-21)/7))},(_,i)=>28+i*7)];
}
function caseStageActivity(c,observations=[],photos=[]){
 const statuses=new Map(),counts=new Map();
 for(const o of observations){
  if(o.case_id!==c.id||!o.id)continue;
  if(o.status==='submitted'||(o.status==='draft'&&!statuses.has(o.stage)))statuses.set(o.stage,o.status);
 }
 let photoCount=0;
 for(const photo of photos){
  if(photo.case_id!==c.id||!photo.id)continue;
  counts.set(photo.stage,(counts.get(photo.stage)||0)+1);
  photoCount++;
 }
 const stages=stageDays(c,observations).map(day=>{
  const stage='d'+day;
  return {day,stage,status:statuses.get(stage)||'',photoCount:counts.get(stage)||0};
 });
 return {stages,photoCount,submitted:stages.filter(item=>item.status==='submitted').length,drafts:stages.filter(item=>item.status==='draft').length};
}
function caseActivityText({submitted,drafts,photoCount}){
 return [submitted?'已提交 '+submitted+' 次':'',drafts?'待提交草稿 '+drafts+' 份':'',photoCount?'照片已保存 '+photoCount+' 张':''].filter(Boolean).join(' · ')||'尚未保存观察';
}
function stageRecord(c,observations,day){return observations.filter(o=>o.case_id===c.id&&o.stage==='d'+day&&o.status==='submitted').sort((a,b)=>String(b.updated_at||b.actual_date||'').localeCompare(String(a.updated_at||a.actual_date||'')))[0]||null;}
function stageSchedule(c,observations=[]){
 const dates={},days=stageDays(c,observations);
 days.forEach((day,i)=>{
  const prior=i?stageRecord(c,observations,days[i-1]):null,override=c.progress?.dates?.['d'+day];
  const agreed=validDate(prior?.data?.nextDate)?prior.data.nextDate:null;
  const useAgreed=agreed&&(!override||String(prior.data.nextDateSetAt||'')>String(override.updated_at||''));
  dates['d'+day]=useAgreed?agreed:validDate(override?.date)?override.date:agreed|| (i?addDays(schedulingActualDate(prior)||dates['d'+days[i-1]],day-days[i-1]):c.created_on);
 });
 return dates;
}
function stageDateInfo(c,day,observations=[],responses=[]){
 const own=responses.filter(r=>r.case_id===c.id&&r.stage==='d'+day).sort((a,b)=>String(b.submitted_at).localeCompare(String(a.submitted_at)))[0],record=stageRecord(c,observations,day);
 return {actual:own?.actual_date||record?.actual_date||'',source:own?'客户记录':record?'上医记录':'',planned:stageSchedule(c,observations)['d'+day],original:(day>21?c.progress?.history?.find(h=>h.action==='extend'&&h.stage==='d'+day)?.date:null)||addDays(c.created_on,day-1),completed:Boolean(record)};
}
function nextFollow(c,observations=[]){
 const days=stageDays(c,observations),lastDone=Math.max(0,...days.filter(n=>stageRecord(c,observations,n))),pending=days.find(n=>n>lastDone&&!stageRecord(c,observations,n));
 if(pending)return {day:pending,date:stageSchedule(c,observations)['d'+pending],state:c.progress?.state||'active'};
 const final=stageRecord(c,observations,days.at(-1));
 return validDate(final?.data?.nextDate)&&final.data.nextService!=='结束本阶段'?{day:days.at(-1),date:final.data.nextDate,continuing:true,state:c.progress?.state||'active'}:null;
}
function extensionReady(c,observations=[]){return Boolean(stageRecord(c,observations,stageDays(c,observations).at(-1)));}

function csv(rows){return '\ufeff'+rows.map(r=>r.map(v=>{let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');}
const canTeach=c=>c.consent_teaching===true;
// Stored plans, observations and follow-up state use JSON data.
function cloneRecordData(value){
 return typeof globalThis.structuredClone==='function' ? globalThis.structuredClone(value) : JSON.parse(JSON.stringify(value));
}
function cleanImageType(file){if(/\.hei[cf]$/i.test(file.name)||/hei[cf]/i.test(file.type))throw Error('请先将 HEIC 照片转换为 JPG，再上传。');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('支持 JPG、PNG、WebP 图片。');if(file.size>10*1024*1024)throw Error('单张照片请小于 10MB。');return true;}
// Mirrors the server rule for the isolated demonstration and date-rule tests.
function applyActualFollowup(c,observations,record,existing=null,stamp=new Date().toISOString()){
 if(record.status!=='submitted'||!validStage(record.stage))return {record,progress:c.progress};
 if(keepsFollowupSchedule(record.data))return {record:{...record,data:preserveFollowupSchedule(record.data,existing)},progress:c.progress};
 const day=Number(record.stage.slice(1)),days=stageDays(c,observations);
 if(observations.some(o=>o.case_id===c.id&&o.id!==record.id&&o.status==='submitted'&&validStage(o.stage)&&Number(o.stage.slice(1))>day))return {record,progress:c.progress};
 const before=stageSchedule(c,observations),next=days.find(n=>n>day);
 const anchor=(existing?.status==='submitted'?schedulingActualDate(existing):null)||before[record.stage];
 let delta=Math.round((Date.parse(record.actual_date)-Date.parse(anchor))/86400000);
 const explicit=record.data?.nextDateSetAt&&record.data.nextDateSetAt!==existing?.data?.nextDateSetAt;
 if(!explicit&&firstPlanDates(c,record.stage))return {record,progress:c.progress};
 if(explicit&&next&&validDate(record.data.nextDate))delta=Math.round((Date.parse(record.data.nextDate)-Date.parse(before['d'+next]))/86400000);
 if(!delta||!Number.isFinite(delta))return {record,progress:c.progress};
 const progress=cloneRecordData(c.progress||{case_id:c.id,last_day:21,state:'active',dates:{},history:[],version:0}),saved=cloneRecordData(record);
 for(const n of days)if(n>day&&!stageRecord(c,observations,n))progress.dates['d'+n]={date:addDays(before['d'+n],delta),updated_at:stamp};
 if(next)saved.data={...saved.data,nextDate:addDays(before['d'+next],delta),nextDateSetAt:stamp,nextDateSource:explicit?'agreed':'actual_followup'};
 else if(!explicit&&validDate(saved.data?.nextDate))saved.data={...saved.data,nextDate:addDays(saved.data.nextDate,delta),nextDateSetAt:stamp,nextDateSource:'actual_followup'};
 progress.version++;progress.updated_at=stamp;progress.history.push({action:'actual',stage:saved.stage,date:saved.actual_date,state:progress.state,shift:true,note:explicit?'按本次明确约定调整后续日期':'按实际回访日期调整后续未完成节点',at:stamp,before,days_changed:delta});
 return {record:saved,progress};
}

function duplicateNames(members=[]) {
  const counts=new Map();
  for(const member of members){const name=(member.display_name||'').trim();if(name)counts.set(name,(counts.get(name)||0)+1);}
  return new Set([...counts].filter(([,count])=>count>1).map(([name])=>name));
}
function memberStatus(member) {
  if(member.protected_role)return '管理账号';
  if(member.email_confirmed===false&&!member.last_sign_in_at)return '尚未登录';
  return member.email_confirmed===true?'可登录':'已注册';
}
function memberCard(member,{admin=false,duplicate=false}={}) {
  const destination=admin?'#/member/'+encodeURIComponent(member.id):'#/collect?owner='+encodeURIComponent(member.id);
  const {age_years,zodiac,birthday_number,gender}=member.birth_labels||{};
  const age=birthBadges$1({age_years})||`<span class="list-age-unavailable">${zodiac?'年龄暂缺':'生日待补填'}</span>`;
  const labels=birthBadges$1({zodiac,birthday_number});
  return `<article class="panel member-card"><div class="row"><a class="member-open" href="${destination}" aria-label="${admin?'查看学员后台':'查看档案'}：${esc$1(member.display_name||'未填写姓名')}"><div class="record-avatar">${esc$1((member.display_name||'学员').slice(0,1))}</div><div class="grow"><h3>${esc$1(member.display_name||'未填写姓名')} ${age} ${genderBadge$1(gender)}</h3>${labels?`<div>${labels}</div>`:''}<span class="small muted">${esc$1(member.class_name||'尚未填写班级')}</span></div></a><span class="badge ${member.recordCount?'':'outline'}">${member.recordCount?'已建档':'待建档'}</span></div><p class="member-email">${esc$1(member.email||'未填写邮箱')}</p><div class="member-status-row"><span class="badge outline">${memberStatus(member)}</span>${duplicate?'<span class="member-duplicate">有同名账号 · 请核对邮箱</span>':''}</div><div class="member-numbers"><span><b>${Number(member.recordCount)||0}</b>份档案</span><span><b>${Number(member.observationCount)||0}</b>次观察</span><span><b>${Number(member.photoCount)||0}</b>张照片</span></div><div class="member-card-footer"><small class="muted">注册 ${esc$1((member.created_at||'').slice(0,10))}</small><div class="member-card-actions"><a class="btn tiny secondary" href="${destination}">${admin?'查看学员后台':'查看档案'} ↗</a>${admin&&!member.protected_role?`<button class="text-btn member-delete" data-member-delete="${esc$1(member.id)}">删除多余账号</button>`:''}</div></div></article>`;
}
function deletionDialog(details) {
  const labels={cases:'份档案（含回收站）',observations:'次观察',photos:'张照片',reading:'条阅读记录或设置',team:'条团队资料',reviews:'条老师整理',storage:'个存储文件',journeys:'份连续观察记录',self_links:'个客户自评链接',permissions:'条数字性格授权记录',archived_by:'条档案归档操作'};
  const supported=details.cleanup_policy==='reading-only-v1';
  const present=Object.entries(details.protected_usage||details.usage||{}).filter(([,n])=>Number(n)>0);
  const deletable=Boolean(details.deletable&&supported&&present.length===0);
  const views=Math.max(0,Number(details.reading_cleanup?.views)||0),settings=Math.max(0,Number(details.reading_cleanup?.settings)||0);
  const reading=views||settings?`<p>这个账号只有以下普通阅读记录，不妨碍清理：</p><ul class="member-protected-data">${views?`<li>${views} 条页面访问记录将解除与该账号的关联，网站访问统计保留。</li>`:''}${settings?`<li>${settings} 项阅读偏好设置将随账号删除。</li>`:''}</ul>`:'';
  const blocked=!supported?'账号清理功能已更新，请刷新页面后重试。':details.reason==='self'?'不能删除您当前使用的账号。':details.reason==='staff'?'管理账号受到保护，不能在这里删除。':details.reason==='missing_email'?'这个账号缺少邮箱，无法核对删除对象。':'这个账号有关联档案或服务资料，需要先保留，避免丢失记录。';
  return `<section class="member-delete-dialog"><p class="eyebrow">会员账号</p><h2>${deletable?'删除这个多余账号？':'这个账号需要保留'}</h2><div class="member-delete-identity"><strong>${esc$1(details.display_name||'未填写姓名')}</strong><span>${esc$1(details.email||'未填写邮箱')}</span></div>${deletable?`<p>该账号没有健康档案、照片或团队资料。</p>${reading}<p>删除后无法恢复，该邮箱将不能再登录。其他账号及其资料不受影响，同名账号也不会一起删除。</p><form id="delete-member-form"><div id="form-error"></div><label class="label" for="member-confirm-email">请重新输入上方完整邮箱，确认删除对象</label><input class="input" id="member-confirm-email" name="confirm_email" type="email" required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="输入要删除的账号邮箱"><div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">保留账号</button><button type="submit" class="btn danger-button" disabled>确认删除多余账号</button></div></form>`:`<p>${blocked}</p>${present.length?'<ul class="member-protected-data">'+present.map(([key,n])=>`<li>${Number(n)} ${labels[key]||'条关联资料'}</li>`).join('')+'</ul>':''}<div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">知道了</button></div>`}</section>`;
}
function deletionRequest(details,email) {
  if(!details?.deletable||details.cleanup_policy!=='reading-only-v1')throw Error('member_confirmation_required');
  if(!matchingEmail(email,details.email))throw Error('member_email_mismatch');
  return {p_user_id:details.id,p_email:String(email).trim(),p_revision:details.revision,p_cleanup_policy:details.cleanup_policy};
}
function matchingEmail(value,email) {
  return Boolean(email)&&String(value||'').trim().toLowerCase()===String(email).trim().toLowerCase();
}
function memberError(error) {
  const message=error?.message||'';
  if(message.includes('member_admin_only'))return '仅最高管理员可以清理账号。';
  if(message.includes('member_protected'))return '您的账号与管理账号受到保护，无法删除。';
  if(message.includes('member_confirmation_required'))return '请重新打开删除窗口，核对账号和阅读记录的处理说明后再确认。';
  if(message.includes('member_has_data')||error?.code==='23503')return '这个账号已有资料，已保留。请刷新后核对。';
  if(message.includes('member_email_mismatch'))return '邮箱与待删除账号不一致，请核对后再输入。';
  if(message.includes('member_changed')||error?.code==='40001')return '账号刚刚发生更新，请关闭窗口，重新核对后再操作。';
  if(message.includes('member_not_found'))return '这个账号已不存在，请刷新列表。';
  return '暂时无法完成，请刷新后重试。';
}

// The dialog remains inside its protected result: revocation or replacement removes it too.
function numberSummary(t){
 const n=k=>Number.isInteger(Number(t[k]))&&Number(t[k])>=1&&Number(t[k])<=9?Number(t[k]):'—';
 const row=(label,keys)=>'<div><dt>'+label+'</dt><dd>'+keys.map(n).join(' · ')+'</dd></div>';
 return '<section class="number-summary" aria-label="数字结果文字版"><h3>数字结果 · 从左到右</h3><dl>'+row('主性格数',['G'])+row('底层四数',['A','B','C','D'])+row('内部左右组',['E','F'])+row('工作、朋友（左侧）',['L3','L1','L2'])+row('下属、儿女（顶数）',['U3'])+row('下属、儿女（下排）',['U1','U2'])+row('晚年、家庭（右侧）',['R1','R2','R3'])+'</dl></section>';
}
function zoomMarkup(svg){return '<button type="button" class="number-zoom-button" data-number-zoom aria-haspopup="dialog">放大查看三角形 ↗</button><dialog class="number-zoom-dialog" aria-label="放大数字三角形"><header><strong>数字三角形</strong><button type="button" data-number-close aria-label="关闭放大，返回数字结果">关闭 ×</button></header><p>左右滑动查看全图；文字结果在原页面下方。</p><div class="number-zoom-scroll" tabindex="0" aria-label="可左右滚动的三角形">'+svg+'</div></dialog>';}
if(globalThis.document)document.addEventListener('click',event=>{
 const button=event.target.closest?.('[data-number-zoom],[data-number-close]');
 if(button){event.preventDefault();event.stopImmediatePropagation();const dialog=button.hasAttribute('data-number-close')?button.closest('dialog'):button.nextElementSibling;if(!dialog)return;if(button.hasAttribute('data-number-close'))dialog.close();else {dialog.showModal();const pane=dialog.querySelector('.number-zoom-scroll');pane.scrollLeft=Math.max(0,(pane.scrollWidth-pane.clientWidth)/2);}return;}
 if(event.target.matches?.('dialog.number-zoom-dialog')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.target.close();}
});

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function triangleSVG(t){
 const txt=(x,y,s,cls='num')=>`<text x="${x}" y="${y}" class="${cls}">${s}</text>`;
 return `<svg class="number-triangle" viewBox="0 0 900 620" role="img" aria-label="完整生日三角形：内部七数，外部九数"><style>svg.number-triangle .line{stroke:#59756a;stroke-width:2;fill:none}svg.number-triangle .num{font:600 30px sans-serif;fill:#245749;text-anchor:middle}svg.number-triangle .out{font:600 30px sans-serif;fill:#915a32;text-anchor:middle}svg.number-triangle .label{font:16px sans-serif;fill:#52615a;text-anchor:middle}svg.number-triangle .small{font:14px sans-serif;fill:#64726b;text-anchor:middle}</style><path d="M450 160 L165 510 L735 510 Z" fill="#eef4ee"/><path class="line" d="M450 160 L165 510 L735 510 Z M355 277 L545 277 M260 393 L640 393 M450 277 L450 510 M307 393 L307 510 M593 393 L593 510"/>
 ${txt(450,242,t.G)}${txt(388,347,t.E)}${txt(512,347,t.F)}${[t.A,t.B,t.C,t.D].map((n,i)=>txt([253,375,525,647][i],469,n)).join('')}
 ${txt(450,27,'下属、儿女 · 41—60岁','label')}${txt(450,73,t.U3,'out')}${txt(410,125,t.U1,'out')}${txt(490,125,t.U2,'out')}
 ${txt(139,214,'工作、朋友','label')}${txt(139,241,'21—40岁','small')}${txt(61,306,t.L3,'out')}${txt(101,306,'=','label')}${txt(139,306,t.L1,'out')}${txt(199,306,t.L2,'out')}
 ${txt(762,214,'晚年、家庭','label')}${txt(762,241,'61岁起','small')}${txt(690,306,t.R1,'out')}${txt(750,306,t.R2,'out')}${txt(793,306,'=','label')}${txt(837,306,t.R3,'out')}
 ${txt(330,381,'内部左组','small')}${txt(570,381,'内部右组','small')}
 ${t.parts.map((n,i)=>txt([253,375,525,647][i],545,n+(i===0?'日':i===1?'月':''),'label')).join('')}${txt(586,576,t.date.slice(0,4)+'年','small')}${txt(450,608,t.label,'label')}
 </svg>`;
}
const features=[{"n": 1, "title": "领导与独立", "traits": "自信独立，目标明确，执行力与创造力强，愿意承担。", "notice": "容易坚持己见、急于作决定；留意倾听他人，兼顾工作与相处。"}, {"n": 2, "title": "合作与沟通", "traits": "温和有耐心，重视合作，善于沟通、观察细节与分析。", "notice": "可能在选择时犹豫、顾虑较多；留意表达自己的需要与不同意见。"}, {"n": 3, "title": "创造力与行动", "traits": "热情，善表达，有感染力，点子多，愿意行动和尝试。", "notice": "可能急躁或冲动；留意把热情落实为持续行动，避免仓促承诺。"}, {"n": 4, "title": "稳定与务实", "traits": "重规划、重承诺，做事稳重，喜欢数据与步骤，善于组织。", "notice": "容易拘泥既有安排；面对变化时，留意保留调整空间。"}, {"n": 5, "title": "自由与冒险", "traits": "喜欢自由与选择，有方向感、幽默感和画面感，坚持自己的想法。", "notice": "可能不喜欢约束、较凭感觉，或推迟行动；留意兼顾弹性与约定。"}, {"n": 6, "title": "智慧与财富", "traits": "重品质与细节，谨慎、有责任感，关注家庭与照顾，愿意探究根源。", "notice": "标准较高，可能容易挑剔或先看结果；留意说清期待，也听取不同感受。"}, {"n": 7, "title": "贵人与人缘", "traits": "好奇、爱学习，重分析和依据，愿意经营关系，善于思考。", "notice": "可能反复思量、行动较慢，或不轻易表达；留意把疑问说清，给行动设定节奏。"}, {"n": 8, "title": "权力与责任", "traits": "有担当，重承诺与目标，重视形象和格局，内在热情，愿意支持他人。", "notice": "可能承担过多、压力较大，表达较强硬；留意分工、情绪与自己的承受范围。"}, {"n": 9, "title": "机会与成功", "traits": "思路活跃，善表达与洞察，看得长远，喜欢交流和连接机会、资源。", "notice": "可能想法多而分散，或热情难持续；留意优先级与具体落实。"}];
function resultMarkup(t,{print=true}={}){
 if(t.missing_birth&&t.source==='member')return '<div class="empty">这位学员尚未填写有效的公历生日。请学员在“我的 → 个人资料”中补填，再刷新本页。</div>';
 if(t.missing_birth)return '<div class="empty">这份档案尚未填写出生日期。<a href="../#/edit/'+encodeURIComponent(t.id)+'">前往补填</a></div>';
 const safe={...t,name:esc(t.name),date:esc(t.date),label:esc(t.label),sign:esc(t.sign),parts:t.parts.map(esc)};
 return '<div class="result-head"><div><h2>'+safe.name+'</h2><div class="meta"><span>'+safe.label+'</span><span>'+safe.sign+'</span><span>主性格数 '+Number(t.G)+'</span></div></div>'+(print?'<button id="print" class="primary">打印本页</button>':'')+'</div><div class="triangle">'+triangleSVG(safe)+'</div>'+zoomMarkup(triangleSVG(safe))+numberSummary(t)+'<div class="legend"><span><i class="dot"></i>三角形内 · 课程称“先天天赋”</span><span><i class="dot outer"></i>三角形外 · 课程称“后天能力”</span></div><div class="section-title"><h2>1—9号特征速查</h2></div><p class="description">按课程资料整理，仅供阅读参考；数字描述不等同于个人事实，实际特点以本人表达和表现为准。</p><div class="grid">'+features.map(p=>'<article class="card '+(Number(t.G)===p.n?'current':'')+'"><div class="cardhead"><span class="number">'+p.n+'</span><div><h3>'+p.title+'</h3>'+(Number(t.G)===p.n?'<span class="mark">当前主数对应</span>':'')+'</div></div><p>'+p.traits+'</p><p class="notice"><b>留意：</b>'+p.notice+'</p></article>').join('')+'</div><p class="foot">课程中的年龄、位置和名称用于模型说明，不表示遗传事实或未来预测。</p>';
}

const shown=value=>esc$1(value||'尚未填写');
const date$1=value=>value?esc$1(new Date(value).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false})):'尚未登录';

function memberDetailError(error){
 return error?.code==='42501'?'学员账号已不存在，或您当前没有查看权限。':'学员资料暂未读取成功，请检查网络后重试。';
}

function memberDetailMarkup(member,{cases=[],observations=[],photos=[],recordMarkup=()=>''}={}){
 const owned=cases.filter(c=>c.owner_id===member.id&&!c.deleted_at),ids=new Set(owned.map(c=>c.id));
 const self=owned.filter(c=>c.kind==='self'),clients=owned.filter(c=>c.kind!=='self');
 const observationsCount=observations.filter(o=>ids.has(o.case_id)&&o.status==='submitted').length;
 const photoCount=photos.filter(p=>ids.has(p.case_id)).length;
 const age=ageFromBirthDate$1(member.birth_date);
 const info=[['邮箱',member.email],['联系电话',member.phone],['公历生日',member.birth_date],['年龄（周岁）',age===null?'':String(age)],['性别',genderLabel$1(member.gender)],['所在地',member.location],['学习情况',member.has_studied===true?'已参加学习':member.has_studied===false?'尚未参加学习':'尚未填写'],['学习期数',member.class_name|| (member.has_studied===false?'暂无':'尚未填写')]];
 const number=member.number_allowed&&member.number_result?resultMarkup(member.number_result,{print:false}):'<div class="empty">您的账号尚未开通数字性格。</div>';
 return `<div class="member-detail" data-member-id="${esc$1(member.id)}">
 <a class="back" href="#/students">← 返回学员列表</a>
 <header class="page-heading member-detail-heading"><div><p class="eyebrow">学员后台</p><h1>${esc$1(member.display_name||'未填写姓名')}</h1><div class="member-detail-tags"><span class="badge outline">${memberStatus(member)}</span>${member.zodiac?`<span class="badge">${esc$1(member.zodiac)}</span>`:''}<span class="small muted">${owned.length?'已建立档案':'尚未建立服务档案'}</span></div></div><button class="btn secondary tiny" data-action="refresh-workspace">刷新资料</button></header>
 <nav class="member-section-nav" aria-label="学员资料分区"><button type="button" data-member-section="member-profile">基本资料</button><button type="button" data-member-section="member-numbers">数字性格</button><button type="button" data-member-section="member-records">服务档案 · ${owned.length}</button></nav>
 <section class="panel" id="member-profile"><h2>基本资料</h2><dl class="member-profile-grid">${info.map(([label,value])=>`<div><dt>${label}</dt><dd>${shown(value)}</dd></div>`).join('')}</dl><div class="member-profile-dates"><span>注册 ${member.created_at?date$1(member.created_at):'日期未记录'}</span><span>最近登录 ${date$1(member.last_sign_in_at)}</span></div></section>
 <section class="panel member-number-detail" id="member-numbers"><div class="member-section-heading"><h2>数字性格</h2><span class="small muted">学员本人</span></div><p class="small muted">根据学员账号中填写的公历生日生成。</p>${number}</section>
 <section id="member-records"><div class="member-section-heading"><h2>服务档案</h2><a class="text-btn" href="#/collect?owner=${encodeURIComponent(member.id)}">查看全部 ↗</a></div><p class="small muted">这位学员账号名下的本人记录与客户档案。</p><div class="member-overview-counts"><span><b>${owned.length}</b> 份档案</span><span><b>${observationsCount}</b> 次已提交观察</span><span><b>${photoCount}</b> 张照片</span></div>${owned.length?`<h3>本人记录 · ${self.length}</h3><div class="record-list">${self.map(recordMarkup).join('')||'<p class="small muted">尚未建立本人记录。</p>'}</div><h3>负责的客户 · ${clients.length}</h3><div class="record-list">${clients.map(recordMarkup).join('')||'<p class="small muted">尚未建立客户档案。</p>'}</div>`:'<div class="empty panel"><h3>尚未建立服务档案</h3><p>可先查看上方已填写的个人资料。学员建档后，记录会显示在这里。</p></div>'}</section></div>`;
}

// Registration success requires a server-verified matching account. Mailbox proof is stored separately.
// URL flags alone must never produce a success result.
async function within(promise, timeoutMs) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('verification_timeout')), timeoutMs); })
    ]);
  } finally { clearTimeout(timer); }
}

async function registrationOutcome(auth, callback = {}, timeoutMs = 10000) {
  if (callback.error) return {state: 'expired'};
  if (callback.signup && !callback.hasAccessToken) return {state: 'missing'};
  try {
    const sessionResult = await within(auth.getSession(), timeoutMs);
    if (sessionResult.error) {
      return {state: /expired|invalid|otp/i.test(sessionResult.error.code || '') ? 'expired' : 'retry'};
    }
    const session = sessionResult.data?.session;
    if (!session?.access_token || !session.user?.id) return {state: 'missing'};
    const verified = await within(auth.getUser(session.access_token), timeoutMs);
    if (verified.error) return {state: verified.error.status === 401 || verified.error.status === 403 ? 'expired' : 'retry'};
    const person = verified.data?.user;
    if (!person || person.id !== session.user.id) return {state: 'missing'};
    if (callback.signup && !person.email_confirmed_at) return {state: 'unconfirmed'};
    return {state: 'success', user: person};
  } catch { return {state: 'retry'}; }
}

function registrationCopy(state) {
  return ({
    pending: ['正在确认账号', '请稍候，正在完成登录。'],
    success: ['注册成功', '已为您登录，可以直接开始阅读和记录。邮箱验证和详细资料可稍后在个人页完成。'],
    expired: ['链接已使用或已过期', '您可以先用原邮箱和密码登录，再到个人页重新发送验证邮件。'],
    missing: ['请登录继续', '请用注册时的邮箱和密码登录，邮箱验证可以稍后完成。'],
    unconfirmed: ['请先完成邮箱验证', '请打开注册时收到的验证邮件，点击链接后即可继续。'],
    retry: ['暂时无法确认登录状态', '网络连接暂未完成，请重新确认，也可以返回登录。']
  })[state] || ['暂时无法确认登录状态', '请重新确认，或返回登录。'];
}

// The caller supplies roles read from user_roles under RLS, never signup metadata.
function accountRole(rows=[]) {
  if(rows.some(r=>r.role==='admin'))return 'admin';
  if(rows.some(r=>r.role==='teacher'))return 'teacher';
  return 'student';
}
const roleName=role=>role==='admin'?'最高管理员':role==='teacher'?'管理成员':'学员';

function summarize({cases=[],observations=[],photos=[],reviews=[],members=[],userId='',date=today$3()}) {
  const activeIds=new Set(cases.map(c=>c.id));
  const submitted=observations.filter(o=>activeIds.has(o.case_id)&&o.status==='submitted');
  const reviewed=new Set(reviews.filter(r=>r.org_status==='organized').map(r=>r.case_id));
  const due=cases.map(c=>({record:c,next:nextFollow$2(c,observations)}))
    .filter(x=>x.next&&x.next.date<=date).sort((a,b)=>a.next.date.localeCompare(b.next.date));
  const recent=submitted.slice().sort((a,b)=>String(b.updated_at||b.actual_date).localeCompare(String(a.updated_at||a.actual_date))).slice(0,5);
  const week=Array.from({length:7},(_,i)=>{
    const day=addDays$2(date,i-6);
    return {day,count:submitted.filter(o=>o.actual_date===day).length};
  });
  return {
    total:cases.length,students:members.filter(m=>m.id!==userId).length,
    submitted:submitted.length,photos:photos.filter(p=>activeIds.has(p.case_id)).length,due,recent,week,
    teaching:cases.filter(c=>c.consent_teaching===true).length,
    reviewPending:cases.filter(c=>c.consent_teaching===true&&!reviewed.has(c.id)).length,
    deletionRequests:cases.filter(c=>c.deletion_requested===true).length,
    stages:[...new Set(cases.flatMap(c=>stageDays$2(c,observations)))].sort((a,b)=>a-b).map(n=>({day:n,count:new Set(submitted.filter(o=>o.stage==='d'+n).map(o=>o.case_id)).size}))
  };
}

function memberSummaries(members,cases,observations,photos,excludeId='') {
  return members.filter(m=>m.id!==excludeId).map(m=>{
    const records=cases.filter(c=>c.owner_id===m.id),ids=new Set(records.map(c=>c.id));
    return {...m,recordCount:records.length,observationCount:observations.filter(o=>ids.has(o.case_id)&&o.status==='submitted').length,
      photoCount:photos.filter(p=>ids.has(p.case_id)).length};
  }).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
}

function archiveFilter(cases,observations,filters={}) {
  const {query='',className='',ownerId='',consent='',stage='',start='',end=''}=filters;
  const q=query.toLocaleLowerCase().trim();
  return cases.filter(c=>(!q||(String(c.name)+String(c.code)).toLocaleLowerCase().includes(q))&&
    (!className||c.class_name===className)&&(!ownerId||c.owner_id===ownerId)&&
    (!start||c.created_on>=start)&&(!end||c.created_on<=end)&&
    (consent!=='yes'||c.consent_teaching===true)&&(consent!=='no'||c.consent_teaching!==true)&&
    (consent!=='delete'||c.deletion_requested===true)&&
    (!stage||observations.some(o=>o.case_id===c.id&&o.stage===stage&&o.status==='submitted')));
}

function managementHome({summary:s,cases,profile,role,personalCount=0},recordRow,icon) {
  const name=profile.display_name||'管理成员';
  const metric=(title,value,unit,href,caption)=>`<a class="metric-card" href="#${href}"><span>${title}<b>↗</b></span><div><strong>${value}</strong><small>${unit}</small></div><p>${caption}</p></a>`;
  const maximum=Math.max(1,...s.week.map(d=>d.count));
  return `<section class="admin-hero"><div><div class="eyebrow">古中医阴阳五行舌 · 私人管理空间</div><h1>${esc$5(name)}的工作台</h1><p>看见每一份记录，连接每一次跟进。</p><span class="admin-role">${roleName(role)}</span></div><div class="hero-date"><span>${today$3().replaceAll('-',' / ')}</span><small>学习 · 观察 · 持续记录</small><a class="btn admin-create-record" href="#/new">${icon('plus')}为新会员建档</a><button class="btn tiny" data-action="refresh-workspace">刷新工作台 ${icon('clock')}</button></div></section>
    <div class="management-shortcuts" aria-label="管理栏目"><a href="#/clients" class="personal-shortcut">${icon('user')}我的客户 <b>${personalCount}</b></a><a href="#/records">${icon('folder')}全部档案</a><a href="#/students">${icon('user')}学员列表</a><a href="#/library">${icon('book')}教学案例</a><a href="#/collect">${icon('export')}筛选与导出</a></div>
    <a class="comparison-entry" href="#/comparisons"><div><span>照片 · 评分 · 连续跟进</span><strong>连续观察对照</strong><p>集中查看所有档案，每次跟进自动形成对照。</p></div><b>查看对照 ↗</b></a><div class="metric-grid">${metric('已注册学员',s.students,'位','/students','包含尚未建立档案的学员')}${metric('观察档案',s.total,'份','/records','本人记录与服务对象档案')}${metric('已提交观察',s.submitted,'次','/collect','不包含尚未提交的草稿')}${metric('私有舌象照片',s.photos,'张','/records','在档案中查看与对比')}</div>
    <div class="management-grid"><section class="panel management-panel"><div class="section-head"><div><span class="eyebrow">FOLLOW UP</span><h2>今天需要关注</h2></div><a class="small" href="#/due">全部 ${s.due.length} 份 ↗</a></div>${s.due.length?s.due.slice(0,3).map(x=>recordRow(x.record)).join(''):'<div class="empty"><span class="empty-symbol">✓</span><h3>暂无到期的跟进</h3><p>学员建档后，会按约定日期出现在这里。</p></div>'}<div class="attention-strip"><a href="#/library"><b>${s.reviewPending}</b><span>待整理授权案例</span>↗</a><a href="#/collect?consent=delete"><b>${s.deletionRequests}</b><span>删除申请</span>↗</a></div></section>
    <section class="panel management-panel"><div class="section-head"><div><span class="eyebrow">OBSERVATIONS</span><h2>近七天观察</h2></div><span class="badge outline">按实际记录日期</span></div><div class="activity-bars" role="img" aria-label="${s.week.map(d=>d.day+'：'+d.count+'次').join('；')}">${s.week.map(d=>`<div><strong>${d.count}</strong><div class="bar-slot"><i style="height:${d.count/maximum*100}%"></i></div><span>${d.day.slice(5).replace('-','/')}</span></div>`).join('')}</div><p class="small muted mb">如实展示已提交的观察次数。</p><div class="mini-summary"><span>获教学授权的档案</span><a href="#/library">${s.teaching} 份 ↗</a></div></section></div>
    <div class="management-grid"><section class="panel management-panel"><div class="section-head"><div><span class="eyebrow">RECENT RECORDS</span><h2>最近提交</h2></div><a class="small" href="#/collect">查看全部 ↗</a></div>${s.recent.length?s.recent.map(o=>{const c=cases.find(c=>c.id===o.case_id);return c?`<a class="activity-row" href="#/case/${esc$5(c.id)}"><span class="activity-dot"></span><div><strong>${esc$5(c.name)}</strong><small>${esc$5(c.partner_name||'未填记录人')} · ${esc$5(o.stage==='d1'?'首次观察':'第 '+o.stage.slice(1)+' 天')}</small></div><time>${esc$5(o.actual_date)}</time></a>`:'';}).join(''):'<div class="empty">学员提交观察后，这里会显示最新动态。</div>'}</section>
    <section class="panel management-panel"><div class="section-head"><div><span class="eyebrow">21-DAY JOURNEY</span><h2>观察阶段分布</h2></div><span class="small muted">已提交 / 全部档案</span></div><div class="stage-progress">${s.stages.map(x=>`<div><div><span>第 ${x.day} 天</span><b>${x.count} / ${s.total}</b></div><div class="progress-track"><i style="width:${s.total?Math.min(100,x.count/s.total*100):0}%"></i></div></div>`).join('')}</div></section></div>
    <p class="management-foot">档案与照片按账号权限保存 · 教学案例使用需单独授权 · <a href="#/account">我的账号 ↗</a></p>`;
}

// Printed constants from the six-page A-form V1.1. Quantities/frequency stay blank.
const PRODUCT_TABLE=Object.freeze([
 {element:'金',organs:'肺、大肠',name:'人参双茅饮',time:'07:00-09:00',unit:'袋'},
 {element:'木',organs:'肝、胆',name:'人参葛根饮',time:'17:00-19:00',unit:'袋'},
 {element:'火·必用',organs:'心、小肠',name:'黄精枸杞饮',time:'11:00-13:00',unit:'袋'},
 {element:'土',organs:'脾、胃',name:'陈皮四季饮',time:'07:00-09:00',unit:'袋'},
 {element:'水',organs:'肾、膀胱',name:'康美铁玛',time:'17:00-19:00',unit:'粒'},
 {element:'调和',name:'灵芝孢子油',time:'晨起、睡前',unit:'粒'}
].map(Object.freeze));
const PRODUCT_PLAN_TIMES=Object.freeze(Object.fromEntries(PRODUCT_TABLE.map(p=>[p.name,p.time])));
const productTemplate=name=>PRODUCT_TABLE.find(p=>p.name===name);
function productElementLabel(product){
 const fixed=productTemplate(product.name);
 if((fixed?.element||product.element)==='火·必用')return '火 心 小肠';
 if(!fixed)return product.element||'';
 if(fixed.element==='调和')return '五脏调和';
 return fixed.element+' · '+fixed.organs;
}
function productWithPlanTime(product,scope='plan'){
 const fixed=productTemplate(product.name);
 if(scope!=='plan'||!fixed)return {...product};
 const time=typeof product.time==='string'?product.time:fixed.time;
 return {...product,element:fixed.element,time:time.replace(/[—–]/g,'-')===fixed.time?fixed.time:time,unit:product.unit||fixed.unit};
}
function paperPlanRows(rows=[]){
 return [...PRODUCT_TABLE.map(p=>productWithPlanTime(rows.find(r=>r.name===p.name)||{name:p.name,useStatus:'待填写'})),...rows.filter(p=>!productTemplate(p.name)).map(p=>({...p}))];
}
function choiceGroup(label,name,value,options,{required=false,example=''}={}){
 const choices=options.map(option=>{
  const [v,l]=Array.isArray(option)?option:[option,option];
  return '<label><input type="radio" name="'+esc$5(name)+'" value="'+esc$5(v)+'"'+(v===value?' checked':'')+(required?' required':'')+'><span>'+esc$5(l)+'</span></label>';
 }).join('');
 return '<fieldset class="paper-choice"><legend>'+withFormGuide(label,example)+'</legend><div class="paper-options">'+choices+'</div></fieldset>';
}
const AXIS_OPTIONS=['火扶正','土水固本','金木起势','待定'];
function axisValues(value){
 const values=[...new Set((Array.isArray(value)?value:String(value??'').split(/[、,，]/)).map(x=>String(x).trim()).filter(Boolean))];
 return values.length>1?values.filter(x=>x!=='待定'):values;
}
const readAxis=f=>axisValues(f.getAll('axis')).join('、');
function axisChoices(value='待定',example=''){
 const selected=axisValues(value),options=[...new Set([...AXIS_OPTIONS,...selected])];
 return '<fieldset class="paper-choice"><legend>'+withFormGuide('本次主轴（可多选）',example)+'</legend><div class="paper-options">'+options.map(x=>'<label><input type="checkbox" name="axis" value="'+esc$5(x)+'"'+(selected.includes(x)?' checked':'')+'><span>'+esc$5(x)+'</span></label>').join('')+'</div></fieldset>';
}
function syncAxisChoices(form,changed){
 if(!changed.checked)return;
 for(const input of form.querySelectorAll('input[name="axis"]')){
  if(input!==changed&&(changed.value==='待定'||input.value==='待定'))input.checked=false;
 }
}
function shapeControls(t,field,example=()=> ''){
 const selected=t.elements||[...String(t.form||'')].filter(x=>['金','木','土','水'].includes(x));
 return '<fieldset class="paper-choice"><legend>'+withFormGuide('整体形态（可多选）',example('shape_elements','整体形态'))+'</legend><div class="paper-options">'+['金','木','土','水'].map(x=>'<label><input type="checkbox" name="shape_elements" value="'+x+'"'+(selected.includes(x)?' checked':'')+'><span>'+x+'</span></label>').join('')+'</div></fieldset>'+field('组合','form',t.form||'','text','maxlength="80" placeholder="按本次观察填写组合"')+'<div class="shape-presets"><span>常用组合</span>'+['金木','木土','土水'].map(x=>'<button type="button" class="btn tiny secondary" data-shape-combo="'+x+'">'+x+'</button>').join('')+example('shape_presets','常用组合')+'</div>';
}

const FOUR_ACTIONS=[['diet','饮食有节'],['movement','运动有度'],['emotion','情志有恒'],['rest','起居有常']];
const STAGE_FLOW={
 d1:{page:'A-01 / A-02',title:'首次观察与第一套方案',plan:'第一套产品方案 · 第1—7天',from:0,to:6,next:2,nextTitle:'第3天联系',execution:false},
 d3:{page:'A-03',title:'第3天反馈',next:6,nextTitle:'第7天复看',execution:true,previous:'第一套方案'},
 d7:{page:'A-04',title:'第7天跟进与第二套方案',plan:'第二套产品方案 · 第8—14天',from:7,to:13,next:13,nextTitle:'第14天复看',execution:true,previous:'第一套方案'},
 d14:{page:'A-05',title:'第14天跟进与第三套方案',plan:'第三套产品方案 · 第15—21天',from:14,to:20,next:20,nextTitle:'第21天总结',execution:true,previous:'第二套方案'},
 d21:{page:'A-06',title:'第21天复盘与后续服务',plan:'第四套产品方案 · 第22—28天',from:21,to:27,next:null,nextTitle:'下次约定',execution:true,previous:'第三套方案'}
};
function stageFlow(stage){
 if(STAGE_FLOW[stage])return STAGE_FLOW[stage];
 if(!validStage$2(stage))return STAGE_FLOW.d21;
 const n=Number(stage.slice(1));
 return {page:'持续服务',title:'第'+n+'天回访与下一周安排',plan:'持续服务方案 · 第'+(n+1)+'—'+(n+7)+'天',from:n,to:n+6,next:n+6,nextTitle:'下次约定',execution:true,previous:'上次实际安排'};
}
function readProductRows(f,scope='actual'){
 const prefix=scope==='plan'?'plan_product_':'product_';
 const indices=f.getAll(prefix+'index');
 if(scope==='plan')indices.sort((a,b)=>Number(a)-Number(b));
 return indices.map(i=>({name:String(f.get(prefix+'name_'+i)||''),time:String(f.get(prefix+'time_'+i)||''),amount:String(f.get(prefix+'amount_'+i)||''),unit:String(f.get(prefix+'unit_'+i)||''),perDay:String(f.get(prefix+'times_'+i)||''),note:String(f.get(prefix+'note_'+i)||''),useStatus:String(f.get(prefix+'status_'+i)||'待核对'),element:productTemplate(String(f.get(prefix+'name_'+i)||''))?.element||'',unused:['未使用','不安排'].includes(f.get(prefix+'status_'+i))}));
}
function readWorkflow(f,stage,previous={},caseRecord){
 const flow=stageFlow(stage);
 const actions=Object.fromEntries(FOUR_ACTIONS.map(([key])=>[key,{agreed:f.has('action_agree_'+key),agreement:String(f.get('action_agreement_'+key)||''),frequency:String(f.get('action_frequency_'+key)||''),status:flow.execution?String(f.get('action_status_'+key)||'未核对'):'尚未开始',feedback:flow.execution?String(f.get('action_feedback_'+key)||''):''}]));
 const result={actions,observationNote:String(f.get('observationNote')||''),recordedBy:String(f.get('recordedBy')||''),photoStatus:String(f.get('photoStatus')||''),photoReference:String(f.get('photoReference')||'')};
 const discomfort=readDiscomfort(f);
 if(discomfort)result.discomfort=discomfort;
 if(flow.plan){const plan={...(previous.plan||{}),title:flow.plan};for(const key of ['basis','decision','startDate','endDate','note'])plan[key]=String(f.get('plan_'+key)||'');plan.products=readProductRows(f,'plan');
  const anchor=firstPlanDates$2(caseRecord,stage);
  if(anchor&&f.has('plan_date_anchor')){
   if(f.has('plan_custom_dates'))plan.manualDateAnchor=anchor.startDate;
   else delete plan.manualDateAnchor;
  }
  if(plan.startDate&&plan.endDate&&plan.startDate>plan.endDate)throw Error('方案结束日期不能早于开始日期。');result.plan=plan;}
 return result;
}
const TONGUE_COMPARE_FIELDS=['光泽','力度','苔象完整度','整体形态'];
function activeTongueReview(data={}){
 const stage=data.weekComparison?.reference;
 const comparison=data.weekComparison?.byStage?.[stage];
 return comparison&&validStage$2(stage)?{stage,on:comparison.on,ratings:comparison.ratings}:{stage:'d1',ratings:data.compare};
}
const DETAIL_COLUMNS=['首次服务需求','当下体感','最希望记录或改善','目前具体怎样','过敏情况','在用药或产品','本人建档补充','本次记录人','光泽','力度','力度来源','苔象完整度','三判结果','整体形态','本次主轴','观察依据','方案名称','方案依据','方案处理','计划开始','计划结束','计划产品明细','方案补充','实际执行状态','日常行动执行','执行变化说明','实际产品明细',...FOUR_ACTIONS.flatMap(([,name])=>[name+'已约定',name+'具体约定',name+'频次',name+'执行情况',name+'反馈调整']),'本次处理','处理原因','联系方法','下次重点','生活体感变化','舌象变化','伙伴复盘','后续服务','建档记录同意','拍摄保存同意','本次舌象拍摄','手记照片编号','整体形态单项','光泽较首次','力度较首次','苔象完整度较首次','整体形态较首次','舌象回访对照','录入方式','纸上约定的下次日期','纸上记录的后续服务'];
const productText=rows=>(rows||[]).map(p=>[productElementLabel(p),p.name,p.useStatus||(p.unused?'未使用':''),p.time,p.amount,p.unit,p.perDay?'每日'+p.perDay+'次':'',p.note].filter(Boolean).join('；')).join('\n');
function detailValues(c,o){const b=c.baseline||{},d=o.data||{},t=d.tongue||{},p=d.plan?{...d.plan,...firstPlanDates$2(c,o.stage,d.plan)}:{};
 const comparison=activeTongueReview(d);
 const followupTongue=comparison.stage==='d1'?'':[
  stageName$2(comparison.stage),comparison.on,...TONGUE_COMPARE_FIELDS.map((label,i)=>label+' '+(comparison.ratings?.[i]||'未评'))
 ].filter(Boolean).join(' · ');
 return [(b.needs||[]).join('、'),(b.feelings||[]).join('、'),b.wish,b.detail,b.allergy,b.meds,b.extra,d.recordedBy,t.gloss,t.strength,t.source,t.coating,t.yinyang,t.form,axisValues(t.axis).join('、'),d.observationNote,p.title,p.basis,p.decision,p.startDate,p.endDate,productText(p.products),p.note,d.usage,d.action,d.usageNote,productText(d.products),...FOUR_ACTIONS.flatMap(([key])=>{const a=d.actions?.[key]||{};return [a.agreed?'是':'未约定',a.agreement,a.frequency,a.status,a.feedback];}),d.handling,d.handlingReason,d.nextMethod,d.nextFocus,d.lifeChange,d.tongueChange,d.partnerReview,d.nextService,c.consent_record?'同意':'未同意',c.consent_photo?'同意':'未同意',d.photoStatus,d.photoReference,(t.elements||[]).join('、'),...[0,1,2,3].map(i=>d.compare?.[i]||'未评'),followupTongue,o.id?(d.entrySource==='paper'?'纸质补录':'电子录入'):'',d.paperNextDate,d.paperNextService].map(v=>v??'');}
function syncActualDateFields(form){
 const actual=form.elements.actual_date,initial=actual?.dataset.initialDate;if(!initial||!actual.value)return;
 const delta=Math.round((Date.parse(actual.value)-Date.parse(initial))/86400000);if(!Number.isFinite(delta))return;
 for(const name of ['nextDate','plan_startDate','plan_endDate']){const input=form.elements[name];if(input?.dataset.initialDate&&!input.disabled&&!input.readOnly&&input.dataset.dateTouched!=='true')input.value=addDays$2(input.dataset.initialDate,delta);}
}
const PLAN_PRODUCT_VIEWS=[
 ['metal-wood','金木起势',['金','火·必用','木','调和']],
 ['earth-water','土水固本',['土','火·必用','水','调和']],
 ['all','全部产品',[]]
];
function setPlanProductView(editor,view){
 const option=PLAN_PRODUCT_VIEWS.find(([key])=>key===view);
 const list=editor.querySelector('#plan-product-rows');
 if(!option||!list)return;
 const ranks=new Map(option[2].map((element,index)=>[element,index]));
 const rows=[...list.children].map(row=>({
  row,index:Number(row.dataset.index),rank:ranks.get(row.dataset.planElement)??ranks.size
 }));
 rows.sort((a,b)=>a.rank-b.rank||a.index-b.index);
 for(const {row,rank} of rows)row.hidden=Boolean(ranks.size&&row.dataset.planElement&&rank===ranks.size);
 list.append(...rows.map(({row})=>row));
 editor.dataset.planProductView=view;
 for(const control of (editor.closest('form')||editor).querySelectorAll('[data-plan-product-group]')){
  control.setAttribute('aria-pressed',String(control.dataset.planProductGroup===view));
 }
}
function planProductButtons(example=''){
 const buttons=PLAN_PRODUCT_VIEWS.map(([view,label])=>'<button type="button" class="btn tiny secondary" data-action="plan-product-view" data-plan-product-group="'+view+
  '" aria-pressed="'+(view==='all')+'" aria-controls="plan-product-rows">'+label+'</button>').join('');
 return '<div class="plan-product-buttons" role="group" aria-label="切换方案产品组">'+buttons+example+'</div>';
}
function renderStageForm(c,o,stage,ctx,h){
 const flow=stageFlow(stage),d=o?.data||{},t=d.tongue||{},plan=d.plan||{},first=stage==='d1';
 const {ratingControls,productsHTML,icon}=h;
 const showExamples=ctx.isOwner;
 const followupGuideKeys={actual_date:'followup_date',quote:'followup_quote',plan_decision:'followup_plan_decision',save_options:'save_later_visit'};
 const example=(key,label,caption)=>showExamples
  ? formGuideButton(key,label,caption,first?key:(followupGuideKeys[key]||key))
  : '';
 const field=(label,name,value,type,attrs)=>h.field(label,name,value,type,attrs,example(name,label));
 const area=(label,name,value,placeholder)=>h.area(label,name,value,placeholder,example(name,label));
 const select=(label,name,value,options)=>h.select(label,name,value,options,example(name,label));
 const optionGroup=(label,name,value,options,settings)=>choiceGroup(label,name,value,options,{...settings,example:example(name,label)});
 const quick=stage==='d3';
 const actual=o?.actual_date||today$3(),day=Number(stage.slice(1)),nextDay=stageDays$2(c,ctx.observations||[]).find(n=>n>day),scheduled=stageSchedule$2(c,ctx.observations||[]);
 const paperOnly=keepsFollowupSchedule$2(d);
 const scheduledNext=scheduled['d'+nextDay];
 const savedDraftDate=quick&&!paperOnly&&o?.status==='draft'&&d.nextDateSetAt&&d.nextDate;
 const pastAppointment=quick&&!paperOnly&&!savedDraftDate&&o?.status!=='submitted'&&
  validDate$2(scheduledNext)&&scheduledNext<actual;
 const suggestedNext=nextDay?addDays$2(actual,nextDay-day):'';
 const nextDate=nextDay?(pastAppointment?suggestedNext:savedDraftDate||
  (paperOnly||quick||c.progress?.dates?.['d'+nextDay]?scheduledNext:d.nextDate)||suggestedNext):d.nextDate||'';
 const anchor=firstPlanDates$2(c,stage);
 const planDates=firstPlanDates$2(c,stage,plan);
 const planStart=planDates?.startDate??plan.startDate??addDays$2(actual,first?0:1);
 const planEnd=planDates?.endDate??plan.endDate??addDays$2(actual,first?6:7);
 const planDateField=(label,key,value)=>field(label,'plan_'+key,value,'date',
  planDates?'readonly':anchor||typeof plan[key]==='string'?'':'data-initial-date="'+esc$5(value)+'"');
 const planDatesTools=(anchor?'<input type="hidden" name="plan_date_anchor" value="'+esc$5(anchor.startDate)+'">'+
  withFormGuide('<label class="service-shift"><input type="checkbox" name="plan_custom_dates" data-start="'+esc$5(anchor.startDate)+'" data-end="'+esc$5(anchor.endDate)+'"'+(!planDates?' checked':'')+'> 自定本套方案日期</label>',example('plan_custom_dates','自定本套方案日期')):'')+
  (ctx.isOwner?'<button type="button" class="text-btn" data-recalculate-plan-dates data-first="'+first+'"'+(planDates?' hidden':'')+'>按本次实际日期重填方案日期</button>':'');
 const productEditor=(rows,scope)=>{
  const isPlan=scope==='plan';
  const choices=isPlan?PRODUCTS$2.filter(name=>!productTemplate(name)):PRODUCTS$2;
  const selectId=(isPlan?'plan-':'')+'product-select';
  const addLabel=isPlan?'添加其他产品':'添加实际使用产品';
  const title=isPlan?'<h3 id="plan-product-heading" tabindex="-1">逐项填写产品方案</h3>'+
   (ctx.isOwner?planProductButtons(example('product_group','产品分组')):'')+
   '<p class="small muted">使用时间可按实际约定修改。每次量和每日次数按本次安排填写，未用项选「未用」。</p>':'';
  return '<div class="product-editor"'+(isPlan?' id="plan-product-editor" data-plan-product-view="all"':'')+'>'+title+productsHTML(rows,scope,showExamples)+'<div class="product-add">'+withFormGuide('<label class="label" for="'+selectId+'">'+addLabel+'</label>',example(isPlan?'add_plan_product':'add_actual_product',addLabel))+'<div class="row"><select id="'+selectId+'">'+choices.map(p=>'<option>'+esc$5(p)+'</option>').join('')+'<option value="other">其他产品（手填）</option></select><button type="button" class="btn tiny secondary" data-action="add-product" data-scope="'+scope+'">添加</button></div>'+
   (isPlan?'':'<button type="button" class="text-btn" data-action="add-product-template" data-scope="'+scope+'">展开原表六项产品清单</button>')+'</div></div>';
 };
 const overallAction=optionGroup('日常行动','action',d.action||'未核对',['已落实','部分落实','未落实','未核对']);
 const usage=optionGroup(quick?'产品实际怎么用':'实际使用','usage',d.usage||'未核对',
  [['按原记录',quick?'按原方案':'按'+flow.previous],'有变化','未使用','未核对']);
 const changes=area(quick?'哪一项有变化':'体感与执行','usageNote',d.usageNote,
  quick?'例如，哪一项没有用，或使用时间有变化。':'按哪套方案执行？有没有漏用、变化或未落实的地方？');
 const productDetails='<p class="small muted">这里只记录已发生的使用情况。</p>'+productEditor(d.products||[],'actual');
 const discomfort=flow.execution?discomfortFields(d,{field,area,choiceGroup:optionGroup}):'';
 const discomfortSection=quick?'<details class="followup-disclosure"'+(d.discomfort?.status==='有'?' open':'')+
  '><summary>不适情况</summary><div class="followup-disclosure-body">'+discomfort+'</div></details>':discomfort;
 const execution=flow.execution?(quick?
  '<section class="followup-section followup-usage" aria-label="实际使用">'+usage+
  '<details class="followup-disclosure" data-followup-product-detail'+(d.usage==='有变化'||d.usageNote||d.products?.length?' open':'')+
  '><summary>补充使用变化与明细</summary><div class="followup-disclosure-body">'+changes+productDetails+'</div></details>'+
  discomfortSection+'</section>':
  '<section class="form-section"><h3>执行核对 · 回看'+flow.previous+'</h3><div class="record-select-grid">'+usage+
  overallAction+'</div>'+changes+'<details class="record-detail"'+(d.products?.length?' open':'')+
  '><summary>补充实际产品使用明细</summary>'+productDetails+'</details>'+discomfort+'</section>'):'';
 const photos='<section class="form-section"><h3>本次舌象</h3>'+optionGroup('拍摄情况','photoStatus',ctx.photoNumbers?.length?'已拍':(d.photoStatus||''),['已拍','未拍'])+field('编号','photoReference',d.photoReference||ctx.photoNumbers?.join(' / ')||'','text','maxlength="240" placeholder="上传后自动编号；外部照片可填写原编号"')+'<p class="small muted">尽量同一时段、自然光、同一角度，不美颜、不滤镜。</p><div class="photo-grid">'+ctx.photosHTML+'</div>'+(c.consent_photo?'<div class="upload">'+icon('camera')+'<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn tiny secondary" data-action="pick-photo">选择舌象照片</button><button type="button" class="btn tiny soft" data-action="take-photo">拍摄舌象</button>'+example('photo_input','舌象照片')+'</div><p>每次最多3张 · JPG / PNG / WebP · 单张≤10MB<br>选择照片后自动保存记录并上传；看到“已保存”才表示完成。</p><div id="upload-status">'+(ctx.uploadHTML||'')+'</div><input id="photo-input" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden><input id="camera-input" type="file" accept="image/*" capture="environment" hidden></div>':'<div class="well"><p>本档案尚未同意保存照片，可继续填写文字记录。</p>'+(ctx.isOwner?'<a class="small" href="#/edit/'+esc$5(c.id)+'">编辑拍照授权 ↗</a>':'')+'</div>')+'</section>';
 const tongue='<section id="tongue-observation" class="record-detail paper-section" tabindex="-1"><h3>舌象观察与判断</h3><div class="record-select-grid">'+optionGroup('光泽','gloss',t.gloss||'待定',['好','不好','待定'])+optionGroup('力度','strength',t.strength||'待定',['好','不好','待定'])+select('力度观察来源','source',t.source||'未观察',['未观察','现场动作观察','本人描述'])+optionGroup('苔象完整度','coating',t.coating||'待定',['好','不好','待定'])+optionGroup('三判结果','yinyang',t.yinyang||'待定',['阳舌','阴舌','待定'])+'</div>'+shapeControls(t,field,example)+axisChoices(t.axis,example('axis','本次主轴'))+'<div class="paper-guidance"><p>三项明确后再取二；两好为阳、两不好为阴；不清楚选待定。</p><p>力度看伸出、保持、收回；苔象看缺、凹、齿痕；整体形态另记。</p></div>'+area('观察补充与判断依据','observationNote',d.observationNote,'把观察到的细节写清楚；不清楚的项目保留待定。')+(!first&&!ctx.weekReviewHTML?'<h3>与首次观察比较</h3><div class="record-select-grid">'+TONGUE_COMPARE_FIELDS.map((x,i)=>optionGroup(x+'与首次相比','compare_'+i,d.compare?.[i]||'未评',[['主观感觉改善','好转'],'不变',['主观感觉变差','变差'],'未评'])).join('')+'</div><p class="small muted">同条件观察；未观察或看不清选“未评”。</p>':'')+'<p class="small muted">静态图片无法判断动作力度；没有观察动作时请保留“待定”。</p></section>';
 const planSection=flow.plan?'<section id="week-plan-form" class="record-detail plan-section paper-section" tabindex="-1"><h3>'+flow.plan+'</h3>'+(ctx.isOwner?'<button type="button" class="text-btn" data-jump-tongue-observation aria-controls="tongue-observation">回到舌象观察 ↑</button>':'')+(ctx.weekReviewHTML&&ctx.isOwner?'<button type="button" class="text-btn" data-jump-week-review aria-controls="week-review">查看上周对照 ↑</button>':'')+'<p class="small muted">'+(first?'首次填写准备执行的方案；实际执行情况从第3天再核对。':'先记录本次反馈，再填写接下来这一阶段的方案。')+'</p>'+area('方案依据与本阶段重点','plan_basis',plan.basis,'根据本次诉求、观察与反馈，写明为什么这样安排。')+optionGroup('方案处理','plan_decision',plan.decision||'待填写',first?['待填写','拟定','暂不安排','专业咨询']:['待填写','沿用','调整','暂停','专业咨询'])+'<div class="record-select-grid">'+planDateField('方案开始日期','startDate',planStart)+planDateField('方案结束日期','endDate',planEnd)+'</div>'+planDatesTools+productEditor(plan.products||[],'plan')+area('方案补充说明','plan_note',plan.note,'填写需要交代的具体安排、注意事项或暂不安排的原因。')+'<p class="small muted">实际使用按产品标签及个人情况核对。</p><button type="button" class="btn plan-saved-entry" data-action="plan-image-save">保存并生成方案图片</button> <a class="btn secondary plan-saved-entry" href="#/case/'+esc$5(c.id)+'/plans?stage='+stage+'">查看已保存方案 · 可截图 →</a>'+example('plan_image','方案保存与出图')+'</section>':'';
 const hasActionAgreements=FOUR_ACTIONS.some(([key])=>{
  const action=d.actions?.[key];
  return action?.agreed||action?.agreement||action?.frequency;
 });
 const openActions=!quick&&(!first||hasActionAgreements);
 const actions='<details class="'+(quick?'followup-disclosure':'record-detail')+' four-actions"'+(openActions?' open':'')+
  '><summary>四有行动'+(first?'约定':quick?'':' · 执行核对与下次约定')+'</summary><div'+
  (quick?' class="followup-disclosure-body"':'')+'><p class="small muted">'+
  (first?'和本人一起商定能做到的具体行动，写清楚怎样做、何时做。':quick?'已带入上次约定。可以补记整体情况，也可以打开某一项具体填写。':
   '先如实核对执行，再写下一阶段继续或调整的具体行动。')+'</p>'+
  (quick?'<details class="followup-disclosure"><summary>整体执行情况</summary><div class="followup-disclosure-body">'+
   overallAction+'</div></details>':'')+FOUR_ACTIONS.map(([key,label])=>{
    const a=d.actions?.[key]||{};
    const content=h.checkbox('action_agree_'+key,'已与本人约定',a.agreed,'',example('action_agree_'+key,label+' · 已与本人约定'))+
     h.area('具体约定','action_agreement_'+key,a.agreement,'写清楚本人准备怎么做，不只勾选。',example('action_agreement_'+key,label+' · 具体约定'))+
     h.field('执行频次 / 时间','action_frequency_'+key,a.frequency||'','text','maxlength="120" placeholder="按本人实际约定填写"',example('action_frequency_'+key,label+' · 执行频次 / 时间'))+
     (flow.execution?select('本阶段执行情况','action_status_'+key,a.status||'未核对',['未核对','已落实','部分落实','未落实'])+
     area('执行反馈 / 调整','action_feedback_'+key,a.feedback,'做到了什么？有什么困难？下一步怎样调整？'):'');
    return quick?'<details class="followup-disclosure"><summary>'+label+'</summary><div class="followup-disclosure-body">'+
     content+'</div></details>':'<section class="action-agreement"><h3>'+label+'</h3>'+content+'</section>';
   }).join('')+'</div></details>';
 const quote=area(quick?'本人怎么说':first?'本人补充（选填）':'客户原话','quote',d.quote,
  first?'补充本人当前的感受与期待。':'尽量按本人原话记录感受。');
 const handling=optionGroup('本次处理','handling',d.handling||'待定',['待定','维持','复核','调整','暂停','咨询'])+
  area('原因与行动','handlingReason',d.handlingReason);
 const contact='<div class="'+(quick?'followup-schedule-fields':'record-select-grid')+'"><div data-active-followup'+(paperOnly?' hidden':'')+'>'+
  field(first||quick?'下次联系日期':flow.nextTitle,'nextDate',nextDate,'date',
   (paperOnly?'disabled ':'')+(anchor||quick?'':'data-initial-date="'+esc$5(nextDate)+'"'))+'</div>'+
  optionGroup('联系方法','nextMethod',d.nextMethod??(quick?ctx.previous?.data?.nextMethod:'')??'',['微信','电话','面访'])+'</div>';
 const suggestDate=nextDay?'<button type="button" class="text-btn" data-action="suggest-next-date" data-active-followup data-gap="'+
  (nextDay-day)+'"'+(paperOnly?' hidden':'')+'>按本次实际日期建议下次回访（间隔'+(nextDay-day)+'天）</button>':'';
 const nextFocus=area('下次联系重点','nextFocus',d.nextFocus,'写清下次要核对的照片、体感、方案或行动。');
 const review='<section class="form-section"><h3>'+(first?'第3天联系':'本人反馈、本次处理与下次约定')+
  '</h3>'+(!first?quote+handling:'')+contact+(nextDay?suggestDate:
  '<p class="small muted">完成本次记录后，可在表单末尾选择“继续服务7天”，新增下一次回访。</p>')+nextFocus+'</section>';
 const recap=Number(stage.slice(1))>=21?'<details class="record-detail" open><summary>'+ (stage==='d21'?'21天复盘与后续服务':'本周复盘与后续服务') +'</summary><div class="record-select-grid">'+optionGroup('生活体感','lifeChange',d.lifeChange||'未评',[['主观感觉改善','好转'],'不变',['主观感觉变差','变差'],'未评'])+optionGroup('舌象变化','tongueChange',d.tongueChange||'未评',[['主观感觉改善','向好'],'不变',['主观感觉变差','变差'],'未评'])+'</div>'+area('伙伴复盘','partnerReview',d.partnerReview,'回顾本阶段的实际执行、照片、体感、困难与后续关注。')+optionGroup('后续服务','nextService',(paperOnly?d.paperNextService:d.nextService)||'',['继续服务','结束本阶段','专业咨询'])+'</details>':'';
 const advanceLabel=nextDay?'进入'+stageName$2('d'+nextDay):'继续服务7天';
 const status=o?.id?(o.status==='submitted'?'已提交':'草稿待提交')+(d.entrySource==='paper'?' · 纸质补录':''):'本次尚未记录';
 const ratingProgress='已评 '+ITEMS$3.filter(([key])=>Number(d.ratings?.[key])>0).length+' / 5 项';
 const guide=first?'':`<div class="flow-guide">
  <strong>${esc$5(flow.page)} · ${flow.title}</strong>
  <p id="observation-progress">${ratingProgress}</p>
  ${ctx.isOwner?'<button type="button" class="text-btn" data-open-paper-entry aria-controls="entry-source">补录纸质记录</button>':''}
  ${ctx.isOwner&&flow.plan?'<button type="button" class="text-btn" data-jump-week-plan aria-controls="week-plan-form">'+(day>=21?'填写下一周产品方案':'直接填写产品方案')+' ↓</button>':''}
  ${ctx.isOwner?'<button type="button" class="text-btn observation-save-jump" data-observation-save-jump aria-controls="observation-save">去保存或提交 ↓</button>':''}
 </div>`;
 const recordingDate=field(first?'首次观察日期':quick?'本次联系日期':'实际回访日期','actual_date',actual,'date',
  'required max="'+today$3()+'" data-initial-date="'+actual+'"');
 const recordingSource=paperEntryFields(d,example)+field('本次记录人','recordedBy',d.recordedBy||ctx.profile.display_name||c.partner_name||'',
  'text','maxlength="60"');
 const disabledFields='<fieldset class="observation-fields"'+(!ctx.isOwner?' disabled':'')+'>';
 const ratingScale='<p class="scale-label">请本人评分：1 差 · 2 偏差 · 3 一般 · 4 较好 · 5 很好</p>'+ratingControls(d.ratings,example);
 const followupNotice='<p class="small muted" data-followup-summary>'+ (paperOnly?'本次补录保留现有回访安排。':
  pastAppointment?'原约定日期已过，已带出建议日期，可以修改。':
  quick?'完成回访时保存这里的下次约定。':'后续未完成节点按实际回访日期或所填下次约定调整。')+'</p>';
 if(quick){
  const feedback='<section class="followup-section" aria-labelledby="followup-feedback-title"><h3 id="followup-feedback-title">这几天怎么样</h3>'+
   '<p class="followup-source" id="followup-self-source" data-followup-self-source'+(d.clientSelfId?'':' hidden')+'>已收到客户自评</p>'+
   quote+'<details class="followup-disclosure"><summary>五项评分与客户自评</summary><div class="followup-disclosure-body">'+
   ratingScale+'<details class="followup-disclosure"><summary>客户自评与链接</summary><div class="followup-disclosure-body">'+
   (ctx.selfPanelHTML||'')+'</div></details></div></details></section>';
  const schedule='<section class="followup-section" aria-labelledby="followup-next-title"><h3 id="followup-next-title">下次联系</h3>'+
   contact+followupNotice+'</section>';
  const fromPaper=d.entrySource==='paper'?' open':'';
  const extra='<details id="followup-record-details" class="followup-disclosure"'+fromPaper+
   '><summary>补充行动、舌象与记录</summary><div class="followup-disclosure-body">'+
   recordingDate+actions+'<details class="followup-disclosure"><summary>本次处理与下次联系重点</summary><div class="followup-disclosure-body">'+
   handling+nextFocus+suggestDate+'</div></details>'+
   '<details id="followup-photo-details" class="followup-disclosure"'+fromPaper+
   '><summary>舌象、照片与录入方式</summary><div class="followup-disclosure-body">'+
   recordingSource+photos+tongue+'</div></details></div></details>';
  const finish=ctx.isOwner?'<div id="observation-save" class="savebar followup-save" tabindex="-1" role="group" aria-label="保存回访">'+
   '<div id="form-error" tabindex="-1"></div><p id="save-state" role="status">'+esc$5(status)+'</p>'+
   example('finish_followup','保存回访')+'<div class="observation-save-actions">'+
   (o?.status==='submitted'?'':'<button type="submit" name="intent" value="draft" class="btn secondary">暂存草稿</button>')+
   '<button type="submit" name="intent" value="finish-followup" class="btn">完成本次回访</button>'+
   '</div></div>':'<p class="small muted">这是学员保存的原始记录。评语可在「老师整理」填写。</p>';
  return '<form id="observation-form" class="panel observation-sheet quick-followup" data-id="'+esc$5(o?.id||'')+'"'+(showExamples?' data-observation-guides':'')+'>'+
   '<p id="stage-arrival" class="stage-arrival" role="status" tabindex="-1" hidden></p>'+
   '<header class="followup-heading"><div><h2 id="observation-entry">第 3 天回访</h2><p>'+esc$5(c.name)+' · '+esc$5(status)+'</p></div>'+
   (ctx.isOwner?'<button type="button" class="text-btn" data-open-paper-entry aria-controls="followup-record-details">补录纸质记录</button>':'')+
   '</header>'+followupReceipt(c,o,scheduledNext)+quickFollowupContext(c,ctx.previous)+disabledFields+
   feedback+execution+schedule+extra+'</fieldset>'+finish+'</form>';
 }
 const shortcuts=!first&&flow.plan&&ctx.isOwner?'<div class="plan-product-quick"><strong>产品分组</strong>'+planProductButtons()+'</div>':'';
 const firstLinks=first&&ctx.isOwner?'<div class="row">'+
  '<button type="button" class="text-btn" data-jump-week-plan aria-controls="week-plan-form">直接填写产品方案 ↓</button>'+
  '<button type="button" class="text-btn" data-open-paper-entry aria-controls="first-record-details">补录纸质记录</button></div>':'';
 const firstRecordDetails='<details id="first-record-details" class="record-detail"'+(d.entrySource==='paper'?' open':'')+
  '><summary>记录人和录入方式</summary>'+recordingSource+'</details>';
 const scoreHeader=first?'<p class="small muted" id="observation-progress" role="status">'+ratingProgress+'</p>':'';
 const ratingSection='<section class="form-section"><h3>'+(first?'首次体感评分 · A-01':'本次体感评分')+'</h3>'+
  scoreHeader+ratingScale+(first?quote:'')+'</section>';
 const observationFields=first?ratingSection+firstRecordDetails:recordingSource+execution+ratingSection;
 const finishActions=`<div id="observation-save" class="savebar" tabindex="-1" role="group" aria-label="保存与提交">
  <div id="form-error"></div>
  <small id="save-state" role="status">${ctx.demo?'体验模式，未上传云端':status}</small>
  <p class="small muted">${withFormGuide('暂存草稿可下次继续填写。填完后请提交。',example('save_options','保存与提交'))}</p>
  ${ctx.weekReviewHTML?'<button type="button" class="text-btn" data-jump-week-review aria-controls="week-review">查看上周对照 ↑</button>':''}
  <div class="observation-save-actions">
   <button type="submit" name="intent" value="draft" class="btn secondary">暂存草稿</button>
   <button type="submit" name="intent" value="submitted" class="btn secondary">提交并查看对照</button>
   <button type="submit" name="intent" value="continue" class="btn" data-advance-label="${advanceLabel}">提交并${advanceLabel}</button>
  </div>
 </div>`;
 return '<form id="observation-form" class="panel observation-sheet" data-id="'+esc$5(o?.id||'')+'"'+(showExamples?' data-observation-guides':'')+'>'+
  '<p id="stage-arrival" class="stage-arrival" role="status" tabindex="-1" hidden></p>'+guide+shortcuts+
  '<div class="form-top"><div><h2 id="observation-entry">'+stageName$2(stage)+'</h2><p>'+esc$5(c.name)+' · '+esc$5(c.code)+'<br>'+status+'</p></div>'+
  recordingDate+'</div>'+firstLinks+disabledFields+observationFields+
  photos+tongue+(ctx.weekReviewHTML?'</fieldset>'+ctx.weekReviewHTML+disabledFields:'')+
  planSection+actions+review+recap+'</fieldset>'+
  (ctx.isOwner?followupNotice+finishActions:
   '<div class="notice">正在查看学员的原始记录。请在“老师整理”中填写评语。</div>')+'</form>';
}

// Tasks live only in this page's memory; never persist private images in browser storage.
function createPhotoTasks(files,{id=requestUUID,preview=()=>''}={}){
 return files.map(file=>({id:id(),file,preview:preview(file),status:'queued',error:'',blob:null,storageUploaded:false}));
}
function uploadCounts(items){return {total:items.length,saved:items.filter(i=>i.status==='success').length,failed:items.filter(i=>i.status==='error').length,pending:items.filter(i=>i.status!=='success').length};}
async function runPhotoBatch({items,prepare,persist,signal,onChange=()=>{},message=e=>e?.message||String(e)}){
 for(const item of items){
  if(signal?.aborted)break;
  if(item.status==='success')continue;
  item.error='';item.errorCode='';item.failedPhase='';item.errorHttp=0;item.errorAt='';
  const phase=status=>{item.status=status;onChange(item);};
  try{
   if(!item.blob){phase('preparing');item.blob=await prepare(item.file);}
   if(signal?.aborted)break;phase('uploading');
   item.saved=await persist(item,phase);if(signal?.aborted)break;
   // Only both storage and record persistence completing may produce success.
   phase('success');
  }catch(error){
   item.failedPhase=item.status;
   item.errorCode=error?.code||error?.name||'photo_unknown';
   item.errorHttp=Number(error?.httpStatus||error?.status)||0;
   item.errorAt=new Date().toISOString();
   item.error=message(error,item);
   phase('error');
   if(signal?.aborted||item.errorCode==='photo_rate_limited')break;
  }
 }
 return uploadCounts(items);
}
function renderUploadFeedback(batch,{demo=false,receiptHref=''}={}){
 if(!batch)return '';
 const counts=uploadCounts(batch.items),running=batch.running,complete=counts.total>0&&!counts.pending&&!batch.error;
 const active=batch.items.find(i=>['preparing','connecting','checking','reconnecting','retrying','uploading','confirming'].includes(i.status));
 const labels={queued:'等待上传',preparing:'正在处理照片',connecting:'正在连接照片服务',checking:'正在核对上次上传结果',reconnecting:'正在换用另一上传入口',retrying:'稍候，正在重新连接',uploading:demo?'正在添加照片':'正在上传照片',confirming:demo?'正在保存体验记录':'正在确认云端保存',success:demo?'已添加到体验页面':'已上传并保存',error:'尚未成功'};
 const headline=running?(batch.phase==='saving'?'正在保存本次记录':active?labels[active.status]:'正在准备照片'):complete?(demo?'照片已添加（体验）':'照片上传成功'):counts.saved?'部分照片已保存':'照片尚未上传成功';
 const helper=running?(batch.slow?'网络较慢，请保持本页打开；请勿重复选择照片。':'请保持本页打开，完成后会显示绿色对勾。'):complete?(demo?'仅保留在当前体验页面，未上传云端。':'已私密保存 '+counts.saved+' 张，可继续填写或查看对照。'):'成功的照片无需重传；未成功的照片保留在本页，刷新或关闭会丢失。';
 const sent=active&&Number.isFinite(active.progress)&&['uploading','reconnecting'].includes(active.status)?'<p class="upload-transfer-progress" role="status">照片已传输 '+active.progress+'%'+(active.progress===100?' · 等待云端接收确认':'')+'</p>':'';
 const pending=batch.items.filter(i=>i.status!=='success');
 if(running&&!batch.loadingBlessing)batch.loadingBlessing=loadingBlessing('save');
 const actions=!running&&counts.pending?'<div class="upload-result-actions"><button type="button" class="btn secondary full" data-action="retry-photos">重试未成功照片</button><button type="button" class="text-btn full" data-action="copy-photo-diagnostic">复制排查信息</button></div>':'';
 const receipt=complete&&receiptHref?'<div class="upload-result-actions"><a class="btn secondary full" href="'+esc$2(receiptHref)+'">查看这次照片</a></div>':'';
 const loading=running?'<div class="hhq-loading-inline">'+loadingMarkup(headline,helper,{theme:'save',blessing:batch.loadingBlessing,note:'已保存 '+counts.saved+' / '+counts.total+' 张；完成后可继续填写。'})+'</div>':'';
 return '<section class="upload-result '+(running?'is-running':complete?'is-success':'is-error')+'" aria-label="照片上传状态">'+loading+'<div class="upload-result-head"><span class="'+(running?'upload-spinner':complete?'upload-check':'upload-attention')+'" aria-hidden="true">'+(running?'':complete?'✓':'!')+'</span><div><strong>'+esc$2(headline)+'</strong><p>'+esc$2(helper)+'</p></div></div><div class="upload-count" role="status" aria-live="polite" aria-atomic="true">'+esc$2(headline)+' · '+(demo?'已添加':'已保存')+' '+counts.saved+' / '+counts.total+' 张</div>'+actions+receipt+sent+(running?'<div class="upload-motion" aria-hidden="true"><span></span></div>':'')+(batch.error?'<p class="upload-error-text" role="alert">'+esc$2(batch.error)+'</p>':'')+(pending.length?'<ul class="upload-tasks">'+pending.map(item=>'<li>'+(item.preview?'<img src="'+esc$2(item.preview)+'" alt="待上传照片预览">':'')+'<div><strong>'+esc$2(item.file.name)+'</strong><span>'+esc$2(labels[item.status]||'等待上传')+'</span>'+(item.error?'<p>'+esc$2(item.error)+'</p>':'')+'</div>'+(!running?'<button type="button" class="text-btn" data-remove-upload="'+esc$2(item.id)+'" aria-label="移出待传列表：'+esc$2(item.file.name)+'">移出</button>':'')+'</li>').join('')+'</ul>':'')+'</section>';
}

function score(value){return typeof value==='number'&&Number.isFinite(value)&&value>=1&&value<=5?value:null;}
function scoreChanges(current,reference){return ITEMS$3.map(([key,label])=>{const value=score(current?.data?.ratings?.[key]),before=score(reference?.data?.ratings?.[key]);return {key,label,value,before,delta:value!==null&&before!==null?value-before:null};});}
const stageOrder=s=>Number(String(s).slice(1))||99999;
function caseTimeline(caseId,observations=[],photos=[]){
 const ownPhotos=photos.filter(p=>p.case_id===caseId);
 return observations.filter(o=>o.case_id===caseId).map(o=>({...o,photos:ownPhotos.filter(p=>p.stage===o.stage).sort((a,b)=>String(a.taken_on||'').localeCompare(String(b.taken_on||''))||String(a.created_at||a.id).localeCompare(String(b.created_at||b.id)))}))
 .sort((a,b)=>String(a.actual_date||'9999').localeCompare(String(b.actual_date||'9999'))||stageOrder(a.stage)-stageOrder(b.stage)||String(a.id).localeCompare(String(b.id)));
}
function comparisonAt(timeline,selectedId){
 const selected=timeline.find(o=>o.id===selectedId)||timeline.filter(o=>o.status==='submitted').at(-1)||timeline.at(-1)||null;
 const index=timeline.indexOf(selected),earlier=timeline.slice(0,index).filter(o=>o.status==='submitted');
 const baseline=earlier[0]||selected,previous=earlier.at(-1)||null;
 return {selected,baseline,previous,vsFirst:scoreChanges(selected,baseline===selected?null:baseline),vsPrevious:scoreChanges(selected,previous)};
}
const date=v=>v?esc$5(v.replaceAll('-','.')):'未记录';
const link=(c,o)=>'#/case/'+encodeURIComponent(c.id)+'/compare'+(o?'?visit='+encodeURIComponent(o.id):'');
const deltaText=d=>d===null?'—':d===0?'持平':(d>0?'+':'')+d;
const deltaHTML=d=>'<span class="score-delta '+(d===null?'missing':d>0?'higher':d<0?'lower':'same')+'">'+deltaText(d)+'</span>';
function photoPreviewBody(src,alt,{retry=true,lazy=true}={}){
 if(src)return '<img src="'+esc$5(src)+'" alt="'+esc$5(alt)+'" data-zoom="'+esc$5(src)+'"'+(lazy?' loading="lazy"':'')+'>';
 return '<div class="saved-photo-unavailable"><span>照片已保存</span><small>预览暂未载入</small>'+(retry?'<button type="button" class="btn tiny secondary" data-retry-photo-preview>重试预览</button>':'')+'</div>';
}
function savedPhotoPreview(photo,url,alt,{retry=true,lazy=true}={}){
 if(!photo)return '<div class="comparison-no-photo">本次未上传照片</div>';
 return '<div class="saved-photo-preview" data-saved-photo="'+esc$5(photo.id)+'" data-photo-alt="'+esc$5(alt)+'"'+(retry?' data-preview-retry':'')+'>'+photoPreviewBody(url(photo),alt,{retry,lazy})+'</div>';
}
function visitPhotos(visit,url,label){return '<figure class="visit-photos"><figcaption><strong>'+label+'</strong><span>'+date(visit?.actual_date)+(visit?' · '+esc$5(stageName$2(visit.stage)):'')+'</span></figcaption>'+(!visit?'<div class="comparison-no-photo">尚无上次记录</div>':visit.photos.length?'<div class="visit-photo-stack">'+visit.photos.map((p,i)=>'<div>'+savedPhotoPreview(p,url,label+'照片 '+(i+1))+'<small>拍摄 '+date(p.taken_on)+' · '+esc$5(p.file_no||'照片 '+(i+1))+'</small></div>').join('')+'</div>':savedPhotoPreview(null,url,label))+'</figure>';}

function comparisonDetail(c,timeline,url,trendHTML,selectedId){
 const {selected,baseline,previous,vsFirst,vsPrevious}=comparisonAt(timeline,selectedId);
 const submitted=timeline.filter(o=>o.status==='submitted'),done=new Set(submitted.map(o=>o.stage));
 const head='<section class="comparison-heading"><div><div class="eyebrow">OBSERVATION JOURNEY</div><h2>连续观察对照</h2><p>每次保存后自动整理照片与评分，点选任意一次，回看当时的变化。</p></div><span class="badge outline">'+done.size+' / '+stageDays$2(c,timeline).length+' 个阶段已提交</span></section>';
 const stages='<nav class="comparison-stages" aria-label="服务观察节点">'+stageDays$2(c,timeline).map(n=>{const o=timeline.find(v=>v.stage==='d'+n);return o?'<a href="'+link(c,o)+'" class="'+(o.id===selected?.id?'selected ':'')+(o.status==='submitted'?'done':'draft')+'"><strong>第'+n+'天</strong><small>'+date(o.actual_date?.slice(5))+'</small><em>'+(o.status==='submitted'?'已提交':'草稿待提交')+(o.photos.length?' · 照片 '+o.photos.length+' 张':'')+'</em></a>':'<a href="#/case/'+esc$5(c.id)+'?stage=d'+n+'"><strong>第'+n+'天</strong><small>'+date(stageSchedule$2(c,timeline)['d'+n].slice(5))+'</small><em>待记录</em></a>';}).join('')+'</nav>';
 if(!selected)return head+stages+'<div class="panel empty"><h3>从首次观察开始</h3><p>保存评分或照片后，这里就会生成对照。不必等到第21天。</p><a class="btn" href="#/case/'+esc$5(c.id)+'?stage=d1">填写首次观察</a></div>';
 const tongueReview=activeTongueReview$1(selected.data);
 const rows=vsFirst.map((r,i)=>'<tr><th scope="row">'+r.label+'</th><td>'+(score(baseline?.data?.ratings?.[r.key])??'—')+'</td><td>'+(score(previous?.data?.ratings?.[r.key])??'—')+'</td><td><b>'+(r.value??'—')+'</b></td><td>'+deltaHTML(r.delta)+'</td><td>'+deltaHTML(vsPrevious[i].delta)+'</td></tr>').join('');
 return head+stages+'<section class="panel comparison-panel"><div class="comparison-toolbar"><div><h3>查看这次跟进</h3><p class="small muted">'+(selected.status==='draft'?'草稿待提交':'已提交')+(selected.data?.entrySource==='paper'?' · 纸质补录':'')+'</p></div><label class="visit-select">记录日期<select aria-label="选择要对照的观察" id="comparison-visit">'+timeline.map(o=>'<option value="'+esc$5(o.id)+'"'+(o.id===selected.id?' selected':'')+'>'+date(o.actual_date)+' · '+esc$5(stageName$2(o.stage))+(o.status==='draft'?'（草稿）':'')+'</option>').join('')+'</select></label></div><div class="visit-comparison">'+visitPhotos(baseline,url,'首次')+visitPhotos(previous,url,'上次')+visitPhotos(selected,url,'本次')+'</div><p class="small muted comparison-note">点击照片可放大；每次照片全部保留。尽量保持光线、角度和拍摄时间一致。</p><div class="score-table-wrap"><table class="score-table"><caption>五项体感评分对照</caption><thead><tr><th>项目</th><th>首次</th><th>上次</th><th>本次</th><th>较首次</th><th>较上次</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="small muted mb">1 差 · 5 很好。未评显示“—”，不计算差值。首次与上次以已提交记录为准。</p>'+'<section class="tongue-comparison-summary"><h3>舌象复评 · 对照 '+esc$5(stageName$2(tongueReview.stage))+(tongueReview.on?' · '+date(tongueReview.on):'')+'</h3><dl>'+TONGUE_COMPARE_FIELDS$1.map((label,i)=>'<div><dt>'+label+'</dt><dd>'+esc$5(selected.stage==='d1'?'首次留存':({'主观感觉改善':'好转','主观感觉变差':'变差'}[tongueReview.ratings?.[i]]||tongueReview.ratings?.[i]||'未评'))+'</dd></div>').join('')+'</dl></section>'+(selected.data?.quote?'<blockquote class="observation-quote"><span>本次本人反馈</span><p>'+esc$5(selected.data.quote)+'</p></blockquote>':'')+'<a class="btn secondary tiny" href="#/case/'+esc$5(c.id)+'?stage='+esc$5(selected.stage)+'">查看这次完整记录 ↗</a></section><section class="panel comparison-panel"><div class="section-head"><div><div class="eyebrow">RECORDED OVER TIME</div><h2>五项体感趋势</h2></div><span class="badge outline">'+submitted.length+' 次已提交</span></div>'+trendHTML+'</section><section class="panel comparison-panel"><h2>每一次，都有对照</h2><div class="comparison-history">'+timeline.map((o,i)=>{const at=comparisonAt(timeline,o.id);return '<a href="'+link(c,o)+'" class="history-visit '+(selected.id===o.id?'selected':'')+'"><div class="row between"><strong>'+date(o.actual_date)+' · '+esc$5(stageName$2(o.stage))+'</strong><span class="badge outline">'+(o.status==='submitted'?'已提交':'草稿')+'</span></div><div class="history-score-row">'+at.vsPrevious.map(r=>'<span>'+r.label+' <b>'+(r.value??'—')+'</b> '+deltaHTML(r.delta)+'</span>').join('')+'</div><small>'+o.photos.length+' 张照片 · '+(at.previous?'差值与上次已提交记录相比':'首次留存，后续自动形成对照')+' ↗</small></a>';}).join('')+'</div></section><p class="small muted">照片用于观察，评分来自本人记录；这些差值不代表诊断或疗效。</p>';
}

function comparisonCards(records,observations,photos,url){return records.map(c=>{
 const timeline=caseTimeline(c.id,observations,photos),{selected,baseline,vsFirst}=comparisonAt(timeline);
 const done=new Set(timeline.filter(o=>o.status==='submitted').map(o=>o.stage));
 return '<a class="comparison-card" href="'+link(c)+'" data-comparison-search="'+esc$5([c.name,c.code,c.class_name,c.partner_name].join(' ').toLowerCase())+'"><div class="row between"><div><h3>'+esc$5(c.name)+'</h3><small>'+esc$5(c.code)+' · '+(c.kind==='self'?'本人记录':'服务对象')+'</small></div><span class="badge '+(done.size===stageDays$2(c,timeline).length?'gold':'outline')+'">'+done.size+'/'+stageDays$2(c,timeline).length+' 阶段</span></div><div class="overview-photo-pair"><figure>'+savedPhotoPreview(baseline?.photos[0],url,'首次观察照片',{retry:false})+'<figcaption>首次 · '+date(baseline?.actual_date?.slice(5))+'</figcaption></figure><figure>'+savedPhotoPreview(selected?.photos[0],url,'最新观察照片',{retry:false})+'<figcaption>最新 · '+date(selected?.actual_date?.slice(5))+(selected?.status==='draft'?'（草稿）':'')+'</figcaption></figure></div><div class="overview-scores">'+vsFirst.map(r=>'<span>'+r.label+'<b>'+(r.value??'—')+'</b>'+deltaHTML(r.delta)+'</span>').join('')+'</div><footer><span>'+(selected?'当前分数 / 较首次变化':'保存首次观察后生成对照')+'</span><strong>查看完整对照 ↗</strong></footer></a>';
}).join('');}

const dayOf=stage=>Number(stage?.slice(1));
const dateText$1=value=>validDate$2(value)?value.replaceAll('-','.'):'';
const hasWeekReview=stage=>validStage$2(stage)&&dayOf(stage)>=7;
const previousWeekStage=stage=>dayOf(stage)===7?'d1':'d'+(dayOf(stage)-7);
const compareChoices=[['主观感觉改善','好转'],'不变',['主观感觉变差','变差'],'未评'];
const allowed=new Set(compareChoices.map(choice=>Array.isArray(choice)?choice[0]:choice));
const aliases={'好转':'主观感觉改善','变差':'主观感觉变差'};
const normalized=values=>Object.fromEntries(TONGUE_COMPARE_FIELDS.map((_,i)=>{
  const value=aliases[values?.[i]]||values?.[i];
  return [i,allowed.has(value)?value:'未评'];
}));

function referenceOptions(c,stage,observations,observation){
  const earlier=observations.filter(o=>o.case_id===c.id&&validStage$2(o.stage)&&dayOf(o.stage)<dayOf(stage));
  const records=new Map(earlier.map(o=>[o.stage,o]));
  if(!records.has('d1'))records.set('d1',{stage:'d1'});
  const saved=observation?.data?.weekComparison?.reference;
  if(validStage$2(saved)&&dayOf(saved)<dayOf(stage)&&!records.has(saved)){
    records.set(saved,{stage:saved,actual_date:observation.data.weekComparison.byStage?.[saved]?.on});
  }
  return [...records.values()].sort((a,b)=>dayOf(b.stage)-dayOf(a.stage));
}

function selectedReference(choices,stage,observation){
  const saved=observation?.data?.weekComparison?.reference;
  return choices.find(o=>o.stage===saved)?.stage
    ||choices.find(o=>o.id&&o.stage===previousWeekStage(stage))?.stage
    ||choices.find(o=>o.id)?.stage||'d1';
}

const savedRatings=(o,stage)=>normalized(o?.data?.weekComparison?.byStage?.[stage]?.ratings||(stage==='d1'?o?.data?.compare:null));
const fieldRatings=data=>normalized(Object.fromEntries(TONGUE_COMPARE_FIELDS.map((_,i)=>[i,data.get('compare_'+i)])));
function pendingRatings(value){
  try{return Object.fromEntries(Object.entries(JSON.parse(value||'{}')).filter(([stage])=>validStage$2(stage)));}
  catch{return {};}
}

function changeWeekReference(form,observation){
  const panel=form.querySelector('.week-review');
  const ref=form.elements.week_compare_reference.value;
  const drafts=form.elements.week_compare_drafts;
  const pending=pendingRatings(drafts.value);
  const previous=panel.dataset.reference;
  if(!panel.querySelector('.week-review-assessment').disabled){
    const current=fieldRatings(new FormData(form));
    if(JSON.stringify(current)===JSON.stringify(savedRatings(observation,previous)))delete pending[previous];
    else pending[previous]=current;
    drafts.value=Object.keys(pending).length?JSON.stringify(pending):'';
  }
  panel.dataset.reference=ref;
  const scores=pending[ref]||savedRatings(observation,ref);
  for(const input of panel.querySelectorAll('input[type=radio]'))input.checked=input.value===scores[input.name.slice(8)];
}

function readWeekAssessment(data,c,stage,observations,observation){
  const reference=data.get('week_compare_reference');
  if(!hasWeekReview(stage)||!reference)return {compare:fieldRatings(data)};
  const choices=referenceOptions(c,stage,observations,observation);
  if(!choices.some(o=>o.stage===reference))throw Error('这次对照记录已变动，请重新选择。');
  const previous=observation?.data||{};
  const byStage={...previous.weekComparison?.byStage};
  const updated={...pendingRatings(data.get('week_compare_drafts')),[reference]:fieldRatings(data)};
  for(const item of choices){
    if(updated[item.stage]){
      byStage[item.stage]={on:item.actual_date||'',ratings:normalized(updated[item.stage])};
    }
  }
  return {compare:byStage.d1?.ratings||previous.compare||{},weekComparison:{reference,byStage}};
}

function productRows(products){
  return Array.isArray(products)?products.filter(p=>p?.name&&(p.amount||p.perDay||p.note||p.unused||p.useStatus&&!['待填写','待核对'].includes(p.useStatus))):[];
}
function productTable(products,label){
  return '<section class="week-review-products"><h4>'+esc$5(label)+'</h4><div class="week-review-table"><table>'+
    '<thead><tr><th>产品</th><th>状态</th><th>时间</th><th>每次量</th><th>每日次数</th></tr></thead><tbody>'+
    products.map(p=>{
      const status=p.useStatus||(p.unused?'未用':'');
      const values=[p.name,status,p.time,p.amount&&[p.amount,p.unit].filter(Boolean).join(' '),p.perDay];
      return '<tr>'+values.map((v,i)=>i===0?'<th scope="row">'+esc$5(v)+'</th>':'<td>'+esc$5(v||'—')+'</td>').join('')+'</tr>';
    }).join('')+'</tbody></table></div></section>';
}

function weekReviewContent(c,stage,reference,observations,photos,url){
  const timeline=caseTimeline(c.id,observations,photos);
  const previous=timeline.find(o=>o.stage===reference);
  const current=timeline.find(o=>o.stage===stage)||{stage,photos:photos.filter(p=>p.case_id===c.id&&p.stage===stage)};
  const plan=planEntries(c.id,observations,c).find(e=>e.latest&&e.stage===previousWeekStage(stage));
  const planned=(plan?.plan.products||[]).filter(p=>hasPlan({products:[p]}));
  const actual=productRows(current.data?.products);
  const earlier=productRows(previous?.data?.products);
  return '<div class="week-review-photos">'+visitPhotos(previous,url,'所选记录')+visitPhotos(current,url,'本次')+'</div>'+
    (actual.length?productTable(actual,'本次已记录的实际使用'):'<p class="small muted">本次尚无逐项实际使用记录。</p>')+
    (planned.length?productTable(planned,'上一周已保存方案 · '+planTitle(plan))+
      '<p class="small muted">'+esc$5(planUsageLabel(plan))+'</p>':'<p class="small muted">上一周没有已保存的逐项产品方案。</p>')+
    (earlier.length?productTable(earlier,stageName$2(previous.stage)+'回访中记录的实际使用'):'');
}

function weekReviewMarkup(c,stage,observations,photos,url,{owner=false}={}){
  if(!hasWeekReview(stage))return '';
  const current=observations.find(o=>o.case_id===c.id&&o.stage===stage);
  const choices=referenceOptions(c,stage,observations,current);
  const ref=selectedReference(choices,stage,current);
  const scores=savedRatings(current,ref);
  const options=choices.map(o=>{
    const weekly=o.id&&o.stage===previousWeekStage(stage)?'上一周 · ':'';
    const status=o.status==='draft'?'（草稿）':o.id?'':'（记录未找到）';
    return '<option value="'+o.stage+'"'+(o.stage===ref?' selected':'')+'>'+weekly+esc$5(stageName$2(o.stage))+
      (o.actual_date?' · '+dateText$1(o.actual_date):'')+status+'</option>';
  }).join('');
  const guide=(name,label)=>owner?formGuideButton(name,label):'';
  return '<section class="week-review paper-section" id="week-review" tabindex="-1" data-reference="'+ref+'">'+
    '<h3>上周对照</h3><div class="field">'+withFormGuide('<label for="week-compare-reference">对照哪次观察</label>',guide('week_compare_reference','对照哪次观察'))+
    '<select class="input" id="week-compare-reference" name="week_compare_reference">'+options+'</select></div>'+
    '<input type="hidden" name="week_compare_drafts" value=""><div data-week-review-content>'+weekReviewContent(c,stage,ref,observations,photos,url)+'</div>'+
    '<fieldset class="week-review-assessment"'+(owner?'':' disabled')+'><legend>本次舌象与所选记录比较</legend><div class="record-select-grid">'+
    TONGUE_COMPARE_FIELDS.map((label,i)=>choiceGroup(label,'compare_'+i,scores[i],compareChoices,{example:guide('compare_'+i,label+'对照')})).join('')+
    '</div><p class="small muted">同条件观察。未观察或看不清时选「未评」。</p></fieldset></section>';
}

function cleanupControls(c,observations,stage,enabled){
 if(!enabled)return '';
 const day=Number(stage.slice(1));
 const canClean=stageRecord$2(c,observations,day)&&stageDays$2(c,observations).some(n=>n>day);
 const last=c.progress?.history?.at(-1);
 const canRestore=last?.action==='rollback'&&last.archive_id;
 if(!canClean&&!canRestore)return '';
 return '<div class="followup-cleanup-actions">'+
  (canClean?'<button type="button" class="btn secondary tiny" data-followup-cleanup="preview">清理'+esc$5(stageName$2(stage))+'之后的节点</button>':'')+
  (canRestore?'<button type="button" class="text-btn" data-followup-cleanup="restore">恢复上次撤回</button>':'')+'</div>';
}

const label=stage=>esc$5(stageName$2(stage));
const contents=s=>[
 s.observations?s.observations+' 条观察记录':'',
 s.photos?s.photos+' 张照片':'',
 s.responses?s.responses+' 份客户自评':'',
 s.links?s.links+' 个自评链接':''
].filter(Boolean);

function cleanupPrompt(preview){
 const keep=label(preview.keeping);
 const stages=preview.stages||[];
 const actionable=stages.some(s=>contents(s).length||Number(s.stage.slice(1))>Math.max(21,Number(preview.keeping.slice(1))));
 return '<h2>清理'+keep+'之后的节点</h2>'+
  '<p>以'+keep+(preview.actual_date?' · '+esc$5(preview.actual_date):'')+'为最后一条有效记录。</p><ul class="followup-cleanup-list">'+
  stages.map(s=>'<li><strong>'+label(s.stage)+'</strong><span>'+
   (contents(s).join(' · ')||(Number(s.stage.slice(1))>21?'空白预排节点，将取消':'空白待填节点'))+'</span></li>').join('')+'</ul>'+
  (actionable?'<p class="small muted">已填写内容和自评会移到可恢复记录。对应自评链接暂停，新回访可另建。</p>':
   '<p class="small muted">后续只有待填写的常规节点，可用「收起未填节点」。</p>')+
  (preview.existing_share_links?'<p class="small muted">已有客户分享页使用发布时的快照，清理后可按需要重新发布。</p>':'')+
  '<form id="followup-cleanup-form">'+(actionable&&preview.next_stage?
   '<label class="field" for="followup-cleanup-date">'+label(preview.next_stage)+'下次回访日期<input class="input" id="followup-cleanup-date" type="date" name="date" required value="'+esc$5(preview.suggested_date)+'"></label>':'')+
  '<p role="alert"></p><div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">返回</button>'+
  (actionable?'<button class="btn" type="submit">撤回并清理</button>':'')+'</div></form>';
}

function restoreCleanupPrompt(){
 return '<h2>恢复上次撤回</h2><p>将恢复原来的观察、照片、自评及回访安排。</p><form id="followup-cleanup-form">'+
  '<p role="alert"></p><div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">返回</button>'+
  '<button class="btn" type="submit">恢复记录</button></div></form>';
}

function cleanupError(error){
 const reason=String(error?.message||'');
 if(reason.includes('cleanup_changed'))return '这份档案刚有更新。请重新打开清理窗口核对。';
 if(reason.includes('cleanup_restore_conflict'))return '撤回后已有新记录或排期变动。原内容仍存于撤回记录。';
 if(reason.includes('cleanup_invalid_next_date'))return '下次回访日期要晚于最后一次实际回访。';
 if(reason.includes('cleanup_not_allowed'))return '仅建档人或管理员可以清理或恢复。';
 return '操作结果暂未确认。请刷新档案后核对。';
}

let allowPhotoReturn=false;
const resumeLogin=inWechat&&location.hash==='#/resume-photo'&&(!location.search||location.search==='?continue=photo');
const loginDestination=resumeLogin?'':captureReturn();
if(new URLSearchParams(location.search).has('return')){const entry=new URL(location.href);entry.searchParams.delete('return');history.replaceState(history.state,'',entry.pathname+entry.search+entry.hash);}
const config=window.AFORM_CONFIG||{};
const root=document.querySelector('#app');
// The public-site navigation remains outside the app's route-rendered content.
const siteMenu=document.querySelector('#aform-site-menu');
document.addEventListener('click',e=>{if(siteMenu?.open&&!siteMenu.contains(e.target))siteMenu.open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&siteMenu?.open){siteMenu.open=false;siteMenu.querySelector('summary').focus();}});
window.addEventListener('pageshow',()=>{if(siteMenu)siteMenu.open=false;});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-password-toggle]');
 if(!button||busy)return;
 const input=document.getElementById(button.dataset.passwordToggle);if(!input)return;
 const show=input.type==='password';input.type=show?'text':'password';button.textContent=show?'隐藏':'显示';
 button.setAttribute('aria-pressed',String(show));
 const label=document.querySelector('label[for="'+input.id+'"]')?.textContent||'密码';
 button.setAttribute('aria-label',(show?'隐藏':'显示')+label);
});


const icons={home:'<path d="M3 10 12 3l9 7v10H3z"/><path d="M9 20v-7h6v7"/>',folder:'<path d="M3 6h7l2 3h9v11H3z"/>',plus:'<path d="M12 4v16M4 12h16"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',chart:'<path d="M4 4v16h17M8 15l4-5 4 2 5-7"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',camera:'<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 6l1-3h6l1 3"/>',export:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6"/>'};
icons.book='<path d="M12 5c-3-2-6-2-9-1v16c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zm0 0v16"/>';
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
const brand='<div class="brand"><div class="mark">上</div><div><strong>上医健康管理服务表</strong><small>古中医阴阳五行舌</small></div></div>';
let db=null,user=null,profile={},staff=false,role='student',members=[],choosingPhoto=false,demo=false,teacherDemo=false,dirty=false,busy=false,cases=[],archivedCases=[],obs=[],photos=[],reviews=[],activeStage='d1',currentCase=null,lastHash='',draftProducts=[],draftPlanProducts=[];
let signed=new Map(),toastTimer,loaded=false,authMode='login',authMessage='',profileError='',loadId=0,requestedRoute=safeHealthRoute(location.hash)||safeHealthRoute(loginDestination.split('#')[1])||'/home';
let registrationResult=null,memberDeletion=null,activeMember=null,memberChecking=false,memberViewEpoch=0;
const photoBatches=new Map();
let photoController=null;
const stageMemory=new Map(),formBaselines=new WeakMap();
let recordListRoute='';
const collapsedStages=new Map();
let selfResponses=[],selfLoadError='',selfBusy=false;
function rememberForm(form=document.querySelector('#observation-form,#case-form,#review-form,#profile-form')){if(form)formBaselines.set(form,formFingerprint(form));}
function syncFormDirty(){const form=document.querySelector('#observation-form,#case-form,#review-form,#profile-form');if(form&&formBaselines.has(form))dirty=formFingerprint(form)!==formBaselines.get(form);}
function updateSaveState(){
 const form=document.querySelector('#observation-form'),state=form?.querySelector('#save-state');if(!state||!currentCase)return;
 const record=obs.find(o=>o.case_id===currentCase.id&&o.stage===activeStage);
 state.textContent=saveStateText({record,stage:activeStage,dirty,demo,photos:photos.filter(p=>p.case_id===currentCase.id&&p.stage===activeStage).length,pending:uploadCounts(photoBatches.get(photoBatchKey())?.items||[]).pending});
 if(form.dataset.clientSelfId&&form.dataset.clientSelfId!==record?.data?.clientSelfId)state.textContent='客户自评已载入，请补充上医记录后保存';
 const finish=form.querySelector('button[value="finish-followup"]');
 if(finish){
  const incomingSelf=form.dataset.clientSelfId&&form.dataset.clientSelfId!==record?.data?.clientSelfId;
  const done=record?.status==='submitted';
  finish.hidden=Boolean(done&&!dirty&&!incomingSelf);
  finish.disabled=busy;
  finish.textContent=done?'保存本次修改':'完成本次回访';
 }
 const draft=form.querySelector('button[value="draft"]');
 if(draft){
  draft.disabled=busy||Boolean(record&&!dirty&&(!form.dataset.clientSelfId||form.dataset.clientSelfId===record.data?.clientSelfId));
  draft.textContent=record?.status==='submitted'&&form.elements.entrySource.value==='paper'?'保存补录修改':'暂存草稿';
 }
 const submitted=record?.status==='submitted'&&!dirty;
 const submit=form.querySelector('button[value="submitted"]');if(submit)submit.textContent=submitted?'查看已提交对照':'提交并查看对照';
 const advance=form.querySelector('button[value="continue"]');if(advance)advance.textContent=(submitted?'':'提交并')+advance.dataset.advanceLabel;
}
function ownCases(kind='client'){return personalCases(cases,demo?'demo':user?.id,{kind});}
function archiveSwitch(active){return '<nav class="archive-scope" aria-label="档案范围"><a href="#/clients"'+(active==='clients'?' aria-current="page"':'')+'>我的客户 <b>'+ownCases().length+'</b></a><a href="#/clients?kind=self"'+(active==='self'?' aria-current="page"':'')+'>本人记录</a>'+(isTeacher()?'<a href="#/records"'+(active==='all'?' aria-current="page"':'')+'>全部档案 <b>'+cases.length+'</b></a>':'')+'</nav>';}
function clientsPage(){
 const kind=new URLSearchParams(cleanHash().split('?')[1]||'').get('kind')==='self'?'self':'client',list=ownCases(kind);
 return shell('<div class="page-heading"><div><div class="eyebrow">我的服务 · 持续跟进</div><h1>'+(kind==='self'?'本人记录':'我的客户')+'</h1><p>'+(kind==='self'?'自己的观察与日常记录。':'只显示归属您账号的客户档案。')+'</p></div><a class="btn" href="#/new">'+icon('plus')+'为新会员建档</a></div>'+archiveSwitch(kind==='self'?'self':'clients')+'<div class="personal-record-summary"><strong>'+list.length+'</strong><span>'+(kind==='self'?'份本人记录':'位客户')+'</span><small>按建档时间排列</small></div><label class="personal-record-search">查找'+(kind==='self'?'记录':'客户')+'<input id="client-search" class="input" type="search" placeholder="称呼、档案编号或班级"></label><div id="client-list" class="record-list">'+list.map(recordRow).join('')+(!list.length?'<div class="empty panel"><h3>'+(kind==='self'?'还没有本人记录':'开始您的第一份客户档案')+'</h3><p>通过您的账号建档后，会出现在这里。</p><a class="btn secondary" href="#/new">建立档案</a></div>':'')+'</div>','clients');
}
function filterClients(){const kind=new URLSearchParams(cleanHash().split('?')[1]||'').get('kind')==='self'?'self':'client',q=(document.querySelector('#client-search')?.value||'').trim().toLowerCase();const list=ownCases(kind).filter(c=>[c.name,c.code,c.class_name].join(' ').toLowerCase().includes(q));document.querySelector('#client-list').innerHTML=list.length?list.map(recordRow).join(''):'<div class="empty">没有符合条件的记录。</div>';}

const photoBatchKey=(c=currentCase,stage=activeStage)=>c?c.id+':'+stage:'';
function clearPhotoBatches(){leavePicker();clearMyPicker();photoScope=null;if(photoController){photoController.abort();photoController=null;busy=false;}for(const batch of photoBatches.values())for(const item of batch.items)URL.revokeObjectURL(item.preview);photoBatches.clear();}
const hasPendingPhotos=()=>[...photoBatches.values()].some(b=>uploadCounts(b.items).pending>0);
const live=()=>config.ready===true;
const isTeacher=()=>demo?teacherDemo:staff;
function notify(message){const e=document.querySelector('#toast');e.textContent=message;e.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.style.display='none',4000);}
const checkResult=r=>{if(r.error)throw r.error;return r.data;};
function friendly(e){if(/^Auth/.test(e?.name||'')||String(e?.code||'').startsWith('client_')){const issue=authIssue(e);return issue.text+'（'+issue.reference+'）';}const m=e?.message||String(e);if(m.includes('version_conflict')||m.includes('0 rows'))return '记录已在别处更新。请先复制当前修改，再刷新核对。';if(m.includes('Invalid login'))return '邮箱或密码不正确。';if(m.includes('Email not confirmed'))return '请打开注册邮箱中的验证邮件，点击链接后再登录。';if(m.includes('User already registered'))return '此邮箱已注册，请直接登录或找回密码。';if(m.includes('Password should be at least')||m.includes('password_too_short'))return '密码至少需要 6 位。';if(m.includes('weak_password')||m.includes('pwned')||m.includes('Password is known'))return '这个密码暂时无法使用，请换一个密码再试。';if(m.includes('Unable to validate email')||m.includes('email_address_invalid'))return '邮箱格式无效，请检查后重试。';if(m.includes('email rate limit')||m.includes('rate limit'))return '操作较频繁，请稍后重试。';if(m.includes('row-level')||m.includes('permission'))return '当前账号没有这份记录的操作权限。';if(m.includes('Failed to fetch'))return '网络连接未成功。内容仍保留在页面，请检查网络后重试。';return m;}
function errBox(message){return '<div class="error" role="alert">'+esc$5(message)+'</div>';}
function dateText(v){return v?esc$5(v.replaceAll('-','.')):'未约定';}
function cleanHash(){return location.hash.replace(/^#/,'')||'/';}
function finishLogin(){
 const target=pendingReturn()||loginDestination;clearReturn();
 if(resumeLogin&&cleanHash()==='/resume-photo'){go('/resume-photo');return;}
 if(target&&!target.startsWith('/zhongyi/aform/#')){location.assign(target);return;}go(safeHealthRoute(target.split('#')[1])||requestedRoute);}
function go(path){if(dirty&&!confirm('有尚未保存的内容，确定离开吗？'))return;dirty=false;if(cleanHash()===path)render();else location.hash=path;}
installFormGuides(document,()=>!busy);
function fieldCaption(label,name,example){
 return withFormGuide('<label class="label" for="'+esc$5(name)+'">'+label+'</label>',example);
}
function field(label,name,value='',type='text',extra='',example=''){
 const input='<input class="input" id="'+esc$5(name)+'" name="'+esc$5(name)+'" type="'+type+'" value="'+esc$5(value)+'" '+extra+'>';
 const control=type==='password'?'<div class="password-control">'+input+'<button type="button" class="password-toggle" data-password-toggle="'+esc$5(name)+'" aria-label="显示'+label+'" aria-pressed="false">显示</button></div>':input;
 return '<div class="field">'+fieldCaption(label,name,example)+control+'</div>';
}
function area(label,name,value='',placeholder='',example=''){return '<div class="field">'+fieldCaption(label,name,example)+'<textarea id="'+esc$5(name)+'" name="'+esc$5(name)+'" maxlength="3000" placeholder="'+esc$5(placeholder)+'">'+esc$5(value)+'</textarea></div>';}
function select(label,name,value,options,example=''){return '<div class="field">'+fieldCaption(label,name,example)+'<select id="'+esc$5(name)+'" name="'+esc$5(name)+'">'+options.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return '<option value="'+esc$5(v)+'"'+(v===value?' selected':'')+'>'+esc$5(l)+'</option>';}).join('')+'</select></div>';}
function checks(name,values,options){return '<div class="check-group">'+options.map(v=>'<label class="check-pill"><input type="checkbox" name="'+name+'" value="'+esc$5(v)+'"'+(values?.includes(v)?' checked':'')+'>'+esc$5(v)+'</label>').join('')+'</div>';}
function checkbox(name,label,checked=false,help='',example=''){
 const control='<label class="check"><input type="checkbox" name="'+esc$5(name)+'"'+(checked?' checked':'')+'><span>'+label+(help?'<em>'+help+'</em>':'')+'</span></label>';
 return withFormGuide(control,example);
}
const colors=['#416d50','#aa8550','#5d8790','#968a6e','#8c6872'];
function trend(observations){const list=observations.filter(o=>o.status==='submitted'&&o.actual_date).sort((a,b)=>a.actual_date.localeCompare(b.actual_date));if(!list.length)return '<div class="empty">提交首次观察后，这里会形成连续记录。</div>';const w=480,h=160,x=i=>40+i*(400/Math.max(1,list.length-1)),y=v=>135-(v-1)*28;let s='<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="五项主观体感随日期的记录趋势">';for(let n=1;n<=5;n++)s+='<line x1="30" y1="'+y(n)+'" x2="460" y2="'+y(n)+'" stroke="#e0e5da"/><text x="10" y="'+(y(n)+4)+'" font-size="10" fill="#6b786c">'+n+'</text>';ITEMS$3.forEach(([key],idx)=>{let prev=null;list.forEach((o,i)=>{const v=o.data?.ratings?.[key];if(!v){prev=null;return;}if(prev)s+='<line x1="'+x(prev.i)+'" y1="'+y(prev.v)+'" x2="'+x(i)+'" y2="'+y(v)+'" stroke="'+colors[idx]+'" stroke-width="2"/>';s+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3" fill="'+colors[idx]+'"/>';prev={i,v};});});list.forEach((o,i)=>s+='<text x="'+x(i)+'" y="156" text-anchor="middle" font-size="10" fill="#6b786c">'+esc$5(o.actual_date.slice(5))+'</text>');return s+'</svg><div class="legend">'+ITEMS$3.map(([,l],i)=>'<span><i style="background:'+colors[i]+'"></i>'+l+'</span>').join('')+'</div><p class="small muted mt mb">本人主观评分 · 1 差，5 很好；未评的数据不连接。</p>';}
function examplePhoto(label,day){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500"><rect width="500" height="500" fill="#e8e5dc"/><rect x="65" y="62" width="370" height="376" rx="14" fill="#f7f4ec" stroke="#bdc8b6"/><path d="M165 230h170v110H165zM195 230l15-25h80l15 25" fill="none" stroke="#8b9e82" stroke-width="4"/><circle cx="250" cy="283" r="34" fill="none" stroke="#8b9e82" stroke-width="4"/><text x="250" y="130" font-size="24" text-anchor="middle" fill="#244938" font-family="sans-serif">'+label+'</text><text x="250" y="170" font-size="18" text-anchor="middle" fill="#777e6d" font-family="sans-serif">'+day+'</text><text x="250" y="394" font-size="16" text-anchor="middle" fill="#777e6d" font-family="sans-serif">演示示意 · 非真实舌照</text></svg>');}
function seedDemo(){const d=addDays$2(today$3(),-6);cases=[{id:'demo-1',code:'A260001',name:'林女士',kind:'client',created_on:d,class_name:'第五期 · 泉州',partner_name:'演示学员',contact:'',consent_record:true,consent_photo:true,consent_teaching:true,version:1,owner_id:'demo',baseline:{needs:[NEEDS$2[0]],feelings:['睡眠不稳'],wish:'记录日常作息和精神状态',detail:'本条为虚构示例。',allergy:'未填写',meds:'未填写'}},{id:'demo-2',code:'A260002',name:'我的记录',kind:'self',created_on:addDays$2(today$3(),-1),class_name:'第五期 · 泉州',partner_name:'演示学员',contact:'',consent_record:true,consent_photo:false,consent_teaching:false,version:1,owner_id:'demo',baseline:{}}];obs=[1,3,7].map((n,i)=>({id:'demo-o'+n,case_id:'demo-1',stage:'d'+n,actual_date:addDays$2(d,n-1),status:'submitted',version:1,data:{ratings:{spirit:[3,3,4][i],sleep:[2,3,3][i],appetite:[3,4,3][i],bowel:[3,3,4][i],mood:[3,4,4][i]},quote:'示例：按实际情况记录，不以变化判定疗效。',tongue:{gloss:'待定',strength:'待定',coating:'待定',source:'未观察'},nextDate:addDays$2(d,13)}}));photos=[{id:'demo-p1',file_no:'P001',case_id:'demo-1',stage:'d1',taken_on:d,url:examplePhoto('首次观察','第 1 天'),uploader_name:'演示学员'},{id:'demo-p2',file_no:'P002',case_id:'demo-1',stage:'d7',taken_on:addDays$2(d,6),url:examplePhoto('再次观察','第 7 天'),uploader_name:'演示学员'}];reviews=[{case_id:'demo-1',org_status:'pending',tags:['连续观察'],comment:'此处为老师独立整理的教学笔记。'}];profile={display_name:'演示学员',class_name:'第五期 · 泉州'};loaded=true;}
function beginDemo(){archivedCases=[];demo=true;teacherDemo=false;role='student';members=[];dirty=false;seedDemo();go('/home');}
function registrationPage(){
 const state=registrationResult?.state||'missing',[title,description]=registrationCopy(state),success=state==='success';
 const fromSite=new URLSearchParams(location.search).get('from')==='site';
 document.title=title+' · 何华清';
 const mark=success?'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m13 24 8 8 15-17"/></svg>':state==='pending'?'…':'!';
 return '<div class="wrap"><header class="site-head"><a class="verification-brand" href="../../#home">何华清<span>我的账号</span></a></header><main class="auth-shell verification-shell"><section class="panel verification-panel '+(success?'verification-success':'')+'" aria-labelledby="verification-title" aria-live="polite" aria-busy="'+(state==='pending')+'"><div class="verification-mark '+(success?'is-success':'')+'" aria-hidden="true">'+mark+'</div><h1 id="verification-title" tabindex="-1">'+title+'</h1>'+(success?'<p class="verification-welcome">很高兴，在这里遇见您。</p>':'')+'<p class="verification-description">'+description+'</p>'+(success?'<button type="button" class="btn full" data-action="verification-continue" data-destination="'+(fromSite?'site':'health')+'">'+(fromSite?'进入网站':'进入健康记录')+' →</button><button type="button" class="btn secondary full" data-action="verification-continue" data-destination="'+(fromSite?'health':'site')+'">'+(fromSite?'填写健康记录':'先去读书')+'</button><p class="verification-footnote">一个账号，阅读与记录都在这里。</p>':(state==='retry'?'<button type="button" class="btn full" data-action="verification-retry">重新确认</button>':'')+'<a class="btn full" href="../../account/verify/">重新验证邮箱</a><button type="button" class="btn full secondary" data-action="verification-login">返回登录</button>')+'</section></main><footer class="site-foot verification-footer"><span>何华清 · 阅读与日常</span><a href="../../analytics/privacy.html">隐私与账号说明</a></footer></div>';
}
async function checkRegistration(callback={}){
 const pending={state:'pending'};registrationResult=pending;root.innerHTML=registrationPage();
 const result=await registrationOutcome(db.auth,callback);
 if(result.state==='success'&&callback.signup){try{await completeEmailVerification(db,result.user.id);}catch{/* Keep login available; personal page shows the actual saved status. */}}
 if(registrationResult!==pending)return;
 if(result.user)user=result.user;
 registrationResult=result;
 history.replaceState(null,'',location.pathname+location.search+'#/registration-result');lastHash=location.hash;
 await render();window.scrollTo(0,0);document.querySelector('#verification-title')?.focus({preventScroll:true});
}
async function continueRegistration(destination){
 if(registrationResult?.state!=='success')return;
 if(destination==='site'){location.assign('../../#home');return;}
 user=registrationResult.user;registrationResult=null;authMode='login';authMessage='';document.title='上医健康管理服务表';
 try{await loadProfile();loaded=false;finishLogin();}catch{go(requestedRoute);}
}
function returnToLogin(){
 registrationResult=null;document.title='上医健康管理服务表';authMode='login';authMessage='';go('/login');
}
async function fetchAdminMembers(){
 const all=[];for(let from=0;;from+=200){const rows=checkResult(await db.rpc('list_site_members').range(from,from+199))||[];all.push(...rows);if(rows.length<200)return all;}
}
function openMemberDeletion(id){return withLoading({theme:'account',title:'正在读取账号信息'},()=>openMemberDeletionContent(id));}
async function openMemberDeletionContent(id){
 if(demo||role!=='admin')return;
 busy=true;
 try{memberDeletion=checkResult(await db.rpc('preview_unused_site_member_deletion',{p_user_id:id}));dialog(deletionDialog(memberDeletion));}
 catch(error){notify(memberError(error));}finally{busy=false;}
}
async function deleteMember(form){
 if(role!=='admin'||!memberDeletion?.deletable)throw Error('member_admin_only');
 const email=String(new FormData(form).get('confirm_email')||'');
 if(!matchingEmail(email,memberDeletion.email))throw Error('member_email_mismatch');
 const result=checkResult(await db.rpc('delete_unused_site_member',deletionRequest(memberDeletion,email)));
 if(result?.deleted!==true)throw Error('member_changed');
 memberDeletion=null;document.querySelector('#dialog').close();await refresh();await render();notify('多余账号已删除，其他账号与资料未受影响。');
}
function footer(){return '<footer class="site-foot"><div>何华清 · 古中医阴阳五行舌<br>用于学习与状态观察，不作为诊断或疗效证明。</div><span><a href="../../#home">完整首页</a> · <a href="../../#zhongyi">古中医栏目</a> · <a href="../../books/shenti-shiheng/">免费电子书</a> · <a href="#/privacy">记录与隐私说明</a> V1</span></footer>';}
function welcome(){return '<div class="wrap"><header class="site-head">'+brand+'<a class="text-btn" href="#/auth">登录 / 注册 ↗</a></header>'+browserHint()+'<main class="lead"><section><div class="eyebrow">OBSERVE · RECORD · FOLLOW UP</div><h1>每一次观察，<br>都值得认真留存。</h1><p>一人一档，持续记录。<br>学员用手机建档、上传照片、跟进回访；<br>老师在同一处看见完整的服务过程。</p><div class="actions"><button class="btn" data-action="start">'+icon('plus')+(live()?'登录 / 注册':'体验建档')+'</button></div><p class="small mt">'+(live()?'每人独立注册，档案与照片按权限保存。':'公开体验版 · 无需登录 · 刷新后体验记录不保留')+'</p></section><div class="hero-visual"><div class="sample"><div class="row between"><div class="row"><div class="avatar">'+icon('folder')+'</div><div><h3>一份观察档案</h3><small class="muted">手机记录 · 随时复看</small></div></div><span class="badge gold">21 天</span></div><div class="steps">'+STAGES$2.map((n,i)=>'<div class="step-node '+(i<3?'done':'')+'"><span>'+(i<3?'✓':n)+'</span>第'+n+'天</div>').join('')+'</div>'+trend([{status:'submitted',actual_date:'2026-10-01',data:{ratings:{spirit:3,sleep:2,appetite:3,bowel:3,mood:3}}},{status:'submitted',actual_date:'2026-10-03',data:{ratings:{spirit:3,sleep:3,appetite:4,bowel:3,mood:4}}},{status:'submitted',actual_date:'2026-10-07',data:{ratings:{spirit:4,sleep:3,appetite:3,bowel:4,mood:4}}}])+'<footer>界面示例 · 虚构数据，仅展示记录方式</footer></div></div></main><section class="feature-strip"><div><b>01</b><section><h3>扫码，建立一份档案</h3><p>本人或服务对象，基本信息填写一次。</p></section></div><div><b>02</b><section><h3>拍照，补充每次观察</h3><p>照片、体感和回访，沿时间保存。</p></section></div><div><b>03</b><section><h3>汇总，看见服务过程</h3><p>老师查看记录，筛选导出授权案例。</p></section></div></section>'+footer()+'</div>';}
function shell(html,active='home'){
 const manager=isTeacher(),name=demo?'演示学员':profile.display_name||'学员';
 const nav=manager?[['home','/home','home','工作台'],['records','/records','folder','全部档案'],['students','/students','user','学员列表'],['due','/due','clock','待跟进'],['comparisons','/comparisons','chart','连续观察对照'],['library','/library','book','教学案例'],['collect','/collect','chart','筛选与导出'],['account','/account','user','我的账号'],['trash','/trash','folder','回收站']]:[['home','/home','folder','我的空间'],['comparisons','/comparisons','chart','连续观察对照'],['due','/due','clock','待跟进'],['account','/account','user','我的账号'],['trash','/trash','folder','回收站']];
 nav.splice(1,0,['clients','/clients','user','我的客户'],['new','/new','plus','为新会员建档']);
 const scoreboardEntry=!demo&&user?'<a class="btn tiny secondary" href="/longhubang/online/" data-scoreboard-access="entry" hidden style="display:none">龙虎榜</a>':'';
 const publicLinks='<a href="./numbers/">数字性格 ↗</a><a href="../../#home">返回完整首页 ↗</a><a href="../../articles.html">阅读其他文章 ↗</a><a href="../../books/">我的著作 ↗</a>';
 return (demo?'<div class="demo-banner"><span>体验模式 · 虚构示例，编辑仅保留在当前页面，不上传</span><button data-action="exit-demo">退出体验</button></div>':'')+'<div class="app-shell"><aside class="sidebar">'+brand+'<nav>'+nav.map(([k,url,ic,l])=>'<a class="navitem '+(active===k?'active':'')+'" href="'+('#'+url)+'">'+icon(ic)+l+'</a>').join('')+'</nav><div class="sidebar-reading">'+publicLinks+'</div><div class="sidebar-bottom"><strong>'+esc$5(name)+'</strong><br>'+esc$5(manager?roleName(role):profile.class_name||'欢迎使用观察档案')+'<div class="divider"></div><a href="#/privacy">记录与隐私说明 ↗</a></div></aside><section class="workspace"><header class="app-header"><a class="mobile-brand" href="#/home">'+brand+'</a><span class="small muted desktop-only">上医健康管理服务表 / '+(manager?'管理工作台':'个人空间')+'</span><div class="row gap8">'+scoreboardEntry+'<span class="small header-name">'+esc$5(name)+'</span><a href="#/account" class="badge outline">'+(demo?'体验版':roleName(role))+'</a></div></header><main class="content">'+html+'<div class="mobile-reading">'+publicLinks+'</div></main></section></div><nav class="bottom-nav">'+(manager?nav.filter(([k])=>['home','new','clients','students','account'].includes(k)).map(([k,url,ic,l])=>'<a href="#'+url+'" class="'+((active===k||k==='clients'&&active==='records')?'active':'')+'">'+icon(ic)+(k==='home'?'工作台':k==='new'?'会员建档':k==='clients'?'我的客户':k==='students'?'学员':'我的')+'</a>').join(''):'<a href="#/home" class="'+(active==='home'?'active':'')+'">'+icon('folder')+'档案</a><a href="#/due" class="'+(active==='due'?'active':'')+'">'+icon('clock')+'跟进</a><a href="#/new"><span class="add">'+icon('plus')+'</span>会员建档</a><a href="#/account" class="'+(active==='account'?'active':'')+'">'+icon('user')+'我的</a>')+'</nav>';
}
async function fetchAll(table,columns='*',caseId=''){let out=[],start=0;for(;;){let query=db.from(table).select(columns);if(caseId)query=query.eq('case_id',caseId);const r=await query.range(start,start+499);const rows=checkResult(r)||[];out.push(...rows);if(rows.length<500)break;start+=500;}return out;}
async function fetchBirthLabels(rpc){
 const all=[];
 for(let from=0;;from+=200){
  const rows=checkResult(await db.rpc(rpc).range(from,from+199))||[];
  all.push(...rows);
  if(rows.length<200)return all;
 }
}
async function fetchRosterLabels(){
 for(const rpc of ['list_member_identity_labels','list_member_birth_labels_with_age']){
  try{return await fetchBirthLabels(rpc);}
  catch(error){if(!['PGRST202','42883'].includes(error?.code))throw error;}
 }
 return fetchBirthLabels('list_member_birth_labels');
}
async function fetchMembersWithBirth(){
 const labelsRequest=fetchRosterLabels();
 const [people,labels]=await Promise.all([
  role==='admin'?fetchAdminMembers():fetchAll('profiles','id,display_name,class_name,email,created_at'),
  labelsRequest
 ]);
 const byId=new Map(labels.map(row=>[row.id,row]));
 return people.map(person=>({...person,birth_labels:byId.get(person.id)||null}));
}
async function refresh(){if(demo||!user)return;const userId=user.id;const result=await Promise.all([fetchAll('cases'),fetchAll('observations'),fetchAll('photos'),staff?fetchAll('teacher_reviews'):Promise.resolve([]),staff?fetchMembersWithBirth():Promise.resolve([]),fetchAll('case_service_progress')]);if(user?.id!==userId)return;[cases,obs,photos,reviews,members]=result;const progress=new Map(result[5].map(p=>[p.case_id,p]));cases.forEach(c=>{c.progress=progress.get(c.id)||null;});archivedCases=cases.filter(c=>c.deleted_at);cases=cases.filter(c=>!c.deleted_at);cases.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));loaded=true;}
function canManageRecord(c){return Boolean(c&&(demo||c.owner_id===user?.id||role==='admin'));}
function recordListTools(collection=false){return '<div class="section-head records-toolbar"><div><h2>'+(collection?'档案目录':'我的档案')+'</h2>'+(collection?'<small class="muted" id="collect-count"></small>':'')+'</div><a class="btn tiny secondary" href="#/trash">回收站'+(archivedCases.length?'（'+archivedCases.length+'）':'')+'</a></div><p class="small muted record-delete-hint">误填或测试档案可直接删除，误删可到回收站恢复。</p>';}
function recordSteps(activity){
 const descriptions=activity.stages.map(item=>{
  const status=item.status==='submitted'?'已提交':item.status==='draft'?'草稿待提交':item.photoCount?'已存照片':'待记录';
  return stageName$2(item.stage)+' '+status+(item.photoCount?'，照片 '+item.photoCount+' 张':'');
 });
 return '<div class="record-steps" role="img" aria-label="'+esc$5(descriptions.join('；'))+'">'+activity.stages.map((item,index)=>'<i class="'+(item.status==='submitted'?'done':item.status==='draft'||item.photoCount?'has-content':'')+'" title="'+esc$5(descriptions[index])+'"></i>').join('')+'</div><p class="record-activity">'+caseActivityText$2(activity).split(' · ').map(label=>'<span>'+esc$5(label)+'</span>').join(' ')+'</p>';
}
function recordRow(c){const items=obs.filter(o=>o.case_id===c.id),next=nextFollow$2(c,items);
 const age=birthBadges$1({age_years:ageFromBirthDate(c.birth_date)})||'<span class="list-age-unavailable">生日待补填</span>';
 return '<article class="record-card"><a class="record" href="#/case/'+esc$5(c.id)+'"><div class="record-avatar">'+esc$5(c.name.slice(0,1))+'</div><div class="grow"><h3>'+esc$5(c.name)+' '+age+' '+genderBadge$1(c.baseline?.gender)+' <span class="badge outline">'+(c.kind==='self'?'本人':'服务对象')+'</span></h3>'+birthSummary$1(c.birth_date,{compact:true})+'<p>'+esc$5(c.code)+' · '+esc$5(c.class_name||'未填班级')+'</p>'+recordSteps(caseStageActivity$2(c,items,photos))+'</div><div class="record-meta">'+(next?'<span class="badge '+(next.date<=today$3()?'gold':'outline')+'">'+(next.state==='paused'?'暂停·联系':next.state==='not_started'?'未开始·联系':next.continuing?'后续约定':next.date<=today$3()?'待跟进':'下次')+' '+dateText(next.date.slice(5))+'</span>':'<span class="badge">本阶段已记录</span>')+'<span>建档 '+dateText(c.created_on)+'</span></div><span class="arrow">›</span></a>'+(canManageRecord(c)?'<div class="record-actions"><small>建档人：'+esc$5(c.partner_name||'未填写')+'</small><button type="button" class="btn tiny danger-outline" data-delete-case="'+esc$5(c.id)+'" aria-label="删除档案：'+esc$5(c.name)+'">删除档案</button></div>':'')+'</article>';}
function recordMonth(c){return /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(c.created_on||'')?c.created_on.slice(0,7):'';}
function recordMonthLabel(month){return month.slice(0,4)+' 年 '+Number(month.slice(5))+' 月建档';}
function recordMonthFilter(list){
 const months=[...new Set(list.map(recordMonth).filter(Boolean))].sort().reverse();
 return '<select id="month-filter" aria-label="建档月份"><option value="">全部建档月份</option>'+months.map(month=>'<option value="'+month+'">'+recordMonthLabel(month)+'</option>').join('')+'</select>';
}
function dueFollowups(list){
 const date=today$3(),tasks=[];
 for(const c of list){
  const next=nextFollow$2(c,obs);
  if(next&&validDate$2(next.date)&&next.date<=date)tasks.push({c,next});
 }
 return tasks.sort((a,b)=>a.next.date.localeCompare(b.next.date));
}
function dueTaskRow({c,next}){
 const stage='d'+next.day;
 const title=next.day===1?'首次观察':stageName$2(stage)+'回访';
 const owned=demo||c.owner_id===user?.id;
 const draft=obs.some(o=>o.case_id===c.id&&o.stage===stage&&o.status==='draft');
 const action=next.continuing?'查看下次约定':(owned?(draft?'继续填写':'开始'):'查看')+title;
 const focus=next.continuing?'progress':'observation';
 const [year,month,day]=next.date.split('-').map(Number);
 const now=today$3();
 const date=next.date===now?'今天':(year!==Number(now.slice(0,4))?year+' 年 ':'')+month+' 月 '+day+' 日';
 return '<a class="due-task" href="#/case/'+esc$5(c.id)+'?stage='+stage+'&amp;focus='+focus+'">'+
  '<div class="due-task-person"><strong>'+esc$5(c.name)+'</strong><small>'+(c.code?esc$5(c.code)+' · ':'')+
  '约定 <time datetime="'+esc$5(next.date)+'">'+date+'</time></small></div>'+
  '<span class="due-task-action">'+esc$5(action)+'</span></a>';
}
function dueTaskRows(tasks,filtered=false){
 return tasks.length?tasks.map(dueTaskRow).join(''):
  '<p class="empty">'+(filtered?'没有符合条件的回访。':'目前没有到期的跟进。')+'</p>';
}
function dashboardFilters(list){
 return '<div class="filters records-filters"><input class="input" id="search" type="search" placeholder="搜索称呼、档案编号、班级" aria-label="搜索档案"><select id="kind-filter" aria-label="档案类型"><option value="">全部类型</option><option value="client">服务对象</option><option value="self">本人记录</option></select>'+recordMonthFilter(list)+'</div>';
}
function dueDashboard(){
 const tasks=dueFollowups(cases);
 return shell('<section class="due-queue" aria-labelledby="due-title"><header class="due-queue-heading">'+
  '<h1 id="due-title">待跟进</h1><p id="due-count" role="status">'+tasks.length+' 份已到约定日期</p>'+
  '</header>'+(tasks.length?'<details class="due-queue-filters"><summary>筛选档案</summary>'+
   dashboardFilters(tasks.map(({c})=>c))+'</details>':'')+
  '<div id="record-list" class="due-task-list" data-due="true">'+dueTaskRows(tasks)+'</div></section>','due');
}
function dashboard(due=false){
 if(due)return dueDashboard();
 if(isTeacher())return shell(managementHome({
  summary:summarize({cases,observations:obs,photos,reviews,members,userId:user?.id}),
  cases,profile,role,personalCount:ownCases().length
 },recordRow,icon));
 const dueCount=dueFollowups(cases).length;
 const days=cases.reduce((n,c)=>n+obs.filter(o=>o.case_id===c.id&&o.status==='submitted').length,0);
 const firstRecord='<div class="empty"><h3>开始第一份记录</h3><p>先建档，再按时间补充观察与照片。</p>'+
  '<a class="btn" href="#/new">新建档案</a></div>';
 return shell('<div class="page-heading"><div><div class="eyebrow">健康观察记录</div><h1>我的空间</h1>'+
  '<p>为自己，也为每一位服务对象。</p></div><a href="#/new" class="btn">'+icon('plus')+'为新会员建档</a></div>'+
  '<div class="stats"><div class="stat"><span>正在记录的档案</span><strong>'+cases.length+'</strong><small>份</small></div>'+
  '<div class="stat"><span>待跟进</span><strong>'+dueCount+'</strong><small>份</small></div>'+
  '<div class="stat"><span>已提交观察</span><strong>'+days+'</strong><small>次</small></div></div>'+
  '<a class="comparison-entry" href="#/comparisons"><div><span>照片 · 评分 · 连续跟进</span><strong>连续观察对照</strong>'+
  '<p>每份档案自动整理，随时回看每一次变化。</p></div><b>查看对照 ↗</b></a>'+
  recordListTools()+dashboardFilters(cases)+'<div id="record-list" class="record-list" data-due="false">'+
  (cases.length?cases.map(recordRow).join(''):firstRecord)+'</div>','home');
}
function newForm(c=null){
 const guide=(name,label)=>formGuideButton(name,label);
 const intakeField=(label,name,value,type,attrs)=>field(label,name,value,type,attrs,guide(name,label));
 const intakeArea=(label,name,value)=>area(label,name,value,'',guide(name,label));
 const intakeChoices=(label,name,value,options,settings)=>choiceGroup(label,name,value,options,{...settings,example:guide(name,label)});
 const kind=c?.kind||'client';
 const isSelf=kind==='self';
 const className=c?.class_name||profile.class_name||'';
 const recordKindFields=`<div class="grid2">
   ${select('为谁记录','kind',kind,[['client','为他人记录'],['self','为自己记录']],formGuideButton('kind','为谁记录','','first_form_kind'))}
   <div class="field" data-case-class${isSelf?'':' hidden'}>
     ${withFormGuide('<label class="label" for="class_name">班级 / 期次</label>',guide('class_name','班级 / 期次'))}
     <input class="input" id="class_name" name="class_name" value="${esc$5(className)}" maxlength="80"${isSelf?'':' disabled'}>
   </div>
 </div>`;
 const identity=caseIdentity$1(c||{}),b=c?.baseline||{},first=obs.find(o=>o.case_id===c?.id&&o.stage==='d1'),ratings=first?.data?.ratings||b.initialRatings;
 const scoreSummary=c?'<section class="paper-section"><h2>首次体感评分</h2>'+
  (ITEMS$3.some(([key])=>Number(ratings?.[key])>0)?firstScorePreview(ratings):'<p class="small muted">等待首次观察记录。</p>')+
  '<a class="btn secondary first-score-link" href="#/case/'+esc$5(c.id)+'?stage=d1">打开首次观察</a></section>':'';
 const age=ageFromBirthDate(identity.birth_date);
 const birthAndAge='<div>'+birthDateField(identity.birth_date)+guide('birth_date','出生年月日')+'<div class="case-age-field"><label class="label" for="case-age">年龄（周岁）</label><output id="case-age" for="birth-year birth-month birth-day" data-case-age>'+(age??'—')+'</output>'+guide('age','年龄（周岁）')+'</div></div>';
 return '<a class="back" href="#'+(c?'/case/'+c.id:'/home')+'">← 返回档案</a><div class="page-heading"><div><h1>'+(c?'客户基础信息':'首次建档')+'</h1><p>A-01 · 首次基础记录</p></div></div><form id="case-form" class="panel paper-intake" data-id="'+esc$5(c?.id||'')+'"><div id="form-error"></div><div id="matching-case-hint" class="notice matching-case" hidden></div>'+recordKindFields+'<section class="paper-section"><h2>一、客户基础信息</h2><div class="grid2">'+intakeField('客户姓名 / 称呼 <span class="gold">*</span>','name',c?.name||'','text','required maxlength="40" placeholder="可使用化名"')+intakeField('建档日期','created_on',c?.created_on||today$3(),'date','required')+birthAndAge+'<div>'+genderField$1(b.gender,'case')+guide('gender','性别')+'</div>'+intakeField('手机号 <span class="gold">必填</span>','phone',identity.phone,'tel','required maxlength="24" autocomplete="tel" inputmode="tel" placeholder="大陆 11 位手机号；其他地区加国际区号"')+'<details class="case-birth-preview"><summary>查看出生日期与星座</summary>'+birthSummary$1(identity.birth_date)+'</details>'+intakeField('其他联系方式（选填）','contact',c?.contact||'','text','maxlength="80" placeholder="微信或其他联系方式"')+intakeField('服务伙伴','partner_name',c?.partner_name||profile.display_name||'','text','maxlength="60"')+intakeField('服务编号','service_code',c?.code||'保存后自动生成','text','readonly aria-readonly="true"')+'</div>'+intakeChoices('建档记录 <span class="gold">*</span>','consent_record',c?.consent_record?'同意':'',['同意','不同意'],{required:true})+'<p class="small muted">先征得本人同意，再建立记录。负责学员及何华清老师可查看，用于本次观察与跟进。</p></section><section class="paper-section"><h2>二、服务需求与当前困扰</h2><div class="field">'+withFormGuide('<span class="label">本次服务需求（可多选）</span>',guide('needs','本次服务需求'))+checks('needs',b.needs,NEEDS$2)+'</div><div class="field">'+withFormGuide('<span class="label">当下体感（可多选）</span>',guide('feelings','当下体感'))+checks('feelings',b.feelings,FEELINGS$2)+'</div>'+intakeArea('最希望改善','wish',b.wish)+intakeArea('目前具体怎样','detail',b.detail)+intakeArea('客户补充（选填）','extra',b.extra)+'</section><section class="paper-section"><h2>三、使用前了解</h2>'+intakeArea('过敏情况','allergy',b.allergy)+intakeArea('在用药 / 产品','meds',b.meds)+intakeChoices('拍摄与保存','consent_photo',c?(c.consent_photo?'同意':'不同意'):'',['同意','不同意'])+'<p class="small muted">不同意照片保存时，仍可填写文字记录。</p></section>'+scoreSummary+'<section class="paper-section consent-extra"><h3>教学案例授权（选填）</h3>'+checkbox('consent_teaching','同意将去除个人标识的记录用于教学案例。',c?.consent_teaching,'独立选择，默认不同意；之后可以在档案中撤回。',guide('consent_teaching','教学案例授权'))+'</section><p class="small muted">用于学习与状态观察，不作为诊断或疗效证明。</p><button class="btn full" type="submit">'+(c?'保存基本信息':'保存并进入首次观察')+'</button></form>';
}
async function saveCase(form){
 const f=new FormData(form),id=form.dataset.id,c=cases.find(x=>x.id===id);
 if(f.get('consent_record')!=='同意')throw Error('请先征得本人同意，并勾选建档授权。');
 const identity=normalizeIdentity$1({birth_date:f.get('birth_date'),phone:f.get('phone')});
 const kind=f.get('kind');
 // Keep the existing class on a client record when the field is hidden.
 const className=kind==='self'?(f.get('class_name')??''):(c?.class_name??'');
 const payload={
  ...identity,kind,name:String(f.get('name')).trim(),created_on:f.get('created_on'),
  class_name:className,partner_name:f.get('partner_name'),contact:f.get('contact'),
  consent_record:true,consent_photo:f.get('consent_photo')==='同意',consent_teaching:f.has('consent_teaching'),
  baseline:{
   ...c?.baseline,
   ...(f.has('gender')?{gender:normalizeGender$1(f.get('gender'))||null}:{}),
   needs:f.getAll('needs'),feelings:f.getAll('feelings'),wish:f.get('wish'),detail:f.get('detail'),
   allergy:f.get('allergy'),meds:f.get('meds'),extra:f.get('extra')
  }
 };
 if(!payload.name)throw Error('请填写姓名或称呼。');if(demo){if(c)Object.assign(c,payload,{version:c.version+1});else {payload.id='demo-'+requestUUID();payload.code='A'+Math.random().toString(36).slice(2,9).toUpperCase();payload.owner_id='demo';payload.version=1;cases.unshift(payload);}}else if(c){checkResult(await db.from('cases').update({...payload,version:c.version+1}).eq('id',id).eq('version',c.version).select().single());}else {Object.assign(payload,checkResult(await db.from('cases').insert(payload).select().single()));}dirty=false;await refresh();notify(demo?'体验档案已保留在当前页面':'档案已保存到云端');activeStage='d1';go('/case/'+(id||payload.id));}
function ratingControls(r={},example=()=> ''){
 return '<div class="ratings">'+ITEMS$3.map(([k,l])=>'<div class="rating-row">'+
  (example('rating_'+k,l+'评分',l)||'<span>'+l+'</span>')+'<div class="rating-buttons" role="group" aria-label="'+l+'评分">'+[1,2,3,4,5,0].map(n=>'<button type="button" data-rating="'+k+'" data-value="'+n+'" class="'+((r[k]||0)===n?'selected':'')+'" aria-pressed="'+((r[k]||0)===n)+'">'+(n||'未评')+'</button>').join('')+'<input type="hidden" name="rating_'+k+'" value="'+(r[k]||0)+'"></div></div>').join('')+'</div>';}
function productsHTML(rows=[],scope='actual',showExamples=false){
 const prefix=scope==='plan'?'plan_product_':'product_',plan=scope==='plan';
 return '<div id="'+(plan?'plan-product-rows':'product-rows')+'">'+rows.map((source,i)=>{
 const p=productWithPlanTime(source,scope),template=productTemplate(p.name),fixed=plan&&template,legacy=fixed&&p.unit!==fixed.unit;
 const element=fixed?' data-plan-element="'+esc$5(fixed.element)+'"':'';
 const example=(key,label)=>showExamples?formGuideButton(prefix+key+'_'+i,p.name+' · '+label):'';
 return '<section class="product-row paper-product" data-index="'+i+'" data-product-scope="'+scope+'"'+element+'><div class="paper-product-heading"><h4>'+esc$5(p.name)+'</h4>'+(template?'<span class="'+(template.element==='火·必用'?'small':'paper-element')+'">'+esc$5(productElementLabel(p))+(fixed?.element==='调和'?' · 可选':'')+'</span>':'')+(!fixed?'<button type="button" class="text-btn" data-remove-product="'+i+'" data-scope="'+scope+'">移除此项</button>':'')+'</div><input type="hidden" name="'+prefix+'index" value="'+i+'"><input type="hidden" name="'+prefix+'name_'+i+'" value="'+esc$5(p.name)+'">'+choiceGroup(plan?'使用安排':'使用状态',prefix+'status_'+i,p.useStatus||(p.unused?(plan?'不安排':'未使用'):(plan?'待填写':'待核对')),plan?['待填写','拟用',['不安排','未用']]:['待核对','已使用','未使用','已填写'],{example:example('status','使用安排')})+'<div class="record-select-grid">'+field(plan?'使用时间':'实际使用时间',prefix+'time_'+i,p.time||'','text','maxlength="80"',example('time','使用时间'))+field('单位',prefix+'unit_'+i,p.unit||'','text',fixed?'readonly aria-readonly="true"':'maxlength="20" placeholder="例如：袋、粒"',example('unit','单位'))+field('每次量',prefix+'amount_'+i,p.amount||'','text','maxlength="30"',example('amount','每次量'))+field('每日次数',prefix+'times_'+i,p.perDay||'','text','maxlength="20"',example('times','每日次数'))+'</div>'+(legacy?'<p class="small muted">原记录单位 '+esc$5(p.unit)+' · 原表单位 '+esc$5(fixed.unit)+'。</p>':'')+'<details class="product-note"><summary>补充说明</summary>'+area('本项说明',prefix+'note_'+i,p.note,'按实际安排填写。',example('note','本项说明'))+'</details></section>';
 }).join('')+'</div>';
}
function readProducts(form,scope='actual',snapshot){return readProductRows(snapshot||new FormData(form),scope);}
function stageForm(c,stage){
 const original=obs.find(x=>x.case_id===c.id&&x.stage===stage),self=projectedSelf(original,selfResponses,c.id,stage);let o=original;if(self)o={...o,actual_date:o?.actual_date||self.actual_date,data:{...o?.data,ratings:self.ratings,quote:self.quote,clientSelfId:self.id}};if(stage==='d1'&&!o?.data?.ratings&&c.baseline?.initialRatings)o={...o,data:{...o?.data,ratings:{...c.baseline.initialRatings}}};
 const earlier=obs.filter(x=>x.case_id===c.id&&x.status==='submitted'&&Number(x.stage.slice(1))<Number(stage.slice(1))).sort((a,b)=>Number(b.stage.slice(1))-Number(a.stage.slice(1)))[0];
 if(!o?.data?.actions&&earlier?.data?.actions){o={...o,data:{...o?.data,actions:Object.fromEntries(FOUR_ACTIONS.map(([k])=>[k,{...earlier.data.actions[k],status:'未核对',feedback:''}]))}};}
 draftProducts=o?.data?.products||[];
 draftPlanProducts=paperPlanRows(o?.data?.plan?.products||[]);
 o={...o,data:{...o?.data,plan:{...o?.data?.plan,products:draftPlanProducts}}};
 const isOwner=demo||c.owner_id===user?.id;
 const selfPanelHTML=stage==='d3'?selfPanel(c,stage,selfResponses,obs,{owner:isOwner,error:selfLoadError,demo}):'';
 return renderStageForm(c,original?o:{...o,id:null},stage,{profile,demo,isOwner,previous:earlier,selfPanelHTML,observations:obs,weekReviewHTML:weekReviewMarkup(c,stage,obs,photos,photoURL,{owner:isOwner}),photoNumbers:photos.filter(p=>p.case_id===c.id&&p.stage===stage).map(p=>p.file_no),uploadHTML:photoBatchMarkup(c,stage),photosHTML:photos.filter(p=>p.case_id===c.id&&p.stage===stage).map(photoThumb).join('')},{field,area,select,checkbox,ratingControls:self?()=>selfRatings(self.ratings):ratingControls,productsHTML,icon}).replace('<form id="observation-form"','<form data-client-self-id="'+esc$5(self?.id||'')+'" id="observation-form"');
}
function photoThumb(p){
 const alt=stageName$2(p.stage)+' '+p.taken_on;
 return '<div class="photo-thumb">'+savedPhotoPreview(p,photoURL,alt,{lazy:false})+'<span class="photo-saved">✓ '+(demo?'已添加':'已保存')+'</span><small>'+dateText(p.taken_on)+' · '+esc$5(p.file_no)+'</small>'+((demo||currentCase?.owner_id===user?.id)?'<button type="button" data-delete-photo="'+esc$5(p.id)+'" aria-label="删除此照片">×</button>':'')+'</div>';
}
async function signPhotos(list){
 if(demo||!user)return;
 const paths=[...new Set(list.map(photo=>photo.storage_path).filter(Boolean))];
 if(!paths.length)return;
 const client=db,viewer=user.id;
 const result=await client.storage.from('case-photos').createSignedUrls(paths,120);
 if(user?.id!==viewer||db!==client||demo)return;
 paths.forEach(path=>signed.delete(path));
 checkResult(result)?.forEach(item=>{if(item.signedUrl&&paths.includes(item.path))signed.set(item.path,item.signedUrl);});
}
function photoURL(p){
 if(!p)return '';
 const preview=photoBatches.get(p.case_id+':'+p.stage)?.items.find(item=>item.status==='success'&&item.saved?.id===p.id)?.preview;
 return p.url||signed.get(p.storage_path)||preview||'';
}
root.addEventListener('error',event=>{
 const image=event.target,container=image instanceof HTMLImageElement?image.closest('.saved-photo-preview'):null;
 if(container)container.innerHTML=photoPreviewBody('',container.dataset.photoAlt,{retry:container.hasAttribute('data-preview-retry')});
},true);
async function retryPhotoPreview(button){
 const container=button.closest('.saved-photo-preview'),viewer=user?.id,caseId=currentCase?.id;
 const photo=photos.find(item=>item.id===container?.dataset.savedPhoto&&item.case_id===caseId);
 if(!photo||button.disabled)return;
 button.disabled=true;
 button.textContent='正在载入…';
 try{
  await signPhotos([photo]);
  if(!container.isConnected||user?.id!==viewer||currentCase?.id!==caseId)return;
  const url=photoURL(photo);
  if(url){
   for(const slot of root.querySelectorAll('.saved-photo-preview[data-preview-retry]')){
    if(slot.dataset.savedPhoto===photo.id&&!slot.querySelector('img'))slot.innerHTML=photoPreviewBody(url,slot.dataset.photoAlt,{lazy:false});
   }
   return;
  }
 }catch{}
 if(button.isConnected){button.disabled=false;button.textContent='重试预览';notify('照片有保存记录，预览暂未载入。');}
}
function photoBatchMarkup(c,stage){
 const record=obs.find(item=>item.case_id===c.id&&item.stage===stage);
 const receiptHref=record?.id?'#/case/'+encodeURIComponent(c.id)+'/compare?visit='+encodeURIComponent(record.id):'';
 return renderUploadFeedback(photoBatches.get(photoBatchKey(c,stage)),{demo,receiptHref});
}
function updateCaseActivity(){
 if(!currentCase)return;
 const status=root.querySelector('#case-activity-status'),rail=root.querySelector('.case-stage-rail');
 if(status)status.textContent=caseActivityText$2(caseStageActivity$2(currentCase,obs,photos));
 if(rail)rail.innerHTML=stageButtons(currentCase,obs,selfResponses,activeStage,photos);
}
function comparison(c){return comparisonDetail(c,caseTimeline(c.id,obs,photos),photoURL,trend(obs.filter(o=>o.case_id===c.id)),new URLSearchParams(cleanHash().split('?')[1]||'').get('visit'));}
function comparisonsPage(){return shell('<div class="page-heading"><div><div class="eyebrow">OBSERVE · COMPARE · FOLLOW UP</div><h1>连续观察对照</h1><p>每份档案的照片、评分与跟进，集中在这里。</p></div><a class="btn secondary" href="#/home">返回档案</a></div><label class="comparison-search">查找档案<input type="search" class="input" id="comparison-search" placeholder="姓名、编号、班级或记录人"></label><div class="comparison-card-grid">'+comparisonCards(cases,obs,photos,photoURL)+'</div><div id="comparison-empty" class="empty" '+(cases.length?'hidden':'')+'><h3>'+(cases.length?'没有匹配的档案':'先建立一份档案')+'</h3><p>'+(cases.length?'试试姓名或档案编号。':'每次保存观察后，照片与评分自动形成对照。')+'</p>'+(!cases.length?'<a class="btn" href="#/new">为新会员建档</a>':'')+'</div>','comparisons');}
function filterComparisons(){const q=document.querySelector('#comparison-search').value.trim().toLowerCase();let count=0;document.querySelectorAll('[data-comparison-search]').forEach(card=>{card.hidden=!card.dataset.comparisonSearch.includes(q);if(!card.hidden)count++;});document.querySelector('#comparison-empty').hidden=count>0;}
function updateObservationProgress(){syncFormDirty();const form=document.querySelector('#observation-form');if(!form)return;const count=[...form.querySelectorAll('input[name^="rating_"]')].filter(i=>Number(i.value)>0).length;const progress=document.querySelector('#observation-progress');if(progress)progress.textContent='已评 '+count+' / 5 项';updateSaveState();}
function matchingCaseHint(){const form=document.querySelector('#case-form'),hint=document.querySelector('#matching-case-hint');if(!form||!hint)return;const name=form.elements.name.value.trim();const matches=name?cases.filter(c=>c.id!==form.dataset.id&&c.name.trim()===name&&(demo||c.owner_id===user?.id)):[];hint.innerHTML=matches.length?'<strong>您已有同名称档案</strong><p>如果是同一位服务对象，请继续原档案，保留连续记录；同名的不同人仍可分别建档。</p>'+matches.map(c=>'<a href="#/case/'+esc$5(c.id)+'">'+esc$5(c.code)+' · '+esc$5(c.name)+' · '+dateText(c.created_on)+' ↗</a>').join(''):'';hint.hidden=!matches.length;}
function centerActiveStage(){const rail=document.querySelector('.case-stage-rail'),selected=rail?.querySelector('.active');if(rail&&selected){const r=rail.getBoundingClientRect(),b=selected.getBoundingClientRect();rail.scrollLeft+=b.left-r.left-(rail.clientWidth-b.width)/2;}}
window.addEventListener('resize',centerActiveStage);
function caseHeading(c,items,owned){
 const age=ageFromBirthDate(c.birth_date);
 const ageMeta=age===null?'':'<span class="case-record-age">年龄 <span>'+age+' 周岁</span></span>';
 const gender=genderLabel$1(c.baseline?.gender);
 const genderMeta='<span class="case-record-gender">性别 <span>'+(gender||'待填')+'</span></span>';
 const actions=(!demo?'<a class="btn tiny secondary" href="./numbers/#case/'+encodeURIComponent(c.id)+'">数字性格</a>':'')+(owned?journeyEntry(c):'')+((owned||role==='admin')?'<details class="case-more"><summary aria-label="档案更多操作">更多 ···</summary><div class="case-more-menu"><button class="btn tiny danger-outline case-delete" data-action="archive-case">删除档案</button></div></details>':'');
 return '<div class="case-topbar"><a class="back case-back" href="#'+(recordListRoute||(owned?'/clients':'/records'))+'">← '+(recordListRoute.startsWith('/member/')?'返回学员后台':recordListRoute==='/due'?'返回待跟进':'返回档案')+'</a><div class="case-top-actions">'+actions+'</div></div><div class="page-heading case-details-heading"><div class="case-heading-main"><div class="case-title-row"><h1>'+esc$5(c.name)+'</h1><span class="badge outline">'+(c.kind==='self'?'本人记录':'服务对象')+'</span></div><div class="kicker">'+esc$5(c.code)+' · '+esc$5(c.class_name||'观察档案')+'</div><p class="record-activity" id="case-activity-status" role="status">'+esc$5(caseActivityText$2(caseStageActivity$2(c,items,photos)))+'</p><div class="case-record-meta"><span>建档 <time>'+dateText(c.created_on)+'</time></span><span>记录人 <span>'+esc$5(c.partner_name||'未填写')+'</span></span>'+ageMeta+genderMeta+'</div>'+(c.birth_date?'<details class="case-birth-preview case-identity-preview"><summary>出生日期与星座</summary><div class="case-identity-tags">'+birthSummary$1(c.birth_date,{compact:true})+'</div></details>':'')+'</div></div>';
}
function detailsPage(c,tab='record'){const items=obs.filter(o=>o.case_id===c.id),owned=demo||c.owner_id===user?.id;return shell(caseHeading(c,items,owned)+'<div class="tabs case-tabs" style="--case-tab-count:'+(isTeacher()?6:5)+'">'+[['record','观察记录'],['self','客户自评'],['plans','产品方案'],['compare','连续对照'],['info','基本信息'],...(isTeacher()?[['review','老师整理']]:[])].map(([k,l])=>'<button data-tab="'+k+'" class="'+(k===tab?'active':'')+'">'+l+'</button>').join('')+'</div>'+(tab==='record'?progressPanel(c,obs,{owner:owned})+cleanupControls(c,obs,activeStage,!demo&&canManageRecord(c))+stageRail(c,obs,selfResponses,activeStage,photos,{collapsed:collapsedStages.get(c.id)??c.progress?.history?.at(-1)?.action==='rollback'})+(activeStage==='d3'?'':selfPanel(c,activeStage,selfResponses,obs,{owner:owned,error:selfLoadError,demo}))+stageForm(c,activeStage):tab==='self'?progressPanel(c,obs,{owner:owned})+selfOverview(c,selfResponses,obs,{owner:owned,error:selfLoadError}):tab==='plans'?plansPage(c,obs,{selected:new URLSearchParams(cleanHash().split('?')[1]||'').get('version'),stage:new URLSearchParams(cleanHash().split('?')[1]||'').get('stage'),owned,demo}):tab==='compare'?progressPanel(c,obs,{owner:owned})+comparison(c):tab==='review'?reviewForm(c):'<div class="panel"><h2>档案与授权</h2><dl><dt class="small muted">建档类型</dt><dd>'+esc$5(c.kind==='self'?'本人记录':'服务对象')+'</dd><dt class="small muted">出生年月日</dt><dd>'+(c.birth_date?birthSummary$1(c.birth_date):'待补填')+'</dd><dt class="small muted">手机号</dt><dd>'+esc$5(caseIdentity$1(c).phone||'待补填')+'</dd><dt class="small muted">其他联系方式</dt><dd>'+esc$5(c.contact||'未填写')+'</dd><dt class="small muted">拍照保存</dt><dd>'+(c.consent_photo?'已同意':'未同意')+'</dd><dt class="small muted">匿名教学案例</dt><dd>'+(c.consent_teaching?'已同意，可撤回':'未同意')+'</dd></dl><div class="divider"></div><h3>首次需求</h3><p class="small">'+esc$5((c.baseline?.needs||[]).join('、')||'未填写')+'</p><p class="small">'+esc$5(c.baseline?.wish||'未填写')+'</p><dl class="baseline-details">'+[['当下体感',(c.baseline?.feelings||[]).join('、')],['目前具体怎样',c.baseline?.detail],['过敏情况',c.baseline?.allergy],['在用药 / 产品',c.baseline?.meds],['本人补充',c.baseline?.extra]].map(([label,value])=>'<dt>'+label+'</dt><dd>'+esc$5(value||'未填写')+'</dd>').join('')+'</dl><p class="small muted">学生只可查看自己负责的档案，老师可查看本人已同意采集的记录。</p>'+(owned?'<div class="stack mt"><a class="btn secondary" href="#/edit/'+esc$5(c.id)+'">编辑信息与授权</a>'+(c.consent_teaching?'<button class="text-btn" data-action="revoke">撤回教学案例授权</button>':'')+'<button class="btn tiny danger-outline case-delete" data-action="archive-case">删除档案</button></div>':'')+'</div>'),recordListRoute?.startsWith('/clients')||owned?'clients':'records');}
function reviewForm(c){const r=reviews.find(x=>x.case_id===c.id)||{};return '<form id="review-form" class="panel"><div id="form-error"></div><h2>保留原记录，单独做整理</h2><p class="small muted">老师评语不会改写学生的观察原文。</p>'+select('整理状态','org_status',r.org_status||'pending',[['pending','待整理'],['organized','已整理']],formGuideButton('org_status','整理状态'))+field('主题标签（以逗号分隔）','tags',(r.tags||[]).join('，'),'text','maxlength="200" placeholder="例如：作息记录、连续观察"',formGuideButton('tags','主题标签'))+area('老师评语','comment',r.comment,'',formGuideButton('comment','老师评语'))+'<button class="btn" type="submit">保存整理</button><div class="divider"></div>'+(canTeach$2(c)?'<h3>已获独立教学授权</h3><p class="small muted">导出的案例默认只含匿名编号、日期与五项评分，不含姓名、电话、原始自由文本或照片。</p><button class="btn secondary" type="button" data-action="case-export">生成匿名案例页</button>':'<div class="well"><p>本人尚未同意教学案例使用。本档案不会纳入教学案例库。</p></div>')+'</form>';}
function collection(library=false){
 if(!isTeacher())return shell(errBox('此页面仅供管理账号使用。'));
 const classes=[...new Set(cases.map(c=>c.class_name).filter(Boolean))];
 const owners=[...new Set([...members.map(m=>m.id),...cases.map(c=>c.owner_id),new URLSearchParams(cleanHash().split('?')[1]||'').get('owner')].filter(Boolean))].map(id=>({id,name:members.find(m=>m.id===id)?.display_name||cases.find(c=>c.owner_id===id)?.partner_name||'未填写姓名'}));
 const parameters=new URLSearchParams(cleanHash().split('?')[1]||''),owner=parameters.get('owner')||'',consent=library?'yes':parameters.get('consent')||'';
 return shell('<div class="page-heading"><div><div class="eyebrow">'+(library?'TEACHING LIBRARY':'RECORD COLLECTION')+'</div><h1>'+(library?'教学案例库':'全部档案与汇总')+'</h1><p>'+(library?'仅展示已同意匿名教学的档案，可进入记录整理笔记。':'按学员、班级与日期查看，导出当前筛选结果。')+'</p></div><button class="btn secondary" data-action="csv-export">'+icon('export')+'导出</button></div>'+(library?'':archiveSwitch('all'))+'<div class="filters"><input class="input" id="collect-search" aria-label="搜索全部档案" placeholder="搜索姓名、编号"><select id="class-filter" aria-label="按班级筛选"><option value="">全部班级</option>'+classes.map(c=>'<option>'+esc$5(c)+'</option>').join('')+'</select><select id="student-filter" aria-label="按记录学员筛选"><option value="">全部学员</option>'+owners.map(m=>'<option value="'+esc$5(m.id)+'"'+(owner===m.id?' selected':'')+'>'+esc$5(m.name)+(m.id===user?.id?'（我）':'')+'</option>').join('')+'</select><select id="consent-filter" aria-label="案例授权筛选" '+(library?'disabled':'')+'>'+[['','全部记录'],['yes','已授权教学案例'],['no','未授权教学案例'],['delete','删除申请']].map(([v,l])=>'<option value="'+v+'"'+(v===consent?' selected':'')+'>'+l+'</option>').join('')+'</select><select id="stage-filter" aria-label="观察阶段筛选"><option value="">全部阶段</option>'+[...new Set(cases.flatMap(c=>stageDays$2(c,obs)))].sort((a,b)=>a-b).map(n=>'<option value="d'+n+'">已提交第'+n+'天</option>').join('')+'</select></div><div class="grid2"><div class="field"><label class="label" for="date-start">建档起始日期</label><input class="input" type="date" id="date-start"></div><div class="field"><label class="label" for="date-end">建档截止日期</label><input class="input" type="date" id="date-end"></div></div>'+recordListTools(true)+'<div id="collect-list" class="record-list"></div>',library?'library':cleanHash().startsWith('/records')?'records':'collect');
}
function studentsPage(){
 if(!isTeacher())return shell(errBox('此页面仅供管理账号使用。'));
 return shell('<div class="toplinks"><a class="btn secondary tiny" href="./numbers/#permissions">数字性格权限</a></div><div class="page-heading"><div><div class="eyebrow">PEOPLE & RECORDS</div><h1>学员列表</h1><p>'+(role==='admin'?'点击学员姓名，查看个人资料、数字性格与服务档案。':'查看注册学员与建档情况，进入每个人的档案。')+'</p></div><button class="btn secondary" data-action="refresh-workspace">刷新</button></div><div class="filters"><input id="member-search" class="input" type="search" aria-label="搜索学员" placeholder="搜索姓名、邮箱、班级"><select id="member-state" aria-label="筛选学员"><option value="">全部学员</option><option value="active">已建立档案</option><option value="empty">尚未建档</option><option value="duplicate">有同名账号</option>'+(role==='admin'?'<option value="not-signed-in">尚未登录</option>':'')+'</select></div><p id="member-count" class="small muted"></p><div id="member-list" class="member-grid"></div>','students');
}
function filterMembers(){
 const q=(document.querySelector('#member-search')?.value||'').trim().toLowerCase(),state=document.querySelector('#member-state')?.value||'',duplicates=duplicateNames(members);
 const list=memberSummaries(members,cases,obs,photos,user?.id).filter(m=>(!q||[m.display_name,m.email,m.class_name].join(' ').toLowerCase().includes(q))&&(state!=='active'||m.recordCount>0)&&(state!=='empty'||!m.recordCount)&&(state!=='duplicate'||duplicates.has((m.display_name||'').trim()))&&(state!=='not-signed-in'||!m.last_sign_in_at));
 document.querySelector('#member-count').textContent=list.length+' 位学员（不含您本人）';
 document.querySelector('#member-list').innerHTML=list.length?list.map(m=>memberCard(m,{admin:role==='admin'&&!demo,duplicate:duplicates.has((m.display_name||'').trim())})).join(''):'<div class="empty panel"><h3>暂无符合条件的学员</h3><p>新会员注册后，会在这里显示。</p></div>';
}
function filteredCollection(){const val=id=>document.getElementById(id)?.value||'';return archiveFilter(cases,obs,{query:val('collect-search'),className:val('class-filter'),ownerId:val('student-filter'),start:val('date-start'),end:val('date-end'),consent:val('consent-filter'),stage:val('stage-filter')});}
function browserHint(){return '<aside class="browser-hint" aria-label="浏览器使用建议"><div><strong>建议在手机浏览器中打开</strong><span>登录与照片上传更顺畅。</span></div><button type="button" class="text-btn" data-action="copy-browser-link">复制网址</button></aside>';}
async function copyBrowserLink(button){
 const url=new URL('./#/auth',new URL("/zhongyi/aform/app.js?v=20261201-form-guide-1",import.meta.url).href).href;
 try{if(!navigator.clipboard?.writeText)throw Error('clipboard unavailable');await navigator.clipboard.writeText(url);button.textContent='已复制';notify('网址已复制，请粘贴到手机浏览器打开。');setTimeout(()=>{if(button.isConnected)button.textContent='复制网址';},2500);}
 catch{dialog('<h2>在手机浏览器中打开</h2><p class="small muted">长按下方网址复制，再粘贴到手机浏览器地址栏。</p><label class="label" for="browser-entry-url">登录网址</label><input class="input" id="browser-entry-url" readonly value="'+url+'"><div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">关闭</button></div>');}
}
function authPage(){
  const signup=authMode==='signup',forgot=authMode==='forgot',setup=authMode==='setup';
  const title=setup?'设置您的登录密码':forgot?'找回登录密码':signup?'注册全站账号':'登录健康档案';
  const passwordAttributes=setup||signup?'required minlength="6" autocomplete="new-password" placeholder="至少6位，数字或字母均可"':'required autocomplete="current-password" placeholder="请输入密码"';
  const intro=signup?'网站账号与上医健康管理服务表通用。注册后直接登录，邮箱验证和详细资料可以稍后在个人页完成。':setup?'设置密码后，即可进入自己的健康档案。':forgot?'填写注册时使用的邮箱，我们会发送重设密码的邮件。':'填写邮箱和密码，继续记录。';
  const tabs=!forgot&&!setup?'<div class="auth-tabs" role="tablist" aria-label="账号入口"><button type="button" role="tab" aria-selected="'+(!signup)+'" data-auth="login">已有账号</button><button type="button" role="tab" aria-selected="'+signup+'" data-auth="signup">新用户注册</button></div>':'';
  return '<div class="wrap"><header class="site-head"><a href="#/">'+brand+'</a><a class="text-btn" href="#/">档案入口</a></header><div class="auth-shell"><div class="panel auth-panel"><h1>'+title+'</h1><p class="small muted">'+intro+'</p>'+tabs+(!live()?'<div class="notice mb">当前为公开体验版，登录注册与云端保存尚未开通。可直接体验下方两种视角，无需填写真实账号。</div>':'')+'<form id="auth-form">'+(authMessage?'<div class="notice mb">'+esc$5(authMessage)+'</div>':'')+'<div id="form-error"></div>'+(signup?signupFields('archive-signup'):'')+field('邮箱','email',setup?user?.email||'':'','email','required autocomplete="email" '+(setup?'readonly':'placeholder="能接收邮件的邮箱"'))+(!forgot?field(setup||signup?'设置密码':'密码','password','','password',passwordAttributes):'')+(setup||signup?field('再次输入密码','confirm_password','','password','required minlength="6" autocomplete="new-password"'):'')+'<button class="btn full" type="submit" '+(!live()?'disabled':'')+'>'+(setup?'保存密码并进入档案':forgot?'发送重设邮件':signup?'注册账号':'登录并进入档案')+'</button></form><div class="row between mt"><span class="small muted">与网站共用账号，无需重复注册。</span>'+(!signup&&!setup?'<button class="text-btn" data-auth="'+(forgot?'login':'forgot')+'">'+(forgot?'返回登录':'忘记密码')+'</button>':'')+'</div>'+(!live()?'<div class="divider"></div><div class="stack"><button class="btn secondary full" data-action="student-demo">体验学员建档与舌象上传</button></div>':'')+'<p class="small"><a href="../../account/verify/">已有验证邮件？在这里完成验证</a></p><details class="login-help"><summary>登录或上传遇到问题？</summary>'+browserHint()+'<p class="small muted">请使用注册时的邮箱。忘记密码时，可以通过邮箱重新设置。</p></details><p class="auth-reading-note">只想阅读？点顶部“返回完整首页”，无需登录。</p></div></div>'+footer()+'</div>';
}
function accountPage(){return shell('<div class="page-heading"><div><div class="eyebrow">ACCOUNT & ACCESS</div><h1>我的账号</h1><p>让每一份记录，都能找到负责的人。</p></div><a class="btn" href="#/new">'+icon('plus')+'为新会员建档</a></div>'+(!demo&&!sessionPersistence()?'<p class="notice">'+esc$5(temporarySessionNotice)+'</p>':'')+'<section id="aform-email-status" class="email-status" aria-label="邮箱验证"></section><form id="profile-form" data-user-id="'+esc$5(user?.id||'')+'" class="panel"><div id="form-error"></div>'+'<p class="profile-note">与网站账号共用，在任一入口修改都会同步。</p>'+(profile.profile_version!==2?'<p class="profile-notice">请补全真实姓名、出生年月日、手机号，并核对学习情况。</p>':'')+profileFields(profile,'archive-account')+'<p class="small muted">账号身份：'+(demo?'体验账号':roleName(role))+'<br>邮箱：'+esc$5(demo?'未使用真实账号':user?.email||'')+'</p><button type="submit" class="btn">保存资料</button><div class="divider"></div><h3>记录属于谁</h3><p class="small muted">学员仅可查看自己建立的档案；经本人同意后，老师统一采集和查看。教学案例授权独立设置，可以在档案中撤回。</p><div class="account-links"><a class="small" href="../../account/">网站账号与阅读设置 ↗</a><a class="small" href="#/privacy">查看记录与隐私说明 ↗</a><a class="btn secondary tiny" href="#/trash">档案回收站 ↗</a></div><div class="divider"></div><button class="btn secondary" type="button" data-action="'+(demo?'exit-demo':'logout')+'">'+(demo?'退出体验':'退出登录')+'</button></form>','account');}
function privacy(){return '<div class="wrap"><header class="site-head"><a href="#/">'+brand+'</a><a href="#/" class="text-btn">档案入口</a></header><article class="legal"><h1>记录与隐私</h1><p>本网站用于古中医阴阳五行舌课程的学习、状态观察与服务跟进。照片和评分不会自动形成诊断、用量建议或疗效结论。</p><h2>账号个人资料</h2><p>网站账号与上医健康管理服务表共用同一个账号和个人资料。注册及修改资料必须填写真实姓名、出生年月日和手机号；所在地选填，仅需省、市或地区。参加过学习的，请如实填写期数。您可在任一入口的“我的账号”中修改。姓名与学习期数供原有授权管理人员识别和跟进；出生年月日、手机号与所在地保存在本人账号资料中，不加入公开页面或匿名统计。星座用作资料参考。数字性格的完整三角形与特征仅向何华清本人及其单独开通的账号提供；被开通账号仍仅可查看原本有权访问的客户，可随时关闭授权。客户自评与分享链接不包含此功能。</p><h2>先获得同意，再建档</h2><p>学员为别人记录时，应先说明采集项目、用途与查看范围。姓名可用称呼或化名，出生年月日和手机号必填，其他联系方式选填。客户资料仅在已有授权范围内供记录与跟进使用，不会出现在客户自评链接或匿名教学导出中。不采集身份证号或家庭住址。</p><h2>谁可以进入与查看</h2><p>免费电子书无需注册。建档采用注册登录：负责记录的学员与获授权的老师可以查看对应档案，其他学员不能查看；照片使用私有存储与限时访问链接。请以当前页面显示的版本状态为准。</p><h2>本人记录页与分享</h2><p>本人记录页由负责学员征得本人同意后开启，展示确认时的服务节点记录。本人入口仅交给本人，可查看记录并管理分享；请勿把本人管理入口转发给他人。本人可逐项选择文字、评分和照片，预览后生成独立只读分享链接。拿到分享链接的人可查看与继续转发；链接可设置有效期并提前关闭。新增记录不会自动加入已分享页面，需要再次确认。手机号、生日、内部教学笔记不进入分享页；照片仅保存经过选择的预览副本，原照片仍按原权限保存。关闭分享不影响原始档案，也不能收回别人已经保存的副本。</p><h2>案例授权单独选择</h2><p>建立档案、保存照片、匿名教学案例是分开的授权。教学案例默认不同意，可以在档案中撤回。公开分享案例前仍需逐项核对照片和文字中可能识别个人的信息。</p><h2>修改与删除</h2><p>记录学员可修改本人负责的档案、撤回教学授权，并提交删除申请。老师的整理与学生原始记录分开保存。已导出到网站之外的文件需由导出者另外管理。</p><h2>当前版本状态</h2><p>'+esc$5(config.notice||'请按当前页面提示使用。')+'</p><p>体验模式使用虚构示例。新填内容及所选图片仅保留在当前页面内存，刷新或退出后会丢失，不发送到老师后台。请勿在体验版输入真实个人健康信息。</p></article>'+footer()+'</div>';}
function trashPage(){const mine=archivedCases.filter(c=>demo||c.owner_id===user?.id||role==='admin').sort((a,b)=>String(b.deleted_at).localeCompare(String(a.deleted_at)));return shell('<div class="page-heading"><div><div class="eyebrow">RECYCLE BIN</div><h1>档案回收站</h1><p>误填或重复的档案暂存在这里，恢复后可继续记录。</p></div><a class="btn secondary" href="#/home">返回档案</a></div><div class="notice">删除后，档案不再出现在日常列表、对照区和汇总导出中。原有照片与观察仍保留，可在这里恢复。</div><div class="trash-list">'+(mine.length?mine.map(c=>'<article class="panel trash-record"><div><h3>'+esc$5(c.name)+'</h3><p>'+esc$5(c.code)+' · '+esc$5(c.partner_name||'未填记录人')+'</p><small>删除时间 '+esc$5(new Date(c.deleted_at).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'}))+'</small></div><button class="btn secondary tiny" data-restore-case="'+esc$5(c.id)+'">恢复档案</button></article>').join(''):'<div class="empty"><h3>回收站为空</h3><p>删除的档案会出现在这里。</p></div>')+'</div>','trash');}
function confirmCaseTrash(c,archived){
 if(!canManageRecord(c))return;
 dialog('<div class="eyebrow">'+(archived?'移入回收站':'恢复档案')+'</div><h2>'+esc$5(c.name)+'</h2><p class="small muted">'+esc$5(c.code)+'</p><p>'+(archived?'这份档案将从日常列表和对照区移除。照片与观察记录保留，您可以在回收站恢复。':'恢复后，这份档案和原有照片、观察记录将重新显示。')+'</p>'+(dirty?'<div class="notice">当前尚未保存的修改将被放弃。</div>':'')+'<div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">取消</button><button class="btn" data-confirm-trash="'+esc$5(c.id)+'" data-archived="'+archived+'">'+(archived?'删除并移入回收站':'确认恢复')+'</button></div>');
}
function moveCaseToTrash(c,archived){return withLoading({theme:'records',title:'正在更新档案状态'},()=>moveCaseToTrashContent(c,archived));}
async function moveCaseToTrashContent(c,archived){
 if(!canManageRecord(c))throw Error('您没有这份档案的删除或恢复权限。');
 const previousRoute=cleanHash(),listRoute=['/home','/due','/records','/collect','/library'].includes(previousRoute.split('?')[0]);
 const filters=[...document.querySelectorAll('#search,#kind-filter,#month-filter,#collect-search,#class-filter,#student-filter,#consent-filter,#stage-filter,#date-start,#date-end')].map(el=>[el.id,el.value]),scrollPosition=window.scrollY;
 document.querySelector('#dialog').close();
 busy=true;
 try{if(demo){const saved={...c,deleted_at:archived?new Date().toISOString():null,version:c.version+1};cases=cases.filter(x=>x.id!==c.id);archivedCases=archivedCases.filter(x=>x.id!==c.id);(archived?archivedCases:cases).unshift(saved);}else {checkResult(await db.rpc('set_case_archived',{p_case_id:c.id,p_archived:archived,p_expected_version:c.version}));await refresh();}dirty=false;currentCase=null;history.replaceState(null,'',archived?'#'+(listRoute?previousRoute:(isTeacher()?'/records':'/home')):'#/case/'+c.id);await render();if(archived&&listRoute){for(const [id,value] of filters){const el=document.getElementById(id);if(el){if(el.tagName==='SELECT'&&value&&![...el.options].some(o=>o.value===value))el.add(new Option(id==='month-filter'?recordMonthLabel(value):value,value));el.value=value;}}if(document.querySelector('#collect-list'))filterCollection();else if(document.querySelector('#record-list'))filterDashboard();window.scrollTo({top:scrollPosition,behavior:'instant'});}notify(archived?'已删除“'+c.name+'”，可在回收站恢复':'档案已恢复');}finally{busy=false;}
}
function memberFailure(error){return shell('<a class="back" href="#/students">← 返回学员列表</a>'+errBox(memberDetailError(error))+'<button class="btn mt" data-action="reload">重新读取</button>','students');}
function drawMember(member){root.innerHTML=shell(memberDetailMarkup(member,{cases,observations:obs,photos,recordMarkup:recordRow}),'students');}
async function openMemberDetail(id,token,feedback){
 const viewer=user?.id,path=cleanHash();
 root.innerHTML=shell('<div class="hhq-loading-spacer"></div>','students');
 if(demo||role!=='admin'){root.innerHTML=memberFailure({code:'42501'});return;}
 feedback?.update('正在打开学员后台','正在读取个人资料、数字性格与服务档案。');
 try{const member=checkResult(await db.rpc('site_member_detail',{p_user_id:id}));
  if(token!==loadId||viewer!==user?.id||path!==cleanHash()||document.hidden)return;
  if(!member||member.id!==id)throw Error('member_mismatch');
  const gender=members.find(person=>person.id===id)?.birth_labels?.gender;
  activeMember={...member,gender};recordListRoute=path;drawMember(activeMember);
 }catch(error){if(token===loadId&&viewer===user?.id&&path===cleanHash())root.innerHTML=memberFailure(error);}
}
async function verifyMemberDetail(){
 if(!activeMember||memberChecking||document.hidden||busy||demo||!user||!cleanHash().startsWith('/member/'))return;
 memberChecking=true;const token=loadId,viewer=user.id,id=activeMember.id,path=cleanHash();
 try{const member=checkResult(await db.rpc('site_member_detail',{p_user_id:id}));
  if(token!==loadId||viewer!==user?.id||path!==cleanHash()||document.hidden)return;
  if(!member||member.id!==id)throw Error('member_mismatch');
  if(JSON.stringify(member)!==JSON.stringify(activeMember)){activeMember=member;drawMember(member);}
 }catch(error){if(token===loadId&&viewer===user?.id&&path===cleanHash()){activeMember=null;root.innerHTML=memberFailure(error);}}
 finally{memberChecking=false;}
}
document.addEventListener('click',e=>{const section=e.target.closest('[data-member-section]');if(section)document.getElementById(section.dataset.memberSection)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});
document.addEventListener('visibilitychange',()=>{
 if(!cleanHash().startsWith('/member/'))return;
 if(document.hidden){memberViewEpoch++;loadId++;activeMember=null;root.innerHTML=shell('<p class="small muted">返回后将重新读取学员资料。</p>','students');}
 else if(user)render();
});
window.addEventListener('hashchange',()=>{memberViewEpoch++;if(picker)leavePicker();});
setInterval(verifyMemberDetail,15000);

function syncScoreboardEntry(){
 const userId=user?.id;
 if(!demo&&userId&&db)void mountScoreboardEntries(db,root,()=>!demo&&user?.id===userId);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncScoreboardEntry();});

const renderFlights=singleFlight();
function render(){const path=cleanHash();if(path==='/registration-result')return renderContent();return renderFlights(path+(path.startsWith('/member/')?'|'+memberViewEpoch:''),async()=>{const feedback=beginLoading({readOnly:true,theme:path.startsWith('/member/')?'numbers':/\/self(?:\?|$)/.test(path)?'self':undefined,title:path.startsWith('/member/')?'正在打开学员后台':path.startsWith('/case/')?'正在打开这份档案':'正在打开档案页面',detail:'已经收到您的点击，正在准备页面。'});try{return await renderContent(feedback);}finally{feedback.finish();syncScoreboardEntry();}});}
async function renderContent(feedback){document.body.classList.remove('plan-capture');const token=++loadId;activeMember=null;let path=cleanHash(),taskFocus='';lastHash=location.hash;if(path==='/privacy'){root.innerHTML=privacy();return;}if(path==='/registration-result'){if(!registrationResult&&db){await checkRegistration();return;}root.innerHTML=registrationPage();return;}if(path==='/forgot'){authMode='forgot';root.innerHTML=authPage();return;}if(path==='/login'){root.innerHTML=authPage();return;}if(profileError&&!demo){root.innerHTML=connectionPage();return;}if(path==='/auth'&&user&&!demo&&authMode!=='setup'){const target=pendingReturn()||loginDestination;if(target&&!target.startsWith('/zhongyi/aform/#')){clearReturn();location.assign(target);return;}path=safeHealthRoute(target.split('#')[1])||requestedRoute;clearReturn();history.replaceState(null,'','#'+path);lastHash=location.hash;}if(path==='/auth'){root.innerHTML=authPage();return;}if(path==='/'&&!demo&&!user){root.innerHTML=welcome();return;}if(!demo&&!user){const next=safeHealthRoute(path);if(next){requestedRoute=next;rememberReturn('/zhongyi/aform/#'+next);}root.innerHTML=authPage();return;}const wasLoaded=loaded;if(!loaded){root.innerHTML='<div class="hhq-loading-spacer"></div>';feedback?.update('正在读取您的档案','取回已有记录后，会自动显示。');try{await refresh();}catch(e){if(token===loadId)root.innerHTML=shell(errBox(friendly(e))+'<button class="btn mt" data-action="reload">重新读取</button>');return;}}if(token!==loadId)return;
 let resumed=null;
 if(!wasLoaded&&!demo&&user&&inWechat&&allowPhotoReturn){
  const viewer=user.id;
  resumed=await matchPicker(viewer,cases,path,(c,stage)=>stageDays$2(c,obs).includes(Number(stage.slice(1))));
  if(token!==loadId||user?.id!==viewer||location.hash!==lastHash)return;
  if(resumed){
   path=resumed.destination;history.replaceState(null,'','#'+path);lastHash=location.hash;
   clearReturn();
  }else if(path==='/resume-photo'){
   path='/home';history.replaceState(null,'','#/home');lastHash=location.hash;
   notify('未找到可继续的操作，请从自己的档案进入。');
  }
 }
 const parts=path.split('?')[0].split('/');if(['clients','records','collect','home','due','library'].includes(parts[1]))recordListRoute=path;if(parts[1]!=='case')currentCase=null;if(parts[1]==='member'){await openMemberDetail(parts[2],token,feedback);if(token!==loadId)return;}else if(parts[1]==='case'){const c=cases.find(x=>x.id===parts[2]);if(!c){root.innerHTML=shell('<div class="empty">未找到档案，或当前账号无权查看。</div>');return;}if(wasLoaded&&!demo&&currentCase?.id!==c.id){
 const viewer=user?.id;
 try{
  const [observations,storedPhotos]=await Promise.all([fetchAll('observations','*',c.id),fetchAll('photos','*',c.id)]);
  if(token!==loadId||user?.id!==viewer||location.hash!==lastHash)return;
  obs=obs.filter(item=>item.case_id!==c.id).concat(observations);
  photos=photos.filter(item=>item.case_id!==c.id).concat(storedPhotos);
 }catch(error){if(token!==loadId||user?.id!==viewer||location.hash!==lastHash)return;notify('记录暂未刷新，页面显示的是上次读取的内容。');}
}
 const query=new URLSearchParams(path.split('?')[1]||''),tab=parts[3]||'record';
 activeStage=preferredStage(c.id,obs,{requested:query.get('stage'),remembered:stageMemory.get(c.id),caseRecord:c});
 currentCase=c;stageMemory.set(c.id,activeStage);
 if(tab==='record'){
  taskFocus=query.get('focus');
  query.delete('focus');
  query.set('stage',activeStage);
  history.replaceState(null,'','#/case/'+c.id+'?'+query);lastHash=location.hash;
 }if(tab==='review'&&!isTeacher()){root.innerHTML=shell(errBox('没有老师权限。'));return;}selfLoadError='';feedback?.update('正在读取客户反馈','正在连接这份档案的观察记录与自评。');if(!demo){try{const rows=await loadSelf(db,c.id);if(token!==loadId)return;selfResponses=rows;}catch(e){if(token!==loadId)return;selfResponses=[];selfLoadError='客户自评暂未载入，请点击刷新客户反馈重试。';}}feedback?.update('正在准备照片与记录','内容就绪后，页面会自动展开。');try{await signPhotos(photos.filter(p=>p.case_id===c.id));}catch(e){notify('部分照片暂时未载入，请重试。');}if(token!==loadId)return;photoScope=null;
 if(tab==='record'&&!demo&&inWechat){
  const scope=await prepareReturn(user?.id,c,activeStage);
  if(token!==loadId||location.hash!==lastHash)return;
  photoScope=scope;
 }
 root.innerHTML=detailsPage(c,tab);lockSelfQuote();bindPhotoInputs();}else if(parts[1]==='clients'){root.innerHTML=clientsPage();}else if(parts[1]==='comparisons'){const previewPhotos=cases.flatMap(c=>{const v=comparisonAt(caseTimeline(c.id,obs,photos));return [v.baseline?.photos[0],v.selected?.photos[0]].filter(Boolean);});try{await signPhotos([...new Map(previewPhotos.map(p=>[p.id,p])).values()]);}catch(e){notify('部分照片暂时未载入，您仍可查看评分。');}if(token!==loadId)return;root.innerHTML=comparisonsPage();}else if(parts[1]==='new')root.innerHTML=shell(newForm(),'new');else if(parts[1]==='edit'){const c=cases.find(x=>x.id===parts[2]);root.innerHTML=shell(c&&(demo||c.owner_id===user?.id)?newForm(c):errBox('您没有编辑权限。'));}else if(['collect','records','library'].includes(parts[1])){root.innerHTML=collection(parts[1]==='library');if(isTeacher())filterCollection();}else if(parts[1]==='students'){root.innerHTML=studentsPage();if(isTeacher())filterMembers();}else if(parts[1]==='trash')root.innerHTML=trashPage();else if(parts[1]==='account'){root.innerHTML=accountPage();if(!demo)mountEmailPanel(db,document.querySelector('#aform-email-status'));else document.querySelector('#aform-email-status').innerHTML='<h2>邮箱验证</h2><p>体验模式不发送邮件。</p>';}else root.innerHTML=dashboard(parts[1]==='due');syncBirthDate(document.querySelector('#case-form'),{fromValue:true});rememberForm();updateSaveState();centerActiveStage();window.scrollTo({top:0,behavior:'instant'});
 if(!resumed&&!demo&&user&&inWechat&&allowPhotoReturn&&['/','/home'].includes(path))offerReturn(root);
 if(resumed)showReturn(resumed.ticket,photos.filter(p=>p.case_id===currentCase.id&&p.stage===activeStage).length);
 const target=taskFocus==='observation'?root.querySelector('#observation-entry'):
  taskFocus==='progress'?root.querySelector('.service-progress'):null;
 if(target){
  target.setAttribute('tabindex','-1');
  focusObservationArea(target);
 }
}
async function saveObservation(form,intent,{quiet=false,formData=null,products=null,preparingPhoto=false}={}){
 const advance=intent==='continue';
 const finishFollowup=intent==='finish-followup';
 if(advance||finishFollowup)intent='submitted';
 const pending=uploadCounts(photoBatches.get(photoBatchKey())?.items||[]).pending;if(intent==='submitted'&&pending&&!preparingPhoto){for(const detail of form.querySelectorAll('#followup-record-details,#followup-photo-details'))detail.open=true;document.querySelector('#upload-status')?.scrollIntoView({block:'center'});throw Error('还有'+pending+'张照片尚未上传成功，请先重试或移出待传列表，再提交本次观察。');}
 const c=currentCase,f=formData||new FormData(form),existing=obs.find(o=>o.id===form.dataset.id)||obs.find(o=>o.case_id===c.id&&o.stage===activeStage);
 if(existing&&!dirty&&(!form.dataset.clientSelfId||form.dataset.clientSelfId===existing.data?.clientSelfId)&&(intent!=='submitted'||existing.status==='submitted')){form.dataset.id=existing.id;rememberForm(form);updateSaveState();if(!quiet&&advance){await advanceService(c,existing);return existing;}if(!quiet&&finishFollowup){focusObservationArea(root.querySelector('#followup-receipt'));return existing;}if(!quiet&&intent==='submitted'){history.replaceState(null,'','#/case/'+c.id+'/compare?visit='+encodeURIComponent(existing.id));await render();}return existing;}
 let data={...existing?.data,ratings:Object.fromEntries(ITEMS$3.map(([k])=>[k,Number(f.get('rating_'+k))||null])),tongue:Object.fromEntries(['gloss','strength','source','coating','yinyang','form'].map(k=>[k,f.get(k)]).concat([['axis',readAxis(f)],['elements',f.getAll('shape_elements')]])),...readWeekAssessment(f,c,activeStage,obs,existing),products:activeStage==='d1'?(existing?.data?.products||[]):products||readProducts(form,'actual',f),...readWorkflow(f,activeStage,existing?.data,c)};
 ['usage','action','usageNote','quote','handling','handlingReason','nextDate','nextMethod','lifeChange','tongueChange','partnerReview','nextService','nextFocus'].forEach(k=>{if(f.has(k))data[k]=f.get(k)||'';});
 const choseNextDate=form.elements?.nextDate?.dataset.dateTouched==='true';
 const nextDate=f.get('nextDate');
 const confirmNextDate=finishFollowup&&existing?.status!=='submitted'&&validDate$2(nextDate);
 if(f.has('nextDate')&&(choseNextDate||confirmNextDate)){
  if(finishFollowup&&validDate$2(nextDate)&&nextDate<f.get('actual_date')){
   throw Error('下次联系日期要在本次联系当天或之后。请调整日期后再完成。');
  }
  data.nextDateSetAt=new Date().toISOString();
 }
 data=captureEntry(data,f,existing);
 if(form.dataset.clientSelfId){
  const id=form.dataset.clientSelfId;
  const source=selfResponses.find(r=>r.id===id&&r.case_id===c.id&&r.stage===activeStage)||
   (existing?.data?.clientSelfId===id&&projectedSelf(existing,[],c.id,activeStage));
  if(!source)throw Error('请刷新客户自评后再保存。');
  data.ratings={...source.ratings};data.quote=source.quote;data.clientSelfId=source.id;data.clientSelfSubmittedAt=source.submitted_at;
 }
 if(finishFollowup&&existing?.status!=='submitted'&&!hasFollowupContent(data,
  photos.some(photo=>photo.case_id===c.id&&photo.stage===activeStage))){
  throw Error('请记下本次反馈、实际使用或观察中的任意一项，也可以先暂存草稿。');
 }
 const status=data.entrySource==='paper'&&existing?.status==='submitted'?'submitted':intent||'draft';
 data.planHistory=nextPlanHistory(existing,data,activeStage,status,{planDates:firstPlanDates$2(c,activeStage,data.plan)});
 const payload={case_id:c.id,stage:activeStage,actual_date:f.get('actual_date'),status,data};let saved;
 if(demo){saved={...existing,...payload,id:existing?.id||requestUUID(),version:(existing?.version||0)+1};const adjusted=applyActualFollowup$2(c,obs,saved,existing);saved=adjusted.record;c.progress=adjusted.progress;}
 else if(existing)saved=checkResult(await db.from('observations').update({...payload,version:existing.version+1}).eq('id',existing.id).eq('version',existing.version).select().single());
 else saved=checkResult(await db.from('observations').insert(payload).select().single());
 if(preparingPhoto&&(!form.isConnected||currentCase?.id!==c.id||saved.case_id!==c.id||saved.stage!==activeStage))throw Error('当前档案已切换，请重新核对保存结果。');
 obs=obs.filter(o=>o.id!==saved.id);obs.push(saved);form.dataset.id=saved.id;if(form.elements?.week_compare_drafts)form.elements.week_compare_drafts.value='';dirty=false;rememberForm(form);stageMemory.set(c.id,activeStage);
 if(quiet){updateSaveState();updateCaseActivity();return saved;}
 await refresh();
 if(advance){await advanceService(cases.find(x=>x.id===c.id)||c,saved);return saved;}
 if(finishFollowup){
   await render();
   focusObservationArea(root.querySelector('#followup-receipt'));
   return saved;
 }
 if(intent==='submitted'){
  history.replaceState(null,'','#/case/'+c.id+'/compare?visit='+encodeURIComponent(saved.id));
  await render();
  notify(demo?'体验记录已提交至当前页面':'已提交，照片与评分对照已更新');
 }else {
  await render();
  if(currentCase?.id===c.id&&activeStage===saved.stage)focusObservationArea(root.querySelector('#observation-save'));
 }
 return saved;
}
async function generatePlanImage(saveFirst=false,button=null){
 const c=currentCase,route=cleanHash();
 if(!c)return;
 let selection;
 if(!saveFirst){
  const query=new URLSearchParams(route.split('?')[1]||''),entries=planEntries(c.id,obs,c);
  const current=selectedPlanEntry(entries,{selected:query.get('version'),stage:query.get('stage')});
  if(!current)throw Error('请先保存产品方案，再生成图片。');
  selection=await choosePlanShare(entries,current);
  if(!selection||cleanHash()!==route||currentCase?.id!==c.id)return;
 }
 const feedback=beginLoading({title:saveFirst?'正在保存并生成方案图片':'正在生成方案图片',detail:'图片准备好后会自动显示。'});const oldLabel=button?.textContent;busy=true;if(button){button.disabled=true;button.textContent='正在生成…';}
 try{
  if(saveFirst){
   const form=document.querySelector('#observation-form');if(!form||!form.reportValidity())return;
   const stage=activeStage;
   syncFormDirty();const existing=obs.find(o=>o.case_id===c.id&&o.stage===stage);
   const plan=readWorkflow(new FormData(form),stage,existing?.data,c).plan;
   if(!hasPlan(plan))throw Error('请先填写产品用量或本次安排，再生成图片。');
   await saveObservation(form,existing?.status==='submitted'?'submitted':'draft',{quiet:true});
   const entry=planEntries(c.id,obs,c).find(e=>e.stage===stage&&e.latest);
   if(!entry)throw Error('请先保存产品方案，再生成图片。');
   selection={mode:'single',entries:[entry]};
  }
  if(currentCase?.id===c.id)await openPlanImage(c,selection.entries,{demo,practitionerName:profile.display_name,compare:selection.mode==='compare'});
 }finally{feedback.finish();busy=false;if(button){button.disabled=false;button.textContent=oldLabel;}updateSaveState();}
}
async function compress(file){
 checkPhotoFile(file);
 return preparePhoto(file);
}
function checkPhotoFile(file){
 // Android providers sometimes omit the MIME. The decoder also verifies the header.
 const ext=/\.(jpe?g|png|webp)$/i.exec(file.name)?.[1]?.toLowerCase();
 if(inWechat && ext && /^(?:application\/octet-stream|image\/jpg)?$/i.test(file.type)){
  const type='image/'+(ext==='jpg'?'jpeg':ext);
  cleanImageType$2({name:file.name,type,size:file.size});
 }else cleanImageType$2(file);
}
// A native file input owns the original tap in WeChat. No synthetic click after
// asynchronous saves, no popup, and no replacement of the input on foreground.
let picker=null, photoScope=null, holdPhotoViewUntil=0, returnTimer=0, backgroundForm=null;
const pickerInputs='#photo-input,#camera-input,#multi-photo-input';
function stopPicking(){
 clearTimeout(returnTimer);picker=null;choosingPhoto=false;
 holdPhotoViewUntil=Date.now()+12000;
}
function leavePicker(){
 if(picker)forgetPicker(picker.scope);
 stopPicking();
}
function bindPhotoInputs(){
 if(!inWechat)return;
 const form=root.querySelector('#observation-form'),single=form?.querySelector('#photo-input');
 if(!single)return;
 const multi=single.cloneNode(false);multi.id='multi-photo-input';multi.multiple=true;
 single.multiple=false;single.accept='image/*';
 function native(button,input,text,action){
  const label=document.createElement('label');
  label.className=button.className+' native-photo';label.dataset.action=action;
  label.textContent=text;input.setAttribute('aria-label',text);input.hidden=false;
  label.append(input);return label;
 }
 const choose=form.querySelector('[data-action="pick-photo"]'),camera=form.querySelector('[data-action="take-photo"]');
 const main=native(choose,single,'选择舌象照片','pick-photo');
 const many=native(choose,multi,'多选','pick-multiple');
 choose.replaceWith(main,many);
 camera.replaceWith(native(camera,form.querySelector('#camera-input'),'拍摄舌象','take-photo'));
 main.parentElement.classList.add('photo-choice-row');
}
function stillHere(intent){
 return intent && intent.input.isConnected && intent.input.form===document.querySelector('#observation-form') &&
  intent.viewer===(demo?'demo':user?.id) && intent.batch===photoBatchKey() && intent.hash===location.hash;
}
function protectEdits(form){
 if(!form.reportValidity())return;
 const existing=obs.find(o=>o.case_id===currentCase.id&&o.stage===activeStage);
 const box=document.querySelector('#dialog');
 const action=existing?.status==='submitted'?'保存本次修改':'暂存草稿';
 dialog('<h2>先保留刚才填写的内容</h2><p>微信切换到相册时可能重新打开页面。请先'+action+'，再选照片。回访进度不变。</p><div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">继续填写</button><button type="button" class="btn" id="photo-save-first">'+action+'</button></div>');
 box.querySelector('#photo-save-first').onclick=async e=>{
  if(busy||!form.isConnected||form!==document.querySelector('#observation-form'))return;
  const controls=[...form.elements].filter(el=>!el.disabled&&el.tagName!=='FIELDSET');
  const formData=new FormData(form),products=readProducts(form);
  busy=true;e.currentTarget.disabled=true;controls.forEach(el=>el.disabled=true);
  try{
   await saveObservation(form,existing?.status||'draft',{quiet:true,formData,products,preparingPhoto:true});
   if(form.isConnected)notify('内容已保存。请再点一次选图或拍摄。');
  }catch(err){if(form.isConnected)notify('保存未完成。'+friendly(err));}
  finally{controls.forEach(el=>el.disabled=false);busy=false;if(box.open)box.close();updateSaveState();}
 };
}
document.addEventListener('click',e=>{
 const input=e.target;
 if(!input.matches?.(pickerInputs)){
  if(picker && input.closest?.('a,button') && !busy)leavePicker();
  return;
 }
 const form=input.form;
 if(!form || form!==document.querySelector('#observation-form') || busy || !currentCase?.consent_photo ||
     (!demo && (!user || currentCase.owner_id!==user.id))){e.preventDefault();return;}
 if(inWechat&&!demo){
  syncFormDirty();
  if(dirty){e.preventDefault();protectEdits(form);return;}
 }
 leavePicker();
 document.getElementById('photo-reopened')?.remove();
 picker={input,scope:photoScope,viewer:demo?'demo':user?.id,batch:photoBatchKey(),hash:location.hash};
 choosingPhoto=true;
 rememberPicker(photoScope);
},true);
function checkPickerReturn(){
 const intent=picker;
 if(!intent||intent.timedOut||document.hidden)return;
 clearTimeout(returnTimer);
 // Some embedded browsers deliver "input" or only a populated FileList.
 if(intent.input.files?.length && stillHere(intent)){void selectPhotos(intent.input);return;}
 returnTimer=setTimeout(()=>{
  if(intent!==picker||document.hidden||!stillHere(intent))return;
  if(intent.input.files?.length){void selectPhotos(intent.input);return;}
  // Do not replace the input. Late callbacks are still accepted on this form.
  intent.timedOut=true;choosingPhoto=false;holdPhotoViewUntil=Date.now()+12000;
  forgetPicker(intent.scope);
  notify('暂未收到照片。如果没有取消，请重新选择或直接拍摄。');
 },6500);
}
window.addEventListener('focus',checkPickerReturn);
window.addEventListener('pageshow',checkPickerReturn);
document.addEventListener('visibilitychange',checkPickerReturn);
document.addEventListener('input',e=>{
 if(inWechat && e.target===picker?.input && e.target.files?.length)void selectPhotos(e.target);
},true);
function updatePhotoFeedback(item){
 if(item && !photoController?.signal.aborted && ['preparing','uploading','confirming'].includes(item.status) && item.lastTicketPhase!==item.status){
  item.lastTicketPhase=item.status;rememberPicker(photoScope,item.status);
 }
 if(item?.blob&&!item.preview){
  item.preview=URL.createObjectURL(item.blob);
  item.file={name:item.file.name,size:item.file.size,lastModified:item.file.lastModified};
 }
 if(item?.status==='success')item.blob=null;
 const el=document.querySelector('#upload-status');
 if(el&&currentCase)el.innerHTML=photoBatchMarkup(currentCase,activeStage);
}
function refreshWeekReview(){
 const form=root.querySelector('#observation-form');
 const content=form?.querySelector('[data-week-review-content]');
 if(content&&currentCase)content.innerHTML=weekReviewContent(currentCase,activeStage,form.elements.week_compare_reference.value,obs,photos,photoURL);
}
function updatePhotoGrid(){
 const grid=document.querySelector('#observation-form .photo-grid');
 const currentPhotos=photos.filter(p=>p.case_id===currentCase.id&&p.stage===activeStage);if(grid)grid.innerHTML=currentPhotos.map(photoThumb).join('');const ref=document.querySelector('#photoReference');if(ref&&!ref.value&&currentPhotos.length)ref.value=currentPhotos.map(p=>p.file_no).join(' / ');
 if(currentPhotos.length){const shot=document.querySelector('#observation-form input[name="photoStatus"][value="已拍"]');if(shot)shot.checked=true;}
 refreshWeekReview();
}
async function persistPhoto(item,phase,c,stage,{signal,viewerId}={}){
 const guard=()=>{if(signal?.aborted||(!demo&&user?.id!==viewerId)||currentCase?.id!==c.id||activeStage!==stage)throw Object.assign(Error('photo_account_changed'),{code:'photo_account_changed'});};guard();
 const o=obs.find(o=>o.case_id===c.id&&o.stage===stage);
 if(!o)throw Error('本次观察尚未保存，请重试。');
 if(!item.metadata)item.metadata={id:item.id,case_id:c.id,stage,taken_on:o.actual_date,uploader_name:profile.display_name||c.partner_name,size_bytes:item.blob.size,kind:'tongue'};
 let saved;
 if(demo){phase('confirming');saved={...item.metadata,file_no:'P'+item.id.slice(0,6).toUpperCase(),url:URL.createObjectURL(item.blob)};}
 else {
  item.path ||= c.id+'/'+item.id+'.jpg';
  if(!item.storageUploaded){
   await transferPhoto({db,key:config.key,item,expectedUserId:viewerId,signal,phase,progress:()=>updatePhotoFeedback(item)});guard();
   item.storageUploaded=true;
  }
  phase('confirming');
  guard();
  saved=await savePhotoRecord({db,item,signal});
 }
 guard();if(!saved?.id)throw Error('照片保存尚未确认，请重试。');
 photos=photos.filter(p=>p.id!==saved.id);photos.push(saved);return saved;
}
async function performPhotoUpload(){
 const form=document.querySelector('#observation-form'),batch=photoBatches.get(photoBatchKey());
 if(!form||!batch||busy||!uploadCounts(batch.items).pending)return;
 if(!form.reportValidity()){batch.error='请先补全页面标出的必填项，再重试上传。';updatePhotoFeedback();return;}
 const c=currentCase,stage=activeStage,existing=obs.find(o=>o.case_id===c.id&&o.stage===stage);
 const snapshot=new FormData(form),products=readProducts(form),controls=[...form.querySelectorAll('input,select,textarea,button')].map(el=>[el,el.disabled]);
 const controller=new AbortController(),viewerId=user?.id,scope=photoScope;photoController=controller;
 busy=true;batch.running=true;batch.loadingBlessing=null;batch.error='';batch.slow=false;batch.phase='saving';
 controls.forEach(([el])=>el.disabled=true);form.querySelector('.photo-grid')?.setAttribute('aria-busy','true');updatePhotoFeedback();
 document.querySelector('#upload-status')?.scrollIntoView({block:'center'});
 const slowTimer=setTimeout(()=>{batch.slow=true;updatePhotoFeedback();},15000);
 try{
  if(!c.consent_photo)throw Error('请先取得本人照片保存授权。');
  if(!demo&&c.owner_id!==user?.id)throw Error('当前账号没有上传权限。');
  if(photos.filter(p=>p.case_id===c.id&&p.stage===stage).length+batch.items.filter(i=>i.status!=='success'&&!photos.some(p=>p.id===i.id)).length>3)throw Error('每次观察最多3张照片，请移出多余的待传照片。');
  if(document.hidden)backgroundForm=form;
  rememberPicker(photoScope,'selected');
  if(dirty||!existing)await saveObservation(form,existing?.status||'draft',{quiet:true,formData:snapshot,products,preparingPhoto:true});
  batch.phase='uploading';updatePhotoFeedback();
  if(controller.signal.aborted)return;
  await runPhotoBatch({items:batch.items,signal:controller.signal,prepare:compress,persist:(item,phase)=>persistPhoto(item,phase,c,stage,{signal:controller.signal,viewerId}),onChange:updatePhotoFeedback,message:photoUploadMessage});
 }catch(error){batch.error=friendly(error);}
 finally{
  clearTimeout(slowTimer);forgetPicker(scope);holdPhotoViewUntil=Date.now()+12000;batch.running=false;
  if(photoController===controller){photoController=null;busy=false;}
  if(controller.signal.aborted||(!demo&&user?.id!==viewerId)||currentCase?.id!==c.id||activeStage!==stage||!form.isConnected)return;
  controls.forEach(([el,disabled])=>el.disabled=disabled);form.querySelector('.photo-grid')?.removeAttribute('aria-busy');
  updatePhotoGrid();updatePhotoFeedback();updateCaseActivity();if(!dirty)rememberForm(form);updateObservationProgress();
  const photoFeedback=document.querySelector('#upload-status .upload-result-actions')||document.querySelector('#upload-status');
  photoFeedback?.scrollIntoView({block:'center'});
  const counts=uploadCounts(batch.items);updateSaveState();
  notify(counts.pending?'有照片尚未成功，请在上传区重试。':demo?'照片已添加到体验页面，未上传':'照片上传成功，已私密保存');
 }
}
async function selectPhotos(input){
 const intent=picker;
 if(intent?.input!==input||!stillHere(intent))return;
 const files=[...input.files];stopPicking();input.value='';
 forgetPicker(intent.scope);
 if(!files.length||busy||!document.querySelector('#observation-form'))return;
 const key=photoBatchKey();let batch=photoBatches.get(key);
 if(!batch){batch={items:[],running:false,error:''};photoBatches.set(key,batch);}
 try{
  if(!currentCase.consent_photo)throw Error('请先取得本人照片保存授权。');
  if(!demo&&currentCase.owner_id!==user?.id)throw Error('当前账号没有上传权限。');
  files.forEach(checkPhotoFile);
  const fresh=files.filter(file=>!batch.items.some(item=>(item.status!=='success'||photos.some(p=>p.id===item.saved?.id))&&item.file.name===file.name&&item.file.size===file.size&&item.file.lastModified===file.lastModified));
  if(!fresh.length){notify('这些照片已在本次上传列表中，无需重复选择。');return;}
  const current=photos.filter(p=>p.case_id===currentCase.id&&p.stage===activeStage).length;
  if(current+uploadCounts(batch.items).pending+fresh.length>3)throw Error('每次观察最多3张照片，请减少选择或移出待传照片。');
  // Adding a photo alone must not reserialize a saved observation.
  syncFormDirty();
  if(dirty || !obs.some(o=>o.case_id===currentCase.id&&o.stage===activeStage)){
   const shot=document.querySelector('#observation-form input[name="photoStatus"][value="已拍"]');if(shot)shot.checked=true;
  }
  batch.items.push(...createPhotoTasks(fresh));batch.error='';updatePhotoFeedback();await performPhotoUpload();
 }catch(error){batch.error=friendly(error);updatePhotoFeedback();notify(batch.error);}
}
function dialog(html,light=false){const d=document.querySelector('#dialog');d.className=light?'lightbox':'';d.innerHTML=html;d.showModal();}
function download(content,type,name){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function exportCSV(){if(!isTeacher())throw Error('需要老师权限。');const records=filteredCollection(),rows=[['档案编号','称呼','类型','班级','记录学员','出生年月日','手机号','其他联系方式','建档日期','教学授权','观察阶段','实际日期','状态','精神','睡眠','食欲','排便','情绪','本人原话','下一回访日期','照片编号',...DETAIL_COLUMNS]];records.forEach(c=>{const list=obs.filter(o=>o.case_id===c.id);(list.length?list:[{}]).forEach(o=>rows.push([c.code,c.name,c.kind==='self'?'本人':'服务对象',c.class_name,c.partner_name,c.birth_date||'',caseIdentity$1(c).phone,c.contact,c.created_on,c.consent_teaching?'同意':'不同意',o.stage?stageName$2(o.stage):'',o.actual_date,o.status==='submitted'?'已提交':'草稿',...ITEMS$3.map(([k])=>o.data?.ratings?.[k]??((!o.stage||o.stage==='d1')?c.baseline?.initialRatings?.[k]??'':'')),o.data?.quote||'',o.data?.nextDate||'',photos.filter(p=>p.case_id===c.id&&(!o.stage||p.stage===o.stage)).map(p=>p.file_no).join(' / '),...detailValues(c,o)]));});download(csv$2(rows),'text/csv;charset=utf-8','上医健康管理服务表_'+(demo?'演示_':'')+'档案汇总_'+today$3()+'.csv');notify('已导出当前筛选的 '+records.length+' 份档案');}
function exportCase(){return withLoading({theme:'records',title:'正在准备匿名案例'},()=>exportCaseContent());}
async function exportCaseContent(){if(!isTeacher())throw Error('需要老师权限。');let c=currentCase;if(!demo)c=checkResult(await db.from('cases').select('*').eq('id',c.id).single());if(!canTeach$2(c))throw Error('本档案尚未授权教学，或已撤回授权。');const list=obs.filter(o=>o.case_id===c.id&&o.status==='submitted').sort((a,b)=>a.actual_date.localeCompare(b.actual_date));const content='<h1>匿名观察案例 · '+esc$5(c.code)+'</h1><p>用于课程学习与状态观察，不作为诊断或疗效证明。</p><p>仅导出日期与本人主观评分，未包含姓名、电话、原始自由文本和照片。</p><table><thead><tr><th>日期</th><th>节点</th>'+ITEMS$3.map(([,l])=>'<th>'+l+'</th>').join('')+'</tr></thead><tbody>'+list.map(o=>'<tr><td>'+esc$5(o.actual_date)+'</td><td>'+stageName$2(o.stage)+'</td>'+ITEMS$3.map(([k])=>'<td>'+esc$5(o.data?.ratings?.[k]??'未评')+'</td>').join('')+'</tr>').join('')+'</tbody></table><p>1 差 · 2 偏差 · 3 一般 · 4 较好 · 5 很好；“未评”不计为分值。</p><p>生成日期：'+today$3()+(demo?' · 演示数据':'')+'</p>';dialog('<div class="case-print">'+content+'</div><div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">返回</button><button class="btn" id="download-case">下载匿名案例</button></div>');document.querySelector('#download-case').onclick=()=>{download('<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><title>匿名观察案例 '+esc$5(c.code)+'</title><style>body{max-width:850px;margin:40px auto;padding:25px;font:16px/1.8 sans-serif;color:#173c33}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ddd;padding:10px}h1{font-size:26px}@media print{body{margin:0}}</style>'+content+'</html>','text/html;charset=utf-8','匿名观察案例_'+c.code+'.html');document.querySelector('#dialog').close();};}
async function saveReview(form){if(!isTeacher())throw Error('没有老师权限。');const f=new FormData(form),payload={case_id:currentCase.id,org_status:f.get('org_status'),tags:String(f.get('tags')).split(/[,，]/).map(s=>s.trim()).filter(Boolean),comment:f.get('comment'),updated_at:new Date().toISOString()};if(demo){const old=reviews.find(r=>r.case_id===currentCase.id);if(old)Object.assign(old,payload);else reviews.push(payload);}else checkResult(await db.from('teacher_reviews').upsert({...payload,updated_by:user.id}));dirty=false;rememberForm(form);await refresh();notify('整理已保存');}
function patchCase(payload){return withLoading({theme:'save',title:'正在保存档案设置'},()=>patchCaseContent(payload));}
async function patchCaseContent(payload){const c=currentCase;if(demo)Object.assign(c,payload,{version:c.version+1});else checkResult(await db.from('cases').update({...payload,version:c.version+1}).eq('id',c.id).eq('version',c.version).select().single());await refresh();dirty=false;render();}
document.addEventListener('click',async e=>{const b=e.target.closest('button,a');const a=e.target.closest('a[href^="#/"]');if(busy&&b){e.preventDefault();notify('正在保存或上传，请稍候。');return;}if(a){e.preventDefault();go(a.getAttribute('href').slice(1));return;}if(b?.matches('[data-retry-photo-preview]')){await retryPhotoPreview(b);return;}const z=e.target.closest('[data-zoom]');if(z){dialog('<img src="'+esc$5(z.dataset.zoom)+'" alt="观察照片放大查看"><div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">关闭</button></div>',true);return;}if(!b||b.dataset.selfAction)return;try{if(b.dataset.journeyCase){const c=cases.find(x=>x.id===b.dataset.journeyCase);if(c&&(demo||c.owner_id===user?.id))await openJourneyOwner(c,{db,demo,dialog,notify});return;}if(b.dataset.shapeCombo){const form=document.querySelector('#observation-form');form.querySelector('[name="form"]').value=b.dataset.shapeCombo;form.querySelectorAll('[name="shape_elements"]').forEach(x=>x.checked=b.dataset.shapeCombo.includes(x.value));dirty=true;updateObservationProgress();return;}if(b.dataset.memberDelete){await openMemberDeletion(b.dataset.memberDelete);return;}if(b.dataset.removeUpload){const batch=photoBatches.get(photoBatchKey()),item=batch?.items.find(i=>i.id===b.dataset.removeUpload);if(item&&item.status!=='success'){URL.revokeObjectURL(item.preview);batch.items=batch.items.filter(i=>i!==item);batch.error='';if(!batch.items.length)photoBatches.delete(photoBatchKey());updatePhotoFeedback();}return;}if(b.dataset.deleteCase){confirmCaseTrash(cases.find(c=>c.id===b.dataset.deleteCase),true);return;}if(b.dataset.confirmTrash){await moveCaseToTrash([...cases,...archivedCases].find(c=>c.id===b.dataset.confirmTrash),b.dataset.archived==='true');return;}if(b.dataset.restoreCase){confirmCaseTrash(archivedCases.find(c=>c.id===b.dataset.restoreCase),false);return;}if(b.dataset.auth){authMode=['signup','forgot'].includes(b.dataset.auth)?b.dataset.auth:'login';authMessage='';go(cleanHash()==='/login'?'/login':'/auth');return;}if(b.dataset.rating){const group=b.closest('.rating-buttons');group.querySelectorAll('button').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b));});group.querySelector('input').value=b.dataset.value;dirty=true;updateObservationProgress();return;}if(b.dataset.tab){go('/case/'+currentCase.id+'/'+b.dataset.tab+'?stage='+activeStage);return;}if(b.dataset.stage){if(dirty&&!confirm('当前观察尚未保存，确定切换吗？'))return;activeStage=b.dataset.stage;dirty=false;go('/case/'+currentCase.id+'?stage='+activeStage);return;}if(b.dataset.removeProduct!==undefined){const target=b.closest('[data-product-scope]');if(target?.dataset.productScope==='plan'&&productTemplate(target.querySelector('[name^="plan_product_name_"]')?.value)){notify('原表固定产品请选“未用”，无需删除。');return;}const form=document.querySelector('#observation-form'),scope=b.dataset.scope||'actual',rows=readProducts(form,scope);rows.splice(Number(b.dataset.removeProduct),1);replaceProductRows(scope,rows);if(scope==='plan')draftPlanProducts=rows;else draftProducts=rows;dirty=true;updateObservationProgress();return;}if(b.dataset.deletePhoto){if(!confirm('确定删除这张照片？此操作无法撤销。'))return;const p=photos.find(x=>x.id===b.dataset.deletePhoto);if(demo){if(p.url?.startsWith('blob:'))URL.revokeObjectURL(p.url);photos=photos.filter(x=>x.id!==p.id);}else {await withLoading({theme:'records',title:'正在删除这张照片'},async()=>{checkResult(await db.storage.from('case-photos').remove([p.storage_path]));checkResult(await db.from('photos').delete().eq('id',p.id));await refresh();});}render();return;}switch(b.dataset.action){case 'verification-continue':await continueRegistration(b.dataset.destination);break;case 'verification-login':returnToLogin();break;case 'verification-retry':await retryRegistration();break;case 'reconnect-account':await reconnectAccount();break;case 'plan-product-view':showPlanProductGroup(b);break;case 'plan-image':await generatePlanImage(false,b);break;case 'plan-image-save':await generatePlanImage(true,b);break;case 'plan-capture':document.body.classList.add('plan-capture');window.scrollTo({top:0,behavior:'instant'});break;case 'plan-capture-exit':document.body.classList.remove('plan-capture');window.scrollTo({top:0,behavior:'instant'});break;case 'copy-browser-link':await copyBrowserLink(b);break;case 'retry-photos':await performPhotoUpload();break;case 'copy-photo-diagnostic':{const batch=photoBatches.get(photoBatchKey());if(batch){const info=photoDiagnostic(batch);try{await navigator.clipboard.writeText(info);notify('排查信息已复制，不含照片和个人资料。');}catch{dialog('<h2>照片上传排查</h2><pre style="white-space:pre-wrap">'+esc$5(info)+'</pre><button class="btn" data-action="close-dialog">关闭</button>');}}break;}case 'archive-case':confirmCaseTrash(currentCase,true);break;case 'start':live()?go('/auth'):beginDemo(false);break;case 'student-demo':beginDemo(false);break;case 'exit-demo':if((dirty||hasPendingPhotos())&&!confirm('退出后，体验记录会丢失。确定退出吗？'))break;photos.forEach(p=>{if(p.url?.startsWith('blob:'))URL.revokeObjectURL(p.url);});clearPhotoBatches();demo=false;teacherDemo=false;dirty=false;cases=[];archivedCases=[];obs=[];photos=[];selfResponses=[];loaded=false;go('/');break;case 'logout':if(hasPendingPhotos()&&!confirm('还有未成功上传的照片，退出后需重新选择。确定退出吗？'))break;checkResult(await withLoading({theme:'account',title:'正在退出账号'},()=>db.auth.signOut({scope:'local'})));user=null;loaded=false;cases=[];archivedCases=[];obs=[];photos=[];selfResponses=[];signed.clear();go('/');break;case 'reload':case 'refresh-workspace':{const feedback=beginLoading({readOnly:true,title:'正在刷新档案',button:b});try{if(!demo&&user)await loadProfile();loaded=false;await render();}finally{feedback.finish();}break;}case 'pick-photo':case 'take-photo':document.querySelector(b.dataset.action==='pick-photo'?'#photo-input':'#camera-input').click();break;case 'add-product':case 'add-product-template':{const form=document.querySelector('#observation-form'),scope=b.dataset.scope||'actual',rows=readProducts(form,scope);let names=PRODUCTS$2.slice(0,6);if(b.dataset.action==='add-product'){let name=document.querySelector(scope==='plan'?'#plan-product-select':'#product-select').value;if(name==='other'){
  const productNameExample=form.hasAttribute('data-observation-guides')
   ?'<details class="form-guide-inline"><summary class="form-guide-trigger" aria-label="查看产品名称的填写示例">示例</summary>'+
    '<p>按原记录或包装写完整品名。例如原记录写“样品 A”，这里填“样品 A”。添加后再逐项记录方案。</p></details>'
   :'';
  dialog('<h2>添加其他产品</h2><label class="label" for="custom-product-name">产品名称</label><input class="input" id="custom-product-name" maxlength="80">'+productNameExample+'<div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">取消</button><button class="btn" data-action="confirm-product" data-scope="'+scope+'">添加</button></div>');break;}names=[name];}for(const name of names){if(!rows.some(p=>p.name===name))rows.push(productWithPlanTime({name,time:'',amount:'',unit:'',perDay:'',unused:false,useStatus:scope==='plan'?'待填写':'待核对'},scope));}replaceProductRows(scope,rows);dirty=true;updateObservationProgress();break;}case 'confirm-product':{const name=document.querySelector('#custom-product-name').value.trim(),scope=b.dataset.scope||'actual';if(!name){notify('请填写产品名称');break;}const rows=readProducts(document.querySelector('#observation-form'),scope);rows.push(productWithPlanTime({name,useStatus:scope==='plan'?'待填写':'待核对'},scope));replaceProductRows(scope,rows);document.querySelector('#dialog').close();dirty=true;updateObservationProgress();break;}case 'csv-export':exportCSV();break;case 'case-export':await exportCase();break;case 'close-dialog':memberDeletion=null;document.querySelector('#dialog').close();break;case 'revoke':if(confirm('撤回后，本档案将从教学案例库排除。确定撤回吗？')){await patchCase({consent_teaching:false});notify('已撤回教学案例授权');}break;case 'request-delete':if(confirm('提交删除申请后，老师可在后台看到申请。原记录在完成删除前仍会保留。')){await patchCase({deletion_requested:true});notify('删除申请已记录');}break;}}catch(err){notify(friendly(err));}});
document.addEventListener('input',e=>{if(e.target.matches('[data-birth-part]')){syncBirthDate(e.target.form);syncBirthSummary$1(e.target.form);}if(e.target.name==='birth_date')syncBirthSummary$1(e.target.form);if(e.target.id==='member-confirm-email'){const button=document.querySelector('#delete-member-form button[type=submit]');if(button)button.disabled=!matchingEmail(e.target.value,memberDeletion?.email);}if(e.target.type!=='file'&&e.target.closest('#case-form,#observation-form,#review-form,#profile-form')){syncFormDirty();updateSaveState();}if(e.target.id==='client-search')filterClients();if(e.target.id==='comparison-search')filterComparisons();if(e.target.id==='name')matchingCaseHint();if(e.target.id==='search')filterDashboard();if(e.target.id==='collect-search')filterCollection();if(e.target.id==='member-search')filterMembers();});
function filterDashboard(){
 const recordList=document.querySelector('#record-list');
 if(!recordList)return;
 const q=(document.querySelector('#search')?.value||'').trim().toLowerCase();
 const kind=document.querySelector('#kind-filter')?.value||'',month=document.querySelector('#month-filter')?.value||'';
 const list=cases.filter(c=>(!q||[c.name,c.code,c.class_name].join(' ').toLowerCase().includes(q))&&
  (!kind||c.kind===kind)&&(!month||recordMonth(c)===month));
 if(recordList.dataset.due==='true'){
  const tasks=dueFollowups(list);
  recordList.innerHTML=dueTaskRows(tasks,Boolean(q||kind||month));
  document.querySelector('#due-count').textContent=tasks.length+' 份已到约定日期';
 }else recordList.innerHTML=list.length?list.map(recordRow).join(''):'<div class="empty">没有符合条件的记录。</div>';
}
function filterCollection(){const list=filteredCollection();document.querySelector('#collect-list').innerHTML=list.length?list.map(recordRow).join(''):'<div class="empty">没有符合条件的档案。</div>';document.querySelector('#collect-count').textContent=list.length+' 份记录';}
document.addEventListener('change',async e=>{const t=e.target;try{if(t.matches('[data-birth-part]')){syncBirthDate(t.form);syncBirthSummary$1(t.form);}if(t.closest('#observation-form')){if(['actual_date','nextDate','plan_startDate','plan_endDate'].includes(t.name))t.dataset.dateTouched='true';if(t.name==='actual_date')syncActualDateFields(t.form);}if(t.type==='file'){await selectPhotos(t);return;}if(t.name==='birth_date')syncBirthSummary$1(t.form);if(t.name==='kind'&&t.closest('#case-form')){
 const form=t.form,showClass=t.value==='self';
 form.querySelector('[data-case-class]').hidden=!showClass;
 form.elements.class_name.disabled=!showClass;
 syncCaseIdentity$1(form,profile);
 syncBirthDate(form,{fromValue:true});
 syncBirthSummary$1(form);
 matchingCaseHint();
}if(t.matches('[data-study-choice]'))syncStudyField(t);if(t.name==='axis'&&t.closest('#observation-form'))syncAxisChoices(t.form,t);if(t.closest('#case-form,#observation-form,#review-form,#profile-form')){dirty=true;updateObservationProgress();}if(t.id==='comparison-visit'){go('/case/'+currentCase.id+'/compare?visit='+encodeURIComponent(t.value));return;}if(t.id==='member-state')filterMembers();if(['kind-filter','month-filter'].includes(t.id))filterDashboard();if(['class-filter','student-filter','consent-filter','stage-filter','date-start','date-end'].includes(t.id))filterCollection();if(t.dataset.compare!==undefined){const p=photos.find(p=>p.id===t.value),i=t.dataset.compare,im=document.querySelector('#compare-image-'+i),url=p.url||signed.get(p.storage_path)||'';im.src=url;im.dataset.zoom=url;document.querySelector('#compare-caption-'+i).innerHTML=dateText(p.taken_on)+' · '+stageName$2(p.stage)+'<br>记录人：'+esc$5(p.uploader_name||currentCase.partner_name);}}catch(err){busy=false;notify(friendly(err));}});
document.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;const f=e.target,submitter=e.submitter,buttons=[...f.querySelectorAll('button[type=submit]')];const feedback=beginLoading({title:f.id==='auth-form'?(authMode==='signup'?'正在注册账号':authMode==='forgot'?'正在发送重设邮件':'正在确认登录'):'正在保存您的记录',detail:'已收到本次操作，请不要重复提交。',button:submitter||buttons[0]});busy=true;buttons.forEach(b=>b.disabled=true);const er=f.querySelector('#form-error');if(er)er.innerHTML='';try{if(f.id==='delete-member-form')await deleteMember(f);else if(f.id==='case-form')await saveCase(f);else if(f.id==='observation-form')await saveObservation(f,submitter?.value);else if(f.id==='review-form')await saveReview(f);else if(f.id==='profile-form'){const p=profileFromForm(f);if(!demo){const saved=await savePersonalProfile(db,p,{expectedUserId:f.dataset.userId});if(user?.id!==saved.user.id)return;user=saved.user;}Object.assign(profile,p);dirty=false;await render();notify(demo?'体验资料已保存，仅保留在当前页面。':'资料已保存，网站账号与上医健康管理服务表已同步。');}else if(f.id==='auth-form'){if(!live())throw Error('正式入口尚未开放，请先使用体验版。');const data=new FormData(f),email=String(data.get('email')).trim(),password=data.get('password');if(authMode==='signup'){if(password!==data.get('confirm_password'))throw Error('两次密码不一致，请重新输入。');const r=checkResult(await db.auth.signUp({email,password,options:{data:signupProfileFromForm(f),emailRedirectTo:authReturnUrl(location)}}));if(r.session){user=r.user;loaded=false;await checkRegistration();}else {rememberPendingEmail(email);location.assign(verificationUrl(location));}}else if(authMode==='setup'){if(!user)throw Error('开通链接已失效，请重新获取邮件。');if(password!==data.get('confirm_password'))throw Error('两次密码不一致，请重新输入。');checkResult(await db.auth.updateUser({password}));await loadProfile();authMode='login';authMessage='';loaded=false;finishLogin();}else if(authMode==='forgot'){checkResult(await db.auth.resetPasswordForEmail(email,{redirectTo:authReturnUrl(location)}));authMessage='若邮箱已注册，将收到密码重设邮件。请从邮件链接设置新密码。';render();}else {const r=checkResult(await db.auth.signInWithPassword({email,password}));user=r.user;await loadProfile();loaded=false;finishLogin();}}}catch(err){if(err?.code==='email_not_confirmed')rememberPendingEmail(f.elements.email?.value);if(profileError){f.reset();if(authMode!=='setup')history.replaceState(null,'','#'+requestedRoute);await render();}else if(er){er.innerHTML=errBox(err instanceof ProfileError?err.message:f.id==='delete-member-form'?memberError(err):friendly(err));if(f.classList.contains('quick-followup'))focusObservationArea(er);}else notify(friendly(err));}finally{feedback.finish();busy=false;buttons.forEach(b=>b.disabled=f.id==='auth-form'&&!live()||f.id==='delete-member-form'&&!matchingEmail(f.elements.confirm_email?.value,memberDeletion?.email));updateSaveState();}});
window.addEventListener('beforeunload',e=>{if(dirty||busy||hasPendingPhotos()){e.preventDefault();e.returnValue='';}});
document.addEventListener('cancel',e=>{if(e.target===picker?.input)leavePicker();},true);
window.addEventListener('hashchange',()=>{if(busy){history.replaceState(null,'',lastHash||'#/home');notify('正在保存或上传，请稍候。');return;}if(dirty&&!confirm('有尚未保存的修改，确定离开吗？')){history.replaceState(null,'',lastHash||'#/home');return;}dirty=false;render();});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  backgroundForm=(choosingPhoto||photoController)?document.querySelector('#observation-form'):null;
  return;
 }
 const fromPhoto=backgroundForm && backgroundForm.isConnected;
 backgroundForm=null;
 if(!demo&&!dirty&&!busy&&user&&cleanHash()==='/account'){loadProfile().then(()=>{if(!dirty&&!busy)return render();}).catch(()=>notify('资料暂未刷新，请检查网络后重试。'));}if(document.visibilityState==='visible'&&!demo&&currentCase&&!dirty&&!busy&&!choosingPhoto&&!hasPendingPhotos()&&user){
 // Returning from a chooser must not re-create the form or discard its FileList.
 if(fromPhoto || (document.querySelector('#observation-form') && Date.now()<holdPhotoViewUntil))return;
 signed.clear();render();
}});
function connectionPage(){
  return '<div class="wrap"><header class="site-head">'+brand+'<a class="text-btn" href="../../#home">返回网站 ↗</a></header><main class="auth-shell"><section class="panel" role="alert"><div class="eyebrow">连接暂未完成</div><h1 style="font-size:30px;margin-top:14px">稍后，继续记录。</h1><p>登录信息仍保留，请检查网络后重试。</p><button class="btn full" data-action="reconnect-account">重新连接</button></section></main></div>';
}
async function loadProfile(){
  const userId=user?.id;if(!userId)return;
  try{
    const p=checkResult(await db.from('profiles').select('*').eq('id',userId).maybeSingle());
    const rows=checkResult(await db.from('user_roles').select('role').eq('user_id',userId))||[];
    if(user?.id!==userId)return;
    const personal=await readPersonalProfile(db,{legacy:p,expectedUserId:userId});if(user?.id!==userId)return;user=personal.user;profile={...p,...personal.profile};role=accountRole(rows);staff=role==='teacher'||role==='admin';profileError='';
  }catch(e){
    if(user?.id!==userId)return;
    profile={};staff=false;role='student';members=[];loaded=false;cases=[];archivedCases=[];obs=[];photos=[];selfResponses=[];reviews=[];currentCase=null;signed.clear();profileError='account_unavailable';
    throw e;
  }
}
const reconnectFlights=singleFlight();
function reconnectAccount(){return reconnectFlights('reconnect',async()=>{const feedback=beginLoading({readOnly:true,title:'正在重新连接账号'});try{return await reconnectAccountPage();}finally{feedback.finish();}});}
async function reconnectAccountPage(){
  if(!db){profileError='';await boot();return;}
  try{
    const session=checkResult(await db.auth.getSession()).session;
    if(!session){clearSession();go('/auth');return;}
    if(user?.id!==session.user.id)clearSession();
    user=session.user;await loadProfile();loaded=false;
    if(authMode!=='setup'&&cleanHash()==='/auth')history.replaceState(null,'','#'+requestedRoute);
    await render();
  }catch(e){profileError='account_unavailable';await render();notify('连接还未恢复，请稍后重试。');}
}
async function retryRegistration(){
 if(busy)return;busy=true;
 try{if(db)await checkRegistration();else await boot();}finally{busy=false;}
}
function clearSession(){activeMember=null;clearPhotoBatches();stageMemory.clear();recordListRoute='';dirty=false;profileError='';loadId++;user=null;profile={};staff=false;role='student';members=[];loaded=false;cases=[];archivedCases=[];obs=[];photos=[];selfResponses=[];reviews=[];currentCase=null;signed.clear();}
const bootFlights=singleFlight();
function boot(){return bootFlights('boot',async()=>{const feedback=beginLoading({readOnly:true,title:'正在打开健康档案',detail:'正在连接您的账号。'});try{return await bootPage(feedback);}finally{feedback.finish();}});}
async function bootPage(feedback){
  const callback=authCallback(location.hash);
  allowPhotoReturn=!callback.received&&!callback.signup&&!callback.error&&!new URLSearchParams(location.search).has('code');
  const verificationEntry=callback.signup||Boolean(callback.error)||cleanHash()==='/registration-result';
  if(verificationEntry){registrationResult={state:'pending'};root.innerHTML=registrationPage();}
  if(live()){
    try{
      await loadAccountSdk();
      if(!window.supabase||!config.url||!config.key)throw Error('账号连接暂时不可用，请刷新后重试。');
      db=window.supabase.createClient(config.url,config.key,{
        global:{fetch:publicApiFetch(config.key)},
        auth:{persistSession:true,storage:browserSessionStorage,autoRefreshToken:true,detectSessionInUrl:true}
      });
      db.auth.onAuthStateChange((event,session)=>{
        if(authMode==='signup'&&busy&&event==='SIGNED_IN'){if(session?.user)user=session.user;return;}if(registrationResult){if(session?.user)user=session.user;else if(event==='SIGNED_OUT')clearSession();return;}
        if(cleanHash()==='/login'&&event==='SIGNED_IN'&&session){user=session.user;return;}
        if(event==='SIGNED_OUT'){
          clearSession();
          if(!demo){dirty=false;history.replaceState(null,'','#/auth');setTimeout(()=>render(),0);}
        }else if(event==='USER_UPDATED'&&session&&user?.id===session.user.id){user=session.user;if(!busy&&!dirty&&!choosingPhoto)setTimeout(async()=>{try{await loadProfile();if(!busy&&!dirty&&!choosingPhoto)await render();}catch{notify('资料暂未刷新，请检查网络后重试。');}},0);}
        else if(event==='TOKEN_REFRESHED'&&session&&user?.id===session.user.id)user=session.user;
        else if(event==='SIGNED_IN'&&session)setTimeout(async()=>{if(user?.id===session.user.id)return;clearSession();user=session.user;try{await loadProfile();}catch{}await render();},0);
      });
      if(verificationEntry){await checkRegistration(callback);return;}
      feedback.update('正在确认登录状态','正在核对当前账号，请稍候。');const session=checkResult(await db.auth.getSession());
      user=session.session?.user||null;
      if(user){
        if(callback.setup){authMode='setup';history.replaceState(null,'','#/auth');}
        else if(callback.received)history.replaceState(null,'','#/auth');
        feedback.update('正在读取账号资料','即将进入您的档案空间。');await loadProfile();
      }else if(callback.setup||callback.error){
        authMessage=callback.error||'链接已失效，请重新获取开通或密码重设邮件。';
        history.replaceState(null,'','#/auth');
      }

    }catch(e){if(verificationEntry){registrationResult={state:'retry'};if(db)history.replaceState(null,'','#/registration-result');root.innerHTML=registrationPage();return;}profileError='account_unavailable';notify('连接暂未完成，请稍后重试。');}
  }
  if(cleanHash()==='/tongue-demo'||cleanHash()==='/followup-demo'){const section=cleanHash();demo=true;teacherDemo=false;seedDemo();go(section==='/tongue-demo'?'/case/demo-1/compare':'/due');return;}
  if(cleanHash()==='/demo'){beginDemo(false);return;}
  if(cleanHash()==='/teacher-demo'){history.replaceState(null,'','#/auth');}
  await render();
}
window.addEventListener('online',()=>{if(profileError&&!busy)reconnectAccount();});
boot();

function lockSelfQuote(){
 const form=document.querySelector('#observation-form');if(!form?.dataset.clientSelfId)return;
 const quote=form.elements.quote;
 if(quote){
  quote.readOnly=true;
  const source=form.querySelector('[data-followup-self-source]');
  if(source){
   source.hidden=false;
   quote.setAttribute('aria-describedby',source.id);
  }
  else quote.setAttribute('aria-label','客户原话（保留原始自评）');
 }
}
async function showSelfLink(stage,action='get'){
 const c=currentCase,actor=user?.id;
 if(demo){notify('体验档案不生成真实客户链接，请在自己的正式档案中使用。');return;}
 if(!c||c.owner_id!==actor)throw Error('只有本档案的建档人可以发送自评链接。');
 const result=checkResult(await db.rpc('manage_client_self_link',{p_case_id:c.id,p_stage:stage,p_action:action}));
 if(user?.id!==actor||currentCase?.id!==c.id)return;
 if(action==='revoke'){notify('当前节点链接已停用，已有自评记录保留。');return;}
 const url=selfLink(result.token,location);
 const invitation=stage==='d1'
  ?'想先听听您现在的感受。您愿意的话，等方便时点开下面的链接，简单记一记就好。'
  :'这几天过得怎么样？想听听您这段时间的感受。下面是第'+stage.slice(1)+'天的回访链接，您愿意的话，等方便时点开，按自己的感受填就好。';
 const message=c.name+'，您好！'+invitation+'我会认真看您留下的记录。\n'+url;
 const introduction=result.status==='submitted'
  ?'这条链接已收到填写。需要更正时，请返回“链接管理”重新邀请。'
  :'复制后发给本人。客户无需注册，填写五项体感'+(stage==='d1'?'':'、四有行动')+'和感受。';
 const expiresOn=new Date(result.expires_at).toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'});
 dialog(`
  <h2>第 ${esc$5(stage.slice(1))} 天 · 客户自评链接</h2>
  <p>${esc$5(c.name)} · ${esc$5(c.code)}</p>
  <p class="small muted">${introduction}</p>
  <label class="small" for="self-share-text">发送内容</label>
  <textarea readonly class="input self-copy-box" id="self-share-text">${esc$5(message)}</textarea>
  <p class="small muted">有效至 ${esc$5(expiresOn)}。链接仅用于本节点，不开放档案或照片查看。</p>
  <div class="self-copy-actions">
    <button type="button" class="btn secondary" data-action="close-dialog">关闭</button>
    <button type="button" class="btn" id="self-copy-confirm" aria-describedby="self-copy-status">复制链接与说明</button>
  </div>
  <p id="self-copy-status" class="small self-copy-feedback" role="status"></p>
 `);
 const modal=document.querySelector('#dialog');
 const button=modal.querySelector('#self-copy-confirm');
 const field=modal.querySelector('#self-share-text');
 const status=modal.querySelector('#self-copy-status');

 async function copy(){
  if(button.getAttribute('aria-disabled')==='true')return;
  button.setAttribute('aria-disabled','true');
  button.textContent='正在复制…';
  delete status.dataset.state;
  status.textContent='';
  try{
   await navigator.clipboard.writeText(message);
   button.textContent='已复制 ✓';
   status.dataset.state='success';
   status.textContent='已复制，可以粘贴到微信发给本人。';
  }catch{
   button.textContent='重试复制';
   status.dataset.state='error';
   status.textContent='未能自动复制。请长按上方内容复制，或使用键盘复制。';
   if(modal.open&&field.isConnected){
    field.focus();
    field.select();
   }
  }finally{
   button.removeAttribute('aria-disabled');
  }
 }

 button.addEventListener('click',copy);
 await copy();
}
function applySelfResponse(id){
 const form=document.querySelector('#observation-form'),r=selfResponses.find(r=>r.id===id&&r.case_id===currentCase?.id&&r.stage===activeStage);
 if(!form||!r)return;
 form.querySelector('.ratings').outerHTML=selfRatings(r.ratings);
 if(form.elements.quote)form.elements.quote.value=r.quote;
 form.dataset.clientSelfId=r.id;lockSelfQuote();dirty=true;updateObservationProgress();
 notify('已填入客户评分和原话，请继续补充上医记录并保存。');
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-self-action]');if(!b)return;e.preventDefault();
 if(selfBusy||busy){notify('正在处理，请稍候。');return;}
 if(!currentCase||b.dataset.selfCase!==currentCase.id){notify('档案正在切换，请稍后再试。');return;}
 const action=b.dataset.selfAction;
 if(action==='apply'){applySelfResponse(b.dataset.responseId);return;}
 if(action==='refresh'&&dirty){notify('请先保存当前上医记录，再刷新客户反馈。');return;}
 if(action==='renew'&&!confirm('重新生成本节点链接后，旧链接将停用；已经收到的客户自评会保留。确定重新邀请吗？'))return;
 if(action==='revoke'&&!confirm('停用后，客户不能再用当前链接提交。已有自评记录保留。确定停用吗？'))return;
 const feedback=beginLoading({title:action==='refresh'?'正在刷新客户反馈':'正在处理自评链接',button:b});selfBusy=true;b.disabled=true;
 try{if(action==='refresh'){await render();notify(selfLoadError?'客户自评暂未载入，请稍后再试。':'客户反馈已刷新');}else await showSelfLink(b.dataset.selfStage,action==='copy'?'get':action);}
 catch(error){notify(/42501|self_link_not_allowed/.test(error.code+' '+error.message)?'请确认档案已获本人记录授权，并由建档人发送链接。':'自评链接暂未生成，请稍后重试。');}
 finally{feedback.finish();selfBusy=false;b.disabled=false;}
});

// Scheduling changes have their own version and history, independent of observation edits.
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-action]');if(!button||busy)return;
 if(button.dataset.action==='suggest-next-date'){
  const f=button.closest('form'),d=f.elements.actual_date.value;
  if(d){f.elements.nextDate.value=addDays$2(d,Number(button.dataset.gap));f.elements.nextDate.dataset.dateTouched='true';dirty=true;updateObservationProgress();}return;
 }
 if(!['service-start','service-reschedule','service-extend','service-sync'].includes(button.dataset.action)||!currentCase)return;
 syncFormDirty();if(dirty){notify('请先保存当前观察记录，再调整服务进度。');return;}
 const action=button.dataset.action;
 openServiceProgress(action==='service-start'?'start':action==='service-extend'?'extend':'reschedule',button.dataset.action==='service-sync'?syncSuggestion(currentCase,obs)?.date:null);
});
function openServiceProgress(action,suggestedDate=null){
 const c=currentCase;if(!demo&&c.owner_id!==user?.id)return;
 const options={
  dialog,suggestedDate,
  save:async payload=>{busy=true;try{return await withLoading({theme:'save',title:'正在保存服务安排'},async()=>demo?demoProgress(c,obs,payload):checkResult(await db.rpc('manage_case_service',payload)));}finally{busy=false;}},
  onSaved:async(result,payload)=>{
   c.progress=result;if(!demo)await refresh();document.querySelector('#dialog').close();dirty=false;
   if(payload.p_action==='extend'){
    const stage=payload.p_stage;
    stageMemory.set(c.id,stage);history.replaceState(null,'','#/case/'+c.id+'?stage='+stage);
    await render();
    showStageArrival(c.id,stage,'已新增回访，已进入'+stageName$2(stage)+'。');
   }else {
    await render();notify(payload.p_action==='start'?'实际开始日已保存，回访和第一套方案日期已更新':'服务进度已保存，待跟进日期同步更新');
   }
  }
 };
 if(action==='start')openActualStart(c,options);
 else openProgress(c,obs,action,options);
}
async function openFollowupCleanup(action){
 const c=currentCase,stage=activeStage,viewer=user?.id;
 if(busy||demo||!canManageRecord(c))return;
 syncFormDirty();
 if(dirty){notify('请先保存当前编辑，再清理后续节点。');return;}
 const last=c.progress?.history?.at(-1);
 const base={p_case_id:c.id,p_stage:stage};
 const restore=action==='restore';
 let preview;
 if(!restore){
  try{preview=await withLoading({readOnly:true,title:'正在核对后续节点'},async()=>checkResult(await db.rpc('case_followup_cleanup',{...base,p_action:'preview'})));}
  catch(error){notify(cleanupError(error));return;}
 }
 if(currentCase?.id!==c.id||activeStage!==stage||user?.id!==viewer)return;
 dialog(restore?restoreCleanupPrompt():cleanupPrompt(preview));
 const form=document.querySelector('#followup-cleanup-form');
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  event.stopPropagation();
  if(busy||user?.id!==viewer||currentCase?.id!==c.id)return;
  const button=form.querySelector('[type=submit]');
  if(!button)return;
  const payload=restore?{...base,p_action:'restore',p_archive_id:last?.archive_id}:
   {...base,p_action:'archive',p_guard:preview.guard,p_next_date:new FormData(form).get('date')||null};
  busy=true;
  button.disabled=true;
  try{
   const done=await withLoading({title:restore?'正在恢复撤回记录':'正在清理后续节点'},async()=>checkResult(await db.rpc('case_followup_cleanup',payload)));
   dirty=false;
   collapsedStages.set(c.id,!restore);
   stageMemory.set(c.id,done.stage);
   history.replaceState(null,'','#/case/'+c.id+'?stage='+done.stage);
   await refresh();
   document.querySelector('#dialog').close();
   await render();
   notify(restore?'已恢复上次撤回的内容':'已撤回误填节点，回访安排已更新');
  }catch(error){form.querySelector('[role=alert]').textContent=cleanupError(error);}
  finally{busy=false;button.disabled=false;}
 });
}

function showPlanProductGroup(button){
 const editor=button.form?.querySelector('#plan-product-editor');
 if(editor)setPlanProductView(editor,button.dataset.planProductGroup);
}
function replaceProductRows(scope,rows){
 const plan=scope==='plan';
 const list=root.querySelector(plan?'#plan-product-rows':'#product-rows');
 list.outerHTML=productsHTML(rows,scope,Boolean(list.closest('[data-observation-guides]')));
 if(plan){
  const editor=root.querySelector('#plan-product-editor');
  setPlanProductView(editor,editor.dataset.planProductView);
 }
}
function focusObservationArea(element){
 if(!element)return;
 requestAnimationFrame(()=>{
  if(!element.isConnected)return;
  element.focus({preventScroll:true});
  element.scrollIntoView({block:'start',behavior:'instant'});
 });
}
root.addEventListener('change',event=>{
 const input=event.target,form=input.form;
 if(form?.id!=='observation-form')return;
 if(input.name==='entrySource'||input.name==='paper_sync_followup')syncPaperEntry(form,{sourceChanged:input.name==='entrySource'});
 else if(input.name==='plan_custom_dates')updatePlanDateControls(form);
 else if(input.name==='discomfort_status')syncDiscomfortFields(form);
 else if(input.name==='usage'&&input.value==='有变化'){
  const details=form.querySelector('[data-followup-product-detail]');
  if(details)details.open=true;
 }
 else return;
 updateObservationProgress();
});
root.addEventListener('change',async event=>{
 const picker=event.target;
 if(!picker.matches('[name=week_compare_reference]')||!currentCase)return;
 const c=currentCase,stage=activeStage,reference=picker.value,form=picker.form;
 const observation=obs.find(o=>o.case_id===c.id&&o.stage===stage);
 changeWeekReference(form,observation);
 if(!demo&&c.owner_id!==user?.id)rememberForm(form);
 refreshWeekReview();
 updateObservationProgress();
 try{
  await signPhotos(photos.filter(p=>p.case_id===c.id&&(p.stage===stage||p.stage===reference)));
 }catch{}
 if(picker.isConnected&&picker.value===reference&&currentCase?.id===c.id&&activeStage===stage)refreshWeekReview();
});
root.addEventListener('click',event=>{
 const cleanup=event.target.closest('[data-followup-cleanup]');
 if(cleanup){openFollowupCleanup(cleanup.dataset.followupCleanup);return;}
 const toggle=event.target.closest('[data-toggle-empty-stages]');
 if(toggle&&currentCase){
  const rail=root.querySelector('#case-stage-rail');
  const collapse=rail.dataset.collapseEmpty!=='true';
  collapsedStages.set(currentCase.id,collapse);
  rail.dataset.collapseEmpty=String(collapse);
  toggle.setAttribute('aria-expanded',String(!collapse));
  toggle.textContent=collapse?'展开待填写节点':'收起未填节点';
  return;
 }
 const paper=event.target.closest('[data-open-paper-entry]');
 const dates=event.target.closest('[data-recalculate-plan-dates]');
 if(paper){
  for(const detail of paper.form.querySelectorAll('#first-record-details,#followup-record-details,#followup-photo-details'))detail.open=true;
  paper.form.elements.entrySource.value='paper';
  syncPaperEntry(paper.form,{sourceChanged:true});
  updateObservationProgress();
  focusObservationArea(paper.form.elements.actual_date);
 }
 if(dates){recalculatePlanDates(dates.form);updateObservationProgress();}
 if(event.target.closest('[data-jump-week-review]'))focusObservationArea(root.querySelector('#week-review'));
 if(event.target.closest('[data-jump-week-plan]'))focusObservationArea(root.querySelector('#week-plan-form'));
 if(event.target.closest('[data-jump-tongue-observation]'))focusObservationArea(root.querySelector('#tongue-observation'));
 if(event.target.closest('[data-observation-save-jump]'))focusObservationArea(root.querySelector('#observation-save'));
});
function showStageArrival(caseId,stage,message){
 if(currentCase?.id!==caseId||activeStage!==stage||cleanHash()!=='/case/'+caseId+'?stage='+stage)return;
 const arrival=root.querySelector('#stage-arrival');
 if(!arrival)return;
 arrival.hidden=false;
 arrival.textContent=message;
 focusObservationArea(arrival);
}
async function advanceService(c,record){
 const next=stageDays$2(c,obs).find(n=>n>Number(record.stage.slice(1)));
 if(next){
  const stage='d'+next;
  stageMemory.set(c.id,stage);history.replaceState(null,'','#/case/'+c.id+'?stage='+stage);
  await render();
  showStageArrival(c.id,stage,stageName$2(record.stage)+'已提交，已进入'+stageName$2(stage)+'。');
 }
 else {history.replaceState(null,'','#/case/'+c.id+'?stage='+record.stage);await render();openServiceProgress('extend');}
}

installFormValidation();
