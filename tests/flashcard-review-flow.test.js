"use strict";
// Tok Kartiček se shrnutím opakování a číslem na záložce (U1–U3) nad SKUTEČNÝM
// blokem „Flashcards“ z app.js (od komentáře po první buildFlashcardDeck()).
// DOM je falešný, časovače se pouštějí ručně, localStorage i sessionStorage jsou
// mapy v paměti, čas (Date) se posouvá ručně přes `clock`.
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

// Kdo má fokus (focus/blur falešných prvků), makeApp ho nuluje.
const focusState = { active: null, opts: null, blurred: [] };

// Falešný prvek: jen to, co blok Kartiček používá.
function makeEl(id = "") {
  const classes = new Set();
  const listeners = {};
  const el = {
    id, hidden: false, disabled: false, textContent: "", innerHTML: "", dataset: {}, attrs: {},
    children: [],
    parentElement: { hidden: false, dataset: {} },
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
    focus: (opts) => { focusState.active = el; focusState.opts = opts; },
    blur: () => {
      focusState.blurred.push(el.id);
      if (focusState.active === el) focusState.active = null;
    },
  };
  return el;
}
const nodeText = (n) => (typeof n === "string" ? n : n.text !== undefined ? n.text : n.textContent);
const childrenText = (el) => el.children.map(nodeText).join("");

const NOW = 1_700_000_000_000;
const HOUR = 3_600_000;
// Místní den v testu (stejně jako localDateKey v app.js, nikdy toISOString).
const dayOf = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// Jen počty, chybná a opravená slova sezení (bez dne a příznaku uzavření).
const counts = (s) => ({ right: s.right, wrong: s.wrong, missed: s.missed, fixed: s.fixed });
const card = (word, czech) => ({ segments: [{ t: word }], romaji: word, english: czech + " (en)", czech });

// `store` a `sessionStore` předané zvenku = nová instance appky nad stejnými daty
// (reload po přepnutí jazyka); `clock` = sdílený posuvný čas.
function makeApp({ dueWords = 3, extraCards = 0, store = null, sessionStore = new Map(), clock = { now: NOW } } = {}) {
  Object.assign(focusState, { active: null, opts: null, blurred: [] });
  const cards = [];
  for (let i = 0; i < dueWords + extraCards; i++) cards.push(card("語" + i, "slovo" + i));
  if (!store) {
    const srs = {};
    // Splatná slova: starší první, aby pořadí balíčku bylo dané.
    for (let i = 0; i < dueWords; i++) srs["語" + i] = { box: 1, due: NOW - 1000 * (dueWords - i) };
    store = new Map([["hiragana-srs", JSON.stringify(srs)]]);
  }
  const mkStorage = (map) => ({
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  });
  const localStorage = mkStorage(store);
  const sessionStorage = mkStorage(sessionStore);
  const warnings = [];
  const console = { warn: (...args) => { warnings.push(args); } };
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
        if (["flashcardSummary", "flashcardSummarySpoken", "flashcardMissed", "flashcardFixed", "flashcardSession", "flashcardEmpty", "flashcardNextBatch", "flashcardGoWord"].includes(id)) els[id].hidden = true;
      }
      return els[id];
    },
    querySelector: (sel) => {
      // Záložku Kartičky hledá jen refreshDueCount: počet dotazů = počet obnov.
      if (sel === '.tab-btn[data-group="flashcards"]') { calls.dueRefresh++; return tabBtn; }
      throw new Error("Nečekaný selektor: " + sel);
    },
    querySelectorAll: (sel) => {
      if (sel === "#flashcardModeChips .chip") return chips;
      throw new Error("Nečekaný selektor: " + sel);
    },
    createTextNode: (text) => ({ text }),
    createElement: () => makeEl(),
  };
  const timers = new Map();
  let timerId = 0;
  const setTimeout = (fn, ms) => { timers.set(++timerId, { fn, ms, at: clock.now + ms }); return timerId; };
  const clearTimeout = (id) => { timers.delete(id); };
  const runTimer = ([id, timer]) => { timers.delete(id); timer.fn(); };
  // Dokončí výměnu karty bez posunu hodin; dlouhé časovače (zmizení potvrzení) nechá čekat.
  const flush = () => {
    for (let next; (next = [...timers].find(([, x]) => x.ms < 1000));) runTimer(next);
  };
  // Posune hodiny a cestou spustí všechny dozrálé časovače v pořadí času.
  const advance = (ms) => {
    const end = clock.now + ms;
    for (;;) {
      const next = [...timers].filter(([, x]) => x.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      clock.now = Math.max(clock.now, next[1].at);
      runTimer(next);
    }
    clock.now = end;
  };
  // new Date() i Date.now() jdou podle posuvného času.
  const Date = class extends globalThis.Date {
    constructor(...a) { super(...(a.length ? a : [clock.now])); }
    static now() { return clock.now; }
  };
  const calls = { showTab: [], speak: 0, dueRefresh: 0 };
  const FLASHCARDS = cards;
  const PARTICLE_GLOSS = {};
  const speak = () => { calls.speak++; };
  const showTab = (id) => { calls.showTab.push(id); };
  const shuffle = (a) => a.slice();
  const longTermCardCount = () => 0;
  const box = {};
  eval(
    i18nSrc + "\n" +
    [
      constSrc("SRS_KEY"), constSrc("SRS_INTERVALS_MS"), constSrc("SRS_MAX_BOX"), constSrc("REVIEW_BATCH"),
      constSrc("REVIEW_PAUSE_MS"),
      constSrc("KANA_STATS_KEY"), constSrc("ACTIVITY_KEY"),
      ...["loadKanaStats", "saveKanaStats", "updateKanaStat", "loadActivity", "addActivity", "recordActivity",
        "undoStep", "srsUndoMatches", "applyUndo", "deckAfterUndo", "undoStoredStep", "refreshDueOnTick",
        "loadSrs", "saveSrs", "scheduleSrs", "dueIndicesFrom", "dueCardIndices", "introducedCount",
        "nextDueTime", "firstUnintroducedIndex", "formatInterval", "segmentsToPlainText", "segmentsToHtml",
        "emptyReviewSession", "recordReviewAnswer", "dueBadgeText", "localDateKey", "continuesReviewSession",
        "serializeReviewSession", "parseReviewSession", "formatClockTime", "reviewSessionStart",
        "restoresReviewSummary", "reviewPauseElapsed", "widestText"].map(fnSrc),
      flashcardBlock,
    ].join("\n") +
    "\n; box.state = () => ({ mode: flashcardMode, order: flashcardOrder.slice(), index: flashcardIndex, session: reviewSession, pending: flashcardSwapPending, flipped: flashcardFlipped, revealed: flashcardRevealed, undo: flashcardUndo });" +
    "\n; box.refreshDueCount = refreshDueCount;" +
    "\n; box.save = saveReviewSessionForReload; box.take = takeSavedReviewSession;" +
    " box.restore = restoreReviewSession; box.build = buildFlashcardDeck;" +
    " box.refreshOpenDeck = refreshOpenDeck; box.tick = refreshDueOnTick;"
  );
  const el = (id) => document.getElementById(id);
  // Otočit kartu a ohodnotit; animace se dokončí (časovač), pokud ne `keepPending`.
  const rate = (correct, { keepPending = false } = {}) => {
    el("flashcard").click();
    (correct ? el("flashcardKnowBtn") : el("flashcardDontKnow")).click();
    if (!keepPending) flush();
  };
  return {
    el, tabBtn, chips, store, sessionStore, sessionStorage, clock, warnings, flush, advance, rate, calls, cards,
    state: box.state, refreshDueCount: box.refreshDueCount,
    save: box.save, take: box.take, restore: box.restore, build: box.build,
    refreshOpenDeck: box.refreshOpenDeck, tick: box.tick,
  };
}

test("Opakování: po vyčerpání balíčku shrnutí ✓/✗ a chybná slova (U2)", () => {
  const app = makeApp({ dueWords: 3 });
  assert.deepStrictEqual(app.state().order, [0, 1, 2]);
  app.rate(true);
  app.rate(false);
  app.rate(false);
  assert.strictEqual(app.state().order.length, 0);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 3 odpovědi: 1\u00a0✓ · 2\u00a0✗");
  assert.strictEqual(app.el("flashcardMissed").hidden, false);
  assert.strictEqual(childrenText(app.el("flashcardMissed")), "Ještě neumíš: 語1 slovo1 · 語2 slovo2");
  // Shrnutí se staví přes DOM uzly, ne přes innerHTML.
  assert.strictEqual(app.el("flashcardMissed").innerHTML, "");
});

test("Opakování: bez chyb se seznam chybných slov nezobrazí", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(true);
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 2\u00a0✓ · 0\u00a0✗");
  assert.strictEqual(app.el("flashcardMissed").hidden, true);
  assert.strictEqual(app.el("flashcardFixed").hidden, true, "bez ✗ ani Opraveno (AC11 opravených slov)");
});

test("dvojklik na ✓ během otočení zpět se nezapočítá dvakrát", () => {
  const app = makeApp({ dueWords: 3 });
  app.rate(true, { keepPending: true });
  app.el("flashcardKnowBtn").click(); // druhý klik, karta se ještě otáčí
  app.el("flashcardDontKnow").click();
  app.flush();
  assert.deepStrictEqual(app.state().session, { right: 1, wrong: 0, missed: [], fixed: [], misses: {}, day: dayOf(NOW), started: NOW, closed: false });
  assert.strictEqual(app.state().order.length, 2);
});

test("Všechny karty: hodnocení se do shrnutí nepočítá, po návratu do Opakování sezení pokračuje", () => {
  const app = makeApp({ dueWords: 2, extraCards: 2 });
  app.rate(false); // v Opakování
  assert.strictEqual(app.state().session.wrong, 1);
  app.chips[1].click(); // Všechny karty
  assert.strictEqual(app.state().mode, "all");
  assert.deepStrictEqual(counts(app.state().session), { right: 0, wrong: 1, missed: [0], fixed: [] });
  // Ohodnotit karty mimo opakování (語2, 語3), aby 語1 zůstalo splatné.
  app.el("flashcardNext").click();
  app.el("flashcardNext").click();
  app.flush();
  app.rate(false);
  app.rate(true);
  assert.deepStrictEqual(counts(app.state().session), { right: 0, wrong: 1, missed: [0], fixed: [] });
  assert.strictEqual(app.el("flashcardSummary").hidden, true);
  assert.strictEqual(app.el("flashcardEmpty").hidden, true);
  app.chips[0].click(); // zpět do Opakování
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 1, missed: [0], fixed: [], misses: { 0: 1 }, day: dayOf(NOW), started: NOW, closed: false });
  assert.deepStrictEqual(app.state().order, [1], "balíček se postaví znovu ze splatných");
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗");
});

test("přepnutí režimu uprostřed otáčení: starý časovač nepohne novým balíčkem", () => {
  const app = makeApp({ dueWords: 3, extraCards: 1 });
  app.rate(true, { keepPending: true });
  app.chips[1].click();
  app.flush();
  assert.strictEqual(app.state().index, 0);
  assert.strictEqual(app.state().pending, false);
  // Rozpracované sezení přepnutí režimu přežije.
  assert.deepStrictEqual(counts(app.state().session), { right: 1, wrong: 0, missed: [], fixed: [] });
});

