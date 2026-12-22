// --- PWA: register service worker for installability + offline use ---
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}

let deferredInstallPrompt = null;
const installBtn = document.getElementById("installBtn");
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  installBtn.hidden = true;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
});
window.addEventListener("appinstalled", () => {
  installBtn.hidden = true;
});

// --- Theme ---
const themeToggle = document.getElementById("themeToggle");
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("hiragana-theme", theme);
}
applyTheme(localStorage.getItem("hiragana-theme") || "light");
themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// The shortcut shown in "Vrátit" (style.css, .undo-btn::after) is ⌘Z on Apple
// devices, Ctrl+Z anywhere else. Only the label: both shortcuts work everywhere.
function isApplePlatform(platform) {
  return /^(mac|iphone|ipad|ipod)/i.test(platform || "");
}
if (isApplePlatform(navigator.userAgentData?.platform || navigator.platform)) {
  document.documentElement.dataset.keys = "apple";
}

// --- Language ---
// index.html carries the Czech texts; elements with data-i18n* get theirs
// from i18n.js. Everything else is rendered by app.js through t().
function applyStaticTexts() {
  document.documentElement.lang = lang;
  document.title = t("app.title");
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll("[data-i18n-label]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nLabel)));
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll(".lang-btn").forEach(btn =>
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang)));
}
applyStaticTexts();
// Texts are rendered all over the app (rounds in progress, feedback lines),
// so a switch reloads the page rather than re-rendering every tab; the open
// tab is reopened at the end of this file.
const RETURN_TAB_KEY = "hiragana-return-tab";
document.querySelectorAll(".lang-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    if (btn.dataset.lang === lang) return;
    localStorage.setItem(LANG_KEY, btn.dataset.lang);
    // The panel id, so a sub-tab (Gramatika, Psaní) reopens too, not just its group.
    sessionStorage.setItem(RETURN_TAB_KEY, document.querySelector(".tab-panel.active").id);
    // After the return tab, so a failed write here can't lose it.
    saveReviewSessionForReload();
    location.reload();
  });
});

// --- Tabs ---
// The main bar shows groups; a group with more panels has a sub-tab switcher
// above them. Array order = bar order, `panels` order = switcher order, and
// panels[0] is the sub-tab a group opens on when none is remembered.
// index.html repeats this layout (bar and .subtabs); tests/tab-groups.test.js
// keeps the two in sync. Group ids are stored in SUBTABS_KEY, so keep them stable.
const TAB_GROUPS = [
  { id: "wordOfDay", panels: ["wordOfDay"] },
  { id: "flashcards", panels: ["flashcards"] },
  { id: "practice", panels: ["quiz", "typing"] },
  { id: "phrases", panels: ["sentences", "conversations", "grammar", "builder"] },
  { id: "kana", panels: ["read"] },
  { id: "progress", panels: ["progress"] },
];
// Last sub-tab per group, { "<groupId>": "<panelId>" }. A preference, not progress:
// it stays out of the backup.
const SUBTABS_KEY = "hiragana-subtabs";

// The group a panel belongs to, or null for anything that isn't a panel id.
function groupOfPanel(id) {
  return TAB_GROUPS.find(g => g.panels.includes(id)) || null;
}

// A valid sub-tab for every group that has a switcher; anything missing,
// unreadable or belonging elsewhere falls back to that group's first panel.
// Runs at startup above isPlainObject, so it must not use it (TDZ).
function parseSubtabs(raw) {
  let stored = null;
  try { stored = JSON.parse(raw); } catch {}
  const result = {};
  TAB_GROUPS.filter(g => g.panels.length > 1).forEach(g => {
    const value = stored !== null && typeof stored === "object" ? stored[g.id] : undefined;
    result[g.id] = g.panels.includes(value) ? value : g.panels[0];
  });
  return result;
}

// The panel a click on a group opens: its remembered sub-tab, else its first panel.
function panelToOpen(groupId, memory) {
  const group = TAB_GROUPS.find(g => g.id === groupId);
  if (!group) return null;
  const remembered = memory ? memory[groupId] : undefined;
  return group.panels.includes(remembered) ? remembered : group.panels[0];
}

// Read once; while the app runs the variable is the source of truth.
let subtabs = parseSubtabs(localStorage.getItem(SUBTABS_KEY));

// Takes a panel id; also called from in-app links (word of the day ↔ flashcards).
function showTab(id) {
  const group = groupOfPanel(id);
  // An unknown id would hide every panel and leave a blank page.
  if (!group) return;
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.group === group.id));
  // On a phone most tabs sit off-screen; keep the active one in view, also
  // when it was opened from a link inside another tab.
  // Only the bar scrolls (sideways); scrollIntoView would also move the page.
  const activeBtn = document.querySelector(`.tab-btn[data-group="${group.id}"]`);
  if (activeBtn) tabsEl.scrollTo({ left: tabScrollTarget(activeBtn), behavior: "smooth" });
  document.querySelectorAll(".subtabs").forEach(s => {
    s.hidden = s.dataset.group !== group.id;
    if (s.hidden) return;
    s.querySelectorAll(".subtab-btn").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tab === id)));
  });
  // A hidden panel must not talk: stop any speech, and hold the quiz's pending
  // auto-advance (its next question may speak) until Kvíz is shown again.
  const leaving = document.querySelector(".tab-panel.active")?.id;
  if (leaving !== id) {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (leaving === "quiz") holdQuizAdvance();
  }
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === id));
  // Remembered before the refreshes below, so an error in one can't lose it.
  // Links count too: showTab("quiz") makes Kvíz the remembered sub-tab.
  if (group.panels.length > 1 && subtabs[group.id] !== id) {
    subtabs[group.id] = id;
    // A failed write (storage full, private mode) only loses the memory across
    // restarts; it must not skip the panel refreshes below.
    try {
      localStorage.setItem(SUBTABS_KEY, JSON.stringify(subtabs));
    } catch (err) {
      console.warn("Sub-tab memory not saved:", err);
    }
  }
  // These panels depend on stored progress that other tabs change, and on
  // wall-clock time (SRS due dates, the local day), so they refresh on every visit.
  // A re-click on the open Kartičky keeps the deck and its session; a new
  // arrival rebuilds the deck and continues an unfinished session of today.
  if (id === "progress") renderProgress();
  if (id === "flashcards") {
    if (leaving !== id) buildFlashcardDeck();
    else refreshOpenDeck();
  }
  // Psaní keeps its score and question across tab switches; a new round
  // starts only when its category or kana rows changed (also from Kvíz).
  if (id === "typing" && typingRoundKey !== typingSettingsKey()) startTypingRound();
  if (id === "wordOfDay") renderWordOfDay();
  if (id === "quiz") resumeQuizAdvance();
  // Kvíz, Psaní and the word of the day can change what is due. Kartičky refresh
  // the count themselves (buildFlashcardDeck → renderFlashcard, refreshOpenDeck).
  if (id !== "flashcards") refreshDueCount();
}
// A click on the active group keeps its open sub-tab (it is the remembered one).
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => showTab(panelToOpen(btn.dataset.group, subtabs)));
});
document.querySelectorAll(".subtab-btn").forEach(btn => {
  btn.addEventListener("click", () => showTab(btn.dataset.tab));
});

// The tab bar hides its scrollbar, so a faded edge shows there are more tabs
// that way.
const tabsEl = document.querySelector(".tabs");
// scrollLeft that centres a tab button in the bar.
function tabScrollTarget(btn) {
  const b = btn.getBoundingClientRect(), t = tabsEl.getBoundingClientRect();
  return Math.max(0, tabsEl.scrollLeft + b.left - t.left - (t.width - b.width) / 2);
}
function updateTabFades() {
  const max = tabsEl.scrollWidth - tabsEl.clientWidth;
  tabsEl.classList.toggle("fade-left", tabsEl.scrollLeft > 2);
  tabsEl.classList.toggle("fade-right", tabsEl.scrollLeft < max - 2);
}
tabsEl.addEventListener("scroll", updateTabFades, { passive: true });
window.addEventListener("resize", updateTabFades);
updateTabFades();

// --- Section links (Gramatika, Znaky) ---
// Scroll to the heading without touching location.hash, the open panel or any
// storage; CSS scroll-margin-top keeps the heading clear of the sticky tab bar.
document.querySelectorAll(".section-link").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (!target) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    target.focus({ preventScroll: true }); // Tab continues from the section
  });
});

// --- Speech ---
// Sound is on/off. The old volume slider is gone; a volume saved by it still
// applies, and a saved 0 means the user had sound off.
const SOUND_KEY = "hiragana-sound";
const legacyVolume = parseFloat(localStorage.getItem("hiragana-volume") ?? "1");
const ttsVolume = legacyVolume > 0 && legacyVolume <= 1 ? legacyVolume : 1;
let soundOn = (localStorage.getItem(SOUND_KEY) ?? (legacyVolume === 0 ? "off" : "on")) !== "off";
let selectedVoiceURI = localStorage.getItem("hiragana-voice") || "";
// true / false once the system's voice list is known; null while it's empty
// (some browsers fill it in later, or never).
let japaneseVoice = null;
// Set by the quiz once its state exists; called whenever the voice list changes.
let onVoicesKnown = null;

// Card words are spoken from their furigana, not their kanji: on its own a
// single kanji has no context and TTS often picks another reading
// (四 → し instead of よん, 月 → げつ instead of つき). Sentences keep their
// kanji, which gives the engine context for particles like は.
let cardReadings = null;
function speechText(text) {
  if (!cardReadings) {
    cardReadings = new Map(FLASHCARDS.map(c =>
      [segmentsToPlainText(c.segments), c.segments.map(s => s.f || s.t).join("")]));
  }
  return cardReadings.get(text) ?? text;
}

function speak(char) {
  if (!soundOn || !("speechSynthesis" in window)) return;
  const utter = new SpeechSynthesisUtterance(speechText(char));
  utter.lang = "ja-JP";
  utter.volume = ttsVolume;
  const voice = speechSynthesis.getVoices().find(v => v.voiceURI === selectedVoiceURI);
  if (voice) utter.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(utter);
}

// Voice picker: only shown when the system offers more than one Japanese voice.
const voiceSelect = document.getElementById("voiceSelect");
function populateVoices() {
  if (!("speechSynthesis" in window)) return;
  const voices = speechSynthesis.getVoices();
  const jaVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith("ja"));
  japaneseVoice = voices.length === 0 ? null : jaVoices.length > 0;
  updateVoiceNotice();
  if (onVoicesKnown) onVoicesKnown();
  if (jaVoices.length < 2) {
    voiceSelect.hidden = true;
    return;
  }
  voiceSelect.hidden = false;
  voiceSelect.innerHTML = jaVoices.map(v =>
    `<option value="${v.voiceURI}"${v.voiceURI === selectedVoiceURI ? " selected" : ""}>${v.name}</option>`
  ).join("");
  if (!jaVoices.some(v => v.voiceURI === selectedVoiceURI)) {
    selectedVoiceURI = jaVoices[0].voiceURI;
  }
}
// Shown when the device has no Japanese voice (or no speech at all), until
// dismissed; it hides again by itself once a Japanese voice shows up.
const VOICE_NOTICE_KEY = "hiragana-voice-notice";
const voiceNoticeEl = document.getElementById("voiceNotice");
function updateVoiceNotice() {
  const missing = !("speechSynthesis" in window) || japaneseVoice === false;
  voiceNoticeEl.hidden = !missing || localStorage.getItem(VOICE_NOTICE_KEY) === "done";
}
document.getElementById("voiceNoticeClose").addEventListener("click", () => {
  localStorage.setItem(VOICE_NOTICE_KEY, "done");
  voiceNoticeEl.hidden = true;
});
updateVoiceNotice();

if ("speechSynthesis" in window) {
  populateVoices();
  speechSynthesis.addEventListener("voiceschanged", populateVoices);
}
voiceSelect.addEventListener("change", () => {
  selectedVoiceURI = voiceSelect.value;
  localStorage.setItem("hiragana-voice", selectedVoiceURI);
});

const soundToggle = document.getElementById("soundToggle");
function renderSoundToggle() {
  soundToggle.textContent = soundOn ? "🔊" : "🔇";
  soundToggle.setAttribute("aria-pressed", String(soundOn));
  soundToggle.title = t(soundOn ? "top.soundOff" : "top.soundOn");
}
soundToggle.addEventListener("click", () => {
  soundOn = !soundOn;
  localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
  if (!soundOn && "speechSynthesis" in window) speechSynthesis.cancel();
  renderSoundToggle();
  applyVoiceToQuiz();
});
renderSoundToggle();

// --- Shared learning state ---
// One store per concern, all keyed by the item itself (a kana char or a plain
// word), so the quiz, typing drills and flashcards all describe the same item
// with the same key and feed each other.
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const KANA_STATS_KEY = "hiragana-kana-stats";
function loadKanaStats() {
  try {
    return JSON.parse(localStorage.getItem(KANA_STATS_KEY)) || {};
  } catch {
    return {};
  }
}
function saveKanaStats(stats) {
  localStorage.setItem(KANA_STATS_KEY, JSON.stringify(stats));
}
function updateKanaStat(key, correct) {
  const stats = loadKanaStats();
  if (!stats[key]) stats[key] = { correct: 0, wrong: 0 };
  stats[key][correct ? "correct" : "wrong"]++;
  saveKanaStats(stats);
  recordActivity();
}
function kanaWeight(key, stats) {
  const s = stats[key] || { correct: 0, wrong: 0 };
  return Math.max(0.3, 1 + s.wrong * 2 - s.correct * 0.3);
}

// Spaced repetition (Leitner boxes): a correct answer moves the card one box
// up and pushes its next review further out; a wrong answer resets it to box 0.
const SRS_KEY = "hiragana-srs";
const SRS_INTERVALS_MS = [
  10 * 60 * 1000,
  24 * 60 * 60 * 1000,
  3 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000,
  14 * 24 * 60 * 60 * 1000,
  30 * 24 * 60 * 60 * 1000,
];
const SRS_MAX_BOX = SRS_INTERVALS_MS.length - 1;
const SRS_MASTERED_BOX = 3;
const REVIEW_BATCH = 20;
// Kartičky → Opakování: this long without a rating ends the session.
const REVIEW_PAUSE_MS = 2 * 60 * 60 * 1000;

