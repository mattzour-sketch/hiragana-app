"use strict";
// Sloučení záložek: chování SKUTEČNÉHO showTab, kliků na skupinu/podzáložku,
// přepnutí jazyka a obnovy hiragana-return-tab z app.js nad falešným DOM,
// který se staví z index.html (lišta, přepínače, panely).
// Doplňuje tab-groups.test.js, který hlídá jen data a čisté helpery.
// Spustit z adresáře hiragana-app:  node --test
//
// localStorage i sessionStorage jsou mapy v paměti, na reálná data se nesahá.

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");
const indexSrc = fs.readFileSync(path.join(root, "index.html"), "utf8");

const grab = (re, what) => {
  const m = appSrc.match(re);
  if (!m) throw new Error("Nenalezeno v app.js: " + what);
  return m[0];
};
const fnSrc = (name) => grab(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"), name);
const constSrc = (name) => grab(new RegExp("^const " + name + " = [\\s\\S]*?;$", "m"), name);
// Blok od komentáře „// --- Tabs ---“ po listenery .subtab-btn (včetně).
const tabsBlock = grab(/^const TAB_GROUPS = [\s\S]*?^document\.querySelectorAll\("\.subtab-btn"\)[\s\S]*?^}\);$/m, "Tabs blok");
// Přepnutí jazyka (listener .lang-btn) a obnova návratu na konci souboru.
const langBlock = grab(/^document\.querySelectorAll\("\.lang-btn"\)\.forEach\(btn => \{\n  btn\.addEventListener[\s\S]*?^}\);$/m, "přepnutí jazyka");
const returnBlock = grab(/^const returnTab = [\s\S]*$/m, "obnova returnTab");

const attr = (tag, name) => {
  const m = tag.match(new RegExp("\\s" + name + "=\"([^\"]*)\""));
  return m ? m[1] : null;
};

// Falešné prvky: classList, dataset, hidden, atributy, click listenery.
function makeEl(tag, extra = {}) {
  const classes = new Set((attr(tag, "class") || "").split(/\s+/).filter(Boolean));
  const attrs = {};
  for (const m of tag.matchAll(/\s([a-z-]+)(?:="([^"]*)")?/g)) attrs[m[1]] = m[2] === undefined ? "" : m[2];
  const dataset = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("data-")) dataset[k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
  }
  const listeners = [];
  return Object.assign({
    id: attrs.id || "",
    dataset,
    hidden: "hidden" in attrs,
    attrs,
    classList: {
      contains: (c) => classes.has(c),
      toggle: (c, on) => { if (on) classes.add(c); else classes.delete(c); },
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return k in attrs ? attrs[k] : null; },
    addEventListener(type, fn) { if (type === "click") listeners.push(fn); },
    click() { listeners.forEach((fn) => fn()); },
  }, extra);
}

function buildDom() {
  const navHtml = indexSrc.match(/<nav class="tabs">([\s\S]*?)<\/nav>/)[1];
  const tabBtns = [...navHtml.matchAll(/<button\b[^>]*>/g)].map((m) => makeEl(m[0]));
  const subtabs = [...indexSrc.matchAll(/(<div class="subtabs"[^>]*>)([\s\S]*?)<\/div>/g)].map((m) => {
    const btns = [...m[2].matchAll(/<button\b[^>]*>/g)].map((b) => makeEl(b[0]));
    return makeEl(m[1], { buttons: btns, querySelectorAll: (sel) => (sel === ".subtab-btn" ? btns : []) });
  });
  const subtabBtns = subtabs.flatMap((s) => s.buttons);
  const panels = [...indexSrc.matchAll(/<section id="[^"]+" class="tab-panel[^"]*">/g)].map((m) => makeEl(m[0]));
  const langBtns = [makeEl('<button class="lang-btn" data-lang="cs">'), makeEl('<button class="lang-btn" data-lang="en">')];
  const lists = { ".tab-btn": tabBtns, ".subtabs": subtabs, ".subtab-btn": subtabBtns, ".tab-panel": panels, ".lang-btn": langBtns };
  const document = {
    querySelectorAll: (sel) => {
      if (!(sel in lists)) throw new Error("Nečekaný selektor: " + sel);
      return lists[sel];
    },
    querySelector: (sel) => {
      if (sel === ".tab-panel.active") return panels.find((p) => p.classList.contains("active")) || null;
      const m = sel.match(/^\.tab-btn\[data-group="([^"]*)"\]$/);
      if (m) return tabBtns.find((b) => b.dataset.group === m[1]) || null;
      throw new Error("Nečekaný selektor: " + sel);
    },
  };
  return { document, tabBtns, subtabs, subtabBtns, panels, langBtns };
}

