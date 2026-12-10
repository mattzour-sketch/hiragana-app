"use strict";
// Tok Kartiček se shrnutím opakování a číslem na záložce (U1–U3) nad SKUTEČNÝM
// blokem „Flashcards“ z app.js (od komentáře po první buildFlashcardDeck()).
// DOM je falešný, časovače se pouštějí ručně, localStorage je mapa v paměti.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");
const i18nSrc = fs.readFileSync(path.join(root, "i18n.js"), "utf8");

const grab = (re, what) => {
  const m = appSrc.match(re);
  if (!m) throw new Error("Nenalezeno v app.js: " + what);
  return m[0];
};
const fnSrc = (name) => grab(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"), name);
const constSrc = (name) => grab(new RegExp("^const " + name + " = [\\s\\S]*?;$", "m"), name);
const flashcardBlock = grab(/^\/\/ --- Flashcards \(spaced repetition\) ---[\s\S]*?^buildFlashcardDeck\(\);$/m, "blok Kartiček");

// Falešný prvek: jen to, co blok Kartiček používá.
function makeEl(id = "") {
  const classes = new Set();
  const listeners = {};
  const el = {
    id, hidden: false, disabled: false, textContent: "", innerHTML: "", dataset: {}, attrs: {},
    children: [],
    parentElement: { hidden: false },
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
      toggle: (c, on) => {
        const want = on === undefined ? !classes.has(c) : !!on;
        if (want) classes.add(c); else classes.delete(c);
        return want;
      },
    },
    addEventListener: (type, fn) => { (listeners[type] ||= []).push(fn); },
    removeEventListener: (type, fn) => {
      listeners[type] = (listeners[type] || []).filter((f) => f !== fn);
    },
    click: () => (listeners.click || []).slice().forEach((fn) => fn({ stopPropagation() {} })),
    // Událost s vlastním obsahem (target, stopPropagation) pro delegované listenery.
    fire: (type, ev) => (listeners[type] || []).slice().forEach((fn) => fn(ev)),
    querySelector: () => null,
    querySelectorAll: () => [],
    setAttribute: (k, v) => { el.attrs[k] = String(v); },
    removeAttribute: (k) => { delete el.attrs[k]; },
    replaceChildren: (...nodes) => { el.children = nodes; },
    append: (...nodes) => { el.children.push(...nodes); },
  };
  return el;
}
const nodeText = (n) => (typeof n === "string" ? n : n.text !== undefined ? n.text : n.textContent);
const childrenText = (el) => el.children.map(nodeText).join("");

const NOW = 1_700_000_000_000;
const card = (word, czech) => ({ segments: [{ t: word }], romaji: word, english: czech + " (en)", czech });

