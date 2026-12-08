"use strict";
// Klávesové zkratky v Kartičkách a Kvízu (U4): SKUTEČNÉ shortcutAction
// a keyTargetKind z app.js, bez DOM.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const appSrc = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const fnSrc = (name) => {
  const m = appSrc.match(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"));
  if (!m) throw new Error("Nenalezeno v app.js: " + name);
  return m[0];
};
const box = {};
eval(fnSrc("keyTargetKind") + "\n" + fnSrc("shortcutAction") +
  "\n; box.keyTargetKind = keyTargetKind; box.shortcutAction = shortcutAction;");
const { keyTargetKind, shortcutAction } = box;

// Klávesa jako KeyboardEvent; code se doplní pro mezerník, Enter a šipky.
const key = (k, extra = {}) => ({ key: k, code: k === " " ? "Space" : k, repeat: false, ctrlKey: false, altKey: false, metaKey: false, ...extra });
const digit = (n, extra = {}) => key(String(n), { code: "Digit" + n, ...extra });
const card = (extra = {}) => ({ panel: "flashcards", cardShown: true, cardRevealed: false, optionCount: 0, optionsEnabled: false, ...extra });
const quiz = (extra = {}) => ({ panel: "quiz", cardShown: true, cardRevealed: false, optionCount: 4, optionsEnabled: true, ...extra });
const FLIP = { action: "flip" };
const KNOW = { action: "know" };
const DONT = { action: "dontKnow" };
const opt = (index) => ({ action: "option", index });

test("Kartičky: mezerník a Enter otočí neotočenou i otočenou kartu (A1, A2)", () => {
  for (const k of [" ", "Enter"]) {
    assert.deepStrictEqual(shortcutAction(key(k), "other", card()), FLIP, k);
    assert.deepStrictEqual(shortcutAction(key(k), "other", card({ cardRevealed: true })), FLIP, k);
  }
});

test("Kartičky: šipky hodnotí jen otočenou kartu (A3, A4)", () => {
  assert.deepStrictEqual(shortcutAction(key("ArrowRight"), "other", card({ cardRevealed: true })), KNOW);
  assert.deepStrictEqual(shortcutAction(key("ArrowLeft"), "other", card({ cardRevealed: true })), DONT);
  assert.strictEqual(shortcutAction(key("ArrowRight"), "other", card()), null);
  assert.strictEqual(shortcutAction(key("ArrowLeft"), "other", card()), null);
});

test("Kartičky: fokus na ✓/✗ + mezerník/Enter kartu otočí, nikdy neohodnotí (A5)", () => {
  for (const k of [" ", "Enter"]) {
    assert.deepStrictEqual(shortcutAction(key(k), "rate", card()), FLIP, k);
    assert.deepStrictEqual(shortcutAction(key(k), "rate", card({ cardRevealed: true })), FLIP, k);
  }
  // Šipky na ✓/✗ hodnotí jako jinde.
  assert.deepStrictEqual(shortcutAction(key("ArrowRight"), "rate", card({ cardRevealed: true })), KNOW);
});

test("Kartičky: fokus na jiném tlačítku/odkazu nechá mezerník a Enter prohlížeči (A5)", () => {
  for (const k of [" ", "Enter"]) {
    assert.strictEqual(shortcutAction(key(k), "control", card()), null, k);
    assert.strictEqual(shortcutAction(key(k), "control", card({ cardRevealed: true })), null, k);
  }
  assert.deepStrictEqual(shortcutAction(key("ArrowRight"), "control", card({ cardRevealed: true })), KNOW);
  assert.deepStrictEqual(shortcutAction(key("ArrowLeft"), "control", card({ cardRevealed: true })), DONT);
});

test("Kartičky: prázdný stav nereaguje na nic (A6)", () => {
  for (const k of [" ", "Enter", "ArrowLeft", "ArrowRight"]) {
    assert.strictEqual(shortcutAction(key(k), "other", card({ cardShown: false, cardRevealed: true })), null, k);
  }
});

test("Kartičky ignorují číslice, Kvíz ignoruje mezerník, Enter a šipky", () => {
  assert.strictEqual(shortcutAction(digit(1), "other", card({ cardRevealed: true })), null);
  for (const k of [" ", "Enter", "ArrowLeft", "ArrowRight"]) {
    assert.strictEqual(shortcutAction(key(k), "other", quiz()), null, k);
  }
});

