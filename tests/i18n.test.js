"use strict";
// Česká a anglická verze UI (i18n.js): oba jazyky mají stejné klíče, každý
// klíč použitý v app.js a index.html existuje a angličtina nemá české znaky.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const appSrc = read("app.js");
const indexSrc = read("index.html");

const box = {};
eval(read("i18n.js") + "\n; box.I18N = I18N; box.t = t; box.setLang = (l) => { lang = l; };");
eval(read("data.js") + "\n; box.PARTICLES = PARTICLES; box.CONVERSATIONS = CONVERSATIONS;");
const { I18N, PARTICLES, CONVERSATIONS } = box;

// Hodnota jako text: funkce se zavolá s ukázkovými parametry.
const SAMPLE = { n: 2, total: 5, time: "3 h", word: "犬", romaji: "inu", answer: "inu", mastered: 1, learning: 2, notStarted: 3, today: 4, week: 9, correct: 1, wrong: 2, right: 1 };
const asText = (v) => (typeof v === "function" ? v(SAMPLE) : Array.isArray(v) ? v.join(" ") : v);
const CZECH = /[ěščřžýáíéůúňťďĚŠČŘŽÝÁÍÉŮÚŇŤĎ]/;

test("čeština a angličtina mají stejné klíče", () => {
  const cs = Object.keys(I18N.cs).sort();
  const en = Object.keys(I18N.en).sort();
  assert.deepStrictEqual(en.filter((k) => !cs.includes(k)), [], "jen v en");
  assert.deepStrictEqual(cs.filter((k) => !en.includes(k)), [], "jen v cs");
});

test("klíče použité v app.js a index.html existují", () => {
  const used = [
    ...[...appSrc.matchAll(/\bt\("([\w.]+)"/g)].map((m) => m[1]),
    ...[...appSrc.matchAll(/\bt\(\w+ \? "([\w.]+)" : "([\w.]+)"\)/g)].flatMap((m) => [m[1], m[2]]),
    ...[...indexSrc.matchAll(/data-i18n(?:-\w+)?="([\w.]+)"/g)].map((m) => m[1]),
    // t(`dir.${kind}.${dir}`) v updateDirectionLabels
    ...["kana", "vocab"].flatMap((k) => ["char2romaji", "romaji2char", "audio2char"].map((d) => `dir.${k}.${d}`)),
  ];
  assert.ok(used.length > 100, `nalezeno jen ${used.length} klíčů`);
  assert.deepStrictEqual([...new Set(used)].filter((k) => !(k in I18N.cs)), []);
});

test("app.js nemá české texty natvrdo (jen přes t())", () => {
  // app.js: řetězce mimo komentáře
  const code = appSrc.split(/\r?\n/).filter((l) => !l.trim().startsWith("//")).join("\n");
  const strings = code.match(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g) || [];
  assert.deepStrictEqual(strings.filter((s) => CZECH.test(s)), []);
});

test("anglické texty nemají české znaky a jsou neprázdné", () => {
  const bad = Object.entries(I18N.en)
    .filter(([, v]) => { const s = asText(v); return !s || CZECH.test(s); })
    .map(([k]) => k);
  assert.deepStrictEqual(bad, []);
});

test("t(): aktuální jazyk, parametry, neznámý klíč vrátí klíč", () => {
  box.setLang("en");
  assert.strictEqual(box.t("tab.quiz"), "Quiz");
  assert.strictEqual(box.t("interval.days", { n: 1 }), "1 day");
  box.setLang("cs");
  assert.strictEqual(box.t("interval.days", { n: 3 }), "3 dny");
  assert.strictEqual(box.t("interval.days", { n: 7 }), "7 dní");
  assert.strictEqual(box.t("neni.klic"), "neni.klic");
});

test("konverzace a částice mají anglický název a popis", () => {
  assert.deepStrictEqual(CONVERSATIONS.filter((c) => !c.titleEn).map((c) => c.title), []);
  assert.deepStrictEqual(PARTICLES.filter((p) => !p.roleEn).map((p) => p.particle), []);
  for (const v of [...CONVERSATIONS.map((c) => c.titleEn), ...PARTICLES.map((p) => p.roleEn)]) {
    assert.doesNotMatch(v, CZECH, v);
  }
});