function makeApp({ dueWords = 3, extraCards = 0 } = {}) {
  const cards = [];
  for (let i = 0; i < dueWords + extraCards; i++) cards.push(card("語" + i, "slovo" + i));
  const srs = {};
  // Splatná slova: starší první, aby pořadí balíčku bylo dané.
  for (let i = 0; i < dueWords; i++) srs["語" + i] = { box: 1, due: NOW - 1000 * (dueWords - i) };
  const store = new Map([["hiragana-srs", JSON.stringify(srs)]]);
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  const els = {};
  const tabBtn = makeEl("tab-flashcards");
  const chips = ["review", "all"].map((mode) => {
    const c = makeEl("chip-" + mode);
    c.dataset.mode = mode;
    return c;
  });
  const document = {
    getElementById: (id) => {
      if (!els[id]) {
        els[id] = makeEl(id);
        // Jako v index.html: shrnutí a tlačítka prázdného stavu začínají skrytá.
        if (["flashcardSummary", "flashcardMissed", "flashcardEmpty", "flashcardNextBatch", "flashcardGoWord"].includes(id)) els[id].hidden = true;
      }
      return els[id];
    },
    querySelector: (sel) => {
      if (sel === '.tab-btn[data-group="flashcards"]') return tabBtn;
      throw new Error("Nečekaný selektor: " + sel);
    },
    querySelectorAll: (sel) => {
      if (sel === "#flashcardModeChips .chip") return chips;
      throw new Error("Nečekaný selektor: " + sel);
    },
    createTextNode: (text) => ({ text }),
    createElement: () => makeEl(),
  };
  const timers = [];
  const setTimeout = (fn) => { timers.push(fn); };
  const flush = () => { while (timers.length) timers.shift()(); };
  const Date = { now: () => NOW };
  const calls = { showTab: [], speak: 0 };
  const FLASHCARDS = cards;
  const PARTICLE_GLOSS = {};
  const speak = () => { calls.speak++; };
  const showTab = (id) => { calls.showTab.push(id); };
  const updateKanaStat = () => {};
  const shuffle = (a) => a.slice();
  const longTermCardCount = () => 0;
  const box = {};
  eval(
    i18nSrc + "\n" +
    [
      constSrc("SRS_KEY"), constSrc("SRS_INTERVALS_MS"), constSrc("SRS_MAX_BOX"), constSrc("REVIEW_BATCH"),
      ...["loadSrs", "saveSrs", "scheduleSrs", "dueIndicesFrom", "dueCardIndices", "introducedCount",
        "nextDueTime", "firstUnintroducedIndex", "formatInterval", "segmentsToPlainText", "segmentsToHtml",
        "emptyReviewSession", "recordReviewAnswer", "dueBadgeText"].map(fnSrc),
      flashcardBlock,
    ].join("\n") +
    "\n; box.state = () => ({ mode: flashcardMode, order: flashcardOrder.slice(), index: flashcardIndex, session: reviewSession, pending: flashcardSwapPending });" +
    "\n; box.refreshDueCount = refreshDueCount;"
  );
  const el = (id) => document.getElementById(id);
  // Otočit kartu a ohodnotit; animace se dokončí (časovač), pokud ne `keepPending`.
  const rate = (correct, { keepPending = false } = {}) => {
    el("flashcard").click();
    (correct ? el("flashcardKnowBtn") : el("flashcardDontKnow")).click();
    if (!keepPending) flush();
  };
  return { el, tabBtn, chips, store, flush, rate, calls, state: box.state, refreshDueCount: box.refreshDueCount, cards };
}

test("Opakování: po vyčerpání balíčku shrnutí ✓/✗ a chybná slova (U2)", () => {
  const app = makeApp({ dueWords: 3 });
  assert.deepStrictEqual(app.state().order, [0, 1, 2]);
  app.rate(true);
  app.rate(false);
  app.rate(false);
  assert.strictEqual(app.state().order.length, 0);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 3: 1 ✓ · 2 ✗");
  assert.strictEqual(app.el("flashcardMissed").hidden, false);
  assert.strictEqual(childrenText(app.el("flashcardMissed")), "Ještě neumíš: 語1 slovo1 · 語2 slovo2");
  // Shrnutí se staví přes DOM uzly, ne přes innerHTML.
  assert.strictEqual(app.el("flashcardMissed").innerHTML, "");
});

test("Opakování: bez chyb se seznam chybných slov nezobrazí", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(true);
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 2: 2 ✓ · 0 ✗");
  assert.strictEqual(app.el("flashcardMissed").hidden, true);
});

test("dvojklik na ✓ během otočení zpět se nezapočítá dvakrát", () => {
  const app = makeApp({ dueWords: 3 });
  app.rate(true, { keepPending: true });
  app.el("flashcardKnowBtn").click(); // druhý klik, karta se ještě otáčí
  app.el("flashcardDontKnow").click();
  app.flush();
  assert.deepStrictEqual(app.state().session, { right: 1, wrong: 0, missed: [] });
  assert.strictEqual(app.state().order.length, 2);
});

test("Všechny karty: hodnocení se do shrnutí nepočítá, Opakování začne znovu od nuly", () => {
  const app = makeApp({ dueWords: 2, extraCards: 2 });
  app.rate(false); // v Opakování
  assert.strictEqual(app.state().session.wrong, 1);
  app.chips[1].click(); // Všechny karty
  assert.strictEqual(app.state().mode, "all");
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [] });
  app.rate(false);
  app.rate(true);
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [] });
  assert.strictEqual(app.el("flashcardSummary").hidden, true);
  assert.strictEqual(app.el("flashcardEmpty").hidden, true);
  app.chips[0].click(); // zpět do Opakování
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [] });
});

