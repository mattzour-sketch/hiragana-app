// Run: node --test
// UI texts stay factual: no celebratory emoji or praise. Functional symbols
// (✓ ✗ 🔊 and the flashcard picture emoji in data.js) are not checked here.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const files = ["app.js", "index.html", "i18n.js"].map((f) => [f, fs.readFileSync(path.join(root, f), "utf8")]);

test("UI texty bez oslavných emoji a pochval", () => {
  const re = /🎉|👏|🔥|💪|✨|perfektní|hezká práce|trénuj dál|jen tak dál/;
  for (const [name, src] of files) {
    const hit = src.split(/\r?\n/).findIndex((line) => re.test(line));
    assert.strictEqual(hit, -1, `${name}:${hit + 1}`);
  }
});

test("nápovědy: jednotné „Klepni“/„Tap“, bez verzálek a vaty (E3, E7)", () => {
  const re = /klikni|klikání|\bClick\b|AŽ NA KONCI|AT THE VERY END|Aktivní vybavování/i;
  // app.js se nekontroluje: má "click" v addEventListener.
  for (const [name, src] of files.filter(([f]) => f !== "app.js")) {
    const hit = src.split(/\r?\n/).findIndex((line) => re.test(line));
    assert.strictEqual(hit, -1, `${name}:${hit + 1}`);
  }
});

test("Gramatika: žádné slovo celé verzálkami kromě zkratek SOV/SVO/EN (E2)", () => {
  const box = {};
  eval(files.find(([f]) => f === "i18n.js")[1] + "\n; box.I18N = I18N;");
  for (const l of ["cs", "en"]) {
    for (const [k, v] of Object.entries(box.I18N[l])) {
      if (!k.startsWith("gr.") || typeof v !== "string") continue;
      const words = v.replace(/<[^>]+>/g, " ").match(/\p{Lu}{2,}/gu) || [];
      assert.deepStrictEqual(words.filter((w) => !["SOV", "SVO", "EN"].includes(w)), [], `${l} ${k}`);
    }
  }
  const grammar = files.find(([f]) => f === "index.html")[1].match(/<section id="grammar"[\s\S]*?<\/section>/)[0];
  const words = grammar.replace(/<[^>]+>/g, " ").match(/\p{Lu}{2,}/gu) || [];
  assert.deepStrictEqual(words.filter((w) => !["SOV", "SVO", "EN"].includes(w)), []);
});
