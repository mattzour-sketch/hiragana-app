"use strict";
// Shrnutí opakování v Kartičkách a číslo na záložce Kartičky (U2, U3):
// skutečné emptyReviewSession / recordReviewAnswer / reviewSessionStart / dueBadgeText z app.js.
// Začátek sezení a opravená slova: docs/specs/sezeni-opakovani-pokracuje.md.
// Řádek „Opraveno“ (pole fixed): docs/specs/shrnuti-opravena-slova.md.
// Počty chyb u slov (pole misses): docs/specs/shrnuti-pocty-slova.md.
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
  ["emptyReviewSession", "recordReviewAnswer", "reviewSessionStart", "dueBadgeText"].map(fnSrc).join("\n") +
  "\n; box.empty = emptyReviewSession; box.record = recordReviewAnswer; box.start = reviewSessionStart;" +
  " box.badge = dueBadgeText;"
);

const D = "2026-12-10";

test("nové sezení je prázdné a pokaždé nový objekt", () => {
  assert.deepStrictEqual(box.empty(), { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false });
  assert.notStrictEqual(box.empty().missed, box.empty().missed);
  assert.notStrictEqual(box.empty().fixed, box.empty().fixed);
});

test("✓ a ✗ se počítají, chybné slovo je v seznamu jen jednou", () => {
  let s = box.empty();
  s = box.record(s, 4, true, D);
  s = box.record(s, 7, false, D);
  s = box.record(s, 2, false, D);
  s = box.record(s, 7, false, D); // stejné slovo znovu v další dávce
  assert.deepStrictEqual(s, { right: 1, wrong: 3, missed: [7, 2], fixed: [], misses: { 7: 2, 2: 1 }, day: D, started: null, closed: false });
});

test("slovo chybné a později správné z chybných zmizí, počty ✗ zůstanou", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 3, false, D);
  s = box.record(s, 5, true, D);
  assert.deepStrictEqual(s, { right: 1, wrong: 2, missed: [3], fixed: [5], misses: { 5: 1, 3: 1 }, day: D, started: null, closed: false });
});

test("jen opravená slova → seznam chybných je prázdný", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 6, false, D);
  s = box.record(s, 6, true, D);
  s = box.record(s, 5, true, D);
  assert.deepStrictEqual(s.missed, []);
  assert.strictEqual(s.right + s.wrong, 4);
});

test("✗, ✓, ✗ → slovo je mezi chybnými právě jednou", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 5, true, D);
  s = box.record(s, 5, false, D);
  assert.deepStrictEqual(s.missed, [5]);
  assert.strictEqual(s.wrong, 2);
});

test("✓ na slovo mimo chybné nechá stejné pole", () => {
  const s = box.record(box.empty(), 5, false, D);
  assert.strictEqual(box.record(s, 4, true, D).missed, s.missed);
});

test("začátek sezení se nastaví při prvním hodnocení (i ✗) a dál se nemění ani přes půlnoc", () => {
  const t1 = new Date(2026, 11, 10, 23, 50).getTime();
  const t2 = new Date(2026, 11, 11, 0, 10).getTime();
  let s = box.record(box.empty(), 1, false, "2026-12-10", t1);
  assert.strictEqual(s.started, t1);
  s = box.record(s, 2, true, "2026-12-11", t2);
  s = box.record(s, 3, false, "2026-12-11", t2);
  assert.strictEqual(s.started, t1);
  assert.strictEqual(s.day, "2026-12-10");
  assert.strictEqual(box.record(box.empty(), 1, true, D, t2).started, t2);
});

test("začátek pro řádek sezení: jen v Opakování a s hodnocením", () => {
  const at = new Date(2026, 11, 10, 8, 15).getTime();
  const s = box.record(box.empty(), 1, true, D, at);
  assert.strictEqual(box.start(box.empty(), "review"), null, "prázdné");
  assert.strictEqual(box.start(s, "all"), null, "Všechny karty");
  assert.strictEqual(box.start({ ...s, started: null }, "review"), null, "bez začátku");
  assert.strictEqual(box.start(s, "review"), at, "rozpracované");
  assert.strictEqual(box.start({ ...s, closed: true }, "review"), at, "uzavřené");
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
  assert.deepStrictEqual(s, { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false });
});

