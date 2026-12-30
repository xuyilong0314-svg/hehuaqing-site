// One Gregorian birthday control for signup, account profiles and health intake.
const today = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const esc$5 = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
  const [year = '', month = '', day = ''] = String(value).split('-'), id = esc$5(prefix);
  const valid = birthDateFromParts(year, month, day).date;
  return `<fieldset class="field profile-field birth-date-field" data-birth-date><legend class="label">出生年月日（公历） <span class="profile-required gold">必填</span></legend><div class="birth-date-parts"><label for="${id}-year"><span>年</span><input class="input" id="${id}-year" name="birth_year" data-birth-part="year" type="text" inputmode="numeric" autocomplete="bday-year" pattern="[0-9]{4}" maxlength="4" placeholder="如 1968" value="${esc$5(year)}" required aria-describedby="${id}-help"></label><label for="${id}-month"><span>月</span><select id="${id}-month" name="birth_month" data-birth-part="month" autocomplete="bday-month" required aria-describedby="${id}-help">${options(12,month,'月')}</select></label><label for="${id}-day"><span>日</span><select id="${id}-day" name="birth_day" data-birth-part="day" autocomplete="bday-day" required aria-describedby="${id}-help">${options(daysInBirthMonth(year,month),day,'日')}</select></label></div><input type="hidden" name="birth_date" value="${esc$5(valid)}"><p class="help" id="${id}-help" data-birth-help aria-live="polite">直接输入4位年份，再选择月、日。</p></fieldset>`;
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

const esc$4=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
function loadingArt(theme){const key=paths[theme]?theme:'welcome';return `<div class="hhq-loading-art" data-loading-art="${key}" aria-hidden="true"><svg viewBox="0 0 140 130" focusable="false">${paths[key]}</svg><span class="hhq-art-label">${esc$4(LOADING_THEMES[key].label)}</span></div>`;}