test("Další dávka počítá dál, klik na aktivní režim shrnutí nechá, změna režimu po shrnutí ho vynuluje", () => {
  const app = makeApp({ dueWords: 21 });
  assert.strictEqual(app.state().order.length, 20);
  for (let i = 0; i < 20; i++) app.rate(i !== 0);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 20 odpovědí: 19\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(app.state().session.closed, true, "zobrazené shrnutí sezení uzavře");
  assert.strictEqual(app.el("flashcardNextBatch").hidden, false);
  app.el("flashcardNextBatch").click();
  assert.strictEqual(app.state().session.closed, false, "Další dávka sezení znovu otevře");
  // Shrnutí je uvnitř prázdného stavu, ten se během dávky skryje celý.
  assert.strictEqual(app.el("flashcardEmpty").hidden, true);
  assert.strictEqual(app.state().order.length, 1);
  app.rate(false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 21 odpovědí: 19\u00a0✓ · 2\u00a0✗");
  assert.deepStrictEqual(app.state().session.missed, [0, 20]);
  assert.strictEqual(app.state().session.closed, true);
  const session = app.state().session;
  app.chips[0].click(); // klik na aktivní Opakování: nic se nepřestaví (AC17)
  assert.strictEqual(app.el("flashcardEmpty").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 21 odpovědí: 19\u00a0✓ · 2\u00a0✗");
  assert.strictEqual(app.state().session, session);
  app.chips[1].click(); // Všechny karty
  app.chips[0].click(); // zpět do Opakování = nový příchod, sezení bylo uzavřené
  // Prázdný balíček bez hodnocení: prázdný stav bez shrnutí.
  assert.strictEqual(app.el("flashcardEmpty").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").hidden, true);
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false });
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
  assert.deepStrictEqual(counts(after.session), { right: 0, wrong: 1, missed: [0], fixed: [] });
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
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 3 odpovědi: 2\u00a0✓ · 1\u00a0✗");
});

test("prázdný stav: klik na aktivní čip shrnutí nechá a nabídne Další dávku pro dozrálé karty (AC16)", () => {
  const app = makeApp({ dueWords: 2, extraCards: 1 });
  app.rate(true);
  app.rate(false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(app.el("flashcardNextBatch").hidden, true);
  // Mezitím dozrála další karta.
  const srs = JSON.parse(app.store.get("hiragana-srs"));
  srs["語2"] = { box: 1, due: NOW - 1 };
  app.store.set("hiragana-srs", JSON.stringify(srs));
  app.chips[0].click();
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(app.el("flashcardNextBatch").hidden, false);
  assert.strictEqual(app.tabBtn.dataset.badge, "1");
  // „Další dávka“ počítá sezení dál.
  app.el("flashcardNextBatch").click();
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 3 odpovědi: 2\u00a0✓ · 1\u00a0✗");
});

test("klik na aktivní čip obnoví počet k opakování právě jednou, se zobrazenou kartou i v prázdném stavu (AC9)", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(false);
  const before = app.state();
  let due = app.calls.dueRefresh;
  app.chips[0].click();
  assert.strictEqual(app.calls.dueRefresh - due, 1, "zobrazená karta");
  assert.deepStrictEqual(app.state().order, before.order);
  assert.strictEqual(app.state().session, before.session);
  // Prázdný stav se shrnutím.
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  const empty = app.state();
  due = app.calls.dueRefresh;
  app.chips[0].click();
  assert.strictEqual(app.calls.dueRefresh - due, 1, "prázdný stav");
  assert.deepStrictEqual(app.state().order, empty.order);
  assert.strictEqual(app.state().session, empty.session);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
});

test("pojistka pro showTab: renderFlashcard obnoví počet a buildFlashcardDeck vykreslí kartu", () => {
  // showTab u Kartiček refreshDueCount nevolá, spoléhá na tyto dvě vazby.
  assert.match(fnSrc("renderFlashcard"), /^function renderFlashcard\(\) \{\n  refreshDueCount\(\);/);
  assert.match(fnSrc("buildFlashcardDeck"), /\n  renderFlashcard\(\);\n\}$/);
  assert.match(fnSrc("refreshOpenDeck"), /renderFlashcard\(\)[\s\S]*refreshDueCount\(\)/);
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

// --- Sezení se tiše neztratí (t-d9119567, docs/specs/karticky-shrnuti-sezeni.md) ---
// buildFlashcardDeck() bez parametrů = nový příchod (z jiného panelu přes showTab).

const setSrs = (app, word, entry) => {
  const srs = JSON.parse(app.store.get("hiragana-srs"));
  srs[word] = entry;
  app.store.set("hiragana-srs", JSON.stringify(srs));
};

test("návrat do Kartiček: sezení pokračuje, balíček se postaví znovu ze splatných", () => {
  const app = makeApp({ dueWords: 4, extraCards: 1 });
  app.rate(true);
  app.rate(false);
  assert.deepStrictEqual(app.state().order, [2, 3]);
  // Mezitím ve Slově dne přibylo splatné slovo.
  setSrs(app, "語4", { box: 0, due: NOW - 1 });
  app.build();
  assert.deepStrictEqual(app.state().session, { right: 1, wrong: 1, missed: [1], fixed: [], misses: { 1: 1 }, day: dayOf(NOW), started: NOW, closed: false });
  assert.deepStrictEqual(app.state().order, [2, 3, 4]);
  app.rate(true);
  app.rate(true);
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 5 odpovědí: 4\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(childrenText(app.el("flashcardMissed")), "Ještě neumíš: 語1\u00a0slovo1");
});

test("uzavřené sezení: nový příchod začne od nuly a shrnutí skryje", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(true);
  app.rate(false);
  assert.strictEqual(app.state().session.closed, true);
  app.build();
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false });
  assert.strictEqual(app.el("flashcardSummary").hidden, true);
});

test("nový den: rozpracované sezení se při novém příchodu vynuluje", () => {
  // Pauza je kratší než 2 hodiny, rozhoduje jen den.
  const clock = { now: at(23, 40) };
  const app = makeApp({ dueWords: 3, clock });
  app.rate(false);
  clock.now = at(0, 15, 1);
  app.build();
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false });
  // I přepnutím režimu tam a zpět.
  const app2 = makeApp({ dueWords: 3, extraCards: 1, clock: { now: at(23, 40) } });
  app2.rate(false);
  app2.clock.now = at(0, 15, 1);
  app2.chips[1].click();
  app2.chips[0].click();
  assert.deepStrictEqual(counts(app2.state().session), { right: 0, wrong: 0, missed: [], fixed: [] });
});

test("půlnoc bez odchodu: počty pokračují a den sezení zůstane", () => {
  const clock = { now: at(23, 50) };
  const app = makeApp({ dueWords: 3, clock });
  app.rate(false);
  clock.now = at(0, 10, 1);
  app.rate(true);
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 3 odpovědi: 2\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(app.state().session.day, dayOf(at(23, 50)));
});

test("rozpracované sezení a po návratu nic splatného: shrnutí se ukáže a sezení se uzavře", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(false);
  // Kvíz mezitím 語1 přeplánoval.
  setSrs(app, "語1", { box: 2, due: NOW + HOUR });
  app.build();
  assert.strictEqual(app.el("flashcardEmpty").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 1 odpověď: 0\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(app.state().session.closed, true);
});

test("přepnutí jazyka: rozpracované sezení má po reloadu stejné počty a chybná slova, klíč se smaže", () => {
  const first = makeApp({ dueWords: 4 });
  first.rate(true);
  first.rate(false);
  first.save();
  assert.ok(first.sessionStore.has("hiragana-review-session"));
  assert.deepStrictEqual(JSON.parse(first.sessionStore.get("hiragana-review-session")).missed, ["語1"]);
  first.store.set("hiragana-lang", "en");
  const second = makeApp({ dueWords: 4, store: first.store, sessionStore: first.sessionStore });
  second.restore(second.take(), false);
  assert.strictEqual(second.sessionStore.has("hiragana-review-session"), false);
  second.build(); // showTab("flashcards") po startu
  assert.deepStrictEqual(second.state().session, { right: 1, wrong: 1, missed: [1], fixed: [], misses: { 1: 1 }, day: dayOf(NOW), started: NOW, closed: false });
  assert.deepStrictEqual(second.state().order, [2, 3]);
  second.rate(true);
  second.rate(true);
  assert.strictEqual(second.el("flashcardSummary").textContent, "Done, 4 answers: 3\u00a0✓ · 1\u00a0✗");
  // Další běžný reload už nic neobnoví.
  const third = makeApp({ dueWords: 4, store: first.store, sessionStore: first.sessionStore });
  assert.deepStrictEqual(third.take(), { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false });
});

