export const base='/morning/',bj=()=>new Date(Date.now()+8*3600e3).toISOString(),today=()=>bj().slice(0,10),hr=()=>+bj().slice(11,13)
export const dateRx=/^20\d\d-[01]\d-[0-3]\d$/,route=d=>base+d+'/'
export function get(k,d=null){try{return localStorage.getItem('hhq.morning.'+k)??d}catch{return d}}
export function put(k,s){try{if(s==null)localStorage.removeItem('hhq.morning.'+k);else localStorage.setItem('hhq.morning.'+k,String(s));return true}catch{return false}}
export function publicEntries(arr){return arr.filter(x=>x&&dateRx.test(x.date)&&typeof x.title==='string'&&x.date<=today()&&(x.date!==today()||hr()>=7)).sort((a,b)=>b.date.localeCompare(a.date)).filter((e,i,a)=>!i||e.date!==a[i-1].date)}
export async function fetchJSON(path){const c=new AbortController(),t=setTimeout(()=>c.abort(),9500)
try{let res=await fetch(base+path,{signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error(path);return await res.json()}finally{clearTimeout(t)}}
export async function list(){let r=await fetchJSON('archive.json?at='+Math.floor(Date.now()/60000));if(!Array.isArray(r))throw Error('archive');return publicEntries(r)}
export async function load(e){if(!dateRx.test(e.date))throw Error('date');let data=await fetchJSON(e.date+'/issue.json?v='+encodeURIComponent(e.rev||'1'))
if(data.date!==e.date||data.title!==e.title||!data.briefs?.length||!data.feature?.sections?.length||!data.quiz?.question)throw Error('mismatch')
return data}
