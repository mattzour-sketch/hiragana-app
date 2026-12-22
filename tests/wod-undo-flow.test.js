"use strict";
// Chování „Vrátit“ po „Už znám“ ve Slově dne (docs/specs/uz-znam-vratit.md, body A1–A9, C25;
// docs/specs/vratit-zkratka-srozumitelnost.md: fokus po vrácení a hláška při odmítnutí):
// spouští skutečný blok Slova dne z app.js (od loadWordOfDayState po delegovaný listener)
// nad falešným DOM a localStorage v paměti, s řízeným časem (ochrana WOD_NEXT_GUARD_MS, půlnoc,
// zmizení potvrzení po UNDONE_SHOW_MS). Vrátit z klávesnice: docs/specs/vratit-zkratka-hned.md.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const appSrc = read("app.js");

const grab = (re, name) => {
  const m = appSrc.match(re);
  if (!m) throw new Error("V app.js chybí " + name);
  return m[0];
};
const fnSrc = (name) => grab(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"), name);
const constSrc = (name) => grab(new RegExp("^const " + name + " = [\\s\\S]*?;$", "m"), name);

// Blok Slova dne: od loadWordOfDayState po konec delegovaného listeneru (bez úvodního renderu).
const wodStart = appSrc.indexOf("function loadWordOfDayState() {");
const wodEnd = appSrc.indexOf("\nrenderWordOfDay();\n", wodStart);
if (wodStart === -1 || wodEnd === -1) throw new Error("V app.js chybí blok Slova dne");
const wodBlock = appSrc.slice(wodStart, wodEnd);

const FNS = [
  "segmentsToPlainText", "formatInterval", "localDateKey", "loadSrs", "saveSrs", "loadKanaStats",
  "saveKanaStats", "loadActivity", "addActivity", "recordActivity", "introduceInSrs", "introduceAsKnown",
  "introduceCard", "firstUnintroducedIndex", "undoStep", "srsUndoMatches", "applyUndo", "undoStoredStep",
  "parseWordOfDayState", "resolveWordOfDay", "nextWordOfDayState", "sentencesForCard",
];
const SRC = [
  constSrc("SRS_KEY"), constSrc("KANA_STATS_KEY"), constSrc("ACTIVITY_KEY"), constSrc("WOD_KEY"),
  grab(/^const SRS_INTERVALS_MS = \[[\s\S]*?^\];/m, "SRS_INTERVALS_MS"),
  constSrc("SRS_MASTERED_BOX"), constSrc("UNDONE_SHOW_MS"),
  ...FNS.map(fnSrc),
  wodBlock,
].join("\n");
const I18N_SRC = read("i18n.js");
const DATA_SRC = read("data.js");

const RealDate = Date;

function makeWod({ now, store = new Map() }) {
  const clock = { now };
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(clock.now); }
    static now() { return clock.now; }
  }
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  let handler = null;
  // focused = selektory, na které šel fokus (jen prvky, které aktuální HTML obsahuje).
  const focused = [];
  const wodContentEl = {
    innerHTML: "",
    addEventListener: (type, fn) => { if (type === "click") handler = fn; },
    querySelector: (sel) => {
      const cls = sel.replace(/^\./, "");
      if (!new RegExp(`class="(?:[^"]* )?${cls}["\\s]`).test(wodContentEl.innerHTML)) return null;
      return { focus: (opts) => focused.push({ sel, opts }) };
    },
  };
  const statusClasses = new Set();
  const wodStatusEl = {
    textContent: "",
    style: { height: "" },
    classList: { add: (c) => statusClasses.add(c), remove: (c) => statusClasses.delete(c) },
    getBoundingClientRect: () => ({ height: wodStatusEl.textContent ? 41.5 : 0 }),
  };
  // Časovače nad `clock`: spouští je jen advance(ms).
  const timers = new Map();
  let timerId = 0;
  const setTimeout = (fn, ms) => { timers.set(++timerId, { fn, at: clock.now + ms }); return timerId; };
  const clearTimeout = (id) => { timers.delete(id); };
  const advance = (ms) => {
    const end = clock.now + ms;
    for (;;) {
      const next = [...timers].filter(([, x]) => x.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      timers.delete(next[0]);
      clock.now = Math.max(clock.now, next[1].at);
      next[1].fn();
    }
    clock.now = end;
  };
  const els = { wodContent: wodContentEl, wodStatus: wodStatusEl };
  const document = { getElementById: (id) => els[id] || null };
  const calls = { showTab: [], scroll: 0, dueRefresh: 0 };
  const box = {};
  // eslint-disable-next-line no-new-func
  new Function(
    "Date", "localStorage", "document", "box", "calls", "setTimeout", "clearTimeout",
    I18N_SRC + "\n" + DATA_SRC + "\n" +
    "const window = { scrollTo: () => { calls.scroll++; } };\n" +
    "const refreshDueCount = () => { calls.dueRefresh++; };\n" +
    "const dueCardIndices = () => [];\n" +
    "const setFlashcardMode = () => {};\n" +
    "const showTab = (id) => { calls.showTab.push(id); };\n" +
    "const speak = () => {};\n" +
    "const segmentsToHtml = () => ''; const meaningHtml = () => ''; const noteText = () => '';\n" +
    "const exampleSegmentsToHtml = () => ''; const sentenceTranslation = () => '';\n" +
    "const toggleGloss = () => {}; const hideGloss = () => {}; const glossForToken = () => null;\n" +
    SRC +
    "\n; box.render = renderWordOfDay; box.FLASHCARDS = FLASHCARDS; box.t = t;" +
    " box.key = (i) => segmentsToPlainText(FLASHCARDS[i].segments); box.localDateKey = localDateKey;" +
    " box.undo = () => wodUndo; box.GUARD = WOD_NEXT_GUARD_MS;"
  )(FakeDate, localStorage, document, box, calls, setTimeout, clearTimeout);

  // Klik na prvek s data-action (jen pokud je v aktuálním HTML, jinak by na něj nešlo klepnout).
  const has = (action) => wodContentEl.innerHTML.includes(`data-action="${action}"`);
  // detail 1 = myš nebo dotyk, 0 = klávesnice (Enter/mezerník na tlačítku i click() ze zkratky).
  const click = (action, detail = 1) => {
    const actionEl = { dataset: { action }, textContent: "" };
    const target = { closest: (sel) => (sel === "[data-action]" ? actionEl : null) };
    handler({ target, detail });
  };
  const raw = (k) => (store.has(k) ? store.get(k) : null);
  const obj = (k) => JSON.parse(raw(k) || "{}");
  return { box, clock, store, html: () => wodContentEl.innerHTML, status: () => wodStatusEl.textContent, has, click, raw, obj, calls, focused,
    advance, timers, spent: () => ({ on: statusClasses.has("wod-undone-spent"), height: wodStatusEl.style.height }) };
}

