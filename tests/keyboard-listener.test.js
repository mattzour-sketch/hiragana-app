"use strict";
// Listener klávesových zkratek (U4) ze SKUTEČNÉHO app.js: vytáhne se blok
// „Keyboard shortcuts (Kartičky, Kvíz)“ a spustí s falešným dokumentem.
// Ověřuje lepidlo kolem shortcutAction: aktivní panel, flashcardSwapPending,
// skrytý quizPlay, blur ✓/✗ a záložky Kartičky, respektování defaultPrevented
// a Vrátit (Ctrl/⌘+Z) v Kartičkách i ve Slově dne.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const appSrc = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const block = appSrc.match(/^\/\/ --- Keyboard shortcuts \(Kartičky, Kvíz\) ---[\s\S]*?^\}\);$/m);
if (!block) throw new Error("Blok klávesových zkratek v app.js nenalezen");

// Prvek, na který jde fokus: closest odpovídá podle zadaného druhu.
// Čip režimu nese data-mode: aktivní „review“ (výchozí režim v setup), jiný „all“;
// mode přepíše data-mode (čip „all“ při režimu „all“ je aktivní).
const target = (kind, mode = kind === "activeMode" ? "review" : "all") => {
  const el = {
    blurred: 0,
    dataset: { mode },
    blur() { el.blurred++; },
    closest(sel) {
      if (kind === "field") return /input/.test(sel) ? el : null;
      if (kind === "rate") return sel === ".know-btn" || /button/.test(sel) ? el : null;
      if (kind === "control") return /button/.test(sel) && sel !== ".know-btn" ? el : null;
      // Záložka Kartičky v hlavní liště.
      if (kind === "deckTab") return /data-group="flashcards"/.test(sel) ? el : null;
      // 🔊 slova na zadní straně karty.
      if (kind === "cardSpeak") return sel === ".fc-word-speak" || /button/.test(sel) ? el : null;
      // Aktivní a neaktivní čip režimu Kartiček.
      // Aktivní je ten, jehož data-mode se rovná flashcardMode (ne třída .active).
      if (kind === "activeMode" || kind === "otherMode") return /flashcardModeChips/.test(sel) || /button/.test(sel) ? el : null;
      // Tlačítko, na kterém zůstal fokus ve skrytém panelu.
      if (kind === "stale") return sel === ".tab-panel:not(.active)" || /button/.test(sel) ? el : null;
      return null;
    },
  };
  return el;
};

// undoShown = viditelné Vrátit v Kartičkách, wodUndoShown = Vrátit ve Slově dne.
function setup({ panel = "flashcards", mode = "review", order = [0], revealed = false, swapPending = false,
  quizHidden = false, options = 4, optionsDisabled = false, undoShown = false, wodUndoShown = false } = {}) {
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
    flashcardMode: mode,
    flashcardOrder: order,
    flashcardRevealed: revealed,
    flashcardSwapPending: swapPending,
    // Karta s fokusem (po Vrátit) je pro zkratky „other“: closest nic nenajde.
    flashcardEl: btn("flip", { blurred: 0, blur() { env.flashcardEl.blurred++; }, closest: () => null }),
    flashcardKnowBtn: btn("know"),
    flashcardDontKnowBtn: btn("dontKnow"),
    flashcardUndoBtn: btn("undo", { hidden: !undoShown }),
    wodContentEl: {
      querySelector: (sel) => (sel === ".undo-btn" && wodUndoShown ? btn("wodUndo") : null),
    },
  };
  const run = new Function(...Object.keys(env), block[0]);
  run(...Object.values(env));
  assert.ok(handler, "listener keydown se nezaregistroval");
  const press = (key, kind = "other", extra = {}, chipMode) => {
    const t = target(kind, chipMode);
    const ev = {
      key, code: /^\d$/.test(key) ? "Digit" + key : key, repeat: false,
      ctrlKey: false, altKey: false, metaKey: false, defaultPrevented: false, target: t,
      prevented: 0, preventDefault() { ev.prevented++; ev.defaultPrevented = true; }, ...extra,
    };
    handler(ev);
    return { ev, t };
  };
  return { press, clicks, cardEl: env.flashcardEl };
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

