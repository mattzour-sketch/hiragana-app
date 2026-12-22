"use strict";
// Doplňkové testy funkce „Už znám“ ve Slově dne (docs/specs/uz-znam.md):
// přesné znění poznámky v CS/EN, průchod osnovou přes čisté funkce, zvládnutí
// v Pokroku a statická kontrola ochrany proti dvojkliku v handleru (ten je
// v uzávěru nad DOM, takže ho nejde vytáhnout a spustit).
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const appSrc = read("app.js");

const grab = (re, name) => {
  const m = appSrc.match(re);
  if (!m) throw new Error("V app.js chybí " + name);
  return m[0];
};
const fnSrc = (name) => grab(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"), name);

const FN_NAMES = [
  "segmentsToPlainText", "introduceInSrs", "introduceAsKnown", "firstUnintroducedIndex",
  "resolveWordOfDay", "nextWordOfDayState", "formatInterval", "itemMastery",
];

const box = {};
eval(
  read("i18n.js") + "\n" + read("data.js") + "\n" +
  grab(/^const SRS_INTERVALS_MS = \[[\s\S]*?^\];/m, "SRS_INTERVALS_MS") + "\n" +
  grab(/^const SRS_MASTERED_BOX = .*$/m, "SRS_MASTERED_BOX") + "\n" +
  FN_NAMES.map(fnSrc).join("\n") +
  "\n; box.setLang = (l) => { lang = l; }; box.t = t; box.FLASHCARDS = FLASHCARDS;" +
  " box.SRS_INTERVALS_MS = SRS_INTERVALS_MS; box.SRS_MASTERED_BOX = SRS_MASTERED_BOX;" +
  FN_NAMES.map((n) => ` box.${n} = ${n};`).join("")
);
const {
  setLang, t, FLASHCARDS, SRS_INTERVALS_MS, SRS_MASTERED_BOX, segmentsToPlainText,
  introduceAsKnown, resolveWordOfDay, nextWordOfDayState, formatInterval, itemMastery,
} = box;

const NOW = 1_800_000_000_000;
const TODAY = "2026-10-29";
const keyOf = (i) => segmentsToPlainText(FLASHCARDS[i].segments);

// Poznámku skládá renderWordOfDay přesně takhle (klíč karty, romaji, interval box 3).
const noteFor = (card) => t("wod.knownNote", {
  word: segmentsToPlainText(card.segments),
  romaji: card.romaji,
  time: formatInterval(SRS_INTERVALS_MS[SRS_MASTERED_BOX]),
});

test("poznámka Už znám: přesné znění CS i EN podle spec (犬 (inu), 7 dní / 7 days)", () => {
  const dog = FLASHCARDS.find((c) => segmentsToPlainText(c.segments) === "犬");
  assert.ok(dog, "v osnově chybí 犬");
  try {
    setLang("cs");
    assert.strictEqual(noteFor(dog), "犬 (inu): zopakuješ za 7 dní v Kartičkách.");
    assert.strictEqual(t("wod.known"), "Už znám");
    setLang("en");
    assert.strictEqual(noteFor(dog), "犬 (inu): you'll review it in 7 days in Flashcards.");
    assert.strictEqual(t("wod.known"), "Already known");
  } finally {
    setLang("cs");
  }
});

test("průchod: Už znám u A (n = 1) → týž den B jako 2. slovo, reload týž den drží B, A se nevrací", () => {
  const srs = {};
  const stateA = resolveWordOfDay(null, TODAY, FLASHCARDS, srs);
  assert.deepStrictEqual(stateA, { date: TODAY, key: keyOf(0) });
  assert.strictEqual(introduceAsKnown(srs, stateA.key, NOW), true);
  const stateB = nextWordOfDayState(stateA, TODAY, FLASHCARDS, srs);
  assert.deepStrictEqual(stateB, { date: TODAY, key: keyOf(1), n: 2 });
  // reload týž den: uložený stav platí dál (bez poznámky, ta se neukládá)
  assert.deepStrictEqual(resolveWordOfDay(stateB, TODAY, FLASHCARDS, srs), stateB);
  // druhý den: první nezavedené, tedy B, ne A
  assert.deepStrictEqual(resolveWordOfDay(stateB, "2026-10-30", FLASHCARDS, srs),
    { date: "2026-10-30", key: keyOf(1) });
});

test("nextWordOfDayState vezme první nezavedené v pořadí osnovy, i když je před aktuálním slovem", () => {
  // díra v osnově (např. po obnově starší zálohy): 0, 1, 3 zavedené, 2 ne, aktuální je 3
  const srs = {};
  for (const i of [0, 1, 3]) srs[keyOf(i)] = { box: 1, due: NOW };
  const current = { date: TODAY, key: keyOf(3), n: 2 };
  const snapshot = JSON.stringify({ srs, current });
  assert.deepStrictEqual(nextWordOfDayState(current, TODAY, FLASHCARDS, srs),
    { date: TODAY, key: keyOf(2), n: 3 });
  assert.strictEqual(JSON.stringify({ srs, current }), snapshot, "vstupy se nesmí měnit");
});

test("slovo z Už znám je hned zvládnuté (itemMastery = 2), Naučeno (box 0) ne", () => {
  const srs = {};
  introduceAsKnown(srs, "犬", NOW);
  assert.strictEqual(itemMastery("犬", {}, srs), 2);
  assert.strictEqual(itemMastery("猫", {}, { "猫": { box: 0, due: NOW } }), 1);
});

// Tělo větve `if (action === "X") { … return; }` v handleru Slova dne.
function branch(action) {
  const start = appSrc.indexOf(`if (action === "${action}") {`);
  assert.notStrictEqual(start, -1, `v handleru chybí větev ${action}`);
  const end = appSrc.indexOf("\n  }\n", start);
  return appSrc.slice(start, end);
}

test("dvojklik: learn, known, next i review se během ochrany ignorují; learn, known i next ochranu nastaví", () => {
  for (const action of ["learn", "known", "next", "review"]) {
    const body = branch(action);
    const firstLine = body.split("\n")[1].trim();
    assert.strictEqual(firstLine, "if (Date.now() < wodActionBlockedUntil) return;",
      `${action}: kontrola ochrany musí být první, před jakýmkoli zápisem`);
  }
  // next ochranu nastaví taky: po posunu nahoru by druhý dotek trefil „Už znám“ v hlavičce
  for (const action of ["learn", "known", "next"]) {
    assert.match(branch(action), /wodActionBlockedUntil = Date\.now\(\) \+ WOD_NEXT_GUARD_MS;/,
      `${action} musí nastavit ochranu`);
  }
  // known nastaví ochranu ještě před zápisem, aby blokovala i při neúspěšném zápisu
  const known = branch("known");
  assert.ok(known.indexOf("wodActionBlockedUntil = ") < known.indexOf("introduceCard("),
    "known: ochrana se nastavuje před introduceCard");
  // known po neúspěšném zápisu neposouvá na další slovo
  assert.match(known, /if \(!introduceCard\(key, true\)\) \{\s*renderWordOfDay\(\);\s*return;/);
});

test("undo: ochranu kontroluje i nastavuje jen klik ukazatelem, před jakýmkoli zápisem (vratit-zkratka-hned)", () => {
  const lines = branch("undo").split("\n").slice(1).map((s) => s.trim()).filter((s) => !s.startsWith("//"));
  assert.deepStrictEqual(lines.slice(0, 3), [
    "const byPointer = e.detail !== 0;",
    "if (byPointer && Date.now() < wodActionBlockedUntil) return;",
    "if (byPointer) wodActionBlockedUntil = Date.now() + WOD_NEXT_GUARD_MS;",
  ]);
  // Výjimku má jen undo.
  assert.strictEqual((appSrc.match(/byPointer = /g) || []).length, 1);
});

test("pravidlo 7: poznámka Už znám dosazuje jen klíč a romaji karty z data.js", () => {
  const m = appSrc.match(/t\("wod\.knownNote", \{([\s\S]*?)\}\)/);
  assert.ok(m, "v app.js chybí t(\"wod.knownNote\", …)");
  const params = m[1].split(",").map((s) => s.trim()).filter(Boolean);
  assert.deepStrictEqual(params, [
    "word: segmentsToPlainText(after.knownCard.segments)",
    "romaji: after.knownCard.romaji",
    "time: formatInterval(SRS_INTERVALS_MS[SRS_MASTERED_BOX])",
  ]);
});

// --- Vrátit „Už znám“ (t-4aa38ea4, docs/specs/uz-znam-vratit.md) ---

test("Vrátit: větev undo stojí před vyhledáním karty, takže funguje i v prázdném stavu (AC1, AC9)", () => {
  const undoAt = appSrc.indexOf('if (action === "undo") {');
  const cardAt = appSrc.indexOf("const card = FLASHCARDS[wodCardIndex];\n  if (!card) return;");
  assert.notStrictEqual(cardAt, -1);
  assert.ok(undoAt !== -1 && undoAt < cardAt, "undo musí být před if (!card) return;");
});

test("Vrátit: nejdřív se vrátí data (undoStoredStep), stav Slova dne jen po úspěchu, pak render (AC3, AC4, AC25)", () => {
  const body = branch("undo");
  assert.match(body, /const undo = wodUndo;\s*wodUndo = null;/, "snímek se spotřebuje hned (dvojklik)");
  assert.match(body, /if \(!undo\) \{\s*renderWordOfDay\(\);\s*return;\s*\}/, "zastaralé klepnutí bez hlášky");
  assert.match(body, /const done = undoStoredStep\(undo\);\s*if \(done && undo\.wod\) saveWordOfDayState\(undo\.wod\);/);
  assert.ok(body.indexOf("undoStoredStep(") < body.indexOf("renderWordOfDay(done"));
});

test("Vrátit: known vyplní snímek až po úspěšném introduceCard a ze stavu před posunem (AC2, AC4)", () => {
  const known = branch("known");
  const introAt = known.indexOf("if (!introduceCard(key, true))");
  const prevAt = known.indexOf("const prevWod = loadWordOfDayState();");
  const undoAt = known.indexOf("wodUndo = ");
  const nextAt = known.indexOf("nextWordOfDayState(prevWod,");
  assert.ok(introAt !== -1 && prevAt > introAt && undoAt > prevAt && nextAt > undoAt);
  assert.match(known, /wodUndo = \{ \.\.\.undoStep\(key, null, loadSrs\(\)\[key\], localDateKey\(new Date\(\)\)\), wod: prevWod \};/);
  assert.doesNotMatch(known.slice(0, introAt), /wodUndo/);
});

test("Vrátit: render bez poznámky snímek maže, tlačítko nese jen t(\"common.undo\") (AC7, pravidlo 7)", () => {
  const render = fnSrc("renderWordOfDay");
  assert.match(render, /^function renderWordOfDay\(after = \{\}\) \{\n[^\n]*\n  if \(!after\.knownCard\) wodUndo = null;/);
  const btns = render.match(/<button[^>]*data-action="undo"[^>]*>[^<]*<\/button>/g) || [];
  assert.deepStrictEqual(btns, ['<button type="button" class="undo-btn" data-action="undo" aria-keyshortcuts="Control+Z Meta+Z">${t("common.undo")}</button>']);
  // Tlačítko je jen uvnitř poznámky Už znám (noteHtml) a jen se snímkem.
  assert.match(render, /\$\{wodUndo\s*\?\s*` <button type="button" class="undo-btn" data-action="undo" aria-keyshortcuts="Control\+Z Meta\+Z">/);
  // Hláška o odmítnutém vrácení je jen text z i18n (pravidlo 7).
  assert.match(render, /<p class="wod-known-note wod-undo-failed" tabindex="-1">\$\{t\("common\.undoFailed"\)\}<\/p>/);
  // Slovo dostane fokus po vrácení, ale nejde do pořadí Tabu.
  assert.match(render, /<div class="wod-word" tabindex="-1">/);
});
