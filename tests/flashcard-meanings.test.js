"use strict";
// Český význam (`czech`) a poznámka k použití (`note`) u karet – zobrazuje je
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

// Dávka 1 = karty 0–88 (úvodní blok až Colors).
const MEANINGS_DONE_UNTIL = 89;

const NOTE_MAX = 120;
const word = (c) => c.segments.map((s) => s.t).join("");

function validate(c) {
  const errs = [];
  for (const f of ["czech", "note"]) {
    if (typeof c[f] !== "string" || !c[f].trim()) { errs.push(`${f} chybí`); continue; }
    if (/[<>&"]/.test(c[f])) errs.push(`${f} obsahuje < > & nebo "`);
    if (c[f] !== c[f].trim()) errs.push(`${f} má mezery na okraji`);
  }
  if (typeof c.note === "string") {
    if (c.note.length > NOTE_MAX) errs.push(`note delší než ${NOTE_MAX} znaků`);
    if (!/\.$/.test(c.note)) errs.push("note nekončí tečkou");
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
    if (c.czech === undefined && c.note === undefined) return;
    const errs = validate(c);
    if (errs.length) bad.push(`#${MEANINGS_DONE_UNTIL + j} ${word(c)}: ${errs.join(", ")}`);
  });
  assert.deepStrictEqual(bad, []);
});

test("validátor odhalí chybějící a příliš dlouhou poznámku", () => {
  assert.ok(validate({ czech: "pes" }).includes("note chybí"));
  assert.ok(validate({ czech: "pes", note: "x".repeat(NOTE_MAX) + "." })
    .includes(`note delší než ${NOTE_MAX} znaků`));
  assert.deepStrictEqual(validate({ czech: "pes", note: "Počítá se 匹." }), []);
});