test("AC4/AC19: mezerník/Enter na záložce Kartičky otočí kartu, záložka blurne a neaktivuje se", () => {
  for (const revealed of [false, true]) {
    for (const k of [" ", "Enter"]) {
      const app = setup({ revealed });
      const { ev, t } = app.press(k, "deckTab");
      assert.strictEqual(ev.prevented, 1, `${k} revealed=${revealed}`);
      assert.strictEqual(t.blurred, 1, `${k} revealed=${revealed}`);
      assert.deepStrictEqual(app.clicks, ["flip"], `${k} revealed=${revealed}`);
    }
  }
});

test("AC8: prázdný balíček + mezerník/Enter na záložce – klávesa spolknuta, nic se nespustí", () => {
  for (const k of [" ", "Enter"]) {
    const app = setup({ order: [], revealed: true });
    const { ev, t } = app.press(k, "deckTab");
    assert.strictEqual(ev.prevented, 1, k);
    assert.strictEqual(t.blurred, 1, k);
    assert.deepStrictEqual(app.clicks, [], k);
  }
});

test("záložka Kartičky během přepínání karty (flashcardSwapPending) se neaktivuje", () => {
  const app = setup({ revealed: true, swapPending: true });
  const { ev, t } = app.press(" ", "deckTab");
  assert.strictEqual(ev.prevented, 1);
  assert.strictEqual(t.blurred, 1);
});

test("AC11/AC12: šipka na záložce Kartičky hodnotí, na jiném tlačítku ne a zůstane prohlížeči", () => {
  const app = setup({ revealed: true });
  const tab = app.press("ArrowRight", "deckTab");
  assert.strictEqual(tab.t.blurred, 0, "šipka záložku neblurne");
  assert.deepStrictEqual(app.clicks, ["know"]);
  const other = setup({ revealed: true });
  for (const k of ["ArrowRight", "ArrowLeft"]) {
    assert.strictEqual(other.press(k, "control").ev.prevented, 0, k);
  }
  assert.deepStrictEqual(other.clicks, []);
});

test("AC6/AC7/AC9: mezerník/Enter na aktivním čipu režimu otočí kartu, čip blurne a neaktivuje se", () => {
  for (const revealed of [false, true]) {
    for (const k of [" ", "Enter"]) {
      const app = setup({ revealed });
      const { ev, t } = app.press(k, "activeMode");
      assert.strictEqual(ev.prevented, 1, `${k} revealed=${revealed}`);
      assert.strictEqual(t.blurred, 1, `${k} revealed=${revealed}`);
      assert.deepStrictEqual(app.clicks, ["flip"], `${k} revealed=${revealed}`);
    }
  }
});

test("AC11: prázdný balíček + mezerník/Enter na aktivním čipu – klávesa spolknuta, nic se nespustí", () => {
  for (const k of [" ", "Enter"]) {
    const app = setup({ order: [], revealed: true });
    const { ev, t } = app.press(k, "activeMode");
    assert.strictEqual(ev.prevented, 1, k);
    assert.strictEqual(t.blurred, 1, k);
    assert.deepStrictEqual(app.clicks, [], k);
  }
});

test("AC13: šipky na aktivním čipu hodnotí otočenou kartu, čip neblurne", () => {
  const app = setup({ revealed: true });
  assert.strictEqual(app.press("ArrowRight", "activeMode").t.blurred, 0);
  app.press("ArrowLeft", "activeMode");
  assert.deepStrictEqual(app.clicks, ["know", "dontKnow"]);
});

test("AC12/AC13: neaktivní čip nechá mezerník, Enter i šipky prohlížeči", () => {
  const app = setup({ revealed: true });
  for (const k of [" ", "Enter", "ArrowRight", "ArrowLeft"]) {
    const { ev, t } = app.press(k, "otherMode");
    assert.strictEqual(ev.prevented, 0, k);
    assert.strictEqual(t.blurred, 0, k);
  }
  assert.deepStrictEqual(app.clicks, []);
});

