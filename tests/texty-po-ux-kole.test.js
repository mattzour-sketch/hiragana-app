"use strict";
// Texty po UX kole (docs/specs/texty-po-ux-kole.md): upozornění notice.review
// zmiňuje „Už znám“, EN tlačítka ✓ v Kartičkách a „Už znám“ ve Slově dne
// mají různé popisky a nápovědy v Pokroku citují správné tlačítko.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const indexSrc = read("index.html");

const box = {};
eval(read("i18n.js") + "\n; box.I18N = I18N;");
const { I18N } = box;

// Znění podle docs/specs/texty-rozvrzeni-kolo-2.md (AC1, AC2).
const NOTICE_CS = "Do opakování v Kartičkách se teď zařazují jen slova označená „Naučeno“ nebo „Už znám“ ve Slově dne a slova ohodnocená ✓/✗ v Kartičkách. Na řadu přijdou postupně, slovo označené „Už znám“ až za několik dní. Nová slova najdeš ve Slově dne.";
const NOTICE_EN = "Only words marked “Learned” or “Already known” in Word of the day and words rated ✓/✗ in Flashcards now go into Review in Flashcards. They come up gradually; a word marked “Already known” only after several days. New words are in Word of the day.";

// Statický text elementu s daným data-i18n v index.html.
const fallback = (key) => {
  const m = indexSrc.match(new RegExp(`data-i18n="${key.replace(".", "\\.")}"[^>]*>([^<]*)<`));
  assert.ok(m, "index.html nemá data-i18n=" + key);
  return m[1];
};

test("AC1–AC3: notice.review v CS, EN i fallbacku index.html", () => {
  assert.strictEqual(I18N.cs["notice.review"], NOTICE_CS);
  assert.strictEqual(I18N.en["notice.review"], NOTICE_EN);
  assert.strictEqual(fallback("notice.review"), NOTICE_CS);
  // AC4 z docs/specs/texty-rozvrzeni-kolo-2.md: nápověda neslibuje, že slovo
  // je v Opakování hned („obsahuje“ / “contains”).
  assert.ok(!I18N.cs["notice.review"].includes("obsahuje"));
  assert.ok(!I18N.en["notice.review"].includes("contains"));
});

test("AC4–AC5: popisky tlačítek Slova dne a Kartiček", () => {
  assert.strictEqual(I18N.en["wod.known"], "Already known");
  assert.strictEqual(I18N.cs["wod.known"], "Už znám");
  assert.strictEqual(I18N.en["fc.know"], "✓ I know it");
  assert.strictEqual(I18N.en["fc.dontKnow"], "✗ Not yet");
  assert.strictEqual(I18N.cs["fc.know"], "✓ Umím");
  assert.strictEqual(I18N.cs["fc.dontKnow"], "✗ Ještě neumím");
  assert.strictEqual(fallback("fc.know"), "✓ Umím");
  assert.strictEqual(fallback("fc.dontKnow"), "✗ Ještě neumím");
});

test("AC6–AC7, AC9: nápovědy v Pokroku citují „Už znám“ / “Already known”", () => {
  assert.ok(I18N.en["prog.rules"].endsWith(" A word marked “Already known” is mastered right away."));
  assert.strictEqual(I18N.en["prog.reviewHint"],
    "Words in review: added with “Learned” or “Already known” in Word of the day, or rated ✓/✗ in Flashcards.");
  for (const key of ["prog.rules", "prog.reviewHint"]) {
    assert.ok(I18N.cs[key].includes("„Už znám“"), "cs " + key);
    assert.strictEqual(fallback(key), I18N.cs[key], "fallback " + key);
  }
});

test("AC8: „I know it“ je v EN jen ve fc.know a popisky se liší v obou jazycích", () => {
  const withPhrase = Object.entries(I18N.en)
    .filter(([, v]) => typeof v === "string" && v.includes("I know it"))
    .map(([k]) => k);
  assert.deepStrictEqual(withPhrase, ["fc.know"]);
  for (const lang of ["cs", "en"]) {
    assert.notStrictEqual(I18N[lang]["fc.know"], I18N[lang]["wod.known"], lang);
  }
});

// --- Vrátit: srozumitelnost (docs/specs/vratit-zkratka-srozumitelnost.md, AC22–AC24, AC28) ---

test("hlášky po ✓/✗ v řádku s Vrátit neznějí jako popis tlačítka (AC22, AC23)", () => {
  const p = { word: "犬", time: "10 min" };
  assert.strictEqual(I18N.cs["fc.answeredNo"](p), "✗ 犬 — příští opakování za 10 min");
  assert.strictEqual(I18N.en["fc.answeredNo"](p), "✗ 犬 — next review in 10 min");
  for (const k of ["fc.answeredNo", "fc.answeredYes"]) {
    assert.doesNotMatch(I18N.cs[k](p), /vrát/i, "cs " + k);
    assert.doesNotMatch(I18N.en[k](p), /\bback\b/i, "en " + k);
  }
});

test("potvrzení vrácení uvádí slovo, v obou jazycích (vratit-potvrzeni-zkratka)", () => {
  assert.strictEqual(I18N.cs["common.undone"]({ word: "犬" }), "Vráceno: 犬");
  assert.strictEqual(I18N.en["common.undone"]({ word: "犬" }), "Undone: 犬");
});

test("potvrzení vrácení nad jiným slovem říká, že vrácené přijde později (vraceno-bez-diry)", () => {
  assert.strictEqual(I18N.cs["wod.undoneOther"]({ word: "犬" }), "Vráceno: 犬 (přijde později)");
  assert.strictEqual(I18N.en["wod.undoneOther"]({ word: "犬" }), "Undone: 犬 (comes later)");
});

test("hláška při odmítnutém vrácení v obou jazycích (AC24, AC28)", () => {
  assert.strictEqual(I18N.cs["common.undoFailed"], "Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.");
  assert.strictEqual(I18N.en["common.undoFailed"], "Can't undo, the word changed meanwhile. The current state stands.");
});
