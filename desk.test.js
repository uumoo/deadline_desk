// Run with: node --test
const test = require("node:test"), assert = require("node:assert/strict");
const d = require("./desk.js");
const item = (name, date, status = "Planning") => d.cleanItem({id: name, name, date, status});

test("days are counted by the calendar, across months and leap years", () => {
  assert.equal(d.daysLeft("2027-01-01", "2026-12-31"), 1);
  assert.equal(d.daysLeft("2028-03-01", "2028-02-28"), 2);
  const say = (date, status) => d.daysText(item("a", date, status), "2026-12-26");
  assert.deepEqual([say("2026-12-26"), say("2026-12-27"), say("2027-01-05"), say("2026-12-20"), say("2026-12-20", "Submitted")], ["Today", "Tomorrow", "10 days", "Missed", ""]);
});
test("open ones come first, then missed, then finished", () => {
  const list = [item("done", "2026-12-28", "Submitted"), item("late", "2026-12-01"), item("far", "2027-02-01"), item("near", "2026-12-30")];
  assert.deepEqual(d.sorted(list, "2026-12-26").map(i => i.name), ["near", "far", "late", "done"]);
});
test("impossible dates and unsafe links are refused", () => {
  assert.equal(item("a", "2026-02-30"), null); assert.equal(item("", "2026-02-10"), null);
  assert.equal(d.cleanItem({name: "a", date: "2026-02-10", link: "javascript:alert(1)"}).link, "");
});
test("a backup comes back the same, and bad rows are counted", () => {
  const list = [item("one", "2027-01-01"), item("two", "2027-01-02")];
  assert.deepEqual(d.readBackup(JSON.stringify({items: list})), {items: list, skipped: 0});
  assert.equal(d.readBackup('[{"name":"x"},{"name":"y","date":"2027-01-01"}]').skipped, 1);
  assert.throws(() => d.readBackup("{}")); assert.throws(() => d.readBackup("hello"));
});
test("opening the same backup twice does not double the list", () => {
  const list = [item("one", "2027-01-01")]; assert.equal(d.merge(d.merge([], list), list).length, 1);
});
test("the calendar holds open deadlines only, in the right format", () => {
  const long = item("বৃত্তি, " + "x".repeat(100), "2026-12-31"), c = d.calendar([long, item("done", "2027-01-05", "Submitted"), item("late", "2026-12-01")], new Date(0), "2026-12-26");
  assert.equal(c.count, 1); assert.match(c.text, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
  assert.ok(c.text.split("\r\n").every(l => Buffer.byteLength(l) <= 75));
  assert.ok(c.text.replace(/\r\n /g, "").includes("SUMMARY:Deadline: বৃত্তি\\, xxx"));
});