function loadSrs() {
  try {
    return JSON.parse(localStorage.getItem(SRS_KEY)) || {};
  } catch {
    return {};
  }
}
function saveSrs(srs) {
  localStorage.setItem(SRS_KEY, JSON.stringify(srs));
}
function scheduleSrs(key, correct) {
  const srs = loadSrs();
  const current = srs[key] || { box: 0, due: 0 };
  const box = correct ? Math.min(current.box + 1, SRS_MAX_BOX) : 0;
  srs[key] = { box, due: Date.now() + SRS_INTERVALS_MS[box] };
  saveSrs(srs);
  return srs[key];
}
// A word is "introduced" once it has an SRS entry. Only introduced words can be
// due: a word the user has never started (no entry) is not a review.
// Pure (no DOM/localStorage) so it can be unit-tested.
function dueIndicesFrom(cards, srs, now) {
  const due = [];
  cards.forEach((card, i) => {
    const entry = srs[segmentsToPlainText(card.segments)];
    if (entry && entry.due <= now) due.push({ i, due: entry.due });
  });
  due.sort((a, b) => a.due - b.due);
  return due.map(d => d.i);
}
// Puts a new word into box 0 (first review after SRS_INTERVALS_MS[0]). Never
// overwrites an existing entry; returns whether an entry was added.
function introduceInSrs(srs, key, now) {
  if (srs[key]) return false;
  srs[key] = { box: 0, due: now + SRS_INTERVALS_MS[0] };
  return true;
}
// "Už znám": puts a new word straight into SRS_MASTERED_BOX (first review after
// SRS_INTERVALS_MS[SRS_MASTERED_BOX]). Never overwrites an existing entry;
// returns whether an entry was added.
function introduceAsKnown(srs, key, now) {
  if (srs[key]) return false;
  srs[key] = { box: SRS_MASTERED_BOX, due: now + SRS_INTERVALS_MS[SRS_MASTERED_BOX] };
  return true;
}
function firstUnintroducedIndex(cards, srs) {
  return cards.findIndex(card => !srs[segmentsToPlainText(card.segments)]);
}
// Review queue: introduced words whose review is due, oldest first. New words
// enter through the word of the day (or a ✓/✗ in "Všechny karty").
function dueCardIndices() {
  return dueIndicesFrom(FLASHCARDS, loadSrs(), Date.now());
}
// Re-schedules a word only if it is already introduced; used by drills that
// must not introduce new words (typing). Returns the new entry or null.
function rescheduleIfIntroduced(key, correct) {
  if (!loadSrs()[key]) return null;
  return scheduleSrs(key, correct);
}
// "Naučeno" (box 0) or "Už znám" (asKnown, SRS_MASTERED_BOX) in the word of the
// day. Counts as activity only when the word was really added, so a double
// click or an already introduced word changes nothing.
function introduceCard(key, asKnown = false) {
  const srs = loadSrs();
  const added = (asKnown ? introduceAsKnown : introduceInSrs)(srs, key, Date.now());
  if (added) {
    saveSrs(srs);
    recordActivity();
  }
  return added;
}
// "Vrátit": the data part of the last undoable step ("Už znám" in the word of
// the day, ✓/✗ in Kartičky). `prev` = the word's SRS entry before the step (null
// = none), `wrote` = the entry the step wrote, `day` = local day of the step's
// activity, `stat` = null (no stats change) or { correct, had } (rating direction
// and whether the word had a stats entry). Entries are copied so later writes
// can't alias them. Kept in memory only.
function undoStep(key, prev, wrote, day, stat = null) {
  return {
    key,
    prev: prev ? { box: prev.box, due: prev.due } : null,
    wrote: { box: wrote.box, due: wrote.due },
    day,
    stat: stat ? { correct: stat.correct, had: stat.had } : null,
  };
}
// The step's SRS entry is still there unchanged (nothing else rewrote or removed it).
function srsUndoMatches(current, wrote) {
  return Boolean(current && wrote && current.box === wrote.box && current.due === wrote.due);
}
// Undoes the step on plain objects { srs, stats, activity } (stats only needed
// when step.stat): the SRS entry back to `prev`, one answer off the word's stats
// and one off the step's day. Returns false and changes nothing when the SRS
// entry was changed elsewhere meanwhile. Missing stats or day entries are left
// as they are. Inline on purpose, so it can be extracted on its own.
function applyUndo(stores, step) {
  const { srs, stats, activity } = stores;
  if (!srsUndoMatches(srs[step.key], step.wrote)) return false;
  if (step.prev) srs[step.key] = { box: step.prev.box, due: step.prev.due };
  else delete srs[step.key];
  if (step.stat && stats && stats[step.key]) {
    const s = stats[step.key];
    const field = step.stat.correct ? "correct" : "wrong";
    s[field] = Math.max(0, (s[field] || 0) - 1);
    if (!step.stat.had && !s.correct && !s.wrong) delete stats[step.key];
  }
  if (activity[step.day] > 1) activity[step.day] -= 1;
  else if (activity[step.day] === 1) delete activity[step.day];
  return true;
}
// Deck after undoing a rating: review puts the card back at its old place
// (clamped), "all" keeps the order and points at the card. Returns a new array.
function deckAfterUndo(order, mode, cardIndex, position) {
  const next = order.slice();
  if (mode === "review") {
    if (next.includes(cardIndex)) return { order: next, index: next.indexOf(cardIndex) };
    const at = Math.min(position, next.length);
    next.splice(at, 0, cardIndex);
    return { order: next, index: at };
  }
  return { order: next, index: Math.max(0, next.indexOf(cardIndex)) };
}
// Writes an undo to localStorage; nothing is written when applyUndo refuses.
// SRS first: it is the entry that was checked.
function undoStoredStep(step) {
  const stores = { srs: loadSrs(), stats: step.stat ? loadKanaStats() : null, activity: loadActivity() };
  if (!applyUndo(stores, step)) return false;
  saveSrs(stores.srs);
  if (step.stat) saveKanaStats(stores.stats);
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(stores.activity));
  return true;
}
function introducedCount() {
  const srs = loadSrs();
  return FLASHCARDS.filter(card => srs[segmentsToPlainText(card.segments)]).length;
}
function nextDueTime() {
  const srs = loadSrs();
  const times = FLASHCARDS
    .map(card => srs[segmentsToPlainText(card.segments)])
    .filter(Boolean)
    .map(entry => entry.due)
    .filter(due => due > Date.now());
  return times.length ? Math.min(...times) : null;
}
// Ratings given in Kartičky → Opakování, for the summary shown when the deck runs out.
// `missed` holds card indices, each listed once; `fixed` holds the words that got ✗
// in the session and ✓ as their last rating, in the order they were corrected; a word
// is never in both. `day` is the local day of the first rating and `started` its
// moment in ms (null if unknown); `closed` = its summary has been shown. `misses` maps
// each word of `missed` and `fixed` to its number of ✗ (they add up to `wrong`);
// null = unknown, after restoring a session stored without valid counts.
function emptyReviewSession() {
  return { right: 0, wrong: 0, missed: [], fixed: [], misses: {}, day: null, started: null, closed: false };
}
// ✓ moves a missed word to the end of `fixed`; ✗ moves it back. The ✗
// already counted stays in `wrong`.
function recordReviewAnswer(session, cardIndex, correct, day, at = null) {
  const first = session.right + session.wrong === 0;
  const timing = { day: first ? day : session.day, started: first ? at : session.started };
  if (correct) {
    const wasMissed = session.missed.includes(cardIndex);
    const missed = wasMissed ? session.missed.filter(i => i !== cardIndex) : session.missed;
    const fixed = wasMissed ? [...session.fixed, cardIndex] : session.fixed;
    return { ...session, right: session.right + 1, missed, fixed, ...timing };
  }
  const missed = session.missed.includes(cardIndex) ? session.missed : [...session.missed, cardIndex];
  const fixed = session.fixed.includes(cardIndex)
    ? session.fixed.filter(i => i !== cardIndex) : session.fixed;
  // Always a new object: "Vrátit" keeps the previous session as its snapshot.
  const misses = session.misses
    && { ...session.misses, [cardIndex]: (session.misses[cardIndex] || 0) + 1 };
  return { ...session, wrong: session.wrong + 1, missed, fixed, misses, ...timing };
}
// Local 24-hour "H:MM" (8:05, 13:40, 0:07); takes ms or a Date.
function formatClockTime(ms) {
  const d = new Date(ms);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
}
// Start of the session for the "Sezení od H:MM" line: only in review mode and
// once something was rated; null hides the line.
function reviewSessionStart(session, mode) {
  return mode === "review" && session.right + session.wrong > 0 && session.started !== null
    ? session.started : null;
}
// After a language switch a finished session's summary is shown again only on
// its own local day; otherwise Kartičky open as a new arrival.
function restoresReviewSummary(saved, today) {
  return saved.closed && saved.right + saved.wrong > 0 && saved.day === today;
}
// A new arrival in Kartičky (another panel, the other mode chip) continues an
// unfinished session of the same local day; anything else starts from zero.
// The pause is checked before this (endReviewSessionAfterPause).
function continuesReviewSession(session, today) {
  return session.right + session.wrong > 0 && !session.closed && session.day === today;
}
// `activeAt` = last activity in ms, null = none yet. A moment in the future (clock set
// back) is no pause.
function reviewPauseElapsed(activeAt, now) {
  return activeAt !== null && now - activeAt >= REVIEW_PAUSE_MS;
}
// Widest form of a text whose digits change: 0 is as wide as any other digit.
function widestText(text) {
  return text.replace(/\d/g, "0");
}
// Kept in sessionStorage only across a language switch. Missed words are stored
// by card key, not index, so a data.js update in between can't swap them.
// Null = nothing worth saving. `fixed` and `misses` are optional for the reader (added
// later, like `started`); unknown counts are stored as null.
function serializeReviewSession(session, keyOfIndex) {
  if (session.right + session.wrong === 0) return null;
  return JSON.stringify({ v: 1, day: session.day, right: session.right, wrong: session.wrong,
    missed: session.missed.map(keyOfIndex), fixed: session.fixed.map(keyOfIndex),
    misses: session.misses && Object.fromEntries(
      [...session.missed, ...session.fixed].map(i => [keyOfIndex(i), session.misses[i]])),
    closed: session.closed, started: session.started });
}
// Tolerant: anything malformed gives an empty session, never an exception.
// `indexOfKey` returns -1 for a word no longer in FLASHCARDS (it is dropped).
// Checks the object inline (not isPlainObject), so it can be extracted on its own.
// `started` is optional: missing or invalid (not a past moment of `day`) gives null
// and keeps the session. `fixed` is optional too: missing, not an array of strings or
// with missed + fixed > wrong gives []; unknown words and duplicates are dropped and
// a word also in `missed` stays only there. `misses` is optional: it counts only if every
// stored word has a whole number >= 1 and they add up to `wrong`; otherwise each word has
// 1 when that fits `wrong`, or the counts are unknown (null). Checked on the stored keys,
// before unknown words are dropped.
function parseReviewSession(raw, indexOfKey, now = Date.now()) {
  let stored = null;
  try { stored = JSON.parse(raw); } catch { return emptyReviewSession(); }
  if (stored === null || typeof stored !== "object" || Array.isArray(stored) || stored.v !== 1) {
    return emptyReviewSession();
  }
  const { day, right, wrong, missed, fixed, misses, closed, started } = stored;
  const count = (x) => Number.isSafeInteger(x) && x >= 0;
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return emptyReviewSession();
  if (!count(right) || !count(wrong) || right + wrong === 0) return emptyReviewSession();
  if (typeof closed !== "boolean") return emptyReviewSession();
  if (!Array.isArray(missed) || missed.length > wrong || missed.some(k => typeof k !== "string")) {
    return emptyReviewSession();
  }
  const indices = [];
  missed.forEach(key => {
    const i = indexOfKey(key);
    if (i !== -1 && !indices.includes(i)) indices.push(i);
  });
  const fixedKeys = Array.isArray(fixed) && fixed.every(k => typeof k === "string")
    && missed.length + fixed.length <= wrong ? fixed : [];
  const fixedIndices = [];
  fixedKeys.forEach(key => {
    const i = indexOfKey(key);
    if (i !== -1 && !indices.includes(i) && !fixedIndices.includes(i)) fixedIndices.push(i);
  });
  const listed = [...new Set([...missed, ...fixedKeys])];
  const given = misses !== null && typeof misses === "object" ? misses : {};
  let perWord = listed.map(key => given[key]);
  if (!perWord.every(n => Number.isSafeInteger(n) && n >= 1)
    || perWord.reduce((sum, n) => sum + n, 0) !== wrong) {
    perWord = listed.length === wrong ? listed.map(() => 1) : null;
  }
  const missesByIndex = perWord && {};
  if (perWord) {
    listed.forEach((key, pos) => {
      const i = indexOfKey(key);
      if (i !== -1) missesByIndex[i] = perWord[pos];
    });
  }
  const start = Number.isSafeInteger(started) && started > 0 && started <= now
    && localDateKey(new Date(started)) === day ? started : null;
  return { right, wrong, missed: indices, fixed: fixedIndices, misses: missesByIndex,
    day, started: start, closed };
}
// Due count on the Kartičky tab: nothing at zero, capped so it stays small.
function dueBadgeText(n) {
  if (!(n > 0)) return "";
  return n > 99 ? "99+" : String(n);
}
// "Dlouhodobě" in Kartičky counts only the review schedule: words whose
// interval reached 7+ days. It is deliberately not Pokrok's mastery (which also
// counts Kvíz and Psaní answers), so resetting stats leaves it untouched.
function longTermCardCount() {
  const srs = loadSrs();
  return FLASHCARDS
    .filter(card => (srs[segmentsToPlainText(card.segments)]?.box ?? -1) >= SRS_MASTERED_BOX)
    .length;
}
function formatInterval(ms) {
  const minutes = Math.round(ms / 60000);
  if (minutes < 60) return t("interval.min", { n: Math.max(1, minutes) });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("interval.hours", { n: hours });
  return t("interval.days", { n: Math.round(hours / 24) });
}

// Daily answer counts, used by the progress dashboard, keyed by the local
// calendar day. Older versions keyed them by the UTC day; those keys are kept
// as they are (no migration). Answers given between local and UTC midnight
// (00:00–02:00 in Prague in summer) were counted for the previous day, so
// around the switch a day's count can show one day off.
const ACTIVITY_KEY = "hiragana-activity";
// Calendar day in the device's local time zone (the day rolls over at local
// midnight, not UTC). Used by the word of the day and the activity log.
function localDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function loadActivity() {
  try {
    return JSON.parse(localStorage.getItem(ACTIVITY_KEY)) || {};
  } catch {
    return {};
  }
}
// Counts one answer for the local day of `now`. Pure, so it can be tested.
function addActivity(activity, now) {
  const key = localDateKey(now);
  activity[key] = (activity[key] || 0) + 1;
  // Keep the store small: only the last 30 days matter for the dashboard.
  const cutoff = localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30));
  Object.keys(activity).forEach(k => {
    if (k < cutoff) delete activity[k];
  });
  return activity;
}
function recordActivity() {
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(addActivity(loadActivity(), new Date())));
}
// The last n local calendar days up to `now`, oldest first. Steps by calendar
// day, not by 24 h, so a DST change can't repeat or skip a day.
function lastLocalDays(now, n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push({ key: localDateKey(date), weekday: date.getDay() });
  }
  return days;
}

// 0 = not started, 1 = learning, 2 = mastered.
function itemMastery(key, stats, srs) {
  const s = stats[key];
  const entry = srs[key];
  if (!s && !entry) return 0;
  const correct = s ? s.correct : 0;
  const wrong = s ? s.wrong : 0;
  if ((entry && entry.box >= SRS_MASTERED_BOX) || (correct >= 3 && correct >= wrong * 2)) return 2;
  return 1;
}

// --- Reading charts ---
function renderChart(containerId, rows, isYoon) {
  const container = document.getElementById(containerId);
  rows.forEach(row => {
    const rowEl = document.createElement("div");
    rowEl.className = "chart-row" + (isYoon ? " yoon-row" : "");
    row.items.forEach(item => {
      const cell = document.createElement("div");
      if (!item) {
        cell.className = "kana-cell empty";
      } else {
        const [char, romaji] = item;
        cell.className = "kana-cell";
        cell.innerHTML = `<span class="kana-char">${char}</span><span class="kana-romaji">${romaji}</span>`;
        cell.addEventListener("click", () => speak(char));
      }
      rowEl.appendChild(cell);
    });
    container.appendChild(rowEl);
  });
}
renderChart("basicChart", BASIC_ROWS, false);
renderChart("dakutenChart", DAKUTEN_ROWS, false);
renderChart("yoonChart", YOON_ROWS, true);
renderChart("katakanaBasicChart", KATAKANA_BASIC_ROWS, false);
renderChart("katakanaDakutenChart", KATAKANA_DAKUTEN_ROWS, false);
renderChart("katakanaYoonChart", KATAKANA_YOON_ROWS, true);

// --- Sentences ---
// A segment with `hl` (target word on a flashcard) is wrapped in <strong>.
// Existing SENTENCES/CONVERSATIONS data has no `hl`, so they render unchanged.
function segmentsToHtml(segments) {
  return segments.map(seg => {
    const inner = seg.f ? `<ruby>${seg.t}<rt>${seg.f}</rt></ruby>` : seg.t;
    return seg.hl ? `<strong>${inner}</strong>` : inner;
  }).join("");
}

function segmentsToPlainText(segments) {
  return segments.map(seg => seg.t).join("");
}

function renderSentences() {
  const container = document.getElementById("sentenceList");
  SENTENCES.forEach(sentence => {
    const { segments, romaji } = sentence;
    const plainText = segmentsToPlainText(segments);
    const card = document.createElement("div");
    card.className = "sentence-card";
    card.innerHTML = `
      <div class="sentence-top">
        <span class="sentence-text">${segmentsToHtml(segments)}</span>
        <div class="sentence-actions">
          <button class="speak-btn" title="${t("common.play")}">🔊</button>
          <button class="reveal-btn">${t("common.showReading")}</button>
        </div>
      </div>
      <div class="sentence-reveal">
        <div class="sentence-romaji">${romaji}</div>
        <div class="sentence-translation">${sentenceTranslation(sentence)}</div>
      </div>
    `;
    const revealBtn = card.querySelector(".reveal-btn");
    const revealBox = card.querySelector(".sentence-reveal");
    revealBtn.addEventListener("click", () => {
      const isVisible = revealBox.classList.toggle("visible");
      revealBtn.textContent = t(isVisible ? "common.hide" : "common.showReading");
    });
    card.querySelector(".speak-btn").addEventListener("click", () => speak(plainText));
    container.appendChild(card);
  });
}
renderSentences();