test("režim z flashcardMode: v režimu Všechny karty je aktivní čip „all“, ne „review“ (AC13, AC14)", () => {
  // Mezerník na čipu „all“ při režimu „all“ otočí kartu – listener předává flashcardMode.
  const all = setup({ mode: "all", revealed: true });
  const active = all.press(" ", "activeMode", {}, "all");
  assert.strictEqual(active.ev.prevented, 1);
  assert.strictEqual(active.t.blurred, 1);
  assert.deepStrictEqual(all.clicks, ["flip"]);
  // Čip „review“ je v tomtéž režimu ten druhý: mezerník i šipky zůstanou prohlížeči.
  const other = setup({ mode: "all", revealed: true });
  for (const k of [" ", "ArrowRight"]) {
    const { ev, t } = other.press(k, "otherMode", {}, "review");
    assert.strictEqual(ev.prevented, 0, k);
    assert.strictEqual(t.blurred, 0, k);
  }
  assert.deepStrictEqual(other.clicks, []);
});

test("AC1/AC2: šipky na 🔊 karty hodnotí otočenou kartu, 🔊 neblurne", () => {
  const app = setup({ revealed: true });
  const right = app.press("ArrowRight", "cardSpeak");
  assert.strictEqual(right.ev.prevented, 1);
  assert.strictEqual(right.t.blurred, 0);
  app.press("ArrowLeft", "cardSpeak");
  assert.deepStrictEqual(app.clicks, ["know", "dontKnow"]);
});

test("AC3: mezerník/Enter na 🔊 karty zůstane prohlížeči (přehraje slovo)", () => {
  for (const k of [" ", "Enter"]) {
    const app = setup({ revealed: true });
    const { ev, t } = app.press(k, "cardSpeak");
    assert.strictEqual(ev.prevented, 0, k);
    assert.strictEqual(t.blurred, 0, k);
    assert.deepStrictEqual(app.clicks, [], k);
  }
});

test("AC4: šipka na 🔊 karty během přepínání karty nic neohodnotí", () => {
  const app = setup({ revealed: true, swapPending: true });
  for (const k of ["ArrowRight", "ArrowLeft"]) {
    assert.strictEqual(app.press(k, "cardSpeak").ev.prevented, 0, k);
  }
  assert.deepStrictEqual(app.clicks, []);
});

test("fokus na tlačítku ve skrytém panelu: mezerník otočí kartu a tlačítko blurne", () => {
  const app = setup({ revealed: false });
  const { ev, t } = app.press(" ", "stale");
  assert.strictEqual(ev.prevented, 1);
  assert.strictEqual(t.blurred, 1);
  assert.deepStrictEqual(app.clicks, ["flip"]);
});

