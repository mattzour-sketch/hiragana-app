"use strict";
// Záloha pokroku (Pokrok → Záloha): sestavení zálohy z uložených klíčů a kontrola
// souboru při obnovení – cizí, poškozený nebo jiné verze se odmítne celý.
// Spustit z adresáře hiragana-app:  node --test
//
// Testy načítají REÁLNÉ funkce z ../app.js.

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");

const grab = (re, what) => {
  const m = appSrc.match(re);
  if (!m) throw new Error("Nenalezeno v app.js: " + what);
  return m[0];
};
const fnSrc = (name) => grab(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"), name);
const constSrc = (name) => grab(new RegExp("^const " + name + " = [\\s\\S]*?;$", "m"), name);

const B = (() => {
  const box = {};
  eval(
    ["KANA_STATS_KEY", "SRS_KEY", "ACTIVITY_KEY", "WOD_KEY",
     "BACKUP_APP", "BACKUP_VERSION", "BACKUP_KEYS", "isPlainObject"].map(constSrc).join("\n") + "\n" +
    ["buildBackup", "parseBackup"].map(fnSrc).join("\n") +
    "\n; Object.assign(box, { BACKUP_KEYS, buildBackup, parseBackup });"
  );
  return box;
})();

const now = new Date("2026-10-23T10:00:00Z");
const stored = {
  "hiragana-kana-stats": JSON.stringify({ "あ": { correct: 3, wrong: 1 } }),
  "hiragana-srs": JSON.stringify({ "ねこ": { box: 2, due: "2026-10-25" } }),
  "hiragana-activity": JSON.stringify({ "2026-10-23": 12 }),
  "hiragana-word-of-day": JSON.stringify({ date: "2026-10-23", key: "ねこ" }),
  "hiragana-theme": "dark",
  "hiragana-subtabs": JSON.stringify({ phrases: "grammar", practice: "typing" }),
};
const read = (key) => (key in stored ? stored[key] : null);

test("záloha obsahuje jen pokrok, ne nastavení", () => {
  const backup = B.buildBackup(read, now);
  assert.deepStrictEqual(Object.keys(backup.data).sort(), [...B.BACKUP_KEYS].sort());
  assert.strictEqual(backup.app, "hiragana-app");
  assert.strictEqual(backup.version, 1);
  assert.strictEqual(backup.exported, "2026-10-23T10:00:00.000Z");
  assert.deepStrictEqual(backup.data["hiragana-srs"], { "ねこ": { box: 2, due: "2026-10-25" } });
});

test("chybějící nebo poškozený klíč se do zálohy nedostane", () => {
  const backup = B.buildBackup((key) => (key === "hiragana-srs" ? "{rozbité" : null), now);
  assert.deepStrictEqual(backup.data, {});
});

test("stažená záloha jde zpátky načíst beze ztráty", () => {
  const text = JSON.stringify(B.buildBackup(read, now), null, 2);
  const data = B.parseBackup(text);
  for (const key of B.BACKUP_KEYS) assert.deepStrictEqual(data[key], JSON.parse(stored[key]));
});

test("záloha bez některých klíčů je platná (nový uživatel)", () => {
  const data = B.parseBackup(JSON.stringify({ app: "hiragana-app", version: 1, data: {} }));
  assert.deepStrictEqual(data, {});
});

test("cizí, poškozený nebo jiné verze soubor se odmítne", () => {
  const ok = { app: "hiragana-app", version: 1, data: { "hiragana-srs": {} } };
  const bad = [
    "nejde o JSON",
    "null",
    "[]",
    JSON.stringify({ ...ok, app: "jina-appka" }),
    JSON.stringify({ ...ok, version: 2 }),
    JSON.stringify({ ...ok, data: [] }),
    JSON.stringify({ ...ok, data: { "hiragana-srs": "text" } }),
    JSON.stringify({ ...ok, data: { "hiragana-srs": [1, 2] } }),
  ];
  for (const text of bad) assert.strictEqual(B.parseBackup(text), null, text);
  assert.deepStrictEqual(B.parseBackup(JSON.stringify(ok)), { "hiragana-srs": {} });
});

test("obnovení nepřevezme neznámé klíče", () => {
  const data = B.parseBackup(JSON.stringify({
    app: "hiragana-app", version: 1, data: { "hiragana-theme": { x: 1 }, "hiragana-srs": {} },
  }));
  assert.deepStrictEqual(Object.keys(data), ["hiragana-srs"]);
});
