"use strict";
// Sezení Opakování v Kartičkách se tiše neztratí (t-d9119567): skutečné čisté
// funkce continuesReviewSession / serializeReviewSession / parseReviewSession
// z app.js. Spec docs/specs/karticky-shrnuti-sezeni.md.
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
  ["emptyReviewSession", "recordReviewAnswer", "continuesReviewSession", "serializeReviewSession",
    "parseReviewSession"].map(fnSrc).join("\n") +
  "\n; box.empty = emptyReviewSession; box.record = recordReviewAnswer; box.continues = continuesReviewSession;" +
  " box.serialize = serializeReviewSession; box.parse = parseReviewSession;"
);

const D = "2026-12-10";
const WORDS = ["ねこ", "いぬ", "みず", "やま"];
const keyOf = (i) => WORDS[i];
const indexOf = (key) => WORDS.indexOf(key);
const EMPTY = { right: 0, wrong: 0, missed: [], day: null, closed: false };
const open = (extra = {}) => ({ right: 3, wrong: 1, missed: [0], day: D, closed: false, ...extra });
const raw = (obj) => JSON.stringify({ v: 1, day: D, right: 3, wrong: 2, missed: ["いぬ", "ねこ"], closed: false, ...obj });

test("pokračovat jen v rozpracovaném sezení téhož dne", () => {
  assert.strictEqual(box.continues(box.empty(), D), false, "prázdné");
  assert.strictEqual(box.continues(open({ closed: true }), D), false, "uzavřené");
  assert.strictEqual(box.continues(open(), "2026-12-11"), false, "jiný den");
  assert.strictEqual(box.continues(open({ day: null }), D), false, "bez dne");
  assert.strictEqual(box.continues(open(), D), true, "otevřené dnešní");
  assert.strictEqual(box.continues(open({ right: 0, wrong: 1 }), D), true, "jen jedno ✗");
});

test("serializace: bez hodnocení nic, chybná slova jako klíče v pořadí", () => {
  assert.strictEqual(box.serialize(box.empty(), keyOf), null);
  const s = { right: 2, wrong: 3, missed: [3, 0, 1], day: D, closed: true };
  assert.deepStrictEqual(JSON.parse(box.serialize(s, keyOf)),
    { v: 1, day: D, right: 2, wrong: 3, missed: ["やま", "ねこ", "いぬ"], closed: true });
});

test("round-trip serialize → parse vrátí totéž sezení (otevřené i uzavřené)", () => {
  let s = box.empty();
  s = box.record(s, 2, false, D);
  s = box.record(s, 1, true, D);
  s = box.record(s, 0, false, D);
  assert.deepStrictEqual(box.parse(box.serialize(s, keyOf), indexOf), s);
  const closed = { ...s, closed: true };
  assert.deepStrictEqual(box.parse(box.serialize(closed, keyOf), indexOf), closed);
});

test("parse: platný obsah dá sezení s indexy", () => {
  assert.deepStrictEqual(box.parse(raw({}), indexOf), { right: 3, wrong: 2, missed: [1, 0], day: D, closed: false });
});

test("parse: poškozený nebo cizí obsah → prázdné sezení bez výjimky", () => {
  const bad = [
    null, undefined, "", "{", "[]", "5", "null", "\"text\"", "true",
    raw({ v: 2 }), raw({ v: "1" }), JSON.stringify({ day: D, right: 1, wrong: 0, missed: [], closed: false }),
    raw({ right: undefined }), raw({ wrong: undefined }),
    raw({ right: "3" }), raw({ wrong: "NaN" }), raw({ right: "Infinity" }),
    raw({ right: -1 }), raw({ wrong: -2 }), raw({ right: 1.5 }), raw({ wrong: 2.5 }),
    raw({ right: null }), raw({ right: 1e300 }),
    raw({ right: 0, wrong: 0, missed: [] }),
    raw({ closed: "false" }), raw({ closed: 0 }), raw({ closed: undefined }),
    raw({ day: null }), raw({ day: 20261210 }), raw({ day: "10. 12. 2026" }), raw({ day: "2026-12-1" }),
    raw({ day: new Date(2026, 11, 10).toISOString() }),
    raw({ missed: "ねこ" }), raw({ missed: null }), raw({ missed: { 0: "ねこ" } }),
    raw({ missed: ["ねこ", 1] }), raw({ missed: [null] }),
    raw({ wrong: 1, missed: ["ねこ", "いぬ"] }),
  ];
  for (const r of bad) {
    assert.deepStrictEqual(box.parse(r, indexOf), EMPTY, String(r));
  }
});

test("parse: neznámé slovo se vynechá a počty zůstanou", () => {
  assert.deepStrictEqual(box.parse(raw({ missed: ["ねこ", "かさ"] }), indexOf),
    { right: 3, wrong: 2, missed: [0], day: D, closed: false });
});

test("parse: duplicitní slovo jen jednou", () => {
  assert.deepStrictEqual(box.parse(raw({ missed: ["いぬ", "いぬ"] }), indexOf).missed, [1]);
});

test("parse: každé prázdné sezení je nový objekt", () => {
  const a = box.parse("{", indexOf);
  const b = box.parse("{", indexOf);
  assert.notStrictEqual(a, b);
  assert.notStrictEqual(a.missed, b.missed);
});
