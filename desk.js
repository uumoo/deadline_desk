/* DeadlineDesk: dates, sorting, checking imported files and calendar export. No page code here. */
"use strict";

const STATUS = ["Planning", "Preparing", "Submitted", "Accepted", "Not selected"];
const DONE = new Set(["Submitted", "Accepted", "Not selected"]);
const PAPERS = ["Passport", "Transcript", "CV", "Statement of purpose", "Recommendation letters", "Language test"];

const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00Z")) && new Date(s + "T00:00Z").toISOString().slice(0, 10) === s;
const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysLeft = (date, today = localDate()) => Math.round((Date.parse(date + "T00:00Z") - Date.parse(today + "T00:00Z")) / 86400000);

function daysText(item, today) {
  if (DONE.has(item.status)) return "";
  const n = daysLeft(item.date, today);
  return n < 0 ? "Missed" : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `${n} days`;
}

/* Open ones first by date, then missed, then finished */
function sorted(items, today = localDate()) {
  const group = i => (DONE.has(i.status) ? 2 : daysLeft(i.date, today) < 0 ? 1 : 0);
  return [...items].sort((a, b) => group(a) - group(b) || (group(a) ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)) || a.name.localeCompare(b.name));
}

/* Make any loaded item safe to use, or return null */
function cleanItem(raw) {
  if (!raw || typeof raw !== "object") return null;
  const text = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = text(raw.name, 120), date = text(raw.date, 10), link = text(raw.link, 500);
  if (!name || !isDate(date)) return null;
  return {
    id: text(raw.id, 40) || Math.random().toString(36).slice(2, 12), name, date, place: text(raw.place, 80),
    link: /^https?:\/\//i.test(link) ? link : "", note: text(raw.note, 1000),
    status: STATUS.includes(raw.status) ? raw.status : "Planning",
    papers: (Array.isArray(raw.papers) ? raw.papers : []).slice(0, 40).map(p => ({name: text(p && p.name, 80), ready: !!(p && p.ready)})).filter(p => p.name),
  };
}

function readBackup(text) {
  const data = JSON.parse(text), list = Array.isArray(data) ? data : data && data.items;
  if (!Array.isArray(list)) throw new Error("not a backup");
  const items = list.map(cleanItem).filter(Boolean);
  return {items, skipped: list.length - items.length};
}

/* Put loaded items into the current ones. The same id is replaced, the rest are added. */
const merge = (current, loaded) => [...current.filter(c => !loaded.some(l => l.id === c.id)), ...loaded];

const icsText = s => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
function fold(line) { // calendar files allow 75 bytes on a line
  const out = []; let now = "", size = 0;
  for (const c of line) {
    const n = new TextEncoder().encode(c).length;
    if (size + n > 73) { out.push(now); now = " "; size = 1; }
    now += c; size += n;
  }
  return [...out, now].join("\r\n");
}

/* Calendar file with reminders 7 days and 1 day before each open deadline */
function calendar(items, now = new Date(), today = localDate()) {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const next = d => new Date(Date.parse(d + "T00:00Z") + 86400000).toISOString().slice(0, 10).replace(/-/g, "");
  const alarm = d => ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Deadline", `TRIGGER:-P${d}D`, "END:VALARM"];
  const open = items.filter(i => !DONE.has(i.status) && daysLeft(i.date, today) >= 0);
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DeadlineDesk//EN", ...open.flatMap(i => ["BEGIN:VEVENT", `UID:${i.id.replace(/[^\w-]/g, "")}@deadline-desk`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${i.date.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${next(i.date)}`, `SUMMARY:${icsText("Deadline: " + i.name)}`,
    ...(i.place ? [`LOCATION:${icsText(i.place)}`] : []), ...(i.note || i.link ? [`DESCRIPTION:${icsText([i.note, i.link].filter(Boolean).join("\n"))}`] : []),
    ...alarm(7), ...alarm(1), "END:VEVENT"]), "END:VCALENDAR"];
  return {text: lines.map(fold).join("\r\n") + "\r\n", count: open.length};
}

if (typeof module !== "undefined") module.exports = {STATUS, PAPERS, isDate, localDate, daysLeft, daysText, sorted, cleanItem, readBackup, merge, calendar};