const esc$3=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const themeFor=options=>resolveLoadingTheme({pathname:globalThis.location?.pathname||'',hash:globalThis.location?.hash||'',...options});
function loadingMarkup(title='正在打开页面',detail='已经收到您的点击，请稍候。',options={}){
 const theme=themeFor({...options,title}),wish=options.blessing??loadingBlessing(theme);
 return `<div class="hhq-loading" data-loading-theme="${theme}" role="status" aria-live="polite" aria-atomic="true">${loadingArt(theme)}<strong data-loading-title>${esc$3(title)}</strong><p data-loading-detail>${esc$3(detail)}</p><p class="hhq-loading-wish" data-loading-wish>${esc$3(wish)}</p><small data-loading-note>${esc$3(options.note??'无需重复点击，完成后会自动显示。')}</small><div class="hhq-loading-breath" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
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
const clean$1 = value => String(value ?? '').trim();
const esc$2 = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
  const selected = normalizeGender(value), id = esc$2(prefix) + '-gender';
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
  <label class="field profile-field" for="${prefix}-phone">手机号 <span class="profile-required">必填</span><input id="${prefix}-phone" name="phone" type="tel" value="${esc$2(profile.phone)}" required maxlength="24" autocomplete="tel" inputmode="tel" placeholder="大陆 11 位手机号；其他地区加国际区号"></label>${birthSummary(profile.birth_date,{showAge:true})}`;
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
  return age+(zodiac?`<span class="birth-badge">${esc$2(zodiac)}</span>`:'')+(Number.isInteger(birthday_number)&&birthday_number>=1&&birthday_number<=9?`<span class="birth-badge" title="按公历生日三角加法计算">数字性格 · ${birthday_number} 号（生日算法）</span>`:'');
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

const esc$1=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
  element.innerHTML='<div class="email-heading"><h2>邮箱验证</h2><span class="email-badge '+(status.verified?'verified':'')+'">'+(status.verified?'已验证':'尚未验证')+'</span></div><p class="email-address">'+esc$1(status.email)+'</p>'+(status.verified?'<p>已确认这个邮箱由您使用。</p>':'<p>账号已经注册，可以先使用。方便时验证邮箱，便于找回密码和接收账号通知。</p><button type="button" class="secondary" data-send-email>验证邮箱</button><a class="email-link" href="'+esc$1(verificationUrl(location))+'">已有验证邮件？</a><p class="email-feedback" role="status" aria-live="polite"></p>');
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

const ANALYTICS_URL='https://mdwbtgjyrdqfwupvadir.supabase.co';
// Public application key only; all reporting access is checked by the database.
const ANALYTICS_KEY='sb_publishable_Bv3ZwWdB9hiPxuN47w_fyg_HQgDLemO';
const PREFERENCE_KEY='hhq-analytics-preference';
const OWNER_DEVICE_KEY='hhq-analytics-owner-device';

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

const storageKey='sb-'+new URL(ANALYTICS_URL).hostname.split('.')[0]+'-auth-token';
let promise,context$1=null,authRevision=0,pendingRefresh=null,lastSession=null;const listeners=new Set();
// This is an identity-change guard only; Auth and RLS still authorize every request.
function sessionUserId(){const stored=browserSessionStorage.getItem(storageKey);if(!sessionPersistence())return lastSession?.user?.id||null;try{return JSON.parse(stored||'null')?.user?.id||null;}catch{return null;}}
function hasSession(){return Boolean(sessionUserId());}
let activeUserId=sessionUserId();
function emit(){for(const fn of listeners)fn(context$1);window.dispatchEvent(new CustomEvent('hhq-account-change',{detail:{signedIn:Boolean(context$1),isAdmin:Boolean(context$1?.is_admin),saveHistory:Boolean(context$1?.save_history)}}));}
function syncIdentity(id=sessionUserId()){
 if(id===activeUserId)return;
 activeUserId=id;authRevision++;pendingRefresh=null;context$1=null;emit();
}
function onAccount(fn){listeners.add(fn);fn(context$1);return ()=>listeners.delete(fn);}
function prepareAccount(){
 getClient().catch(()=>{});
 connectedAccountInput(ANALYTICS_URL+'/auth/v1/settings',ANALYTICS_KEY).catch(()=>{});
}
async function getClient(){
 if(!promise)promise=(async()=>{
  await loadAccountSdk();
  let client;try{if(typeof window.supabase?.createClient!=='function')throw Error('账号组件未就绪');client=window.supabase.createClient(ANALYTICS_URL,ANALYTICS_KEY,{global:{fetch:publicApiFetch(ANALYTICS_KEY)},auth:{persistSession:true,storage:browserSessionStorage,autoRefreshToken:true,detectSessionInUrl:false}});}catch(error){if(!error.code)error.code=/网站连接参数无效/.test(error.message)?'client_config_invalid':'client_init_failed';throw error;}
  client.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT'){lastSession=null;syncIdentity(null);if(context$1){context$1=null;emit();}}
   else if(['SIGNED_IN','TOKEN_REFRESHED','USER_UPDATED','INITIAL_SESSION'].includes(event)){
    lastSession=session||null;syncIdentity(session?.user?.id||null);
    if(event==='USER_UPDATED'){authRevision++;pendingRefresh=null;}
    if(event!=='INITIAL_SESSION')setTimeout(()=>refreshAccount().catch(()=>{}),0);
   }
  });return client;
 })().catch(error=>{promise=null;throw error;});return promise;
}
function refreshAccount(){
 syncIdentity();const revision=authRevision;
 // Anonymous readers need no SDK download. An initialized SDK may hold an
 // in-memory session even when durable browser storage is unavailable.
 if(!activeUserId&&!promise)return Promise.resolve(null);
 if(pendingRefresh?.revision===revision)return pendingRefresh.promise;
 const work=(async()=>{
  const db=await getClient(),{data,error}=await db.auth.getSession();if(error)throw error;
  const session=data.session,userId=session?.user?.id||null;
  if(revision!==authRevision&&userId!==sessionUserId())return null;
  lastSession=session||null;syncIdentity(userId);if(!userId)return null;
  const readRevision=authRevision;
  const current=()=>readRevision===authRevision&&sessionUserId()===userId;
  const [r,personal]=await Promise.all([db.rpc('site_reader_context'),readPersonalProfile(db,{expectedUserId:userId})]);
  if(!current())return null;if(r.error)throw r.error;
  const next={...r.data,...personal.profile,user_id:personal.user.id};
  if(next.is_admin){let excluded=true;try{excluded=localStorage.getItem(OWNER_DEVICE_KEY)!=='no';if(excluded)localStorage.setItem(OWNER_DEVICE_KEY,'yes');}catch{}if(excluded)window.dispatchEvent(new Event('hhq-analytics-optout'));}
  if(JSON.stringify(context$1)!==JSON.stringify(next)){context$1=next;emit();}return context$1;
 })();
 const pending={revision,promise:work.finally(()=>{if(pendingRefresh===pending)pendingRefresh=null;})};
 pendingRefresh=pending;return pending.promise;
}
async function readingAuthorization(){if(!context$1?.save_history)return null;const {data,error}=await(await getClient()).auth.getSession();return !error&&data.session?.user?.id===context$1.user_id?data.session.access_token:null;}
async function signOut(){
 const {error}=await(await getClient()).auth.signOut({scope:'local'});
 // The bounded transport lets the SDK clear local credentials even when offline.
 if(error&&hasSession())throw error;
 authRevision++;pendingRefresh=null;activeUserId=null;lastSession=null;context$1=null;emit();
 return {remoteRevoked:!error};
}
function friendly(error){return authIssue(error).text;}
addEventListener('storage',e=>{if(e.key===storageKey||e.key===null){syncIdentity();refreshAccount().catch(()=>{});}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshAccount().catch(()=>{});});

