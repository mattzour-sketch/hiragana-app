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

test("Kartičky: fokus na jiném tlačítku/odkazu nechá mezerník a Enter prohlížeči, šipky nehodnotí (A5, AC12, AC14)", () => {
  for (const k of [" ", "Enter"]) {
    assert.strictEqual(shortcutAction(key(k), "control", card()), null, k);
    assert.strictEqual(shortcutAction(key(k), "control", card({ cardRevealed: true })), null, k);
  }
  assert.strictEqual(shortcutAction(key("ArrowRight"), "control", card({ cardRevealed: true })), null);
  assert.strictEqual(shortcutAction(key("ArrowLeft"), "control", card({ cardRevealed: true })), null);
});

test("záložka Kartičky: mezerník/Enter otočí neotočenou i otočenou kartu (AC1–AC3, AC6)", () => {
  for (const k of [" ", "Enter"]) {
    assert.deepStrictEqual(shortcutAction(key(k), "deckTab", card()), FLIP, k);
    assert.deepStrictEqual(shortcutAction(key(k), "deckTab", card({ cardRevealed: true })), FLIP, k);
  }
});

test("záložka Kartičky: šipky hodnotí otočenou kartu, neotočenou ne (AC11)", () => {
  assert.deepStrictEqual(shortcutAction(key("ArrowRight"), "deckTab", card({ cardRevealed: true })), KNOW);
  assert.deepStrictEqual(shortcutAction(key("ArrowLeft"), "deckTab", card({ cardRevealed: true })), DONT);
  assert.strictEqual(shortcutAction(key("ArrowRight"), "deckTab", card()), null);
  assert.strictEqual(shortcutAction(key("ArrowLeft"), "deckTab", card()), null);
});

test("prázdný stav: mezerník/Enter na záložce Kartičky klávesu spolkne, šipky a jiné cíle nic (AC8)", () => {
  const empty = card({ cardShown: false, cardRevealed: true });
  for (const k of [" ", "Enter"]) {
    assert.deepStrictEqual(shortcutAction(key(k), "deckTab", empty), { action: "none" }, k);
    for (const target of ["other", "rate", "control"]) {
      assert.strictEqual(shortcutAction(key(k), target, empty), null, `${target} ${k}`);
    }
  }
  for (const k of ["ArrowLeft", "ArrowRight"]) {
    for (const target of ["deckTab", "other", "rate", "control"]) {
      assert.strictEqual(shortcutAction(key(k), target, empty), null, `${target} ${k}`);
    }
  }
});

test("záložka Kartičky: Ctrl/Alt/Meta a opakování klávesy zkratku vypnou", () => {
  for (const e of [key(" "), key("Enter"), key("ArrowRight")]) {
    for (const mod of ["repeat", "ctrlKey", "altKey", "metaKey"]) {
      assert.strictEqual(shortcutAction({ ...e, [mod]: true }, "deckTab", card({ cardRevealed: true })), null, `${e.key} + ${mod}`);
    }
  }
  // Ani v prázdném stavu Ctrl+mezerník na záložce nespolkne.
  assert.strictEqual(shortcutAction(key(" ", { ctrlKey: true }), "deckTab", card({ cardShown: false })), null);
});

test("záložka Kartičky na panelu Kvíz: mezerník/Enter nativně, číslice dál vybírají (AC7, AC16)", () => {
  for (const k of [" ", "Enter"]) {
    assert.strictEqual(shortcutAction(key(k), "deckTab", quiz()), null, k);
  }
  assert.deepStrictEqual(shortcutAction(digit(2), "deckTab", quiz()), opt(1));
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
  // Záložka Kartičky se liší od jiné záložky (AC18).
  assert.strictEqual(keyTargetKind(el('.tab-btn[data-group="flashcards"]', ".tab-btn", "button")), "deckTab");
  assert.strictEqual(keyTargetKind(el(".tab-btn", "button")), "control", "jiná záložka");
  // Tlačítko ve skrytém panelu se chová jako fokus mimo ovládání, pole zůstává polem.
  assert.strictEqual(keyTargetKind(el(".tab-panel:not(.active)", "button")), "other");
  assert.strictEqual(keyTargetKind(el(".tab-panel:not(.active)", ".know-btn", "button")), "other");
  assert.strictEqual(keyTargetKind(el(".tab-panel:not(.active)", "input")), "field");
  assert.strictEqual(keyTargetKind(el()), "other");
  assert.strictEqual(keyTargetKind(null), "other");
  assert.strictEqual(keyTargetKind({}), "other", "document nemá closest");
});

// Falešný čip režimu: na selektor čipu (a na extraMatches) vrátí prvek s data-mode.
const chip = (mode, ...extraMatches) => {
  const node = { dataset: { mode } };
  return {
    closest: (sel) => (sel === "#flashcardModeChips .chip" ? node
      : extraMatches.some((m) => sel.split(", ").includes(m)) ? node : null),
  };
};

