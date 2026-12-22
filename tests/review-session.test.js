"use strict";
// Sezení Opakování v Kartičkách se tiše neztratí (t-d9119567): skutečné čisté
// funkce continuesReviewSession / serializeReviewSession / parseReviewSession
// z app.js. Spec docs/specs/karticky-shrnuti-sezeni.md; začátek sezení, formát času
// a obnova shrnutí podle dne: docs/specs/sezeni-opakovani-pokracuje.md; opravená slova
// (pole fixed): docs/specs/shrnuti-opravena-slova.md; počty chyb u slov (pole misses):
// docs/specs/shrnuti-pocty-slova.md; pauza a nejširší text: docs/specs/sezeni-dlouha-pauza.md.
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
const constSrc = (name) => {
  const m = appSrc.match(new RegExp("^const " + name + " = [\\s\\S]*?;$", "m"));
  if (!m) throw new Error("Nenalezeno v app.js: " + name);
  return m[0];
};
const box = {};
eval(
  constSrc("REVIEW_PAUSE_MS") + "\n" +
  ["emptyReviewSession", "recordReviewAnswer", "continuesReviewSession", "serializeReviewSession",
    "parseReviewSession", "localDateKey", "formatClockTime", "restoresReviewSummary",
    "reviewPauseElapsed", "widestText"].map(fnSrc).join("\n") +
  "\n; box.empty = emptyReviewSession; box.record = recordReviewAnswer; box.continues = continuesReviewSession;" +
  " box.serialize = serializeReviewSession; box.parse = parseReviewSession; box.clock = formatClockTime;" +
  " box.restores = restoresReviewSummary; box.pause = reviewPauseElapsed; box.widest = widestText;"
);

const D = "2026-12-10";
const WORDS = ["ねこ", "いぬ", "みず", "やま"];
const keyOf = (i) => WORDS[i];
const indexOf = (key) => WORDS.indexOf(key);
const EMPTY = { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false };
// 8:15 místního času dne D a „teď“ v 9:00 téhož dne (nezávislé na pásmu stroje).
const AT = new Date(2026, 11, 10, 8, 15).getTime();
const NOW = new Date(2026, 11, 10, 9, 0).getTime();
const open = (extra = {}) => ({ right: 3, wrong: 1, missed: [0], fixed: [], misses: { 0: 1 }, day: D, started: AT, closed: false, ...extra });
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
  const s = { right: 2, wrong: 3, missed: [3, 0, 1], fixed: [], misses: { 3: 1, 0: 1, 1: 1 }, day: D, started: AT, closed: true };
  assert.deepStrictEqual(JSON.parse(box.serialize(s, keyOf)),
    { v: 1, day: D, right: 2, wrong: 3, missed: ["やま", "ねこ", "いぬ"], fixed: [],
      misses: { やま: 1, ねこ: 1, いぬ: 1 }, closed: true, started: AT });
});

test("round-trip serialize → parse vrátí totéž sezení (otevřené i uzavřené)", () => {
  let s = box.empty();
  s = box.record(s, 2, false, D, AT);
  s = box.record(s, 1, true, D, NOW);
  s = box.record(s, 0, false, D, NOW);
  assert.strictEqual(s.started, AT);
  assert.deepStrictEqual(box.parse(box.serialize(s, keyOf), indexOf, NOW), s);
  const closed = { ...s, closed: true };
  assert.deepStrictEqual(box.parse(box.serialize(closed, keyOf), indexOf, NOW), closed);
});

test("parse: platný obsah dá sezení s indexy", () => {
  assert.deepStrictEqual(box.parse(raw({ started: AT }), indexOf, NOW),
    { right: 3, wrong: 2, missed: [1, 0], fixed: [], misses: { 1: 1, 0: 1 }, day: D, started: AT, closed: false });
});