// Prostředí: skutečný Tabs blok z app.js; háky panelů jsou počítadla.
function makeApp({ local = {}, session = {}, typingKey = "vocab|", savedReview = { closed: false } } = {}) {
  const mkStorage = (init) => {
    const store = new Map(Object.entries(init));
    return {
      store,
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    };
  };
  const localStorage = mkStorage(local);
  const sessionStorage = mkStorage(session);
  const dom = buildDom();
  const document = dom.document;
  const calls = {
    progress: 0, flashcards: 0, flashcardsRefresh: 0, typingStart: 0, wordOfDay: 0, scroll: 0, reload: 0,
    speechCancel: 0, quizHold: 0, quizResume: 0, dueRefresh: 0, flashcardRender: 0,
    // Pořadí volání kolem sezení Opakování a přepnutí jazyka.
    seq: [],
  };
  // Hlas prohlížeče a odložený posun Kvízu jen počítáme.
  const speechSynthesis = { cancel: () => { calls.speechCancel++; } };
  const window = { speechSynthesis };
  const holdQuizAdvance = () => { calls.quizHold++; };
  const resumeQuizAdvance = () => { calls.quizResume++; };
  const env = { dom, calls, localStorage, sessionStorage, typingKey };
  const tabsEl = { scrollTo: () => { calls.scroll++; } };
  const tabScrollTarget = () => 0;
  const renderProgress = () => { calls.progress++; };
  // Balíček Kartiček: prázdný stav ovládá test přes env.setOrder.
  let flashcardOrder = [0];
  env.setOrder = (order) => { flashcardOrder = order; };
  // Jako skutečný renderFlashcard: na prvním řádku obnoví počet k opakování.
  const renderFlashcard = () => { calls.flashcardRender++; refreshDueCount(); };
  // Jako skutečný buildFlashcardDeck: na konci vykreslí kartu (a tím obnoví počet).
  const buildFlashcardDeck = () => { calls.flashcards++; calls.seq.push("buildFlashcardDeck"); renderFlashcard(); };
  // Sezení Opakování přes přepnutí jazyka: jen zapisujeme volání.
  const saveReviewSessionForReload = () => {
    calls.seq.push("save:" + sessionStorage.getItem("hiragana-return-tab") + ":reload=" + calls.reload);
  };
  const takeSavedReviewSession = () => { calls.seq.push("take"); return savedReview; };
  const restoreReviewSession = (saved, showSummary) => {
    assert.strictEqual(saved, savedReview);
    calls.seq.push("restore:" + showSummary);
  };
  // Pauza sezení se tu neřeší (kryje ji flashcard-review-flow.test.js).
  const dropPausedReviewSession = () => {};
  // Opakovaný klik na otevřené Kartičky balíček nepřestaví, jen obnoví počty:
  // SKUTEČNÁ refreshOpenDeck z app.js, obalená počítadlem (viz eval níže).
  const renderWordOfDay = () => { calls.wordOfDay++; };
  // Číslo na záložce Kartičky (U3) se obnovuje při každém přepnutí; jen počítáme.
  const refreshDueCount = () => { calls.dueRefresh++; };
  const typingSettingsKey = () => env.typingKey;
  let typingRoundKey = null;
  const startTypingRound = () => { calls.typingStart++; typingRoundKey = env.typingKey; };
  const location = { reload: () => { calls.reload++; calls.seq.push("reload"); } };
  let lang = "cs";
  const LANG_KEY = "hiragana-lang";
  const RETURN_TAB_KEY = "hiragana-return-tab";
  eval(
    fnSrc("refreshOpenDeck").replace("function refreshOpenDeck(", "function realRefreshOpenDeck(") + "\n" +
    "function refreshOpenDeck() { calls.flashcardsRefresh++; realRefreshOpenDeck(); }\n" +
    tabsBlock + "\n" + langBlock + "\n" +
    // Start jako na konci app.js: startTypingRound() před obnovou návratu.
    "startTypingRound();\n" + returnBlock +
    "\n; env.showTab = showTab; env.subtabs = () => subtabs; env.typingRoundKey = () => typingRoundKey;"
  );
  env.active = () => ({
    group: dom.tabBtns.filter((b) => b.classList.contains("active")).map((b) => b.dataset.group),
    panels: dom.panels.filter((p) => p.classList.contains("active")).map((p) => p.id),
    switchers: dom.subtabs.filter((s) => !s.hidden).map((s) => s.dataset.group),
    pressed: dom.subtabs.filter((s) => !s.hidden)
      .flatMap((s) => s.buttons.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.tab)),
  });
  env.group = (id) => dom.tabBtns.find((b) => b.dataset.group === id);
  env.sub = (id) => dom.subtabBtns.find((b) => b.dataset.tab === id);
  env.stored = () => {
    const v = localStorage.getItem("hiragana-subtabs");
    return v === null ? null : JSON.parse(v);
  };
  return env;
}