const HOUR = 3_600_000;
// Místní poledne, ať se den nemění, pokud ho test výslovně nepřetočí.
const NOON = new RealDate(2026, 11, 19, 12, 0, 0).getTime();
const TODAY = "2026-12-19";

const later = (app, ms) => { app.clock.now += ms; };
const pastGuard = (app) => later(app, app.box.GUARD + 1);

test("Vrátit po Už znám: SRS, aktivita i stav Slova dne jako před kliknutím, obrazovka s A (A1, A3–A6)", () => {
  const store = new Map([
    ["hiragana-activity", JSON.stringify({ "2026-12-18": 2, [TODAY]: 4 })],
    ["hiragana-srs", JSON.stringify({})],
  ]);
  const app = makeWod({ now: NOON, store });
  app.box.render();
  const A = app.box.key(0);
  const B = app.box.key(1);
  const before = { srs: app.raw("hiragana-srs"), act: app.raw("hiragana-activity"), wod: app.raw("hiragana-word-of-day") };
  assert.strictEqual(JSON.parse(before.wod).key, A);
  const htmlBefore = app.html();
  assert.ok(app.has("known") && app.has("learn"));

  app.click("known");
  assert.deepStrictEqual(app.obj("hiragana-srs")[A].box, 3);
  assert.strictEqual(app.obj("hiragana-activity")[TODAY], 5);
  assert.strictEqual(JSON.parse(app.raw("hiragana-word-of-day")).key, B);
  assert.ok(app.html().includes("wod-known-note"));
  assert.ok(app.has("undo"), "poznámka obsahuje Vrátit");
  assert.ok(app.html().includes(`>${app.box.t("common.undo")}</button>`));

  pastGuard(app);
  assert.strictEqual(app.status(), "", "Už znám se do live regionu nepíše");
  const scrollBefore = app.calls.scroll;
  app.click("undo");
  assert.strictEqual(app.status(), "Vráceno: " + A);
  assert.strictEqual(app.calls.scroll, scrollBefore + 1, "výsledek je nahoře, stránka se tam vrátí");
  assert.strictEqual(app.raw("hiragana-srs"), before.srs, "SRS řetězcově shodné");
  assert.strictEqual(app.raw("hiragana-activity"), before.act, "aktivita řetězcově shodná");
  assert.strictEqual(app.raw("hiragana-word-of-day"), before.wod, "stav Slova dne řetězcově shodný");
  assert.strictEqual(app.html(), htmlBefore, "obrazovka jako před Už znám (bez poznámky)");
  assert.strictEqual(app.box.undo(), null);
  // Fokus na obnoveném slově, ne na Už znám ani Naučeno (zkratka Vrátit AC20, AC27).
  assert.deepStrictEqual(app.focused, [{ sel: ".wod-word", opts: { preventScroll: true } }]);
  assert.ok(!app.html().includes(app.box.t("common.undoFailed")));
});