// --- Flashcards (spaced repetition) ---
let flashcardMode = "review";
let flashcardOrder = [];
let flashcardIndex = 0;
let flashcardFlipped = false;
// True while a flipped card turns back and its content hasn't been swapped yet.
// flashcardIndex (and in review mode the deck) already point at the next card,
// but the old one is still on screen, so flipping or rating now would act on
// — and speak — a card the user doesn't see.
let flashcardSwapPending = false;
// Bumped by every swap and by buildFlashcardDeck, so a swap still in flight
// when the deck is rebuilt doesn't move the new deck's index.
let flashcardSwapGen = 0;
// Whether the current card's back (the answer) has been shown. ✓/✗ stay
// disabled until then, so a card can't be rated unseen; reset on every new card.
let flashcardRevealed = false;
// Session-wide "show example sentence" choice: once the user reveals a sentence
// it stays revealed on every following card until they hide it again. In-memory
// only (no localStorage), so a page reload resets it.
let flashcardExampleRevealed = false;
// Continues on a new arrival in Kartičky (another panel, the other mode chip)
// on the same local day until its summary has been shown; kept across
// "Další dávka", a re-click on the open tab / active mode and a language switch.
// All of that only without a pause: REVIEW_PAUSE_MS after the last activity an unfinished
// session ends. A summary on screen stays until the user leaves it, whatever the time.
// Only ever replaced, never mutated: an undo snapshot keeps a reference to it.
let reviewSession = emptyReviewSession();
// Last activity of the session in ms: a rating in Opakování, its successful "Vrátit" or
// the restore after a language switch. Memory only, never stored. Not reset when a pause
// ends the session: "Vrátit" used after that must still see the pause, or it would bring
// the old session back from its snapshot. After "Vrátit" from a summary shown past a pause
// it counts only for the open card (see reviewSummaryAt).
let reviewActiveAt = null;
// Where the pause is measured from when a summary is left ("Další dávka", a new arrival,
// a language switch) or undone, if that isn't reviewActiveAt; null = it is. Set for a card
// taken back from a summary after a pause (the old session's last activity, so correcting
// the rating doesn't prolong it) and for a summary restored after a language switch (its
// start). Memory only, never stored.
let reviewSummaryAt = null;
// "Vrátit" in the #srsHint line: the last rating ({ ...undoStep(), cardIndex,
// position, mode, session }), null = nothing to undo. Memory only, one step;
// cleared by buildFlashcardDeck, a new rating and the undo itself.
let flashcardUndo = null;
// What the #srsHint line shows: "" = nothing or the note after a rating,
// "undone" / "failed" = the result of "Vrátit" (set by setSrsHint).
let srsHintKind = "";
// How long "Vráceno: …" stays (Kartičky and Slovo dne). A refused "Vrátit" has no
// timer, it stays until the next action.
const UNDONE_SHOW_MS = 4000;
let srsHintTimer = 0;
// sessionStorage, only across a language switch; not progress, not in the backup.
const REVIEW_SESSION_KEY = "hiragana-review-session";

// The card's meaning in the UI language: Czech where the card has one.
function cardMeaning(card) {
  return lang === "cs" && card.czech ? card.czech : card.english;
}
// Sentence translation in the UI language: Czech where the sentence has one.
function sentenceTranslation(s) {
  return lang === "cs" && s.czech ? s.czech : s.english;
}
// Usage note in the UI language (English notes are `noteEn`).
function noteText(card) {
  return lang === "cs" ? card.note : card.noteEn;
}
// Meaning on the flashcard back and in the word of the day (`cls` = class
// prefix): the meaning in the UI language, plus the English one in grey when
// the main one is Czech.
function meaningHtml(card, cls) {
  const meaning = cardMeaning(card);
  const english = meaning !== card.english ? `<div class="${cls}-english">${card.english}</div>` : "";
  return `<div class="${cls}-meanings"><div class="${cls}-meaning">${meaning}</div>${english}</div>`;
}

// Reading + meaning shown when a word in the example sentence is clicked.
// Priority: target word (hl) → gloss from the card; particle → PARTICLE_GLOSS;
// otherwise the token's manual `g`; else not clickable. Glosses carry Czech
// `text` and English `textEn`.
function glossForToken(seg, card) {
  if (seg.hl) return { romaji: card.romaji, text: cardMeaning(card) };
  const g = PARTICLE_GLOSS[seg.t] || seg.g;
  return g ? { romaji: g.romaji, text: localized(g, "text") } : null;
}

// Dedicated renderer for the on-card example sentence: bolds the target word and
// wraps glossable tokens in a clickable span carrying only their segment index
// (gloss texts stay in JS, never injected into an attribute).
function exampleSegmentsToHtml(ex, card) {
  return ex.segments.map((seg, i) => {
    const inner = seg.f ? `<ruby>${seg.t}<rt>${seg.f}</rt></ruby>` : seg.t;
    const body = seg.hl ? `<strong>${inner}</strong>` : inner;
    return glossForToken(seg, card)
      ? `<span class="gloss-token" data-seg="${i}">${body}</span>`
      : body;
  }).join("");
}

function hideGloss(root) {
  const bar = root.querySelector(".flashcard-gloss-bar");
  if (bar) { bar.hidden = true; bar.dataset.seg = ""; }
  root.querySelectorAll(".gloss-token.active").forEach(t => t.classList.remove("active"));
}

function toggleGloss(root, i, gloss, tok) {
  if (!gloss) return;
  const bar = root.querySelector(".flashcard-gloss-bar");
  if (!bar.hidden && bar.dataset.seg === String(i)) { hideGloss(root); return; }
  root.querySelectorAll(".gloss-token.active").forEach(t => t.classList.remove("active"));
  tok.classList.add("active");
  bar.innerHTML = `<span class="gloss-romaji">${gloss.romaji}</span> ` +
                  `<span class="gloss-text">${gloss.text}</span>`;
  bar.hidden = false;
  bar.dataset.seg = String(i);
}

const flashcardEl = document.getElementById("flashcard");
const flashcardFrontEl = document.getElementById("flashcardFront");
const flashcardBackEl = document.getElementById("flashcardBack");
const flashcardCountEl = document.getElementById("flashcardCount");
const flashcardSessionEl = document.getElementById("flashcardSession");
const flashcardKnownEl = document.getElementById("flashcardKnown");
const flashcardEmptyEl = document.getElementById("flashcardEmpty");
const flashcardEmptyTitleEl = document.getElementById("flashcardEmptyTitle");
const flashcardEmptySubEl = document.getElementById("flashcardEmptySub");
const flashcardNextBatchEl = document.getElementById("flashcardNextBatch");
const flashcardGoWordEl = document.getElementById("flashcardGoWord");
const flashcardSummaryEl = document.getElementById("flashcardSummary");
const flashcardSummarySpokenEl = document.getElementById("flashcardSummarySpoken");
const flashcardMissedEl = document.getElementById("flashcardMissed");
const flashcardFixedEl = document.getElementById("flashcardFixed");
const flashcardActionsEl = document.getElementById("flashcardActions");
const flashcardKnowActionsEl = document.getElementById("flashcardKnowActions");
const srsHintTextEl = document.getElementById("srsHintText");
const srsHintStatusEl = document.getElementById("srsHintStatus");
const flashcardUndoBtn = document.getElementById("flashcardUndo");
const dueCountEl = document.getElementById("dueCount");
const flashcardKnowBtn = document.getElementById("flashcardKnowBtn");
const flashcardDontKnowBtn = document.getElementById("flashcardDontKnow");

function setFlashcardRevealed(revealed) {
  flashcardRevealed = revealed;
  flashcardKnowBtn.disabled = !revealed;
  flashcardDontKnowBtn.disabled = !revealed;
}

// "Další dávka" passes keepSession (and reopens a finished session); other callers
// are new arrivals, which continue an unfinished session of today. After a pause
// both start from zero. summaryOnly
// shows a restored finished session's summary (an empty deck) after a language switch,
// however old it is.
// Every write to the #srsHint line goes through here: overwriting the line
// itself would drop the "Vrátit" button inside it. The result of "Vrátit"
// (kind "undone" / "failed") goes to the live region, so a screen reader
// announces it; the note after a rating doesn't. "undone" clears itself after
// UNDONE_SHOW_MS; any write cancels the previous timer.
function setSrsHint(text, kind = "") {
  clearTimeout(srsHintTimer);
  srsHintKind = kind;
  srsHintTextEl.textContent = kind ? "" : text;
  srsHintStatusEl.textContent = kind ? text : "";
  flashcardUndoBtn.hidden = !text || !flashcardUndo;
  if (kind === "undone") srsHintTimer = setTimeout(() => setSrsHint(""), UNDONE_SHOW_MS);
}

// Ends the session (without a summary) when the pause has elapsed; true = it has.
// Writes nothing to storage and doesn't touch the deck.
function endReviewSessionAfterPause(since = reviewActiveAt) {
  if (!reviewPauseElapsed(since, Date.now())) return false;
  reviewSession = emptyReviewSession();
  reviewSummaryAt = null;
  return true;
}
// An unfinished session after a pause: only its line goes; the card and a shown summary stay.
function dropPausedReviewSession() {
  if (!reviewSession.closed && endReviewSessionAfterPause()) renderReviewSessionLine();
}

function buildFlashcardDeck({ keepSession = false, summaryOnly = false } = {}) {
  if (!summaryOnly) {
    endReviewSessionAfterPause(reviewSummaryAt ?? reviewActiveAt);
    reviewSummaryAt = null;
  }
  if (keepSession) reviewSession = { ...reviewSession, closed: false };
  else if (!summaryOnly && !continuesReviewSession(reviewSession, localDateKey(new Date()))) {
    reviewSession = emptyReviewSession();
  }
  flashcardOrder = summaryOnly ? []
    : flashcardMode === "review" ? dueCardIndices().slice(0, REVIEW_BATCH)
    : shuffle(FLASHCARDS.map((_, i) => i));
  flashcardIndex = 0;
  flashcardFlipped = false;
  flashcardSwapGen++;
  flashcardSwapPending = false;
  setFlashcardRevealed(false);
  flashcardEl.classList.remove("flipped");
  flashcardUndo = null;
  setSrsHint("");
  renderFlashcard();
}

// Updates the count on the Opakování chip and the badge on the Kartičky tab.
function refreshDueCount() {
  const n = dueCardIndices().length;
  dueCountEl.textContent = String(n);
  const tabBtn = document.querySelector('.tab-btn[data-group="flashcards"]');
  const badge = dueBadgeText(n);
  if (badge) {
    tabBtn.dataset.badge = badge;
    tabBtn.setAttribute("aria-label", t("fc.dueBadge", { n }));
  } else {
    delete tabBtn.dataset.badge;
    tabBtn.removeAttribute("aria-label");
  }
}

// One word list of the summary ("Ještě neumíš", "Opraveno"): label, then each
// word with its meaning and, from 2 mistakes up, their number (`misses` null =
// unknown, shown nowhere). Built with textContent: the words come from data.js,
// but nothing here needs HTML.
function fillSummaryWords(el, labelKey, indices, misses) {
  el.replaceChildren(document.createTextNode(t(labelKey)));
  indices.forEach((i, pos) => {
    const card = FLASHCARDS[i];
    if (pos > 0) el.append(" ·");
    const word = document.createElement("span");
    word.className = "flashcard-missed-word";
    word.lang = "ja";
    word.textContent = segmentsToPlainText(card.segments);
    // No-break space: a word never ends a line apart from its meaning.
    el.append(" ", word, " " + cardMeaning(card));
    const n = misses ? misses[i] : 0;
    if (n >= 2) {
      const count = document.createElement("span");
      count.className = "flashcard-miss-count";
      count.setAttribute("aria-hidden", "true");
      count.textContent = t("fc.missCount", { n });
      const spoken = document.createElement("span");
      spoken.className = "sr-only";
      spoken.textContent = t("fc.missCountSpoken", { n });
      // No-break space: the count stays with the last word of the meaning.
      el.append("\u00a0", count, spoken);
    }
  });
}

// Summary of the ratings of the current session; only in review mode and
// only once something was rated. Showing it closes the session.
function renderReviewSummary() {
  const s = reviewSession;
  const show = flashcardMode === "review" && s.right + s.wrong > 0;
  // A new object only on the change, so a re-render keeps the session's identity.
  if (show && !s.closed) reviewSession = { ...s, closed: true };
  flashcardSummaryEl.hidden = !show;
  flashcardSummarySpokenEl.hidden = !show;
  flashcardMissedEl.hidden = !show || s.missed.length === 0;
  flashcardFixedEl.hidden = !show || s.fixed.length === 0;
  if (!show) return;
  const params = { n: s.right + s.wrong, right: s.right, wrong: s.wrong };
  flashcardSummaryEl.textContent = t("fc.summary", params);
  flashcardSummarySpokenEl.textContent = t("fc.summarySpoken", params);
  fillSummaryWords(flashcardMissedEl, "fc.missed", s.missed, s.misses);
  fillSummaryWords(flashcardFixedEl, "fc.fixed", s.fixed, s.misses);
}

// "Sezení od H:MM": shows that ratings go into a session that is already running.
function renderReviewSessionLine() {
  const start = reviewSessionStart(reviewSession, flashcardMode);
  flashcardSessionEl.hidden = start === null;
  flashcardSessionEl.textContent = start === null ? "" : t("fc.sessionSince", { time: formatClockTime(start) });
}

// Each item of .flashcard-progress reserves the room of its widest text (style.css),
// so neither the session line nor a digit more moves the card.
function reserveProgressRoom() {
  const total = FLASHCARDS.length;
  const max = flashcardMode === "review" ? REVIEW_BATCH : total;
  const reserve = (el, text) => { el.parentElement.dataset.widest = widestText(text); };
  reserve(flashcardCountEl, `${max} / ${max}`);
  reserve(flashcardSessionEl, t("fc.sessionSince", { time: "00:00" }));
  reserve(flashcardKnownEl, t("fc.longTerm", { n: total, total }));
}

function renderFlashcard() {
  refreshDueCount();
  reserveProgressRoom();
  renderReviewSessionLine();
  flashcardKnownEl.textContent = t("fc.longTerm", { n: longTermCardCount(), total: FLASHCARDS.length });

  // The back's buttons (🔊 word, sentence) stay out of the Tab order while it
  // is turned away, so the front can't give the reading away.
  flashcardBackEl.inert = !flashcardFlipped;
  const empty = flashcardOrder.length === 0;
  flashcardEmptyEl.hidden = !empty;
  flashcardEl.parentElement.hidden = empty;
  // In review a rated card leaves the deck on its own, so browsing it
  // (Předchozí / Zamíchat / Další) has no use there.
  flashcardActionsEl.hidden = empty || flashcardMode === "review";
  flashcardKnowActionsEl.hidden = empty;
  if (empty) {
    flashcardCountEl.textContent = "0 / 0";
    renderReviewSummary();
    // The deck is one batch, so "empty" can still mean more cards are waiting.
    const remaining = dueCardIndices().length;
    flashcardGoWordEl.hidden = true;
    if (remaining > 0) {
      flashcardEmptyTitleEl.textContent = t("fc.batchDone");
      flashcardEmptySubEl.textContent = t("fc.remaining", { n: remaining });
      flashcardNextBatchEl.hidden = false;
    } else if (introducedCount() === 0) {
      flashcardEmptyTitleEl.textContent = t("fc.reviewEmpty");
      flashcardEmptySubEl.textContent = t("fc.addInWod");
      flashcardNextBatchEl.hidden = true;
      flashcardGoWordEl.hidden = false;
    } else {
      const next = nextDueTime();
      flashcardEmptyTitleEl.textContent = t("fc.nothingDue");
      flashcardEmptySubEl.textContent = next
        ? t("fc.nextIn", { time: formatInterval(next - Date.now()) })
        : t("fc.switchToAll");
      flashcardNextBatchEl.hidden = true;
      // Review is done, but new words can still be added from the word of the day.
      flashcardGoWordEl.hidden = firstUnintroducedIndex(FLASHCARDS, loadSrs()) === -1;
    }
    return;
  }

  const card = FLASHCARDS[flashcardOrder[flashcardIndex]];
  flashcardEl.classList.toggle("flipped", flashcardFlipped);
  // Abstract words (verbs, adjectives…) have no evocative emoji, so their
  // front shows the meaning as the prompt instead of a picture.
  const frontMain = card.emoji
    ? `<div class="flashcard-emoji">${card.emoji}</div>`
    : `<div class="flashcard-front-text">${cardMeaning(card)}</div>`;
  flashcardFrontEl.innerHTML = `
    ${frontMain}
    <div class="flashcard-hint-text">${t("fc.flipHint")}</div>
  `;
  // The example block is only rendered for cards that have one, so the app keeps
  // working while sentences are being filled in batch by batch.
  const ex = card.example;
  const exampleHtml = ex ? `
    <div class="flashcard-example">
      <div class="flashcard-example-actions">
        <button type="button" class="reveal-btn fc-example-reveal">${
          t(flashcardExampleRevealed ? "fc.hideSentence" : "fc.showSentence")}</button>
      </div>
      <div class="sentence-reveal fc-example-reveal-box${flashcardExampleRevealed ? " visible" : ""}">
        <div class="flashcard-example-line">
          <span class="flashcard-example-jp">${exampleSegmentsToHtml(ex, card)}</span>
          <button type="button" class="speak-btn fc-example-speak" title="${t("common.playSentence")}">🔊</button>
        </div>
        <div class="sentence-romaji">${ex.romaji}</div>
        <div class="sentence-translation">${sentenceTranslation(ex)}</div>
        <div class="flashcard-example-note">${t("fc.boldNote")}</div>
        <div class="flashcard-gloss-bar" hidden></div>
      </div>
    </div>` : "";
  flashcardBackEl.innerHTML = `
    <div class="flashcard-word-line">
      <div class="flashcard-word">${segmentsToHtml(card.segments)}</div>
      <button type="button" class="speak-btn fc-word-speak" title="${t("common.playWord")}">🔊</button>
    </div>
    <div class="flashcard-romaji">${card.romaji}</div>
    ${meaningHtml(card, "flashcard")}
    ${noteText(card) ? `<div class="flashcard-note">${noteText(card)}</div>` : ""}
    ${exampleHtml}`;

  // innerHTML is rebuilt on every render, so listeners are (re)bound to the fresh
  // nodes here; the old nodes and their listeners are discarded with them.
  // stopPropagation keeps these clicks from reaching the flip handler on #flashcard.
  if (ex) {
    const revealBtn = flashcardBackEl.querySelector(".fc-example-reveal");
    const revealBox = flashcardBackEl.querySelector(".fc-example-reveal-box");
    revealBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      flashcardExampleRevealed = revealBox.classList.toggle("visible");
      revealBtn.textContent = t(flashcardExampleRevealed ? "fc.hideSentence" : "fc.showSentence");
      if (!flashcardExampleRevealed) hideGloss(flashcardBackEl);
    });
    flashcardBackEl.querySelector(".fc-example-speak").addEventListener("click", (e) => {
      e.stopPropagation();
      speak(segmentsToPlainText(ex.segments));
    });
    // Any click inside the revealed sentence box stays on the card — it never
    // reaches the flip handler on #flashcard, so reading the sentence (tapping
    // plain text, romaji, translation or the note) can't accidentally flip the
    // card. A gloss word toggles its gloss; anything else closes an open gloss.
    // (The 🔊 and gloss-bar have their own stopPropagation handlers, so their
    // clicks never bubble here.)
    revealBox.addEventListener("click", (e) => {
      e.stopPropagation();
      const tok = e.target.closest(".gloss-token");
      if (tok) {
        const i = +tok.dataset.seg;
        toggleGloss(flashcardBackEl, i, glossForToken(ex.segments[i], card), tok);
      } else {
        hideGloss(flashcardBackEl);
      }
    });
    flashcardBackEl.querySelector(".flashcard-gloss-bar")
      .addEventListener("click", (e) => e.stopPropagation());
  }

  flashcardCountEl.textContent = `${flashcardIndex + 1} / ${flashcardOrder.length}`;
}