test("přepnutí jazyka: zobrazené shrnutí se ukáže znovu v novém jazyce, Další dávka podle splatnosti", () => {
  const first = makeApp({ dueWords: 2, extraCards: 1 });
  first.rate(true);
  first.rate(false);
  assert.strictEqual(first.state().session.closed, true);
  setSrs(first, "語2", { box: 1, due: NOW - 1 }); // dozrálá karta
  first.save();
  first.store.set("hiragana-lang", "en");
  const second = makeApp({ dueWords: 2, extraCards: 1, store: first.store, sessionStore: first.sessionStore });
  const saved = second.take();
  second.restore(saved, false);
  second.build(); // showTab("flashcards") uzavřené sezení vynuluje…
  second.restore(saved, true); // …a start ho vrátí se shrnutím
  assert.deepStrictEqual(second.state().order, []);
  assert.strictEqual(second.el("flashcardEmpty").hidden, false);
  assert.strictEqual(second.el("flashcardSummary").textContent, "Done, 2 answers: 1\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(childrenText(second.el("flashcardMissed")), "Not yet: 語1\u00a0slovo1 (en)");
  assert.strictEqual(second.el("flashcardNextBatch").hidden, false);
  assert.strictEqual(second.state().session.closed, true);
  // „Další dávka“ počítá dál.
  second.el("flashcardNextBatch").click();
  second.rate(true);
  assert.strictEqual(second.el("flashcardSummary").textContent, "Done, 3 answers: 2\u00a0✓ · 1\u00a0✗");
});

test("přepnutí jazyka: bez nového splatného shrnutí bez Další dávky", () => {
  const first = makeApp({ dueWords: 2 });
  first.rate(true);
  first.rate(true);
  first.save();
  const second = makeApp({ dueWords: 2, store: first.store, sessionStore: first.sessionStore });
  second.restore(second.take(), true);
  assert.strictEqual(second.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 2\u00a0✓ · 0\u00a0✗");
  assert.strictEqual(second.el("flashcardNextBatch").hidden, true);
});

test("přepnutí jazyka bez hodnocení nic neuloží", () => {
  const app = makeApp({ dueWords: 2, extraCards: 1 });
  app.save();
  app.chips[1].click();
  app.rate(true); // Všechny karty se nepočítají
  app.save();
  assert.strictEqual(app.sessionStore.size, 0);
});

test("selhání zápisu sezení: bez výjimky, jen varování", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(false);
  app.sessionStorage.setItem = () => { throw new Error("QuotaExceededError"); };
  assert.doesNotThrow(() => app.save());
  assert.strictEqual(app.warnings.length, 1);
});

test("poškozené uložené sezení: prázdné sezení a klíč smazaný", () => {
  for (const raw of ["{", "[]", "null", '{"v":1,"right":-1}', JSON.stringify({ v: 1, day: "x", right: 1, wrong: 0, missed: [], closed: false })]) {
    const sessionStore = new Map([["hiragana-review-session", raw]]);
    const app = makeApp({ dueWords: 2, sessionStore });
    let saved;
    assert.doesNotThrow(() => { saved = app.take(); }, raw);
    assert.deepStrictEqual(saved, { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false }, raw);
    assert.strictEqual(sessionStore.has("hiragana-review-session"), false, raw);
  }
});

test("uložené slovo, které v kartách není, se vynechá a počty zůstanou", () => {
  const raw = JSON.stringify({ v: 1, day: dayOf(NOW), right: 2, wrong: 2, missed: ["語1", "消えた"], closed: false });
  const app = makeApp({ dueWords: 3, sessionStore: new Map([["hiragana-review-session", raw]]) });
  assert.deepStrictEqual(app.take(), { right: 2, wrong: 2, missed: [1], fixed: [], misses: { 1: 1 }, day: dayOf(NOW), started: null, closed: false });
});

// --- Sezení je vidět, že pokračuje (t-68b512d0, docs/specs/sezeni-opakovani-pokracuje.md) ---
// Čas nastavený konstruktorem v místním čase, takže texty „H:MM“ nezávisí na pásmu stroje.

const at = (h, m, dayOffset = 0) => new Date(2026, 11, 10 + dayOffset, h, m).getTime();
const sessionLine = (app) => (app.el("flashcardSession").hidden ? null : app.el("flashcardSession").textContent);

test("řádek sezení: skrytý bez hodnocení, po prvním hodnocení hned s časem (AC2, AC3)", () => {
  const clock = { now: at(9, 40) };
  const app = makeApp({ dueWords: 3, clock });
  assert.strictEqual(sessionLine(app), null);
  app.rate(false, { keepPending: true }); // ještě během otáčení
  assert.strictEqual(sessionLine(app), "Sezení od 9:40");
  clock.now = at(9, 55);
  app.flush();
  app.rate(true);
  assert.strictEqual(sessionLine(app), "Sezení od 9:40", "další hodnocení začátek nemění");
});

test("řádek sezení u karty i ve shrnutí, přes nový příchod a přepnutí režimu (AC1, AC4, AC8)", () => {
  const clock = { now: at(8, 15) };
  const app = makeApp({ dueWords: 3, extraCards: 1, clock });
  app.rate(true);
  clock.now = at(8, 40);
  app.build(); // odchod do jiného panelu a návrat
  assert.strictEqual(sessionLine(app), "Sezení od 8:15");
  app.chips[1].click(); // Všechny karty
  assert.strictEqual(sessionLine(app), null, "ve Všech kartách řádek není");
  app.rate(true); // hodnocení ve Všech kartách řádek neukáže
  assert.strictEqual(sessionLine(app), null);
  app.chips[0].click();
  assert.strictEqual(sessionLine(app), "Sezení od 8:15");
  while (app.state().order.length) app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(sessionLine(app), "Sezení od 8:15", "i ve shrnutí");
});

test("řádek sezení: po uzavřeném sezení nový příchod skryje řádek, nové hodnocení ukáže nový čas (AC5)", () => {
  const clock = { now: at(8, 15) };
  const app = makeApp({ dueWords: 2, clock });
  app.rate(true);
  app.rate(true);
  assert.strictEqual(app.state().session.closed, true);
  setSrs(app, "語0", { box: 0, due: at(8, 0) });
  clock.now = at(10, 5);
  app.build();
  assert.strictEqual(sessionLine(app), null);
  app.rate(false);
  assert.strictEqual(sessionLine(app), "Sezení od 10:05");
});

test("řádek sezení: Další dávka sezení i začátek drží (AC6)", () => {
  const clock = { now: at(8, 15) };
  const app = makeApp({ dueWords: 21, clock });
  for (let i = 0; i < 20; i++) app.rate(true);
  clock.now = at(8, 30);
  app.el("flashcardNextBatch").click();
  assert.strictEqual(sessionLine(app), "Sezení od 8:15");
});

test("řádek sezení přes půlnoc bez odchodu ukazuje začátek bez data (AC9)", () => {
  const clock = { now: at(23, 50) };
  const app = makeApp({ dueWords: 3, clock });
  app.rate(true);
  clock.now = at(0, 10, 1);
  app.rate(false);
  assert.strictEqual(sessionLine(app), "Sezení od 23:50");
});

test("Ještě neumíš: ✓ v Opakování slovo odebere, ✓ ve Všech kartách ne (AC11, AC14, AC15)", () => {
  const app = makeApp({ dueWords: 2, extraCards: 1 });
  app.rate(false); // 語0 ✗
  app.chips[1].click(); // Všechny karty: 語0 je první
  app.rate(true);
  assert.deepStrictEqual(app.state().session.missed, [0], "Všechny karty sezení nemění");
  assert.deepStrictEqual(app.state().session.fixed, [], "ani mezi opravené nepřesune");
  app.chips[0].click();
  setSrs(app, "語0", { box: 0, due: NOW - 5000 }); // 語0 znovu splatné, před 語1
  app.build();
  assert.deepStrictEqual(app.state().order, [0, 1]);
  app.rate(true); // 語0 ✓
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 3 odpovědi: 2\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(app.el("flashcardMissed").hidden, true);
  assert.strictEqual(childrenText(app.el("flashcardFixed")), "Opraveno: 語0\u00a0slovo0");
});

test("přepnutí jazyka: rozpracované sezení nese začátek přes reload (AC7)", () => {
  const clock = { now: at(8, 15) };
  const first = makeApp({ dueWords: 3, clock });
  first.rate(false);
  clock.now = at(8, 20);
  first.save();
  assert.strictEqual(JSON.parse(first.sessionStore.get("hiragana-review-session")).started, at(8, 15));
  first.store.set("hiragana-lang", "en");
  const second = makeApp({ dueWords: 3, store: first.store, sessionStore: first.sessionStore, clock });
  second.restore(second.take(), false);
  second.build();
  assert.strictEqual(sessionLine(second), "Session since 8:15");
});

test("přepnutí jazyka ve stejný den: shrnutí i řádek sezení se vrátí (AC18)", () => {
  const clock = { now: at(8, 15) };
  const first = makeApp({ dueWords: 2, clock });
  first.rate(true);
  first.rate(false);
  first.save();
  first.store.set("hiragana-lang", "en");
  clock.now = at(21, 0);
  const second = makeApp({ dueWords: 2, store: first.store, sessionStore: first.sessionStore, clock });
  const saved = second.take();
  second.restore(saved, false);
  second.build();
  second.restore(saved, true);
  assert.strictEqual(second.el("flashcardSummary").textContent, "Done, 2 answers: 1\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(sessionLine(second), "Session since 8:15");
});

test("přepnutí jazyka další den: včerejší shrnutí se neukáže, Kartičky začnou znovu (AC17)", () => {
  const clock = { now: at(23, 40) };
  const first = makeApp({ dueWords: 2, extraCards: 1, clock });
  first.rate(true);
  first.rate(false);
  assert.strictEqual(first.state().session.closed, true);
  setSrs(first, "語2", { box: 1, due: NOW - 1 }); // splatná karta pro nový balíček
  first.save();
  clock.now = at(0, 15, 1);
  const second = makeApp({ dueWords: 2, extraCards: 1, store: first.store, sessionStore: first.sessionStore, clock });
  const saved = second.take();
  second.restore(saved, false);
  second.build();
  second.restore(saved, true);
  // 語1 (✗ před půlnocí) dozrálo po 10 minutách.
  assert.deepStrictEqual(second.state().order, [2, 1], "balíček ze splatných");
  assert.deepStrictEqual(counts(second.state().session), { right: 0, wrong: 0, missed: [], fixed: [] });
  assert.strictEqual(second.el("flashcardEmpty").hidden, true);
  assert.strictEqual(second.el("flashcardSummary").hidden, true);
  assert.strictEqual(sessionLine(second), null);
  // Další hodnocení se nepřičte k včerejšímu sezení.
  second.rate(true);
  assert.strictEqual(sessionLine(second), "Sezení od 0:15");
  second.rate(true);
  assert.strictEqual(second.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 2\u00a0✓ · 0\u00a0✗");
});

test("přepnutí jazyka další den: rozpracované sezení začne od nuly (AC19)", () => {
  const clock = { now: at(23, 40) };
  const first = makeApp({ dueWords: 3, clock });
  first.rate(false);
  first.save();
  clock.now = at(0, 15, 1);
  const second = makeApp({ dueWords: 3, store: first.store, sessionStore: first.sessionStore, clock });
  const saved = second.take();
  second.restore(saved, false);
  second.build();
  assert.deepStrictEqual(counts(second.state().session), { right: 0, wrong: 0, missed: [], fixed: [] });
  assert.strictEqual(sessionLine(second), null);
});

// --- Vrátit hodnocení (t-4aa38ea4, docs/specs/uz-znam-vratit.md) ---

const PROGRESS = ["hiragana-srs", "hiragana-kana-stats", "hiragana-activity"];
// Chybějící klíč = prázdný objekt: vrácení zapíše "{}" (záznam slova chybí, nový klíč nevzniká).
const snapshot = (app) => PROGRESS.map((k) => (app.store.has(k) ? app.store.get(k) : "{}"));
const undoBtn = (app) => app.el("flashcardUndo");
// Celý řádek: hláška po ✓/✗, nebo výsledek Vrátit (live region); plný je nejvýš jeden.
const statusText = (app) => app.el("srsHintStatus").textContent;
const hintText = (app) => app.el("srsHintText").textContent + statusText(app);

test("Vrátit v Opakování: data řetězcově jako před ✓, karta zpět otočená, sezení předchozí (AC10–AC15, AC18)", () => {
  const app = makeApp({ dueWords: 3 });
  app.rate(false); // 語0 ✗
  assert.strictEqual(undoBtn(app).hidden, false, "Vrátit je vidět po hodnocení");
  const before = snapshot(app);
  const sessionBefore = app.state().session;
  const badgeBefore = app.tabBtn.dataset.badge;
  const countBefore = app.el("flashcardCount").textContent;
  app.rate(true); // 語1 ✓
  assert.match(hintText(app), /^✓ 語1 — /);
  assert.strictEqual(undoBtn(app).hidden, false);
  assert.deepStrictEqual(app.state().order, [2]);
  undoBtn(app).click();
  assert.deepStrictEqual(snapshot(app), before);
  assert.deepStrictEqual(app.state().order, [1, 2]);
  assert.strictEqual(app.state().index, 0);
  assert.strictEqual(app.state().flipped, true);
  assert.strictEqual(app.state().revealed, true);
  assert.strictEqual(app.el("flashcard").classList.contains("flipped"), true);
  assert.strictEqual(app.el("flashcardBack").inert, false);
  assert.strictEqual(app.el("flashcardKnowBtn").disabled, false);
  assert.strictEqual(app.el("flashcardDontKnow").disabled, false);
  assert.strictEqual(app.state().session, sessionBefore);
  assert.strictEqual(app.el("flashcardCount").textContent, countBefore);
  assert.strictEqual(app.tabBtn.dataset.badge, badgeBefore);
  assert.strictEqual(app.el("dueCount").textContent, badgeBefore);
  assert.strictEqual(statusText(app), "Vráceno: 語1");
  assert.strictEqual(app.el("srsHintText").textContent, "", "hláška po ✓ zmizí");
  assert.strictEqual(undoBtn(app).hidden, true);
  assert.strictEqual(app.state().undo, null);
  // Fokus je na vrácené kartě a stránka se neposune (AC15 zkratky Vrátit).
  assert.strictEqual(focusState.active, app.el("flashcard"));
  assert.deepStrictEqual(focusState.opts, { preventScroll: true });
  // Karta jde hned ohodnotit znovu (bez otočení).
  app.el("flashcardDontKnow").click();
  app.flush();
  assert.deepStrictEqual(counts(app.state().session), { right: 0, wrong: 2, missed: [0, 1], fixed: [] });
});

test("Vrátit první hodnocení sezení: řádek Sezení od zmizí, started null (AC14)", () => {
  const app = makeApp({ dueWords: 2 });
  const before = snapshot(app);
  app.rate(true);
  assert.strictEqual(app.el("flashcardSession").hidden, false);
  undoBtn(app).click();
  assert.strictEqual(app.el("flashcardSession").hidden, true);
  assert.deepStrictEqual(app.state().session, { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false });
  assert.deepStrictEqual(snapshot(app), before, "statistika i aktivita bez záznamu znovu chybí");
  assert.deepStrictEqual(JSON.parse(app.store.get("hiragana-kana-stats")), {});
  assert.deepStrictEqual(JSON.parse(app.store.get("hiragana-activity")), {});
});

test("Vrátit ✓, které vyřadilo slovo z Ještě neumíš: slovo je v seznamu zpět (AC14)", () => {
  const app = makeApp({ dueWords: 2, extraCards: 1 });
  app.rate(false); // 語0 ✗
  setSrs(app, "語0", { box: 0, due: NOW - 5000 }); // znovu splatné
  app.build();
  assert.deepStrictEqual(app.state().order, [0, 1]);
  app.rate(true); // 語0 ✓ → z missed pryč, mezi opravené
  assert.deepStrictEqual(app.state().session.missed, []);
  assert.deepStrictEqual(app.state().session.fixed, [0]);
  undoBtn(app).click();
  assert.deepStrictEqual(app.state().session.missed, [0]);
  assert.deepStrictEqual(app.state().session.fixed, []);
  assert.deepStrictEqual(app.state().order, [0, 1]);
});

test("Vrátit u poslední karty: shrnutí zmizí, sezení zase otevřené, karta zpět (AC16)", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(true);
  app.rate(false);
  assert.strictEqual(app.el("flashcardEmpty").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.state().session.closed, true);
  assert.strictEqual(undoBtn(app).hidden, false, "Vrátit je vidět i u shrnutí");
  undoBtn(app).click();
  assert.strictEqual(app.state().session.closed, false);
  assert.deepStrictEqual(counts(app.state().session), { right: 1, wrong: 0, missed: [], fixed: [] });
  assert.deepStrictEqual(app.state().order, [1]);
  assert.strictEqual(app.el("flashcardEmpty").hidden, true);
  assert.strictEqual(app.el("flashcardKnowActions").hidden, false);
  assert.strictEqual(app.el("flashcardCount").textContent, "1 / 1");
  assert.strictEqual(app.state().flipped, true);
  assert.strictEqual(focusState.active, app.el("flashcard"), "fokus na kartě i po shrnutí");
});

test("Vrátit ve Všech kartách před dokončením výměny: ukáže ohodnocenou kartu, pozdější flush nepohne (AC17)", () => {
  const app = makeApp({ dueWords: 1, extraCards: 3 });
  app.chips[1].click();
  const before = snapshot(app);
  const session = app.state().session;
  app.rate(true, { keepPending: true }); // 語0 ✓, výměna na 語1 čeká
  assert.strictEqual(app.state().pending, true);
  undoBtn(app).click();
  assert.strictEqual(app.state().pending, false);
  assert.strictEqual(app.state().index, 0);
  app.flush();
  assert.strictEqual(app.state().index, 0, "starý časovač index nepohne");
  assert.strictEqual(app.state().flipped, true);
  assert.deepStrictEqual(snapshot(app), before);
  assert.strictEqual(app.state().session, session, "Všechny karty sezení nemění");
});

test("Vrátit ve Všech kartách po Další/Předchozí: ukáže ohodnocenou kartu (AC22)", () => {
  const app = makeApp({ dueWords: 1, extraCards: 3 });
  app.chips[1].click();
  app.rate(false); // 語0 ✗ → index 1
  app.el("flashcardNext").click();
  app.flush();
  assert.strictEqual(app.state().index, 2);
  undoBtn(app).click();
  assert.strictEqual(app.state().index, 0);
  assert.deepStrictEqual(app.state().order, [0, 1, 2, 3]);
  assert.strictEqual(app.state().flipped, true);
  assert.strictEqual(app.store.get("hiragana-srs"), JSON.stringify({ "語0": { box: 1, due: NOW - 1000 } }));
});

test("nové hodnocení přepíše snímek, vrátí se jen poslední (AC19)", () => {
  const app = makeApp({ dueWords: 3 });
  app.rate(true); // 語0
  const afterFirst = snapshot(app);
  app.rate(false); // 語1
  undoBtn(app).click();
  assert.deepStrictEqual(snapshot(app), afterFirst);
  assert.deepStrictEqual(app.state().order, [1, 2]);
  assert.strictEqual(undoBtn(app).hidden, true);
  undoBtn(app).click(); // druhý klik (dvojklik) nic
  assert.deepStrictEqual(snapshot(app), afterFirst);
  assert.deepStrictEqual(app.state().order, [1, 2]);
});

test("přestavění balíčku (režim, Další dávka, nový příchod) snímek smaže (AC20)", () => {
  const app = makeApp({ dueWords: 3, extraCards: 1 });
  app.rate(true);
  app.build();
  assert.strictEqual(app.state().undo, null);
  assert.strictEqual(undoBtn(app).hidden, true);
  assert.strictEqual(hintText(app), "");
  app.rate(true);
  app.chips[1].click();
  assert.strictEqual(app.state().undo, null);
  assert.strictEqual(undoBtn(app).hidden, true);
  const big = makeApp({ dueWords: 21 });
  for (let i = 0; i < 20; i++) big.rate(true);
  assert.strictEqual(undoBtn(big).hidden, false);
  big.el("flashcardNextBatch").click();
  assert.strictEqual(big.state().undo, null);
  assert.strictEqual(undoBtn(big).hidden, true);
});

test("obnova bez přestavění (aktivní čip, refreshOpenDeck, tik) snímek nechá (AC21)", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(true);
  app.chips[0].click();
  app.refreshOpenDeck();
  assert.strictEqual(undoBtn(app).hidden, false);
  app.rate(true); // prázdný stav se shrnutím
  app.el("flashcards").classList.add("active");
  app.tick();
  app.chips[0].click();
  assert.strictEqual(undoBtn(app).hidden, false);
  assert.match(hintText(app), /^✓ 語1/);
  undoBtn(app).click();
  assert.deepStrictEqual(app.state().order, [1]);
});

test("změna jinde: vrácení nic nezapíše, Vrátit zmizí, karta zůstane mimo balíček (AC25)", () => {
  const app = makeApp({ dueWords: 3 });
  app.rate(true); // 語0
  setSrs(app, "語0", { box: 5, due: NOW + HOUR }); // druhá záložka přeplánovala
  const changed = snapshot(app);
  const session = app.state().session;
  undoBtn(app).click();
  assert.deepStrictEqual(snapshot(app), changed);
  assert.strictEqual(undoBtn(app).hidden, true);
  assert.strictEqual(hintText(app), "Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.");
  assert.strictEqual(app.state().undo, null);
  assert.deepStrictEqual(app.state().order, [1, 2]);
  assert.strictEqual(app.state().session, session);
  // Ukázaná karta: fokus na ní (zkratka Vrátit AC21).
  assert.strictEqual(focusState.active, app.el("flashcard"));
  assert.deepStrictEqual(focusState.opts, { preventScroll: true });
  // Hláška vydrží obnovu i tik, smaže ji až přestavění balíčku (AC26).
  app.refreshOpenDeck();
  app.el("flashcards").classList.add("active");
  app.tick();
  assert.strictEqual(hintText(app), "Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.");
  undoBtn(app).click(); // druhý stisk nic neudělá a hlášku nechá
  assert.strictEqual(hintText(app), "Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.");
  assert.strictEqual(undoBtn(app).hidden, true);
  app.build();
  assert.strictEqual(hintText(app), "");
});

test("změna jinde v prázdném stavu: hláška, fokus nezůstane na skrytém Vrátit (zkratka Vrátit AC21, AC24)", () => {
  const app = makeApp({ dueWords: 1 });
  app.rate(true); // poslední karta → shrnutí
  undoBtn(app).focus();
  setSrs(app, "語0", { box: 5, due: NOW + HOUR });
  undoBtn(app).click();
  assert.deepStrictEqual(app.state().order, []);
  assert.strictEqual(app.el("flashcardEmpty").hidden, false);
  assert.strictEqual(hintText(app), "Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.");
  assert.strictEqual(undoBtn(app).hidden, true);
  assert.ok(focusState.blurred.includes("flashcardUndo"), "Vrátit blurne");
  assert.strictEqual(focusState.active, null);
});

test("pravidlo 7 a statické HTML: #flashcardUndo a #srsHint se neplní přes innerHTML, zápisy jdou přes setSrsHint", () => {
  assert.doesNotMatch(appSrc, /flashcardUndoBtn\.innerHTML|srsHint\w*\.innerHTML/);
  assert.doesNotMatch(appSrc, /srsHintEl/, "přímý zápis do #srsHint by smazal tlačítko");
  assert.strictEqual((appSrc.match(/srsHintTextEl\.textContent =/g) || []).length, 1, "jen v setSrsHint");
  assert.strictEqual((appSrc.match(/srsHintStatusEl\.textContent =/g) || []).length, 1, "jen v setSrsHint");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /<p class="hint srs-hint" id="srsHint"><span><span id="srsHintText"><\/span><span id="srsHintStatus" role="status"><\/span><\/span> <button type="button" id="flashcardUndo" class="undo-btn" aria-keyshortcuts="Control\+Z Meta\+Z" hidden data-i18n="common.undo">Vrátit<\/button><\/p>/);
});