test("AC7: na panelu Kvíz zůstane mezerník na záložce Kartičky prohlížeči", () => {
  const app = setup({ panel: "quiz" });
  const { ev, t } = app.press(" ", "deckTab");
  assert.strictEqual(ev.prevented, 0);
  assert.strictEqual(t.blurred, 0);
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

// --- Vrátit: zkratka Ctrl/⌘+Z (docs/specs/vratit-zkratka-srozumitelnost.md) ---

const ctrlZ = { ctrlKey: true };
const metaZ = { metaKey: true };

test("AC1/AC2/AC7: Ctrl+Z a ⌘Z v Kartičkách s viditelným Vrátit kliknou na Vrátit a potlačí výchozí akci", () => {
  for (const extra of [ctrlZ, metaZ]) {
    for (const kind of ["other", "rate", "deckTab", "cardSpeak", "activeMode", "otherMode", "control"]) {
      const app = setup({ revealed: true, undoShown: true });
      const { ev, t } = app.press("z", kind, extra);
      assert.strictEqual(ev.prevented, 1, kind);
      assert.strictEqual(t.blurred, 0, `${kind}: fokus přesune až vrácení`);
      assert.deepStrictEqual(app.clicks, ["undo"], kind);
    }
  }
});

test("AC3: Ctrl+Z ve Slově dne klikne na jeho Vrátit", () => {
  const app = setup({ panel: "wordOfDay", wodUndoShown: true });
  const { ev } = app.press("z", "control", ctrlZ);
  assert.strictEqual(ev.prevented, 1);
  assert.deepStrictEqual(app.clicks, ["wodUndo"]);
  // Vrátit v Kartičkách se ve Slově dne nebere.
  const other = setup({ panel: "wordOfDay", undoShown: true });
  assert.strictEqual(other.press("z", "other", ctrlZ).ev.prevented, 0);
  assert.deepStrictEqual(other.clicks, []);
});

test("AC8: bez viditelného Vrátit Ctrl+Z nic nespustí ani nepotlačí", () => {
  for (const panel of ["flashcards", "wordOfDay"]) {
    const app = setup({ panel, revealed: true });
    assert.strictEqual(app.press("z", "other", ctrlZ).ev.prevented, 0, panel);
    assert.deepStrictEqual(app.clicks, [], panel);
  }
});

test("Backspace není zkratka: nic nevrátí ani nepotlačí (rozhodnutí po user-advocate)", () => {
  for (const panel of ["flashcards", "wordOfDay"]) {
    const app = setup({ panel, revealed: true, undoShown: true, wodUndoShown: true });
    assert.strictEqual(app.press("Backspace").ev.prevented, 0, panel);
    assert.deepStrictEqual(app.clicks, [], panel);
  }
});

test("AC10: klávesu už použitou (defaultPrevented) ani podrženou (repeat) nenechá vrátit", () => {
  const app = setup({ undoShown: true });
  app.press("z", "other", { ctrlKey: true, defaultPrevented: true });
  app.press("z", "other", { ctrlKey: true, repeat: true });
  assert.deepStrictEqual(app.clicks, []);
});

test("podržené Ctrl/⌘+Z ve Slově dne neklikne znovu (vratit-zkratka-hned bod 6)", () => {
  for (const extra of [ctrlZ, metaZ]) {
    const app = setup({ panel: "wordOfDay", wodUndoShown: true });
    app.press("z", "other", extra);
    app.press("z", "other", { ...extra, repeat: true });
    assert.deepStrictEqual(app.clicks, ["wodUndo"]);
  }
});

test("AC11: v Kvízu Ctrl+Z nic nespustí", () => {
  const app = setup({ panel: "quiz", undoShown: true, wodUndoShown: true });
  assert.strictEqual(app.press("z", "other", ctrlZ).ev.prevented, 0);
  assert.deepStrictEqual(app.clicks, []);
});

test("AC6: Ctrl+Z v poli zůstane poli", () => {
  const app = setup({ undoShown: true });
  assert.strictEqual(app.press("z", "field", ctrlZ).ev.prevented, 0);
  assert.deepStrictEqual(app.clicks, []);
});

test("AC16/AC17: mezerník/Enter na kartě s fokusem ji otočí a karta fokus neztratí", () => {
  for (const k of [" ", "Enter"]) {
    const app = setup({ revealed: true });
    const { ev } = app.press(k, "other", { target: app.cardEl });
    assert.strictEqual(ev.prevented, 1, k);
    assert.strictEqual(app.cardEl.blurred, 0, k);
    assert.deepStrictEqual(app.clicks, ["flip"], k);
  }
  // Šipky na kartě s fokusem hodnotí.
  const rate = setup({ revealed: true });
  rate.press("ArrowRight", "other", { target: rate.cardEl });
  assert.deepStrictEqual(rate.clicks, ["know"]);
  // S fokusem na ✓/✗ se dál blurne (beze změny).
  const btnFocus = setup({ revealed: true });
  assert.strictEqual(btnFocus.press(" ", "rate").t.blurred, 1);
});
