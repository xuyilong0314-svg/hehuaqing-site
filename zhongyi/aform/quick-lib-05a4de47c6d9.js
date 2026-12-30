const ANALYTICS_URL='https://mdwbtgjyrdqfwupvadir.supabase.co';
// Public application key only; all reporting access is checked by the database.
const ANALYTICS_KEY='sb_publishable_Bv3ZwWdB9hiPxuN47w_fyg_HQgDLemO';
const PREFERENCE_KEY='hhq-analytics-preference';
const OWNER_DEVICE_KEY='hhq-analytics-owner-device';

// Load the vendored account SDK once per page, with a recoverable deadline.
function createSdkLoader(win, doc, {timeoutMs=12000,setTimer=setTimeout,clearTimer=clearTimeout}={}) {
  let pending;
  return function load() {
    if (typeof win.supabase?.createClient === 'function') return Promise.resolve(win.supabase);
    if (pending) return pending;
    const task = new Promise((resolve,reject) => {
      const script=doc.createElement('script');
      let settled=false;
      const finish=error=>{
        if(settled)return;settled=true;clearTimer(timer);script.onload=null;script.onerror=null;
        if(error){script.remove();reject(error);}else resolve(win.supabase);
      };
      const failure=code=>Object.assign(new Error(code==='client_load_timeout'?'账号组件加载较慢，请重试。':'账号组件没有加载完成。'),{code});
      const timer=setTimer(()=>finish(failure('client_load_timeout')),timeoutMs);
      script.src=new URL('../zhongyi/aform/supabase.js',new URL("/account/sdk.js?v=20261112-complete-1",import.meta.url).href).href;
      script.async=true;
      script.onload=()=>finish(typeof win.supabase?.createClient==='function'?null:failure('client_init_failed'));
      script.onerror=()=>finish(failure('client_load_failed'));
      doc.head.append(script);
    });
    pending=task.catch(error=>{pending=null;throw error;});
    return pending;
  };
}
let loader;
function loadAccountSdk(){return (loader||(loader=createSdkLoader(window,document)))();}

// The SDK and UI share this adapter. If durable storage is unavailable, the
// current page keeps an in-memory session; credentials never go into URLs.
function createSessionStorage(provider=()=>globalThis.localStorage) {
  const memory=new Map();let storage,checked=false,persistent=false;
  function check(){
    if(checked)return;checked=true;
    try{
      storage=provider();const probe='hhq-session-check-'+Math.random().toString(36).slice(2);
      storage.setItem(probe,'1');storage.removeItem(probe);persistent=true;
    }catch{persistent=false;}
  }
  return {
    getItem(key){check();if(persistent){try{const value=storage.getItem(key);if(value===null)memory.delete(key);else memory.set(key,value);return value;}catch{persistent=false;}}return memory.get(key)||null;},
    setItem(key,value){check();memory.set(key,value);if(persistent){try{storage.setItem(key,value);}catch{persistent=false;}}},
    removeItem(key){check();memory.delete(key);try{storage?.removeItem(key);}catch{persistent=false;}},
    isPersistent(){check();return persistent;}
  };
}
const browserSessionStorage=createSessionStorage();
const sessionPersistence=()=>browserSessionStorage.isPersistent();
const temporarySessionNotice='当前浏览器暂不能保存登录状态；刷新或离开此页后可能需要重新登录。';