const GROUP_OF = {
  wordOfDay: "wordOfDay", flashcards: "flashcards", quiz: "practice", typing: "practice",
  sentences: "phrases", conversations: "phrases", grammar: "phrases", builder: "phrases",
  read: "kana", progress: "progress",
};

test("start bez návratu: Slovo dne, oba přepínače skryté, paměť se nezapíše (AK2)", () => {
  const app = makeApp();
  assert.deepStrictEqual(app.active(), { group: ["wordOfDay"], panels: ["wordOfDay"], switchers: [], pressed: [] });
  assert.strictEqual(app.stored(), null);
});

test("showTab(id) pro všech 10 panelů: správná skupina, podzáložka a jediný panel (AK3, AK17)", () => {
  const app = makeApp();
  for (const [id, group] of Object.entries(GROUP_OF)) {
    app.showTab(id);
    const multi = group === "practice" || group === "phrases";
    assert.deepStrictEqual(app.active(), {
      group: [group], panels: [id], switchers: multi ? [group] : [], pressed: multi ? [id] : [],
    }, id);
  }
});

test("showTab s neznámým id nic nezmění (žádná prázdná stránka)", () => {
  const app = makeApp();
  app.showTab("grammar");
  for (const bad of ["xyz", "", null, undefined, "phrases", "practice", "kana"]) {
    app.showTab(bad);
    assert.deepStrictEqual(app.active().panels, ["grammar"], String(bad));
  }
});

test("klik na skupinu otevře zapamatovanou podzáložku, skupiny se nepletou (AK11–AK14)", () => {
  const app = makeApp();
  app.group("phrases").click();
  assert.deepStrictEqual(app.active().panels, ["sentences"], "bez paměti první podzáložka");
  app.group("practice").click();
  assert.deepStrictEqual(app.active().panels, ["quiz"]);
  app.sub("typing").click();
  app.group("phrases").click();
  app.sub("builder").click();
  app.group("flashcards").click();
  app.group("practice").click();
  assert.deepStrictEqual(app.active().panels, ["typing"]);
  app.group("phrases").click();
  assert.deepStrictEqual(app.active().panels, ["builder"]);
  // Klik na už aktivní skupinu nechá otevřenou podzáložku.
  app.sub("conversations").click();
  app.group("phrases").click();
  assert.deepStrictEqual(app.active().panels, ["conversations"]);
  assert.deepStrictEqual(app.stored(), { practice: "typing", phrases: "conversations" });
});

test("odkaz showTab(\"quiz\") přepíše zapamatované Psaní (AK15, AK18)", () => {
  const app = makeApp({ local: { "hiragana-subtabs": JSON.stringify({ practice: "typing", phrases: "grammar" }) } });
  app.showTab("quiz");
  assert.deepStrictEqual(app.stored(), { practice: "quiz", phrases: "grammar" });
  app.group("progress").click();
  app.group("practice").click();
  assert.deepStrictEqual(app.active().panels, ["quiz"]);
});

