const base='/morning/',bj=()=>new Date(Date.now()+8*3600e3).toISOString(),today=()=>bj().slice(0,10),hr=()=>+bj().slice(11,13);
const dateRx=/^20\d\d-[01]\d-[0-3]\d$/,route=d=>base+d+'/';
function get(k,d=null){try{return localStorage.getItem('hhq.morning.'+k)??d}catch{return d}}
function put(k,s){try{if(s==null)localStorage.removeItem('hhq.morning.'+k);else localStorage.setItem('hhq.morning.'+k,String(s));return true}catch{return false}}
function publicEntries(arr){return arr.filter(x=>x&&dateRx.test(x.date)&&typeof x.title==='string'&&x.date<=today()&&(x.date!==today()||hr()>=7)).sort((a,b)=>b.date.localeCompare(a.date)).filter((e,i,a)=>!i||e.date!==a[i-1].date)}
async function fetchJSON(path){const c=new AbortController(),t=setTimeout(()=>c.abort(),9500);
try{let res=await fetch(base+path,{signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error(path);return await res.json()}finally{clearTimeout(t);}}
async function list(){let r=await fetchJSON('archive.json?at='+Math.floor(Date.now()/60000));if(!Array.isArray(r))throw Error('archive');return publicEntries(r)}
async function load(e){if(!dateRx.test(e.date))throw Error('date');let data=await fetchJSON(e.date+'/issue.json?v='+encodeURIComponent(e.rev||'1'));
if(data.date!==e.date||data.title!==e.title||!data.briefs?.length||!data.feature?.sections?.length||!data.quiz?.question)throw Error('mismatch')
return data}

// Reader records stay entirely in this origin's localStorage. Never serialize DOM or
// append form values to URLs. Use explicit keys so deletion cannot touch other pages.
const PREFIX = "hhq.morning.private.v1.";
const PAUSE = PREFIX + "paused";
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const OPTIONS = ["会", "不会", "还看不清"];
const bookTime = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second:"2-digit", hourCycle:"h23"
});
const clock = t => Number.isFinite(Date.parse(t)) ? bookTime.format(new Date(t)) : "时间不详";
const nowISO = () => new Date().toISOString();
const bjDay = () => new Date(Date.now() + 28800000).toISOString().slice(0,10);
const clean = x => typeof x === "string" ? x : "";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function btn(title, run, cls = "") {
  const b = el("button", "mn-btn " + cls, title);
  b.type = "button";
  b.addEventListener("click", run);
  return b;
}
function disclosure(title, cls = "") {
  const x = el("details", "mn-details " + cls);
  x.append(el("summary", "", title));
  return x;
}
function editArea(label, placeholder, max, initial = "") {
  const text = el("textarea", "mn-input");
  text.maxLength = max;
  text.rows = max > 500 ? 4 : 2;
  text.placeholder = placeholder;
  text.value = initial;
  text.setAttribute("aria-label", label);
  text.setAttribute("autocomplete", "off");
  text.spellcheck = false;
  return text;
}
function validAnswer(a) {
  return a && OPTIONS.includes(a.choice) && Number.isFinite(Date.parse(a.at))
    && typeof a.reason === "string" && (a.confidence == null ||
    (Number.isInteger(a.confidence) && a.confidence >= 0 && a.confidence <= 100));
}
function entry(day) {
  if (!DAY.test(day)) throw Error("date");
  const raw = localStorage.getItem(PREFIX + day);
  if (raw == null) return {date: day, answers: [], note: "", favorite: false};
  const x = JSON.parse(raw);
  if (x?.date !== day || !Array.isArray(x.answers) || !x.answers.every(validAnswer)
      || typeof x.note !== "string" || typeof x.favorite !== "boolean")
    throw Error("invalid entry");
  return x;
}
function allDays() {
  const days = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(PREFIX)) {
      const day = key.slice(PREFIX.length);
      if (DAY.test(day)) days.push(day);
    }
  }
  return days.sort().reverse();
}
function downloadEntries() {
  const data = {title: "何华清的世界晨报 · 我的记录", version: 1, exportedAt: nowISO(),
    records: allDays().map(entry)};
  const file = new Blob([JSON.stringify(data, null, 2)], {type:"application/json;charset=utf-8"});
  const link = el("a");
  link.download = "晨报-我的记录-" + bjDay() + ".json";
  link.href = URL.createObjectURL(file);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
const LABELS = ["未分类", "摘录", "反方证据", "思维方法", "复盘与修正", "行动灵感"];
const hint = s => el("p", "mn-hint", s);
const group = cls => el("div", cls);
function speak() {
  const x = hint("");
  x.setAttribute("role", "status");
  return x;
}
function select(label, labels) {
  const s = el("select", "mn-input");
  s.setAttribute("aria-label", label);
  for (const text of labels) s.append(new Option(text, text));
  return s;
}
function links$1(items) {
  const row = group("mn-refs");
  for (const ref of (Array.isArray(items) ? items : [])) {
    if (!Array.isArray(ref) || !/^https:\/\//i.test(ref[1])) continue;
    const a = el("a", "", ref[0]);
    a.href = ref[1];
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    row.append(a);
  }
  return row;
}
function sayAnswer(target, name, a) {
  if (!a) return;
  target.append(el("b", "mn-label", name + "  ·  " + a.choice +
    (a.confidence == null ? "" : "  " + a.confidence + "%")));
  target.append(hint(clock(a.at) + (a.afterReading ? " · 揭晓后作答" : "")));
  if (a.reason) target.append(el("p", "mn-written", a.reason));
}
function comparison(item, record, closed) {
  const {answers = [], note = ""} = record || {};
  const row = group("mn-compare");
  if (answers.length && record.question && record.question !== item.question)
    row.append(hint("本期问题有修订。初判时的题目为“" + record.question + "”"));
  if (answers.length) {
    const first = group("mn-col mn-local");
    sayAnswer(first, "初判", answers[0]);
    row.append(first);
  }
  if (closed) {
    const outcome = group("mn-col");
    outcome.append(el("b", "mn-label", "核验结果"));
    outcome.append(el("p", "", item.result?.text || "尚无可核实的结果，等资料公布后再回看。"));
    if (item.result?.refs) outcome.append(links$1(item.result.refs));
    row.append(outcome);
  }
  if (answers.length > 1 || (closed && note)) {
    const last = group("mn-col mn-local");
    if (answers.length > 1) sayAnswer(last, "更新", answers[answers.length - 1]);
    if (closed && note) last.append(el("b", "mn-label", "我的回看"), el("p", "mn-written", note));
    row.append(last);
  }
  if (answers.length > 2) {
    const more = disclosure("查看中间的 " + (answers.length - 2) + " 次修改", "mn-local");
    answers.slice(1,-1).forEach(a => sayAnswer(more, "更新", a));
    row.append(more);
  }
  return row;
}
function isClosed(q) {
  return !!q.result || !DAY.test(q.due) || bjDay() >= q.due;
}
function getEditor(q) {
  const panel = group("mn-editor");
  panel.append(el("h3", "", "编辑判断"));
  for (const [caption, text] of [["支持", q.yes], ["反方", q.no], ["判断", q.verdict]]) {
    if (!text) continue;
    const p = el("p");
    p.append(el("b", "mn-label", caption + "　"), document.createTextNode(text));
    panel.append(p);
  }
  if (q.refs) panel.append(links$1(q.refs));
  return panel;
}
let dispose;
function mountMine({box, space, issue, archive = []}) {
  dispose?.();
  const {date, title, quiz: q} = issue;
  const all = new Map(archive.filter(x => DAY.test(x.date)).map(x => [x.date,x]));
  const item = {date, title, ...q, result: q.result || all.get(date)?.result};
  all.set(date, item);
  let paused = false, blocked = false, local, editing = false;
  let revealed = false, preview, dirty = false, checkTimer, quizDirty = false;
  let stop = false;
  const subscriptions = [];
  function listen(type, handler) {
    window.addEventListener(type, handler);
    subscriptions.push(() => window.removeEventListener(type, handler));
  }
  dispose = () => {
    stop = true;
    clearTimeout(checkTimer);
    subscriptions.forEach(fn => fn());
  };
  function load() {
    blocked = false;
    try {
      paused = localStorage.getItem(PAUSE) === "1";
      local = entry(date);
    } catch {
      blocked = paused = true;
      local = {date, answers: [], note: "", favorite: false};
    }
  }
  function setEntry(change, feedback) {
    try {
      if (blocked || localStorage.getItem(PAUSE) === "1") {
        feedback.textContent = "当前未开启本机保存。";
        return false;
      }
      const data = entry(date);
      if (!change(data)) return false;
      Object.assign(data, {title, question:data.question || q.question, due:q.due, updatedAt:nowISO()});
      if (data.note || data.favorite || data.answers.length)
        localStorage.setItem(PREFIX + date, JSON.stringify(data));
      else localStorage.removeItem(PREFIX + date);
      local = data;
      return true;
    } catch {
      feedback.textContent = "未能写入本机。请检查浏览器的存储权限和剩余空间。";
      return false;
    }
  }
  function storageText() {
    if (blocked) return "本机记录无法读取。可以阅读、练习，本页不保存。";
    if (paused) return "保存已关闭。新判断只在本页暂留，刷新后消失。";
    return "判断与理由只存于当前浏览器。";
  }

  // Keep the public text independent from the reader's records and inputs.
  const controls = group("mn-local");
  const verdict = getEditor(q);
  const before = group("mn-forecast");
  const feedback = speak();
  feedback.classList.add("mn-local");
  box.classList.add("mn");
  box.replaceChildren(before, controls, feedback, verdict);
  function drawQuestion() {
    clearTimeout(checkTimer);
    quizDirty = false;
    const closed = isClosed(item);
    const answers = local.answers;
    const last = preview || answers[answers.length - 1];
    const prompt = el("h2", "mn-title", q.question);
    before.replaceChildren(el("p", "mn-over", closed ? "往期判断  /  回看" : "先想三十秒  /  我的判断"), prompt);
    if (closed) {
      before.append(hint("作答已截止" + (item.due ? "  ·  " + item.due + " 起回看" : "") +
        (item.result ? "" : "  ·  待核实")));
    } else {
      before.append(hint("北京时间 " + item.due + " 零时截止。选一项，或直接跳过。"));
      const nextCheck = () => {
        const remaining = Date.parse(item.due + "T00:00:00+08:00") - Date.now();
        if (!box.isConnected || stop) return;
        if (isClosed(item)) { drawQuestion(); feedback.textContent = "本题已截止，转入回看。"; }
        else if (remaining > 0) checkTimer = setTimeout(nextCheck, Math.min(remaining + 100, 86400000));
      };
      nextCheck();
    }
    if (answers.length || closed) before.append(comparison(item, local, closed));
    if (preview && !closed) {
      const only = group("mn-local");
      sayAnswer(only, "本次练习，未保存", preview);
      before.append(only);
    }
    controls.replaceChildren();
    verdict.hidden = !(closed || last || revealed);
    if (closed) {
      controls.append(hint(answers.length ? "要补充或修正看法，请写进下方的本期笔记。" : "此浏览器未读到本期判断。"));
      return;
    }
    if (!editing && (last || revealed)) {
      controls.append(btn(last ? "更新看法" : "补写看法", () => {
        editing = true;
        drawQuestion();
        controls.querySelector("button")?.focus();
      }, "mn-link"));
      if (last && !paused) controls.append(hint("更新时保留初判与时间。"));
      return;
    }
    let choice = last?.choice;
    const choices = group("mn-choices");
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "我的判断");
    for (const label of OPTIONS) {
      const b = btn(label, () => {
        choice = label;
        quizDirty = true;
        for (const node of choices.children) node.setAttribute("aria-pressed", String(node === b));
      });
      b.setAttribute("aria-pressed",String(choice === label));
      choices.append(b);
    }
    const optional = group("mn-opt");
    const confidence = el("input", "mn-input");
    Object.assign(confidence, {type:"number", min:"0", max:"100", step:"1", inputMode:"numeric",
      placeholder:"0–100", autocomplete:"off", value:last?.confidence ?? ""});
    confidence.setAttribute("aria-label","把握程度，百分比");
    optional.append(el("span", "", "把握程度"), confidence, el("span", "", "%　选填"));
    const reason = editArea("一句理由", "一句理由或一条反证（选填）", 240, last?.reason || "");
    confidence.oninput = reason.oninput = () => { quizDirty = true; };
    const actions = group("mn-actions");
    actions.append(btn(paused ? "练习并查看" : last ? "保存更新" : "提交判断", () => {
      if (isClosed(item)) { drawQuestion(); feedback.textContent = "本题已截止，未写入。"; return; }
      if (!choice) {
        feedback.textContent = "请先选择一项，也可以跳过。";
        choices.firstChild.focus();
        return;
      }
      if (!confidence.checkValidity()) { confidence.reportValidity(); return; }
      const answer = {choice, at:nowISO(), confidence:confidence.value === "" ? null : Number(confidence.value),
        reason:reason.value.trim(), afterReading:revealed || !!last};
      if (paused) {
        preview = answer;
        feedback.textContent = "仅本页可见，未写入本机。";
      } else {
        if (!setEntry(data => { data.answers.push(answer); return true; }, feedback)) return;
        preview = undefined;
        feedback.textContent = answers.length ? "已更新，初判仍保留。" : "已存入本机。";
        drawRecords();
      }
      editing = false;
      revealed = true;
      drawQuestion();
      verdict.tabIndex = -1;
      verdict.focus({preventScroll:true});
    }, "mn-primary"));
    actions.append(btn(editing ? "取消修改" : "跳过，看编辑判断", () => {
      editing = false;
      revealed = true;
      feedback.textContent = "";
      drawQuestion();
      verdict.tabIndex = -1;
      verdict.focus({preventScroll:true});
    }, "mn-link"));
    controls.append(choices, optional, reason, actions, hint(storageText()));
  }
  space.classList.add("mn", "mn-local");
  const top = group("mn-top");
  const message = speak();
  const mark = btn("收藏本期", () => {
    if (setEntry(data => { data.favorite = !data.favorite; return true; }, message)) {
      message.textContent = local.favorite ? "已收藏，可在下方的本机记录里找到。" : "已取消收藏。";
      refresh(false);
    }
  }, "mn-link");
  top.append(el("h2", "mn-title", "我的思考簿"), mark);
  const privacy = hint("");
  const category = select("笔记分类", LABELS);
  const note = editArea("本期笔记", "哪条证据会让你改变看法？也可以在这里写下摘录。", 4000);
  const notes = group("mn-actions");
  const counter = hint("");
  let baseNote = "";
  function syncNote() {
    dirty = false;
    note.value = baseNote = local.note;
    category.value = LABELS.includes(local.category) ? local.category : LABELS[0];
    counter.textContent = local.noteAt && local.note ? "上次保存 " + clock(local.noteAt) + " · 北京时间" : "";
  }
  note.oninput = category.onchange = () => {
    dirty = true;
    counter.textContent = paused ? "仅本页暂留，刷新后消失。" : "尚未保存  ·  " + note.value.length + " / 4000";
    message.textContent = "";
  };
  const save = btn("保存笔记", () => {
    const value = note.value.trim();
    if (!value) { message.textContent = "请先写一点内容。要清空已存笔记，请点击删除笔记。"; return; }
    if (!setEntry(data => {
      if (data.note !== baseNote && !confirm("本期笔记已在别处修改。用当前内容覆盖吗？")) return false;
      Object.assign(data, {note:value, category:category.value, noteAt: nowISO()});
      return true;
    }, message)) return;
    syncNote();
    refresh(isClosed(item));
    message.textContent = "本期笔记已存入当前浏览器。";
  }, "mn-primary");
  const eraseNote = btn("删除笔记", () => {
    if (!confirm("删除本机本期笔记和摘录？作答与收藏会保留。")) return;
    if (!setEntry(data => {
      data.note = "";
      delete data.category;
      delete data.noteAt;
      return true;
    }, message)) return;
    syncNote();
    refresh(isClosed(item));
    message.textContent = "已删除本期笔记。";
  }, "mn-link");
  notes.append(category, save, eraseNote);
  const review = group("mn-review");
  const history = disclosure("本机记录与收藏");
  const filter = select("筛选本机记录",["全部记录","已收藏","有笔记","已作答"]);
  const list = group("mn-list");
  history.append(filter, list);
  filter.onchange = () => drawRecords();
  history.ontoggle = () => { if (history.open) drawRecords(); };
  const prefs = disclosure("隐私与本机记录管理");
  const status = speak();
  const pause = btn("关闭保存", () => {
    try {
      if (paused) localStorage.removeItem(PAUSE);
      else localStorage.setItem(PAUSE,"1");
    } catch { status.textContent = "无法更改，请检查浏览器存储权限。"; return; }
    load();
    window.dispatchEvent(new CustomEvent("morning:privacy", {detail:{paused}}));
    if (dirty) counter.textContent = paused ? "仅本页暂留，刷新后消失。" : "尚未保存";
    refresh(true);
    status.textContent = paused ? "已关闭新记录保存。原记录仍可导出或删除。" : "已开启本机保存。";
  });
  const exportBtn = btn("导出记录", () => {
    try {
      if (!allDays().length) { status.textContent = "本机尚无可导出的记录。"; return; }
      downloadEntries();
      status.textContent = "已请求下载 JSON 文件。请在浏览器下载列表中确认并妥善保管。";
    } catch { status.textContent = "无法导出。请检查浏览器的存储和下载权限。"; }
  }, "mn-link");
  function erase(target) {
    const label = target === "all" ? "全部期次" : target;
    if (!confirm("确定删除本浏览器中" + label + "的晨报作答、笔记和收藏？此操作不可撤销。")) return;
    try {
      const days = target === "all" ? allDays() : [target];
      for (const day of days) localStorage.removeItem(PREFIX + day);
      if (target === date || target === "all") {
        preview = undefined;
        feedback.textContent = message.textContent = "";
        revealed = editing = false;
        load();
        syncNote();
      }
      window.dispatchEvent(new CustomEvent("morning:delete", {detail:{date:target}}));
      refresh(target === date || target === "all");
      if (target === "all") status.textContent = "已删除本浏览器中的晨报作答、笔记和收藏。";
      else message.textContent = "已删除 " + target + " 的本机记录。";
    } catch { status.textContent = message.textContent = "无法完成删除，请检查浏览器权限。"; }
  }
  const removeAll = btn("删除全部记录", () => erase("all"), "mn-danger mn-link");
  const management = group("mn-actions");
  management.append(pause, exportBtn, removeAll);
  prefs.append(hint("作答、笔记和收藏只存于当前网站的浏览器存储，不上传、不公开，也不会随账号同步。换浏览器、换设备将看不到这些记录。清除网站数据或结束无痕浏览可能使它们丢失。"),
    hint("记录未加密，能使用这个浏览器的人也可能看到。请勿填写身份、病历等敏感资料。导出文件包含历次答案和笔记。关闭保存会保留原记录与关闭偏好，需要时可单独删除。"),
    management, status);
  space.replaceChildren(top, privacy, note, notes, counter, message, review, history, prefs);
  function drawRecords() {
    if (!history.open) return;
    list.replaceChildren();
    try {
      for (const day of allDays()) {
        const rec = entry(day);
        if (![true, rec.favorite, rec.note, rec.answers.length][filter.selectedIndex]) continue;
        const pub = all.get(day) || rec;
        const details = disclosure(day + (rec.favorite ? "  ·  已收藏" : "") + "　" + (pub.title || "晨报"));
        details.ontoggle = () => {
          if (!details.open || details.children.length > 1) return;
          if (rec.answers.length) {
            details.append(el("p", "", pub.question || rec.question), comparison(pub,{...rec,note:""},isClosed(pub)));
          }
          if (rec.note) {
            details.append(el("b","mn-label","笔记  ·  " + (rec.category || LABELS[0])));
            details.append(el("p", "mn-written", rec.note));
          }
          const actions = group("mn-actions");
          if (all.has(day)) {
            const link = el("a", "", "阅读本期");
            link.href = "/morning/" + day + "/";
            actions.append(link);
          }
          actions.append(btn("删除本期记录", () => erase(day), "mn-link mn-danger"));
          details.append(actions);
        };
        list.append(details);
      }
      if (!list.children.length) list.append(hint("此处还没有记录。"));
    } catch { list.append(hint("有记录无法读取。")); }
  }
  function drawSunday() {
    if (new Date(date + "T00:00:00Z").getUTCDay() !== 0) return;
    const begin = Date.parse(date) - 7 * 86400000;
    review.replaceChildren(el("h3", "", "周日回看"));
    for (const pub of all.values()) {
      if (!pub.question || pub.date >= date || !isClosed(pub) || (pub.due && pub.due > date)) continue;
      if (Date.parse(pub.due || pub.date) < begin && Date.parse(pub.date) < begin) continue;
      const section = group("mn-past");
      const link = el("a", "",pub.date + "　" + pub.question);
      link.href = "/morning/" + pub.date + "/#question";
      section.append(link);
      let record;
      try { record = entry(pub.date); } catch {}
      if (!record?.answers.length) section.append(hint("此浏览器未读到当日作答。"));
      section.append(comparison(pub,record,true));
      review.append(section);
    }
    if (review.children.length === 1) review.append(hint("本周还没有到期的往期判断。"));
  }
  function refresh(question) {
    if (question) drawQuestion();
    privacy.textContent = blocked ? storageText() : paused
      ? "保存已关闭。已有记录仍可查看，草稿只在本页暂留。"
      : "仅在当前浏览器保存。换设备无法同步，清除网站数据会丢失。";
    mark.textContent = local.favorite ? "取消收藏" : "收藏本期";
    mark.setAttribute("aria-pressed",String(local.favorite));
    mark.disabled = save.disabled = paused;
    save.textContent = paused ? "已关闭保存" : "保存笔记";
    eraseNote.hidden = !local.note || paused;
    pause.textContent = paused ? "开启本机保存" : "关闭保存";
    pause.disabled = blocked;
    drawSunday();
    drawRecords();
  }
  listen("morning:quote", e => {
    if (!space.isConnected) return;
    const quote = clean(e.detail).trim();
    if (!quote) return;
    const next = note.value + (note.value ? "\n\n" : "") + "「" + quote + "」";
    if (next.length > note.maxLength) message.textContent = "加入后会超出 4000 字，请缩短摘录。";
    else {
      note.value = next;
      if (!category.selectedIndex) category.value = "摘录";
      note.oninput();
    }
    note.focus({preventScroll:true});
    note.scrollIntoView({block:"center"});
  });
  function externalChange(event) {
    if (!space.isConnected) return;
    if (event.key && !event.key.startsWith(PREFIX)) return;
    const previous = local;
    const wasPaused = paused;
    load();
    if (!dirty || (!blocked && previous.note && !local.note)) syncNote();
    const refreshQuestion = wasPaused !== paused ||
      (!quizDirty && JSON.stringify(previous.answers) !== JSON.stringify(local.answers)) ||
      (previous.answers.length && !local.answers.length) || (isClosed(item) && verdict.hidden);
    refresh(refreshQuestion);
  }
  listen("storage", externalChange);
  listen("pageshow", externalChange);
  load();
  syncNote();
  refresh(true);
}

const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),paper=$('#paper');
const safe=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const links=refs=>(refs||[]).filter(x=>/^https:\/\//.test(x[1])).map(x=>'<a href="'+safe(x[1])+'" rel="noreferrer noopener" target="_blank">'+safe(x[0])+' ↗</a>').join('');
const refs=arr=>arr?.length?'<div class="sources">'+links(arr)+'</div>':'';
const item=x=>'<article><h3>'+safe(x.title)+'</h3><p>'+safe(x.text)+'</p>'+refs(x.refs)+'</article>';
const pad=n=>String(n).padStart(2,'0'),weekday=d=>'星期'+'日一二三四五六'[new Date(d+'T00:00Z').getUTCDay()];
let nav=[['front','头版'],['briefs','速读'],['read','深读'],['model','思维'],['question','判断'],['studio','手记'],['library','往期']];
const firstDate='2026-12-13';
const isDated=location.pathname.match(/^\/morning\/(\d{4}-\d\d-\d\d)(?:\/|$)/)?.[1];
const original=isDated===firstDate&&new URLSearchParams(location.search).get('edition')==='original';
let issue,archive,stale='',media=matchMedia('(prefers-color-scheme:dark)');
const themes=['跟随系统','日读','夜读'];
function style(){
 let t=Number(get('theme',0))%3,n=Number(get('size',0))%3;
 document.documentElement.dataset.night=String(t===2||t===0&&media.matches);
 document.documentElement.style.setProperty('--mobile-body',[17,19,21][n]+'px');
 document.documentElement.style.setProperty('--body',[18,20,22][n]+'px');
 if($('#theme')){$('#theme').textContent=themes[t];$('#size').textContent=['标准字','大字','特大字'][n];}
}
style();media.addEventListener?.('change',style);
function stamp(){
 let lines='';
 for(let i=0;i<13;i++){
 let y=35+i*1.67,x=3+i*.94;
 lines+='<path d="M'+x+' '+y+' Q 25 '+(y-5)+' 42 '+(y+6)+' Q 60 '+(y-5)+' '+(84-x)+' '+y+'"/>';
 }
 return '<svg class="seal" aria-hidden="true" viewBox="0 0 84 65"><path fill="var(--rust)" d="M21 31a21 21 0 1 1 42 0Q52 31 42 37Q32 31 21 31Z"/><g fill="none" stroke="currentColor" stroke-width="1.05">'+lines+'</g></svg>'
}
function dial(n){
 let lines='',count=196;
 for(let i=0;i<count;i++){
 let ang= -142+284*i/(count-1),col=i/count<n/100?'var(--green)':'var(--sand)';
 let long=i%7===0;
 lines+='<path d="M0 -'+(long?96:93)+'V-67" stroke="'+col+'" stroke-width="1.55" transform="rotate('+ang.toFixed(3)+')"/>';
 }
 return '<svg viewBox="-100 -100 200 189" aria-hidden="true"><g>'+lines+'</g><circle r="61" stroke="var(--line)" stroke-width=".6" fill="none"/><text y="-8">新能源</text><text class="dial-num" y="27">'+n.toFixed(1)+'<tspan font-size="17">%</tspan></text><circle r="3.3" cy="77" fill="var(--rust)"/></svg>'
}
function graph(j){
 const factbox='<ul class="factual">'+j.facts.map(x=>'<li>'+safe(x)+'</li>').join('')+'</ul>';
 if(j.date==='2026-12-13')return '<div class="chart"><div class="chartkey"><span>11 月乘用车零售</span><div><button id="ratios" aria-pressed="true">看份额</button><button id="totals" aria-pressed="false">看销量</button></div></div><div id="graph" aria-live="polite"></div><p class="fine">上年数据为同比倒推的近似值。<a href="#model">读计算过程 ↓</a></p></div>'
 if(!j.chart)return '<div class="datalead"><strong>读前，记住三件事</strong>'+factbox+'</div>'
 const c=j.chart;
 return '<div class="chart"><div class="chartkey">'+safe(c.title)+'　'+safe(c.unit)+'</div>'+c.values.map((v,i)=>'<div class="rowbar"><span>'+safe(c.labels[i])+'</span><div><i style="width:'+Math.max(.2,v/Math.max(...c.values,1e-7)*100)+'%"></i></div><b>'+safe(v)+'</b></div>').join('')+refs(c.refs)+'</div>'
}
function graphSetup(){
 if(!$('#graph'))return
 let data=[[2025,59.4,132.3,222.7],[2026,72.6,124.6,171.7]];
 function draw(amount){
  $('#ratios').setAttribute('aria-pressed',String(!amount));$('#totals').setAttribute('aria-pressed',String(amount));
  $('#graph').innerHTML=amount?'<div class="amount">'+data.map(([year,p,n,total])=>'<div><div class="barcap">'+year+' 年 11 月<span>总计 '+total+' 万辆</span></div><div class="bar"><i style="width:'+n/222.7*100+'%">新能源 '+n+'</i><em style="width:'+((total-n)/222.7)*100+'%">'+(total-n).toFixed(1)+'</em></div></div>').join('')+'<small>深色为新能源，浅色为其他乘用车，单位为万辆。</small></div>':'<div class="gauges">'+data.map(([year,p,n,total])=>'<div role="img" aria-label="'+year+' 年 11 月新能源占比 '+p+'%，'+n+' 万辆，共 '+total+' 万辆">'+dial(p)+'<b>'+year+' 年</b><small>'+n+' / '+total+' 万辆</small></div>').join('')+'</div>';
 }
 $('#ratios').onclick=()=>draw(false);$('#totals').onclick=()=>draw(true);draw(false);
}
function experiment(){
 return '<details class="lab" open><summary>动手算一算　·　如果你是店长</summary><p>把新能源销量固定在 124.6 万辆。单独调节总量，看看市场份额怎么走。</p><label for="den">乘用车总量 <output id="denOut">171.7 万辆</output></label><input type="range" min="124.6" max="300" step="0.1" value="171.7" id="den"><div class="lab-result"><span>新能源份额</span><strong id="ratio">72.6%</strong><button id="reset">恢复原值</button></div></details>'
}
function section(id,a,title,body,wide=false){return '<section class="chapter '+(wide?'wide':'narrow')+'" id="'+id+'"><div class="chapter-cap">'+safe(a)+'</div><h2>'+safe(title)+'</h2>'+body+'</section>'}
function one(x){return '<p>'+safe(x.text)+'</p>'+refs(x.refs)}
function digest(j){
 const row=(x,i)=>{
  const tag='<div class="tagline"><i>'+pad(i+1)+'</i>'+safe(x.tag)+'</div>';
  if(!i)return '<article class="leaditem">'+tag+'<h1>'+safe(j.title).replace(/(\d+) 日/g,'$1&nbsp;日')+'</h1>'+one(x)+'</article>'
  const id='story-'+i;
  return '<article>'+tag+'<h3><button type="button" aria-expanded="false" aria-controls="'+id+'">'+safe(x.title)+'</button></h3><div class="detail" id="'+id+'">'+one(x)+'</div></article>'
 };
 return '<section id="briefs" class="digest"><div class="introline"><span>今日五件事　·　一分钟速读</span><button id="allNews" type="button" aria-expanded="false">展开全部 ＋</button></div><div class="newsgrid">'+j.briefs.map(row).join('')+'</div></section>'
}
function digestSetup(){
 const rows=$$('.digest h3 button'),all=$('#allNews');
 function sync(){
  const full=rows.every(b=>b.getAttribute('aria-expanded')==='true');
  all.textContent=full?'收起详情 −':'展开全部 ＋';
  all.setAttribute('aria-expanded',String(full));
 }
 function flip(b,state){
  b.setAttribute('aria-expanded',String(state));b.closest('article').classList.toggle('show',state);
 }
 rows.forEach(b=>b.onclick=()=>{flip(b,b.getAttribute('aria-expanded')!=='true');sync();});
 all.onclick=()=>{const on=all.getAttribute('aria-expanded')!=='true';rows.forEach(b=>flip(b,on));sync();};
}
function render(){
 const j=issue,d=j.date,B=j.briefs,perma=route(d)+(original?'?edition=original':''),digestMode=j.layout==='digest-v2',short=j.edition==='数据简版',date=d.replace('-',' 年 ').replace('-',' 月 ')+' 日';
 if(digestMode)nav=[['front','头版'],['read','深读'],['model','思维'],['watch','追踪'],['question','判断'],['studio','手记'],['library','往期']];
 paper.classList.toggle('daily',digestMode);
 document.title=j.title+' · 何华清的世界晨报 · '+d;
 const facts=!digestMode&&(j.chart||d===firstDate)?'<ul class="facts">'+j.facts.map(s=>'<li>'+safe(s)+'</li>').join('')+'</ul>':'';
 let first=d===firstDate;
 let intro=first&&j.title==='份额涨了，车怎么卖少了？'?'<span>份额涨了，</span><span>车怎么卖少了？</span>':safe(j.title);
 const notices=(stale||d!==today()&&!isDated)?'<p class="pending">'+(stale|| (hr()<7?'今日版将在早上 7 点后更新。':'今日版更新中，正在读最近一期。'))+'</p>':'';
 const oldIndex=archive.findIndex(x=>x.date===d);
 let prev=archive[oldIndex+1],next=archive[oldIndex-1];
 paper.innerHTML='<div id="front"></div><div class="top"><a href="/#home">‹　何华清书房</a><div><button id="size" title="切换字号">标准字</button><button id="theme" title="切换明暗">跟随系统</button><button id="share">分享本期</button></div></div>'+
 '<header><div class="flag"><div class="label"><b>'+date+'</b><span>'+weekday(d)+'　·　北京时间 '+safe(j.time)+' 截稿</span></div><a class="word" href="/morning/" aria-label="何华清的世界晨报">'+stamp()+'<div><small>何 华 清 的</small>世界晨报</div></a><div class="label"><b>一日，一世界。</b><span>第 '+String(j.no).padStart(3,'0')+' 期　·　'+(first?(original?'创刊初版':'创刊号'):safe(j.edition||'每日版'))+'</span></div></div></header>'+
 '<div class="editions" role="navigation" aria-label="晨报版本"><a aria-current="page" href="/morning/?edition=public">公开晨报</a><a href="/morning/mine/"><svg width="15" height="17" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M4 8V5a4 4 0 0 1 8 0v3M8 11v3"/></svg>我的晨报</a></div>'+
 '<nav aria-label="晨报目录">'+nav.map(([k,v])=>'<a href="#'+k+'">'+v+'</a>').join('')+'<i></i></nav>'+
 '<div class="pending" role="status" id="notice" hidden></div>'+notices+
 '<main>'+(digestMode?digest(j):'<div class="hero"><div class="lead"><div class="over">'+(first?'创刊特写':safe(j.model.name))+'　/　'+(short?'观测数据简版':'AI 辅助采编')+'　·　约 '+Math.max(3,Math.round(JSON.stringify(j).replace(/[^一-龥]/g,'').length/185))+' 分钟</div><h1>'+intro+'</h1><p>'+safe(j.lead)+'</p>'+facts+'</div>'+graph(j)+'</div>')+
 '<div class="by"><span>本期文字由 AI '+(short?'辅助制作，程序按实测数据编排。':'辅助生成。')+'资料见文中链接。</span><div><button id="resume" hidden>接着读</button><button id="listen">听晨报</button><button id="stop" hidden>停止</button><button id="prefs" aria-expanded="false" aria-controls="preferences">晨读设置</button></div></div>'+
 '<div id="preferences" hidden><a class="choose" href="/morning/mine/">我的晨报 · 选择默认版本 →</a><label><input id="early" type="checkbox"> 早上打开本站时，直接读今天的晨报</label><p class="fine">北京时间 7 点至 12 点，当天晨报上线后第一次从网站根地址进入时生效。只在本浏览器保存，可随时取消。</p><div id="earlyMsg" role="status"></div></div>'+
 '<article id="copy">'+(digestMode?'':section('briefs','一 分 钟 速 读','世界短札','<div class="shorts">'+B.map((x,i)=>'<article><div class="no">'+pad(i+1)+'　'+safe(x.tag)+'</div><h3>'+safe(x.title)+'</h3>'+one(x)+'</article>').join('')+'</div>',true))+
 section('read','今日深读',j.feature.title,j.feature.sections.map(item).join(''))+
 section('model','每日思维　/　'+j.model.name,j.model.title,one(j.model)+(first&&!digestMode?experiment():''))+
 section('watch','换一个角度','接下来，看什么？',j.signals.map(item).join(''))+
 (j.week?.length?section('weekly','星期日复盘','这一周，判断有何变化？',j.week.map(item).join('')):'')+
 (j.month.length?section('month','月末回望','这个月，什么变了？',j.month.map(item).join('')):'')+
 (j.fixes?.length?section('fixes','更新记录','本期更正',j.fixes.map(item).join('')):'')+'</article>'+
 '<section id="question" class="chapter narrow"></section>'+
 (j.reviews.length?section('week','证据与判断','回看过去的判断',j.reviews.map(x=>'<article><a href="'+route(x.date)+'#question">'+x.date+'　当初怎么想 ↗</a>'+one(x)+'</article>').join('')):'')+
 '<section class="chapter narrow closing"><div class="chapter-cap">留给今天的一问</div><blockquote>'+safe(j.closing)+'</blockquote></section>'+
 '<section class="chapter narrow" id="studio"></section>'+
 '<section class="chapter narrow" id="library"><div class="chapter-cap">日期 · 主题 · 思维模型</div><h2>翻阅晨报</h2><p class="founding">'+(original?'<a href="'+route(firstDate)+'">读创刊号新版　·　今日五件事 →</a>':'<a href="'+route(firstDate)+'?edition=original">创刊初版　·　份额涨了，车怎么卖少了？ →</a>')+'</p><div class="search"><input id="query" type="search" aria-label="检索晨报" placeholder="搜索标题、主题或日期"><input aria-label="按日查找" type="date" id="day" min="2026-12-13" max="'+today()+'"></div><div class="filters"><button id="all">全部</button>'+j.topics.map(t=>'<button>'+safe(t)+'</button>').join('')+'</div><div id="hits"></div></section>'+
 '<footer><div>'+(prev?'<a href="'+route(prev.date)+'">← 上一期</a>':'')+'<a href="/morning/">回到今天</a>'+(next?'<a href="'+route(next.date)+'">下一期 →</a>':'')+'</div><a href="/#home">何华清书房</a><a href="#front">回到页首 ↑</a></footer></main>'+
 '<button id="catch" hidden>摘到手记</button><div id="toast" role="status" hidden></div>';
 style();if(digestMode)digestSetup();else graphSetup();mountMine({box:$('#question'),space:$('#studio'),issue:j,archive});wire(d,perma);
}
let hide;
function tell(s){let ref=$('#toast');ref.hidden=false;ref.textContent=s;clearTimeout(hide);hide=setTimeout(()=>ref.hidden=true,3600);}
function wire(d,link){
 for(let id of ['theme','size'])$('#'+id).onclick=()=>{if(!put(id,(Number(get(id,0))+1)%3))tell('当前浏览器无法保存显示偏好');style();};
 $('#prefs').onclick=()=>{$('#preferences').hidden=!$('#preferences').hidden;$('#prefs').setAttribute('aria-expanded',String(!$('#preferences').hidden));};
 $('#early').checked=get('early')==='1';$('#early').onchange=e=>{let on=e.target.checked;if(!put('early',on?1:0)){e.target.checked=!on;tell('未能保存设置');return}$('#earlyMsg').textContent=on?'已开启早晨直达。':'已关闭，恢复原入口。';};
 $('#share').onclick=async()=>{let url=location.origin+link;
 try{if(navigator.share)await navigator.share({title:document.title,url});else {await navigator.clipboard.writeText(url);tell('已复制本期链接。');}}catch(e){if(e.name!=='AbortError')prompt('本期网址',url);}};
 let note='',x=$('#catch');
 document.addEventListener('selectionchange',()=>{let s=getSelection();let ok=s?.rangeCount&&!s.isCollapsed&&['#copy','#briefs'].some(k=>$(k)?.contains(s.anchorNode)&&$(k)?.contains(s.focusNode));x.hidden=!ok;if(ok)note=s.toString().slice(0,1500);});
 x.onpointerdown=e=>e.preventDefault();x.onclick=()=>{if(note){getSelection().removeAllRanges();location.hash='studio';dispatchEvent(new CustomEvent('morning:quote',{detail:note}));x.hidden=true;}};
 if($('#den')){let r=$('#den');r.oninput=()=>{$('#denOut').textContent=Number(r.value).toFixed(1)+' 万辆';$('#ratio').textContent=(124.6/Number(r.value)*100).toFixed(1)+'%';};$('#reset').onclick=()=>{r.value='171.7';r.oninput();};}
 let listening=false,token=0;
 function stop(){if(listening){token++;speechSynthesis.cancel();listening=false;}$('#listen').textContent='听晨报';$('#stop').hidden=true;}
 $('#listen').onclick=()=>{
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return tell('当前浏览器没有可用的朗读功能。')
  if(listening){if(speechSynthesis.paused){speechSynthesis.resume();$('#listen').textContent='暂停';}else {speechSynthesis.pause();$('#listen').textContent='继续听';}return}
  listening=true;let id=++token;
  const blocks=[...(issue.layout==='digest-v2'?issue.briefs.flatMap(x=>[x.title,x.text]):[issue.title,issue.lead]),...$$('#copy h2,#copy h3,#copy p').map(x=>x.innerText),issue.quiz.question,issue.closing];
  function next(){if(id!==token)return;if(!blocks.length)return stop();const u=new SpeechSynthesisUtterance(blocks.shift());u.lang='zh-CN';u.onend=next;u.onerror=()=>{if(id===token){stop();tell('设备朗读暂不可用。');}};speechSynthesis.speak(u);}
  $('#stop').hidden=false;$('#listen').textContent='暂停';next();};
 $('#stop').onclick=stop;addEventListener('pagehide',stop);
 const q=$('#query'),day=$('#day');
 function search(){const term=q.value.trim().toLowerCase(),rows=archive.filter(e=>(!day.value||day.value===e.date)&&[e.title,e.question,e.model,e.date,...e.topics].join(' ').toLowerCase().includes(term));
 $('#hits').innerHTML=rows.map(e=>'<a class="hit" href="'+route(e.date)+'"><time>'+e.date+'</time><span>'+safe(e.title)+'</span><small>'+safe(e.model)+' ↗</small></a>').join('')||'<p>这一天或这个主题还没有收录。可清空筛选查看全部。</p>';}
 q.oninput=day.onchange=search;$$('.filters button').forEach(b=>b.onclick=()=>{day.value='';q.value=b.id?'':b.textContent;search();});search();
 const key=(original?'initialProgress.':'progress.')+d,paused=()=>get('private.v1.paused')==='1';
 let prior=Number(get(key,0)),erased=false,to;
 const rb=$('#resume');
 if(prior>.035&&!paused()&&!location.hash){rb.hidden=false;rb.textContent='接着读 '+Math.round(prior*100)+'%';rb.onclick=()=>{scrollTo(0,prior*(document.documentElement.scrollHeight-innerHeight));rb.hidden=true;};}
 let anchors=nav.map(([id])=>$('#'+id));
 function watch(save){let progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
 $('nav i').style.width=(progress*100)+'%';let index=0;
 for(let [i,y] of anchors.entries())if(y?.getBoundingClientRect().top<Math.min(150,innerHeight*.32))index=i;
 if(progress>=.999)index=location.hash==='#studio'&&$('#studio').getBoundingClientRect().top>=0?anchors.length-2:anchors.length-1;
 $$('nav a').forEach((el,i)=>el.classList.toggle('on',i===index));
 if(save&&!erased&&progress>.035&&!paused()){clearTimeout(to);to=setTimeout(()=>{if(!erased&&!paused())put(key,progress);},220);}}
 addEventListener('morning:delete',e=>{let target=e.detail.date;for(let a of archive)if([a.date,'all'].includes(target))put('progress.'+a.date,null);
 if([firstDate,'all'].includes(target))put('initialProgress.'+firstDate,null);
 if([d,'all'].includes(target)){erased=true;rb.hidden=true;}});
 addEventListener('morning:privacy',e=>{if(e.detail.paused)rb.hidden=true;});
 addEventListener('scroll',()=>watch(true),{passive:true});addEventListener('hashchange',()=>watch(false));watch(false);
 if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
 async function check(){if(document.hidden)return;try{let latest=(await list())[0];if(latest&&(latest.date>d||latest.date===d&&latest.rev!==archive.find(x=>x.date===d)?.rev)){await load(latest);let a=$('#notice');a.hidden=false;a.innerHTML='<a href="'+route(latest.date)+'">'+(latest.date>d?'已有更新一期':'本期有更新')+'　'+safe(latest.title)+' →</a>';}}catch{}}
 addEventListener('online',check);addEventListener('visibilitychange',check);setInterval(check,90000);
}
async function start(){
 try{archive=await list();
 if(!archive.length)throw Error('not yet')
 let e=isDated?archive.find(x=>x.date===isDated):archive[0];
 if(!e)throw Error('not yet')
 try{issue=await load(e);}catch(err){if(isDated||!archive[1])throw err;issue=await load(archive[1]);stale='新一期暂时无法完整加载，当前为上一期。';}
 if(original){
  const r=await fetch(base+firstDate+'/original.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error('archive')
  const initial=await r.json();
  if(initial.date!==firstDate||initial.quiz?.question!==issue.quiz?.question)throw Error('archive')
  issue=initial;
 }
 render();
 }catch(e){paper.innerHTML='<main class="waiting"><a href="/#home">‹ 返回书房</a><h1>世界晨报</h1><p>'+(e.message==='not yet'?'这期尚未上线或已撤回。':'这次没能读到完整晨报。请检查网络，稍后再试。')+'</p><button onclick="location.reload()">重新读取</button>　<a href="/morning/">查看最近一期</a>　<a href="/morning/mine/">我的晨报</a></main>';console.warn('Morning:',e.message);}
}
// Direct links and shared public issues always open as sent.
function defaultRoute(){
 if(isDated||location.hash||location.search||get('edition')==='public')return start()
 // Presence is only a hint to check sign-in. It never authorizes any content.
 let possible=false;
 try{possible='sb-mdwbtgjyrdqfwupvadir-auth-token' in localStorage;}catch{}
 if(!possible)return start()
 location.replace(base+'mine/?auto=1');
}
defaultRoute();