test("Kvíz: číslice 1–4 z horní řady i numerické klávesnice vyberou možnost (A7)", () => {
  for (let n = 1; n <= 4; n++) {
    assert.deepStrictEqual(shortcutAction(digit(n), "other", quiz()), opt(n - 1), "Digit" + n);
    assert.deepStrictEqual(shortcutAction(digit(n, { code: "Numpad" + n }), "other", quiz()), opt(n - 1), "Numpad" + n);
  }
  // Česká klávesnice: horní řada bez Shiftu dává „ě“, rozhoduje e.code.
  assert.deepStrictEqual(shortcutAction(key("ě", { code: "Digit2" }), "other", quiz()), opt(1));
  // Shift + číslice (česká horní řada) platí.
  assert.deepStrictEqual(shortcutAction(digit(1, { shiftKey: true }), "other", quiz()), opt(0));
  // Bez e.code rozhodne e.key.
  assert.deepStrictEqual(shortcutAction(key("3", { code: "" }), "other", quiz()), opt(2));
  // Fokus na možnosti (tlačítko) číslicím nevadí.
  assert.deepStrictEqual(shortcutAction(digit(2), "control", quiz()), opt(1));
});

test("Kvíz: 0, číslice nad počtem možností a zodpovězená otázka nic (A8)", () => {
  for (const n of [0, 5, 9]) assert.strictEqual(shortcutAction(digit(n), "other", quiz()), null, String(n));
  assert.strictEqual(shortcutAction(digit(4), "other", quiz({ optionCount: 3 })), null);
  assert.deepStrictEqual(shortcutAction(digit(3), "other", quiz({ optionCount: 3 })), opt(2));
  assert.strictEqual(shortcutAction(digit(1), "other", quiz({ optionsEnabled: false })), null);
  assert.strictEqual(shortcutAction(digit(1), "other", quiz({ optionCount: 0, optionsEnabled: false })), null);
});

test("opakování klávesy, Ctrl/Alt/Meta a fokus v poli zkratky vypnou", () => {
  const cases = [
    [key(" "), card()], [key("ArrowRight"), card({ cardRevealed: true })], [digit(1), quiz()],
  ];
  for (const [e, ctx] of cases) {
    for (const mod of ["repeat", "ctrlKey", "altKey", "metaKey"]) {
      assert.strictEqual(shortcutAction({ ...e, [mod]: true }, "other", ctx), null, `${e.key} + ${mod}`);
    }
    assert.strictEqual(shortcutAction(e, "field", ctx), null, `${e.key} v poli`);
  }
});

test("jiné panely zkratky neobsluhují (A9)", () => {
  for (const panel of ["typing", "wordOfDay", "grammar", "read", "progress"]) {
    for (const e of [key(" "), key("Enter"), key("ArrowLeft"), key("ArrowRight"), digit(1)]) {
      assert.strictEqual(shortcutAction(e, "other", card({ panel, cardRevealed: true, optionCount: 4, optionsEnabled: true })), null, `${panel} ${e.key}`);
    }
  }
});

test("keyTargetKind: pole, ✓/✗, jiné ovládací prvky, zbytek", () => {
  // Falešný prvek: closest vrátí něco, když selektor obsahuje některý ze shodných.
  const el = (...matches) => ({ closest: (sel) => (matches.some((m) => sel.split(", ").includes(m)) ? {} : null) });
  assert.strictEqual(keyTargetKind(el("input")), "field");
  assert.strictEqual(keyTargetKind(el("textarea")), "field");
  assert.strictEqual(keyTargetKind(el(".know-btn", "button")), "rate");
  assert.strictEqual(keyTargetKind(el("button")), "control");
  assert.strictEqual(keyTargetKind(el("a")), "control");
  assert.strictEqual(keyTargetKind(el("summary")), "control");
  assert.strictEqual(keyTargetKind(el()), "other");
  assert.strictEqual(keyTargetKind(null), "other");
  assert.strictEqual(keyTargetKind({}), "other", "document nemá closest");
});
