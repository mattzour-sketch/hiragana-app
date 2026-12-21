"use strict";
// Čisté funkce pro „Vrátit“ (docs/specs/uz-znam-vratit.md, docs/design/uz-znam-vratit.md):
// snímek kroku, kontrola změny jinde, vrácení SRS / statistik / aktivity a balíček po vrácení.
// Funkce se vytahují z app.js regulárním výrazem, bez DOM a localStorage.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const appSrc = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const fnSrc = (name) => {
  const m = appSrc.match(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"));
  if (!m) throw new Error("V app.js chybí " + name);
  return m[0];
};

const NAMES = ["undoStep", "srsUndoMatches", "applyUndo", "deckAfterUndo", "isApplePlatform"];
const box = {};
eval(NAMES.map(fnSrc).join("\n") + "\n;" + NAMES.map((n) => ` box.${n} = ${n};`).join(""));
const { undoStep, srsUndoMatches, applyUndo, deckAfterUndo, isApplePlatform } = box;

const NOW = 1_800_000_000_000;
const DAY = "2026-12-19";
const WEEK = 7 * 24 * 3_600_000;

// Kopie vstupů, aby šlo porovnat stav před a po.
const clone = (x) => JSON.parse(JSON.stringify(x));

// --- „Už znám“ ve Slově dne ---

test("Už znám: vrácení smaže jen záznam slova, JSON je řetězcově shodný s původním", () => {
  const srs = { "猫": { box: 1, due: NOW - 5 }, "水": { box: 4, due: NOW + 9 } };
  const activity = { "2026-12-18": 4, [DAY]: 3 };
  const srsBefore = JSON.stringify(srs);
  const actBefore = JSON.stringify(activity);
  // Krok: „Už znám“ u 犬 (přihrádka 3) a +1 aktivita.
  const wrote = { box: 3, due: NOW + WEEK };
  srs["犬"] = { ...wrote };
  activity[DAY] += 1;
  const step = undoStep("犬", null, wrote, DAY);
  assert.strictEqual(applyUndo({ srs, stats: null, activity }, step), true);
  assert.strictEqual(JSON.stringify(srs), srsBefore);
  assert.strictEqual(JSON.stringify(activity), actBefore);
});

test("aktivita: 3 → 2, 1 → klíč zmizí, chybějící den beze změny", () => {
  const wrote = { box: 3, due: NOW };
  const run = (activity) => {
    applyUndo({ srs: { "犬": { ...wrote } }, stats: null, activity }, undoStep("犬", null, wrote, DAY));
    return activity;
  };
  assert.deepStrictEqual(run({ [DAY]: 3 }), { [DAY]: 2 });
  assert.deepStrictEqual(run({ [DAY]: 1, "2026-12-18": 2 }), { "2026-12-18": 2 });
  assert.deepStrictEqual(run({ "2026-12-18": 2 }), { "2026-12-18": 2 });
});

test("Už znám nemění statistiky ani bez objektu statistik", () => {
  const wrote = { box: 3, due: NOW };
  const stats = { "犬": { correct: 2, wrong: 1 } };
  const step = undoStep("犬", null, wrote, DAY);
  assert.strictEqual(step.stat, null);
  assert.strictEqual(applyUndo({ srs: { "犬": { ...wrote } }, stats, activity: {} }, step), true);
  assert.deepStrictEqual(stats, { "犬": { correct: 2, wrong: 1 } });
  assert.doesNotThrow(() => applyUndo({ srs: { "犬": { ...wrote } }, stats: null, activity: {} }, step));
});

// --- Hodnocení ✓/✗ v Kartičkách ---