test("skrytý panel nemluví: odchod z Kvízu zastaví hlas a podrží posun, návrat ho dokončí (bod 8)", () => {
  const app = makeApp();
  app.showTab("quiz");
  assert.strictEqual(app.calls.quizResume, 1, "vstup do Kvízu dokončí podržený posun");
  const cancelled = app.calls.speechCancel;
  app.sub("typing").click();
  assert.strictEqual(app.calls.speechCancel, cancelled + 1, "přepnutí panelu zastaví hlas");
  assert.strictEqual(app.calls.quizHold, 1, "odchod z Kvízu podrží posun");
  app.group("progress").click();
  assert.strictEqual(app.calls.quizHold, 1, "odchod z jiného panelu Kvíz nepodrží");
  app.showTab("quiz");
  assert.strictEqual(app.calls.quizResume, 2);
  // Klik na už otevřený Kvíz nic nezastaví ani nepodrží.
  const before = app.calls.speechCancel;
  app.sub("quiz").click();
  assert.strictEqual(app.calls.speechCancel, before);
  assert.strictEqual(app.calls.quizHold, 1);
});

test("paměť přežije restart: nová instance čte hiragana-subtabs (AK16)", () => {
  const first = makeApp();
  first.group("phrases").click();
  first.sub("grammar").click();
  first.group("practice").click();
  first.sub("typing").click();
  const saved = first.localStorage.getItem("hiragana-subtabs");
  const second = makeApp({ local: { "hiragana-subtabs": saved } });
  assert.deepStrictEqual(second.active().panels, ["wordOfDay"], "start dál na Slově dne");
  second.group("phrases").click();
  assert.deepStrictEqual(second.active().panels, ["grammar"]);
  second.group("practice").click();
  assert.deepStrictEqual(second.active().panels, ["typing"]);
});

test("rozbitá paměť nespadne a vede na první podzáložky (AK16)", () => {
  for (const raw of ["{rozbité", '{"phrases":"typing","practice":"typing"}', "[]", "7"]) {
    const app = makeApp({ local: { "hiragana-subtabs": raw } });
    app.group("phrases").click();
    const phrases = app.active().panels[0];
    app.group("practice").click();
    const practice = app.active().panels[0];
    assert.strictEqual(phrases, "sentences", raw);
    assert.strictEqual(practice, raw.includes("typing") ? "typing" : "quiz", raw);
  }
});

test("háky obnovy: Pokrok, Kartičky, Slovo dne při každé návštěvě; jiné podzáložky nic (AK22)", () => {
  const app = makeApp();
  const before = { ...app.calls };
  app.group("progress").click();
  app.group("progress").click();
  app.group("flashcards").click();
  app.group("wordOfDay").click();
  assert.strictEqual(app.calls.progress - before.progress, 2);
  assert.strictEqual(app.calls.flashcards - before.flashcards, 1);
  assert.strictEqual(app.calls.wordOfDay - before.wordOfDay, 1);
  const snap = { ...app.calls };
  for (const id of ["quiz", "sentences", "conversations", "grammar", "builder", "read"]) app.showTab(id);
  assert.deepStrictEqual(
    { p: app.calls.progress, f: app.calls.flashcards, w: app.calls.wordOfDay, t: app.calls.typingStart },
    { p: snap.progress, f: snap.flashcards, w: snap.wordOfDay, t: snap.typingStart }
  );
});

test("Kartičky: opakovaný klik na otevřenou záložku balíček nepřestaví, příchod z jiného panelu ano (AC15, AC19)", () => {
  const app = makeApp();
  const start = app.calls.flashcards;
  app.showTab("flashcards"); // ze Slova dne
  assert.strictEqual(app.calls.flashcards - start, 1);
  assert.strictEqual(app.calls.flashcardsRefresh, 0);
  const due = app.calls.dueRefresh;
  app.showTab("flashcards");
  app.group("flashcards").click();
  assert.strictEqual(app.calls.flashcards - start, 1, "opakovaný klik nepřestaví");
  assert.strictEqual(app.calls.flashcardsRefresh, 2);
  assert.strictEqual(app.calls.dueRefresh - due, 2, "počet k opakování se obnoví, jednou na klik");
  app.showTab("quiz");
  app.showTab("flashcards");
  assert.strictEqual(app.calls.flashcards - start, 2, "příchod z Kvízu přestaví");
  assert.strictEqual(app.calls.flashcardsRefresh, 2);
});

