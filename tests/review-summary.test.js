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

test("nové sezení je prázdné a pokaždé nový objekt", () => {
  assert.deepStrictEqual(box.empty(), { right: 0, wrong: 0, missed: [] });
  assert.notStrictEqual(box.empty().missed, box.empty().missed);
});

test("✓ a ✗ se počítají, chybné slovo je v seznamu jen jednou", () => {
  let s = box.empty();
  s = box.record(s, 4, true);
  s = box.record(s, 7, false);
  s = box.record(s, 2, false);
  s = box.record(s, 7, false); // stejné slovo znovu v další dávce
  assert.deepStrictEqual(s, { right: 1, wrong: 3, missed: [7, 2] });
});

test("slovo chybné a později správné zůstává mezi chybnými", () => {
  let s = box.record(box.empty(), 5, false);
  s = box.record(s, 5, true);
  assert.deepStrictEqual(s, { right: 1, wrong: 1, missed: [5] });
});

test("zápis odpovědi nemění původní sezení", () => {
  const s = box.empty();
  box.record(s, 1, false);
  box.record(s, 2, true);
  assert.deepStrictEqual(s, { right: 0, wrong: 0, missed: [] });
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