test("Vrátit zachová pořadí n (n. slovo dnes) i stav bez n (A4)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  // „Další slovo“ → druhé slovo dne (n = 2).
  app.store.set("hiragana-srs", JSON.stringify({ [A]: { box: 0, due: NOON + HOUR } }));
  app.click("next");
  const wodN = app.raw("hiragana-word-of-day");
  assert.strictEqual(JSON.parse(wodN).n, 2);
  pastGuard(app);
  app.click("known");
  assert.strictEqual(JSON.parse(app.raw("hiragana-word-of-day")).n, 3);
  pastGuard(app);
  app.click("undo");
  assert.strictEqual(app.raw("hiragana-word-of-day"), wodN);
  assert.ok(app.html().includes(app.box.t("wod.nth", { n: 2 })), "ukazatel pořadí 2. slovo dnes");
});

test("Vrátit během ochrany po Už znám nereaguje, po ní funguje (A8)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  app.click("known");
  later(app, 100);
  app.click("undo");
  assert.ok(app.obj("hiragana-srs")[A], "během ochrany se nic nevrátí");
  assert.ok(app.has("undo"), "Vrátit zůstává");
  pastGuard(app);
  app.click("undo");
  assert.strictEqual(app.obj("hiragana-srs")[A], undefined);
});

test("dvojklik na Vrátit: druhé klepnutí nezavede A přes Už znám ani Naučeno (A8, pravidlo 4)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  app.click("known");
  pastGuard(app);
  app.click("undo");
  later(app, 50);
  for (const action of ["undo", "known", "learn", "next"]) app.click(action);
  assert.strictEqual(app.obj("hiragana-srs")[A], undefined, "A není v SRS");
  assert.ok(!app.has("undo"));
});

test("Už znám, které nic nezapsalo, Vrátit nenabídne (A2)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  // Druhá záložka mezitím slovo zavedla.
  app.store.set("hiragana-srs", JSON.stringify({ [A]: { box: 0, due: NOON + HOUR } }));
  app.click("known");
  assert.ok(!app.has("undo"));
  assert.strictEqual(app.box.undo(), null);
});

test("prázdný stav po posledním slově: Vrátit ukáže poslední slovo jako nezavedené (A1, A9)", () => {
  const app = makeWod({ now: NOON });
  const last = app.box.FLASHCARDS.length - 1;
  const srs = {};
  for (let i = 0; i < last; i++) srs[app.box.key(i)] = { box: 1, due: NOON + HOUR };
  app.store.set("hiragana-srs", JSON.stringify(srs));
  app.box.render();
  assert.strictEqual(JSON.parse(app.raw("hiragana-word-of-day")).key, app.box.key(last));
  app.click("known");
  assert.ok(app.html().includes(app.box.t("wod.allInReview")));
  assert.ok(app.has("undo"), "Vrátit i v prázdném stavu");
  pastGuard(app);
  app.click("undo");
  assert.deepStrictEqual(app.obj("hiragana-srs"), srs);
  assert.ok(app.has("known") && app.has("learn"), "poslední slovo zpět jako nezavedené");
  assert.deepStrictEqual(app.focused.map((f) => f.sel), [".wod-word"]);
});

