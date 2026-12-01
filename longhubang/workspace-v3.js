
import { getRoomKeys, joinProjectionRoom, openVerifier, projectionId, signSnapshot, verifySnapshot } from "./realtime.js";
import { lockStaff, readStaffProfile, readTransferCapsule, rememberStaff, restoreStaff, staffProfileKey, staffVault, unlockStaff } from "./staff.js";
import { eventDate, freshSettings, maxGroups, maxMembers, maxSessions, memberTotal, newGroup, newSession, normalizeSettings, remapRecords, sessionSlots } from "./event-settings.js";

  const boardPrefix = "longhubang:website:v1:";
  const currentBoard = boardPrefix + "selected";
  const validBoardId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  const fragment = new URLSearchParams(location.hash.slice(1));
  const screenKey = fragment.has("screen") ? fragment.get("screen") || "invalid" : "";
  const restoreToken = screenKey ? null : fragment.get("restore");
  const transfer = readTransferCapsule(restoreToken);
  const requestedBoard = new URLSearchParams(location.search).get("board");
  const previousBoard = screenKey ? "" : localStorage.getItem(currentBoard);
  const boardId = [transfer?.id, requestedBoard, previousBoard].find(
    (id) => typeof id === "string" && validBoardId.test(id)
  ) ?? crypto.randomUUID();
  const storageKey = boardPrefix + boardId;
  let staffReady = false;
  if (!screenKey) {
    localStorage.setItem(currentBoard, boardId);
    if (!restoreToken && boardId !== requestedBoard) {
      const url = new URL(location.href);
      url.searchParams.set("board", boardId);
      history.replaceState(null, "", url);
    }
  }
  const markup = (value) => String(value).replace(/[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);


  const defaultSettings = normalizeSettings(null);
  let settings = defaultSettings;
  let periods = sessionSlots(settings);
  let teams = settings.groups.map(({ name }) => name);
  const byId = (id) => document.getElementById(id);
  const bySelector = (selector) => Array.from(document.querySelectorAll(selector));
  const blankGrid = (groups = teams.length, sessions = periods.length) =>
    Array.from({ length: sessions }, () => Array(groups).fill(null));
  const dash = "—";

  const localTimeOptions = { timeZone: "Asia/Shanghai", hour12: false };
  const dateFormat = new Intl.DateTimeFormat("sv-SE", {
    ...localTimeOptions, year: "numeric", month: "2-digit", day: "2-digit",
  });
  const clockFormat = new Intl.DateTimeFormat("en-GB", {
    ...localTimeOptions, hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const scoreFormat = new Intl.NumberFormat("zh-CN", { maximumSignificantDigits: 15 });

  const displayScore = (value) => value === null ? dash : scoreFormat.format(value);
  const timePart = (stamp) => clockFormat.format(new Date(stamp));
  const fullTime = (stamp) => dateFormat.format(new Date(stamp)) + " " + timePart(stamp) + stamp.slice(19, 23);
  const addValue = (left, right) => Number(((left ?? 0) + right).toPrecision(15));
  const recordDelta = (record) => record.type === "add" ? record.amount : addValue(record.score, -(record.before ?? 0));
  const actionName = (record) => {
    if (record.type === "add") return record.amount < 0 ? "扣分" : "加分";
    if (record.type === "revise") return "调整一笔";
    if (record.type === "remove") return "删除一笔";
    return record.score === null ? "清空合计" : record.before === null ? "录入合计" : "调整合计";
  };

  let journal = [];
  let grid = blankGrid();
  let lastChange = blankGrid();
  let additions = new Map();
  let scoreParts = periods.map(() => teams.map(() => []));
  let drafts = blankGrid();
  let activePeriod = 0;
  let activeView = "entry";
  let adjustment = null;
  let trailSelection = null;
  let storageReady = true;
  let toastTimer;
  const isRace = () => Boolean(screenKey) && new URLSearchParams(location.hash.slice(1)).get("mode") === "race";
  const isScreen = () => Boolean(screenKey);
  const race = {
    active: false, mode: "replay", playing: false, cursor: 0, speed: 1,
    frames: [], rows: [], shown: teams.map(() => null), source: null, timeline: null,
    low: 0, high: 0, timer: 0, animation: 0,
  };
  const quietMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function parseScore(raw) {
    const text = raw.normalize("NFKC").trim().replace(/\u2212/g, "-").replace(/(\d)\s*分$/, "$1");
    if (!text) return { value: null };
    const value = Number(text);
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) || !isScore(value) || value === null) {
      return { error: "请输入有效数字，可填负数或小数。" };
    }
    return { value: value === 0 ? 0 : value };
  }

  function isScore(value) {
    return value === null || (Number.isFinite(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER / periods.length);
  }

  function createLedger(groups = teams.length, sessions = periods.length) {
    return {
      grid: blankGrid(groups, sessions), last: blankGrid(groups, sessions), baseline: blankGrid(groups, sessions),
      active: Array.from({ length: sessions }, () => Array.from({ length: groups }, () => new Map())),
      additions: new Map(),
    };
  }

  function applyRecord(ledger, record, index) {
    const { type, period, group, amount, target } = record;
    const before = ledger.grid[period][group];
    const liveAdds = ledger.active[period][group];
    let score = before;
    if (type === "set") {
      score = amount;
      if (score === before) return null;
      ledger.baseline[period][group] = score === null ? null : {
        type, period, group, index, amount: score, time: record.time,
      };
      liveAdds.clear();
    } else if (type === "add") {
      score = addValue(before, amount);
      const item = { type, period, group, index, amount, time: record.time, removed: false };
      ledger.additions.set(index, item);
      liveAdds.set(index, item);
    } else {
      const item = ledger.additions.get(target);
      if (!item || item.removed || item.period !== period || item.group !== group) {
        throw new Error("这笔分数已经删除或找不到了。");
      }
      if (type === "revise" && item.amount === amount) return null;
      const affectsTotal = liveAdds.has(target);
      if (type === "revise") {
        item.amount = amount;
        item.revisedAt = record.time;
      }
      else {
        item.removed = true;
        liveAdds.delete(target);
      }
      if (affectsTotal) {
        score = ledger.baseline[period][group]?.amount ?? null;
        for (const entry of liveAdds.values()) score = addValue(score, entry.amount);
      }
    }
    if (!isScore(score)) throw new Error("累计分超出有效范围，请检查输入。");
    const applied = { ...record, before, score };
    ledger.grid[period][group] = score;
    ledger.last[period][group] = applied;
    return applied;
  }

  function replay(records) {
    const ledger = createLedger();
    records.forEach((record, index) => applyRecord(ledger, record, index));
    return ledger;
  }

  function readBackup(raw, layout = settings) {
    const backup = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (![1, 2].includes(backup?.version) || !Array.isArray(backup.records)) throw new Error("备份格式有误");
    const groupCount = layout.groups.length;
    const periodCount = layout.sessions.length;
    const ledger = createLedger(groupCount, periodCount);
    return backup.records.map((record, index) => {
      const { time, period, group, before, score } = record;
      const type = backup.version === 1 ? "set" : record.type;
      const amount = backup.version === 1 ? score : record.amount;
      const target = record.target;
      if (!Number.isInteger(period) || period < 0 || period >= periodCount ||
          !Number.isInteger(group) || group < 0 || group >= groupCount ||
          !isScore(before) || !isScore(score) || !isScore(amount) ||
          !["set", "add", "revise", "remove"].includes(type) ||
          ((type === "add" || type === "revise") && amount === null) ||
          ((type === "revise" || type === "remove") && (!Number.isInteger(target) || target < 0 || target >= index)) ||
          typeof time !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(time) ||
          Number.isNaN(Date.parse(time))) {
        throw new Error("计分记录有误");
      }
      const applied = applyRecord(ledger, { time, period, group, type, amount, target }, index);
      if (!applied || applied.before !== before || applied.score !== score) throw new Error("计分记录不一致");
      return applied;
    });
  }

  const backupText = (records) => JSON.stringify({ version: 2, records });
  const completeBackup = (layout, records) => JSON.stringify({ version: 2, settings: layout, records });

  function loadRecords(records) {
    journal = records;
    const ledger = replay(records);
    grid = ledger.grid;
    lastChange = ledger.last;
    additions = ledger.additions;
    scoreParts = ledger.active.map((session, period) => session.map((liveAdds, group) => {
      const baseline = ledger.baseline[period][group];
      return baseline ? [baseline, ...liveAdds.values()] : [...liveAdds.values()];
    }));
  }

  function persist(records) {
    if (!staffReady) return;
    loadRecords(records);
    saveStaffScores(records);
    update();
    publishBoard();
  }

  function appendScores(updates, period, type = "add") {
    if (!staffReady || changingBoard) return null;
    const time = new Date().toISOString();
    const ledger = replay(journal);
    const changes = [];
    try {
      for (const { group, value, target } of updates) {
        const record = applyRecord(ledger, { time, period, group, type, amount: value, target }, journal.length + changes.length);
        if (record) changes.push(record);
      }
    } catch (error) {
      update();
      notice(error.message);
      return null;
    }
    if (changes.length) persist(journal.concat(changes));
    else update();
    return changes.length;
  }

  function notice(message) {
    const toast = byId("toast");
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3100);
  }

  function renderControls() {
    const days = [];
    periods.forEach(({ day, slot, label }, index) => {
      if (days.at(-1)?.name !== day) days.push({ name: day, buttons: [] });
      days.at(-1).buttons.push('<button class="period" type="button" data-period="' + index +
        '" aria-label="' + markup(label) + '" aria-pressed="false">' + markup(slot) + '<small></small></button>');
    });
    byId("periods").innerHTML = days.map(({ name, buttons }) => {
      const heading = name ? '<span class="day-label">' + markup(name) + '</span>' : "";
      const columns = days.length === 1 ? 6 : Math.min(6, buttons.length);
      return '<div class="day" style="--slots:' + columns + '">' + heading +
        '<div class="day-slots">' + buttons.join("") + '</div></div>';
    }).join("");
    byId("entry-grid").innerHTML = settings.groups.map(({ name, members }, group) => {
      const team = markup(name);
      const number = group + 1;
      const numberIsInName = name === "第" + number + "组" || name === defaultSettings.groups[group]?.name;
      const numberLabel = numberIsInName ? "" : '<small class="group-index" title="快捷录分组号">' + number + "</small>";
      const size = members === null ? "" : '<small class="group-members">' + members + ' 人</small>';
      return '<div class="score-card"><label for="score-' + group + '">' + numberLabel + team + size +
        '</label><button class="score-total" type="button" data-adjust-group="' + group +
        '" aria-label="调整' + team + '时段合计" title="调整时段合计"><small>合计</small><strong>—</strong></button>' +
        '<time></time><div class="card-input"><input id="score-' + group + '" type="text" inputmode="decimal" autocomplete="off"' +
        ' spellcheck="false" placeholder="加分" aria-label="' + team + '本次加分" data-group="' + group + '">' +
        '<button class="card-save" type="button" data-save-group="' + group + '" aria-label="记' + team + '本次加分">记</button></div>' +
        '<div class="card-trail"></div></div>';
    }).join("");
    byId("filter-period").replaceChildren(new Option("全部时段", ""), ...periods.map(({ label }, index) => new Option(label, index)));
    byId("filter-team").replaceChildren(new Option("全部小组", ""), ...teams.map((name, index) => new Option(name, index)));
    byId("batch-teams").innerHTML = teams.map((name, group) =>
      '<label class="batch-team"><input type="checkbox" value="' + group + '"><span>' + markup(name) + "</span></label>"
    ).join("");
    byId("batch-group-scores").innerHTML = teams.map((name) =>
      '<label class="batch-score">' + markup(name) + '<input type="text" inputmode="decimal" autocomplete="off"></label>'
    ).join("");
    byId("fast-group").placeholder = teams.length === 1 ? "1" : "1–" + teams.length;
    byId("overall-progress").max = teams.length * periods.length;
  }

  function changePeriod(period, focusFirst = false) {
    if (!periods[period]) return;
    activePeriod = period;
    byId("fast-amount").value = "";
    update();
    fastFeedback("");
    if (focusFirst) chooseFastGroup();
  }

  function handleScore(input) {
    const parsed = parseScore(input.value);
    const group = Number(input.dataset.group);
    if (parsed.error || parsed.value === null) {
      notice(parsed.error ?? "请输入本次加分。");
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    if (appendScores([{ group, value: parsed.value }], activePeriod) === null) return;
    resetInput(input, group);
    input.focus();
  }

  function resetInput(input, group) {
    drafts[activePeriod][group] = null;
    input.removeAttribute("aria-invalid");
    input.value = "";
  }

  function sumRecorded(values) {
    const scores = values.filter((score) => score !== null);
    return scores.length ? Number(scores.reduce((total, score) => total + score, 0).toPrecision(15)) : null;
  }

  function getTotals() {
    return teams.map((name, group) => {
      const scores = grid.map((slot) => slot[group]);
      const sum = sumRecorded(scores);
      const terms = scoreParts.flatMap((session) => session[group]).sort((a, b) => a.index - b.index);
      return { name, group, sum, terms, count: scores.filter((score) => score !== null).length, rank: null };
    });
  }

  function expression(terms) {
    return terms.map(({ amount }, index) =>
      (index ? (amount < 0 ? " − " : " + ") : (amount < 0 ? "−" : "")) + displayScore(Math.abs(amount))
    ).join("");
  }

  function trailButton(terms, total, group, period = "") {
    if (!terms.length) return "";
    const calculation = expression(terms) + " = " + displayScore(total);
    return '<button class="score-trail" type="button" data-trail-group="' + group +
      '" data-trail-period="' + period + '" title="查看完整算式和时间">' + calculation + "</button>";
  }

  function getRanks(totals) {
    const sorted = totals.slice().sort((a, b) => {
      if (a.sum === null) return b.sum === null ? a.group - b.group : 1;
      if (b.sum === null) return -1;
      return b.sum - a.sum || a.group - b.group;
    });
    sorted.forEach((team, index) => {
      team.rank = team.sum === null ? null :
        index > 0 && team.sum === sorted[index - 1].sum ? sorted[index - 1].rank : index + 1;
    });
    return sorted;
  }

  function rowHTML(team, className) {
    return '<li class="' + className + '" data-rank="' + (team.rank ?? "") + '">' +
      '<span class="rank-number" aria-label="' + (team.rank === null ? "暂无名次" : "第 " + team.rank + " 名") + '">' +
      (team.rank ?? dash) + '</span><div class="team-with-trail"><span class="rank-team">' + markup(team.name) +
      "</span>" + trailButton(team.terms, team.sum, team.group) +
      '</div><span class="rank-count" title="已录分时段">' + (team.count ? team.count + "/" + periods.length : "待录") +
      '</span><strong class="rank-score" aria-label="总分 ' + displayScore(team.sum) + '">' + displayScore(team.sum) + '</strong></li>';
  }

  function update() {
    if (isRace()) {
      syncRace();
      return;
    }
    const counts = grid.map((period) => period.filter((value) => value !== null).length);
    const recorded = counts.reduce((total, count) => total + count, 0);
    const totals = getTotals();
    const ranked = getRanks(totals);
    const status = recorded ? "暂列排名" : "等待录分";
    if (byId("trail-dialog").open) renderTrail(totals);
    if (isScreen()) {
      updateStage(ranked, status);
      return;
    }

    byId("overall-count").textContent = journal.length;
    byId("overall-coverage").textContent = "已有分数 " + recorded + " / " + (teams.length * periods.length) + " 格";
    byId("overall-progress").value = recorded;
    byId("period-title").textContent = periods[activePeriod].label;
    byId("period-count").textContent = "已记 " + journal.filter(({ period }) => period === activePeriod).length + " 笔";
    byId("next-period").disabled = activePeriod === periods.length - 1;
    bySelector(".period").forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === activePeriod));
      button.dataset.complete = String(counts[index] === teams.length);
      button.querySelector("small").textContent = counts[index] + "/" + teams.length;
    });
    bySelector(".score-card").forEach((card, group) => {
      const input = card.querySelector("input");
      const clock = card.querySelector("time");
      const value = grid[activePeriod][group];
      const change = lastChange[activePeriod][group];
      input.value = drafts[activePeriod][group] ?? "";
      card.dataset.recorded = String(value !== null);
      card.querySelector(".score-total strong").textContent = displayScore(value);
      card.querySelector(".card-trail").innerHTML = trailButton(scoreParts[activePeriod][group], value, group, activePeriod);
      clock.textContent = change ? timePart(change.time) : "未记分";
      clock.dateTime = change?.time ?? "";
      clock.title = change ? actionName(change) + "于 " + fullTime(change.time) + "（北京时间）" : "";
    });
    const save = byId("save-status");
    save.classList.toggle("is-warning", !storageReady);
    save.textContent = pendingSaves ? "正在保存" : !storageReady ? "本机保存失败，请下载备份" :
      journal.length ? "本机已保存 " + timePart(journal.at(-1).time) : "本机自动保存";
    const journalCount = byId("history-count");
    journalCount.hidden = !journal.length;
    journalCount.textContent = journal.length;
    byId("rank-status").textContent = status;
    byId("rank-list").innerHTML = ranked.map((team) => rowHTML(team, "rank-row")).join("");
    renderRecent();
    if (activeView === "detail") renderDetails(totals);
    if (activeView === "history") renderJournal();
  }

  function renderDetails(totals) {
    const header = periods.map(({ day, slot }) => "<th scope=\"col\"><small>" + markup(day) + "</small>" + markup(slot) + "</th>").join("");
    const rows = totals.map(({ name, group, sum, terms }) => {
      const cells = periods.map((_, period) => {
        const record = lastChange[period][group];
        const time = record ? '<time datetime="' + record.time + '" title="' + fullTime(record.time) + '">' +
          (record.score === null ? "清空 " : "") + timePart(record.time) + "</time>" : "";
        const score = "<strong>" + displayScore(grid[period][group]) + "</strong>";
        return record ? '<td><button type="button" class="detail-score" data-history-period="' + period +
          '" data-history-group="' + group + '" title="查看该组在本时段的计分记录">' + score + time + "</button>" +
          trailButton(scoreParts[period][group], grid[period][group], group, period) + "</td>"
          : "<td>" + score + "</td>";
      }).join("");
      return '<tr><th scope="row">' + markup(name) + "</th>" + cells + "<td><strong>" + displayScore(sum) +
        "</strong>" + trailButton(terms, sum, group) + "</td></tr>";
    }).join("");
    byId("detail-table").innerHTML = '<thead><tr><th scope="col">组别</th>' + header +
      '<th scope="col">总分</th></tr></thead><tbody>' + rows + "</tbody>";
  }

  function renderRecent() {
    byId("recent-rows").innerHTML = journal.length ? journal.slice(-3).reverse().map((record) =>
      '<li><span>' + markup(teams[record.group]) + ' <strong>' + displayScore(recordDelta(record)) +
      ' 分</strong> <span class="recent-period">' + markup(periods[record.period].label) + '</span></span><time datetime="' +
      record.time + '" title="' + fullTime(record.time) + '">' + timePart(record.time) + "</time></li>"
    ).join("") : '<li class="recent-empty">第一笔分数会显示在这里。</li>';
  }

  function renderJournal() {
    const period = byId("filter-period").value;
    const group = byId("filter-team").value;
    const rows = [];
    for (let index = journal.length - 1; index >= 0; index--) {
      const record = journal[index];
      if ((period !== "" && record.period !== Number(period)) || (group !== "" && record.group !== Number(group))) continue;
      const item = additions.get(index);
      let actions = "";
      if (item?.removed) actions = '<span class="record-note">已删除</span>';
      else if (item) {
        const revised = item.amount === record.amount ? "" : '<span class="record-note">现为 ' + displayScore(item.amount) + " 分</span>";
        actions = revised + '<button type="button" data-revise-record="' + index + '">调整</button>' +
          '<button type="button" data-remove-record="' + index + '">删除</button>';
      }
      const linked = record.target === undefined ? "" : ' <span class="record-note">#' + (record.target + 1) + "</span>";
      rows.push('<tr data-record-index="' + index + '"><td class="history-index">#' + (index + 1) +
        '</td><td><time datetime="' + record.time + '">' + fullTime(record.time) + "</time></td><td>" +
        markup(periods[record.period].label) + "</td><td>" + markup(teams[record.group]) + '</td><td class="score-after">' +
        displayScore(recordDelta(record)) + '</td><td class="score-before">' + displayScore(record.before) +
        '</td><td class="score-after">' + displayScore(record.score) + "</td><td>" + actionName(record) + linked +
        '</td><td><div class="history-actions">' + actions + "</div></td></tr>");
    }
    byId("filter-count").textContent = rows.length + " 笔";
    byId("history-rows").innerHTML = rows.join("") ||
      '<tr><td colspan="9" class="history-empty">这个范围内还没有计分记录。</td></tr>';
  }

  function changeView(view) {
    activeView = view;
    for (const page of ["entry", "detail", "history"]) byId(page + "-view").hidden = page !== view;
    for (const button of bySelector(".nav button")) {
      if (button.dataset.view === view) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    update();
  }

  function scoreGap(team, ranked) {
    if (team.rank === null) return dash;
    if (team.rank === 1) return ranked[1]?.rank === 1 ? "并列领先" : "领先";
    return displayScore(addValue(ranked[team.rank - 2].sum, -team.sum)) + " 分";
  }

  function updateStage(ranked, status) {
    byId("stage-status").textContent = status;
    byId("stage-progress").textContent = "已记 " + journal.length + " 笔";
    const scores = ranked.map(({ sum }) => sum ?? 0);
    const low = Math.min(0, ...scores);
    const high = Math.max(0, ...scores);
    const range = high - low || 1;
    const zero = -low / range * 100;
    byId("score-scale-min").textContent = displayScore(low);
    byId("score-scale-max").textContent = high === low ? "" : displayScore(high) + " 分";
    byId("live-team-list").innerHTML = ranked.map((team) => {
      const { group, name, rank, sum, terms } = team;
      const current = sum === null ? zero : (sum - low) / range * 100;
      const from = Math.min(current, zero).toFixed(3);
      const width = Math.abs(current - zero).toFixed(3);
      const gap = scoreGap(team, ranked);
      const rankLabel = rank === null ? "待计分" : "第 " + rank + " 名";
      const flame = rank !== null && rank <= 3 ? '<span class="rank-fire" style="--fire-at:' + current.toFixed(3) + '%">' +
        "<i></i>".repeat(4 - rank) + "</span>" : "";
      return '<li class="live-team" data-rank="' + (rank ?? "") + '">' +
        '<button type="button" class="team-name" data-trail-group="' + group + '" data-trail-period=""' +
        ' title="查看该组计分记录" aria-label="' + rankLabel + " " + markup(name) + '的计分过程" >' +
        '<span class="rank-number">' + (rank ?? dash) + "</span>" + markup(name) + "</button>" +
        '<div class="team-progress">' + trailButton(terms, sum, group) + '</div>' +
        '<div class="team-meter" aria-hidden="true"><span class="meter-fill" style="left:' + from + '%;width:' + width + '%"></span>' +
        (low < 0 ? '<i class="meter-zero" style="left:' + zero.toFixed(3) + '%"></i>' : "") + flame + "</div>" +
        '<strong class="team-value" aria-label="总分 ' + displayScore(sum) + '">' + displayScore(sum) +
        '</strong><span class="team-gap" aria-label="追平前一名还差 ' + gap + '">' + gap + "</span></li>";
    }).join("");
  }

  function raceScoreOrigins() {
    const first = blankGrid();
    const origins = new Map();
    journal.forEach((record, index) => {
      const { period, group, score, before, type, time } = record;
      if (score === null) first[period][group] = null;
      else if (first[period][group] === null &&
        ((type === "set" && before === null) || (type === "add" && !additions.get(index)?.removed))) {
        first[period][group] = { index, time };
      }
      if (type === "set") origins.set(index, first[period][group]);
    });
    return origins;
  }

  function settledRaceCredits(terms) {
    const credits = [];
    let outstanding = 0;
    for (const term of terms) {
      if (term.amount < 0) {
        let debit = -term.amount;
        while (debit > 0 && credits.length) {
          const prior = credits.at(-1);
          if (prior.amount <= debit) {
            debit = addValue(debit, -prior.amount);
            credits.pop();
          } else {
            prior.amount = addValue(prior.amount, -debit);
            debit = 0;
          }
        }
        outstanding = addValue(outstanding, debit);
      } else if (term.amount > 0) {
        const credit = addValue(term.amount, -outstanding);
        outstanding = Math.max(0, -credit);
        if (credit > 0) credits.push({ ...term, amount: credit });
      }
    }
    return credits;
  }

  function effectiveRaceTimeline() {
    const origins = raceScoreOrigins();
    const opening = teams.map(() => null);
    const events = [];
    for (const { group, sum, terms } of getTotals()) {
      if (sum === null) continue;
      const sources = terms.map((term) => {
        const origin = term.type === "set" ? origins.get(term.index) : term;
        return { period: term.period, amount: term.amount, index: origin?.index ?? -1, time: origin?.time };
      }).sort((a, b) => a.index - b.index);
      if (sum <= 0) {
        const source = sources.find(({ time, amount }) => time && amount === 0) ?? sources.find(({ time }) => time);
        if (sum === 0 && source) events.push({ ...source, group, amount: 0, score: 0 });
        else opening[group] = sum;
        continue;
      }
      const credits = settledRaceCredits(sources);
      if (!credits.length) {
        opening[group] = sum;
        continue;
      }
      let total = 0;
      credits.forEach((credit, index) => {
        const score = index === credits.length - 1 ? sum : Math.min(sum, addValue(total, credit.amount));
        if (score <= total) return;
        if (credit.time) events.push({ ...credit, group, amount: addValue(score, -total), score });
        else opening[group] = score;
        total = score;
      });
    }
    events.sort((a, b) => a.index - b.index);
    return { opening, events };
  }

  function buildRaceFrames({ opening, events }) {
    const scores = opening.slice();
    const ranking = () => getRanks(teams.map((name, group) => ({ group, name, sum: scores[group] })));
    race.low = Math.min(0, ...opening.map((value) => value ?? 0));
    race.high = Math.max(0, ...opening.map((value) => value ?? 0));
    race.frames = [{ ranked: ranking(), record: null, passed: [] }];
    for (const record of events) {
      const { group, score } = record;
      const before = scores[group];
      const beforeRank = race.frames.at(-1).ranked.find((team) => team.group === group).rank;
      const passed = before !== null && score > before
        ? teams.filter((_, opponent) => opponent !== group && scores[opponent] !== null &&
          before <= scores[opponent] && score > scores[opponent])
        : [];
      scores[group] = score;
      race.high = Math.max(race.high, score);
      race.frames.push({ ranked: ranking(), record, passed, beforeRank });
    }
  }

  function mountRaceRows() {
    const list = byId("race-list");
    list.style.setProperty("--race-count", teams.length);
    race.rows = teams.map((name) => {
      const root = document.createElement("li");
      root.className = "race-row";
      root.innerHTML = '<span class="race-team"><span class="rank-number"></span>' + markup(name) +
        '</span><span class="race-meter" aria-hidden="true"><span class="race-fill"></span><i class="race-zero"></i></span>' +
        '<strong class="race-value"></strong>';
      list.append(root);
      return {
        root, badge: root.querySelector(".rank-number"), fill: root.querySelector(".race-fill"),
        zero: root.querySelector(".race-zero"), value: root.querySelector(".race-value"),
      };
    });
  }

  function paintRaceNumbers(targets, duration) {
    cancelAnimationFrame(race.animation);
    const starting = race.shown.slice();
    const start = performance.now();
    function paint(now) {
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      const ease = 1 - (1 - progress) ** 3;
      targets.forEach((score, group) => {
        const previous = starting[group];
        const value = progress === 1 || previous === score
          ? score : Number(((previous ?? 0) + ((score ?? 0) - (previous ?? 0)) * ease).toFixed(2));
        race.shown[group] = value;
        race.rows[group].value.textContent = displayScore(value);
      });
      if (progress < 1) race.animation = requestAnimationFrame(paint);
    }
    paint(start);
  }

  function renderRaceEvent(frame, announce) {
    const { record, passed, beforeRank } = frame;
    const main = byId("race-event-main");
    const swing = byId("race-event-swing");
    const meta = byId("race-event-meta");
    byId("race-event").dataset.pass = String(announce && Boolean(passed.length));
    swing.title = "";
    if (!announce || !record) {
      main.textContent = race.mode === "live" ? "等待下一笔有效计分" :
        race.frames.length > 1 ? "从开场起播" : "暂无有效计分可回放";
      swing.textContent = "";
      meta.replaceChildren();
      return;
    }
    const team = frame.ranked.find(({ group }) => group === record.group);
    main.textContent = team.name + (record.amount > 0 ? " 加分 " : " 记分 ") + displayScore(record.amount) + " 分";
    const action = passed.length ? "超越" + passed.slice(0, 2).join("、") +
      (passed.length > 2 ? "等 " + passed.length + " 组" : "") : "";
    const rank = team.rank === null ? "暂无总分" :
      (beforeRank !== null && team.rank < beforeRank ? "升至第 " : "暂列第 ") + team.rank + " 名";
    swing.textContent = [action, rank].filter(Boolean).join(" · ");
    if (passed.length) swing.title = passed.join("、");
    const time = document.createElement("time");
    time.dateTime = record.time;
    time.title = fullTime(record.time) + "（北京时间）";
    time.textContent = timePart(record.time);
    meta.replaceChildren(periods[record.period].label + " · ", time);
  }

  function showRaceFrame(index, animate, announce = true) {
    const frame = race.frames[index];
    race.cursor = index;
    const duration = animate && !quietMotion.matches ? Math.round(700 / race.speed) : 0;
    const board = byId("race-board");
    board.dataset.animate = String(Boolean(duration));
    board.style.setProperty("--race-duration", duration + "ms");
    const range = race.high - race.low || 1;
    const zero = -race.low / range * 100;
    byId("race-low").textContent = displayScore(race.low);
    byId("race-high").textContent = race.high === race.low ? "" : displayScore(race.high) + " 分";
    const targets = teams.map(() => null);
    frame.ranked.forEach(({ group, rank, sum }, place) => {
      const row = race.rows[group];
      const scalePoint = sum === null ? zero : (sum - race.low) / range * 100;
      const active = announce && frame.record?.group === group;
      row.root.style.setProperty("--race-slot", place);
      row.root.dataset.rank = rank ?? "";
      row.root.dataset.active = String(active);
      row.root.dataset.pass = String(active && frame.passed.length > 0);
      row.badge.textContent = rank ?? dash;
      row.fill.style.left = Math.min(scalePoint, zero) + "%";
      row.fill.style.width = Math.abs(scalePoint - zero) + "%";
      row.zero.hidden = race.low >= 0;
      row.zero.style.left = zero + "%";
      targets[group] = sum;
    });
    paintRaceNumbers(targets, duration);
    renderRaceEvent(frame, announce);
  }

  function clearRaceTimer() {
    clearTimeout(race.timer);
    race.timer = 0;
  }

  function scheduleRace() {
    const end = race.frames.length - 1;
    const atEnd = race.cursor >= end;
    if (end > 0 && atEnd && race.mode === "replay") race.playing = false;
    const play = byId("race-play");
    play.disabled = end === 0 && race.mode !== "live";
    play.textContent = race.playing && (end > 0 || race.mode === "live")
      ? "暂停" : atEnd && end > 0 ? "重播" : "播放";
    byId("race-restart").disabled = end === 0;
    byId("race-live").setAttribute("aria-pressed", String(race.mode === "live"));
    const slider = byId("race-position");
    slider.max = end;
    slider.value = race.cursor;
    slider.disabled = end === 0;
    byId("race-progress").textContent = race.cursor + " / " + end + " 笔";
    if (!race.active || !race.playing || atEnd || race.timer) return;
    race.timer = setTimeout(() => {
      race.timer = 0;
      if (!isRace() || !race.playing) return;
      showRaceFrame(race.cursor + 1, true);
      scheduleRace();
    }, 1080 / race.speed);
  }

  function syncRace() {
    if (!race.rows.length) mountRaceRows();
    const snapshot = backupText(journal);
    const changed = snapshot !== race.source;
    const previousIndex = race.frames[race.cursor]?.record?.index ?? -1;
    let appended = false;
    if (changed) {
      const timeline = effectiveRaceTimeline();
      const prior = race.timeline;
      appended = prior !== null &&
        JSON.stringify(timeline.opening) === JSON.stringify(prior.opening) &&
        JSON.stringify(timeline.events.slice(0, prior.events.length)) === JSON.stringify(prior.events);
      race.source = snapshot;
      race.timeline = timeline;
      buildRaceFrames(timeline);
    }
    if (!race.active) {
      race.active = true;
      race.mode = "replay";
      race.playing = true;
      showRaceFrame(0, false);
    } else if (changed && !appended) {
      clearRaceTimer();
      const live = race.mode === "live";
      const cursor = live ? race.timeline.events.length :
        race.timeline.events.filter(({ index }) => index <= previousIndex).length;
      showRaceFrame(cursor, false, !live);
    }
    scheduleRace();
  }

  function restartRace() {
    clearRaceTimer();
    race.mode = "replay";
    race.playing = true;
    showRaceFrame(0, false);
    scheduleRace();
  }

  function refreshMode() {
    const stage = isScreen();
    const replay = isRace();
    if (!replay && race.active) {
      clearRaceTimer();
      cancelAnimationFrame(race.animation);
      race.active = false;
    }
    const login = !stage && !staffReady;
    byId("console").hidden = stage || login;
    byId("web-login").hidden = !login;
    byId("screen").hidden = !stage;
    byId("stage-static").hidden = replay;
    byId("race-view").hidden = !replay;
    byId("show-race").textContent = replay ? "返回比分" : "追分动画";
    document.title = login ? "龙虎榜 · 工作人员登录" : byId("stage-title").textContent + (replay ? " · 追分动画" : stage ? " · 投屏" : " · 计分工作台");
    update();
  }

  function openStage() {
    if (roomKeys) window.open(screenUrl(), "_blank", "noopener");
  }

  function readBatchGroupScores() {
    const updates = [];
    for (const [group, field] of bySelector("#batch-group-scores input").entries()) {
      const parsed = parseScore(field.value);
      if (parsed.error) return { error: teams[group] + "的分数格式有误。" };
      if (parsed.value !== null) updates.push({ group, value: parsed.value });
    }
    return { updates };
  }

  function previewBatch() {
    let updates, error, message;
    let confirmText = "确认记分";
    if (byId("batch-form").dataset.mode === "same") {
      const groups = bySelector("#batch-teams input:checked").map((box) => Number(box.value));
      const parsed = parseScore(byId("batch-same-value").value);
      error = parsed.error;
      byId("batch-select-all").textContent = groups.length === teams.length ? "取消全选" : "全选";
      if (parsed.value !== null && !groups.length) message = "请选择小组。";
      if (groups.length && !error && parsed.value !== null) {
        const value = parsed.value;
        updates = groups.map((group) => ({ group, value }));
        const action = value > 0 ? "加" : value < 0 ? "扣" : "记";
        confirmText = "给 " + groups.length + " 组各" + action + " " + displayScore(Math.abs(value)) + " 分";
      }
    } else {
      ({ updates, error } = readBatchGroupScores());
      if (updates?.length) confirmText = "给 " + updates.length + " 组记分";
    }
    const feedback = byId("batch-feedback");
    feedback.classList.toggle("is-warning", Boolean(error));
    feedback.textContent = error ?? message ?? "";
    const confirm = byId("commit-batch");
    confirm.disabled = !updates?.length;
    confirm.textContent = confirmText;
    return updates;
  }

  function setBatchMode(mode) {
    byId("batch-form").dataset.mode = mode;
    byId("batch-same").hidden = mode !== "same";
    byId("batch-individual").hidden = mode === "same";
    byId("batch-mode-toggle").textContent = mode === "same" ? "各组分数不同" : "改为相同分数";
    previewBatch();
  }

  function csv(rows) {
    return "\uFEFF" + rows.map((row) => row.map((value) => {
      if (value === null) return "";
      const text = typeof value === "string" && /^[=+@-]/.test(value.trimStart())
        ? "'" + value : String(value);
      return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    }).join(",")).join("\r\n") + "\r\n";
  }

  function download(name, contents, type) {
    const url = URL.createObjectURL(new Blob([contents], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    byId("export-menu").open = false;
  }

  function exportScores() {
    const totals = getTotals();
    getRanks(totals);
    const rows = [["组别", ...periods.map(({ label }) => label), "总分", "排名", "计分算式"]];
    for (const { group, name, sum, rank, terms } of totals) {
      const calculation = terms.length ? expression(terms) + " = " + displayScore(sum) : null;
      rows.push([name, ...grid.map((slot) => slot[group]), sum, rank, calculation]);
    }
    download("龙虎榜_成绩.csv", csv(rows), "text/csv;charset=utf-8");
  }

  function exportJournal() {
    const rows = [["笔次", "记录时间（北京时间）", "时段", "组别", "本笔增减", "原合计", "新合计", "操作", "关联笔次", "精确时间戳（UTC）"]];
    for (let index = journal.length - 1; index >= 0; index--) {
      const record = journal[index];
      rows.push([index + 1, fullTime(record.time), periods[record.period].label, teams[record.group],
        recordDelta(record), record.before, record.score, actionName(record),
        record.target === undefined ? null : record.target + 1, record.time]);
    }
    download("龙虎榜_计分记录.csv", csv(rows), "text/csv;charset=utf-8");
  }

  async function restoreFile(file) {
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      const layout = backup?.settings ? normalizeSettings(backup.settings) : settings;
      const records = readBackup(backup, layout);
      if (journal.length && !window.confirm("恢复备份将替换当前场次的设置和计分记录。确定恢复吗？")) return;
      await saveConfiguration(layout, records);
      notice("已恢复 " + records.length + " 条记录。");
    } catch {
      notice("恢复失败，请核对场次备份文件。");
    }
  }

  function fastFeedback(message, isWarning = false) {
    const status = byId("fast-feedback");
    status.classList.toggle("is-warning", isWarning);
    status.textContent = message;
  }

  function chooseFastGroup() {
    byId("fast-group").focus();
    byId("fast-group").select();
  }

  function fastGroupIndex() {
    const selector = byId("fast-group");
    const name = selector.value.normalize("NFKC").trim();
    if (!/^[1-9]\d*$/.test(name) || Number(name) > teams.length) {
      fastFeedback(teams.length === 1 ? "请输入组号 1。" : "请输入 1 至 " + teams.length + " 的组号。", true);
      chooseFastGroup();
      return null;
    }
    selector.value = name;
    return Number(name) - 1;
  }

  function recordFastScore() {
    const group = fastGroupIndex();
    if (group === null) return;
    const input = byId("fast-amount");
    const parsed = parseScore(input.value);
    if (parsed.error || parsed.value === null) {
      fastFeedback(parsed.error ?? "请输入本次分数。", true);
      input.focus();
      return;
    }
    if (appendScores([{ group, value: parsed.value }], activePeriod) === null) return;
    input.value = "";
    const total = displayScore(grid[activePeriod][group]);
    fastFeedback(teams[group] + "已记一笔，时段合计 " + total + " 分。");
    input.focus();
  }

  function showJournal(period = "", group = "") {
    byId("filter-period").value = period;
    byId("filter-team").value = group;
    changeView("history");
  }

  function renderTrail(totals = getTotals()) {
    if (!trailSelection) return;
    const { group, period } = trailSelection;
    const team = totals[group];
    const terms = period === "" ? team.terms : scoreParts[Number(period)][group];
    const total = period === "" ? team.sum : grid[Number(period)][group];
    byId("trail-title").textContent = team.name + " · 计分过程";
    byId("trail-scope").textContent = period === "" ? "全程总分" : periods[Number(period)].label + " · 时段合计";
    byId("trail-expression").textContent = terms.length ? expression(terms) : "暂无计入分数";
    byId("trail-total").textContent = terms.length ? " = " + displayScore(total) + " 分" : "";
    byId("trail-rows").innerHTML = terms.map((item, index) => {
      const label = item.type === "set" ? "<small>时段合计</small>" : "";
      const revised = item.revisedAt ? "<small>调整于 " + fullTime(item.revisedAt) + "</small>" : "";
      return "<tr><td>" + (index + 1) + "</td><td>" + markup(periods[item.period].label) +
        "</td><td>" + displayScore(item.amount) + label + '</td><td><time datetime="' + item.time + '">' +
        fullTime(item.time) + "</time>" + revised + "</td></tr>";
    }).join("") || '<tr><td colspan="4" class="history-empty">暂无计入分数。</td></tr>';
    byId("trail-history").hidden = isScreen();
  }

  const trailDialog = byId("trail-dialog");
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-trail-group]");
    if (!trigger) return;
    trailSelection = { group: Number(trigger.dataset.trailGroup), period: trigger.dataset.trailPeriod };
    renderTrail();
    trailDialog.showModal();
  });
  byId("close-trail").addEventListener("click", () => trailDialog.close());
  byId("trail-history").addEventListener("click", () => {
    if (!trailSelection) return;
    const { group, period } = trailSelection;
    trailDialog.close();
    showJournal(period, String(group));
  });
  trailDialog.addEventListener("close", () => { trailSelection = null; });

  function openAdjustment(period, group, target) {
    const item = target === undefined ? null : additions.get(target);
    if (target !== undefined && (!item || item.removed)) return;
    adjustment = { period, group, target };
    byId("adjust-title").textContent = item ? "调整这一笔" : "调整时段合计";
    byId("adjust-target").textContent = periods[period].label + " · " + teams[group] +
      (item ? " · 第 " + (target + 1) + " 笔" : "");
    byId("adjust-help").textContent = item
      ? "输入这笔实际应记的分数。保存后会更新合计，并留下调整时间。"
      : "填写正确合计。留空可清空该组本时段的分数，操作仍会留痕。";
    const field = byId("adjust-value");
    field.value = (item ? item.amount : grid[period][group]) ?? "";
    byId("adjust-dialog").showModal();
    field.select();
  }

  renderControls();
  for (const button of bySelector(".nav button")) button.addEventListener("click", () => {
    if (button.dataset.view === "history") showJournal();
    else changeView(button.dataset.view);
    if (button.dataset.view === "entry") chooseFastGroup();
  });
  byId("periods").addEventListener("click", (event) => {
    const button = event.target.closest("[data-period]");
    if (button) changePeriod(Number(button.dataset.period), true);
  });
  byId("next-period").addEventListener("click", () => changePeriod(activePeriod + 1, true));

  const onKey = (input, keys, action) => input.addEventListener("keydown", (event) => {
    if (event.isComposing || !keys.includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) action();
  });
  const fastGroup = byId("fast-group");
  const fastAmount = byId("fast-amount");
  onKey(fastGroup, [" ", "Enter"], () => {
    if (fastGroupIndex() === null) return;
    fastFeedback("");
    fastAmount.focus();
  });
  onKey(fastAmount, ["Enter"], recordFastScore);
  onKey(fastAmount, ["Escape"], chooseFastGroup);
  byId("fast-form").addEventListener("submit", (event) => {
    event.preventDefault();
    recordFastScore();
  });

  byId("entry-grid").addEventListener("input", ({ target }) => {
    if (!target.matches("input[data-group]")) return;
    drafts[activePeriod][Number(target.dataset.group)] = target.value;
    target.removeAttribute("aria-invalid");
  });
  byId("entry-grid").addEventListener("keydown", (event) => {
    const input = event.target;
    if (event.isComposing || !input.matches("input[data-group]") || ![" ", "Enter", "Escape"].includes(event.key)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.key === "Escape") resetInput(input, Number(input.dataset.group));
    else handleScore(input);
  });
  byId("entry-grid").addEventListener("click", (event) => {
    const save = event.target.closest("[data-save-group]");
    const adjust = event.target.closest("[data-adjust-group]");
    if (save) handleScore(byId("score-" + save.dataset.saveGroup));
    if (adjust) openAdjustment(activePeriod, Number(adjust.dataset.adjustGroup));
  });

  byId("show-journal").addEventListener("click", () => showJournal());
  byId("filter-period").addEventListener("change", renderJournal);
  byId("filter-team").addEventListener("change", renderJournal);
  byId("detail-table").addEventListener("click", (event) => {
    const button = event.target.closest("[data-history-group]");
    if (button) showJournal(button.dataset.historyPeriod, button.dataset.historyGroup);
  });
  byId("history-rows").addEventListener("click", (event) => {
    const revise = event.target.closest("[data-revise-record]");
    const remove = event.target.closest("[data-remove-record]");
    if (!revise && !remove) return;
    const target = Number(revise ? revise.dataset.reviseRecord : remove.dataset.removeRecord);
    const item = additions.get(target);
    if (!item || item.removed) return;
    if (revise) openAdjustment(item.period, item.group, target);
    else {
      const confirmText = "删除" + teams[item.group] + "的第 " + (target + 1) + " 笔（" + displayScore(item.amount) +
        " 分）？删除操作会留在计分记录里。";
      if (!window.confirm(confirmText)) return;
      if (appendScores([{ group: item.group, value: null, target }], item.period, "remove") !== null) {
        notice("已删除第 " + (target + 1) + " 笔，合计与排名已更新。");
      }
    }
  });
  const adjustDialog = byId("adjust-dialog");
  byId("close-adjust").addEventListener("click", () => adjustDialog.close());
  byId("adjust-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const { period, group, target } = adjustment;
    const field = byId("adjust-value");
    const parsed = parseScore(field.value);
    if (parsed.error || (target !== undefined && parsed.value === null)) {
      notice(parsed.error ?? "请输入该笔正确的分数。");
      field.focus();
      return;
    }
    const count = appendScores([{ group, value: parsed.value, target }], period,
      target === undefined ? "set" : "revise");
    if (count === null) return;
    adjustDialog.close();
    notice(count ? "已保存调整，合计与排名已更新。" : "分数没有变化。");
  });

  const batch = byId("batch-dialog");
  byId("batch-mode-toggle").addEventListener("click", () => {
    const individual = byId("batch-form").dataset.mode === "same";
    setBatchMode(individual ? "individual" : "same");
    (individual ? byId("batch-group-scores").querySelector("input") : byId("batch-same-value")).focus();
  });
  byId("batch-select-all").addEventListener("click", () => {
    const batchBoxes = bySelector("#batch-teams input");
    const selected = batchBoxes.some((box) => !box.checked);
    batchBoxes.forEach((box) => { box.checked = selected; });
    previewBatch();
  });
  byId("open-batch").addEventListener("click", () => {
    byId("batch-period").textContent = periods[activePeriod].label;
    byId("batch-form").reset();
    setBatchMode("same");
    batch.showModal();
    byId("batch-same-value").focus();
  });
  byId("close-batch").addEventListener("click", () => batch.close());
  byId("batch-teams").addEventListener("change", previewBatch);
  byId("batch-same-value").addEventListener("input", previewBatch);
  byId("batch-group-scores").addEventListener("input", previewBatch);
  byId("batch-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const updates = previewBatch();
    if (!updates?.length) return;
    const count = appendScores(updates, activePeriod);
    if (count === null) return;
    batch.close();
    notice((storageReady ? "已保存 " : "已在当前窗口录入 ") + count + " 条计分记录。");
  });

  byId("export-scores").addEventListener("click", exportScores);
  byId("detail-export").addEventListener("click", exportScores);
  byId("export-history").addEventListener("click", exportJournal);
  byId("history-export").addEventListener("click", exportJournal);
  byId("export-backup").addEventListener("click", () => {
    download("龙虎榜_场次备份.json", completeBackup(settings, journal), "application/json;charset=utf-8");
  });
  byId("restore-backup").addEventListener("click", () => {
    byId("backup-file").click();
    byId("export-menu").open = false;
  });
  byId("backup-file").addEventListener("change", (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    restoreFile(file);
  });

  byId("open-screen").addEventListener("click", openStage);
  byId("show-race").addEventListener("click", () => {
    const next = new URLSearchParams({ screen: screenKey });
    if (!isRace()) next.set("mode", "race");
    location.hash = next.toString();
  });
  byId("race-play").addEventListener("click", () => {
    if (race.playing) {
      clearRaceTimer();
      race.mode = "replay";
      race.playing = false;
    } else if (race.cursor === race.frames.length - 1) {
      restartRace();
      return;
    } else race.playing = true;
    scheduleRace();
  });
  byId("race-restart").addEventListener("click", restartRace);
  byId("race-live").addEventListener("click", () => {
    clearRaceTimer();
    race.mode = "live";
    race.playing = true;
    showRaceFrame(race.frames.length - 1, false, false);
    scheduleRace();
  });
  byId("race-speed").addEventListener("change", (event) => {
    race.speed = Number(event.target.value);
    clearRaceTimer();
    scheduleRace();
  });
  byId("race-position").addEventListener("input", (event) => {
    clearRaceTimer();
    race.mode = "replay";
    race.playing = false;
    showRaceFrame(Number(event.target.value), false);
    scheduleRace();
  });
  byId("stage-event").textContent = document.querySelector(".hero h1").textContent;
  byId("toggle-fullscreen").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      notice("浏览器未开启全屏，可以直接最大化投屏窗口。");
    }
  });
  document.addEventListener("fullscreenchange", () => {
    byId("toggle-fullscreen").textContent = document.fullscreenElement ? "退出全屏" : "全屏";
  });
  document.addEventListener("pointerdown", (event) => {
    const menu = byId("export-menu");
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });


  const settingsKey = storageKey + ":settings";
  let settingsText = "";
  let room;
  let roomKeys;
  let sendTimer;
  let lastSequence = 0;
  let lastSnapshot = 0;
  let remoteBackup = "";
  let vault;
  let saveQueue = Promise.resolve();
  let pendingSaves = 0;
  let releaseBoardLock;
  let changingBoard = false;

  function groupSummary(layout) {
    const members = memberTotal(layout.groups);
    const counts = layout.groups.length + " 组 · " + layout.sessions.length + " 个时段";
    if (!members) return counts;
    return counts + " · " + (members.complete ? "共 " : "已填 ") + members.total + " 人";
  }

  function setContext(element, parts) {
    element.textContent = parts.filter(Boolean).join(" · ");
    element.hidden = !element.textContent;
  }

  function useSettings(next, records) {
    const packed = JSON.stringify(next);
    if (packed !== settingsText) {
      const priorGroups = new Map(settings.groups.map(({ id }, index) => [id, index]));
      const priorSessions = new Map(settings.sessions.map(({ id }, index) => [id, index]));
      const selectedSession = settings.sessions[activePeriod]?.id;
      const groupField = byId("fast-group");
      const selectedGroup = settings.groups[Number(groupField.value) - 1]?.id;
      const groupIndex = next.groups.findIndex(({ id }) => id === selectedGroup);
      const previousDrafts = drafts;
      drafts = next.sessions.map(({ id }) => {
        const row = previousDrafts[priorSessions.get(id)];
        return next.groups.map(({ id: group }) => row?.[priorGroups.get(group)] ?? null);
      });
      settings = next;
      settingsText = packed;
      periods = sessionSlots(next);
      teams = next.groups.map(({ name }) => name);
      activePeriod = Math.max(0, periods.findIndex(({ id }) => id === selectedSession));
      groupField.value = groupIndex < 0 ? "" : String(groupIndex + 1);
      if (groupIndex < 0) byId("fast-amount").value = "";
      fastFeedback("");
      byId("web-brand").textContent = next.title;
      byId("web-event").textContent = next.event;
      byId("stage-title").textContent = next.title;
      byId("stage-event").textContent = next.event;
      const context = [eventDate(next), next.venue, next.organizer && "主办 · " + next.organizer];
      setContext(byId("web-subtitle"), [next.subtitle, groupSummary(next)]);
      setContext(byId("web-event-context"), context);
      setContext(byId("stage-context"), [next.subtitle, ...context, groupSummary(next)]);
      if (byId("trail-dialog").open) byId("trail-dialog").close();
      if (!isScreen()) renderControls();
      clearRaceTimer();
      cancelAnimationFrame(race.animation);
      race.active = false;
      race.rows = [];
      race.source = null;
      race.shown = teams.map(() => null);
      byId("race-list").replaceChildren();
    }
    loadRecords(records);
  }

  function readSettings() {
    try { return JSON.parse(localStorage.getItem(settingsKey)); }
    catch { return null; }
  }

  function activationUrl(id) {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("board", id);
    return url.href;
  }

  function screenUrl() {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("v", "3");
    url.hash = new URLSearchParams({ screen: roomKeys.id }).toString();
    return url.href;
  }

  function setRoomStatus(id, text, warning = false) {
    const status = byId(id);
    status.textContent = text;
    status.classList.toggle("is-warning", warning);
  }

  function projectedRecords() {
    const active = scoreParts.flat(2).sort((a, b) => a.index - b.index);
    const ledger = createLedger();
    return active.map(({ period, group, amount, time, type }, index) =>
      applyRecord(ledger, { period, group, amount, time, type }, index)).filter(Boolean);
  }

  function publishBoard() {
    if (screenKey || !room || !roomKeys || sendTimer) return;
    sendTimer = setTimeout(async () => {
      sendTimer = null;
      try {
        const sequence = Math.max(Date.now(), lastSequence + 1,
          Number(localStorage.getItem(storageKey + ":sequence")) + 1);
        lastSequence = sequence;
        localStorage.setItem(storageKey + ":sequence", String(sequence));
        const body = JSON.stringify({ version: 1, sequence, settings, backup: backupText(projectedRecords()) });
        if (body.length > 200000) throw Error("投屏记录太多");
        const envelope = await signSnapshot(roomKeys.signer, body);
        room.send("score", envelope);
      } catch {
        setRoomStatus("web-connection", "投屏暂不可用", true);
      }
    }, 120);
  }

  async function startViewer() {
    if (!projectionId.test(screenKey)) {
      setRoomStatus("web-stage-connection", "投屏链接不完整", true);
      return;
    }
    const verifier = await openVerifier(screenKey);
    const cacheKey = "longhubang:projection:" + screenKey;
    async function receive(envelope, live) {
      try {
        if (!await verifySnapshot(verifier, envelope)) return;
        const state = JSON.parse(envelope.body);
        if (state.version !== 1 || !Number.isSafeInteger(state.sequence) || state.sequence < lastSequence) return;
        if (lastSequence !== state.sequence) {
          const layout = normalizeSettings(state.settings);
          if (state.backup !== remoteBackup || JSON.stringify(layout) !== settingsText) {
            useSettings(layout, readBackup(state.backup, layout));
            remoteBackup = state.backup;
            refreshMode();
          }
          lastSequence = state.sequence;
        }
        if (live) {
          lastSnapshot = Date.now();
          setRoomStatus("web-stage-connection", "实时同步");
          try { sessionStorage.setItem(cacheKey, JSON.stringify(envelope)); } catch { /* keep current display */ }
        } else {
          setRoomStatus("web-stage-connection", "已显示上次比分 · 等候录分台", true);
        }
      } catch { /* invalid snapshots never replace the displayed scores */ }
    }
    try { await receive(JSON.parse(sessionStorage.getItem(cacheKey)), false); } catch { /* no cached view */ }
    const request = () => room?.send("request", {});
    room = await joinProjectionRoom(screenKey, {
      onReady: request,
      onStatus(online) {
        if (!online) setRoomStatus("web-stage-connection", "正在连接投屏", true);
        else if (!lastSnapshot) setRoomStatus("web-stage-connection", "等候录分台");
      },
      onMessage(event, envelope) { if (event === "score") void receive(envelope, true); },
    });
    setInterval(() => {
      request();
      if (lastSnapshot && Date.now() - lastSnapshot > 26000) {
        setRoomStatus("web-stage-connection", "已显示上次比分 · 等候录分台", true);
      }
    }, 10000);
    window.addEventListener("focus", request);
  }

  function showBoardPicker() {
    const picker = byId("web-switch-board");
    const saved = [boardId];
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      const id = key?.match(/^longhubang:website:v1:([a-f0-9-]{36}):settings$/)?.[1];
      if (id && id !== boardId) saved.push(id);
    }
    picker.replaceChildren(...saved.map((id) => {
      let details = defaultSettings;
      try { details = normalizeSettings(JSON.parse(localStorage.getItem(boardPrefix + id + ":settings"))); }
      catch { /* keep board accessible by its existing id */ }
      const name = [details.event, eventDate(details)].filter(Boolean).join(" · ");
      return new Option(name, id, false, id === boardId);
    }));
    picker.disabled = saved.length === 1;
  }

  function saveStaffScores(records) {
    const backup = completeBackup(settings, records);
    pendingSaves++;
    saveQueue = saveQueue.then(() => vault.set(storageKey, backup)).then(
      () => { storageReady = true; },
      () => { storageReady = false; notice("保存失败，请下载备份。"); },
    ).finally(() => {
      pendingSaves--;
      if (!pendingSaves) update();
    });
  }

  async function writeBoard(key, layout, records) {
    await vault.set(key, completeBackup(layout, records));
    try { localStorage.setItem(key + ":settings", JSON.stringify(layout)); }
    catch { /* the authenticated board already contains its current settings */ }
  }

  async function saveConfiguration(layout, records) {
    if (changingBoard) throw Error("场次正在保存。");
    changingBoard = true;
    try {
      await saveQueue;
      await writeBoard(storageKey, layout, records);
      storageReady = true;
      useSettings(layout, records);
      refreshMode();
      publishBoard();
    } finally {
      changingBoard = false;
    }
  }

  async function createBoard(layout, records) {
    await saveQueue;
    const id = crypto.randomUUID();
    await writeBoard(boardPrefix + id, layout, records);
    location.assign(activationUrl(id));
  }

  function bindSettings() {
    const dialog = byId("web-settings");
    const form = byId("web-settings-form");
    const countInput = byId("web-group-count");
    const saveButton = byId("web-save-settings");
    const copyButton = byId("web-copy-board");
    const status = byId("web-setup-status");
    const details = ["event", "title", "subtitle", "organizer", "venue", "startDate", "endDate"];
    let draft;
    let isNew = false;
    let saving = false;

    function feedback(message = "") {
      status.textContent = message;
      status.hidden = !message;
    }

    function showGroupTotal() {
      const members = memberTotal(draft.groups);
      byId("web-group-total").textContent = members ? (members.complete ? "共 " : "已填 ") + members.total + " 人" : "";
    }

    function renderList(kind) {
      byId("web-" + kind).replaceChildren(...draft[kind].map((item, index) => {
        const row = document.createElement("div");
        row.className = "setup-row";
        row.dataset.kind = kind;
        row.dataset.index = index;
        const number = '<span class="setup-number">' + (index + 1) + '</span>';
        const name = '<label>' + (kind === "groups" ? "组名" : "时段名称") +
          '<input data-field="name" type="text" maxlength="' + (kind === "groups" ? 20 : 24) +
          '" value="' + markup(item.name) + '" autocomplete="off"></label>';
        const fields = kind === "groups"
          ? '<label>人数<input data-field="members" type="number" min="0" max="' + maxMembers +
              '" step="1" inputmode="numeric" value="' + (item.members ?? "") + '"></label>'
          : '<label>日期<input data-field="date" type="date" value="' + markup(item.date) + '"></label>' +
              '<label>日期标签<input data-field="day" type="text" maxlength="16" placeholder="例如第一天" value="' +
              markup(item.day) + '"></label>';
        row.innerHTML = number + name + fields +
          '<button type="button" class="button quiet setup-remove" data-remove aria-label="移除' +
          (kind === "groups" ? "第 " + (index + 1) + " 组" : "时段 " + (index + 1)) + '" ' +
          (draft[kind].length === 1 ? "disabled" : "") + '>移除</button>';
        return row;
      }));
      if (kind === "groups") {
        countInput.value = draft.groups.length;
        byId("web-add-group").disabled = draft.groups.length >= maxGroups;
        showGroupTotal();
      } else byId("web-add-session").disabled = draft.sessions.length >= maxSessions;
    }

    function hasScores(kind, ids) {
      if (isNew) return false;
      const removed = new Set(ids);
      const field = kind === "groups" ? "group" : "period";
      return journal.some((record) => removed.has(settings[kind][record[field]].id));
    }

    function resizeGroups(count) {
      if (!Number.isInteger(count) || count < 1 || count > maxGroups) {
        feedback("组数请输入 1 至 " + maxGroups + "。");
        return false;
      }
      if (count === draft.groups.length) return true;
      if (hasScores("groups", draft.groups.slice(count).map(({ id }) => id))) {
        countInput.value = draft.groups.length;
        feedback("要移除的小组已有计分。可以直接移除尚未计分的小组，或新建场次。");
        return false;
      }
      draft.groups.splice(count);
      while (draft.groups.length < count) draft.groups.push(newGroup(draft.groups.length + 1));
      renderList("groups");
      feedback();
      return true;
    }

    function openSettings(create) {
      isNew = create;
      draft = create ? freshSettings() : structuredClone(settings);
      for (const name of details) form.elements.namedItem(name).value = create && name === "event" ? "" : draft[name];
      byId("web-settings-title").textContent = create ? "新建场次" : "活动设置";
      saveButton.textContent = create ? "创建场次" : "保存设置";
      byId("web-copy-records").checked = false;
      byId("web-copy-actions").hidden = create;
      byId("web-saved-boards").hidden = create;
      if (!create) showBoardPicker();
      renderList("groups");
      renderList("sessions");
      feedback();
      dialog.showModal();
      form.elements.namedItem("event").focus();
    }

    byId("web-open-settings").addEventListener("click", () => openSettings(false));
    byId("web-new-board").addEventListener("click", () => openSettings(true));
    byId("web-close-settings").addEventListener("click", () => { if (!saving) dialog.close(); });
    dialog.addEventListener("cancel", (event) => { if (saving) event.preventDefault(); });
    countInput.addEventListener("change", () => resizeGroups(countInput.valueAsNumber));
    countInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      resizeGroups(countInput.valueAsNumber);
    });
    byId("web-add-group").addEventListener("click", () => resizeGroups(draft.groups.length + 1));
    byId("web-add-session").addEventListener("click", () => {
      if (draft.sessions.length >= maxSessions) return;
      draft.sessions.push(newSession(draft.sessions.length + 1));
      renderList("sessions");
      byId("web-sessions").lastElementChild.querySelector("input").focus();
      feedback();
    });
    form.addEventListener("input", ({ target }) => {
      const row = target.closest(".setup-row");
      const field = target.dataset.field;
      if (!row || !field) return;
      const item = draft[row.dataset.kind][Number(row.dataset.index)];
      item[field] = field === "members" ? (target.value === "" ? null : target.valueAsNumber) : target.value;
      if (field === "members") showGroupTotal();
    });
    form.addEventListener("click", ({ target }) => {
      if (!target.closest("[data-remove]")) return;
      const row = target.closest(".setup-row");
      const { kind, index } = row.dataset;
      if (draft[kind].length === 1) return;
      if (hasScores(kind, [draft[kind][index].id])) {
        feedback("这一项已有计分记录，请保留在当前场次。");
        return;
      }
      draft[kind].splice(Number(index), 1);
      renderList(kind);
      feedback();
    });
    copyButton.addEventListener("click", async () => {
      if (saving) return;
      saving = copyButton.disabled = saveButton.disabled = true;
      try {
        const layout = { ...settings, event: [...settings.event].slice(0, 55).join("") + "（副本）" };
        await createBoard(layout, byId("web-copy-records").checked ? journal : []);
      } catch {
        feedback("复制场次失败，请重试。");
        saving = copyButton.disabled = saveButton.disabled = false;
      }
    });
    byId("web-switch-board").addEventListener("change", async (event) => {
      if (saving) return;
      const id = event.target.value;
      await saveQueue;
      location.assign(activationUrl(id));
    });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (saving || !resizeGroups(countInput.valueAsNumber)) return;
      saving = saveButton.disabled = copyButton.disabled = true;
      try {
        const fields = Object.fromEntries(details.map((name) => [name, form.elements.namedItem(name).value]));
        if (!fields.event.trim()) throw Error("请输入活动名称。");
        const layout = normalizeSettings({ ...draft, ...fields });
        if (isNew) {
          await createBoard(layout, []);
          return;
        }
        const records = remapRecords(journal, settings, layout);
        await saveConfiguration(layout, records);
        dialog.close();
        notice("活动设置已保存。");
      } catch (error) {
        feedback(error instanceof DOMException ? "无法保存设置，请检查浏览器存储。" : error.message);
      } finally {
        saving = saveButton.disabled = copyButton.disabled = false;
      }
    });
  }

  function importLocalBoard() {
    if (!restoreToken) return;
    try {
      if (!transfer || transfer.id !== boardId || !validBoardId.test(transfer.id)) throw Error("备份格式有误");
      const profile = readStaffProfile();
      if (profile && profile.check !== transfer.profile.check) throw Error("本浏览器已设有其他录分密码");
      if (localStorage.getItem(storageKey + ":encrypted") === null && localStorage.getItem(storageKey) === null) {
        if (!profile) localStorage.setItem(staffProfileKey, JSON.stringify(transfer.profile));
        localStorage.setItem(storageKey + ":encrypted", transfer.backup);
        localStorage.setItem(settingsKey, JSON.stringify(normalizeSettings(transfer.settings)));
      }
      return "已带入原有记录，请登录。";
    } catch {
      return "无法导入备份。登录后可从「导出」恢复。";
    } finally {
      history.replaceState(null, "", activationUrl(boardId));
    }
  }

  class BoardInUseError extends Error {}

  async function enterWorkspace(key) {
    if (navigator.locks && !releaseBoardLock) {
      const acquired = await new Promise((resolve) => {
        void navigator.locks.request(storageKey, { ifAvailable: true }, (lock) => {
          if (!lock) return resolve(false);
          resolve(true);
          return new Promise((release) => {
            releaseBoardLock = release;
            window.addEventListener("pagehide", release, { once: true });
          });
        }).catch(() => resolve(false));
      });
      if (!acquired) throw new BoardInUseError("此场次已在另一个录分窗口打开。请切回原窗口继续录分。");
    }
    vault = staffVault(key);
    const encrypted = await vault.get(storageKey);
    const legacy = localStorage.getItem(storageKey);
    const raw = encrypted ?? legacy;
    const backup = raw === null ? null : JSON.parse(raw);
    const layout = normalizeSettings(backup?.settings ?? readSettings());
    const records = backup ? readBackup(backup, layout) : [];
    useSettings(layout, records);
    if (legacy !== null && encrypted === null) await writeBoard(storageKey, layout, records);
    activePeriod = journal.findLast(({ type }) => type === "add" || type === "set")?.period ?? 0;
    if (!localStorage.getItem(settingsKey)) localStorage.setItem(settingsKey, settingsText);
    bindSettings();
    staffReady = true;
    refreshMode();
    chooseFastGroup();
    byId("web-lock-staff").addEventListener("click", async () => {
      await saveQueue;
      lockStaff();
      location.reload();
    });
    byId("web-copy-screen").addEventListener("click", async () => {
      const url = screenUrl();
      try { await navigator.clipboard.writeText(url); notice("投屏链接已复制。"); }
      catch { window.prompt("复制投屏链接", url); }
    });
    try {
      roomKeys = await getRoomKeys(storageKey + ":keys", vault);
      byId("open-screen").disabled = false;
      byId("web-copy-screen").disabled = false;
      room = await joinProjectionRoom(roomKeys.id, {
        onReady: publishBoard,
        onStatus(online) {
          setRoomStatus("web-connection", online ? "投屏已连接" : "正在连接投屏", !online);
        },
        onMessage(event) { if (event === "request") publishBoard(); },
      });
    } catch {
      setRoomStatus("web-connection", "投屏暂不可用", true);
    }
  }

  async function startWebsite() {
    byId("leave-screen").hidden = true;
    if (screenKey) {
      try { await startViewer(); }
      catch { setRoomStatus("web-stage-connection", "投屏连接失败", true); }
      return;
    }
    const message = importLocalBoard();
    const profile = readStaffProfile();
    const form = byId("web-login-form");
    const input = byId("web-login-password");
    const button = byId("web-login-submit");
    const status = byId("web-login-status");
    const retry = byId("web-login-retry");
    byId("web-login-heading").textContent = profile ? "工作人员登录" : "设置录分密码";
    byId("web-login-help").textContent = profile
      ? "输入本机录分密码，打开已保存的场次。"
      : "首次使用，请为这台电脑的录分后台设置密码。";
    input.autocomplete = profile ? "current-password" : "new-password";
    button.textContent = profile ? "登录录分后台" : "设置密码并进入";
    if (message) status.textContent = message;
    const continueWith = async (key) => {
      try {
        await rememberStaff(key);
        await enterWorkspace(key);
      } catch (error) {
        if (retry && error instanceof BoardInUseError) {
          form.hidden = true;
          retry.hidden = false;
          status.textContent = "此场次已在另一个窗口录分。请切回原窗口，或关闭它后在此继续。";
        } else {
          form.hidden = false;
          if (retry) retry.hidden = true;
          status.textContent = error.message || "无法打开录分台";
        }
      }
    };
    retry?.addEventListener("click", async () => {
      retry.disabled = true;
      try {
        const key = await restoreStaff(readStaffProfile());
        if (key) await continueWith(key);
        else {
          retry.hidden = true;
          form.hidden = false;
          status.textContent = "请重新输入录分密码。";
          input.focus();
        }
      } finally {
        retry.disabled = false;
      }
    });
    const remembered = await restoreStaff(profile);
    if (remembered) await continueWith(remembered);
    if (staffReady) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      button.disabled = true;
      status.textContent = "";
      try {
        const key = await unlockStaff(input.value, readStaffProfile());
        if (!key) {
          status.textContent = "密码不正确，请重试。";
          input.select();
        } else {
          input.value = "";
          await continueWith(key);
        }
      } catch {
        status.textContent = "无法登录，请检查浏览器存储。";
      } finally {
        button.disabled = false;
      }
    });
    input.focus();
  }


  window.addEventListener("hashchange", () => {
    const params = new URLSearchParams(location.hash.slice(1));
    const activeScreen = params.has("screen") ? params.get("screen") || "invalid" : "";
    if (activeScreen !== screenKey || params.has("restore")) location.reload();
    else refreshMode();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && !screenKey) location.reload();
  });
  window.addEventListener("beforeunload", (event) => {
    if (pendingSaves || changingBoard) event.preventDefault();
  });

  refreshMode();
  void startWebsite();