test("✓ i ✗ se dřívějším záznamem SRS vrátí přesně předchozí záznam", () => {
  for (const correct of [true, false]) {
    const prev = { box: 2, due: NOW - 100 };
    const wrote = correct ? { box: 3, due: NOW + WEEK } : { box: 0, due: NOW + 600_000 };
    const srs = { "犬": { ...wrote }, "猫": { box: 1, due: NOW } };
    const stats = { "犬": { correct: 4, wrong: 2 } };
    stats["犬"][correct ? "correct" : "wrong"]++;
    const activity = { [DAY]: 5 };
    const step = undoStep("犬", prev, wrote, DAY, { correct, had: true });
    assert.strictEqual(applyUndo({ srs, stats, activity }, step), true);
    assert.deepStrictEqual(srs, { "犬": prev, "猫": { box: 1, due: NOW } }, String(correct));
    assert.deepStrictEqual(stats, { "犬": { correct: 4, wrong: 2 } }, String(correct));
    assert.deepStrictEqual(activity, { [DAY]: 4 });
  }
});

test("první ✓/✗ ve Všech kartách (bez záznamu SRS a statistik): oba klíče zmizí", () => {
  for (const correct of [true, false]) {
    const wrote = { box: correct ? 1 : 0, due: NOW + 1 };
    const srs = { "犬": { ...wrote } };
    const stats = { "犬": correct ? { correct: 1, wrong: 0 } : { correct: 0, wrong: 1 }, "猫": { correct: 1, wrong: 0 } };
    const activity = { [DAY]: 1 };
    applyUndo({ srs, stats, activity }, undoStep("犬", null, wrote, DAY, { correct, had: false }));
    assert.deepStrictEqual(srs, {});
    assert.deepStrictEqual(stats, { "猫": { correct: 1, wrong: 0 } });
    assert.deepStrictEqual(activity, {});
  }
});

test("statistiky: záznam, který předtím byl s 0/0, nezmizí (had: true)", () => {
  const wrote = { box: 1, due: NOW };
  const stats = { "犬": { correct: 1, wrong: 0 } };
  applyUndo({ srs: { "犬": { ...wrote } }, stats, activity: {} },
    undoStep("犬", null, wrote, DAY, { correct: true, had: true }));
  assert.deepStrictEqual(stats, { "犬": { correct: 0, wrong: 0 } });
});

test("statistiky mezitím navýšené Kvízem: odečte se jen jedna odpověď, cizí změna zůstane", () => {
  const wrote = { box: 1, due: NOW };
  // Před hodnocením slovo nemělo statistiku; ✓ dalo 1/0, Kvíz pak přidal ✓ a ✗.
  const stats = { "犬": { correct: 2, wrong: 1 } };
  applyUndo({ srs: { "犬": { ...wrote } }, stats, activity: {} },
    undoStep("犬", null, wrote, DAY, { correct: true, had: false }));
  assert.deepStrictEqual(stats, { "犬": { correct: 1, wrong: 1 } });
});

test("statistiky: chybějící záznam se neopravuje, pole nikdy pod nulu", () => {
  const wrote = { box: 1, due: NOW };
  const stats = { "猫": { correct: 1, wrong: 0 } };
  applyUndo({ srs: { "犬": { ...wrote } }, stats, activity: {} },
    undoStep("犬", null, wrote, DAY, { correct: true, had: true }));
  assert.deepStrictEqual(stats, { "猫": { correct: 1, wrong: 0 } });
  const zero = { "犬": { correct: 0, wrong: 3 } };
  applyUndo({ srs: { "犬": { ...wrote } }, stats: zero, activity: {} },
    undoStep("犬", null, wrote, DAY, { correct: true, had: true }));
  assert.deepStrictEqual(zero, { "犬": { correct: 0, wrong: 3 } });
});

// --- Odmítnutí po změně jinde ---

test("záznam SRS s jiným due, jiným box nebo smazaný → false a nic se nezmění", () => {
  const wrote = { box: 3, due: NOW + WEEK };
  const cases = {
    "jiné due": { box: 3, due: NOW + WEEK + 1 },
    "jiný box": { box: 4, due: NOW + WEEK },
    "smazaný": undefined,
  };
  for (const [name, current] of Object.entries(cases)) {
    const srs = { "猫": { box: 1, due: NOW } };
    if (current) srs["犬"] = current;
    const stats = { "犬": { correct: 3, wrong: 1 } };
    const activity = { [DAY]: 2 };
    const before = clone({ srs, stats, activity });
    const step = undoStep("犬", { box: 2, due: NOW }, wrote, DAY, { correct: true, had: true });
    assert.strictEqual(applyUndo({ srs, stats, activity }, step), false, name);
    assert.deepStrictEqual({ srs, stats, activity }, before, name);
  }
});

