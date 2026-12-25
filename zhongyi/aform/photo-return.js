// The WebView can be rebuilt by the host while the system picker is open.
// A ticket is only a short-lived hint. The signed-in account, current ownership,
// consent, and currently available stages are all checked again on return.
export const inWechat = /MicroMessenger/i.test(globalThis.navigator?.userAgent || '');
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
export async function prepareReturn(viewer,c,stage) {
  if(!inWechat || !viewer || c?.owner_id!==viewer || !c.consent_photo)return null;
  try {
    const nonce=hex(crypto.getRandomValues(new Uint8Array(16)));
    return {nonce,stage,binding:await binding(nonce,viewer,c.id,stage)};
  } catch {return null;}
}
export function rememberPicker(scope,phase='picker'){
  if(!scope)return;
  const ticket={...scope,at:Date.now(),phase};
  write('sessionStorage',ticket);
  write('localStorage',ticket);
}
export function forgetPicker(scope){
  if(!scope)return;
  try{if(sessionStorage.getItem(key+'-once')===scope.nonce)sessionStorage.removeItem(key+'-once');}catch{}
  for(const storage of ['sessionStorage','localStorage']){
    if(read(storage)?.nonce===scope.nonce)write(storage,null);
  }
}
export function clearMyPicker(){
  forgetPicker(current('sessionStorage'));
}
export async function matchPicker(viewer,cases,route,hasStage){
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
export function showReturn(ticket,count) {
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

export function offerReturn(root){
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