// --- Opravená slova (docs/specs/shrnuti-opravena-slova.md) ---

test("✗ → slovo je mezi chybnými, mezi opravenými ne (AC1)", () => {
  const s = box.record(box.empty(), 5, false, D);
  assert.deepStrictEqual(s.missed, [5]);
  assert.deepStrictEqual(s.fixed, []);
});

test("✗, ✓ → slovo je opravené, ✗ se nemění, ✓ přibude (AC2)", () => {
  const a = box.record(box.empty(), 5, false, D);
  const b = box.record(a, 5, true, D);
  assert.deepStrictEqual(b.missed, []);
  assert.deepStrictEqual(b.fixed, [5]);
  assert.strictEqual(b.wrong, a.wrong);
  assert.strictEqual(b.right, a.right + 1);
});

test("✗, ✓, ✗ → slovo zpět mezi chybnými, z opravených pryč (AC3)", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 5, true, D);
  s = box.record(s, 5, false, D);
  assert.deepStrictEqual(s.missed, [5]);
  assert.deepStrictEqual(s.fixed, []);
  assert.strictEqual(s.wrong, 2);
});

test("✗, ✓, ✗, ✓ → slovo mezi opravenými právě jednou, 2 ✓ a 2 ✗ (AC4)", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 5, true, D);
  s = box.record(s, 5, false, D);
  s = box.record(s, 5, true, D);
  assert.deepStrictEqual(s.missed, []);
  assert.deepStrictEqual(s.fixed, [5]);
  assert.strictEqual(s.right, 2);
  assert.strictEqual(s.wrong, 2);
});

test("opravené slovo a další ✓ → zůstane opravené jednou, stejná pole (AC4)", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 5, true, D);
  const next = box.record(s, 5, true, D);
  assert.strictEqual(next.fixed, s.fixed);
  assert.strictEqual(next.missed, s.missed);
  assert.deepStrictEqual(next.fixed, [5]);
});

test("✓ bez předchozího ✗ → slovo nikde, stejné reference polí (AC5)", () => {
  const s = box.record(box.empty(), 5, false, D);
  const next = box.record(s, 4, true, D);
  assert.strictEqual(next.missed, s.missed);
  assert.strictEqual(next.fixed, s.fixed);
  assert.ok(!next.missed.includes(4) && !next.fixed.includes(4));
});

test("✗ na slovo mimo opravené nechá pole opravených stejné", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 5, true, D);
  assert.strictEqual(box.record(s, 6, false, D).fixed, s.fixed);
});

test("pořadí opravených podle opravného ✓ (A ✗, B ✗, B ✓, A ✓ → [B, A]) (AC12)", () => {
  let s = box.record(box.empty(), 1, false, D);
  s = box.record(s, 2, false, D);
  s = box.record(s, 2, true, D);
  s = box.record(s, 1, true, D);
  assert.deepStrictEqual(s.fixed, [2, 1]);
  assert.deepStrictEqual(s.missed, []);
});

test("libovolná posloupnost: seznamy disjunktní, bez duplicit, missed + fixed <= wrong (AC6)", () => {
  // Pevné semínko: posloupnosti jsou pokaždé stejné.
  let seed = 12345;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let run = 0; run < 50; run++) {
    let s = box.empty();
    const last = new Map(); // slovo → poslední hodnocení
    const hadWrong = new Set();
    for (let step = 0; step < 40; step++) {
      const card = Math.floor(rnd() * 6);
      const correct = rnd() < 0.5;
      s = box.record(s, card, correct, D);
      last.set(card, correct);
      if (!correct) hadWrong.add(card);
      assert.ok(s.missed.every(i => !s.fixed.includes(i)), "disjunktní");
      assert.strictEqual(new Set(s.missed).size, s.missed.length, "missed bez duplicit");
      assert.strictEqual(new Set(s.fixed).size, s.fixed.length, "fixed bez duplicit");
      assert.ok(s.missed.length + s.fixed.length <= s.wrong, "missed + fixed <= wrong");
      assert.strictEqual(Object.values(s.misses).reduce((a, b) => a + b, 0), s.wrong, "součet misses = wrong");
      assert.deepStrictEqual(Object.keys(s.misses).map(Number).sort(), [...s.missed, ...s.fixed].sort(),
        "misses má právě slova z missed a fixed");
    }
    // Obsah odpovídá definici: chybné = poslední ✗, opravené = mělo ✗ a poslední ✓.
    const expMissed = [...last].filter(([, c]) => !c).map(([i]) => i).sort();
    const expFixed = [...last].filter(([i, c]) => c && hadWrong.has(i)).map(([i]) => i).sort();
    assert.deepStrictEqual([...s.missed].sort(), expMissed);
    assert.deepStrictEqual([...s.fixed].sort(), expFixed);
  }
});