test("keyTargetKind: 🔊 karty, aktivní a neaktivní čip režimu se liší od jiných tlačítek (AC23)", () => {
  const el = (...matches) => ({ closest: (sel) => (matches.some((m) => sel.split(", ").includes(m)) ? {} : null) });
  assert.strictEqual(keyTargetKind(el(".fc-word-speak", ".speak-btn", "button")), "cardSpeak");
  assert.strictEqual(keyTargetKind(chip("review", "button"), "review"), "activeMode");
  assert.strictEqual(keyTargetKind(chip("all", "button"), "review"), "otherMode");
  assert.strictEqual(keyTargetKind(chip("all", "button"), "all"), "activeMode");
  assert.strictEqual(keyTargetKind(chip("review", "button"), "all"), "otherMode");
  // Tlačítka věty na zadní straně zůstávají jiné tlačítko (AC5).
  assert.strictEqual(keyTargetKind(el(".fc-example-speak", ".speak-btn", "button")), "control");
  assert.strictEqual(keyTargetKind(el(".fc-example-reveal", "button")), "control");
  // Ve skrytém panelu je i čip a 🔊 fokus mimo ovládání.
  assert.strictEqual(keyTargetKind(el(".tab-panel:not(.active)", ".fc-word-speak", "button")), "other");
  assert.strictEqual(keyTargetKind(chip("review", ".tab-panel:not(.active)", "button"), "review"), "other");
  assert.strictEqual(keyTargetKind(chip("all", ".tab-panel:not(.active)", "button"), "review"), "other");
});

test("keyTargetKind: aktivní čip určuje režim (flashcardMode), ne třída .active (AC13, AC14)", () => {
  // Třída a režim se rozejdou: čip má .active, ale data-mode jiného režimu → neaktivní.
  assert.strictEqual(keyTargetKind(chip("all", "#flashcardModeChips .chip.active", "button"), "review"), "otherMode");
  // Čip bez třídy .active, ale s data-mode aktuálního režimu → aktivní.
  assert.strictEqual(keyTargetKind(chip("review", "button"), "review"), "activeMode");
  // Funkce se na třídu .active vůbec neptá.
  const asked = [];
  keyTargetKind({ closest: (sel) => { asked.push(sel); return null; } }, "review");
  assert.ok(!asked.some((sel) => sel.includes(".active") && sel.includes(".chip")), asked.join(" | "));
});

test("🔊 karty, aktivní a neaktivní čip: klávesa × cíl × stav karty (AC1–AC14, AC23)", () => {
  const NONE = { action: "none" };
  const states = {
    prázdný: card({ cardShown: false, cardRevealed: true }),
    neotočená: card(),
    otočená: card({ cardRevealed: true }),
  };
  // Očekávání: [mezerník/Enter, ←, →] pro každý stav.
  const expected = {
    cardSpeak: { prázdný: [null, null, null], neotočená: [null, null, null], otočená: [null, DONT, KNOW] },
    activeMode: { prázdný: [NONE, null, null], neotočená: [FLIP, null, null], otočená: [FLIP, DONT, KNOW] },
    otherMode: { prázdný: [null, null, null], neotočená: [null, null, null], otočená: [null, null, null] },
  };
  for (const [target, byState] of Object.entries(expected)) {
    for (const [state, [flip, left, right]] of Object.entries(byState)) {
      const ctx = states[state];
      for (const k of [" ", "Enter"]) {
        assert.deepStrictEqual(shortcutAction(key(k), target, ctx), flip, `${target} ${state} ${k}`);
      }
      assert.deepStrictEqual(shortcutAction(key("ArrowLeft"), target, ctx), left, `${target} ${state} ←`);
      assert.deepStrictEqual(shortcutAction(key("ArrowRight"), target, ctx), right, `${target} ${state} →`);
    }
  }
});

test("🔊 karty a čipy režimu: Ctrl/Alt/Meta a opakování klávesy zkratku vypnou", () => {
  for (const target of ["cardSpeak", "activeMode", "otherMode"]) {
    for (const e of [key(" "), key("Enter"), key("ArrowLeft"), key("ArrowRight")]) {
      for (const mod of ["repeat", "ctrlKey", "altKey", "metaKey"]) {
        assert.strictEqual(shortcutAction({ ...e, [mod]: true }, target, card({ cardRevealed: true })), null, `${target} ${e.key} + ${mod}`);
        assert.strictEqual(shortcutAction({ ...e, [mod]: true }, target, card({ cardShown: false })), null, `${target} prázdný ${e.key} + ${mod}`);
      }
    }
  }
});

test("Vrátit (button.undo-btn) v Kartičkách je jiné tlačítko: mezerník/Enter nativně, šipky nehodnotí (AC26)", () => {
  const el = (...matches) => ({ closest: (sel) => (matches.some((m) => sel.split(", ").includes(m)) ? {} : null) });
  const undo = el(".undo-btn", "button");
  assert.strictEqual(keyTargetKind(undo, "review"), "control");
  assert.strictEqual(keyTargetKind(undo, "all"), "control");
  for (const k of [" ", "Enter", "ArrowLeft", "ArrowRight"]) {
    assert.strictEqual(shortcutAction(key(k), "control", card({ cardRevealed: true })), null, k);
    assert.strictEqual(shortcutAction(key(k), "control", card({ cardShown: false, cardRevealed: true })), null, `prázdný stav ${k}`);
  }
});
