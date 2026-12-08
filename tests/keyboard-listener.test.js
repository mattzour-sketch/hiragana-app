"use strict";
// Listener klávesových zkratek (U4) ze SKUTEČNÉHO app.js: vytáhne se blok
// „Keyboard shortcuts (Kartičky, Kvíz)“ a spustí s falešným dokumentem.
// Ověřuje lepidlo kolem shortcutAction: aktivní panel, flashcardSwapPending,
// skrytý quizPlay, blur ✓/✗ a respektování defaultPrevented.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const appSrc = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const block = appSrc.match(/^\/\/ --- Keyboard shortcuts \(Kartičky, Kvíz\) ---[\s\S]*?^\}\);$/m);
if (!block) throw new Error("Blok klávesových zkratek v app.js nenalezen");

// Prvek, na který jde fokus: closest odpovídá podle zadaného druhu.
const target = (kind) => {
  const el = {
    blurred: 0,
    blur() { el.blurred++; },
    closest(sel) {
      if (kind === "field") return /input/.test(sel) ? el : null;
      if (kind === "rate") return sel === ".know-btn" || /button/.test(sel) ? el : null;
      if (kind === "control") return /button/.test(sel) && sel !== ".know-btn" ? el : null;
      return null;
    },
  };
  return el;
};

function setup({ panel = "flashcards", order = [0], revealed = false, swapPending = false,
  quizHidden = false, options = 4, optionsDisabled = false } = {}) {
  const clicks = [];
  const btn = (name, extra = {}) => ({ name, disabled: false, click() { clicks.push(name); }, ...extra });
  const optionBtns = Array.from({ length: options }, (_, i) => btn("option" + i, { disabled: optionsDisabled }));
  let handler = null;
  const document = {
    addEventListener: (type, fn) => { if (type === "keydown") handler = fn; },
    querySelector: (sel) => (sel === ".tab-panel.active" ? { id: panel } : null),
  };
  const env = {
    document,
    quizPlay: { hidden: quizHidden },
    quizOptions: { querySelectorAll: () => optionBtns },
    flashcardOrder: order,
    flashcardRevealed: revealed,
    flashcardSwapPending: swapPending,
    flashcardEl: btn("flip"),
    flashcardKnowBtn: btn("know"),
    flashcardDontKnowBtn: btn("dontKnow"),
  };
  const run = new Function(...Object.keys(env), block[0]);
  run(...Object.values(env));
  assert.ok(handler, "listener keydown se nezaregistroval");
  const press = (key, kind = "other", extra = {}) => {
    const t = target(kind);
    const ev = {
      key, code: /^\d$/.test(key) ? "Digit" + key : key, repeat: false,
      ctrlKey: false, altKey: false, metaKey: false, defaultPrevented: false, target: t,
      prevented: 0, preventDefault() { ev.prevented++; ev.defaultPrevented = true; }, ...extra,
    };
    handler(ev);
    return { ev, t };
  };
  return { press, clicks };
}

test("A9: na jiném panelu (Psaní, Slovo dne) listener nic nedělá ani nepotlačí", () => {
  for (const panel of ["typing", "wordOfDay", "sentences", "builder", "conversations"]) {
    const app = setup({ panel, revealed: true });
    for (const k of [" ", "Enter", "ArrowRight", "ArrowLeft", "1"]) {
      const { ev } = app.press(k);
      assert.strictEqual(ev.prevented, 0, `${panel} ${k}`);
    }
    assert.deepStrictEqual(app.clicks, [], panel);
  }
});

test("klávesu, kterou už použil listener „Dál“ (defaultPrevented), nechá být", () => {
  const app = setup({ panel: "quiz" });
  app.press("1", "other", { defaultPrevented: true });
  const app2 = setup({ revealed: true });
  app2.press(" ", "other", { defaultPrevented: true });
  assert.deepStrictEqual(app.clicks, []);
  assert.deepStrictEqual(app2.clicks, []);
});

test("A4: šipka na neotočené kartě neklikne na ✓/✗ a nepotlačí výchozí akci", () => {
  const app = setup({ revealed: false });
  assert.strictEqual(app.press("ArrowRight").ev.prevented, 0);
  assert.strictEqual(app.press("ArrowLeft").ev.prevented, 0);
  assert.deepStrictEqual(app.clicks, []);
});

test("šipka během otáčení na další kartu (flashcardSwapPending) nic neohodnotí", () => {
  const app = setup({ revealed: true, swapPending: true });
  app.press("ArrowRight");
  app.press("ArrowLeft");
  assert.deepStrictEqual(app.clicks, []);
});

test("A3: šipky na otočené kartě kliknou na ✓ / ✗", () => {
  const app = setup({ revealed: true });
  app.press("ArrowRight");
  app.press("ArrowLeft");
  assert.deepStrictEqual(app.clicks, ["know", "dontKnow"]);
});

test("A5: mezerník/Enter s fokusem na ✓/✗ otočí kartu, tlačítko blurne, nic se neohodnotí", () => {
  for (const k of [" ", "Enter"]) {
    const app = setup({ revealed: true });
    const { ev, t } = app.press(k, "rate");
    assert.strictEqual(ev.prevented, 1, k);
    assert.strictEqual(t.blurred, 1, k);
    assert.deepStrictEqual(app.clicks, ["flip"], k);
  }
});

test("A5: mezerník na jiném tlačítku zůstane prohlížeči", () => {
  const app = setup({ revealed: true });
  const { ev } = app.press(" ", "control");
  assert.strictEqual(ev.prevented, 0);
  assert.deepStrictEqual(app.clicks, []);
});

test("A6: prázdný balíček nereaguje na mezerník ani šipky", () => {
  const app = setup({ order: [], revealed: true });
  for (const k of [" ", "Enter", "ArrowRight", "ArrowLeft"]) app.press(k);
  assert.deepStrictEqual(app.clicks, []);
});

test("A7/A8: Kvíz – číslice klikne na možnost, ne při skrytém quizPlay ani po odpovědi", () => {
  const app = setup({ panel: "quiz", options: 3 });
  app.press("2");
  app.press("4"); // jen 3 možnosti
  assert.deepStrictEqual(app.clicks, ["option1"]);
  const hidden = setup({ panel: "quiz", quizHidden: true });
  hidden.press("1");
  assert.deepStrictEqual(hidden.clicks, []);
  const answered = setup({ panel: "quiz", optionsDisabled: true });
  answered.press("1");
  assert.deepStrictEqual(answered.clicks, []);
});

test("fokus v poli: Enter ani číslice nic nespustí", () => {
  const app = setup({ panel: "quiz" });
  app.press("1", "field");
  const card = setup({ revealed: true });
  card.press("Enter", "field");
  assert.deepStrictEqual(app.clicks, []);
  assert.deepStrictEqual(card.clicks, []);
});