test("parse: starý tvar bez začátku se obnoví, jen bez začátku", () => {
  assert.deepStrictEqual(box.parse(raw({}), indexOf, NOW),
    { right: 3, wrong: 2, missed: [1, 0], fixed: [], misses: { 1: 1, 0: 1 }, day: D, started: null, closed: false });
});

test("parse: neplatný začátek → started null, ostatní pole zůstanou", () => {
  const otherDay = new Date(2026, 11, 9, 23, 59).getTime();
  for (const started of ["8:15", 0, -1, 1.5, NOW + 1, otherDay, null, true, 1e300, String(AT)]) {
    assert.deepStrictEqual(box.parse(raw({ started }), indexOf, NOW),
      { right: 3, wrong: 2, missed: [1, 0], fixed: [], misses: { 1: 1, 0: 1 }, day: D, started: null, closed: false }, String(started));
  }
  // Okamžik právě teď je ještě platný.
  assert.strictEqual(box.parse(raw({ started: NOW }), indexOf, NOW).started, NOW);
});

test("čas sezení: místní 24h H:MM, hodina bez nuly, minuty dvoumístně", () => {
  assert.strictEqual(box.clock(new Date(2026, 11, 10, 8, 5)), "8:05");
  assert.strictEqual(box.clock(new Date(2026, 11, 10, 13, 40).getTime()), "13:40");
  assert.strictEqual(box.clock(new Date(2026, 11, 10, 0, 7)), "0:07");
  assert.strictEqual(box.clock(new Date(2026, 11, 10, 23, 50).getTime()), "23:50");
});