// One Gregorian birthday control for signup, account profiles and health intake.
const today = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const esc$2 = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = value => String(value).padStart(2, '0');
function daysInBirthMonth(year, month) {
  const y = Number(year), m = Number(month);
  if (m === 2) return !/^\d{4}$/.test(String(year)) || y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28;
  return [4, 6, 9, 11].includes(m) ? 30 : 31;
}
function birthDateFromParts(year, month, day, limit = today()) {
  const y = String(year).trim(), m = Number(month), d = Number(day);
  if (!/^\d{4}$/.test(y) || Number(y) < 1900 || Number(y) > Number(limit.slice(0, 4))) return {date:'', error:y.length === 4 ? '年份应在1900年至今年之间。' : ''};
  if (!month || !day) return {date:'', error:''};
  if (!Number.isInteger(m) || m < 1 || m > 12 || !Number.isInteger(d) || d < 1 || d > daysInBirthMonth(y, m)) return {date:'', error:'这个月没有所选日期，请重新选择。'};
  const date = `${y}-${pad(m)}-${pad(d)}`;
  return date > limit ? {date:'', error:'出生日期不能晚于今天。'} : {date, error:''};
}
const options = (count, value, unit) => '<option value="">'+unit+'</option>'+Array.from({length:count}, (_, i) => `<option value="${i+1}"${Number(value) === i+1 ? ' selected' : ''}>${i+1}${unit}</option>`).join('');
function birthDateField(value = '', prefix = 'birth') {
  const [year = '', month = '', day = ''] = String(value).split('-'), id = esc$2(prefix);
  const valid = birthDateFromParts(year, month, day).date;
  return `<fieldset class="field profile-field birth-date-field" data-birth-date><legend class="label">出生年月日（公历） <span class="profile-required gold">必填</span></legend><div class="birth-date-parts"><label for="${id}-year"><span>年</span><input class="input" id="${id}-year" name="birth_year" data-birth-part="year" type="text" inputmode="numeric" autocomplete="bday-year" pattern="[0-9]{4}" maxlength="4" placeholder="如 1968" value="${esc$2(year)}" required aria-describedby="${id}-help"></label><label for="${id}-month"><span>月</span><select id="${id}-month" name="birth_month" data-birth-part="month" autocomplete="bday-month" required aria-describedby="${id}-help">${options(12,month,'月')}</select></label><label for="${id}-day"><span>日</span><select id="${id}-day" name="birth_day" data-birth-part="day" autocomplete="bday-day" required aria-describedby="${id}-help">${options(daysInBirthMonth(year,month),day,'日')}</select></label></div><input type="hidden" name="birth_date" value="${esc$2(valid)}"><p class="help" id="${id}-help" data-birth-help aria-live="polite">直接输入4位年份，再选择月、日。</p></fieldset>`;
}
// Preserve the existing ISO save contract. Never turn an invalid day into a different birthday.
function syncBirthDate(form, {fromValue = false} = {}) {
  const box = form?.querySelector?.('[data-birth-date]'); if (!box) return;
  const year = form.elements.birth_year, month = form.elements.birth_month, day = form.elements.birth_day, stored = form.elements.birth_date;
  if (fromValue) {
    const p = stored.value.split('-'); year.value = p[0] || ''; month.value = p[1] ? String(Number(p[1])) : '';
    day.innerHTML = options(daysInBirthMonth(year.value,month.value),p[2] || '','日');
  }
  year.value = year.value.replace(/[０-９]/g, c => String(c.charCodeAt(0)-0xFF10)).replace(/[^0-9]/g, '').slice(0,4);
  const count = daysInBirthMonth(year.value,month.value), prior = day.value;
  if (day.options.length !== count+1) day.innerHTML = options(count,Number(prior) <= count ? prior : '','日');
  const result = birthDateFromParts(year.value,month.value,day.value);
  stored.value = result.date;
  const yearError = year.value && (!/^\d{4}$/.test(year.value) || Number(year.value) < 1900 || Number(year.value) > Number(today().slice(0,4)));
  year.setCustomValidity(yearError ? '请填写1900年至今年之间的4位年份。' : '');
  day.setCustomValidity(!yearError ? result.error : '');
  const help = box.querySelector('[data-birth-help]');
  help.textContent = result.error || (prior && !day.value ? '日期已清空，请重新选择这个月的日期。' : result.date ? `已填写：${year.value}年${Number(month.value)}月${Number(day.value)}日` : '直接输入4位年份，再选择月、日。');
  help.classList.toggle('birth-date-error',Boolean(result.error));
  return result;
}