const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function canonicalPath(path,base='/hehuaqing-site/') {
  if(!path.startsWith(base))return null;
  let relative='/'+path.slice(base.length);
  if(relative.endsWith('/'))relative+='index.html';
  if(relative.includes('?')||relative.includes('#')||relative.includes('..')||relative.startsWith('/analytics/'))return null;
  return relative;
}
function sourceCategory(referrer,agent,origin) {
  if(/MicroMessenger/i.test(agent))return 'wechat';
  if(!referrer)return 'direct';
  try{
    const url=new URL(referrer);
    if(url.origin===origin)return 'internal';
    if(/(^|\.)(baidu|bing|google|sogou|so|yahoo)\./i.test(url.hostname))return 'search';
    if(/(^|\.)(weibo|xiaohongshu|douyin|tiktok|facebook|instagram|x|twitter)\./i.test(url.hostname))return 'social';
    return 'referral';
  }catch{return 'direct';}
}
function deviceCategory(agent,width) {
  if(/iPad|Tablet/i.test(agent)||(/Macintosh/i.test(agent)&&width<1100))return 'tablet';
  if(/Mobi|Android|iPhone/i.test(agent)||width<600)return 'mobile';
  return 'desktop';
}
function duration(value) {const n=Math.max(0,Math.round(Number(value)||0));return n<60?n+'秒':Math.floor(n/60)+'分'+(n%60?n%60+'秒':'');}
const sourceNames={wechat:'微信内打开',search:'搜索引擎',social:'社交网站',internal:'站内跳转',referral:'其他网站',direct:'直接 / 来源未知'};
const deviceNames={mobile:'手机',tablet:'平板',desktop:'电脑'};
const categoryNames={home:'首页',article:'文章',poetry:'诗集',book:'电子书',music:'音乐',tcm:'古中医',aform:'上医健康管理服务表入口',section:'栏目'};
function csvCell(value){let s=String(value??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}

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

const root=document.querySelector('#account-app');let mode='login',busy=false,profileDirty=false,context=null,history=[],view='loading',loadVersion=0,accountEpoch=0,editRevision=0,writeController=null;
const dirtyForms=new Set();
let historyState='idle',historyVersion=0,historyOwner=null,historyPending=null,historyController=null;
const date=t=>new Date(t).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
function message(text,error=false){const box=document.querySelector('#account-message');if(box){box.className='message'+(error?' error':'');box.textContent=text;box.hidden=false;if(error)box.scrollIntoView({block:'center'});}}

function showAuthError(error){
 const issue=authIssue(error),box=document.querySelector('#account-message');if(!box)return;
 box.className='message error';box.hidden=false;
 box.innerHTML='<p>'+escapeHtml(issue.text)+'</p><small class="auth-reference">问题编号：'+escapeHtml(issue.reference)+'</small>'+(issue.connection?'<div class="auth-help-actions"><button type="button" class="text-button" data-action="check-connection">检查账号连接</button><button type="button" class="text-button" data-action="copy-registration-link">复制注册网址</button></div>':'')+(isWeChat(navigator.userAgent)&&issue.connection?'<p class="auth-wechat-help">也可点微信右上角“⋯”，选择在浏览器中打开。请沿用原邮箱。</p>':'');
}
async function diagnoseConnection(){
 const box=document.querySelector('#connection-result');if(!box)return;
 box.hidden=false;box.textContent='正在检查账号连接…';
 const result=await checkAuthConnection({url:ANALYTICS_URL,key:ANALYTICS_KEY});
 box.textContent=result.text+'（'+result.reference+'）';
 if(result.ok){try{await getClient();}catch(error){const issue=authIssue(error);box.textContent='账号服务已连通，但网页组件尚未就绪。'+issue.text+'（'+issue.reference+'）';}}
}
async function copyRegistrationLink(){
 const url=new URL('./',location.href);url.search='';url.hash='';
 try{await navigator.clipboard.writeText(url.href);const box=document.querySelector('#connection-result');box.hidden=false;box.textContent='注册网址已复制，可粘贴到手机浏览器打开。';}
 catch{const box=document.querySelector('#connection-result');box.hidden=false;box.innerHTML='<span>请长按下方网址复制：</span><input class="public-registration-url" readonly aria-label="注册网址" value="'+escapeHtml(url.href)+'">';}
}

function passwordField(name,label,autocomplete,placeholder){
 const id='account-'+name;
 return `<div class="field"><label for="${id}">${label}</label><div class="password-control"><input id="${id}" name="${name}" type="password" required minlength="6" autocomplete="${autocomplete}" placeholder="${placeholder}"><button type="button" class="password-toggle" data-action="toggle-password" data-for="${id}" data-label="${label}" aria-controls="${id}" aria-label="显示${label}" aria-pressed="false">显示</button></div></div>`;
}
function returningToStudy(){
 return location.pathname==='/account/' && location.hash==='#study' && !location.search && sessionPersistence();
}
function login(note='',email=''){
 view='auth';prepareAccount();
 if(!note && returningToStudy())note='登录后将回到私人书房。';
 root.innerHTML=`<div class="auth-layout"><section class="auth-intro"><p class="eyebrow">何华清 · 我的账号</p><h1>${mode==='signup'?'从这里，开始。':'欢迎回来。'}</h1><p>一个账号，走进阅读、健康记录与团队协作。</p><p class="quote">读懂身体，<br>也读懂生活。</p></section><section class="auth-card"><div class="auth-tabs"><button type="button" data-mode="login" aria-pressed="${mode==='login'}">登录</button><button type="button" data-mode="signup" aria-pressed="${mode==='signup'}">注册</button></div><div id="account-message" role="status" ${note?'class="message"':'hidden'}>${escapeHtml(note)}</div>${!sessionPersistence()?'<p class="small">'+escapeHtml(temporarySessionNotice)+'</p>':''}<form id="account-form">${mode==='signup'?signupFields('signup'):''}<label class="field">邮箱<input name="email" type="email" required autocomplete="username" value="${escapeHtml(email)}" placeholder="能接收邮件的邮箱"></label>${mode==='signup'?'<p class="small">注册后即可登录，邮箱验证与详细资料可以到个人页稍后完成。</p>':''}${passwordField('password','密码',mode==='signup'?'new-password':'current-password','至少 6 位')}${mode==='signup'?passwordField('confirm','确认密码','new-password','再次输入密码')+'<label class="check"><input name="privacy" type="checkbox" required><span>我已阅读并同意<a href="../analytics/privacy.html" target="_blank" rel="noopener">隐私与阅读记录说明</a></span></label>':''}<button class="primary submit" type="submit">${mode==='signup'?'注册账号':'登录'}</button></form><div class="form-extra"><a href="../#home">先逛逛 →</a><a href="../zhongyi/aform/#/forgot">忘记密码</a></div><p class="small"><a href="./verify/">已有验证邮件？在这里完成验证</a></p><p class="small">已有上医健康管理服务表或团队账号？使用同一邮箱和密码即可。</p><details class="account-help"><summary>登录或注册遇到问题？</summary><button type="button" class="text-button" data-action="check-connection">检查账号连接</button><button type="button" class="text-button" data-action="copy-registration-link">复制注册网址</button></details><div id="connection-result" class="connection-result" role="status" hidden></div></section></div>`;
}
function historyMarkup(){return `<h2>我的阅读</h2><p>最近 90 天的阅读足迹。书签与精确续读位置保留在当前浏览器。</p>${historyState==='loading'?'<div class="hhq-loading-inline">'+loadingMarkup('正在找回阅读足迹','您可以先使用其他功能。',{theme:'reading',note:'读取完成后会自动显示。'})+'</div>':historyState==='error'?'<p class="empty">阅读历史暂未加载，不影响账号使用。</p><button type="button" class="secondary" data-action="retry-history">重新加载阅读历史</button>':history.length?history.map(item=>`<a class="history-row" href="${escapeHtml(item.href||'../#books')}"><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.book_title||'文章')} · 到达 ${Number(item.depth)||0}%</small></div><span class="when">${escapeHtml(date(item.last_read))}<br>再次打开 →</span></a>`).join(''):`<p class="empty">${context.save_history?'读过的书与文章，会出现在这里。':'开启“保存阅读历史”，下次在这里找回读过的内容。'}</p>`}`;}
function renderHistory(){const element=document.querySelector('#account-history');if(element&&view==='account')element.innerHTML=historyMarkup();}
function resetHistory(){historyVersion++;historyController?.abort();historyController=null;historyPending=null;historyOwner=null;history=[];historyState='idle';}
function loadHistory(db,userId,{force=false}={}){
 if(historyPending&&historyOwner===userId&&!force)return historyPending;
 historyController?.abort();const controller=new AbortController();historyController=controller;
 const version=++historyVersion,epoch=accountEpoch;historyOwner=userId;historyState='loading';renderHistory();
 const current=()=>version===historyVersion&&epoch===accountEpoch&&context?.user_id===userId&&sessionUserId()===userId&&view==='account';
 const work=(async()=>{
  try{
   let query=db.rpc('site_my_reading');if(typeof query.abortSignal==='function')query=query.abortSignal(controller.signal);
   const r=await query;if(!current())return;if(r.error)throw r.error;
   history=Array.isArray(r.data)?r.data:[];historyState='ready';renderHistory();
  }catch{if(current()){historyState='error';renderHistory();}}
 })();
 const pending=work.finally(()=>{if(historyPending===pending){historyPending=null;historyController=null;}});historyPending=pending;return pending;
}
// Only the private reader can request an issue. This check controls the account link.
async function mountFounderEntry(db, userId) {
 const nav=root.querySelector('.account-destinations');
 if(!nav || !userId)return;
 const epoch=accountEpoch;
 try{
  let query=db.rpc('founder_library');
  if(typeof query.abortSignal==='function' && typeof globalThis.AbortSignal?.timeout==='function'){
   query=query.abortSignal(AbortSignal.timeout(8000));
  }
  const {data,error}=await query;
  if(error || !(data?.owner===true || (Array.isArray(data?.issues) && data.issues.length>0)))return;
  if(!nav.isConnected || view!=='account' || epoch!==accountEpoch || context?.user_id!==userId || sessionUserId()!==userId)return;
  const link=document.createElement('a');
  link.className='primary';
  link.href='/account/founders/';
  link.textContent='私人晨读 →';
  nav.firstElementChild.after(link);
  if(data.owner===true){
   const manage=document.createElement('a');
   manage.className='secondary';
   manage.href='/account/reading-access/';
   manage.textContent='阅读授权 →';
   link.after(manage);
  }
 }catch{
  // Keep the rest of the account available when the library cannot be reached.
 }
}
function render(db){
 view='account';
 profileDirty=false;dirtyForms.clear();
 root.innerHTML=`<div class="my-reading"><header class="my-heading"><div><p class="eyebrow">我的账号</p><h1>${escapeHtml(context.display_name)}，你好。</h1><p>阅读、健康记录与团队工作台，沿用同一次登录。</p></div><button class="text-button" data-action="logout">退出登录</button></header><nav class="account-destinations"><a class="primary" href="/account/study/">私人书房 →</a><a class="primary" href="../#books">继续读书 →</a><a class="secondary" href="../zhongyi/aform/#/new">为新会员建档 ＋</a><a class="secondary" href="../zhongyi/aform/#/home">上医健康管理服务表 ↗</a><a class="secondary" href="../team/">团队工作台 ↗</a><a class="secondary" href="/longhubang/online/" data-scoreboard-access="entry" hidden style="display:none">龙虎榜 ↗</a><a class="secondary" id="scoreboard-admin-link" href="/longhubang/online/?permissions=1" data-scoreboard-access="admin" hidden style="display:none">龙虎榜权限 ↗</a>${context.is_admin?'<a class="secondary" href="../zhongyi/aform/#/students">会员账号管理 ↗</a><a class="secondary" href="../analytics/#/overview">网站管理台 ↗</a>':''}</nav><div id="account-message" role="status" hidden></div>${!sessionPersistence()?'<p class="message">'+escapeHtml(temporarySessionNotice)+'</p>':''}<section id="email-status" class="email-status" aria-label="邮箱验证"></section><form id="personal-profile" data-user-id="${escapeHtml(context.user_id)}" class="personal-profile"><h2>个人资料</h2><p>与上医健康管理服务表共用，在任一入口修改都会同步。</p>${context.profile_version!==2?'<p class="profile-notice">请补全真实姓名、出生年月日、手机号，并核对学习情况。</p>':''}${profileFields(context,'account')}<button class="secondary" type="submit">保存资料</button></form><form id="reader-settings" data-user-id="${escapeHtml(context.user_id)}" class="settings reading-settings"><div><label class="check"><input type="checkbox" name="save_history" ${context.save_history?'checked':''}><span>保存阅读历史</span></label><small>记录方式与管理见<a href="../analytics/privacy.html#reading">阅读记录说明</a>。</small></div><button class="secondary" type="submit">保存设置</button></form><section id="account-history" class="history" aria-live="polite">${historyMarkup()}</section></div>`;
 const userId=context.user_id;
 void mountFounderEntry(db,userId);
 void mountScoreboardEntries(db,root,()=>context?.user_id===userId&&sessionUserId()===userId);
}
function connectionError(){
 if(!hasSession()){if(view!=='auth')login();message('连接暂未完成，请重试或先逛逛。',true);return;}
 view='connection';
 root.innerHTML='<div class="auth-layout"><section class="auth-intro"><p class="eyebrow">我的账号</p><h1>稍后，继续阅读。</h1><p>登录信息仍保留，请检查网络后重试。</p></section><section class="auth-card"><button class="primary submit" data-action="reconnect">重新连接</button><button class="text-button" data-action="logout">退出当前账号</button><div class="form-extra"><a href="../#home">先逛逛 →</a></div></section></div>';
}
function clearAccount(note='已退出当前浏览器账号。',force=false){
 loadVersion++;accountEpoch++;editRevision++;writeController?.abort();writeController=null;context=null;resetHistory();profileDirty=false;dirtyForms.clear();busy=false;
 if(force||view!=='auth'){mode='login';login(note);}
}
async function load({forceHistory=false}={}){
 const feedback=['loading','connection'].includes(view)?beginLoading({readOnly:true,title:'正在打开您的账号',detail:'正在确认登录并读取个人资料。'}):null;
 const version=++loadVersion,epoch=accountEpoch,edit=editRevision;
 const current=()=>version===loadVersion&&epoch===accountEpoch;
 try{
  const next=await refreshAccount();if(!current())return;
  if(!next){context=null;resetHistory();if(view!=='auth')login();return;}
  const userId=next.user_id;if(userId!==sessionUserId())return;
  if(profileDirty||edit!==editRevision)return;
  if(context?.user_id!==userId)resetHistory();
  const db=await getClient();if(!current()||userId!==sessionUserId()||profileDirty||edit!==editRevision)return;
  if(returningToStudy()){
   location.replace('/account/study/');
   return;
  }
  if(location.pathname==='/account/' && location.hash==='#founders' && !location.search){
   location.replace('/account/founders/');
   return;
  }
  context=next;render(db);
  mountEmailPanel(db,document.querySelector('#email-status'));
  // Secondary history never holds up the account or re-renders an edited form.
  loadHistory(db,userId,{force:forceHistory});
 }catch(error){if(current()&&!profileDirty&&edit===editRevision)throw error;}finally{feedback?.finish();}
}
function changedAccount(){
 if(context?.user_id&&sessionUserId()!==context.user_id){
  clearAccount(hasSession()?'账号已切换，正在读取当前账号…':'已退出当前浏览器账号。',true);
  if(hasSession())load().catch(connectionError);
  return true;
 }
 return false;
}
root.addEventListener('click',async e=>{const btn=e.target.closest('button');if(!btn||busy)return;if(btn.dataset.action==='retry-history'){if(context)loadHistory(await getClient(),context.user_id,{force:true});return;}if(btn.dataset.action==='check-connection'){busy=true;btn.disabled=true;try{await withLoading({theme:'account',title:'正在检查账号连接'},diagnoseConnection);}finally{busy=false;btn.disabled=false;}return;}if(btn.dataset.action==='copy-registration-link'){await copyRegistrationLink();return;}if(btn.dataset.action==='reconnect'){busy=true;btn.disabled=true;try{await load();}catch{connectionError();}finally{busy=false;btn.disabled=false;}return;}if(btn.dataset.action==='toggle-password'){const input=document.getElementById(btn.dataset.for);if(!input)return;const show=input.type==='password';input.type=show?'text':'password';btn.textContent=show?'隐藏':'显示';btn.setAttribute('aria-pressed',String(show));btn.setAttribute('aria-label',(show?'隐藏':'显示')+btn.dataset.label);return;}if(btn.dataset.mode){if(mode===btn.dataset.mode)return;const email=root.querySelector('[name=email]')?.value||'';mode=btn.dataset.mode;login('',email);root.querySelector('[data-mode="'+mode+'"]').focus();return;}if(btn.dataset.action==='logout'){clearAccount('正在退出当前浏览器账号…',true);busy=true;btn.disabled=true;try{await withLoading({theme:'account',title:'正在退出账号'},signOut);clearAccount('已退出当前浏览器账号。',true);}catch(error){if(!hasSession())clearAccount('已退出当前浏览器账号。',true);else message(friendly(error),true);}finally{busy=false;btn.disabled=false;}}});
root.addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;const f=e.target,fields=new FormData(f),button=f.querySelector('button[type=submit]'),epoch=accountEpoch,edit=editRevision;busy=true;button.disabled=true;
 const feedback=beginLoading({title:f.id==='account-form'?(mode==='signup'?'正在注册账号':'正在确认登录'):'正在保存资料',detail:'已收到本次操作，请不要重复提交。'});const originalLabel=button.textContent;button.textContent=f.id==='account-form'?(mode==='signup'?'正在注册…':'正在登录…'):'正在保存…';
 const slow=setTimeout(()=>{if(epoch===accountEpoch&&busy)button.textContent='连接较慢，请稍候…';},3000);
 try{
  const db=await getClient();if(epoch!==accountEpoch)return;
  if(f.id==='personal-profile'||f.id==='reader-settings'){if(!f.dataset.userId||f.dataset.userId!==context?.user_id||f.dataset.userId!==sessionUserId())throw accountChanged();writeController=new AbortController();}
  if(f.id==='personal-profile'){
   const saved=await savePersonalProfile(db,profileFromForm(f),{expectedUserId:f.dataset.userId,signal:writeController.signal});if(epoch!==accountEpoch)return;context={...context,...saved.profile};if(edit===editRevision)dirtyForms.delete(f.id);profileDirty=dirtyForms.size>0;if(!profileDirty){render(db);mountEmailPanel(db,document.querySelector('#email-status'));}refreshAccount().catch(()=>{});message(edit===editRevision?'资料已保存，网站账号与上医健康管理服务表已同步。':'本次提交的资料已保存；您随后修改的内容还未保存。');
  }else if(f.id==='reader-settings'){
   await accountRequest(db,f.dataset.userId,'/rest/v1/rpc/set_site_reader_settings',{body:{p_display_name:context.display_name,p_save_history:fields.get('save_history')==='on'},signal:writeController.signal});if(epoch!==accountEpoch)return;context.save_history=fields.get('save_history')==='on';if(edit===editRevision)dirtyForms.delete(f.id);profileDirty=dirtyForms.size>0;if(!profileDirty)await load({forceHistory:true});message('设置已保存。');
  }else if(mode==='signup'){
   if(fields.get('password')!==fields.get('confirm')){message('两次密码不一致，请重新输入。',true);return;}
   const r=await db.auth.signUp({email:String(fields.get('email')).trim(),password:String(fields.get('password')),options:{data:signupProfileFromForm(f),emailRedirectTo:authReturnUrl(new URL('../zhongyi/aform/',location.href))}});if(r.error)throw r.error;f.reset();
   if(r.data.session){await load();message('注册成功，已为您登录。邮箱验证和详细资料可以稍后完成。');}else {rememberPendingEmail(fields.get('email'));location.assign(verificationUrl(location));}
  }else {
   const r=await db.auth.signInWithPassword({email:String(fields.get('email')).trim(),password:String(fields.get('password'))});if(r.error)throw r.error;f.reset();await load();
  }
 }catch(error){if(epoch!==accountEpoch)return;if(error?.code==='email_not_confirmed')rememberPendingEmail(fields.get('email'));if(error instanceof ProfileError)message(error.message,true);else if(f.id==='account-form'&&hasSession())connectionError();else if(f.id==='account-form')showAuthError(error);else message(friendly(error),true);}finally{feedback.finish();clearTimeout(slow);if(epoch===accountEpoch){busy=false;writeController=null;}button.disabled=false;button.textContent=originalLabel;}
});
root.addEventListener('change',e=>{if(e.target.matches('[data-birth-part]')){syncBirthDate(e.target.form);syncBirthSummary(e.target.form);}if(e.target.name==='birth_date')syncBirthSummary(e.target.form);if(e.target.matches('[data-study-choice]'))syncStudyField(e.target);const f=e.target.closest('#personal-profile, #reader-settings');if(f){dirtyForms.add(f.id);profileDirty=true;editRevision++;}});
root.addEventListener('input',e=>{if(e.target.matches('[data-birth-part]')){syncBirthDate(e.target.form);syncBirthSummary(e.target.form);}if(e.target.name==='birth_date')syncBirthSummary(e.target.form);const f=e.target.closest('#personal-profile, #reader-settings');if(f){dirtyForms.add(f.id);profileDirty=true;editRevision++;}});
let subscribed=false;
onAccount(next=>{if(!subscribed){subscribed=true;return;}if(changedAccount())return;if(!next){if(view==='account'||view==='connection')clearAccount();}else if(!context&&view==='auth'&&!busy)load().catch(connectionError);});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;if(changedAccount())return;if(!hasSession()){if(view!=='auth')clearAccount();return;}if(!busy&&!profileDirty)load().catch(connectionError);});
addEventListener('storage',e=>{if(e.key!==storageKey&&e.key!==null)return;if(changedAccount())return;if(!hasSession()){if(view!=='auth')clearAccount();return;}if(!busy&&!profileDirty)load().catch(connectionError);});
addEventListener('online',()=>{if(!busy&&!profileDirty&&hasSession())load().catch(connectionError);});
load().catch(connectionError);
