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
function links(items) {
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
    if (item.result?.refs) outcome.append(links(item.result.refs));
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
  if (q.refs) panel.append(links(q.refs));
  return panel;
}
let dispose;
export function mountMine({box, space, issue, archive = []}) {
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