test("Kartičky: opakovaný klik se zobrazenou kartou obnoví počet právě jednou a nic nepřekreslí (AC7)", () => {
  const app = makeApp();
  app.showTab("flashcards");
  for (const click of [() => app.showTab("flashcards"), () => app.group("flashcards").click()]) {
    const due = app.calls.dueRefresh;
    const render = app.calls.flashcardRender;
    click();
    assert.strictEqual(app.calls.dueRefresh - due, 1);
    assert.strictEqual(app.calls.flashcardRender - render, 0, "zobrazená karta se nepřekreslí");
  }
});

test("Kartičky: opakovaný klik v prázdném stavu prázdný stav překreslí a počet obnoví právě jednou (AC8)", () => {
  const app = makeApp();
  app.showTab("flashcards");
  app.setOrder([]);
  for (const click of [() => app.showTab("flashcards"), () => app.group("flashcards").click()]) {
    const due = app.calls.dueRefresh;
    const render = app.calls.flashcardRender;
    const built = app.calls.flashcards;
    click();
    assert.strictEqual(app.calls.dueRefresh - due, 1);
    assert.strictEqual(app.calls.flashcardRender - render, 1, "prázdný stav podle aktuálního SRS");
    assert.strictEqual(app.calls.flashcards, built, "balíček se nepřestaví");
  }
});

test("Kartičky: nový příchod z jiného panelu přestaví balíček a počet obnoví právě jednou (AC11)", () => {
  const app = makeApp();
  app.showTab("quiz");
  const due = app.calls.dueRefresh;
  const built = app.calls.flashcards;
  app.showTab("flashcards");
  assert.strictEqual(app.calls.flashcards - built, 1);
  assert.strictEqual(app.calls.dueRefresh - due, 1);
});

test("návrat na Kartičky po přepnutí jazyka balíček přestaví (AC20)", () => {
  const app = makeApp({ session: { "hiragana-return-tab": "flashcards" } });
  assert.deepStrictEqual(app.active().panels, ["flashcards"]);
  assert.strictEqual(app.calls.flashcards, 1);
  assert.strictEqual(app.calls.flashcardsRefresh, 0);
});

test("číslo na záložce Kartičky se obnoví při každém přepnutí panelu (U3)", () => {
  const app = makeApp();
  const before = app.calls.dueRefresh;
  for (const id of ["quiz", "typing", "sentences", "read", "progress"]) app.showTab(id);
  assert.strictEqual(app.calls.dueRefresh - before, 5);
  // Neznámé id nic neudělá, ani neobnovuje.
  app.showTab("nic");
  assert.strictEqual(app.calls.dueRefresh - before, 5);
});

test("Psaní: nové kolo jen po změně nastavení, i přes klik na skupinu se zapamatovaným Psaním (AK23, AK24)", () => {
  const app = makeApp();
  const startup = app.calls.typingStart;
  app.group("practice").click();
  app.sub("typing").click();
  app.sub("quiz").click();
  app.sub("typing").click();
  assert.strictEqual(app.calls.typingStart, startup, "bez změny nastavení kolo zůstává");
  app.typingKey = "hiragana|a,ka"; // změna řad v Kvízu
  app.group("kana").click();
  app.group("practice").click(); // zapamatované Psaní
  assert.deepStrictEqual(app.active().panels, ["typing"]);
  assert.strictEqual(app.calls.typingStart, startup + 1);
});

test("přepnutí jazyka uloží id panelu (podzáložky), ne skupiny (AK30)", () => {
  const app = makeApp();
  app.group("phrases").click();
  app.sub("grammar").click();
  app.dom.langBtns.find((b) => b.dataset.lang === "en").click();
  assert.strictEqual(app.sessionStorage.getItem("hiragana-return-tab"), "grammar");
  assert.strictEqual(app.calls.reload, 1);
  // Klik na už zvolený jazyk nic neuloží.
  const app2 = makeApp();
  app2.dom.langBtns.find((b) => b.dataset.lang === "cs").click();
  assert.strictEqual(app2.sessionStorage.getItem("hiragana-return-tab"), null);
  assert.strictEqual(app2.calls.reload, 0);
});