test("obnova shrnutí po přepnutí jazyka jen u uzavřeného sezení téhož dne", () => {
  assert.strictEqual(box.restores(open({ closed: true }), D), true, "uzavřené dnes");
  assert.strictEqual(box.restores(open({ closed: true }), "2026-12-11"), false, "uzavřené včera");
  assert.strictEqual(box.restores(open(), D), false, "otevřené");
  assert.strictEqual(box.restores({ ...box.empty(), closed: true }, D), false, "prázdné");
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
    { right: 3, wrong: 2, missed: [0], fixed: [], misses: { 0: 1 }, day: D, started: null, closed: false });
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

// --- Opravená slova (docs/specs/shrnuti-opravena-slova.md) ---

const rawF = (obj) => JSON.stringify({ v: 1, day: D, right: 2, wrong: 3, missed: ["いぬ"], closed: true,
  started: AT, ...obj });

test("serializace: opravená slova jako klíče v pořadí, v zůstává 1 (AC24)", () => {
  const s = { right: 2, wrong: 3, missed: [1], fixed: [3, 0], misses: { 1: 1, 3: 1, 0: 1 }, day: D, started: AT, closed: true };
  const stored = JSON.parse(box.serialize(s, keyOf));
  assert.strictEqual(stored.v, 1);
  assert.deepStrictEqual(stored.fixed, ["やま", "ねこ"]);
  assert.deepStrictEqual(stored.missed, ["いぬ"]);
});

test("round-trip se opravenými slovy vrátí totéž sezení (AC18)", () => {
  let s = box.empty();
  s = box.record(s, 0, false, D, AT);
  s = box.record(s, 1, false, D, AT);
  s = box.record(s, 2, false, D, AT);
  s = box.record(s, 1, true, D, NOW);
  s = box.record(s, 0, true, D, NOW);
  assert.deepStrictEqual(s.fixed, [1, 0]);
  assert.deepStrictEqual(box.parse(box.serialize(s, keyOf), indexOf, NOW), s);
  const closed = { ...s, closed: true };
  assert.deepStrictEqual(box.parse(box.serialize(closed, keyOf), indexOf, NOW), closed);
});

test("parse: platná opravená slova se převedou na indexy v pořadí", () => {
  assert.deepStrictEqual(box.parse(rawF({ fixed: ["やま", "ねこ"] }), indexOf, NOW),
    { right: 2, wrong: 3, missed: [1], fixed: [3, 0], misses: { 1: 1, 3: 1, 0: 1 }, day: D, started: AT, closed: true });
});

test("parse: starý tvar bez opravených → prázdné fixed, zbytek zůstane (AC19)", () => {
  assert.deepStrictEqual(box.parse(rawF({}), indexOf, NOW),
    { right: 2, wrong: 3, missed: [1], fixed: [], misses: null, day: D, started: AT, closed: true });
});

test("parse: opravená slova, která nejsou pole řetězců → prázdné fixed, sezení platí (AC20)", () => {
  for (const fixed of ["ねこ", null, { 0: "ねこ" }, ["ねこ", 1], [null], 5, true]) {
    assert.deepStrictEqual(box.parse(rawF({ fixed }), indexOf, NOW),
      { right: 2, wrong: 3, missed: [1], fixed: [], misses: null, day: D, started: AT, closed: true }, JSON.stringify(fixed));
  }
});

test("parse: neznámé opravené slovo a duplicita se vynechají (AC21)", () => {
  assert.deepStrictEqual(box.parse(rawF({ fixed: ["ねこ", "かさ"] }), indexOf, NOW).fixed, [0]);
  assert.deepStrictEqual(box.parse(rawF({ fixed: ["ねこ", "ねこ"] }), indexOf, NOW).fixed, [0]);
});

test("parse: slovo v chybných i opravených zůstane jen v chybných (AC22)", () => {
  const s = box.parse(rawF({ fixed: ["いぬ", "ねこ"] }), indexOf, NOW);
  assert.deepStrictEqual(s.missed, [1]);
  assert.deepStrictEqual(s.fixed, [0]);
});

test("parse: missed + fixed > wrong → prázdné fixed, zbytek platí (AC23)", () => {
  assert.deepStrictEqual(box.parse(rawF({ fixed: ["ねこ", "みず", "やま"] }), indexOf, NOW),
    { right: 2, wrong: 3, missed: [1], fixed: [], misses: null, day: D, started: AT, closed: true });
  // Právě na hranici (1 + 2 = 3) se přijme.
  assert.deepStrictEqual(box.parse(rawF({ fixed: ["ねこ", "みず"] }), indexOf, NOW).fixed, [0, 2]);
});

// --- Počty chyb u slov (docs/specs/shrnuti-pocty-slova.md) ---

test("round-trip s počty chyb: slovo se 2 ✗, opravené slovo i neznámé počty (AC13)", () => {
  let s = box.empty();
  s = box.record(s, 0, false, D, AT);
  s = box.record(s, 0, false, D, AT);
  s = box.record(s, 1, false, D, AT);
  s = box.record(s, 1, true, D, NOW);
  const stored = box.serialize(s, keyOf);
  assert.strictEqual(JSON.parse(stored).v, 1);
  assert.deepStrictEqual(JSON.parse(stored).misses, { ねこ: 2, いぬ: 1 });
  assert.deepStrictEqual(box.parse(stored, indexOf, NOW), s);
  const unknown = { ...s, misses: null };
  assert.strictEqual(JSON.parse(box.serialize(unknown, keyOf)).misses, null);
  assert.deepStrictEqual(box.parse(box.serialize(unknown, keyOf), indexOf, NOW), unknown);
});

// Čtyři ✗ na tři uložená slova: bez platných počtů se nedají rozdělit.
const rawM = (obj) => rawF({ wrong: 4, missed: ["いぬ", "ねこ"], fixed: ["やま"], ...obj });
const VALID = { いぬ: 2, ねこ: 1, やま: 1 };

test("parse: platné počty se převedou na indexy, přebytečné klíče se ignorují", () => {
  assert.deepStrictEqual(box.parse(rawM({ misses: VALID }), indexOf, NOW),
    { right: 2, wrong: 4, missed: [1, 0], fixed: [3], misses: { 1: 2, 0: 1, 3: 1 }, day: D, started: AT, closed: true });
  assert.deepStrictEqual(box.parse(rawM({ misses: { ...VALID, みず: 5, かさ: "x" } }), indexOf, NOW).misses,
    { 1: 2, 0: 1, 3: 1 });
});

test("parse: chybějící nebo neplatné počty → neznámé, nebo každému 1, když to sedí (AC14, AC16)", () => {
  const bad = [
    undefined, null, "2", 5, true, [], [2, 1, 1], {},
    { ...VALID, いぬ: "2" }, { ...VALID, いぬ: null }, { ...VALID, いぬ: 1e300 }, // špatný typ
    { いぬ: 1.5, ねこ: 1.5, やま: 1 }, // necelé číslo, součet sedí
    { いぬ: 3, ねこ: 0, やま: 1 }, { いぬ: 4, ねこ: -1, やま: 1 }, // menší než 1, součet sedí
    { いぬ: 3, ねこ: 1 }, // chybějící slovo, součet sedí
    { ...VALID, いぬ: 1 }, { ...VALID, いぬ: 3 }, // jiný součet
  ];
  const rest = { right: 2, missed: [1, 0], fixed: [3], day: D, started: AT, closed: true };
  for (const misses of bad) {
    const label = JSON.stringify(misses);
    assert.deepStrictEqual(box.parse(rawM({ misses }), indexOf, NOW), { ...rest, wrong: 4, misses: null }, label);
  }
  for (const misses of [undefined, null, "x", {}, { ...VALID }, { いぬ: 0, ねこ: 2, やま: 1 }]) {
    assert.deepStrictEqual(box.parse(rawM({ wrong: 3, misses }), indexOf, NOW),
      { ...rest, wrong: 3, misses: { 1: 1, 0: 1, 3: 1 } }, JSON.stringify(misses));
  }
});

test("parse: slovo mimo karty se vynechá i s počtem, ostatní počty a wrong zůstanou (AC15)", () => {
  const s = box.parse(rawM({ missed: ["いぬ", "かさ"], misses: { いぬ: 2, かさ: 1, やま: 1 } }), indexOf, NOW);
  assert.deepStrictEqual(s.missed, [1]);
  assert.deepStrictEqual(s.misses, { 1: 2, 3: 1 });
  assert.strictEqual(s.wrong, 4);
});

// --- Dlouhá pauza (docs/specs/sezeni-dlouha-pauza.md) ---

test("pauza: přesně 2 hodiny od poslední aktivity už je pauza, čas v budoucnosti ne (AC1)", () => {
  const PAUSE = 2 * 60 * 60 * 1000;
  assert.strictEqual(box.pause(null, NOW), false, "bez aktivity");
  assert.strictEqual(box.pause(AT, AT), false);
  assert.strictEqual(box.pause(AT, AT + PAUSE - 1), false, "1 ms před");
  assert.strictEqual(box.pause(AT, AT + PAUSE), true, "přesně");
  assert.strictEqual(box.pause(AT, AT + PAUSE + 1), true, "1 ms po");
  assert.strictEqual(box.pause(AT + 5 * PAUSE, AT), false, "hodiny posunuté zpět");
});

test("nejširší text: číslice nahradí nuly, zbytek zůstane", () => {
  assert.strictEqual(box.widest("8:05"), "0:00");
  assert.strictEqual(box.widest("352 / 352"), "000 / 000");
  assert.strictEqual(box.widest("Sezení od"), "Sezení od");
});

test("uložený záznam má přesně dnešní pole, bez času poslední aktivity (AC17)", () => {
  // Uzavřené sezení (shrnutí po pauze) má stejná pole (shrnuti-po-pauze-zustane bod 22).
  for (const closed of [false, true]) {
    const stored = JSON.parse(box.serialize({ ...open(), closed }, keyOf));
    assert.deepStrictEqual(Object.keys(stored).sort(),
      ["v", "day", "right", "wrong", "missed", "fixed", "misses", "closed", "started"].sort());
    assert.strictEqual(stored.v, 1);
    assert.strictEqual(stored.closed, closed);
  }
});