test("odchod a návrat (render bez poznámky) Vrátit zahodí (A7)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  app.click("known");
  app.box.render(); // showTab("wordOfDay")
  assert.ok(!app.has("undo"));
  pastGuard(app);
  const scrollBefore = app.calls.scroll;
  app.click("undo"); // zastaralé klepnutí
  assert.strictEqual(app.status(), "", "zastaralé klepnutí nic nepotvrdí");
  assert.strictEqual(app.calls.scroll, scrollBefore, "zastaralé klepnutí neroluje");
  assert.strictEqual(app.obj("hiragana-srs")[A].box, 3, "krok už vrátit nejde");
  assert.ok(!app.html().includes(app.box.t("common.undoFailed")), "zastaralé klepnutí hlášku neukáže");
  assert.deepStrictEqual(app.focused, []);
});

test("změna jinde: Vrátit nic nepřepíše a ukáže skutečný stav (C25)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  const B = app.box.key(1);
  app.click("known");
  const changed = { [A]: { box: 5, due: NOON + 99 * HOUR } };
  app.store.set("hiragana-srs", JSON.stringify(changed));
  const act = app.raw("hiragana-activity");
  pastGuard(app);
  const scrollBefore = app.calls.scroll;
  app.click("undo");
  assert.strictEqual(app.status(), "", "čte se fokusem, ne podruhé z live regionu");
  assert.strictEqual(app.calls.scroll, scrollBefore + 1);
  assert.deepStrictEqual(app.obj("hiragana-srs"), changed);
  assert.strictEqual(app.raw("hiragana-activity"), act, "aktivita se neodečte");
  assert.strictEqual(JSON.parse(app.raw("hiragana-word-of-day")).key, B, "stav Slova dne se nepřepíše");
  assert.ok(!app.has("undo"));
  // Hláška na místě poznámky, fokus na ní (zkratka Vrátit AC21, AC25).
  const msg = app.box.t("common.undoFailed");
  assert.strictEqual(msg, "Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.");
  assert.ok(app.html().includes(`<p class="wod-known-note wod-undo-failed" tabindex="-1">${msg}</p>`));
  assert.deepStrictEqual(app.focused, [{ sel: ".wod-undo-failed", opts: { preventScroll: true } }]);
  // Další render hlášku smaže (AC26).
  app.box.render();
  assert.ok(!app.html().includes(msg));
});

test("změna jinde v prázdném stavu: hláška v bloku prázdného stavu, fokus na ní (zkratka Vrátit AC21, AC25)", () => {
  const app = makeWod({ now: NOON });
  const last = app.box.FLASHCARDS.length - 1;
  const srs = {};
  for (let i = 0; i < last; i++) srs[app.box.key(i)] = { box: 1, due: NOON + HOUR };
  app.store.set("hiragana-srs", JSON.stringify(srs));
  app.box.render();
  app.click("known");
  const changed = { ...app.obj("hiragana-srs"), [app.box.key(last)]: { box: 5, due: NOON + 99 * HOUR } };
  app.store.set("hiragana-srs", JSON.stringify(changed));
  pastGuard(app);
  app.click("undo");
  assert.deepStrictEqual(app.obj("hiragana-srs"), changed);
  assert.ok(app.html().includes(app.box.t("wod.allInReview")));
  assert.ok(app.html().includes(app.box.t("common.undoFailed")));
  assert.ok(!app.has("undo"));
  assert.deepStrictEqual(app.focused.map((f) => f.sel), [".wod-undo-failed"]);
});

test("hlášku o odmítnutém vrácení smaže i Už znám, Naučeno a Další slovo (zkratka Vrátit AC26)", () => {
  for (const action of ["known", "learn", "next"]) {
    const app = makeWod({ now: NOON });
    app.box.render();
    const A = app.box.key(0);
    app.click("known");
    app.store.set("hiragana-srs", JSON.stringify({ [A]: { box: 5, due: NOON + 99 * HOUR } }));
    pastGuard(app);
    app.click("undo");
    const msg = app.box.t("common.undoFailed");
    assert.ok(app.html().includes(msg), action);
    pastGuard(app);
    if (action === "next") {
      // „Další slovo“ je jen u zavedeného slova: B zavést Naučeno, pak Další slovo.
      app.click("learn");
      pastGuard(app);
    }
    assert.ok(app.has(action), action);
    app.click(action);
    assert.ok(!app.html().includes(msg), action);
  }
});