test("návrat po přepnutí jazyka otevře podzáložku, vyhraje nad pamětí a stane se jí (AK30, okraj. případ)", () => {
  const app = makeApp({
    local: { "hiragana-subtabs": JSON.stringify({ phrases: "builder", practice: "quiz" }) },
    session: { "hiragana-return-tab": "grammar" },
  });
  assert.deepStrictEqual(app.active(), { group: ["phrases"], panels: ["grammar"], switchers: ["phrases"], pressed: ["grammar"] });
  assert.strictEqual(app.sessionStorage.getItem("hiragana-return-tab"), null);
  assert.deepStrictEqual(app.stored(), { phrases: "grammar", practice: "quiz" });
});

test("návrat na Psaní po startu nespustí druhé kolo (typingRoundKey z startTypingRound)", () => {
  const app = makeApp({ session: { "hiragana-return-tab": "typing" } });
  assert.deepStrictEqual(app.active().panels, ["typing"]);
  assert.strictEqual(app.calls.typingStart, 1);
});

test("staré hodnoty návratu (read, quiz) fungují bez migrace", () => {
  for (const id of ["read", "quiz", "sentences", "builder"]) {
    const app = makeApp({ session: { "hiragana-return-tab": id } });
    assert.deepStrictEqual(app.active().panels, [id], id);
    assert.deepStrictEqual(app.active().group, [GROUP_OF[id]], id);
  }
});

test("neznámý nebo prázdný návrat → Slovo dne a hodnota se smaže (AK31)", () => {
  for (const bad of ["", "xyz", "phrases", "practice", "kana", "Reading"]) {
    const app = makeApp({ session: { "hiragana-return-tab": bad } });
    assert.deepStrictEqual(app.active(), { group: ["wordOfDay"], panels: ["wordOfDay"], switchers: [], pressed: [] }, bad);
    assert.strictEqual(app.sessionStorage.getItem("hiragana-return-tab"), null, bad);
  }
});

test("navigace nezapisuje nic jiného než hiragana-subtabs (zvuk, hlas, pokrok beze změny – AK29, AK38)", () => {
  const app = makeApp({ local: { "hiragana-sound": "on", "hiragana-srs": "{}" } });
  for (const id of Object.keys(GROUP_OF)) app.showTab(id);
  app.group("phrases").click();
  assert.deepStrictEqual([...app.localStorage.store.keys()].sort(), ["hiragana-sound", "hiragana-srs", "hiragana-subtabs"]);
  assert.strictEqual(app.localStorage.getItem("hiragana-sound"), "on");
  assert.strictEqual(app.localStorage.getItem("hiragana-srs"), "{}");
});

// --- Sezení Opakování přes přepnutí jazyka (t-d9119567) ---

test("přepnutí jazyka uloží sezení až po hiragana-return-tab a před reloadem", () => {
  const app = makeApp();
  app.showTab("flashcards");
  app.calls.seq.length = 0;
  app.dom.langBtns.find((b) => b.dataset.lang === "en").click();
  assert.deepStrictEqual(app.calls.seq, ["save:flashcards:reload=0", "reload"]);
  // Klik na už zvolený jazyk sezení neukládá.
  const app2 = makeApp();
  app2.calls.seq.length = 0;
  app2.dom.langBtns.find((b) => b.dataset.lang === "cs").click();
  assert.deepStrictEqual(app2.calls.seq, []);
});

test("start s návratem do Kartiček a uzavřeným sezením: shrnutí se obnoví až po showTab", () => {
  const app = makeApp({ session: { "hiragana-return-tab": "flashcards" }, savedReview: { closed: true } });
  assert.deepStrictEqual(app.calls.seq, ["take", "restore:false", "buildFlashcardDeck", "restore:true"]);
  assert.deepStrictEqual(app.active().panels, ["flashcards"]);
});

test("start s otevřeným sezením nebo jiným panelem: jen obnova před showTab", () => {
  const cases = [
    { session: { "hiragana-return-tab": "flashcards" }, savedReview: { closed: false } },
    { session: { "hiragana-return-tab": "grammar" }, savedReview: { closed: true } },
    { session: {}, savedReview: { closed: true } },
  ];
  for (const c of cases) {
    const app = makeApp(c);
    const expected = c.session["hiragana-return-tab"] === "flashcards"
      ? ["take", "restore:false", "buildFlashcardDeck"]
      : ["take", "restore:false"];
    assert.deepStrictEqual(app.calls.seq, expected, JSON.stringify(c));
  }
});