test("přepnutí režimu uprostřed otáčení: starý časovač nepohne novým balíčkem", () => {
  const app = makeApp({ dueWords: 3, extraCards: 1 });
  app.rate(true, { keepPending: true });
  app.chips[1].click();
  app.flush();
  assert.strictEqual(app.state().index, 0);
  assert.strictEqual(app.state().pending, false);
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [] });
});

test("Další dávka počítá dál, klik na aktivní režim shrnutí nechá, změna režimu ho vynuluje", () => {
  const app = makeApp({ dueWords: 21 });
  assert.strictEqual(app.state().order.length, 20);
  for (let i = 0; i < 20; i++) app.rate(i !== 0);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 20: 19 ✓ · 1 ✗");
  assert.strictEqual(app.el("flashcardNextBatch").hidden, false);
  app.el("flashcardNextBatch").click();
  // Shrnutí je uvnitř prázdného stavu, ten se během dávky skryje celý.
  assert.strictEqual(app.el("flashcardEmpty").hidden, true);
  assert.strictEqual(app.state().order.length, 1);
  app.rate(false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 21: 19 ✓ · 2 ✗");
  assert.deepStrictEqual(app.state().session.missed, [0, 20]);
  const session = app.state().session;
  app.chips[0].click(); // klik na aktivní Opakování: nic se nepřestaví (AC17)
  assert.strictEqual(app.el("flashcardEmpty").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 21: 19 ✓ · 2 ✗");
  assert.strictEqual(app.state().session, session);
  app.chips[1].click(); // Všechny karty
  app.chips[0].click(); // zpět do Opakování = nové otevření
  // Prázdný balíček bez hodnocení: prázdný stav bez shrnutí.
  assert.strictEqual(app.el("flashcardEmpty").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").hidden, true);
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [] });
});

test("klik na aktivní čip uprostřed dávky balíček nepřestaví a sezení nechá (AC17)", () => {
  const app = makeApp({ dueWords: 3 });
  app.rate(false);
  const before = app.state();
  const count = app.el("flashcardCount").textContent;
  app.chips[0].click();
  const after = app.state();
  assert.deepStrictEqual(after.order, before.order);
  assert.strictEqual(after.index, before.index);
  assert.strictEqual(after.session, before.session);
  assert.deepStrictEqual(after.session, { right: 0, wrong: 1, missed: [0] });
  assert.strictEqual(app.el("flashcardCount").textContent, count);
  // Otočená karta zůstane otočená.
  app.el("flashcard").click();
  app.chips[0].click();
  assert.strictEqual(app.el("flashcard").classList.contains("flipped"), true);
  assert.strictEqual(app.el("flashcardKnowBtn").disabled, false);
  // Dávka dokončená po kliku počítá i kartu ohodnocenou před ním (AC10).
  app.el("flashcardKnowBtn").click();
  app.flush();
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 3: 2 ✓ · 1 ✗");
});

test("prázdný stav: klik na aktivní čip shrnutí nechá a nabídne Další dávku pro dozrálé karty (AC16)", () => {
  const app = makeApp({ dueWords: 2, extraCards: 1 });
  app.rate(true);
  app.rate(false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 2: 1 ✓ · 1 ✗");
  assert.strictEqual(app.el("flashcardNextBatch").hidden, true);
  // Mezitím dozrála další karta.
  const srs = JSON.parse(app.store.get("hiragana-srs"));
  srs["語2"] = { box: 1, due: NOW - 1 };
  app.store.set("hiragana-srs", JSON.stringify(srs));
  app.chips[0].click();
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 2: 1 ✓ · 1 ✗");
  assert.strictEqual(app.el("flashcardNextBatch").hidden, false);
  assert.strictEqual(app.tabBtn.dataset.badge, "1");
  // „Další dávka“ počítá sezení dál.
  app.el("flashcardNextBatch").click();
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo 3: 2 ✓ · 1 ✗");
});

test("Všechny karty: klik na aktivní čip nezamíchá a nepřesune pozici", () => {
  const app = makeApp({ dueWords: 2, extraCards: 2 });
  app.chips[1].click();
  app.el("flashcardNext").click();
  app.flush();
  const before = app.state();
  assert.strictEqual(before.index, 1);
  app.chips[1].click();
  const after = app.state();
  assert.strictEqual(after.mode, "all");
  assert.deepStrictEqual(after.order, before.order);
  assert.strictEqual(after.index, 1);
});

test("Předchozí/Zamíchat/Další jen ve Všech kartách (U1)", () => {
  const app = makeApp({ dueWords: 2, extraCards: 1 });
  assert.strictEqual(app.el("flashcardActions").hidden, true);
  assert.strictEqual(app.el("flashcardKnowActions").hidden, false);
  app.chips[1].click();
  assert.strictEqual(app.el("flashcardActions").hidden, false);
});

test("číslo na záložce: data-badge, 99+ a aria-label s přesným počtem, při nule nic (U3)", () => {
  const app = makeApp({ dueWords: 3 });
  assert.strictEqual(app.tabBtn.dataset.badge, "3");
  assert.strictEqual(app.tabBtn.attrs["aria-label"], "Kartičky, k opakování: 3");
  assert.strictEqual(app.el("dueCount").textContent, "3");
  app.rate(true);
  assert.strictEqual(app.tabBtn.dataset.badge, "2", "po hodnocení se číslo sníží hned");
  app.rate(true);
  app.rate(true);
  assert.ok(!("badge" in app.tabBtn.dataset));
  assert.ok(!("aria-label" in app.tabBtn.attrs));

  const big = makeApp({ dueWords: 120 });
  assert.strictEqual(big.tabBtn.dataset.badge, "99+");
  assert.strictEqual(big.tabBtn.attrs["aria-label"], "Kartičky, k opakování: 120");
});

// Klik na 🔊 slova: událost s cílem uvnitř .fc-word-speak.
const speakClick = () => {
  const ev = { stopped: 0, target: { closest: (s) => (s === ".fc-word-speak" ? {} : null) }, stopPropagation() { ev.stopped++; } };
  return ev;
};

test("🔊 slova je jen na zadní straně kartičky (D1, D5)", () => {
  const app = makeApp({ dueWords: 2 });
  assert.match(app.el("flashcardBack").innerHTML, /class="speak-btn fc-word-speak" title="Přehrát slovo"/);
  assert.doesNotMatch(app.el("flashcardFront").innerHTML, /speak/);
});

test("🔊 slova přehraje slovo a kartu neotočí (D2)", () => {
  const app = makeApp({ dueWords: 2 });
  app.el("flashcard").click(); // otočit
  const spoken = app.calls.speak;
  const ev = speakClick();
  app.el("flashcardBack").fire("click", ev);
  assert.strictEqual(app.calls.speak, spoken + 1);
  assert.strictEqual(ev.stopped, 1, "klik nesmí dojít k #flashcard");
  assert.strictEqual(app.el("flashcard").classList.contains("flipped"), true);
  assert.strictEqual(app.el("flashcardKnowBtn").disabled, false);
});

test("🔊 slova během otáčení na další kartu nic nepřehraje", () => {
  const app = makeApp({ dueWords: 3 });
  app.rate(true, { keepPending: true });
  const spoken = app.calls.speak;
  app.el("flashcardBack").fire("click", speakClick());
  assert.strictEqual(app.calls.speak, spoken);
});

test("klik jinam na zadní stranu delegovaný listener ignoruje", () => {
  const app = makeApp({ dueWords: 2 });
  app.el("flashcard").click();
  const spoken = app.calls.speak;
  const ev = { stopped: 0, target: { closest: () => null }, stopPropagation() { ev.stopped++; } };
  app.el("flashcardBack").fire("click", ev);
  assert.strictEqual(app.calls.speak, spoken);
  assert.strictEqual(ev.stopped, 0);
});

test("zadní strana je inert, dokud není karta otočená", () => {
  const app = makeApp({ dueWords: 3 });
  assert.strictEqual(app.el("flashcardBack").inert, true);
  app.el("flashcard").click();
  assert.strictEqual(app.el("flashcardBack").inert, false);
  app.el("flashcardKnowBtn").click(); // karta se otáčí zpět
  assert.strictEqual(app.el("flashcardBack").inert, true);
  app.flush();
  assert.strictEqual(app.el("flashcardBack").inert, true);
  app.el("flashcard").click();
  app.el("flashcard").click(); // otočit zpět na přední stranu
  assert.strictEqual(app.el("flashcardBack").inert, true);
});