function goToFlashcard(newIndex) {
  // "Vráceno: …" belongs to the card being left; a rating's note stays.
  if (srsHintKind === "undone") setSrsHint("");
  const wasFlipped = flashcardFlipped;
  flashcardFlipped = false;
  // Disabled right away, not after the flip-back animation: a second tap on
  // ✓/✗ in the meantime would otherwise rate the old card again.
  setFlashcardRevealed(false);
  if (wasFlipped) {
    // Flip back to front first, and only swap the card's content once that
    // animation finishes — otherwise the next card's answer flashes on the
    // back face while it's still rotating away. A timeout fallback covers
    // cases where transitionend never fires (e.g. reduced-motion, hidden tab).
    flashcardEl.classList.remove("flipped");
    flashcardBackEl.inert = true;
    flashcardSwapPending = true;
    const gen = ++flashcardSwapGen;
    let swapped = false;
    const swap = () => {
      if (swapped) return;
      swapped = true;
      flashcardEl.removeEventListener("transitionend", onTransitionEnd);
      if (gen !== flashcardSwapGen) return; // the deck was rebuilt meanwhile
      flashcardSwapPending = false;
      flashcardIndex = (newIndex + flashcardOrder.length) % flashcardOrder.length;
      renderFlashcard();
    };
    const onTransitionEnd = (e) => {
      if (e.propertyName === "transform") swap();
    };
    flashcardEl.addEventListener("transitionend", onTransitionEnd);
    setTimeout(swap, 550);
  } else {
    flashcardIndex = (newIndex + flashcardOrder.length) % flashcardOrder.length;
    renderFlashcard();
  }
}

flashcardEl.addEventListener("click", () => {
  // A click into the empty space of the card while the gloss bar is open just
  // closes the gloss — it does not flip the card.
  const bar = flashcardBackEl.querySelector(".flashcard-gloss-bar");
  if (bar && !bar.hidden) { hideGloss(flashcardBackEl); return; }
  if (flashcardSwapPending) return;
  flashcardFlipped = !flashcardFlipped;
  flashcardEl.classList.toggle("flipped", flashcardFlipped);
  flashcardBackEl.inert = !flashcardFlipped;
  if (flashcardFlipped) {
    setFlashcardRevealed(true);
    const card = FLASHCARDS[flashcardOrder[flashcardIndex]];
    speak(segmentsToPlainText(card.segments));
  }
});

// 🔊 next to the word on the back. One delegated listener instead of one per
// render: the back's HTML is rebuilt for every card.
flashcardBackEl.addEventListener("click", (e) => {
  if (!e.target.closest(".fc-word-speak")) return;
  e.stopPropagation(); // the card must not flip
  if (flashcardSwapPending) return; // the old card is still on screen
  hideGloss(flashcardBackEl); // like any other tap outside a gloss word
  speak(segmentsToPlainText(FLASHCARDS[flashcardOrder[flashcardIndex]].segments));
});

document.getElementById("flashcardPrev").addEventListener("click", () => goToFlashcard(flashcardIndex - 1));
document.getElementById("flashcardNext").addEventListener("click", () => goToFlashcard(flashcardIndex + 1));
document.getElementById("flashcardShuffle").addEventListener("click", () => {
  flashcardOrder = shuffle(flashcardOrder);
  goToFlashcard(0);
});

function answerFlashcard(correct) {
  if (flashcardOrder.length === 0 || !flashcardRevealed || flashcardSwapPending) return;
  const card = FLASHCARDS[flashcardOrder[flashcardIndex]];
  const key = segmentsToPlainText(card.segments);
  // State before the rating, for "Vrátit".
  const cardIndex = flashcardOrder[flashcardIndex];
  const position = flashcardIndex;
  const prev = loadSrs()[key] || null;
  const had = Boolean(loadKanaStats()[key]);
  // Before the snapshot, so "Vrátit" can't bring back the session from before the pause.
  if (flashcardMode === "review") endReviewSessionAfterPause();
  const session = reviewSession;
  const mode = flashcardMode;
  // Feed the shared adaptive stats so the quiz and typing drills prioritise
  // words the user doesn't know yet.
  updateKanaStat(key, correct);
  const entry = scheduleSrs(key, correct);
  if (flashcardMode === "review") {
    const now = new Date();
    reviewSession = recordReviewAnswer(reviewSession, flashcardOrder[flashcardIndex], correct,
      localDateKey(now), now.getTime());
    reviewActiveAt = now.getTime();
    renderReviewSessionLine();
  }
  flashcardUndo = { ...undoStep(key, prev, entry, localDateKey(new Date()), { correct, had }),
    cardIndex, position, mode, session };
  setSrsHint(correct
    ? t("fc.answeredYes", { word: key, time: formatInterval(SRS_INTERVALS_MS[entry.box]) })
    : t("fc.answeredNo", { word: key, time: formatInterval(SRS_INTERVALS_MS[0]) }));

  if (flashcardMode === "review") {
    // The card is scheduled now, so it leaves this session's deck.
    flashcardOrder.splice(flashcardIndex, 1);
    if (flashcardOrder.length === 0) {
      flashcardFlipped = false;
      flashcardEl.classList.remove("flipped");
      renderFlashcard();
      return;
    }
    goToFlashcard(flashcardIndex);
  } else {
    goToFlashcard(flashcardIndex + 1);
  }
}

// "Vrátit": data back to before the last rating, the card back in the deck,
// turned over so it can be rated again, with focus on the card (the button
// disappears) and the line naming the word. When the word's SRS entry was changed elsewhere meanwhile
// nothing is written, the deck shows the real state and the line says why
// (refreshOpenDeck doesn't touch it). preventScroll: the line must not scroll away.
function undoFlashcardRating() {
  const undo = flashcardUndo;
  if (!undo) return;
  flashcardUndo = null;
  if (undo.mode !== flashcardMode || !undoStoredStep(undo)) {
    refreshOpenDeck();
    setSrsHint(t("common.undoFailed"), "failed");
    // Empty deck: focus must not stay on the now hidden button.
    if (flashcardOrder.length > 0) flashcardEl.focus({ preventScroll: true });
    else flashcardUndoBtn.blur();
    return;
  }
  if (undo.mode === "review") {
    // Both read before the pause check, which may replace the session.
    const fromSummary = reviewSession.closed;
    const since = reviewSummaryAt ?? reviewActiveAt;
    const paused = endReviewSessionAfterPause(since);
    // After a pause an unfinished session stays ended; a shown summary goes back one rating.
    if (fromSummary || !paused) reviewSession = undo.session;
    const correcting = fromSummary && paused && undo.session.right + undo.session.wrong > 0;
    reviewSummaryAt = correcting ? since : null;
    reviewActiveAt = Date.now();
  }
  ({ order: flashcardOrder, index: flashcardIndex } =
    deckAfterUndo(flashcardOrder, undo.mode, undo.cardIndex, undo.position));
  // A swap still in flight ("Všechny karty", within 550 ms) must not move away.
  flashcardSwapGen++;
  flashcardSwapPending = false;
  flashcardFlipped = true;
  setFlashcardRevealed(true);
  setSrsHint(t("common.undone", { word: undo.key }), "undone");
  renderFlashcard();
  flashcardEl.focus({ preventScroll: true });
}

flashcardUndoBtn.addEventListener("click", undoFlashcardRating);
flashcardKnowBtn.addEventListener("click", () => answerFlashcard(true));
flashcardDontKnowBtn.addEventListener("click", () => answerFlashcard(false));
flashcardNextBatchEl.addEventListener("click", () => buildFlashcardDeck({ keepSession: true }));

// Only sets the mode and the active chip; the caller rebuilds the deck (directly,
// or via showTab("flashcards")). A mode switch doesn't reset an unfinished session.
function setFlashcardMode(mode) {
  flashcardMode = mode;
  document.querySelectorAll("#flashcardModeChips .chip")
    .forEach(c => c.classList.toggle("active", c.dataset.mode === mode));
}
// For a re-click on the open Kartičky (tab or active mode chip): keeps the deck
// and the session (an unfinished one only until a pause, then its line goes) and
// refreshes the due counts. An empty deck is re-rendered
// so its texts match the current SRS state ("Další dávka"); a shown card is
// not (that would close the gloss, drop focus and redraw a card mid-swap).
function refreshOpenDeck() {
  if (flashcardOrder.length === 0) { renderFlashcard(); return; }
  dropPausedReviewSession();
  refreshDueCount();
}
document.querySelectorAll("#flashcardModeChips .chip").forEach(chip => {
  chip.addEventListener("click", () => {
    // The active mode again (a click, or a key the shortcut listener let through) only refreshes counts.
    if (chip.dataset.mode === flashcardMode) { refreshOpenDeck(); return; }
    // The other mode is a new arrival: buildFlashcardDeck() continues an unfinished session.
    setFlashcardMode(chip.dataset.mode);
    buildFlashcardDeck();
  });
});
document.getElementById("flashcardGoWord").addEventListener("click", () => showTab("wordOfDay"));

// Called by the language switch, right before the reload. A finished session is
// saved even after a pause: its summary may be on screen.
function saveReviewSessionForReload() {
  if (!reviewSession.closed) endReviewSessionAfterPause(reviewSummaryAt ?? reviewActiveAt);
  try {
    const raw = serializeReviewSession(reviewSession, i => segmentsToPlainText(FLASHCARDS[i].segments));
    if (raw !== null) sessionStorage.setItem(REVIEW_SESSION_KEY, raw);
  } catch (err) {
    console.warn("Review session not kept across the language switch:", err);
  }
}
// Read once at startup, then gone, so an ordinary reload doesn't restore it.
function takeSavedReviewSession() {
  let raw = null;
  try {
    raw = sessionStorage.getItem(REVIEW_SESSION_KEY);
    sessionStorage.removeItem(REVIEW_SESSION_KEY);
  } catch (err) {
    console.warn("Review session from the language switch not read:", err);
  }
  return parseReviewSession(raw, key =>
    FLASHCARDS.findIndex(card => segmentsToPlainText(card.segments) === key));
}
// After a language switch: an unfinished session continues on the next arrival;
// a finished one whose summary was on screen is shown again (showSummary).
function restoreReviewSession(saved, showSummary) {
  // A finished session of another day is dropped; showTab already built a fresh deck.
  if (showSummary && !restoresReviewSummary(saved, localDateKey(new Date()))) return;
  reviewSession = saved;
  reviewActiveAt = Date.now();
  // The last rating's time isn't stored, so the summary's pause counts from its start.
  reviewSummaryAt = saved.closed ? saved.started : null;
  if (showSummary) buildFlashcardDeck({ summaryOnly: true });
}

buildFlashcardDeck();
// Cards come due with time alone (a missed one after 10 min), so the tab badge
// is also refreshed every minute and when the app comes back to the screen.
// An open empty deck is re-rendered too, so it offers "Další dávka" instead of
// "Nic k opakování" next to a badge that says otherwise; the deck is not
// rebuilt, so the review summary stays. After a pause an unfinished session ends here:
// only its line goes, the open card stays as it is; a shown summary stays too.
function refreshDueOnTick() {
  dropPausedReviewSession();
  refreshDueCount();
  if (flashcardOrder.length === 0 && document.getElementById("flashcards").classList.contains("active")) {
    renderFlashcard();
  }
}
setInterval(refreshDueOnTick, 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") refreshDueOnTick();
});

// --- Word of the day ---
// One new word per local calendar day, in FLASHCARDS order, with its example
// sentences. "Naučeno" introduces the word into SRS (box 0), "Už znám" straight
// into SRS_MASTERED_BOX and moves on; "Další slovo" moves on to the next word
// not introduced yet. Only { date, key } is stored — the word itself is always
// re-derived from FLASHCARDS and the SRS store.
const WOD_KEY = "hiragana-word-of-day";

// Validates the stored state. Anything unreadable, malformed or pointing at a
// word that no longer exists is discarded (null), so the word is picked again;
// the SRS store is never touched here.
function parseWordOfDayState(raw, cards) {
  if (typeof raw !== "string") return null;
  let state;
  try {
    state = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!state || typeof state !== "object") return null;
  if (typeof state.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(state.date)) return null;
  if (typeof state.key !== "string") return null;
  if (!cards.some(card => segmentsToPlainText(card.segments) === state.key)) return null;
  // n = which word of that day this is (after "Další slovo"); absent means 1.
  return Number.isInteger(state.n) && state.n > 1
    ? { date: state.date, key: state.key, n: state.n }
    : { date: state.date, key: state.key };
}

// Today's stored word stays for the whole day, even once introduced. Any other
// date (a new day, missed days, or the clock moved back) picks the first word
// not introduced yet. null = every word is already introduced.
function resolveWordOfDay(state, today, cards, srs) {
  if (state && state.date === today) return state;
  const i = firstUnintroducedIndex(cards, srs);
  if (i === -1) return null;
  return { date: today, key: segmentsToPlainText(cards[i].segments) };
}

// State after "Další slovo" or "Už znám": the first word not introduced yet,
// as word n + 1 of today (n = 1 on a new day). null = nothing left to introduce.
function nextWordOfDayState(current, today, cards, srs) {
  const i = firstUnintroducedIndex(cards, srs);
  if (i === -1) return null;
  const n = current && current.date === today ? (current.n || 1) + 1 : 1;
  return { date: today, key: segmentsToPlainText(cards[i].segments), n };
}

// The card's own example first, then the extra sentences (cards without
// `examples` yet simply have one sentence).
function sentencesForCard(card) {
  return [card.example, ...(card.examples || [])].filter(Boolean);
}

// One-off notice for users who already had flashcard progress (SRS entries)
// when review started to contain introduced words only. Quiz/typing stats alone
// don't count — review never changed for those users. Decided once, on the
// first run of this version: SRS data → "show" until dismissed, else "done".
function resolveReviewNotice(stored, srs) {
  if (stored === "show" || stored === "done") return stored;
  return Object.keys(srs).length > 0 ? "show" : "done";
}

function loadWordOfDayState() {
  return parseWordOfDayState(localStorage.getItem(WOD_KEY), FLASHCARDS);
}
function saveWordOfDayState(state) {
  localStorage.setItem(WOD_KEY, JSON.stringify(state));
}