test("řádek #srsHint drží výšku tlačítka Vrátit, aby se řada Předchozí/Zamíchat/Další při jeho objevení a zmizení nehnula", () => {
  const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
  const rule = css.match(/^\.srs-hint \{([^}]*)\}/m);
  assert.ok(rule, "pravidlo .srs-hint");
  assert.match(rule[1], /min-height: var\(--tap\);/);
  assert.match(rule[1], /display: flex;/, "text a Vrátit vedle sebe, zalomený text se vejde do výšky tlačítka");
  const btn = css.match(/^\.srs-hint \.undo-btn \{([^}]*)\}/m);
  assert.ok(btn, "pravidlo .srs-hint .undo-btn");
  assert.match(btn[1], /margin: 0;/, "okraje tlačítka by řádek zvětšily nad --tap");
});

test("Vrátit při čekající výměně zvedne flashcardSwapGen a zruší pending (pojistka)", () => {
  const body = fnSrc("undoFlashcardRating");
  assert.ok(body.indexOf("flashcardSwapGen++") < body.indexOf("renderFlashcard()"));
  assert.match(body, /flashcardSwapPending = false;/);
});

// --- Vrátit: potvrzení (t-92b7c5a3, docs/specs/vratit-potvrzeni-zkratka.md) ---

const FAILED = "Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.";

// Všechny karty po vráceném hodnocení 語0 (karta otočená, index 0).
const undoneInAll = () => {
  const app = makeApp({ dueWords: 1, extraCards: 3 });
  app.chips[1].click();
  app.rate(true);
  undoBtn(app).click();
  assert.strictEqual(statusText(app), "Vráceno: 語0");
  assert.strictEqual(undoBtn(app).hidden, true);
  return app;
};

test("potvrzení smaže Předchozí, Další i Zamíchat (AC3)", () => {
  for (const id of ["flashcardPrev", "flashcardNext", "flashcardShuffle"]) {
    const app = undoneInAll();
    app.el(id).click();
    assert.strictEqual(hintText(app), "", id);
    app.flush();
    assert.strictEqual(hintText(app), "", id);
  }
});

test("hlášku po ✓/✗ s Vrátit i odmítnutí Předchozí, Další a Zamíchat nechají (AC4)", () => {
  for (const id of ["flashcardPrev", "flashcardNext", "flashcardShuffle"]) {
    const app = makeApp({ dueWords: 1, extraCards: 3 });
    app.chips[1].click();
    app.rate(true);
    const note = hintText(app);
    assert.match(note, /^✓ 語0/);
    app.el(id).click();
    app.flush();
    assert.strictEqual(hintText(app), note, id);
    assert.strictEqual(undoBtn(app).hidden, false, id);
    setSrs(app, "語0", { box: 5, due: NOW + HOUR });
    undoBtn(app).click();
    assert.strictEqual(statusText(app), FAILED, id);
    app.el(id).click();
    app.flush();
    assert.strictEqual(statusText(app), FAILED, id);
  }
});

test("potvrzení zůstane při otočení, obnově, tiku a druhém Vrátit, smaže ho přestavění balíčku (AC3, AC6)", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(true);
  undoBtn(app).click();
  app.el("flashcard").click();
  app.el("flashcard").click();
  app.refreshOpenDeck();
  app.el("flashcards").classList.add("active");
  app.tick();
  app.chips[0].click(); // aktivní čip
  undoBtn(app).click();
  app.flush();
  assert.strictEqual(statusText(app), "Vráceno: 語0");
  app.build();
  assert.strictEqual(hintText(app), "");
});

test("zrušená výměna karty potvrzení nesmaže", () => {
  const app = makeApp({ dueWords: 1, extraCards: 3 });
  app.chips[1].click();
  app.rate(true, { keepPending: true });
  undoBtn(app).click();
  app.flush();
  assert.strictEqual(statusText(app), "Vráceno: 語0");
});

test("vrátit → ohodnotit → vrátit: live region se vyprázdní a naplní znovu, hodnocení ho neplní (AC21, AC22)", () => {
  const app = makeApp({ dueWords: 2 });
  for (const correct of [true, false]) {
    app.rate(correct);
    assert.strictEqual(statusText(app), "", "hodnocení se neoznamuje");
    assert.match(hintText(app), /^[✓✗] 語0 — /);
    undoBtn(app).click();
    assert.strictEqual(statusText(app), "Vráceno: 語0");
    app.el("flashcard").click(); // rate() kartu znovu otočí
  }
});

test("odmítnuté vrácení jde do live regionu, Vráceno se neukáže (AC7, AC20)", () => {
  const app = makeApp({ dueWords: 2 });
  app.rate(true);
  setSrs(app, "語0", { box: 5, due: NOW + HOUR });
  undoBtn(app).click();
  assert.strictEqual(statusText(app), FAILED);
  assert.strictEqual(app.el("srsHintText").textContent, "");
  app.rate(true);
  assert.strictEqual(statusText(app), "", "nové hodnocení hlášku nahradí");
});

// --- Vrátit: potvrzení samo zmizí (docs/specs/vratit-zkratka-hned.md) ---

test("potvrzení po 4 s zmizí, karta, otočení ani fokus se nezmění (body 11, 15)", () => {
  const app = undoneInAll();
  const before = app.state();
  const count = app.el("flashcardCount").textContent;
  const renders = app.calls.dueRefresh;
  // Značka v obsahu karty: překreslení by ji přepsalo.
  app.el("flashcardBack").innerHTML = "beze změny";
  app.advance(3999);
  assert.strictEqual(statusText(app), "Vráceno: 語0");
  app.advance(1);
  assert.strictEqual(hintText(app), "");
  assert.strictEqual(undoBtn(app).hidden, true);
  assert.deepStrictEqual(app.state(), before);
  assert.strictEqual(app.state().revealed, true);
  assert.strictEqual(app.el("flashcardCount").textContent, count);
  assert.strictEqual(app.calls.dueRefresh, renders);
  assert.strictEqual(app.el("flashcardBack").innerHTML, "beze změny");
  assert.strictEqual(focusState.active, app.el("flashcard"));
});

test("otočení, tik ani refreshOpenDeck čas potvrzení nezkrátí ani neprodlouží (bod 20)", () => {
  const app = undoneInAll();
  app.advance(3000);
  app.el("flashcard").click();
  app.el("flashcards").classList.add("active");
  app.tick();
  app.refreshOpenDeck();
  app.advance(999);
  assert.strictEqual(statusText(app), "Vráceno: 語0");
  app.advance(1);
  assert.strictEqual(statusText(app), "");
});

test("starý čas neskryje novou hlášku po ✓ s Vrátit ani nezkrátí nové potvrzení (body 16, 17)", () => {
  const app = undoneInAll();
  app.advance(1000);
  app.el("flashcardKnowBtn").click(); // karta je po vrácení otočená
  app.flush();
  const note = hintText(app);
  assert.match(note, /^✓ 語0/);
  app.advance(10_000);
  assert.strictEqual(hintText(app), note);
  assert.strictEqual(undoBtn(app).hidden, false);

  undoBtn(app).click(); // potvrzení v čase 0
  app.advance(2000);
  app.el("flashcardKnowBtn").click();
  app.flush();
  undoBtn(app).click(); // nové potvrzení v čase 2 000
  app.advance(3999);
  assert.strictEqual(statusText(app), "Vráceno: 語0");
  app.advance(1);
  assert.strictEqual(statusText(app), "");
});

test("odmítnuté vrácení samo nezmizí, ani hned po potvrzení (body 21, 22)", () => {
  const app = undoneInAll();
  app.advance(1000);
  app.el("flashcardKnowBtn").click();
  app.flush();
  setSrs(app, "語0", { box: 5, due: NOW + HOUR });
  undoBtn(app).click();
  app.advance(10_000);
  assert.strictEqual(hintText(app), FAILED);
});

// --- Shrnutí: opravená slova (t-70405666, docs/specs/shrnuti-opravena-slova.md) ---

const MIN = 60_000;
// Po ✗ je slovo znovu splatné za 10 minut: posun hodin, obnova otevřeného balíčku
// (klik na aktivní čip) a „Další dávka“.
const nextBatchLater = (app) => {
  app.clock.now += 11 * MIN;
  app.chips[0].click();
  assert.strictEqual(app.el("flashcardNextBatch").hidden, false, "Další dávka nabídnutá");
  app.el("flashcardNextBatch").click();
};

test("Opraveno: ✗ a po Další dávce ✓ → řádek Opraveno, Ještě neumíš skryté, bez innerHTML (AC9, AC13)", () => {
  const app = makeApp({ dueWords: 1, clock: { now: at(9, 0) } });
  app.rate(false);
  assert.strictEqual(app.el("flashcardFixed").hidden, true);
  assert.strictEqual(childrenText(app.el("flashcardMissed")), "Ještě neumíš: 語0\u00a0slovo0");
  nextBatchLater(app);
  assert.deepStrictEqual(app.state().order, [0]);
  app.rate(true);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(app.el("flashcardMissed").hidden, true);
  const fixed = app.el("flashcardFixed");
  assert.strictEqual(fixed.hidden, false);
  assert.strictEqual(childrenText(fixed), "Opraveno: 語0\u00a0slovo0");
  assert.strictEqual(fixed.innerHTML, "");
  const word = fixed.children.find((n) => typeof n === "object" && n.className);
  assert.strictEqual(word.className, "flashcard-missed-word");
  assert.strictEqual(word.lang, "ja");
});

test("Opraveno: jedno slovo chybné a jedno opravené → oba řádky (AC10)", () => {
  const app = makeApp({ dueWords: 2, clock: { now: at(9, 0) } });
  app.rate(false); // 語0
  app.rate(false); // 語1
  nextBatchLater(app);
  assert.deepStrictEqual(app.state().order, [0, 1]);
  app.rate(true); // 語0 opraveno
  app.rate(false); // 語1 dál chybné
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 4 odpovědi: 1\u00a0✓ · 3\u00a0✗");
  assert.strictEqual(childrenText(app.el("flashcardMissed")), "Ještě neumíš: 語1\u00a0slovo1\u00a02\u00a0✗2 chyby");
  assert.strictEqual(childrenText(app.el("flashcardFixed")), "Opraveno: 語0\u00a0slovo0");
  assert.strictEqual(app.el("flashcardMissed").hidden, false);
  assert.strictEqual(app.el("flashcardFixed").hidden, false);
});

