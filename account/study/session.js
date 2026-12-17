import {mount} from './study.js?v=reading-20261217a';
const desk=document.getElementById('desk');
let rev=0, api, db, ui, uid, controller, unsubscribe, paused=false, editGuard=false, resume=0;
function reset(){
 rev++;clearTimeout(resume);editGuard=false;
 controller?.abort();unsubscribe?.();unsubscribe=null;ui?.dispose();ui=null;uid=null;
 document.getElementById('prompt').close('no');
 desk.hidden=false;desk.replaceChildren();
}
function gate(note,login=false,button='重新核验'){
 reset();
 desk.innerHTML='<div class="idle"><h1>私人书房</h1><p role="status"></p><div></div></div>';
 desk.querySelector('p').textContent=note;
 const entry=desk.querySelector('.idle div');
 if(login){
  const a=document.createElement('a');a.href='/account/#study';a.className='primary';a.textContent='登录我的账号';entry.append(a);
 }else if(button){
  const b=document.createElement('button');b.className='primary';b.textContent=button;b.onclick=()=>{paused=false;openRoom()};entry.append(b);
 }
}
function closeRoom(){paused=true;gate('书房已收起。',false,'重新打开')}
function changed(){
 gate('账号状态已改变。请重新打开书房。');
 if(!document.hidden&&!paused)resume=setTimeout(openRoom,60);
}
async function openRoom(){
 if(document.hidden||paused)return;
 gate('正在核对账号…',false,'');const t=rev;
 try{
   api=await import('/account/client.js?v=20261121-gender-1');
   if(t!==rev)return;
   if(!api.sessionUserId())return gate('请使用你的网站账号登录。',true);
   db=await api.getClient();if(t!==rev)return;
   const {data,error}=await db.auth.getSession();
   if(t!==rev)return;
   if(error)throw error;
   uid=data.session?.user?.id;
   if(!uid||uid!==api.sessionUserId())return gate('请重新登录你的网站账号。',true);
   const who=uid;
   controller=new AbortController();const signal=controller.signal;
   const current=()=>t===rev&&uid===who&&api.sessionUserId()===who&&!signal.aborted;
   const sub=db.auth.onAuthStateChange((event,s)=>{
     if(t===rev&&(event==='SIGNED_OUT'||s?.user?.id!==who))changed();
   });
   if(t!==rev){sub.data.subscription.unsubscribe();return}
   unsubscribe=()=>sub.data.subscription.unsubscribe();
   const rpc=async(name,args={})=>{
     if(!current()||document.hidden)throw Error();
     const r=await db.rpc(name,args).abortSignal(signal);
     if(!current())throw Error();
     if(r.error)throw {code:r.error.code,status:r.status};
     return r.data;
   };
   ui=mount({rpc,alive:current,leave:closeRoom,lock:closeRoom});
 }catch{if(t===rev)gate('暂时无法核对账号，请检查网络后重试。')}
}
addEventListener('storage',event=>{if(!event.key||event.key===api?.storageKey)changed()});
addEventListener('pagehide',()=>{gate('已收起私人内容。',false,'打开书房')});
addEventListener('pageshow',event=>{if(event.persisted&&!paused)openRoom()});
document.addEventListener('visibilitychange',async()=>{
 if(paused)return;
 if(document.hidden){
   if(ui?.editing&&!ui.writing){
     editGuard=true;desk.hidden=true;document.getElementById('prompt').close('no');
     document.getElementById('notice').hidden=true;
   }else gate('已收起私人内容。',false,'打开书房');
   return;
 }
 if(editGuard){
   const t=rev;
   try{
     const {data,error}=await db.auth.getSession();
     if(t!==rev||document.hidden)return;
     if(error||!uid||api.sessionUserId()!==uid||data.session?.user?.id!==uid)return changed();
     const r=await db.rpc('study_action',{p_action:'library',p_data:{}}).abortSignal(controller.signal);
     if(t!==rev||document.hidden)return;
     if(r.error||!r.data?.owner||uid!==api.sessionUserId())return changed();
     editGuard=false;desk.hidden=false;
   }catch{if(t===rev)changed()}
 }else openRoom();
});
if(window.top===window)openRoom();else {paused=true;gate('请直接打开网站阅读。',false,'')}