const wodContentEl = document.getElementById("wodContent");
// "Vráceno: …" for screen readers only: a live region, so it stays outside the
// re-rendered #wodContent (it must exist before its text changes). The visible
// copy is .wod-undone inside .wod-ordinal.
const wodStatusEl = document.getElementById("wodStatus");
let wodStatusTimer = 0;
// FLASHCARDS index of the word on screen (-1 = empty state), read by the
// delegated click handler below.
let wodCardIndex = -1;
// "Vrátit" in the "Už znám" note: { ...undoStep(), wod } (wod = the stored word
// of the day before the step), null = nothing to undo. Memory only, one step;
// any render without the note clears it.
let wodUndo = null;

// Each sentence is its own gloss root (own .flashcard-gloss-bar), because
// toggleGloss tells tokens apart only by their segment index. The Japanese text
// is visible straight away, so the gloss bar sits outside the reveal box.
function wodSentenceHtml(ex, card, i) {
  return `
    <div class="sentence-card" data-sent="${i}">
      <div class="sentence-top">
        <span class="sentence-text">${exampleSegmentsToHtml(ex, card)}</span>
        <div class="sentence-actions">
          <button type="button" class="speak-btn" data-action="speak-sentence" title="${t("common.playSentence")}">🔊</button>
          <button type="button" class="reveal-btn" data-action="reveal">${t("common.showReading")}</button>
        </div>
      </div>
      <div class="flashcard-gloss-bar" hidden></div>
      <div class="sentence-reveal">
        <div class="sentence-romaji">${ex.romaji}</div>
        <div class="sentence-translation">${sentenceTranslation(ex)}</div>
      </div>
    </div>`;
}

// "Vráceno: …" disappears after UNDONE_SHOW_MS. Both the live region and the
// visible copy are out of flow, so nothing on the page moves; no re-render, so
// an open meaning or reading stays open.
function expireWodStatus() {
  wodStatusEl.textContent = "";
  wodContentEl.querySelector(".wod-undone")?.remove();
}

// `after` = what the user just did, shown once in this render only:
// { learned: true } after "Naučeno" (note in the actions, says when the word
// comes back), { knownCard } after "Už znám" (note on top, above the next word),
// { undone: word } after "Vrátit" (#wodStatus and a copy over the ordinal; says so
// when the word differs from the one on screen, e.g. after midnight),
// { undoFailed: true } after a refused "Vrátit" (a note on top).
function renderWordOfDay(after = {}) {
  // The undo lives only as long as the note it sits in.
  if (!after.knownCard) wodUndo = null;
  clearTimeout(wodStatusTimer);
  // "Naučeno" and "Už znám" change the review schedule.
  refreshDueCount();
  const srs = loadSrs();
  const state = resolveWordOfDay(loadWordOfDayState(), localDateKey(new Date()), FLASHCARDS, srs);
  if (state) saveWordOfDayState(state);

  const undoneText = after.undone
    ? t(state && state.key !== after.undone ? "wod.undoneOther" : "common.undone", { word: after.undone })
    : "";
  // The only write per render, so a screen reader announces it once.
  wodStatusEl.textContent = undoneText;
  if (undoneText) wodStatusTimer = setTimeout(expireWodStatus, UNDONE_SHOW_MS);

  const learnedHtml = after.learned
    ? `<p class="wod-learned-note">${t("wod.learnedNote", { time: formatInterval(SRS_INTERVALS_MS[0]) })}</p>`
    : "";
  // Word and romaji come from data.js (the card), never from user input.
  // The refused-undo note takes focus (tabindex) so a screen reader reads it.
  const noteHtml = after.knownCard
    ? `<p class="wod-known-note">${t("wod.knownNote", {
        word: segmentsToPlainText(after.knownCard.segments),
        romaji: after.knownCard.romaji,
        time: formatInterval(SRS_INTERVALS_MS[SRS_MASTERED_BOX]),
      })}${wodUndo
        ? ` <button type="button" class="undo-btn" data-action="undo" aria-keyshortcuts="Control+Z Meta+Z">${t("common.undo")}</button>`
        : ""}</p>`
    : after.undoFailed
      ? `<p class="wod-known-note wod-undo-failed" tabindex="-1">${t("common.undoFailed")}</p>`
      : "";
  const cardIndex = state
    ? FLASHCARDS.findIndex(card => segmentsToPlainText(card.segments) === state.key)
    : -1;
  const introduced = cardIndex !== -1 && Boolean(srs[state.key]);

  // Nothing left to introduce: an empty state instead of "Další slovo" that
  // would lead nowhere (this wins over "same word all day" for the last word).
  if (cardIndex === -1 || (introduced && firstUnintroducedIndex(FLASHCARDS, srs) === -1)) {
    wodCardIndex = -1;
    wodContentEl.innerHTML = `
      <div class="flashcard-empty">
        <p class="flashcard-empty-title">${t("wod.allInReview")}</p>
        ${learnedHtml}
        ${noteHtml}
        <button type="button" class="primary-btn" data-action="review">${t("tab.flashcards")}</button>
      </div>`;
    return;
  }

  wodCardIndex = cardIndex;
  const card = FLASHCARDS[cardIndex];
  const due = dueCardIndices().length;
  const reviewHtml = due > 0
    ? `<button type="button" class="wod-review-link" data-action="review">${t("wod.toReview", { n: due })}</button>`
    : "";
  // Stacked, not side by side: the status takes the spot where "Naučeno" was and
  // "Další slovo" sits below it, so a double tap on "Naučeno" can't land on it.
  const actionHtml = introduced
    ? `<p class="wod-status">${t("wod.inReview")}</p>
       ${learnedHtml}
       <button type="button" class="secondary-btn" data-action="next">${t("wod.nextWord")}</button>`
    : `<button type="button" class="primary-btn" data-action="learn">${t("wod.learned")}</button>`;
  // "Už znám" sits in the word's head, far from "Naučeno" (fewer wrong taps) and
  // reachable without scrolling when skipping several known words in a row.
  const knownBtnHtml = introduced
    ? ""
    : `<button type="button" class="secondary-btn wod-known-btn" data-action="known">${t("wod.known")}</button>`;
  const n = state.n || 1;
  const ordinal = n === 1 ? t("wod.today") : t("wod.nth", { n });
  // The word is a key from data.js; aria-hidden, #wodStatus announces the same text.
  const undoneHtml = undoneText ? `<span class="wod-undone" aria-hidden="true">${undoneText}</span>` : "";
  wodContentEl.innerHTML = `
    ${noteHtml}
    ${reviewHtml}
    <p class="wod-ordinal">${ordinal} · ${cardIndex + 1} / ${FLASHCARDS.length}${undoneHtml}</p>
    <div class="wod-head">
      <div class="wod-word" tabindex="-1">${segmentsToHtml(card.segments)}</div>
      <div class="wod-romaji">${card.romaji}</div>
      ${meaningHtml(card, "wod")}
      <button type="button" class="speak-btn" data-action="speak-word" title="${t("common.playWord")}">🔊</button>
      ${knownBtnHtml}
      ${noteText(card) ? `<p class="wod-note">${noteText(card)}</p>` : ""}
    </div>
    <p class="hint wod-hint">${t("wod.hint")}</p>
    <div class="sentence-list wod-sentences">
      ${sentencesForCard(card).map((ex, i) => wodSentenceHtml(ex, card, i)).join("")}
    </div>
    <div class="wod-actions">${actionHtml}</div>`;
}

// Extra guard against a fast double tap: the second tap would land on the
// re-rendered screen (after "Naučeno" on "Další slovo", after "Už znám" on the
// next word's buttons, after "Další slovo" on the next word's "Už znám") and skip
// or introduce a word, or leave for Kartičky; after "Vrátit" on the restored
// word's buttons. "learn", "known", "next" and "undo" set it; they and "review"
// honour it. Exception: "undo" from the keyboard (Ctrl/⌘+Z, Enter or Space on the
// button) neither waits for it nor sets it; a running guard just runs out.
const WOD_NEXT_GUARD_MS = 700;
let wodActionBlockedUntil = 0;

// One delegated listener: the content is re-rendered, the container is not.
wodContentEl.addEventListener("click", (e) => {
  const actionEl = e.target.closest("[data-action]");
  const action = actionEl ? actionEl.dataset.action : "";
  if (action === "review") {
    if (Date.now() < wodActionBlockedUntil) return;
    setFlashcardMode("review");
    showTab("flashcards");
    return;
  }
  // Before the card lookup: the note with "Vrátit" also shows in the empty state.
  if (action === "undo") {
    // detail = click count: 0 for a click from the keyboard or from .click().
    const byPointer = e.detail !== 0;
    if (byPointer && Date.now() < wodActionBlockedUntil) return;
    if (byPointer) wodActionBlockedUntil = Date.now() + WOD_NEXT_GUARD_MS;
    const undo = wodUndo;
    wodUndo = null;
    // A stale tap (nothing to undo): just the current screen, no note.
    if (!undo) {
      renderWordOfDay();
      return;
    }
    // Changed elsewhere meanwhile: nothing is written, the render shows the real
    // state with a note why. Focus goes to the restored word (never to "Už znám"
    // or "Naučeno", Enter would repeat the slip) or to the note. Scrolled to the
    // top: Ctrl/⌘+Z works from anywhere on the page and the result is up there.
    const done = undoStoredStep(undo);
    if (done && undo.wod) saveWordOfDayState(undo.wod);
    renderWordOfDay(done ? { undone: undo.key } : { undoFailed: true });
    window.scrollTo(0, 0);
    wodContentEl.querySelector(done ? ".wod-word" : ".wod-undo-failed")?.focus({ preventScroll: true });
    return;
  }
  const card = FLASHCARDS[wodCardIndex];
  if (!card) return;
  const key = segmentsToPlainText(card.segments);
  if (action === "learn") {
    if (Date.now() < wodActionBlockedUntil) return;
    introduceCard(key);
    wodActionBlockedUntil = Date.now() + WOD_NEXT_GUARD_MS;
    renderWordOfDay({ learned: true });
    return;
  }
  if (action === "known") {
    if (Date.now() < wodActionBlockedUntil) return;
    wodActionBlockedUntil = Date.now() + WOD_NEXT_GUARD_MS;
    // Nothing written (the word got introduced elsewhere meanwhile): just show
    // the real state, without the note and without moving on.
    if (!introduceCard(key, true)) {
      renderWordOfDay();
      return;
    }
    const prevWod = loadWordOfDayState();
    wodUndo = { ...undoStep(key, null, loadSrs()[key], localDateKey(new Date())), wod: prevWod };
    const next = nextWordOfDayState(prevWod, localDateKey(new Date()), FLASHCARDS, loadSrs());
    if (next) saveWordOfDayState(next);
    renderWordOfDay({ knownCard: card });
    window.scrollTo(0, 0);
    return;
  }
  if (action === "next") {
    if (Date.now() < wodActionBlockedUntil) return;
    wodActionBlockedUntil = Date.now() + WOD_NEXT_GUARD_MS;
    const next = nextWordOfDayState(loadWordOfDayState(), localDateKey(new Date()), FLASHCARDS, loadSrs());
    if (next) saveWordOfDayState(next);
    renderWordOfDay();
    window.scrollTo(0, 0);
    return;
  }
  if (action === "speak-word") {
    speak(key);
    return;
  }

  const sentEl = e.target.closest(".sentence-card");
  if (!sentEl) return;
  const ex = sentencesForCard(card)[Number(sentEl.dataset.sent)];
  if (action === "speak-sentence") {
    speak(segmentsToPlainText(ex.segments));
    return;
  }
  if (action === "reveal") {
    const visible = sentEl.querySelector(".sentence-reveal").classList.toggle("visible");
    actionEl.textContent = t(visible ? "common.hide" : "common.showReading");
    return;
  }
  // A gloss word toggles its gloss; any other click in the sentence closes it.
  const tok = e.target.closest(".gloss-token");
  if (tok) {
    const i = Number(tok.dataset.seg);
    toggleGloss(sentEl, i, glossForToken(ex.segments[i], card), tok);
  } else {
    hideGloss(sentEl);
  }
});

renderWordOfDay();

// Decided before this session writes any progress, so only people who already
// had data when review switched to introduced words see the notice.
const REVIEW_NOTICE_KEY = "hiragana-review-notice";
const reviewNoticeEl = document.getElementById("reviewNotice");
const reviewNoticeState = resolveReviewNotice(localStorage.getItem(REVIEW_NOTICE_KEY), loadSrs());
localStorage.setItem(REVIEW_NOTICE_KEY, reviewNoticeState);
reviewNoticeEl.hidden = reviewNoticeState !== "show";
document.getElementById("reviewNoticeClose").addEventListener("click", () => {
  localStorage.setItem(REVIEW_NOTICE_KEY, "done");
  reviewNoticeEl.hidden = true;
});

// --- Conversations ---
function renderConversations() {
  const container = document.getElementById("conversationList");
  CONVERSATIONS.forEach(conv => {
    const block = document.createElement("div");
    block.className = "conversation-block";

    const title = document.createElement("h3");
    title.className = "conversation-title";
    title.textContent = localized(conv, "title");
    block.appendChild(title);

    const thread = document.createElement("div");
    thread.className = "conversation-thread";

    conv.lines.forEach(line => {
      const plainText = segmentsToPlainText(line.segments);
      const isB = line.speaker === "B";
      const row = document.createElement("div");
      row.className = "chat-row" + (isB ? " speaker-b" : "");
      row.innerHTML = `
        <div class="speaker-badge">${line.speaker}</div>
        <div class="chat-bubble">
          <div class="chat-text">${segmentsToHtml(line.segments)}</div>
          <div class="chat-reveal">
            <div class="chat-romaji">${line.romaji}</div>
            <div class="chat-translation">${sentenceTranslation(line)}</div>
          </div>
        </div>
      `;
      const bubble = row.querySelector(".chat-bubble");
      const reveal = row.querySelector(".chat-reveal");
      bubble.addEventListener("click", () => {
        reveal.classList.toggle("visible");
        speak(plainText);
      });
      thread.appendChild(row);
    });

    block.appendChild(thread);
    container.appendChild(block);
  });
}
renderConversations();

// --- Grammar ---
function renderParticles() {
  const container = document.getElementById("particleList");
  PARTICLES.forEach(p => {
    const card = document.createElement("div");
    card.className = "particle-card";
    card.innerHTML = `
      <div class="particle-glyph">${p.particle}</div>
      <div class="particle-body">
        <div class="particle-reading">${localized(p, "reading")}</div>
        <div class="particle-role">${localized(p, "role")}</div>
        <div class="particle-example">${p.example[0]} — <b>${p.example[1]}</b><br>${p.example[2]}</div>
      </div>
    `;
    card.addEventListener("click", () => speak(p.example[0]));
    container.appendChild(card);
  });
}
renderParticles();

// --- Sentence builder ---
const builderPromptEl = document.getElementById("builderPrompt");
const builderAnswerEl = document.getElementById("builderAnswer");
const builderBankEl = document.getElementById("builderBank");
const builderFeedbackEl = document.getElementById("builderFeedback");
const builderCountEl = document.getElementById("builderCount");
const builderScoreEl = document.getElementById("builderScore");
const builderCheckBtn = document.getElementById("builderCheck");
const builderResetBtn = document.getElementById("builderReset");
const builderNextBtn = document.getElementById("builderNext");

let builderOrder = [];
let builderIndex = 0;
let builderScore = 0;
let builderAnswer = []; // array of token indices in the order placed
let builderSolved = false;

function setupBuilderExercise() {
  const exercise = BUILDER_SENTENCES[builderOrder[builderIndex]];
  builderAnswer = [];
  builderSolved = false;
  builderFeedbackEl.textContent = "";
  builderFeedbackEl.className = "builder-feedback";
  builderCheckBtn.hidden = false;
  builderResetBtn.hidden = false;
  builderNextBtn.hidden = true;
  builderPromptEl.textContent = sentenceTranslation(exercise);
  builderCountEl.textContent = `${builderIndex + 1} / ${BUILDER_SENTENCES.length}`;
  builderScoreEl.textContent = t("common.correctCount", { n: builderScore });
  renderBuilderChips(exercise);
}

function renderBuilderChips(exercise) {
  builderAnswerEl.innerHTML = "";
  // Never deal the tokens out already in the correct order.
  const order = exercise.tokens.map((_, i) => i);
  let shuffledIdx;
  do {
    shuffledIdx = shuffle(order);
  } while (order.length > 1 && shuffledIdx.every((idx, pos) => idx === pos));
  builderBankEl.innerHTML = "";
  shuffledIdx.forEach(i => {
    const chip = document.createElement("button");
    chip.className = "word-chip";
    chip.innerHTML = segmentsToHtml(exercise.tokens[i]);
    chip.dataset.idx = i;
    chip.addEventListener("click", () => {
      if (builderSolved) return;
      builderAnswer.push(i);
      renderBuilderState(exercise);
    });
    builderBankEl.appendChild(chip);
  });
}

