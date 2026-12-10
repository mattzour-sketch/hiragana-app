"use strict";
// Shrnutí opakování v Kartičkách a číslo na záložce Kartičky (U2, U3):
// skutečné emptyReviewSession / recordReviewAnswer / dueBadgeText z app.js.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");
const fnSrc = (name) => {
  const m = appSrc.match(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"));
  if (!m) throw new Error("Nenalezeno v app.js: " + name);
  return m[0];
};
const box = {};
eval(
  ["emptyReviewSession", "recordReviewAnswer", "dueBadgeText"].map(fnSrc).join("\n") +
  "\n; box.empty = emptyReviewSession; box.record = recordReviewAnswer; box.badge = dueBadgeText;"
);

const D = "2026-12-10";

test("nové sezení je prázdné a pokaždé nový objekt", () => {
  assert.deepStrictEqual(box.empty(), { right: 0, wrong: 0, missed: [], day: null, closed: false });
  assert.notStrictEqual(box.empty().missed, box.empty().missed);
});

test("✓ a ✗ se počítají, chybné slovo je v seznamu jen jednou", () => {
  let s = box.empty();
  s = box.record(s, 4, true, D);
  s = box.record(s, 7, false, D);
  s = box.record(s, 2, false, D);
  s = box.record(s, 7, false, D); // stejné slovo znovu v další dávce
  assert.deepStrictEqual(s, { right: 1, wrong: 3, missed: [7, 2], day: D, closed: false });
});

test("slovo chybné a později správné zůstává mezi chybnými", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 5, true, D);
  assert.deepStrictEqual(s, { right: 1, wrong: 1, missed: [5], day: D, closed: false });
});

test("den sezení se nastaví při prvním hodnocení a dál se nemění (ani přes půlnoc)", () => {
  let s = box.record(box.empty(), 1, true, "2026-12-10");
  assert.strictEqual(s.day, "2026-12-10");
  s = box.record(s, 2, false, "2026-12-11");
  s = box.record(s, 3, true, "2026-12-11");
  assert.strictEqual(s.day, "2026-12-10");
  // Den se nastaví i tehdy, když první hodnocení je ✗.
  assert.strictEqual(box.record(box.empty(), 1, false, "2026-12-11").day, "2026-12-11");
});

test("hodnocení nemění příznak uzavřeného sezení", () => {
  const closed = { ...box.record(box.empty(), 1, true, D), closed: true };
  assert.strictEqual(box.record(closed, 2, true, D).closed, true);
});

test("zápis odpovědi nemění původní sezení", () => {
  const s = box.empty();
  box.record(s, 1, false, D);
  box.record(s, 2, true, D);
  assert.deepStrictEqual(s, { right: 0, wrong: 0, missed: [], day: null, closed: false });
});

test("číslo na záložce: nic při nule, jinak počet, nad 99 jen 99+", () => {
  assert.strictEqual(box.badge(0), "");
  assert.strictEqual(box.badge(-1), "");
  assert.strictEqual(box.badge(undefined), "");
  assert.strictEqual(box.badge(1), "1");
  assert.strictEqual(box.badge(99), "99");
  assert.strictEqual(box.badge(100), "99+");
  assert.strictEqual(box.badge(352), "99+");
});

test("index.html má prvky shrnutí a nápověda nad kartou je pryč", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /id="flashcardSummary"/);
  assert.match(html, /id="flashcardMissed"/);
  assert.doesNotMatch(html, /data-i18n="fc\.hint"/);
});