test("Už znám ve 23:59, Vrátit po půlnoci: aktivita −1 u dne kroku, render ukáže A jako Dnes", () => {
  const evening = new RealDate(2026, 11, 18, 23, 59, 59, 900).getTime();
  const store = new Map([["hiragana-activity", JSON.stringify({ "2026-12-18": 3 })]]);
  const app = makeWod({ now: evening, store });
  app.box.render();
  const A = app.box.key(0);
  app.click("known");
  assert.strictEqual(app.obj("hiragana-activity")["2026-12-18"], 4);
  app.clock.now = new RealDate(2026, 11, 19, 0, 0, 1).getTime();
  app.click("undo");
  assert.deepStrictEqual(app.obj("hiragana-activity"), { "2026-12-18": 3 });
  assert.strictEqual(app.obj("hiragana-srs")[A], undefined);
  const wod = JSON.parse(app.raw("hiragana-word-of-day"));
  assert.deepStrictEqual(wod, { date: TODAY, key: A });
  assert.ok(app.html().includes(app.box.t("wod.today")));
  assert.strictEqual(app.status(), "Vráceno: " + A);
});

test("Vrátit po půlnoci, obrazovka ukáže jiné slovo: potvrzení uvádí vrácené (vratit-potvrzeni-zkratka)", () => {
  const app = makeWod({ now: new RealDate(2026, 11, 18, 23, 59, 0).getTime() });
  app.box.render();
  const A = app.box.key(0);
  app.click("known");
  // Snímek stavu Slova dne ukazuje na jiné slovo než to vrácené.
  const other = app.box.key(5);
  app.box.undo().wod = { date: TODAY, key: other };
  app.clock.now = new RealDate(2026, 11, 19, 0, 1, 0).getTime();
  app.click("undo");
  assert.strictEqual(JSON.parse(app.raw("hiragana-word-of-day")).key, other);
  assert.strictEqual(app.status(), "Vráceno: " + A);
});

test("potvrzení smaže další render, Už znám, Naučeno i Další slovo (vratit-potvrzeni-zkratka AC5)", () => {
  for (const action of ["render", "known", "learn", "next"]) {
    const app = makeWod({ now: NOON });
    app.box.render();
    app.click("known");
    pastGuard(app);
    app.click("undo");
    assert.notStrictEqual(app.status(), "", action);
    pastGuard(app);
    if (action === "render") app.box.render();
    else app.click(action);
    assert.strictEqual(app.status(), "", action);
  }
});

// --- Vrátit z klávesnice hned a potvrzení, které zmizí (docs/specs/vratit-zkratka-hned.md) ---

const KEYBOARD = 0;
const NO_SPACE = { on: false, height: "" };

test("Vrátit z klávesnice do 700 ms po Už znám vrátí hned, jako po ochraně (body 1, 2)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  const wod = app.raw("hiragana-word-of-day");
  const html = app.html();
  app.click("known");
  const scroll = app.calls.scroll;
  app.advance(50);
  app.click("undo", KEYBOARD);
  assert.deepStrictEqual(app.obj("hiragana-srs"), {});
  assert.deepStrictEqual(app.obj("hiragana-activity"), {});
  assert.strictEqual(app.raw("hiragana-word-of-day"), wod);
  assert.strictEqual(app.html(), html);
  assert.strictEqual(app.status(), "Vráceno: " + A);
  assert.strictEqual(app.calls.scroll, scroll + 1);
  assert.deepStrictEqual(app.focused, [{ sel: ".wod-word", opts: { preventScroll: true } }]);
});

test("vrácení z klávesnice ochranu nezruší ani neprodlouží (bod 4)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  app.click("known"); // čas 0
  app.advance(200);
  app.click("undo", KEYBOARD);
  app.advance(200); // čas 400
  for (const action of ["known", "learn", "review"]) app.click(action);
  assert.deepStrictEqual(app.obj("hiragana-srs"), {});
  assert.deepStrictEqual(app.calls.showTab, []);
  app.advance(350); // čas 750
  app.click("known");
  assert.strictEqual(app.obj("hiragana-srs")[A].box, 3);
});