// The same birth-date and mobile-number rules apply to registration and intake.
const clean$1 = value => String(value ?? '').trim();
const esc$1 = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
  let phone = clean$1(value).replace(/[\s()-]/g, '');
  if (/^\+861[3-9]\d{9}$/.test(phone)) phone = phone.slice(3);
  return phone;
}
function validPhone(value) {
  return /^(?:1[3-9]\d{9}|\+[1-9]\d{7,14})$/.test(normalizePhone(value));
}
function normalizeIdentity(values, today = identityToday()) {
  const birth_date = clean$1(values.birth_date), phone = normalizePhone(values.phone);
  if (!birth_date) throw Error('请填写出生年月日。');
  const d = new Date(birth_date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birth_date) || !Number.isFinite(d.getTime()) || d.toISOString().slice(0,10) !== birth_date || birth_date < '1900-01-01' || birth_date > today) throw Error('请填写正确的出生年月日，不能晚于今天。');
  if (!phone) throw Error('请填写手机号。');
  if (!validPhone(phone)) throw Error('请填写正确的手机号：大陆手机号填 11 位，其他地区请加国际区号（如 +852）。');
  return {birth_date, phone};
}
const genders = {male:'男', female:'女'};
function normalizeGender(value) {
  const key = clean$1(value).toLowerCase();
  if (key === 'male' || key === '男') return 'male';
  if (key === 'female' || key === '女') return 'female';
  return '';
}
function genderLabel(value) {
  return genders[normalizeGender(value)] || '';
}
function genderField(value = '', prefix = 'personal') {
  const selected = normalizeGender(value), id = esc$1(prefix) + '-gender';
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
  <label class="field profile-field" for="${prefix}-phone">手机号 <span class="profile-required">必填</span><input id="${prefix}-phone" name="phone" type="tel" value="${esc$1(profile.phone)}" required maxlength="24" autocomplete="tel" inputmode="tel" placeholder="大陆 11 位手机号；其他地区加国际区号"></label>${birthSummary(profile.birth_date,{showAge:true})}`;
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
  return age+(zodiac?`<span class="birth-badge">${esc$1(zodiac)}</span>`:'')+(Number.isInteger(birthday_number)&&birthday_number>=1&&birthday_number<=9?`<span class="birth-badge" title="按公历生日三角加法计算">数字性格 · ${birthday_number} 号（生日算法）</span>`:'');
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

// Only allow known same-site entry points. A destination never grants access.
const key='hhq-login-return-v1',ttl=30*60*1000;
function sessionStore(){try{return globalThis.sessionStorage;}catch{return null;}}
function safeHealthRoute(value=''){
 const route=String(value).replace(/^#/,'');
 if(route.length>600||/[\\\s<>]/.test(route))return '';
 if(!/^\/(home|new|due|clients|records|collect|students|account|trash|library|comparisons|member\/[a-zA-Z0-9_-]+|(?:case|edit)\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)?)(?:\?[^#]*)?$/.test(route))return '';
 const [path,query='']=route.split('?');const clean=new URLSearchParams();
 for(const [k,v] of new URLSearchParams(query))if(['stage','visit','owner'].includes(k)&&/^[a-zA-Z0-9_-]{1,100}$/.test(v))clean.set(k,v);
 return path+(clean.size?'?'+clean:'');
}
function safeReturn(value=''){
 if(value==='/morning/mine/')return value;
 if(typeof value!=='string'||value.length>900||!value.startsWith('/')||value.startsWith('//')||/[\\\s<>]/.test(value))return '';
 let url;try{url=new URL(value,'https://return.invalid');}catch{return '';}
 if(url.origin!=='https://return.invalid'||url.search||url.username||url.password)return '';
 if(url.pathname==='/zhongyi/aform/'){const route=safeHealthRoute(url.hash);return route?url.pathname+'#'+route:'';}
 if(url.pathname==='/zhongyi/aform/numbers/'&&/^(?:#(?:permissions|case\/[a-zA-Z0-9_-]+))?$/.test(url.hash))return url.pathname+url.hash;
 if(url.pathname==='/team/'&&/^(?:#[a-zA-Z0-9_/?=&%-]*)?$/.test(url.hash))return url.pathname+url.hash;
 return '';
}
function rememberReturn(value,storage=sessionStore(),now=Date.now()){
 const target=safeReturn(value);if(!target)return '';try{storage?.setItem(key,JSON.stringify({target,at:now}));}catch{}return target;
}
function pendingReturn(storage=sessionStore(),now=Date.now()){
 try{const entry=JSON.parse(storage?.getItem(key)||'null');return entry&&now-entry.at>=0&&now-entry.at<ttl?safeReturn(entry.target):'';}catch{return '';}
}
function clearReturn(storage=sessionStore()){try{storage?.removeItem(key);}catch{}}
function captureReturn(loc=globalThis.location){
 const explicit=safeReturn(new URLSearchParams(loc.search||'').get('return')||'');
 const route=safeHealthRoute(loc.hash);
 return rememberReturn(explicit||(route?'/zhongyi/aform/#'+route:''))||pendingReturn();
}
function loginHref(target){const safe=safeReturn(target);return '/zhongyi/aform/'+(safe?'?return='+encodeURIComponent(safe):'')+'#/auth';}

// Transport only: keep the existing project URL, session storage key and callback URLs.
const ACCOUNT_GATEWAY_ORIGIN = 'https://account-api.hehuaqing.com';
const PROJECT_ORIGIN = 'https://mdwbtgjyrdqfwupvadir.supabase.co';
let connections = new WeakMap();
// Only route choices live here. No persistent data, session or request body.
const ROUTE_AGE_MS = 120000, FAILURE_AGE_MS = 90000;
function accountNetworkChanged() { connections = new WeakMap(); }
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('online', accountNetworkChanged);
  window.addEventListener('offline', accountNetworkChanged);
  window.addEventListener('pageshow', e => { if (e.persisted) accountNetworkChanged(); });
  const link = window.navigator?.connection;
  if (link?.addEventListener) {
    let type = link.type || link.effectiveType;
    link.addEventListener('change', () => {
      const next = link.type || link.effectiveType;
      if (!next || type !== next) accountNetworkChanged();
      type = next;
    });
  }
}

function projectAccountUrl(input) {
  const url = new URL(input instanceof Request ? input.url : String(input));
  return url.origin === PROJECT_ORIGIN && /^\/(auth|rest)\/v1\//.test(url.pathname) ? url : null;
}

function accountConnectionInput(input, origin = ACCOUNT_GATEWAY_ORIGIN) {
  const request = input instanceof Request;
  const url = projectAccountUrl(input);
  if (!url || origin === PROJECT_ORIGIN) return input;
  if (origin !== ACCOUNT_GATEWAY_ORIGIN) throw new TypeError('未知账号线路');
  const target = ACCOUNT_GATEWAY_ORIGIN + url.pathname + url.search;
  return request ? new Request(target, input) : target;
}

// Race anonymous GET requests with the same non-secret header names used by login.
// Prefer a route that did not just fail a real request, but keep a sole survivor.
function chooseAccountOrigin(key, fetcher = fetch, timeoutMs = 12000, avoid = '') {
  const origins = [PROJECT_ORIGIN, ACCOUNT_GATEWAY_ORIGIN];
  return new Promise((resolve, reject) => {
    let controllers = [], finished = false, fallback = '', grace, retry;
    const finish = origin => {
      if (finished) return;
      finished = true;
      clearTimeout(deadline); clearTimeout(grace); clearTimeout(retry);
      controllers.forEach(c => c.abort());
      if (origin) resolve(origin);
      else reject(new TypeError('账号连接未成功，请稍后重试。'));
    };
    const deadline = setTimeout(() => finish(fallback), timeoutMs);
    const start = Date.now();
    function probe(legacy) {
      let pending = 2, transient = 0;
      controllers = origins.map(() => new AbortController());
      origins.forEach(async (origin, index) => {
        const headers = {apikey:key, Accept:'application/json'};
        if (!legacy) Object.assign(headers, {
          'Content-Type':'application/json', 'X-Client-Info':'hhq-connection-check/1',
          'X-Supabase-Api-Version':'2024-01-01'
        });
        try {
          const response = await fetcher(origin + '/auth/v1/settings', {
            method:'GET', headers, credentials:'omit', cache:'no-store',
            redirect:'error', signal:controllers[index].signal
          });
          if (finished) return;
          if (response.ok) {
            const settings = await response.json();
            if (finished) return;
            if (typeof settings?.disable_signup === 'boolean' && settings.external?.email === true) {
              if (origin !== avoid) return finish(origin);
              fallback = origin;
              grace = setTimeout(() => finish(origin), 4500);
            }
          } else if (response.status >= 500) transient++;
        } catch { transient++; }
        if (finished || --pending) return;
        // A short network handoff may drop both probes. Retry only public GETs,
        // once with the former headers, without extending the overall deadline.
        if (!fallback && !legacy && transient === 2 && Date.now()-start < 3500 && timeoutMs > 500) {
          retry = setTimeout(() => probe(true), 260);
        } else finish(fallback);
      });
    }
    probe(false);
  });
}

function resetAccountConnection(key, fetcher = fetch, ticket) {
  const state = connections.get(fetcher)?.get(key);
  if (!state) return;
  if (ticket) {
    // Stale requests may not demote a newer selection or a changed network.
    if (ticket.state !== state || ticket.pending !== state.pending || !ticket.origin) return;
    state.avoid = ticket.origin;
    state.until = Date.now()+FAILURE_AGE_MS;
  }
  // The public "check connection" action keeps recent transport failures.
  state.pending = null;
  return true;
}

async function connectedAccountInput(input, key, fetcher = fetch, ticket) {
  if (!projectAccountUrl(input)) return input;
  for (let turn=0; turn<3; turn++) {
    let bank = connections.get(fetcher);
    if (!bank) { bank = new Map(); connections.set(fetcher, bank); }
    let state = bank.get(key);
    if (!state) { state = {}; bank.set(key, state); }
    const now = Date.now();
    if (!state.pending || now >= state.expires) {
      state.expires = now+ROUTE_AGE_MS;
      const avoid = now < state.until ? state.avoid : '';
      const selection = chooseAccountOrigin(key, fetcher, 12000, avoid).then(origin => {
        // A sole surviving route can be retried. Recheck soon if it was suspect.
        if (state.pending === selection && avoid === origin) state.expires = Date.now()+8000;
        return origin;
      }).catch(error => {
        if (state.pending === selection) state.pending = null;
        throw error;
      });
      state.pending = selection;
    }
    const pending = state.pending;
    let origin;
    try { origin = await pending; }
    catch (error) { if (connections.get(fetcher) !== bank) continue; throw error; }
    if (connections.get(fetcher) !== bank || state.pending !== pending) continue;
    if (ticket) Object.assign(ticket,{state,pending,origin});
    return accountConnectionInput(input,origin);
  }
  throw new TypeError('账号连接未成功，请稍后重试。');
}

// Only the public application key belongs in this browser bundle.
function publicApiFetch(key, fetcher = fetch, {timeoutMs = 20000, logoutTimeoutMs = 4000} = {}) {
  if (!key?.startsWith('sb_publishable_')) throw new Error('网站连接参数无效，请联系管理员。');
  return async (input, init = {}) => {
    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init.headers).forEach((value, name) => headers.set(name, value));
    // The gateway requires the publishable key in apikey, never as a user JWT.
    if (headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
    headers.set('apikey', key);
    const url = new URL(input instanceof Request ? input.url : String(input));
    const accountRequest = url.origin === 'https://mdwbtgjyrdqfwupvadir.supabase.co' && /^\/(auth|rest)\/v1\//.test(url.pathname);
    if (!accountRequest) return fetcher(input, {...init, headers});
    const method = String(init.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    // Only the current user's read-only identity check may use a second route.
    // No form, token, logout, REST, storage or health request is replayed.
    const passwordLogin = method === 'POST' && url.pathname === '/auth/v1/token' &&
      url.searchParams.get('grant_type') === 'password';
    const readIdentity = method === 'GET' && url.pathname === '/auth/v1/user' &&
      !url.search && headers.has('Authorization') && !init.body;
    const controller = new AbortController();
    const callerSignal = init.signal === undefined && input instanceof Request ? input.signal : init.signal;
    let timer, onAbort, ticket;
    const stopped = new Promise((_, reject) => {
      onAbort = () => { controller.abort(); reject(callerSignal?.reason || new DOMException('Aborted', 'AbortError')); };
      if (callerSignal?.aborted) onAbort();
      else callerSignal?.addEventListener('abort', onAbort, {once:true});
      timer = setTimeout(() => {
        if (ticket?.origin) resetAccountConnection(key,fetcher,ticket);
        controller.abort();
        reject(new DOMException('账号请求超时（timeout），请使用原邮箱重试。', 'TimeoutError'));
      }, url.pathname === '/auth/v1/logout' ? logoutTimeoutMs : timeoutMs);
    });
    function checkActive() {
      if (controller.signal.aborted) throw callerSignal?.reason || new DOMException('Aborted', 'AbortError');
    }
    async function sendOnce(connected, firstRead) {
      const request = new AbortController();
      let readTimer;
      const cancel = () => request.abort();
      controller.signal.addEventListener('abort',cancel,{once:true});
      try {
        const work = (async () => {
          const result = await fetcher(connected,{...init,headers,signal:request.signal,
            credentials:'omit',cache:'no-store',redirect:'error'});
          const body = [204,205,304].includes(result.status) || method === 'HEAD' ? null : await result.arrayBuffer();
          return new Response(body,{status:result.status,statusText:result.statusText,headers:result.headers});
        })();
        if (!firstRead && !passwordLogin) return await work;
        const stalled = new Promise((_, reject) => {
          readTimer = setTimeout(() => {
            reject(new DOMException('账号请求超时（timeout）','TimeoutError')); cancel();
          }, passwordLogin ? 12000 : Math.min(7000, Math.max(1, Math.floor(timeoutMs/2))));
        });
        return await Promise.race([work,stalled]);
      } finally {
        clearTimeout(readTimer);
        controller.signal.removeEventListener('abort',cancel);
      }
    }
    async function run() {
      let failed = '', last, error;
      for (let attempt=0; attempt<2; attempt++) {
        checkActive();
        ticket = {};
        const connected = await connectedAccountInput(input,key,fetcher,ticket);
        checkActive();
        if (ticket.origin === failed) {
          ticket = null;
          if (error) throw error;
          return last;
        }
        try {
          last = await sendOnce(connected,readIdentity && attempt===0);
          if (last.status < 500) return last;
          error = null;
        } catch (e) {
          checkActive();
          if (e?.name === 'AbortError') throw e;
          error = e;
        }
        checkActive();
        const changed = resetAccountConnection(key,fetcher,ticket);
        // Warm only public GETs while the reader decides whether to submit again.
        if (passwordLogin && changed) {
          connectedAccountInput(url.origin+'/auth/v1/settings',key,fetcher).catch(()=>{});
        }
        if (!readIdentity || attempt || (!error && ![502,503,504].includes(last.status))) {
          if (error) throw error;
          return last;
        }
        failed = ticket.origin;
      }
    }
    try { return await Promise.race([stopped,run()]); }
    finally { clearTimeout(timer); callerSignal?.removeEventListener('abort',onAbort); }
  };
}

function authReturnUrl(location) {
  const url = new URL(location.origin + location.pathname);
  const target=safeReturn(new URLSearchParams(location.search||'').get('return')||'')||pendingReturn();
  const suffix=target?'?return='+encodeURIComponent(target):'';
  if (['www.hehuaqing.com', 'hehuaqing.com', 'xuyilong0314-svg.github.io'].includes(url.hostname)) {
    return 'https://www.hehuaqing.com/zhongyi/aform/'+suffix;
  }
  return url.origin + url.pathname + suffix;
}

function authCallback(hash) {
  const values = new URLSearchParams(hash.replace(/^#/, ''));
  return {
    setup: ['invite', 'magiclink', 'recovery'].includes(values.get('type')) || hash === '#/activate',
    signup: values.get('type') === 'signup',
    hasAccessToken: Boolean(values.get('access_token')),
    error: values.has('error') || values.has('error_code') ? '验证链接已过期或无法使用，请重新获取验证或重设密码邮件。' : '',
    received: values.has('access_token') || values.has('error') || values.has('error_code')
  };
}

function accountChanged() {
  const error = new Error('账号已切换，请在当前账号重新填写并保存。');
  error.code = 'account_changed';
  return error;
}

// Bind a form write to its displayed account. A later session switch must never
// redirect an old form's values into the newly signed-in account.
async function accountRequest(db, expectedUserId, path, {method='POST', body, signal, fetcher=fetch} = {}) {
  if (!expectedUserId) throw accountChanged();
  const {data,error} = await db.auth.getSession();
  if (error) throw error;
  const session = data.session;
  if (!session?.access_token || session.user?.id !== expectedUserId) throw accountChanged();
  const response = await publicApiFetch(ANALYTICS_KEY,fetcher)(ANALYTICS_URL + path, {
    method, signal,
    headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json','X-Supabase-Api-Version':'2024-01-01'},
    ...(body === undefined ? {} : {body:JSON.stringify(body)})
  });
  const payload = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const failure = new Error(payload?.msg || payload?.message || '账号服务暂未完成请求。');
    failure.code = payload?.code || payload?.error_code;
    failure.status = response.status;
    throw failure;
  }
  return payload;
}

// Website and health archives use the same authenticated user's personal profile.
// Auth user metadata is the shared source; existing name/class tables are projections
// for the member list, never a source of permissions.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean = value => String(value ?? '').trim();
class ProfileError extends Error {
  constructor(message, partial = false) { super(message); this.name = 'ProfileError'; this.partial = partial; }
}
function normalizeProfile(values) {
  const display_name = clean(values.display_name).replace(/\s+/g, ' ');
  const location = clean(values.location);
  const has_studied = values.has_studied === true || values.has_studied === 'yes' ? true : values.has_studied === false || values.has_studied === 'no' ? false : null;
  let class_name = has_studied === false ? '' : clean(values.class_name);
  if (!display_name || display_name.length > 40 || !/^[\p{L}\p{M}][\p{L}\p{M} .·•・’'-]*$/u.test(display_name)) throw new ProfileError('请填写真实姓名（最多 40 字），请勿使用网名、表情或数字。');
  if (location.length > 80) throw new ProfileError('所在地请填写省、市或地区，最多 80 字。');
  if (has_studied === null) throw new ProfileError('请选择是否参加过古中医阴阳五行舌学习。');
  if (has_studied && (!class_name || class_name.length > 80 || !/[1-9一二三四五六七八九十百壹贰叁肆伍陆柒捌玖拾]/.test(class_name))) throw new ProfileError('参加过学习的，请填写第几期；复训可填写多个期数。');
  if (/^[1-9]\d*$/.test(class_name)) class_name = '第' + class_name + '期';
  let identity;try { identity = normalizeIdentity(values); } catch (error) { throw new ProfileError(error.message); }
  const gender=values.gender===undefined?{}:{gender:normalizeGender(values.gender)};
  return {display_name, ...identity, ...gender, location, has_studied, class_name, profile_version: 2};
}
// Registration collects the shared identity; learning information can be completed later.
function signupFields(prefix='signup') {
  return `<label class="field profile-field" for="${prefix}-name">真实姓名<input id="${prefix}-name" name="display_name" type="text" required maxlength="40" autocomplete="name" placeholder="请填写真实姓名"></label>${identityFields({},prefix)}`;
}
function signupProfileFromForm(form) {
  syncBirthDate(form);
  const data=new FormData(form),name=clean(data.get('display_name')).replace(/\s+/g,' ');
  const checked=normalizeProfile({display_name:name,birth_date:data.get('birth_date'),phone:data.get('phone'),gender:data.has('gender')?data.get('gender'):undefined,location:'',has_studied:false,class_name:''});
  return {display_name:checked.display_name,birth_date:checked.birth_date,phone:checked.phone,...(checked.gender?{gender:checked.gender}:{}),identity_version:1};
}
function profileFromForm(form) {
  syncBirthDate(form);
  const data = new FormData(form);
  const values=Object.fromEntries(['display_name','birth_date','phone','location','has_studied','class_name'].map(key=>[key,data.get(key)]));
  if(data.has('gender'))values.gender=data.get('gender');
  return normalizeProfile(values);
}
function resolveProfile(user, legacy = {}) {
  const meta = user?.user_metadata || {};
  const gender=normalizeGender(meta.gender);
  const genderValue=gender?{gender}:{};
  if ([1,2].includes(meta.profile_version)) return {
    display_name: clean(meta.display_name), birth_date: clean(meta.birth_date), phone: clean(meta.phone), location: clean(meta.location),
    has_studied: typeof meta.has_studied === 'boolean' ? meta.has_studied : null,
    class_name: meta.has_studied === false ? '' : clean(meta.class_name), ...genderValue, profile_version: meta.profile_version
  };
  const class_name = clean(legacy.class_name || meta.class_name);
  return {display_name: clean(legacy.display_name || meta.display_name), birth_date: clean(meta.birth_date), phone: clean(meta.phone), location: clean(meta.location), has_studied: class_name ? true : null, class_name, ...genderValue, profile_version: 0};
}
function profileFields(profile = {}, prefix = 'personal') {
  const studied = profile.has_studied === true ? 'yes' : profile.has_studied === false ? 'no' : '';
  return `<div class="profile-fields" data-profile-fields>
    <label class="profile-field" for="${prefix}-name">真实姓名 <span class="profile-required">必填</span><input id="${prefix}-name" name="display_name" type="text" value="${esc(profile.display_name)}" required maxlength="40" autocomplete="name" placeholder="请填写真实姓名" aria-describedby="${prefix}-name-help"></label>
    <p class="profile-help" id="${prefix}-name-help">必须使用真实姓名，请勿填写网名或昵称。</p>
    ${identityFields(profile,prefix)}
    <label class="profile-field" for="${prefix}-location">所在地 <span class="profile-optional">选填</span><input id="${prefix}-location" name="location" type="text" value="${esc(profile.location)}" maxlength="80" autocomplete="address-level2" placeholder="例如：福建省泉州市" aria-describedby="${prefix}-location-help"></label>
    <p class="profile-help" id="${prefix}-location-help">填写省、市或地区即可，无需详细住址。</p>
    <label class="profile-field" for="${prefix}-studied">是否参加过古中医阴阳五行舌学习 <span class="profile-required">必选</span><select id="${prefix}-studied" name="has_studied" required data-study-choice aria-controls="${prefix}-course"><option value="" ${studied === '' ? 'selected' : ''}>请选择</option><option value="no" ${studied === 'no' ? 'selected' : ''}>尚未参加</option><option value="yes" ${studied === 'yes' ? 'selected' : ''}>已参加学习</option></select></label>
    <div id="${prefix}-course" data-course-field ${studied !== 'yes' ? 'hidden' : ''}><label class="profile-field" for="${prefix}-class">学习期数 <span class="profile-required">已学习者必填</span><input id="${prefix}-class" name="class_name" type="text" value="${esc(profile.class_name)}" maxlength="80" placeholder="例如：第六期；复训可填第四期、第六期" ${studied === 'yes' ? 'required' : 'disabled'} aria-describedby="${prefix}-course-help"></label><p class="profile-help" id="${prefix}-course-help">请按实际参加的期数填写。</p></div>
  </div>`;
}
function syncStudyField(select) {
  const group = select.closest('[data-profile-fields]');
  if (!group) return;
  const enabled = select.value === 'yes', field = group.querySelector('[data-course-field]'), input = field.querySelector('input');
  field.hidden = !enabled; input.disabled = !enabled; input.required = enabled;
}
function result(response) { if (response.error) throw response.error; return response.data; }
async function synchronize(db, user, legacy) {
  const profile = resolveProfile(user, legacy);
  if (profile.profile_version !== 2) return profile;
  // Recheck before projecting self-entered metadata into existing tables.
  const normalized = normalizeProfile(profile);
  if (!legacy || legacy.display_name !== normalized.display_name || (legacy.class_name || '') !== normalized.class_name) {
    const saved = result(await db.from('profiles').update({display_name: normalized.display_name, class_name: normalized.class_name}).eq('id', user.id).select('id').single());
    if (saved?.id !== user.id) throw new Error('profile_sync_failed');
  }
  return normalized;
}
async function readPersonalProfile(db, {legacy, expectedUserId} = {}) {
  const {user} = result(await db.auth.getUser());
  if (!user) throw new Error('login_required');
  if ((expectedUserId && user.id !== expectedUserId) || (legacy?.id && legacy.id !== user.id)) throw new Error('account_changed');
  if (legacy === undefined) legacy = result(await db.from('profiles').select('id,display_name,class_name').eq('id', user.id).maybeSingle());
  const profile = await synchronize(db, user, legacy);
  return {profile, user};
}
async function savePersonalProfile(db, values, {expectedUserId,signal,fetcher} = {}) {
  const profile = normalizeProfile(values);
  let saved = false;
  try {
    const user = await accountRequest(db,expectedUserId,'/auth/v1/user',{method:'PUT',body:{data:profile},signal,fetcher});
    if (!user) throw new Error('login_required');
    if (user.id !== expectedUserId) throw accountChanged();
    saved = true;
    const current = result(await db.auth.getSession()).session;
    if (current?.user?.id !== expectedUserId) throw accountChanged();
    const legacy = result(await db.from('profiles').select('id,display_name,class_name').eq('id', user.id).maybeSingle());
    await synchronize(db, user, legacy);
    return {profile, user};
  } catch (error) {
    if (error.code === 'account_changed' || error.name === 'AbortError') throw error;
    if (saved) throw new ProfileError('个人资料已保存，姓名与期数的同步暂未完成。请再次点击“保存资料”重试。', true);
    throw error;
  }
}

// Only public error categories and anonymous connection checks. No credentials are retained.
const isWeChat = (ua = '') => /MicroMessenger/i.test(ua);

function authIssue(error) {
  const code = String(error?.code || '').toLowerCase();
  const name = String(error?.name || '');
  const message = String(error?.message || '');
  const status = Number(error?.status) || 0;
  const issue = (reference, text, connection = false) => ({reference, text, connection});
  if (code === 'account_changed') return issue('AUTH-ACCOUNT-CHANGED', '账号已切换，请在当前账号重新填写并保存。');
  if (name === 'TimeoutError' || code === 'request_timeout' || /账号请求超时/.test(message)) return issue('AUTH-TIMEOUT', '账号服务响应较慢，填写的内容已保留。结果尚未确认，请稍后用原邮箱登录或重试，不用换邮箱注册。', true);
  if (code === 'client_load_timeout') return issue('AUTH-CLIENT-TIMEOUT', '账号组件加载较慢，填写的内容已保留。请稍后再次点击登录或注册。', true);
  if (code === 'client_load_failed') return issue('AUTH-CLIENT-LOAD', '账号组件没有加载完成。填写的内容还在，请重新连接后再试。', true);
  if (code === 'client_config_invalid' || /网站连接参数无效/.test(message)) return issue('AUTH-CLIENT-CONFIG', '账号连接配置未更新，请刷新页面后再试。', true);
  if (code === 'client_init_failed') return issue('AUTH-CLIENT-INIT', '账号组件暂时未能启动。请重新连接；仍不成功时可在手机浏览器中打开。', true);
  if (['email_exists','user_already_exists'].includes(code) || /already.*registered|already.*exists/i.test(message)) return issue('AUTH-EXISTS', '这个邮箱已经注册，请直接登录。忘记密码时，可用原邮箱找回。');
  if (code === 'invalid_credentials' || /Invalid login/i.test(message)) return issue('AUTH-CREDENTIALS', '邮箱或密码不正确，请重新输入。');
  if (code === 'email_not_confirmed' || /Email not confirmed/i.test(message)) return issue('AUTH-EMAIL-STATE', '请打开注册邮箱中的验证邮件，点击链接后再登录。');
  if (['email_address_invalid','validation_failed','bad_json'].includes(code) || /Unable to validate email|invalid email/i.test(message)) return issue('AUTH-INPUT', '请检查邮箱地址和填写内容，确认没有多余空格或中文符号。');
  if (code === 'weak_password' || /weak_password|pwned|Password is known/i.test(message)) return issue('AUTH-PASSWORD', '这个密码暂时无法使用，请换一个至少 6 位的密码，两次输入保持一致。');
  if (code === 'password_too_short' || /password.*at least|password.*short/i.test(message)) return issue('AUTH-PASSWORD', '密码至少需要 6 位，两次输入保持一致。');
  if (code.startsWith('over_') || status === 429 || /rate limit|too many/i.test(message)) return issue('AUTH-RATE-LIMIT', '操作较频繁，请稍后再试，不用换邮箱重新注册。');
  if (['signup_disabled','email_provider_disabled'].includes(code)) return issue('AUTH-SIGNUP-DISABLED', '注册服务暂时不可用，请稍后再试。');
  if (code === 'captcha_failed') return issue('AUTH-CAPTCHA', '账号安全检查未通过，请稍后重试。');
  if (code === 'email_address_not_authorized') return issue('AUTH-MAIL-SERVICE', '邮件服务暂时无法处理，请联系网站管理员。');
  if (status >= 500 || ['unexpected_failure','hook_timeout','hook_timeout_after_retry'].includes(code) || /Database error/i.test(message)) return issue('AUTH-SERVICE', '账号服务暂时异常，填写的内容已保留。请稍后再试。', true);
  if (name === 'AuthRetryableFetchError' || name === 'AbortError' || name === 'TimeoutError' || code === 'request_timeout' || /Failed to fetch|Load failed|NetworkError|network request|连接未成功|timed? ?out/i.test(message)) return issue('AUTH-CONNECTION', '连接中断，填写的内容已保留。请用原邮箱再试一次，系统会重新选择线路。若仍失败，可切换 Wi-Fi 和手机流量后重试。', true);
  if (/LockAcquireTimeout|NavigatorLockAcquireTimeout/.test(name) || /acquir.*lock/i.test(message)) return issue('AUTH-BROWSER-BUSY', '账号连接正被另一页面使用，请关闭其他登录页后重试。', true);
  return issue('AUTH-UNEXPECTED' + (status ? '-' + status : ''), '暂时未能完成，填写的内容已保留。请检查账号连接，并将下方问题编号告知管理员。', true);
}

async function checkAuthConnection(config, fetcher = fetch, timeoutMs = 20000) {
  // An explicit connection check must not reuse a previously selected route.
  resetAccountConnection(config.key,fetcher);
  const controller = new AbortController();
  const started = Date.now();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await publicApiFetch(config.key, fetcher)(new URL('/auth/v1/settings', config.url).href, {
      method: 'GET', headers: {apikey: config.key, Accept: 'application/json'},
      signal: controller.signal, cache: 'no-store', credentials: 'omit'
    });
    if (!response.ok) return {ok: false, reference: 'CHECK-HTTP-' + response.status, text: '账号服务有响应，但暂时无法正常使用，请稍后重试。'};
    const settings = await response.json();
    if (settings.disable_signup || settings.external?.email !== true) return {ok: false, reference: 'CHECK-SIGNUP-OFF', text: '已连通账号服务，但邮箱注册暂未开放。'};
    return {ok: true, reference: 'CHECK-OK', text: settings.mailer_autoconfirm ? '账号服务已响应，邮箱注册已开放。请用原邮箱继续，登录结果以提交后为准。' : '账号服务已响应，邮箱注册已开放。请继续登录或注册，注册后请打开邮箱中的验证链接。', elapsedMs: Date.now() - started};
  } catch (error) {
    return {ok: false, reference: controller.signal.aborted ? 'CHECK-TIMEOUT' : 'CHECK-CONNECTION', text: '这个页面暂时无法连通账号服务。可切换网络，或从微信右上角“⋯”选择在浏览器中打开后重试。'};
  } finally { clearTimeout(timer); }
}

export { ANALYTICS_URL as A, profileFields as B, rememberReturn as C, syncBirthSummary as D, syncCaseIdentity as E, syncStudyField as F, profileFromForm as G, savePersonalProfile as H, authReturnUrl as I, signupProfileFromForm as J, ProfileError as K, authCallback as L, OWNER_DEVICE_KEY as O, PREFERENCE_KEY as P, ANALYTICS_KEY as a, browserSessionStorage as b, connectedAccountInput as c, authIssue as d, birthDateFromParts as e, birthDateField as f, syncBirthDate as g, birthBadges as h, genderBadge as i, ageFromBirthDate as j, genderLabel as k, loadAccountSdk as l, captureReturn as m, safeHealthRoute as n, pendingReturn as o, publicApiFetch as p, clearReturn as q, readPersonalProfile as r, sessionPersistence as s, birthSummary as t, caseIdentity as u, genderField as v, normalizeIdentity as w, normalizeGender as x, signupFields as y, temporarySessionNotice as z };
