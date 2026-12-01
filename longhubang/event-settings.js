export const maxGroups = 99;
export const maxSessions = 60;
export const maxMembers = 99999;

const legacyGroups = [..."一二三四五六七八九", "十", "十一"].map((number) => "第" + number + "组");
const legacyDays = ["第一天", "第二天", "第三天"];
const legacySessions = [
  [0, "下午"], [0, "晚上"], [1, "上午"], [1, "下午"], [1, "晚上"], [2, "上午"],
];
const itemId = /^[a-zA-Z0-9_-]{1,48}$/;

function label(value, limit, fallback = "") {
  if (typeof value !== "string") return fallback;
  const text = value.replace(/\p{Cc}+/gu, " ").trim();
  return [...text].slice(0, limit).join("") || fallback;
}

function isoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value ? value : "";
}

export function newGroup(number) {
  return { id: crypto.randomUUID(), name: "第" + number + "组", members: null };
}

export function newSession(number) {
  return { id: crypto.randomUUID(), name: "第" + number + "轮", day: "", date: "" };
}

export function freshSettings() {
  return normalizeSettings({
    schema: 3, event: "", title: "龙虎榜",
    groups: Array.from({ length: 4 }, (_, index) => newGroup(index + 1)),
    sessions: [newSession(1)],
  });
}

function readItems(items, max, describe) {
  if (!Array.isArray(items) || items.length === 0 || items.length > max) throw Error("组数或时段数量超出范围。");
  const ids = new Set();
  return items.map((item, index) => {
    if (!itemId.test(item?.id ?? "") || ids.has(item.id)) throw Error("组别或时段编号有误。");
    ids.add(item.id);
    return describe(item, index);
  });
}

export function normalizeSettings(input) {
  const current = input?.schema === 3;
  const startDate = isoDate(input?.startDate);
  const endDate = isoDate(input?.endDate);
  if (startDate && endDate && endDate < startDate) throw Error("结束日期应在开始日期当天或之后。");
  const groups = current ? readItems(input.groups, maxGroups, (group, index) => ({
    id: group.id,
    name: label(group.name, 20, "第" + (index + 1) + "组"),
    members: Number.isInteger(group.members) && group.members >= 0 && group.members <= maxMembers ? group.members : null,
  })) : legacyGroups.map((name, index) => ({
    id: "group-" + (index + 1), name: label(input?.groups?.[index], 20, name), members: null,
  }));
  const sessions = current ? readItems(input.sessions, maxSessions, (slot, index) => ({
    id: slot.id, name: label(slot.name, 24, "第" + (index + 1) + "轮"),
    day: label(slot.day, 16), date: isoDate(slot.date),
  })) : legacySessions.map(([day, name], index) => ({
    id: "period-" + (index + 1), name: label(input?.sessions?.[index], 24, name),
    day: label(input?.days?.[day], 16, legacyDays[day]), date: "",
  }));
  const subtitle = label(input?.subtitle, 50);
  return {
    schema: 3,
    event: label(input?.event, 60, "活动计分工作台"),
    title: label(input?.title, 25, "龙虎榜"),
    subtitle: current ? subtitle : subtitle.replace(/(?:^|\s*·\s*)11 组\s*·\s*6 个时段$/, ""),
    organizer: label(input?.organizer, 40),
    venue: label(input?.venue, 50),
    startDate, endDate, groups, sessions,
  };
}

export function displayDate(value, includeYear = true) {
  const [year, month, day] = value.split("-").map(Number);
  return (includeYear ? year + "年" : "") + month + "月" + day + "日";
}

export function eventDate(settings) {
  const { startDate, endDate } = settings;
  if (!startDate || endDate === startDate) return startDate || endDate ? displayDate(startDate || endDate) : "";
  return displayDate(startDate) + (endDate ? " 至 " + displayDate(endDate, endDate.slice(0, 4) !== startDate.slice(0, 4)) : "");
}

export function sessionSlots(settings) {
  return settings.sessions.map(({ id, name: slot, day, date }) => {
    const heading = date ? displayDate(date, false) : day;
    return { id, day: heading, slot, label: [heading, slot].filter(Boolean).join(" · ") };
  });
}

export function memberTotal(groups) {
  const entered = groups.filter(({ members }) => members !== null);
  return entered.length ? { total: entered.reduce((total, group) => total + group.members, 0), complete: entered.length === groups.length } : null;
}

export function remapRecords(records, before, after) {
  const groups = new Map(after.groups.map(({ id }, index) => [id, index]));
  const sessions = new Map(after.sessions.map(({ id }, index) => [id, index]));
  return records.map((record) => {
    const group = groups.get(before.groups[record.group]?.id);
    const period = sessions.get(before.sessions[record.period]?.id);
    if (group === undefined || period === undefined) throw Error("已有计分的组别和时段需要保留。");
    return { ...record, group, period };
  });
}