function renderBuilderState(exercise) {
  builderAnswerEl.innerHTML = "";
  builderAnswer.forEach((tokenIdx, pos) => {
    const chip = document.createElement("button");
    chip.className = "word-chip";
    chip.innerHTML = segmentsToHtml(exercise.tokens[tokenIdx]);
    chip.addEventListener("click", () => {
      if (builderSolved) return;
      builderAnswer.splice(pos, 1);
      renderBuilderState(exercise);
    });
    builderAnswerEl.appendChild(chip);
  });

  const used = new Set(builderAnswer);
  [...builderBankEl.children].forEach(chip => {
    chip.style.visibility = used.has(Number(chip.dataset.idx)) ? "hidden" : "visible";
  });
}

function checkBuilderAnswer() {
  const exercise = BUILDER_SENTENCES[builderOrder[builderIndex]];
  const correct = builderAnswer.length === exercise.tokens.length &&
    builderAnswer.every((idx, pos) => idx === pos);
  builderSolved = true;
  builderCheckBtn.hidden = true;
  builderResetBtn.hidden = true;
  builderNextBtn.hidden = false;
  if (correct) {
    builderScore++;
    builderScoreEl.textContent = t("common.correctCount", { n: builderScore });
    builderFeedbackEl.textContent = t("bld.correct");
    builderFeedbackEl.className = "builder-feedback correct";
    speak(segmentsToPlainText(exercise.tokens.flat()));
  } else {
    builderFeedbackEl.innerHTML = t("bld.wrong", {
      answer: `${segmentsToHtml(exercise.tokens.flat())} <span style="color:var(--text-muted)">(${exercise.romaji})</span>`,
    });
    builderFeedbackEl.className = "builder-feedback wrong";
  }
}

builderCheckBtn.addEventListener("click", checkBuilderAnswer);
// Clears the answer before checking; the bank keeps its order.
builderResetBtn.addEventListener("click", () => {
  builderAnswer = [];
  renderBuilderState(BUILDER_SENTENCES[builderOrder[builderIndex]]);
});
builderNextBtn.addEventListener("click", () => {
  builderIndex = (builderIndex + 1) % builderOrder.length;
  if (builderIndex === 0) builderOrder = shuffle(builderOrder);
  setupBuilderExercise();
});

function initBuilder() {
  builderOrder = shuffle(BUILDER_SENTENCES.map((_, i) => i));
  builderIndex = 0;
  builderScore = 0;
  setupBuilderExercise();
}
initBuilder();

// --- Kana rows (shared by Kvíz and Psaní) ---
// The row picker narrows the kana pool to chosen gojūon rows plus, optionally,
// all dakuten or all yōon kana of the script. Rows are index ranges into the
// BASIC arrays, which have the same order for hiragana and katakana; "わ" also
// covers を and ん. One stored choice serves both tabs.
const KANA_ROWS = [
  { id: "a", from: 0, to: 5 },
  { id: "ka", from: 5, to: 10 },
  { id: "sa", from: 10, to: 15 },
  { id: "ta", from: 15, to: 20 },
  { id: "na", from: 20, to: 25 },
  { id: "ha", from: 25, to: 30 },
  { id: "ma", from: 30, to: 35 },
  { id: "ya", from: 35, to: 38 },
  { id: "ra", from: 38, to: 43 },
  { id: "wa", from: 43, to: 46 },
];
const KANA_ROW_IDS = KANA_ROWS.map(r => r.id).concat("dakuten", "yoon");
const DEFAULT_KANA_ROWS = KANA_ROWS.map(r => r.id);
const KANA_ROWS_KEY = "hiragana-kana-rows";
const KANA_SETS = {
  hiragana: { basic: HIRAGANA_BASIC, dakuten: HIRAGANA_DAKUTEN, yoon: HIRAGANA_YOON },
  katakana: { basic: KATAKANA_BASIC, dakuten: KATAKANA_DAKUTEN, yoon: KATAKANA_YOON },
};

// Kana of one script (a KANA_SETS entry) in the chosen rows, in chart order.
function kanaPoolFor(sets, rows) {
  const pool = [];
  KANA_ROWS.forEach(r => {
    if (rows.includes(r.id)) pool.push(...sets.basic.slice(r.from, r.to));
  });
  if (rows.includes("dakuten")) pool.push(...sets.dakuten);
  if (rows.includes("yoon")) pool.push(...sets.yoon);
  return pool;
}

// Stored choice -> known row ids in canonical order. Anything unreadable,
// unknown or empty falls back to the default (all basic rows).
function parseKanaRows(raw) {
  let rows;
  try {
    rows = JSON.parse(raw);
  } catch {
    return [...DEFAULT_KANA_ROWS];
  }
  if (!Array.isArray(rows)) return [...DEFAULT_KANA_ROWS];
  const valid = KANA_ROW_IDS.filter(id => rows.includes(id));
  return valid.length ? valid : [...DEFAULT_KANA_ROWS];
}

// Turns one row on or off; the last row that is on stays on (same array back).
function toggleKanaRow(rows, id) {
  if (!KANA_ROW_IDS.includes(id)) return rows;
  if (rows.includes(id)) return rows.length > 1 ? rows.filter(r => r !== id) : rows;
  return KANA_ROW_IDS.filter(r => r === id || rows.includes(r));
}

function kanaRowLabel(id, sets) {
  if (id === "dakuten") return "Dakuten";
  if (id === "yoon") return "Yōon";
  return sets.basic[KANA_ROWS.find(r => r.id === id).from][0];
}

// Short text for the collapsed picker: runs of three or more neighbouring
// rows as a range ("あ–た"), the rest one by one, then Dakuten/Yōon.
function kanaRowsSummary(rows, sets) {
  const parts = [];
  let run = [];
  const flush = () => {
    if (run.length >= 3) parts.push(`${run[0]}–${run[run.length - 1]}`);
    else parts.push(...run);
    run = [];
  };
  KANA_ROWS.forEach(r => {
    if (rows.includes(r.id)) run.push(kanaRowLabel(r.id, sets));
    else flush();
  });
  flush();
  ["dakuten", "yoon"].forEach(id => {
    if (rows.includes(id)) parts.push(kanaRowLabel(id, sets));
  });
  return parts.join(", ");
}

let kanaRows = parseKanaRows(localStorage.getItem(KANA_ROWS_KEY));

// Draws the row chips into a container, labelled in the given script.
function renderKanaRowChips(container, script) {
  const sets = KANA_SETS[script];
  // Update the existing chips in place so a keyboard user keeps focus on the
  // chip they just toggled; build them only the first time.
  const existing = container.querySelectorAll("[data-row]");
  if (existing.length === KANA_ROW_IDS.length) {
    existing.forEach(chip => {
      const on = kanaRows.includes(chip.dataset.row);
      chip.classList.toggle("active", on);
      chip.setAttribute("aria-pressed", String(on));
      chip.textContent = kanaRowLabel(chip.dataset.row, sets);
    });
    return;
  }
  container.innerHTML = KANA_ROW_IDS.map(id => {
    const on = kanaRows.includes(id);
    return `<button type="button" class="chip row-chip${on ? " active" : ""}" data-row="${id}" aria-pressed="${on}">${kanaRowLabel(id, sets)}</button>`;
  }).join("");
}

// One delegated listener per picker; onChange redraws the pickers and lets
// the tab react (Psaní starts a new round).
function bindKanaRowChips(container, onChange) {
  container.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-row]");
    if (!chip) return;
    const next = toggleKanaRow(kanaRows, chip.dataset.row);
    if (next === kanaRows) return;
    kanaRows = next;
    localStorage.setItem(KANA_ROWS_KEY, JSON.stringify(kanaRows));
    onChange();
  });
}

// --- Quiz ---
// Vocab pairs mirror the kana [prompt, answer] shape, with two extra fields:
// [plainWord, meaning, rubyHtml, romaji]. isVocabPair() branches on length.
const VOCAB_PAIRS = FLASHCARDS.map(c => [
  segmentsToPlainText(c.segments),
  cardMeaning(c),
  segmentsToHtml(c.segments),
  c.romaji,
]);
const ALL_KANA = HIRAGANA_BASIC.concat(HIRAGANA_DAKUTEN, HIRAGANA_YOON, KATAKANA_ALL);
const HIRAGANA_KEYS = new Set(HIRAGANA_BASIC.concat(HIRAGANA_DAKUTEN, HIRAGANA_YOON).map(p => p[0]));
// "hiragana" / "katakana" (both allowed, filtered by rows) or "vocab" alone.
let selectedCategories = ["hiragana"];
let selectedDirection = "char2romaji";

function isVocabPair(pair) {
  return pair.length > 2;
}

// Adaptive weighting: characters answered wrong more often show up more.
// The stats store itself lives in the shared learning-state block above.
function weightedSample(pool, n) {
  const stats = loadKanaStats();
  const remaining = [...pool];
  const result = [];
  for (let k = 0; k < n && remaining.length; k++) {
    const weights = remaining.map(p => kanaWeight(p[0], stats));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let idx = 0;
    for (; idx < weights.length; idx++) {
      r -= weights[idx];
      if (r <= 0) break;
    }
    if (idx >= remaining.length) idx = remaining.length - 1;
    result.push(remaining[idx]);
    remaining.splice(idx, 1);
  }
  return result;
}

function renderWeakSpots() {
  const container = document.getElementById("weakSpots");
  if (!container) return;
  const stats = loadKanaStats();
  const entries = Object.entries(stats)
    .filter(([, s]) => s.wrong > 0)
    .sort((a, b) => kanaWeight(b[0], stats) - kanaWeight(a[0], stats))
    .slice(0, 8);
  if (entries.length === 0) {
    container.innerHTML = "";
    return;
  }
  // The reset sits on its own line below, away from "Procvičit", and asks first:
  // it wipes the whole answer history at once.
  container.innerHTML = `
    <span class="weak-spots-label">${t("quiz.weakLabel")}</span>
    ${entries.map(([char]) => `<span class="weak-chip">${char}</span>`).join("")}
    <button id="practiceWeak" class="practice-weak-btn">${t("common.practise")}</button>
    <div class="weak-spots-footer">
      <button id="resetStats" class="reset-stats-btn">${t("quiz.resetStats")}</button>
    </div>
  `;
  document.getElementById("practiceWeak").addEventListener("click", () => startWeakQuiz());
  document.getElementById("resetStats").addEventListener("click", () => {
    if (!confirm(t("quiz.resetConfirm"))) return;
    localStorage.removeItem(KANA_STATS_KEY);
    renderWeakSpots();
  });
}
renderWeakSpots();

document.querySelectorAll("#categoryChips .chip").forEach(chip => {
  chip.addEventListener("click", () => {
    // "Slovíčka" is exclusive: mixing word questions with single-kana questions
    // would produce nonsense answer options, so selecting one side clears the other.
    if (chip.dataset.cat === "vocab" && !chip.classList.contains("active")) {
      document.querySelectorAll("#categoryChips .chip").forEach(c => c.classList.remove("active"));
    } else if (chip.dataset.cat !== "vocab") {
      const vocabChip = document.querySelector('#categoryChips .chip[data-cat="vocab"]');
      if (vocabChip) vocabChip.classList.remove("active");
    }
    chip.classList.toggle("active");
    const active = [...document.querySelectorAll("#categoryChips .chip.active")];
    if (active.length === 0) {
      chip.classList.add("active");
      return;
    }
    selectedCategories = active.map(c => c.dataset.cat);
    updateDirectionLabels();
    updateQuizRows();
  });
});

// Rows apply to kana only; labels follow the script when only Katakana is on.
const quizRowsGroup = document.getElementById("quizRowsGroup");
const quizRowChips = document.getElementById("quizRowChips");
function updateQuizRows() {
  quizRowsGroup.hidden = selectedCategories.includes("vocab");
  const onlyKatakana = selectedCategories.length === 1 && selectedCategories[0] === "katakana";
  renderKanaRowChips(quizRowChips, onlyKatakana ? "katakana" : "hiragana");
}

// With Slovíčka the "reading" side is the word's meaning, so the direction
// chips name what is really asked. Setup never mixes words with kana.
function updateDirectionLabels() {
  const kind = selectedCategories.includes("vocab") ? "vocab" : "kana";
  document.querySelectorAll("#directionChips .chip").forEach(c => { c.textContent = t(`dir.${kind}.${c.dataset.dir}`); });
}
updateDirectionLabels();

function selectDirection(dir) {
  document.querySelectorAll("#directionChips .chip")
    .forEach(c => c.classList.toggle("active", c.dataset.dir === dir));
  selectedDirection = dir;
}
document.querySelectorAll("#directionChips .chip").forEach(chip => {
  chip.addEventListener("click", () => selectDirection(chip.dataset.dir));
});

// A listening round can't be played without sound: the direction is disabled
// (and dropped if chosen) while sound is off or there's no Japanese voice.
function applyVoiceToQuiz() {
  const noVoice = !("speechSynthesis" in window) || japaneseVoice === false;
  const reason = noVoice ? t("quiz.noVoice") : !soundOn ? t("quiz.soundOff") : "";
  const chip = document.querySelector('#directionChips .chip[data-dir="audio2char"]');
  chip.disabled = Boolean(reason);
  chip.title = reason;
  document.getElementById("audioDirectionHint").textContent = reason;
  document.getElementById("audioDirectionHint").hidden = !reason;
  if (reason && selectedDirection === "audio2char") selectDirection("char2romaji");
}
applyVoiceToQuiz();
onVoicesKnown = applyVoiceToQuiz;

const quizSetup = document.getElementById("quizSetup");
const quizPlay = document.getElementById("quizPlay");
const quizResult = document.getElementById("quizResult");
const quizPrompt = document.getElementById("quizPrompt");
const quizOptions = document.getElementById("quizOptions");
const quizScoreEl = document.getElementById("quizScore");
const quizCountEl = document.getElementById("quizCount");
const quizNextBtn = document.getElementById("quizNext");
const quizMistakesEl = document.getElementById("quizMistakes");
const quizMistakeListEl = document.getElementById("quizMistakeList");

let quizPool = [];
let quizQueue = [];
let currentQuestion = null;
let score = 0;
let quizMode = "normal"; // "normal" | "weak" — also decides the wrong-option pool
let roundLength = 10;
const QUESTIONS_PER_ROUND = 10;
// Questions missed in the current round, in the order they were missed.
let quizMistakes = [];
// Starts another round like the last one ("Zkusit znovu"); returns false when
// it can't (no weak spots left), so the caller falls back to the setup.
let quizRetry = null;
// Pending auto-advance after a correct answer; cleared when the round ends early.
let quizAdvanceTimer = null;
// Set when Kvíz was left while that advance was pending; see showTab.
let quizAdvanceHeld = false;

function cancelQuizAdvance() {
  clearTimeout(quizAdvanceTimer);
  quizAdvanceTimer = null;
  quizAdvanceHeld = false;
}

// A hidden quiz must not speak its next question ("Poslech → znak"), so the
// advance waits until Kvíz is shown again.
function holdQuizAdvance() {
  if (quizAdvanceTimer === null) return;
  cancelQuizAdvance();
  quizAdvanceHeld = true;
}

function resumeQuizAdvance() {
  if (quizAdvanceHeld) nextQuestion();
}

function buildPool() {
  if (selectedCategories.includes("vocab")) return VOCAB_PAIRS;
  return selectedCategories.flatMap(script => kanaPoolFor(KANA_SETS[script], kanaRows));
}

// The answer field is the kana char for "romaji2char" and "audio2char", romaji for "char2romaji".
function answerField(pair) {
  return selectedDirection === "char2romaji" ? pair[1] : pair[0];
}

// Three wrong options with answers distinct from each other and the correct
// one, from `pool` first; when it can't give three (a small row choice, e.g.
// just や), the rest come from `fallback`, so there are always four options.
// Readings (meanings for words) must differ too: otherwise "ji" could offer
// both じ and ジ (or じ and ぢ), and two options would be right.
function pickOptions(correct, pool, fallback = []) {
  const wrong = [];
  const seen = new Set([answerField(correct)]);
  const seenReadings = new Set([correct[1]]);
  for (const source of [pool, fallback]) {
    for (const o of shuffle(source.filter(p => p[0] !== correct[0]))) {
      if (wrong.length === 3) break;
      const val = answerField(o);
      if (seen.has(val) || seenReadings.has(o[1])) continue;
      seen.add(val);
      seenReadings.add(o[1]);
      wrong.push(o);
    }
  }
  return shuffle([correct, ...wrong]);
}

// The whole set of the question's kind: all words, or all kana of its script.
function scriptPoolOf(question) {
  if (isVocabPair(question)) return VOCAB_PAIRS;
  return HIRAGANA_KEYS.has(question[0])
    ? HIRAGANA_BASIC.concat(HIRAGANA_DAKUTEN, HIRAGANA_YOON)
    : KATAKANA_ALL;
}