test("Opraveno: víc slov v pořadí oprav, oddělená · (AC12)", () => {
  const app = makeApp({ dueWords: 2, clock: { now: at(9, 0) } });
  app.rate(false);
  app.rate(false);
  nextBatchLater(app);
  app.rate(true);
  app.rate(true);
  assert.deepStrictEqual(app.state().session.fixed, [0, 1]);
  assert.strictEqual(childrenText(app.el("flashcardFixed")), "Opraveno: 語0\u00a0slovo0 · 語1\u00a0slovo1");
  assert.strictEqual(app.el("flashcardMissed").hidden, true);
});

test("Opraveno: ve Všech kartách řádek není a hodnocení tam sezení nemění (AC7, AC14)", () => {
  const app = makeApp({ dueWords: 2, clock: { now: at(9, 0) } });
  app.rate(false);
  app.rate(false);
  nextBatchLater(app);
  app.rate(true); // 語0 opraveno, 語1 ještě v balíčku: sezení je rozpracované
  const session = app.state().session;
  assert.deepStrictEqual(counts(session), { right: 1, wrong: 2, missed: [1], fixed: [0] });
  app.chips[1].click(); // Všechny karty, 語0 je první
  // Shrnutí je uvnitř prázdného stavu, ten je u karty skrytý celý (jako u Ještě neumíš).
  assert.strictEqual(app.el("flashcardEmpty").hidden, true);
  app.rate(false); // 語0 ✗ ve Všech kartách
  app.rate(true); // 語1 ✓ ve Všech kartách
  assert.strictEqual(app.state().session, session, "sezení beze změny");
  assert.strictEqual(app.el("flashcardEmpty").hidden, true);
});

test("Vrátit ✗ na opravené slovo: slovo zpět mezi opravenými na původním místě (AC17)", () => {
  const app = makeApp({ dueWords: 3, clock: { now: at(9, 0) } });
  app.rate(false);
  app.rate(false);
  app.rate(false);
  nextBatchLater(app);
  assert.deepStrictEqual(app.state().order, [0, 1, 2]);
  app.rate(true); // 語0 opraveno
  app.rate(true); // 語1 opraveno
  assert.deepStrictEqual(counts(app.state().session), { right: 2, wrong: 3, missed: [2], fixed: [0, 1] });
  // 語0 je znovu splatné dřív než 語2; nový příchod sezení nechá (je rozpracované).
  setSrs(app, "語0", { box: 0, due: at(8, 0) });
  app.build();
  assert.deepStrictEqual(app.state().order, [0, 2]);
  app.rate(false); // 語0 ✗ → zpět mezi chybné
  assert.deepStrictEqual(counts(app.state().session), { right: 2, wrong: 4, missed: [2, 0], fixed: [1] });
  undoBtn(app).click();
  assert.deepStrictEqual(counts(app.state().session), { right: 2, wrong: 3, missed: [2], fixed: [0, 1] });
});