test("srsUndoMatches: shoda jen při stejném box i due", () => {
  const wrote = { box: 2, due: NOW };
  assert.strictEqual(srsUndoMatches({ box: 2, due: NOW }, wrote), true);
  assert.strictEqual(srsUndoMatches({ box: 2, due: NOW + 1 }, wrote), false);
  assert.strictEqual(srsUndoMatches({ box: 1, due: NOW }, wrote), false);
  assert.strictEqual(srsUndoMatches(undefined, wrote), false);
  assert.strictEqual(srsUndoMatches(null, wrote), false);
  assert.strictEqual(srsUndoMatches({ box: 2, due: NOW }, null), false);
});

test("undoStep kopíruje záznamy: pozdější změna původních objektů snímek nezmění", () => {
  const prev = { box: 1, due: NOW };
  const wrote = { box: 2, due: NOW + 1 };
  const stat = { correct: true, had: true };
  const step = undoStep("犬", prev, wrote, DAY, stat);
  prev.box = 5;
  wrote.due = 0;
  stat.correct = false;
  assert.deepStrictEqual(step, {
    key: "犬", prev: { box: 1, due: NOW }, wrote: { box: 2, due: NOW + 1 }, day: DAY,
    stat: { correct: true, had: true },
  });
  // Vrácení zapíše kopii, ne objekt ze snímku.
  const srs = { "犬": { box: 2, due: NOW + 1 } };
  applyUndo({ srs, stats: {}, activity: {} }, step);
  assert.notStrictEqual(srs["犬"], step.prev);
});

// --- Balíček po vrácení ---

test("deckAfterUndo Opakování: karta zpět na původní místo (doprostřed, na konec, do prázdného, clamp)", () => {
  assert.deepStrictEqual(deckAfterUndo([0, 2, 3], "review", 1, 1), { order: [0, 1, 2, 3], index: 1 });
  assert.deepStrictEqual(deckAfterUndo([0, 1], "review", 2, 2), { order: [0, 1, 2], index: 2 });
  assert.deepStrictEqual(deckAfterUndo([], "review", 4, 0), { order: [4], index: 0 });
  assert.deepStrictEqual(deckAfterUndo([0], "review", 4, 7), { order: [0, 4], index: 1 });
  // Karta v balíčku už je: jen ukázat.
  assert.deepStrictEqual(deckAfterUndo([0, 4, 5], "review", 4, 0), { order: [0, 4, 5], index: 1 });
});

test("deckAfterUndo Všechny karty: pořadí beze změny (nové pole), index na ohodnocenou kartu", () => {
  const order = [3, 0, 2, 1];
  const result = deckAfterUndo(order, "all", 2, 1);
  assert.deepStrictEqual(result, { order: [3, 0, 2, 1], index: 2 });
  assert.notStrictEqual(result.order, order);
  const review = deckAfterUndo(order, "review", 5, 1);
  assert.deepStrictEqual(order, [3, 0, 2, 1], "vstup se nemění");
  assert.deepStrictEqual(review.order, [3, 5, 0, 2, 1]);
});

// --- Popisek zkratky v tlačítku (docs/specs/vratit-potvrzeni-zkratka.md, AC13) ---

test("isApplePlatform: ⌘Z jen na zařízeních Apple, jinak i při neznámé platformě Ctrl+Z", () => {
  for (const p of ["MacIntel", "macOS", "iPhone", "iPad"]) assert.strictEqual(isApplePlatform(p), true, p);
  for (const p of ["Win32", "Windows", "Linux x86_64", "", undefined]) {
    assert.strictEqual(isApplePlatform(p), false, String(p));
  }
});