// In weak-spot mode the round's own pool can be tiny (even 1 item), so wrong
// options are drawn from the full set of the same kind instead.
function optionPoolFor(question) {
  if (quizMode === "weak") return isVocabPair(question) ? VOCAB_PAIRS : ALL_KANA;
  return quizPool;
}

// Adds a missed question to the round's list once (keyed like the stats).
function addQuizMistake(mistakes, pair) {
  if (mistakes.some(p => p[0] === pair[0])) return false;
  mistakes.push(pair);
  return true;
}

// One line of the result list for a missed question: what was asked → the
// right answer, with the reading on the kana/word side unless that side is
// already the reading. Returns HTML (ruby for words), from trusted data only.
function mistakeSummary(pair, direction) {
  const vocab = isVocabPair(pair);
  const reading = (r) => `<span class="mistake-reading">${r}</span>`;
  const charSide = vocab ? `${pair[2]} ${reading(pair[3])}` : `${pair[0]} ${reading(pair[1])}`;
  if (direction === "char2romaji") {
    return vocab
      ? { question: charSide, answer: pair[1] }
      : { question: pair[0], answer: pair[1] };
  }
  if (direction === "romaji2char") {
    return { question: pair[1], answer: vocab ? charSide : pair[0] };
  }
  return { question: "🔊", answer: charSide }; // audio2char
}

function nextQuestion() {
  cancelQuizAdvance();
  quizNextBtn.hidden = true;
  if (quizQueue.length === 0) {
    finishQuiz();
    return;
  }
  currentQuestion = quizQueue.pop();
  const [char] = currentQuestion;
  if (selectedDirection === "audio2char") {
    quizPrompt.innerHTML = `<button class="play-prompt-btn" id="playPromptBtn" title="${t("common.play")}">🔊</button>`;
    document.getElementById("playPromptBtn").addEventListener("click", () => speak(char));
    speak(char);
  } else if (selectedDirection === "char2romaji" && isVocabPair(currentQuestion)) {
    // Vocab prompt shows the word with furigana; the answer is the meaning.
    quizPrompt.innerHTML = currentQuestion[2];
  } else {
    quizPrompt.textContent = selectedDirection === "char2romaji" ? currentQuestion[0] : currentQuestion[1];
  }
  quizOptions.innerHTML = "";
  const options = pickOptions(currentQuestion, optionPoolFor(currentQuestion), scriptPoolOf(currentQuestion));
  options.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.dataset.key = opt[0];
    // Word options show furigana, so the kanji can be read.
    if (isVocabPair(opt) && selectedDirection !== "char2romaji") btn.innerHTML = opt[2];
    else btn.textContent = answerField(opt);
    btn.addEventListener("click", () => handleAnswer(btn, opt));
    quizOptions.appendChild(btn);
  });
  quizCountEl.textContent = `${roundLength - quizQueue.length} / ${roundLength}`;
}

function handleAnswer(btn, opt) {
  const isCorrect = opt[0] === currentQuestion[0];
  document.querySelectorAll(".option-btn").forEach(b => b.disabled = true);
  if (isCorrect) {
    btn.classList.add("correct");
    score++;
    quizScoreEl.textContent = t("quiz.score", { n: score });
  } else {
    btn.classList.add("wrong");
    document.querySelectorAll(".option-btn").forEach(b => {
      if (b.dataset.key === currentQuestion[0]) b.classList.add("correct");
    });
    addQuizMistake(quizMistakes, currentQuestion);
  }
  updateKanaStat(currentQuestion[0], isCorrect);
  if (selectedDirection === "char2romaji") speak(currentQuestion[0]);
  if (isCorrect) {
    quizAdvanceTimer = setTimeout(nextQuestion, 900);
  } else {
    // A miss waits for "Dál", so there is time to look at the right answer.
    quizNextBtn.hidden = false;
    quizNextBtn.focus();
  }
}

function finishQuiz() {
  quizPlay.hidden = true;
  quizResult.hidden = false;
  document.getElementById("resultText").textContent =
    t("quiz.resultScore", { n: score, total: roundLength });
  // With mistakes, practising them is the main next step; otherwise a new round.
  const hasMistakes = quizMistakes.length > 0;
  quizMistakesEl.hidden = !hasMistakes;
  document.getElementById("retryQuiz").className = hasMistakes ? "secondary-btn" : "primary-btn";
  quizMistakeListEl.innerHTML = quizMistakes.map(pair => {
    const { question, answer } = mistakeSummary(pair, selectedDirection);
    return `<li><span class="mistake-q">${question}</span> → <span class="mistake-a">${answer}</span></li>`;
  }).join("");
}

function beginRound(queue) {
  cancelQuizAdvance();
  quizQueue = queue;
  roundLength = queue.length;
  score = 0;
  quizMistakes = [];
  quizScoreEl.textContent = t("quiz.score", { n: 0 });
  quizSetup.hidden = true;
  quizResult.hidden = true;
  quizPlay.hidden = false;
  nextQuestion();
  return true;
}

function startQuiz() {
  quizMode = "normal";
  quizRetry = startQuiz;
  quizPool = buildPool();
  const count = Math.min(QUESTIONS_PER_ROUND, quizPool.length);
  return beginRound(shuffle(weightedSample(quizPool, count)).reverse());
}

// A round of just the questions missed in the last one. Direction, quizMode
// and quizPool stay as they were, so the wrong options come from the same set
// as in that round; "Zkusit znovu" afterwards repeats these same items.
function startMistakesQuiz() {
  const items = [...quizMistakes];
  if (items.length === 0) return false;
  quizRetry = () => beginRound(shuffle(items));
  return quizRetry();
}

function showQuizSetup() {
  cancelQuizAdvance();
  quizPlay.hidden = true;
  quizResult.hidden = true;
  quizSetup.hidden = false;
  renderWeakSpots();
}

// Targeted practice: a round built only from the user's current weak spots.
function startWeakQuiz() {
  const stats = loadKanaStats();
  const lookup = new Map(ALL_KANA.concat(VOCAB_PAIRS).map(p => [p[0], p]));
  const weak = Object.entries(stats)
    .filter(([key, s]) => s.wrong > 0 && lookup.has(key))
    .sort((a, b) => kanaWeight(b[0], stats) - kanaWeight(a[0], stats))
    .slice(0, QUESTIONS_PER_ROUND)
    .map(([key]) => lookup.get(key));
  if (weak.length === 0) return false;
  quizMode = "weak";
  quizRetry = startWeakQuiz;
  quizPool = weak;
  return beginRound(shuffle(weak).reverse());
}

document.getElementById("startQuiz").addEventListener("click", startQuiz);
quizNextBtn.addEventListener("click", nextQuestion);
document.getElementById("practiceMistakes").addEventListener("click", startMistakesQuiz);
// A new round with the same settings; the setup only if that's not possible.
document.getElementById("retryQuiz").addEventListener("click", () => {
  if (!quizRetry || !quizRetry()) showQuizSetup();
});
document.getElementById("quizSettings").addEventListener("click", showQuizSetup);
document.getElementById("quitQuiz").addEventListener("click", showQuizSetup);

// --- Typing drills ---
// Free-text recall instead of multiple choice. Input is compared after
// normalising both sides to one romanisation, so Hepburn and kunrei spellings
// (shi/si, tsu/tu, ja/zya, kōhī/koohii/kouhii…) are all accepted.
function normalizeRomaji(input) {
  let s = String(input).toLowerCase().trim();
  s = s.replace(/[\s'’`\-_.]/g, "");
  s = s.replace(/ā/g, "aa").replace(/ī/g, "ii").replace(/ū/g, "uu")
       .replace(/ē/g, "ee").replace(/ō/g, "oo");
  s = s.replace(/ou/g, "oo");
  s = s.replace(/sha/g, "sya").replace(/shu/g, "syu").replace(/sho/g, "syo").replace(/shi/g, "si");
  s = s.replace(/cha/g, "tya").replace(/chu/g, "tyu").replace(/cho/g, "tyo").replace(/chi/g, "ti");
  s = s.replace(/jya/g, "zya").replace(/jyu/g, "zyu").replace(/jyo/g, "zyo");
  s = s.replace(/ja/g, "zya").replace(/ju/g, "zyu").replace(/jo/g, "zyo").replace(/ji/g, "zi");
  s = s.replace(/tsu/g, "tu").replace(/fu/g, "hu");
  s = s.replace(/nn/g, "n");
  s = s.replace(/wo/g, "o");
  return s;
}

const HIRAGANA_ALL = HIRAGANA_BASIC.concat(HIRAGANA_DAKUTEN, HIRAGANA_YOON);

function typingItemFromKana(pair) {
  return { key: pair[0], promptHtml: pair[0], sub: "", answer: pair[1], isVocab: false };
}
function typingItemFromCard(card) {
  return {
    key: segmentsToPlainText(card.segments),
    promptHtml: segmentsToHtml(card.segments),
    sub: cardMeaning(card),
    answer: card.romaji,
    isVocab: true,
  };
}

let typingCategory = "hiragana";
let typingScore = 0;
let typingStreak = 0;
let typingItem = null;
// "answer" = waiting for input, "wrong" = miss shown with "Zkusit znovu"/"Dál",
// "done" = correct answer shown, next question about to come.
let typingPhase = "answer";
let typingMissed = false;   // the current question was answered wrong at least once
let typingRecorded = false; // the current question already went to stats/SRS
let typingAdvanceTimer = null;

const typingPromptEl = document.getElementById("typingPrompt");
const typingSubEl = document.getElementById("typingSub");
const typingInputEl = document.getElementById("typingInput");
const typingFeedbackEl = document.getElementById("typingFeedback");
const typingScoreEl = document.getElementById("typingScore");
const typingStreakEl = document.getElementById("typingStreak");
const typingCheckBtn = document.getElementById("typingCheck");
const typingSkipBtn = document.getElementById("typingSkip");
const typingRetryBtn = document.getElementById("typingRetry");
const typingNextBtn = document.getElementById("typingNext");

function typingPool() {
  if (typingCategory === "hiragana" || typingCategory === "katakana") {
    return kanaPoolFor(KANA_SETS[typingCategory], kanaRows).map(typingItemFromKana);
  }
  if (typingCategory === "vocab") return FLASHCARDS.map(typingItemFromCard);
  // Weak spots: whatever the user has actually got wrong, kana and words alike.
  const stats = loadKanaStats();
  const all = HIRAGANA_ALL.concat(KATAKANA_ALL).map(typingItemFromKana)
    .concat(FLASHCARDS.map(typingItemFromCard));
  return all
    .filter(item => stats[item.key] && stats[item.key].wrong > 0)
    .sort((a, b) => kanaWeight(b.key, stats) - kanaWeight(a.key, stats))
    .slice(0, 30);
}

function pickTypingItem() {
  const pool = typingPool();
  if (pool.length === 0) return null;
  const candidates = pool.length > 1 && typingItem
    ? pool.filter(item => item.key !== typingItem.key)
    : pool;
  const stats = loadKanaStats();
  const weights = candidates.map(item => kanaWeight(item.key, stats));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

// What an answer event records for the current question, at most once:
// { stat, srs } — stat = correct/wrong in the adaptive stats, srs = correct/
// wrong for the SRS schedule or null to leave it alone; null = nothing yet.
// Pure, so the rules can be tested without the DOM:
// - a first-try correct answer counts at once (stats + SRS);
// - a miss waits: retrying it right ("Zkusit znovu") is still a miss in the
//   stats, but leaves SRS as it was;
// - leaving a missed question any other way ("Dál", "Přeskočit", another
//   category or tab) records the miss in stats and SRS.
function typingRecordFor(event, missed, recorded) {
  if (recorded) return null;
  if (event === "correct") return missed ? { stat: false, srs: null } : { stat: true, srs: true };
  if (event === "leave") return missed ? { stat: false, srs: false } : null;
  return null; // "wrong": decided when the question is retried or left
}

// Typing an introduced word is a real review, so it also moves the card's SRS
// schedule. A word not introduced yet stays out of SRS (only the word of the
// day or a flashcard ✓/✗ introduces it).
function recordTypingAnswer(key, isVocab, record) {
  updateKanaStat(key, record.stat);
  if (isVocab && record.srs !== null) rescheduleIfIntroduced(key, record.srs);
}

function applyTypingRecord(record) {
  if (record === null) return;
  typingRecorded = true;
  recordTypingAnswer(typingItem.key, typingItem.isVocab, record);
}

// Check/Skip while answering; Retry/Next after a miss.
function setTypingPhase(phase) {
  typingPhase = phase;
  const wrong = phase === "wrong";
  typingCheckBtn.hidden = wrong;
  typingSkipBtn.hidden = wrong;
  typingRetryBtn.hidden = !wrong;
  typingNextBtn.hidden = !wrong;
  typingInputEl.disabled = phase !== "answer";
}

// A missed question that is left before it was recorded counts as a miss,
// however it is left (Dál, Přeskočit, another category, back to the tab).
function settleTypingMiss() {
  if (!typingItem) return;
  applyTypingRecord(typingRecordFor("leave", typingMissed, typingRecorded));
}

function renderTypingQuestion() {
  clearTimeout(typingAdvanceTimer);
  settleTypingMiss();
  typingItem = pickTypingItem();
  typingMissed = false;
  typingRecorded = false;
  setTypingPhase("answer");
  typingFeedbackEl.textContent = "";
  typingFeedbackEl.className = "typing-feedback";
  typingInputEl.value = "";

  if (!typingItem) {
    typingPromptEl.textContent = "—";
    typingSubEl.textContent = t("typ.noWeak");
    typingInputEl.disabled = true;
    return;
  }
  typingPromptEl.innerHTML = typingItem.promptHtml;
  typingSubEl.textContent = typingItem.sub;
  typingInputEl.focus();
}

function checkTypingAnswer() {
  if (!typingItem || typingPhase !== "answer") return;
  const given = typingInputEl.value;
  if (!given.trim()) return;
  const correct = normalizeRomaji(given) === normalizeRomaji(typingItem.answer);
  applyTypingRecord(typingRecordFor(correct ? "correct" : "wrong", typingMissed, typingRecorded));

  if (correct) {
    // A retry after a miss is not a first-try answer: no score, no streak.
    if (!typingMissed) {
      typingScore++;
      typingStreak++;
    }
    typingFeedbackEl.textContent = t("typ.correct", { answer: typingItem.answer });
    typingFeedbackEl.className = "typing-feedback correct";
    speak(typingItem.key);
    setTypingPhase("done");
    typingAdvanceTimer = setTimeout(renderTypingQuestion, 800);
  } else {
    typingMissed = true;
    typingStreak = 0;
    typingFeedbackEl.textContent = t("typ.wrong", { answer: typingItem.answer });
    typingFeedbackEl.className = "typing-feedback wrong";
    setTypingPhase("wrong");
    typingNextBtn.focus();
  }
  typingScoreEl.textContent = t("common.correctCount", { n: typingScore });
  typingStreakEl.textContent = typingStreak >= 3 ? t("typ.streak", { n: typingStreak }) : "";
}

// Same question again with an empty field; nothing is recorded yet.
function retryTypingQuestion() {
  if (typingPhase !== "wrong") return;
  setTypingPhase("answer");
  typingFeedbackEl.textContent = "";
  typingFeedbackEl.className = "typing-feedback";
  typingInputEl.value = "";
  typingInputEl.focus();
}

// "Dál" after a miss: the miss is recorded on the way out (settleTypingMiss).
function nextTypingQuestion() {
  if (typingPhase !== "wrong") return;
  renderTypingQuestion();
}

// The settings a round was started with; see showTab.
let typingRoundKey = null;
function typingSettingsKey() {
  return `${typingCategory}|${kanaRows.join(",")}`;
}

function startTypingRound() {
  typingRoundKey = typingSettingsKey();
  typingScore = 0;
  typingStreak = 0;
  typingScoreEl.textContent = t("common.correctCount", { n: 0 });
  typingStreakEl.textContent = "";
  settleTypingMiss();
  typingItem = null;
  renderTypingQuestion();
}

typingCheckBtn.addEventListener("click", checkTypingAnswer);
typingSkipBtn.addEventListener("click", renderTypingQuestion);
typingRetryBtn.addEventListener("click", retryTypingQuestion);
typingNextBtn.addEventListener("click", nextTypingQuestion);
typingInputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    checkTypingAnswer();
  }
});

