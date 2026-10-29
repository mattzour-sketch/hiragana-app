"use strict";
// Český překlad vět (`czech` vedle `english`) – v režimu CS ho ukazují Věty, Konverzace,
// Skládání (zadání) a věty u kartiček. Věty u kartiček se doplňují po dávkách.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const dataSrc = fs.readFileSync(path.join(__dirname, "..", "data.js"), "utf8");
const box = {};
eval(dataSrc + "\n; Object.assign(box, { SENTENCES, CONVERSATIONS, BUILDER_SENTENCES, FLASHCARDS });");
const { SENTENCES, CONVERSATIONS, BUILDER_SENTENCES, FLASHCARDS } = box;

// Karty, jejichž věty (example + examples) už mají český překlad. Dávky jako u významů:
// 89 = karty 0–88, 168, 261, 352 = všechny.
const CZECH_SENTENCES_DONE_UNTIL = 352;

function czechErrors(s) {
  const c = s.czech;
  if (typeof c !== "string" || !c.trim()) return ["czech chybí"];
  const errs = [];
  if (c !== c.trim()) errs.push("czech má mezery na okraji");
  if (/[<>&"]/.test(c)) errs.push('czech obsahuje < > & nebo "');
  if (!/[.?!]$/.test(c)) errs.push("czech nekončí . ? ani !");
  if (/[぀-ヿ一-鿿]/u.test(c)) errs.push("czech obsahuje japonské znaky");
  return errs;
}

function check(list) {
  const bad = [];
  for (const [where, s] of list) {
    const errs = czechErrors(s);
    if (errs.length) bad.push(`${where} „${s.english}“: ${errs.join(", ")}`);
  }
  return bad;
}

const cardSentences = (c, i) => [
  [`#${i} example`, c.example],
  ...(c.examples || []).map((e, k) => [`#${i} examples[${k}]`, e]),
].filter(([, e]) => e);

test("Věty mají český překlad", () => {
  assert.deepStrictEqual(check(SENTENCES.map((s, i) => [`věta ${i}`, s])), []);
});

test("Konverzace mají český překlad", () => {
  const list = CONVERSATIONS.flatMap((c) => c.lines.map((l, i) => [`${c.title} ${i}`, l]));
  assert.deepStrictEqual(check(list), []);
});

test("Skládání (ruční i generované) má české zadání", () => {
  assert.deepStrictEqual(check(BUILDER_SENTENCES.map((s, i) => [`skládání ${i}`, s])), []);
});

test("věty hotových karet mají český překlad", () => {
  const list = FLASHCARDS.slice(0, CZECH_SENTENCES_DONE_UNTIL).flatMap(cardSentences);
  assert.deepStrictEqual(check(list), []);
});

test("věty dalších karet mají český překlad platný, nebo žádný", () => {
  const list = FLASHCARDS.slice(CZECH_SENTENCES_DONE_UNTIL)
    .flatMap((c, j) => cardSentences(c, CZECH_SENTENCES_DONE_UNTIL + j))
    .filter(([, e]) => e.czech !== undefined);
  assert.deepStrictEqual(check(list), []);
});