test("zápis odpovědi nemění pole opravených původního sezení", () => {
  let s = box.record(box.empty(), 5, false, D);
  s = box.record(s, 5, true, D);
  const fixed = s.fixed;
  box.record(s, 5, false, D);
  box.record(s, 6, false, D);
  assert.deepStrictEqual(fixed, [5]);
  assert.deepStrictEqual(s.missed, []);
});

// --- Počty chyb u slov (docs/specs/shrnuti-pocty-slova.md) ---

test("počet chyb slova: každé ✗ přidá 1, ✓ ho nechá i při přesunu mezi seznamy (AC1, AC2)", () => {
  let s = box.record(box.empty(), 5, false, D);
  assert.deepStrictEqual(s.misses, { 5: 1 });
  s = box.record(s, 5, false, D);
  assert.deepStrictEqual(s.misses, { 5: 2 });
  s = box.record(s, 5, true, D);
  assert.deepStrictEqual(s.fixed, [5]);
  assert.deepStrictEqual(s.misses, { 5: 2 });
  s = box.record(s, 5, false, D);
  assert.deepStrictEqual(s.missed, [5]);
  assert.deepStrictEqual(s.misses, { 5: 3 });
});

test("✓ na slovo bez ✗ počet nezaloží a nechá stejnou referenci (AC3)", () => {
  const s = box.record(box.empty(), 5, false, D);
  const next = box.record(s, 4, true, D);
  assert.strictEqual(next.misses, s.misses);
  assert.deepStrictEqual(next.misses, { 5: 1 });
});

test("hodnocení nemění snímek sezení pro Vrátit: zmrazený vstup projde po ✗ i ✓ (AC12)", () => {
  const s = { ...box.empty(), right: 1, wrong: 3, missed: [5], fixed: [6], misses: { 5: 2, 6: 1 }, day: D };
  const copy = JSON.parse(JSON.stringify(s));
  [s.missed, s.fixed, s.misses, s].forEach(Object.freeze);
  for (const card of [5, 6, 7]) {
    for (const correct of [true, false]) assert.doesNotThrow(() => box.record(s, card, correct, D));
  }
  assert.deepStrictEqual(s, copy);
  assert.deepStrictEqual(box.record(s, 5, false, D).misses, { 5: 3, 6: 1 });
});

test("neznámé počty zůstanou neznámé po ✗ i ✓ (AC14)", () => {
  const s = { ...box.empty(), wrong: 3, missed: [5], misses: null, day: D };
  const wrong = box.record(s, 5, false, D);
  assert.strictEqual(wrong.misses, null);
  assert.strictEqual(wrong.wrong, 4);
  assert.strictEqual(box.record(s, 5, true, D).misses, null);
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
  // Značky ✓ ✗ jen pro oči, čtečka má vedle souhrn slovy.
  assert.match(html, /id="flashcardSummary" aria-hidden="true" hidden/);
  assert.match(html, /class="sr-only" id="flashcardSummarySpoken" hidden/);
  assert.match(html, /id="flashcardMissed"/);
  assert.match(html, /id="flashcardFixed"[^>]*hidden/);
  assert.ok(html.indexOf('id="flashcardFixed"') > html.indexOf('id="flashcardMissed"'),
    "řádek Opraveno je v HTML za řádkem Ještě neumíš");
  assert.doesNotMatch(html, /data-i18n="fc\.hint"/);
});