test("ostatní akce mají ochranu i z klávesnice (bod 5)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  app.click("known", KEYBOARD);
  const srs = app.raw("hiragana-srs");
  const wod = app.raw("hiragana-word-of-day");
  app.advance(100);
  for (const action of ["known", "learn", "next", "review"]) app.click(action, KEYBOARD);
  assert.strictEqual(app.raw("hiragana-srs"), srs);
  assert.strictEqual(app.raw("hiragana-word-of-day"), wod);
  assert.deepStrictEqual(app.calls.showTab, []);
});

test("po vrácení z klávesnice jde hned vrátit i další Už znám (bod 8)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const A = app.box.key(0);
  app.click("known");
  app.click("undo", KEYBOARD);
  pastGuard(app);
  app.click("known");
  assert.ok(app.obj("hiragana-srs")[A]);
  app.click("undo", KEYBOARD);
  assert.deepStrictEqual(app.obj("hiragana-srs"), {});
  assert.strictEqual(app.status(), "Vráceno: " + A);
});

test("změna jinde a Vrátit z klávesnice do 700 ms: odmítnutí hned, bez zápisu (bod 9)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  app.click("known");
  const changed = JSON.stringify({ [app.box.key(0)]: { box: 5, due: NOON + 99 * HOUR } });
  app.store.set("hiragana-srs", changed);
  const act = app.raw("hiragana-activity");
  app.click("undo", KEYBOARD);
  assert.strictEqual(app.raw("hiragana-srs"), changed);
  assert.strictEqual(app.raw("hiragana-activity"), act);
  assert.ok(app.html().includes("wod-undo-failed"));
  assert.strictEqual(app.status(), "");
});

test("potvrzení po 4 s zmizí, místo zůstane do dalšího renderu a nic se nepřekreslí (body 11–13, 15)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  app.click("known");
  app.click("undo", KEYBOARD);
  const html = app.html();
  const renders = app.calls.dueRefresh;
  const focuses = app.focused.length;
  const scroll = app.calls.scroll;
  app.advance(3999);
  assert.strictEqual(app.status(), "Vráceno: " + app.box.key(0));
  assert.deepStrictEqual(app.spent(), NO_SPACE);
  app.advance(1);
  assert.strictEqual(app.status(), "");
  assert.deepStrictEqual(app.spent(), { on: true, height: "41.5px" });
  assert.strictEqual(app.html(), html);
  assert.strictEqual(app.calls.dueRefresh, renders, "bez renderu");
  assert.strictEqual(app.focused.length, focuses);
  assert.strictEqual(app.calls.scroll, scroll);
  app.box.render();
  assert.deepStrictEqual(app.spent(), NO_SPACE);
});

test("starý čas nesmaže novější potvrzení ani se nedotkne poznámky Už znám (body 16, 17)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  const text = "Vráceno: " + app.box.key(0);
  app.click("known");
  app.click("undo", KEYBOARD); // potvrzení 1 v čase 0
  app.advance(1000);
  app.click("known");
  app.advance(1000);
  app.click("undo", KEYBOARD); // potvrzení 2 v čase 2 000
  app.advance(3999);
  assert.strictEqual(app.status(), text, "nové potvrzení má celé 4 s");
  app.advance(1);
  assert.strictEqual(app.status(), "");
  // Poznámka Už znám místo potvrzení: starý čas nezaloží prázdné místo ani neskryje Vrátit.
  app.click("known");
  app.click("undo", KEYBOARD);
  app.advance(1000);
  app.click("known");
  app.advance(10_000);
  assert.ok(app.has("undo"));
  assert.deepStrictEqual(app.spent(), NO_SPACE);
});

test("odmítnutí samo nezmizí a nezůstane po něm místo po dřívějším potvrzení (body 21, 22)", () => {
  const app = makeWod({ now: NOON });
  app.box.render();
  app.click("known");
  app.click("undo", KEYBOARD);
  app.advance(1000);
  app.click("known");
  app.store.set("hiragana-srs", JSON.stringify({ [app.box.key(0)]: { box: 5, due: NOON + 99 * HOUR } }));
  app.click("undo", KEYBOARD);
  assert.strictEqual(app.timers.size, 0);
  app.advance(10_000);
  assert.ok(app.html().includes(app.box.t("common.undoFailed")));
  assert.strictEqual(app.status(), "");
  assert.deepStrictEqual(app.spent(), NO_SPACE);
});