test("přepnutí jazyka s uzavřeným sezením: opravená slova jako klíče, po reloadu řádek Corrected (AC15, AC18, AC24)", () => {
  const clock = { now: at(9, 0) };
  const first = makeApp({ dueWords: 1, clock });
  first.rate(false);
  nextBatchLater(first);
  first.rate(true);
  assert.strictEqual(first.state().session.closed, true);
  first.save();
  const stored = JSON.parse(first.sessionStore.get("hiragana-review-session"));
  assert.strictEqual(stored.v, 1);
  assert.deepStrictEqual(stored.fixed, ["語0"]);
  assert.deepStrictEqual(stored.missed, []);
  first.store.set("hiragana-lang", "en");
  const second = makeApp({ dueWords: 1, store: first.store, sessionStore: first.sessionStore, clock });
  const saved = second.take();
  second.restore(saved, false);
  second.build();
  second.restore(saved, true);
  assert.strictEqual(second.el("flashcardSummary").textContent, "Done, 2 answers: 1\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(second.el("flashcardMissed").hidden, true);
  assert.strictEqual(second.el("flashcardFixed").hidden, false);
  assert.strictEqual(childrenText(second.el("flashcardFixed")), "Corrected: 語0\u00a0slovo0 (en)");
});

test("přepnutí jazyka s rozpracovaným sezením: opravená slova přežijí reload (AC18)", () => {
  const clock = { now: at(9, 0) };
  const first = makeApp({ dueWords: 2, clock });
  first.rate(false);
  first.rate(false);
  nextBatchLater(first);
  first.rate(true); // 語0 opraveno, 語1 ještě v balíčku
  first.save();
  const second = makeApp({ dueWords: 2, store: first.store, sessionStore: first.sessionStore, clock });
  second.restore(second.take(), false);
  second.build();
  assert.deepStrictEqual(counts(second.state().session), { right: 1, wrong: 2, missed: [1], fixed: [0] });
  assert.deepStrictEqual(second.state().order, [1]);
  second.rate(true);
  assert.strictEqual(childrenText(second.el("flashcardFixed")), "Opraveno: 語0\u00a0slovo0 · 語1\u00a0slovo1");
});

test("uložené sezení starého tvaru bez fixed: přijme se a další hodnocení funguje (AC19)", () => {
  const raw = JSON.stringify({ v: 1, day: dayOf(NOW), right: 1, wrong: 1, missed: ["語1"], closed: false });
  const app = makeApp({ dueWords: 3, sessionStore: new Map([["hiragana-review-session", raw]]) });
  app.restore(app.take(), false);
  app.build();
  assert.deepStrictEqual(counts(app.state().session), { right: 1, wrong: 1, missed: [1], fixed: [] });
  assert.deepStrictEqual(app.state().order, [0, 1, 2]);
  app.rate(true); // 語0
  app.rate(true); // 語1 → opraveno
  assert.deepStrictEqual(counts(app.state().session), { right: 3, wrong: 1, missed: [], fixed: [1] });
});

test("Vrátit ✓, které slovo opravilo: zpět mezi chybnými, počty jako před ✓, znovu ✓ → opravené (AC16)", () => {
  const app = makeApp({ dueWords: 1, clock: { now: at(9, 0) } });
  app.rate(false);
  nextBatchLater(app);
  const before = app.state().session;
  assert.deepStrictEqual(counts(before), { right: 0, wrong: 1, missed: [0], fixed: [] });
  app.rate(true); // 語0 opraveno, balíček prázdný → shrnutí s Opraveno
  assert.strictEqual(app.el("flashcardFixed").hidden, false);
  undoBtn(app).click();
  assert.deepStrictEqual(counts(app.state().session), { right: 0, wrong: 1, missed: [0], fixed: [] });
  assert.strictEqual(app.state().session.closed, false);
  assert.strictEqual(app.el("flashcardEmpty").hidden, true, "shrnutí (i s řádkem Opraveno) je po vrácení schované s prázdným stavem");
  app.rate(true);
  assert.deepStrictEqual(counts(app.state().session), { right: 1, wrong: 1, missed: [], fixed: [0] });
  assert.strictEqual(childrenText(app.el("flashcardFixed")), "Opraveno: 語0\u00a0slovo0");
});

// --- Počty chyb u slov (docs/specs/shrnuti-pocty-slova.md) ---

const spanOf = (el, cls) => el.children.filter((n) => typeof n === "object" && n.className === cls);
// Jen to, co je vidět (bez textu pro čtečku).
const visibleText = (el) => el.children.filter((n) => n.className !== "sr-only").map(nodeText).join("");

test("počet chyb: Další dávka počítá dál, číslo až od 2 chyb, i v Opraveno (AC6, AC7)", () => {
  const app = makeApp({ dueWords: 1, clock: { now: at(9, 0) } });
  app.rate(false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 1 odpověď: 0\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(visibleText(app.el("flashcardMissed")), "Ještě neumíš: 語0\u00a0slovo0");
  assert.deepStrictEqual(spanOf(app.el("flashcardMissed"), "sr-only"), []);
  nextBatchLater(app);
  app.rate(false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 0\u00a0✓ · 2\u00a0✗");
  assert.strictEqual(visibleText(app.el("flashcardMissed")), "Ještě neumíš: 語0\u00a0slovo0\u00a02\u00a0✗");
  nextBatchLater(app);
  app.rate(true);
  assert.strictEqual(visibleText(app.el("flashcardFixed")), "Opraveno: 語0\u00a0slovo0\u00a02\u00a0✗");
  // Nový příchod po shrnutí: nové sezení od nuly.
  app.build();
  assert.deepStrictEqual(app.state().session.misses, {});
});

test("počet chyb pro čtečku: značky skryté, slova vedle, mimo lang=ja, bez innerHTML (AC9, AC17, AC18)", () => {
  const app = makeApp({ dueWords: 1, clock: { now: at(9, 0) } });
  assert.strictEqual(app.el("flashcardSummarySpoken").hidden, true);
  app.rate(false);
  nextBatchLater(app);
  app.rate(false);
  assert.strictEqual(app.el("flashcardSummarySpoken").hidden, false);
  assert.strictEqual(app.el("flashcardSummarySpoken").textContent, "Hotovo, 2 odpovědi: 0 správně, 2 chybně");
  const missed = app.el("flashcardMissed");
  const [count] = spanOf(missed, "flashcard-miss-count");
  const [spoken] = spanOf(missed, "sr-only");
  assert.strictEqual(count.attrs["aria-hidden"], "true");
  assert.strictEqual(spoken.textContent, "2 chyby");
  assert.strictEqual(count.lang, undefined);
  assert.strictEqual(spoken.lang, undefined);
  for (const el of [missed, count, spoken]) assert.strictEqual(el.innerHTML, "");
  app.chips[1].click();
  app.chips[0].click(); // nové sezení bez hodnocení
  assert.strictEqual(app.el("flashcardSummarySpoken").hidden, true);
});

test("počet chyb: hodnocení ve Všech kartách ho nemění (AC5)", () => {
  const app = makeApp({ dueWords: 2, clock: { now: at(9, 0) } });
  app.rate(false);
  const { misses } = app.state().session;
  app.chips[1].click();
  app.rate(false); // 語0 ✗ ve Všech kartách
  assert.strictEqual(app.state().session.misses, misses);
  assert.deepStrictEqual(misses, { 0: 1 });
});

test("počet chyb a Vrátit: druhé ✗, první ✗ i opravné ✓, nové hodnocení jako bez vrácení (AC11, AC12)", () => {
  const app = makeApp({ dueWords: 1, clock: { now: at(9, 0) } });
  const misses = () => app.state().session.misses;
  app.rate(false);
  undoBtn(app).click(); // první ✗
  assert.deepStrictEqual(misses(), {});
  assert.deepStrictEqual(app.state().session.missed, []);
  // Vrácená karta je otočená; rate() by ji otočil zpět, proto jen klik na hodnocení.
  const rateFlipped = (id) => { app.el(id).click(); app.flush(); };
  rateFlipped("flashcardDontKnow");
  assert.deepStrictEqual(misses(), { 0: 1 });
  nextBatchLater(app);
  app.rate(false);
  assert.deepStrictEqual(misses(), { 0: 2 });
  undoBtn(app).click(); // druhé ✗
  assert.deepStrictEqual(misses(), { 0: 1 });
  rateFlipped("flashcardDontKnow");
  assert.deepStrictEqual(misses(), { 0: 2 });
  nextBatchLater(app);
  app.rate(true);
  assert.deepStrictEqual(app.state().session.fixed, [0]);
  undoBtn(app).click(); // opravné ✓
  assert.deepStrictEqual(app.state().session.missed, [0]);
  assert.deepStrictEqual(misses(), { 0: 2 });
  rateFlipped("flashcardKnowBtn");
  assert.strictEqual(visibleText(app.el("flashcardFixed")), "Opraveno: 語0\u00a0slovo0\u00a02\u00a0✗");
});

test("počet chyb po přepnutí jazyka: uzavřené shrnutí anglicky, Další dávka počítá dál (AC13)", () => {
  const clock = { now: at(9, 0) };
  const first = makeApp({ dueWords: 1, clock });
  first.rate(false);
  nextBatchLater(first);
  first.rate(false);
  first.save();
  first.store.set("hiragana-lang", "en");
  const second = makeApp({ dueWords: 1, store: first.store, sessionStore: first.sessionStore, clock });
  second.restore(second.take(), true);
  assert.strictEqual(second.el("flashcardSummarySpoken").textContent, "Done, 2 answers: 0 right, 2 wrong");
  assert.strictEqual(childrenText(second.el("flashcardMissed")), "Not yet: 語0\u00a0slovo0 (en)\u00a02\u00a0✗2 mistakes");
  nextBatchLater(second);
  second.rate(false);
  assert.deepStrictEqual(second.state().session.misses, { 0: 3 });
});

test("neznámé počty: další ✗ zvýší souhrn, čísla se neukážou až do nového sezení (AC14)", () => {
  const clock = { now: at(9, 0) };
  const raw = JSON.stringify({ v: 1, day: dayOf(clock.now), right: 0, wrong: 3, missed: ["語0"], closed: false });
  const app = makeApp({ dueWords: 1, clock, sessionStore: new Map([["hiragana-review-session", raw]]) });
  app.restore(app.take(), false);
  app.build();
  app.rate(false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 4 odpovědi: 0\u00a0✓ · 4\u00a0✗");
  assert.strictEqual(childrenText(app.el("flashcardMissed")), "Ještě neumíš: 語0\u00a0slovo0");
  app.build();
  assert.deepStrictEqual(app.state().session.misses, {}, "nové sezení počítá znovu");
});

// --- Dlouhá pauza (docs/specs/sezeni-dlouha-pauza.md) ---

const EMPTY_SESSION = { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false };
const PAUSE = 2 * HOUR;
const allStored = (app) => JSON.stringify([...app.store]);
// Druhá instance appky nad stejnými daty = reload po přepnutí jazyka.
const reloaded = (app, opts) => makeApp({ ...opts, store: app.store, sessionStore: app.sessionStore, clock: app.clock });

test("pauza: příchod po 1:59:59 pokračuje, po 2:00:00 začíná od nuly, i přes druhý čip (AC1)", () => {
  const arrivals = {
    panel: (app) => app.build(),
    chip: (app) => { app.chips[1].click(); app.chips[0].click(); },
  };
  for (const [name, arrive] of Object.entries(arrivals)) {
    for (const [ms, continues] of [[PAUSE - 1000, true], [PAUSE, false], [PAUSE + 1000, false]]) {
      const app = makeApp({ dueWords: 4, extraCards: 1, clock: { now: at(8, 0) } });
      app.rate(true);
      app.clock.now = at(8, 15);
      app.rate(false);
      app.clock.now += ms;
      const before = app.state().session;
      arrive(app);
      assert.deepStrictEqual(app.state().session, continues ? before : EMPTY_SESSION, `${name} ${ms}`);
      assert.strictEqual(sessionLine(app), continues ? "Sezení od 8:00" : null, `${name} ${ms}`);
    }
  }
});

test("pauza se měří od poslední aktivity, ne od začátku sezení (AC2)", () => {
  const app = makeApp({ dueWords: 5, clock: { now: at(8, 0) } });
  app.rate(true);
  app.clock.now = at(9, 30);
  app.rate(true);
  app.clock.now = at(11, 0);
  app.rate(false);
  app.clock.now = at(12, 30);
  app.build();
  assert.deepStrictEqual(counts(app.state().session), { right: 2, wrong: 1, missed: [2], fixed: [] });
  assert.strictEqual(sessionLine(app), "Sezení od 8:00");
});

test("otočení, zvuk, jiný panel a Všechny karty poslední aktivitu neposunou (AC3)", () => {
  const app = makeApp({ dueWords: 3, extraCards: 2, clock: { now: at(8, 0) } });
  app.rate(true);
  app.clock.now = at(9, 0);
  app.el("flashcard").click();
  const word = { closest: (s) => (s === ".fc-word-speak" ? {} : null) };
  const spoken = app.calls.speak;
  app.el("flashcardBack").fire("click", { target: word, stopPropagation() {} });
  assert.strictEqual(app.calls.speak, spoken + 1);
  app.build(); // odchod do jiného panelu a návrat
  app.chips[1].click();
  app.rate(true); // hodnocení ve Všech kartách
  undoBtn(app).click(); // ani jeho Vrátit
  app.clock.now = at(9, 59);
  app.chips[0].click();
  assert.strictEqual(sessionLine(app), "Sezení od 8:00");
  app.clock.now = at(10, 0);
  app.build();
  assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
});

test("tik po pauze: jen zmizí řádek; karta, balíček, fokus ani uložená data se nezmění (AC5, AC6, AC18)", () => {
  const app = makeApp({ dueWords: 3, clock: { now: at(8, 15) } });
  app.rate(false);
  app.el("flashcards").classList.add("active");
  app.el("flashcard").click(); // otočená karta
  app.el("flashcardKnowBtn").focus();
  const focused = focusState.active;
  const before = app.state();
  const stored = allStored(app);
  // Počítá každý zápis innerHTML, i se stejným obsahem.
  let renders = 0;
  for (const id of ["flashcardFront", "flashcardBack"]) {
    let html = app.el(id).innerHTML;
    Object.defineProperty(app.el(id), "innerHTML", { get: () => html, set: (v) => { renders++; html = v; } });
  }
  app.clock.now = at(8, 15) + PAUSE - 1;
  app.tick();
  assert.strictEqual(sessionLine(app), "Sezení od 8:15", "těsně před pauzou");
  app.clock.now = at(8, 15) + PAUSE;
  app.tick();
  assert.strictEqual(sessionLine(app), null);
  const after = app.state();
  assert.deepStrictEqual(after.session, EMPTY_SESSION);
  for (const k of ["order", "index", "flipped", "revealed", "pending"]) assert.deepStrictEqual(after[k], before[k], k);
  assert.strictEqual(after.undo, before.undo, "Vrátit zůstane");
  assert.strictEqual(app.el("flashcard").classList.contains("flipped"), true);
  assert.strictEqual(renders, 0, "karta se nepřekreslí");
  assert.strictEqual(focusState.active, focused);
  assert.strictEqual(allStored(app), stored);
  assert.strictEqual(app.sessionStore.size, 0);
});

test("hodnocení po pauze je první v novém sezení, bez tiku i po něm; shrnutí jen s večerními (AC7, AC8)", () => {
  for (const tick of [false, true]) {
    const app = makeApp({ dueWords: 3, clock: { now: at(8, 15) } });
    app.rate(false); // 語0 ✗ ráno
    setSrs(app, "語0", { box: 0, due: NOW - 5000 }); // zase splatné, v balíčku první
    app.build();
    app.el("flashcard").click(); // otočená ještě před pauzou
    app.clock.now = at(18, 0);
    if (tick) app.tick();
    app.el("flashcardDontKnow").click(); // 語0 ✗ večer
    app.flush();
    assert.deepStrictEqual(app.state().session,
      { ...EMPTY_SESSION, wrong: 1, missed: [0], misses: { 0: 1 }, day: dayOf(at(18, 0)), started: at(18, 0) }, `tik ${tick}`);
    assert.strictEqual(sessionLine(app), "Sezení od 18:00");
    app.rate(true);
    app.rate(true);
    assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 3 odpovědi: 2\u00a0✓ · 1\u00a0✗");
    assert.strictEqual(childrenText(app.el("flashcardMissed")), "Ještě neumíš: 語0\u00a0slovo0", "bez ranní chyby");
  }
});

test("zobrazené shrnutí tik po pauze nechá i s řádkem (AC9)", () => {
  const app = makeApp({ dueWords: 2, clock: { now: at(8, 15) } });
  app.rate(true);
  app.rate(false);
  app.el("flashcards").classList.add("active");
  app.clock.now = at(18, 0);
  app.tick();
  assert.strictEqual(app.el("flashcardSummary").hidden, false);
  assert.strictEqual(app.el("flashcardSummary").textContent, "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(sessionLine(app), "Sezení od 8:15");
});

test("Další dávka: po pauze od nuly, bez pauzy pokračuje (AC10)", () => {
  for (const [ms, line] of [[PAUSE - 1000, "Sezení od 8:15"], [PAUSE, null]]) {
    const app = makeApp({ dueWords: 21, clock: { now: at(8, 15) } });
    for (let i = 0; i < 20; i++) app.rate(true);
    app.clock.now += ms;
    app.el("flashcardNextBatch").click();
    assert.strictEqual(sessionLine(app), line);
    assert.strictEqual(app.state().session.right, line ? 20 : 0);
    assert.strictEqual(app.state().session.closed, false);
    assert.ok(app.state().order.length > 0);
  }
});

test("Vrátit posune poslední aktivitu, sezení pokračuje (AC11)", () => {
  const app = makeApp({ dueWords: 4, clock: { now: at(8, 0) } });
  app.rate(true); // A
  app.clock.now = at(9, 55);
  app.rate(false); // B
  app.clock.now = at(10, 5);
  undoBtn(app).click();
  assert.deepStrictEqual(counts(app.state().session), { right: 1, wrong: 0, missed: [], fixed: [] });
  app.clock.now = at(10, 5) + PAUSE - 1000;
  app.el("flashcardKnowBtn").click(); // nové B
  app.flush();
  assert.deepStrictEqual(counts(app.state().session), { right: 2, wrong: 0, missed: [], fixed: [] });
  assert.strictEqual(sessionLine(app), "Sezení od 8:00");
});

test("Vrátit v rozdělaném balíčku po pauze: data a karta zpět, sezení prázdné – bez tiku, po tiku i po kliku na čip (AC12, shrnuti-po-pauze-zustane bod 19)", () => {
  const before18 = { "bez tiku": () => {}, "po tiku": (app) => app.tick(), "po kliku": (app) => app.chips[0].click() };
  for (const [name, refresh] of Object.entries(before18)) {
    const app = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
    app.el("flashcards").classList.add("active");
    app.rate(false);
    const before = snapshot(app);
    app.rate(true);
    assert.strictEqual(app.state().session.closed, false, name);
    app.clock.now = at(18, 0);
    refresh(app);
    undoBtn(app).click();
    assert.deepStrictEqual(snapshot(app), before, name);
    assert.deepStrictEqual(app.state().session, EMPTY_SESSION, name);
    assert.strictEqual(sessionLine(app), null, name);
    assert.strictEqual(app.el("flashcardEmpty").hidden, true, name);
    assert.strictEqual(app.state().order[app.state().index], 1, name);
    assert.strictEqual(app.state().flipped, true, name);
    assert.strictEqual(statusText(app), "Vráceno: 語1", name);
    app.clock.now = at(18, 1);
    app.el("flashcardDontKnow").click();
    app.flush();
    assert.deepStrictEqual(counts(app.state().session), { right: 0, wrong: 1, missed: [1], fixed: [] }, name);
    assert.strictEqual(sessionLine(app), "Sezení od 18:01", name);
  }
});

test("Vrátit první hodnocení po pauze: sezení prázdné, ranní se neobnoví (AC13)", () => {
  const app = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
  app.rate(false);
  app.clock.now = at(18, 0);
  app.rate(true); // bez předchozího tiku
  undoBtn(app).click();
  assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
  assert.strictEqual(sessionLine(app), null);
});

test("odmítnuté Vrátit poslední aktivitu neposune (AC14)", () => {
  const app = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
  app.rate(true);
  setSrs(app, "語0", { box: 5, due: at(20, 0) }); // změna v druhé záložce
  app.clock.now = at(9, 0);
  undoBtn(app).click();
  assert.strictEqual(hintText(app), FAILED);
  assert.strictEqual(sessionLine(app), "Sezení od 8:00");
  app.clock.now = at(10, 0);
  app.build();
  assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
});

test("přepnutí jazyka: obnovení je poslední aktivita (AC15)", () => {
  const first = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
  first.rate(false);
  first.clock.now = at(9, 50);
  first.save();
  const second = reloaded(first, { dueWords: 3 });
  second.restore(second.take(), false);
  second.clock.now = at(9, 50) + PAUSE - 1000;
  second.build();
  assert.deepStrictEqual(counts(second.state().session), { right: 0, wrong: 1, missed: [0], fixed: [] });
  assert.strictEqual(sessionLine(second), "Sezení od 8:00");
  second.clock.now = at(9, 50) + PAUSE;
  second.build();
  assert.deepStrictEqual(second.state().session, EMPTY_SESSION);
});

test("přepnutí jazyka po pauze: rozpracované sezení se neuloží, těsně před ní ano (AC16, shrnuti-po-pauze-zustane bod 15)", () => {
  for (const [ms, kept] of [[PAUSE - 1000, true], [PAUSE, false]]) {
    const first = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
    first.rate(true);
    first.rate(true);
    assert.strictEqual(first.state().session.closed, false);
    first.clock.now = at(8, 0) + ms;
    first.save();
    assert.strictEqual(first.sessionStore.has("hiragana-review-session"), kept);
    const second = reloaded(first, { dueWords: 3 });
    const saved = second.take();
    second.restore(saved, false);
    second.build();
    assert.strictEqual(saved.closed, false, "start shrnutí neobnovuje");
    assert.strictEqual(sessionLine(second), kept ? "Sezení od 8:00" : null);
    assert.strictEqual(second.state().session.right, kept ? 2 : 0);
    assert.strictEqual(second.el("flashcardSummary").hidden, true);
  }
});

test("hodnocení před pauzou a po ní mění uložená data stejně (AC19)", () => {
  for (const correct of [true, false]) {
    const app = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
    const read = (key) => JSON.parse(app.store.get(key));
    app.rate(correct); // 語0
    app.clock.now = at(18, 0);
    app.rate(correct); // 語1
    const [srs, stats] = [read("hiragana-srs"), read("hiragana-kana-stats")];
    assert.strictEqual(srs["語0"].box, correct ? 2 : 0);
    assert.strictEqual(srs["語1"].box, srs["語0"].box);
    assert.strictEqual(srs["語1"].due - at(18, 0), srs["語0"].due - at(8, 0));
    assert.deepStrictEqual(stats["語1"], stats["語0"]);
    assert.deepStrictEqual(read("hiragana-activity"), { [dayOf(at(8, 0))]: 2 });
  }
});

test("hodiny posunuté zpět nejsou pauza", () => {
  const app = makeApp({ dueWords: 3, clock: { now: at(18, 0) } });
  app.rate(true);
  app.clock.now = at(9, 0);
  app.build();
  assert.strictEqual(app.state().session.right, 1);
});

test("řádek Kartiček: rezerva nejširšího textu se hodnocením nemění a jde podle režimu a jazyka (AC20)", () => {
  const widest = (app) => ["flashcardCount", "flashcardSession", "flashcardKnown"]
    .map((id) => app.el(id).parentElement.dataset.widest);
  const app = makeApp({ dueWords: 3, extraCards: 120 });
  const review = ["00 / 00", "Sezení od 00:00", "Dlouhodobě: 000 / 000"];
  assert.deepStrictEqual(widest(app), review);
  app.rate(true);
  assert.deepStrictEqual(widest(app), review, "po hodnocení");
  app.rate(true);
  app.rate(true);
  assert.deepStrictEqual(widest(app), review, "ve shrnutí");
  app.chips[1].click();
  const all = ["000 / 000", ...review.slice(1)];
  assert.deepStrictEqual(widest(app), all);
  app.rate(true);
  assert.deepStrictEqual(widest(app), all);
  app.store.set("hiragana-lang", "en");
  const en = reloaded(app, { dueWords: 3, extraCards: 120 });
  assert.deepStrictEqual(widest(en), ["00 / 00", "Session since 00:00", "Long-term: 000 / 000"]);
});

test("pauza: tik běží každou minutu a po návratu do appky (sezeni-dlouha-pauza AC5, AC6)", () => {
  assert.match(appSrc, /^setInterval\(refreshDueOnTick, 60 \* 1000\);$/m);
  assert.match(appSrc,
    /^document\.addEventListener\("visibilitychange", \(\) => \{\n\s*if \(document\.visibilityState === "visible"\) refreshDueOnTick\(\);\n\}\);$/m);
});

// --- Shrnutí po pauze (docs/specs/shrnuti-po-pauze-zustane.md) ---

const SECOND = 1000;
// Shrnutí leží v prázdném stavu, skryté je i s ním.
const summaryText = (app) => (app.el("flashcardEmpty").hidden || app.el("flashcardSummary").hidden
  ? null : app.el("flashcardSummary").textContent);
const nextBatch = (app) => {
  app.chips[0].click(); // obnoví prázdný stav, aby nabídl dozrálé karty
  assert.strictEqual(app.el("flashcardNextBatch").hidden, false, "Další dávka nabídnutá");
  app.el("flashcardNextBatch").click();
};
// Vrácená karta už je otočená, rate() by ji otočil zpět.
const rateShown = (app, correct) => {
  (correct ? app.el("flashcardKnowBtn") : app.el("flashcardDontKnow")).click();
  app.flush();
};
// Příklad ze spec: 語0 ✗ v 8:00, 語1 ✓ v 8:15 vyčerpá balíček, uživatel se vrátí v 18:00.
// `undone` = stav těsně před posledním hodnocením.
function summaryAfterPause() {
  const app = makeApp({ dueWords: 2, extraCards: 1, clock: { now: at(8, 0) } });
  app.el("flashcards").classList.add("active");
  app.rate(false);
  app.clock.now = at(8, 15);
  const undone = { data: snapshot(app), session: app.state().session };
  app.rate(true);
  assert.strictEqual(summaryText(app), "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗");
  app.clock.now = at(18, 0);
  return { app, undone };
}
// Přepnutí jazyka: uložení, nová instance a obnova ve stejném pořadí jako na konci app.js.
function switchLanguage(app, { onFlashcards = true } = {}) {
  app.save();
  app.store.set("hiragana-lang", app.store.get("hiragana-lang") === "en" ? "cs" : "en");
  const next = reloaded(app, { dueWords: app.cards.length });
  const saved = next.take();
  next.restore(saved, false);
  if (!onFlashcards) return next;
  next.el("flashcards").classList.add("active");
  next.build();
  if (saved.closed) next.restore(saved, true);
  return next;
}

test("shrnutí po pauze: Vrátit vrátí data, kartu i sezení před hodnocením, bez tiku i po něm (bod 1)", () => {
  for (const tick of [false, true]) {
    const { app, undone } = summaryAfterPause();
    if (tick) app.tick();
    undoBtn(app).click();
    assert.deepStrictEqual(snapshot(app), undone.data);
    assert.deepStrictEqual(app.state().session, undone.session);
    assert.deepStrictEqual(app.state().session,
      { ...EMPTY_SESSION, wrong: 1, missed: [0], misses: { 0: 1 }, day: dayOf(at(8, 0)), started: at(8, 0) });
    assert.strictEqual(sessionLine(app), "Sezení od 8:00");
    assert.strictEqual(summaryText(app), null, "shrnutí není vidět");
    assert.deepStrictEqual(app.state().order, [1]);
    assert.strictEqual(app.state().flipped, true);
    assert.strictEqual(statusText(app), "Vráceno: 語1");
  }
});

test("shrnutí po pauze: Vrátit obnoví i Opraveno a počty chyb (bod 1)", () => {
  const app = makeApp({ dueWords: 2, clock: { now: at(8, 0) } });
  app.rate(false);
  app.rate(false);
  nextBatchLater(app);
  app.rate(true); // 語0 opraveno
  const before = app.state().session;
  app.rate(false); // 語1 podruhé ✗
  assert.deepStrictEqual(app.state().session.misses, { 0: 1, 1: 2 });
  app.clock.now = at(18, 0);
  undoBtn(app).click();
  assert.deepStrictEqual(app.state().session, before);
  assert.deepStrictEqual(before.fixed, [0]);
  assert.deepStrictEqual(before.misses, { 0: 1, 1: 1 });
});

test("oprava patří do původního shrnutí, i několikrát za sebou (body 2, 3)", () => {
  const { app, undone } = summaryAfterPause();
  for (const [round, correct] of [false, true, false].entries()) {
    undoBtn(app).click();
    assert.deepStrictEqual(app.state().session, undone.session, `Vrátit ${round}`);
    assert.deepStrictEqual(snapshot(app), undone.data, `Vrátit ${round}`);
    assert.strictEqual(sessionLine(app), "Sezení od 8:00");
    app.clock.now += MIN;
    rateShown(app, correct);
    assert.strictEqual(summaryText(app),
      correct ? "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗" : "Hotovo, 2 odpovědi: 0\u00a0✓ · 2\u00a0✗", `oprava ${round}`);
    assert.strictEqual(sessionLine(app), "Sezení od 8:00");
    assert.deepStrictEqual(app.state().session.missed, correct ? [0] : [0, 1]);
    assert.strictEqual(app.state().session.closed, true);
  }
});

test("po opravě začne Další dávka od nuly, první hodnocení ukáže nový čas (bod 4)", () => {
  for (const undos of [1, 2]) {
    const { app } = summaryAfterPause();
    for (let i = 0; i < undos; i++) {
      undoBtn(app).click();
      rateShown(app, true);
    }
    app.clock.now = at(18, 1);
    nextBatch(app);
    assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
    assert.strictEqual(sessionLine(app), null);
    app.clock.now = at(18, 2);
    app.rate(true);
    assert.strictEqual(sessionLine(app), "Sezení od 18:02");
    assert.strictEqual(summaryText(app), "Hotovo, 1 odpověď: 1\u00a0✓ · 0\u00a0✗");
  }
});

test("neohodnocená oprava a odchod: jiný panel, druhý čip i přepnutí jazyka začínají od nuly (bod 5)", () => {
  const leave = {
    panel: (app) => { app.build(); return app; },
    chip: (app) => { app.chips[1].click(); app.chips[0].click(); return app; },
    jazyk: (app) => {
      const next = switchLanguage(app);
      assert.strictEqual(next.sessionStore.size, 0);
      return next;
    },
  };
  for (const [name, go] of Object.entries(leave)) {
    const { app } = summaryAfterPause();
    undoBtn(app).click();
    app.clock.now = at(18, 1);
    const after = go(app);
    assert.deepStrictEqual(after.state().session, EMPTY_SESSION, name);
    assert.strictEqual(sessionLine(after), null, name);
    assert.strictEqual(summaryText(after), null, name);
  }
  // Neohodnocená oprava se do úložiště vůbec nezapíše.
  const { app } = summaryAfterPause();
  undoBtn(app).click();
  app.save();
  assert.strictEqual(app.sessionStore.has("hiragana-review-session"), false);
});

test("oprava platí 1:59:59 od Vrátit, po 2:00:00 začíná nové sezení; karta zůstane otočená (body 6, 17)", () => {
  const refreshes = {
    "bez obnovy": null,
    tik: (app) => app.tick(),
    čip: (app) => app.chips[0].click(),
    záložka: (app) => app.refreshOpenDeck(),
  };
  for (const [name, refresh] of Object.entries(refreshes)) {
    for (const [ms, correcting] of [[PAUSE - SECOND, true], [PAUSE - 1, true], [PAUSE, false]]) {
      const label = `${name} ${ms}`;
      const { app } = summaryAfterPause();
      undoBtn(app).click();
      const before = app.state();
      app.clock.now = at(18, 0) + ms;
      if (refresh) {
        refresh(app);
        assert.strictEqual(sessionLine(app), correcting ? "Sezení od 8:00" : null, label);
      }
      for (const k of ["order", "index", "flipped", "revealed"]) assert.deepStrictEqual(app.state()[k], before[k], label + k);
      assert.strictEqual(app.el("flashcard").classList.contains("flipped"), true, label);
      rateShown(app, false);
      assert.strictEqual(summaryText(app),
        correcting ? "Hotovo, 2 odpovědi: 0\u00a0✓ · 2\u00a0✗" : "Hotovo, 1 odpověď: 0\u00a0✓ · 1\u00a0✗", label);
      assert.strictEqual(sessionLine(app), correcting ? "Sezení od 8:00" : "Sezení od 20:00", label);
    }
  }
});

test("po vypršení opravy patří hodnocení do nového sezení a Další dávka v něm pokračuje (bod 6)", () => {
  for (const tick of [false, true]) {
    const { app } = summaryAfterPause();
    undoBtn(app).click();
    app.clock.now = at(20, 0);
    if (tick) app.tick();
    rateShown(app, true);
    app.clock.now = at(20, 30);
    nextBatch(app);
    assert.deepStrictEqual(counts(app.state().session), { right: 1, wrong: 0, missed: [], fixed: [] });
    assert.strictEqual(sessionLine(app), "Sezení od 20:00");
  }
});

test("shrnutí s jediným hodnocením: Vrátit po pauze dá prázdné sezení, další hodnocení nové (bod 7)", () => {
  const app = makeApp({ dueWords: 1, clock: { now: at(8, 0) } });
  app.rate(true);
  app.clock.now = at(18, 0);
  undoBtn(app).click();
  assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
  assert.strictEqual(sessionLine(app), null);
  app.clock.now = at(18, 1);
  rateShown(app, false);
  assert.strictEqual(sessionLine(app), "Sezení od 18:01");
  // Běžné nové sezení: Další dávka v něm pokračuje.
  nextBatchLater(app);
  assert.strictEqual(sessionLine(app), "Sezení od 18:01");
  assert.strictEqual(app.state().session.wrong, 1);
});

test("odmítnuté Vrátit po pauze: shrnutí, řádek i hláška zůstanou, Další dávka od nuly (bod 8)", () => {
  const { app } = summaryAfterPause();
  setSrs(app, "語1", { box: 5, due: at(20, 0) }); // změna v druhé záložce
  const session = app.state().session;
  const stored = allStored(app);
  undoBtn(app).click();
  assert.strictEqual(app.state().session, session);
  assert.strictEqual(app.el("flashcardEmpty").hidden, false);
  assert.strictEqual(summaryText(app), "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗");
  assert.strictEqual(sessionLine(app), "Sezení od 8:00");
  assert.strictEqual(hintText(app), FAILED);
  assert.strictEqual(allStored(app), stored);
  nextBatch(app);
  assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
});

test("přepnutí jazyka po pauze: totéž shrnutí, i opakovaně po dalších pauzách; Další dávka od nuly (body 9–11)", () => {
  let app = makeApp({ dueWords: 2, clock: { now: at(8, 0) } });
  app.rate(false);
  app.rate(false);
  nextBatchLater(app);
  app.rate(false); // 語0 podruhé ✗
  app.rate(true); // 語1 opraveno
  const { session } = app.state();
  const expected = {
    en: ["Done, 4 answers: 1\u00a0✓ · 3\u00a0✗", "Not yet: 語0\u00a0slovo0 (en)\u00a02\u00a0✗", "語1\u00a0slovo1 (en)", "Session since 8:00"],
    cs: ["Hotovo, 4 odpovědi: 1\u00a0✓ · 3\u00a0✗", "Ještě neumíš: 語0\u00a0slovo0\u00a02\u00a0✗", "語1\u00a0slovo1", "Sezení od 8:00"],
  };
  for (const [hour, language] of [[18, "en"], [20, "cs"], [23, "en"]]) {
    app.clock.now = at(hour, 0);
    app = switchLanguage(app);
    const [summary, missed, fixed, line] = expected[language];
    assert.deepStrictEqual(app.state().session, session, `${hour}:00`);
    assert.strictEqual(app.el("flashcardEmpty").hidden, false);
    assert.strictEqual(summaryText(app), summary);
    assert.strictEqual(visibleText(app.el("flashcardMissed")), missed);
    assert.strictEqual(app.el("flashcardFixed").hidden, false);
    assert.ok(visibleText(app.el("flashcardFixed")).endsWith(": " + fixed));
    assert.strictEqual(sessionLine(app), line);
    assert.strictEqual(undoBtn(app).hidden, true, "po přepnutí jazyka není co vrátit");
    assert.strictEqual(app.sessionStore.size, 0);
  }
  nextBatch(app);
  assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
  assert.strictEqual(sessionLine(app), null);
});

test("přepnutí jazyka po opravě: shrnutí s opravenou odpovědí, Další dávka od nuly (body 2, 9, 11)", () => {
  const { app } = summaryAfterPause();
  undoBtn(app).click();
  rateShown(app, false);
  const { session } = app.state();
  const next = switchLanguage(app);
  assert.deepStrictEqual(next.state().session, session);
  assert.strictEqual(summaryText(next), "Done, 2 answers: 0\u00a0✓ · 2\u00a0✗");
  nextBatch(next);
  assert.deepStrictEqual(next.state().session, EMPTY_SESSION);
});

test("Další dávka po přepnutí jazyka: pauza od začátku sezení, 1:59:59 pokračuje, 2:00:00 od nuly (bod 12)", () => {
  for (const [ms, continues] of [[PAUSE - SECOND, true], [PAUSE - 1, true], [PAUSE, false]]) {
    const { app: first } = summaryAfterPause();
    first.clock.now = at(9, 0);
    const app = switchLanguage(first);
    app.clock.now = at(8, 0) + ms;
    nextBatch(app);
    assert.deepStrictEqual(counts(app.state().session),
      continues ? { right: 1, wrong: 1, missed: [0], fixed: [] } : counts(EMPTY_SESSION), String(ms));
    assert.strictEqual(app.state().session.closed, false);
    assert.strictEqual(sessionLine(app), continues ? "Session since 8:00" : null, String(ms));
  }
});

test("Další dávka po přepnutí jazyka bez známého začátku: pauza od posledního obnovení (bod 12)", () => {
  for (const again of [false, true]) {
    for (const [ms, continues] of [[PAUSE - SECOND, true], [PAUSE - 1, true], [PAUSE, false]]) {
      const label = `${again} ${ms}`;
      const { app: first } = summaryAfterPause();
      first.save();
      const raw = JSON.parse(first.sessionStore.get("hiragana-review-session"));
      delete raw.started; // záznam ze starší verze appky
      let app = reloaded(first, { dueWords: 3 });
      app.sessionStore.set("hiragana-review-session", JSON.stringify(raw));
      const saved = app.take();
      assert.strictEqual(saved.started, null);
      app.restore(saved, false);
      app.build();
      app.restore(saved, true);
      let restoredAt = at(18, 0);
      if (again) {
        restoredAt = app.clock.now = at(20, 30); // další pauza a druhé přepnutí
        app = switchLanguage(app);
      }
      assert.notStrictEqual(summaryText(app), null, label);
      assert.strictEqual(sessionLine(app), null, label);
      app.clock.now = restoredAt + ms;
      nextBatch(app);
      assert.deepStrictEqual(counts(app.state().session),
        continues ? { right: 1, wrong: 1, missed: [0], fixed: [] } : counts(EMPTY_SESSION), label);
    }
  }
});

test("po Další dávce z obnoveného shrnutí se pauza měří od obnovení, ne od začátku (bod 12)", () => {
  for (const [now, continues] of [[at(10, 10), true], [at(9, 30) + PAUSE - SECOND, true], [at(9, 30) + PAUSE, false]]) {
    const { app: first } = summaryAfterPause();
    first.clock.now = at(9, 30);
    const app = switchLanguage(first);
    app.clock.now = at(9, 59);
    nextBatch(app);
    app.clock.now = now;
    app.tick();
    assert.strictEqual(sessionLine(app), continues ? "Session since 8:00" : null);
    app.rate(true);
    assert.strictEqual(app.state().session.right, continues ? 2 : 1);
    assert.strictEqual(sessionLine(app), continues ? "Session since 8:00" : "Session since 11:30");
  }
});

test("shrnutí z předchozího dne se po přepnutí jazyka neobnoví, po pauze i bez ní (bod 13)", () => {
  for (const [start, later] of [[at(8, 0), at(9, 0, 1)], [at(23, 30), at(0, 30, 1)]]) {
    const first = makeApp({ dueWords: 2, clock: { now: start } });
    first.rate(false);
    first.rate(true);
    first.clock.now = later;
    const app = switchLanguage(first);
    assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
    assert.strictEqual(summaryText(app), null);
    assert.strictEqual(sessionLine(app), null);
    assert.deepStrictEqual(app.state().order, [0], "nový balíček ze splatných");
  }
});

test("shrnutí opuštěné odchodem do jiného panelu se po přepnutí jazyka neukáže (bod 14)", () => {
  for (const now of [at(8, 30), at(18, 0)]) {
    const { app: first } = summaryAfterPause();
    first.clock.now = now;
    first.el("flashcards").classList.remove("active");
    const app = switchLanguage(first, { onFlashcards: false });
    app.tick();
    app.build(); // příchod do Kartiček
    assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
    assert.strictEqual(summaryText(app), null);
    assert.strictEqual(sessionLine(app), null);
  }
});

test("opětovný klik ve shrnutí ho nechá i s řádkem, před pauzou, po ní i po přepnutí jazyka (bod 16)", () => {
  const clicks = { čip: (app) => app.chips[0].click(), záložka: (app) => app.refreshOpenDeck() };
  for (const [name, click] of Object.entries(clicks)) {
    for (const now of [at(8, 15) + PAUSE - SECOND, at(8, 15) + PAUSE, at(18, 0)]) {
      const { app } = summaryAfterPause();
      app.clock.now = now;
      const { session } = app.state();
      click(app);
      click(app);
      assert.strictEqual(app.state().session, session, name);
      assert.strictEqual(app.el("flashcardEmpty").hidden, false, name);
      assert.strictEqual(summaryText(app), "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗", name);
      assert.strictEqual(sessionLine(app), "Sezení od 8:00", name);
      assert.strictEqual(undoBtn(app).hidden, false, name);
      const next = switchLanguage(app);
      click(next);
      assert.strictEqual(summaryText(next), "Done, 2 answers: 1\u00a0✓ · 1\u00a0✗", name);
      assert.strictEqual(sessionLine(next), "Session since 8:00", name);
    }
  }
});

test("opětovný klik u karty po pauze: zmizí jen řádek, karta se nepřekreslí a Vrátit zůstane (body 17, 18)", () => {
  const clicks = { čip: (app) => app.chips[0].click(), záložka: (app) => app.refreshOpenDeck() };
  for (const [name, click] of Object.entries(clicks)) {
    for (const flipped of [false, true]) {
      const label = `${name}, otočená ${flipped}`;
      const app = makeApp({ dueWords: 4, clock: { now: at(8, 15) } });
      app.rate(false);
      app.el("flashcards").classList.add("active");
      if (flipped) app.el("flashcard").click();
      app.el(flipped ? "flashcardKnowBtn" : "flashcard").focus();
      const focused = focusState.active;
      const before = app.state();
      const stored = allStored(app);
      // Počítá každý zápis innerHTML, i se stejným obsahem.
      let renders = 0;
      for (const id of ["flashcardFront", "flashcardBack"]) {
        let html = app.el(id).innerHTML;
        Object.defineProperty(app.el(id), "innerHTML", { get: () => html, set: (v) => { renders++; html = v; } });
      }
      app.clock.now = at(8, 15) + PAUSE - SECOND;
      click(app);
      assert.strictEqual(sessionLine(app), "Sezení od 8:15", label + ": bez pauzy řádek zůstane");
      assert.strictEqual(app.state().session, before.session, label);
      app.clock.now = at(8, 15) + PAUSE;
      const refreshed = app.calls.dueRefresh;
      click(app);
      assert.strictEqual(app.calls.dueRefresh, refreshed + 1, label + ": počet se obnoví jednou");
      assert.strictEqual(sessionLine(app), null, label);
      const after = app.state();
      assert.deepStrictEqual(after.session, EMPTY_SESSION, label);
      assert.deepStrictEqual(after.order, [1, 2, 3], label);
      for (const k of ["order", "index", "flipped", "revealed", "pending"]) assert.deepStrictEqual(after[k], before[k], label + k);
      assert.strictEqual(app.el("flashcard").classList.contains("flipped"), flipped, label);
      assert.strictEqual(app.el("flashcardKnowBtn").disabled, !flipped, label);
      assert.strictEqual(after.undo, before.undo, label);
      assert.strictEqual(undoBtn(app).hidden, false, label);
      assert.strictEqual(renders, 0, label + ": karta se nepřekreslí");
      assert.strictEqual(focusState.active, focused, label);
      assert.strictEqual(allStored(app), stored, label);
    }
  }
});

test("odmítnuté Vrátit u karty po pauze skryje neplatný řádek (upřesnění bodu 18)", () => {
  const app = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
  app.rate(true);
  setSrs(app, "語0", { box: 5, due: at(20, 0) });
  app.clock.now = at(18, 0);
  undoBtn(app).click();
  assert.strictEqual(hintText(app), FAILED);
  assert.strictEqual(sessionLine(app), null);
  assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
  assert.deepStrictEqual(app.state().order, [1, 2]);
});

test("vrácené první hodnocení po pauze: sezení prázdné, i po Další dávce a po vypršené opravě (bod 20)", () => {
  const starts = {
    "rozdělaný balíček": () => {
      const app = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
      app.rate(false);
      app.clock.now = at(18, 0);
      app.rate(true);
      return app;
    },
    "Další dávka ze shrnutí": () => {
      const { app } = summaryAfterPause();
      nextBatch(app);
      app.rate(true); // jediná karta dávky, zase shrnutí
      return app;
    },
    "Další dávka po přepnutí jazyka": () => {
      const app = switchLanguage(summaryAfterPause().app);
      nextBatch(app);
      app.rate(true);
      return app;
    },
    "vypršená oprava": () => {
      const { app } = summaryAfterPause();
      undoBtn(app).click();
      app.clock.now = at(20, 0);
      rateShown(app, true);
      return app;
    },
  };
  for (const [name, start] of Object.entries(starts)) {
    for (const wait of [MIN, 3 * HOUR]) { // hned i po další pauze
      const app = start();
      assert.strictEqual(app.state().session.right + app.state().session.wrong, 1, name);
      app.clock.now += wait;
      undoBtn(app).click();
      assert.deepStrictEqual(app.state().session, EMPTY_SESSION, name);
      assert.strictEqual(sessionLine(app), null, name);
    }
  }
});

test("shrnutí přežije tik po pauze i přes půlnoc, Další dávka začne od nuly (bod 21)", () => {
  const { app } = summaryAfterPause();
  const { session } = app.state();
  for (const now of [at(8, 15) + PAUSE, at(18, 0), at(23, 59), at(0, 0, 1), at(7, 0, 1)]) {
    app.clock.now = now;
    app.tick();
    assert.strictEqual(app.state().session, session);
    assert.strictEqual(app.el("flashcardEmpty").hidden, false);
    assert.strictEqual(summaryText(app), "Hotovo, 2 odpovědi: 1\u00a0✓ · 1\u00a0✗");
    assert.strictEqual(sessionLine(app), "Sezení od 8:00");
  }
  nextBatch(app);
  assert.deepStrictEqual(app.state().session, EMPTY_SESSION);
  assert.strictEqual(sessionLine(app), null);
});

test("včerejší shrnutí na obrazovce jde opravit, přepnutí jazyka ho pak neobnoví (body 1, 2, 13)", () => {
  const { app, undone } = summaryAfterPause();
  app.clock.now = at(9, 0, 1);
  undoBtn(app).click();
  assert.deepStrictEqual(app.state().session, undone.session);
  assert.deepStrictEqual(snapshot(app), undone.data);
  rateShown(app, false);
  assert.strictEqual(summaryText(app), "Hotovo, 2 odpovědi: 0\u00a0✓ · 2\u00a0✗");
  assert.strictEqual(sessionLine(app), "Sezení od 8:00");
  const next = switchLanguage(app);
  assert.deepStrictEqual(next.state().session, EMPTY_SESSION);
  assert.strictEqual(summaryText(next), null);
});

test("Vrátit ze shrnutí před pauzou: Další dávka se měří od nového hodnocení (okrajový případ, jako dnes)", () => {
  for (const [ms, continues] of [[PAUSE - SECOND, true], [PAUSE, false]]) {
    const { app, undone } = summaryAfterPause();
    app.clock.now = at(9, 0);
    undoBtn(app).click();
    assert.deepStrictEqual(app.state().session, undone.session);
    app.clock.now = at(9, 5);
    rateShown(app, true);
    app.clock.now = at(9, 5) + ms;
    nextBatch(app);
    assert.strictEqual(sessionLine(app), continues ? "Sezení od 8:00" : null);
  }
});

test("druhá Další dávka po přepnutí jazyka se měří od posledního hodnocení, ne od začátku (bod 12)", () => {
  const { app: first } = summaryAfterPause();
  first.clock.now = at(9, 30);
  const app = switchLanguage(first);
  app.clock.now = at(9, 59);
  nextBatch(app);
  app.clock.now = at(10, 5);
  app.rate(false); // znovu shrnutí
  app.clock.now = at(10, 20);
  nextBatch(app);
  assert.strictEqual(sessionLine(app), "Session since 8:00");
  assert.deepStrictEqual(counts(app.state().session), { right: 1, wrong: 2, missed: [0], fixed: [] });
});

test("Vrátit v rozdělaném balíčku po pauze není oprava: nové sezení po odchodu pokračuje (shrnuti-po-pauze-zustane AC19)", () => {
  const app = makeApp({ dueWords: 3, clock: { now: at(8, 0) } });
  app.rate(false);
  app.rate(true);
  app.clock.now = at(18, 0);
  undoBtn(app).click();
  app.clock.now = at(18, 1);
  rateShown(app, true);
  app.clock.now = at(18, 5);
  app.build();
  assert.strictEqual(sessionLine(app), "Sezení od 18:01");
  assert.strictEqual(app.state().session.right, 1);
});
