"use strict";
// Český význam (`czech`) a poznámka k použití (`note`, anglicky `noteEn`) u karet – zobrazuje je
// Slovo dne a zadní strana kartičky. Obsah se doplňuje po dávkách v pořadí osnovy.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const dataSrc = fs.readFileSync(path.join(__dirname, "..", "data.js"), "utf8");
const box = {};
eval(dataSrc + "\n; box.FLASHCARDS = FLASHCARDS;");
const { FLASHCARDS } = box;

// Dávka 1 = karty 0–88 (úvodní blok až Colors), dávka 2 = 89–168 (Numbers až School & work),
// dávka 3 = 169–261 (Verbs, i-adjektiva), dávka 4 = 262–351 (na-adjektiva až příslovce) – všechny karty.
const MEANINGS_DONE_UNTIL = 352;

const NOTE_MAX = 120;
const word = (c) => c.segments.map((s) => s.t).join("");

function validate(c) {
  const errs = [];
  for (const f of ["czech", "note", "noteEn"]) {
    if (typeof c[f] !== "string" || !c[f].trim()) { errs.push(`${f} chybí`); continue; }
    if (/[<>&"]/.test(c[f])) errs.push(`${f} obsahuje < > & nebo "`);
    if (c[f] !== c[f].trim()) errs.push(`${f} má mezery na okraji`);
  }
  for (const f of ["note", "noteEn"]) {
    if (typeof c[f] !== "string") continue;
    if (c[f].length > NOTE_MAX) errs.push(`${f} delší než ${NOTE_MAX} znaků`);
    if (!/\.$/.test(c[f])) errs.push(`${f} nekončí tečkou`);
  }
  // Anglická poznámka: latinka jen v ASCII (bez české diakritiky), japonské znaky smí.
  if (typeof c.noteEn === "string" && /[\u0080-⿿]/.test(c.noteEn)) {
    errs.push("noteEn má znaky mimo ASCII a japonštinu");
  }
  return errs;
}

test("hotové karty mají český význam a poznámku", () => {
  const bad = [];
  FLASHCARDS.slice(0, MEANINGS_DONE_UNTIL).forEach((c, i) => {
    const errs = validate(c);
    if (errs.length) bad.push(`#${i} ${word(c)}: ${errs.join(", ")}`);
  });
  assert.deepStrictEqual(bad, []);
});

test("další karty mají obě pole platná, nebo žádné", () => {
  const bad = [];
  FLASHCARDS.slice(MEANINGS_DONE_UNTIL).forEach((c, j) => {
    if (c.czech === undefined && c.note === undefined && c.noteEn === undefined) return;
    const errs = validate(c);
    if (errs.length) bad.push(`#${MEANINGS_DONE_UNTIL + j} ${word(c)}: ${errs.join(", ")}`);
  });
  assert.deepStrictEqual(bad, []);
});

test("validátor odhalí chybějící a příliš dlouhou poznámku", () => {
  assert.ok(validate({ czech: "pes" }).includes("note chybí"));
  assert.ok(validate({ czech: "pes", note: "Pes." }).includes("noteEn chybí"));
  assert.ok(validate({ czech: "pes", note: "Pes.", noteEn: "Počítá se 匹." })
    .includes("noteEn má znaky mimo ASCII a japonštinu"));
  assert.ok(validate({ czech: "pes", note: "x".repeat(NOTE_MAX) + ".", noteEn: "Dog." })
    .includes(`note delší než ${NOTE_MAX} znaků`));
  assert.deepStrictEqual(validate({ czech: "pes", note: "Počítá se 匹.", noteEn: "Counted with 匹." }), []);
});