// "Dál" gets focus right after a miss, so a key still held from answering
// (Enter in the typing field, Enter/Space on a quiz option) would auto-repeat
// straight onto it and skip the right answer. Repeats are swallowed here, in
// the capture phase, before the button's default activation; a fresh press
// works as usual.
function ignoreHeldKey(btn) {
  btn.addEventListener("keydown", (e) => {
    if (e.repeat && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
}
ignoreHeldKey(quizNextBtn);
ignoreHeldKey(typingNextBtn);

// After a miss "Dál" gets focus, so Enter/Space press it natively. This covers
// the case where focus moved elsewhere (a tap on the page): Enter/Space then
// still mean "Dál". Keys aimed at another control keep their own meaning.
document.addEventListener("keydown", (e) => {
  if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return;
  if (e.target instanceof Element && e.target.closest("button, input, select, textarea, a")) return;
  const btn = [quizNextBtn, typingNextBtn].find(b => !b.hidden && b.offsetParent !== null);
  if (!btn) return;
  e.preventDefault();
  btn.click();
});

// --- Keyboard shortcuts (Kartičky, Kvíz) ---
// What a key press is aimed at: "field" for text entry, "rate" for ✓/✗ on a
// flashcard, "deckTab" for the Kartičky tab in the main bar, "cardSpeak" for
// the card's word 🔊, "activeMode" / "otherMode" for the active / the other
// Kartičky mode chip, "control" for other things Enter/Space activate
// natively, else "other" (also for the document itself, null, or anything
// left focused in a hidden panel, which must not be activated natively).
// The active chip is the one whose data-mode equals mode (pass flashcardMode),
// the same test as the chip's click handler; the "active" class is only its look.
function keyTargetKind(el, mode) {
  if (el?.closest?.("input, select, textarea, [contenteditable]")) return "field";
  if (el?.closest?.(".tab-panel:not(.active)")) return "other";
  if (el?.closest?.(".know-btn")) return "rate";
  if (el?.closest?.('.tab-btn[data-group="flashcards"]')) return "deckTab";
  if (el?.closest?.(".fc-word-speak")) return "cardSpeak";
  const chip = el?.closest?.("#flashcardModeChips .chip");
  if (chip) return chip.dataset?.mode === mode ? "activeMode" : "otherMode";
  if (el?.closest?.("button, a, summary")) return "control";
  return "other";
}

// Pure: the shortcut a key press triggers, or null.
// e: { key, code, repeat, ctrlKey, altKey, metaKey, shiftKey } (a KeyboardEvent fits as is)
// target: a keyTargetKind result
// ctx: { panel, cardShown, cardRevealed, optionCount, optionsEnabled, undoAvailable }
// Returns { action: "flip" | "know" | "dontKnow" | "none" | "undo" } or
// { action: "option", index }; "none" swallows the key and does nothing.
// Ctrl+Z (⌘Z on a Mac) is "undo" in Kartičky and Slovo dne while "Vrátit" is
// shown (ctx.undoAvailable), from any target but a field; it is the only key
// allowed with Ctrl/Meta. It goes by e.key, not e.code: on a Czech QWERTZ
// keyboard the key labelled Z is code "KeyY" (and Ctrl+Y is "redo"). Not with
// Shift (Ctrl+Shift+Z is "redo") or Alt (AltGr reports Ctrl+Alt). Backspace is
// deliberately no shortcut: it sits next to Enter, which flips the card.
// Space/Enter never rate a card: on ✓/✗, on the Kartičky tab and on the
// active mode chip they flip it instead of pressing the button (rating is ←/→
// or a click). On the card's 🔊 Space/Enter stay native (they play the word)
// and arrows rate. On the other mode chip and on other buttons and links every
// key stays native (Space/Enter switch the mode), so arrows don't rate there.
// Shift is allowed: on a Czech keyboard the top-row digits need it; AltGr
// reports Ctrl+Alt and is left alone.
function shortcutAction(e, target, ctx) {
  if (e.repeat || target === "field") return null;
  // Before the Ctrl/Alt/Meta rule below, which would drop it.
  const undoKey = (e.key === "z" || e.key === "Z")
    && Boolean(e.ctrlKey) !== Boolean(e.metaKey) && !e.altKey && !e.shiftKey;
  if (undoKey) {
    const undoPanel = ctx.panel === "flashcards" || ctx.panel === "wordOfDay";
    return undoPanel && ctx.undoAvailable ? { action: "undo" } : null;
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return null;
  if (ctx.panel === "flashcards") {
    const flipKey = e.key === " " || e.key === "Enter";
    // The other mode chip, other buttons and links keep every key
    // (Space/Enter natively, arrows never rate).
    if (target === "control" || target === "otherMode") return null;
    // The active mode chip belongs to the card like the Kartičky tab.
    const tabLike = target === "deckTab" || target === "activeMode";
    // Empty deck: nothing to flip, but the tab or the active chip must not rebuild the deck.
    if (!ctx.cardShown) return flipKey && tabLike ? { action: "none" } : null;
    if (flipKey) return target === "cardSpeak" ? null : { action: "flip" };
    if (e.key === "ArrowRight") return ctx.cardRevealed ? { action: "know" } : null;
    if (e.key === "ArrowLeft") return ctx.cardRevealed ? { action: "dontKnow" } : null;
    return null;
  }
  if (ctx.panel === "quiz") {
    // e.code doesn't depend on the layout (the Czech top row gives e.key "+ěšč…").
    const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code || "") || /^[1-9]$/.exec(e.key || "");
    if (!m) return null;
    const n = Number(m[1] || m[0]);
    return ctx.optionsEnabled && n <= ctx.optionCount ? { action: "option", index: n - 1 } : null;
  }
  return null;
}

// Registered after the "Dál" listener: a key it used (defaultPrevented) is done.
// Actions click the existing elements, so they behave exactly like a tap
// (an open gloss closes first, a disabled ✓/✗ does nothing, a card mid-swap
// ignores the flip). Exception: "Vrátit" in Slovo dne doesn't wait for
// WOD_NEXT_GUARD_MS here (a click() has detail 0).
// Slovo dne has only the undo shortcut (Ctrl/⌘+Z).
document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented) return;
  const panel = document.querySelector(".tab-panel.active")?.id;
  if (panel !== "flashcards" && panel !== "quiz" && panel !== "wordOfDay") return;
  const options = quizPlay.hidden ? [] : [...quizOptions.querySelectorAll(".option-btn")];
  // The "Vrátit" on screen, if any: the click goes the same way as a tap.
  const undoBtn = panel === "flashcards" ? (flashcardUndoBtn.hidden ? null : flashcardUndoBtn)
    : panel === "wordOfDay" ? wodContentEl.querySelector(".undo-btn")
    : null;
  const target = keyTargetKind(e.target, flashcardMode);
  const shortcut = shortcutAction(e, target, {
    panel,
    cardShown: flashcardOrder.length > 0,
    cardRevealed: flashcardRevealed && !flashcardSwapPending,
    optionCount: options.length,
    optionsEnabled: options.length > 0 && !options[0].disabled,
    undoAvailable: Boolean(undoBtn),
  });
  if (!shortcut) return;
  e.preventDefault(); // Space must not scroll the page or press a button
  // No blur: the undo handler moves focus itself (to the card or the word).
  if (shortcut.action === "undo") {
    undoBtn.click();
    return;
  }
  // Space/Enter: focus leaves ✓/✗, the Kartičky tab, the active mode chip or
  // a button in a hidden panel, so the key's release (Space presses a button on keyup) lands on
  // <body> and can't press them. Blurring <body> is a no-op; the card keeps its
  // focus (after "Vrátit"), or Tab would start again from the top of the page.
  if ((shortcut.action === "flip" || shortcut.action === "none") && e.target !== flashcardEl) {
    e.target.blur?.();
  }
  if (shortcut.action === "flip") flashcardEl.click();
  else if (shortcut.action === "know") flashcardKnowBtn.click();
  else if (shortcut.action === "dontKnow") flashcardDontKnowBtn.click();
  else if (shortcut.action === "option") options[shortcut.index].click();
});
// Rows apply to Hiragana/Katakana only, labelled in that script. The picker
// starts collapsed to a one-line summary so the card fits on a phone screen.
const typingRowsGroup = document.getElementById("typingRowsGroup");
const typingRowChips = document.getElementById("typingRowChips");
const typingRowsSummary = document.getElementById("typingRowsSummary");
const typingRowsToggle = document.getElementById("typingRowsToggle");
const typingRowsHint = document.getElementById("typingRowsHint");
function updateTypingRows() {
  const kana = typingCategory === "hiragana" || typingCategory === "katakana";
  typingRowsGroup.hidden = !kana;
  if (!kana) return;
  renderKanaRowChips(typingRowChips, typingCategory);
  typingRowsSummary.textContent = kanaRowsSummary(kanaRows, KANA_SETS[typingCategory]);
}

typingRowsToggle.addEventListener("click", () => {
  const open = typingRowChips.hidden;
  typingRowChips.hidden = !open;
  typingRowsHint.hidden = !open;
  typingRowsToggle.setAttribute("aria-expanded", String(open));
  typingRowsToggle.textContent = t(open ? "typ.done" : "typ.change");
});

document.querySelectorAll("#typingCategoryChips .chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#typingCategoryChips .chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    typingCategory = chip.dataset.cat;
    updateTypingRows();
    startTypingRound();
  });
});

// The row choice is shared: a change in either tab redraws both pickers.
bindKanaRowChips(quizRowChips, () => {
  updateQuizRows();
  updateTypingRows();
});
bindKanaRowChips(typingRowChips, () => {
  updateQuizRows();
  updateTypingRows();
  startTypingRound();
});
updateQuizRows();
updateTypingRows();

// --- Progress dashboard ---
function renderProgress() {
  // The rules start folded on every visit; their state is not remembered.
  document.getElementById("progressRules").open = false;
  const stats = loadKanaStats();
  const srs = loadSrs();

  const groups = [
    { label: t("cat.hiragana"), keys: HIRAGANA_ALL.map(p => p[0]) },
    { label: t("cat.katakana"), keys: KATAKANA_ALL.map(p => p[0]) },
    { label: t("cat.vocab"), keys: FLASHCARDS.map(c => segmentsToPlainText(c.segments)) },
  ];

  document.getElementById("progressBars").innerHTML = groups.map(group => {
    const total = group.keys.length;
    let mastered = 0;
    let learning = 0;
    group.keys.forEach(key => {
      const level = itemMastery(key, stats, srs);
      if (level === 2) mastered++;
      else if (level === 1) learning++;
    });
    const masteredPct = (mastered / total) * 100;
    const learningPct = (learning / total) * 100;
    return `
      <div class="progress-row">
        <div class="progress-row-head">
          <span class="progress-label">${group.label}</span>
          <span class="progress-value">${mastered} / ${total}</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill mastered" style="width:${masteredPct}%"></div>
          <div class="progress-fill learning" style="width:${learningPct}%"></div>
        </div>
        <div class="progress-legend">${t("prog.legend", { mastered, learning, notStarted: total - mastered - learning })}</div>
      </div>
    `;
  }).join("");

  const due = dueCardIndices().length;
  const next = nextDueTime();
  const introduced = introducedCount();
  const scheduled = introduced - due;
  document.getElementById("progressSrs").innerHTML = `
    <div class="srs-stat">
      <span class="srs-stat-value">${due}</span>
      <span class="srs-stat-label">${t("prog.due")}</span>
    </div>
    <div class="srs-stat">
      <span class="srs-stat-value">${scheduled}</span>
      <span class="srs-stat-label">${t("prog.scheduled")}</span>
    </div>
    <div class="srs-stat">
      <span class="srs-stat-value">${next ? formatInterval(next - Date.now()) : "—"}</span>
      <span class="srs-stat-label">${t("prog.nextReview")}</span>
    </div>
    <div class="srs-stat">
      <span class="srs-stat-value">${introduced} / ${FLASHCARDS.length}</span>
      <span class="srs-stat-label">${t("prog.inReview")}</span>
    </div>
  `;

  const activity = loadActivity();
  const days = lastLocalDays(new Date(), 7).map(({ key, weekday }) => ({
    key,
    count: activity[key] || 0,
    label: t("prog.weekdays")[weekday],
  }));
  const max = Math.max(1, ...days.map(d => d.count));
  const weekTotal = days.reduce((sum, d) => sum + d.count, 0);
  document.getElementById("progressActivity").innerHTML = `
    <div class="activity-chart">
      ${days.map(d => `
        <div class="activity-day">
          <div class="activity-bar-wrap">
            <div class="activity-bar" style="height:${(d.count / max) * 100}%" title="${t("prog.answers", { n: d.count })}"></div>
          </div>
          <span class="activity-label">${d.label}</span>
        </div>
      `).join("")}
    </div>
    <p class="activity-summary">${t("prog.activitySummary", { today: days[days.length - 1].count, week: weekTotal })}</p>
  `;

  const weak = Object.entries(stats)
    .filter(([, s]) => s.wrong > 0)
    .sort((a, b) => kanaWeight(b[0], stats) - kanaWeight(a[0], stats))
    .slice(0, 12);
  document.getElementById("progressWeak").innerHTML = weak.length === 0
    ? `<p class="hint">${t("prog.noMistakes")}</p>`
    : `<div class="weak-spots">${weak.map(([key, s]) =>
        `<span class="weak-chip" title="${t("prog.weakTitle", { correct: s.correct, wrong: s.wrong })}">${key} <span class="weak-count">${s.wrong}×</span></span>`
      ).join("")}</div>
      <button type="button" class="practice-weak-btn" data-action="practice-weak">${t("common.practise")}</button>`;
}

// Same round as "Procvičit" under the quiz setup: the weak spots in Kvíz.
document.getElementById("progressWeak").addEventListener("click", (e) => {
  if (!e.target.closest('[data-action="practice-weak"]')) return;
  // A new round follows, so a held advance of the old one must not play first.
  cancelQuizAdvance();
  showTab("quiz");
  startWeakQuiz();
  window.scrollTo(0, 0);
});

// Backup holds the progress only; settings (theme, sound, rows) are quick to set
// again and the voice belongs to the device.
const BACKUP_APP = "hiragana-app";
const BACKUP_VERSION = 1;
const BACKUP_KEYS = [KANA_STATS_KEY, SRS_KEY, ACTIVITY_KEY, WOD_KEY];

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// Pure: `read` returns the stored string for a key, or null. Values that don't
// parse are left out rather than breaking the whole backup.
function buildBackup(read, now) {
  const data = {};
  BACKUP_KEYS.forEach(key => {
    try {
      const value = JSON.parse(read(key));
      if (isPlainObject(value)) data[key] = value;
    } catch {}
  });
  return { app: BACKUP_APP, version: BACKUP_VERSION, exported: now.toISOString(), data };
}

// Returns the key → value map to store, or null when the text isn't our backup.
function parseBackup(text) {
  let backup;
  try { backup = JSON.parse(text); } catch { return null; }
  if (!isPlainObject(backup) || backup.app !== BACKUP_APP || backup.version !== BACKUP_VERSION) return null;
  if (!isPlainObject(backup.data)) return null;
  const result = {};
  for (const key of BACKUP_KEYS) {
    if (!(key in backup.data)) continue;
    if (!isPlainObject(backup.data[key])) return null;
    result[key] = backup.data[key];
  }
  return result;
}

const backupStatusEl = document.getElementById("backupStatus");
const backupFileEl = document.getElementById("backupFile");

document.getElementById("backupDownload").addEventListener("click", () => {
  const now = new Date();
  const backup = buildBackup((key) => localStorage.getItem(key), now);
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${t("prog.backupFile")}-${localDateKey(now)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  backupStatusEl.hidden = true;
});

document.getElementById("backupRestore").addEventListener("click", () => backupFileEl.click());

backupFileEl.addEventListener("change", async () => {
  const file = backupFileEl.files[0];
  backupFileEl.value = ""; // the same file can be picked again
  if (!file) return;
  const data = parseBackup(await file.text());
  if (!data) {
    backupStatusEl.textContent = t("prog.backupInvalid");
    backupStatusEl.hidden = false;
    return;
  }
  if (!confirm(t("prog.restoreConfirm"))) return;
  BACKUP_KEYS.forEach(key => {
    if (key in data) localStorage.setItem(key, JSON.stringify(data[key]));
    else localStorage.removeItem(key);
  });
  // Every tab reads progress at startup, so a reload shows the restored state.
  location.reload();
});

renderProgress();
startTypingRound();

// The panel open before a language switch. It wins over the remembered sub-tab
// (and becomes it); an empty or unknown value opens the word of the day.
const returnTab = sessionStorage.getItem(RETURN_TAB_KEY);
sessionStorage.removeItem(RETURN_TAB_KEY);
// The review session saved by a language switch (read once, then gone).
const savedReview = takeSavedReviewSession();
restoreReviewSession(savedReview, false);
if (returnTab !== null) showTab(groupOfPanel(returnTab) ? returnTab : "wordOfDay");
// showTab started a new session for a finished one; show its summary again instead.
if (savedReview.closed && returnTab === "flashcards") restoreReviewSession(savedReview, true);
