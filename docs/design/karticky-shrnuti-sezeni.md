# Návrh: Shrnutí sezení v Kartičkách se tiše neztratí

## Co řešíme
Spec `docs/specs/karticky-shrnuti-sezeni.md` (t-d9119567): rozpracované sezení Opakování
(`reviewSession`) se dnes nuluje při každém novém příchodu do Kartiček, při přepnutí čipu
režimu a ztratí se při přepnutí jazyka; nově přežije všechno kromě dokončení (zobrazení
shrnutí), nového dne a běžného reloadu.

## Zvažované varianty
| Varianta | Pro | Proti |
|---|---|---|
| A. Sezení v paměti + příznaky `day`/`closed`; do sessionStorage jen v handleru přepnutí jazyka (zvoleno) | Přesně podle spec; jeden zápis, jedno čtení; běžný reload sezení zahodí jako dnes; nic v localStorage | Startup musí řešit uzavřené sezení zvlášť (zobrazit totéž shrnutí místo nové dávky) |
| B. Zapisovat sezení do sessionStorage po každém hodnocení | Startup jednodušší (vždy číst) | Sezení by přežilo i běžný reload a obnovu ze zálohy (spec to výslovně nechce, u zálohy by počty neodpovídaly pokroku); zápis při každém ✓/✗ |
| C. Uložit sezení do localStorage | Přežije i zavření appky | Mimo rozsah; nový klíč pokroku mimo zálohu, porušuje rozhodnutí ve spec |
| D. Chybná slova ukládat jako indexy do `FLASHCARDS` | Žádný převod | Po aktualizaci `data.js` (SW) mezi uložením a reloadem by index ukázal na jiné slovo |

Obětováno: varianta A neobnoví přesnou pozici v balíčku (mimo rozsah) a pro jediný případ
„uzavřené sezení + Kartičky otevřené při přepnutí jazyka“ potřebuje druhý krok po `showTab`.

## Zvolené řešení
Varianta A.

- `reviewSession` dostane dvě pole: `day` (místní den prvního hodnocení, `localDateKey`)
  a `closed` (shrnutí se zobrazilo).
- **Rozhodnutí pokračovat** je čistá funkce `continuesReviewSession(session, today)`: pokračuje
  se, když sezení má hodnocení, není uzavřené a `day === today`. Volá ji
  `buildFlashcardDeck()` bez `keepSession`, tj. všechny „nové příchody“ (z jiného panelu přes
  `showTab`, přepnutí na neaktivní čip, start appky). Jinak se sezení vynuluje jako dnes.
- **Uzavření**: `renderReviewSummary`, když shrnutí opravdu ukáže, nastaví `closed: true`.
  „Další dávka“ (`keepSession`) sezení znovu otevře (`closed: false`); pokud nová dávka
  doběhne, shrnutí ho zase uzavře.
- **Den**: `recordReviewAnswer` dostane 4. parametr `day`; nastaví ho jen u prvního hodnocení
  (prázdné sezení). Půlnoc během práce nic nenuluje – den se kontroluje jen při příchodu.
- **Přepnutí jazyka**: handler po zápisu `hiragana-return-tab` zavolá
  `saveReviewSessionForReload()`, která (v `try`) zapíše `hiragana-review-session`, jen když
  sezení má hodnocení. Po startu ho `takeSavedReviewSession()` jednou přečte, smaže a tolerantně
  rozparsuje. Otevřené sezení se jen dosadí do `reviewSession` (pokračuje při příchodu do
  Kartiček); uzavřené sezení s návratem do Kartiček se po `showTab` dosadí znovu a balíček se
  postaví prázdný, takže se ukáže totéž shrnutí (vč. „Další dávka“, pokud jsou splatné karty).
- Obnova ze zálohy a běžný reload klíč nezapisují → sezení se zahodí (jako dnes).

Vrstvy: rozhodování a (de)serializace jsou čisté top-level funkce bez DOM; přístup
k `sessionStorage` a `FLASHCARDS` je v tenkých nečistých obalech v bloku Kartiček.

## Dopad na kód

### `app.js`

**Čisté funkce (u `emptyReviewSession`, ř. ~439–448):**

```js
// Ratings given in Kartičky → Opakování, for the summary shown when the deck runs out.
// `missed` holds card indices, each listed once; `day` is the local day of the first
// rating; `closed` = its summary has been shown.
function emptyReviewSession() {
  return { right: 0, wrong: 0, missed: [], day: null, closed: false };
}
function recordReviewAnswer(session, cardIndex, correct, day) {
  const started = session.right + session.wrong === 0 ? day : session.day;
  if (correct) return { ...session, right: session.right + 1, day: started };
  const missed = session.missed.includes(cardIndex) ? session.missed : [...session.missed, cardIndex];
  return { ...session, wrong: session.wrong + 1, missed, day: started };
}
// A new arrival in Kartičky (another panel, the other mode chip) continues an
// unfinished session of the same local day; anything else starts from zero.
function continuesReviewSession(session, today) {
  return session.right + session.wrong > 0 && !session.closed && session.day === today;
}
// Kept in sessionStorage only across a language switch. Missed words are stored
// by card key, not index, so a data.js update in between can't swap them.
// Null = nothing worth saving.
function serializeReviewSession(session, keyOfIndex) {
  if (session.right + session.wrong === 0) return null;
  return JSON.stringify({ v: 1, day: session.day, right: session.right, wrong: session.wrong,
    missed: session.missed.map(keyOfIndex), closed: session.closed });
}
// Tolerant: anything malformed gives an empty session, never an exception.
// `indexOfKey` returns -1 for a word no longer in FLASHCARDS (it is dropped).
function parseReviewSession(raw, indexOfKey) { ... }
```

Pravidla `parseReviewSession` (nepoužívá `isPlainObject`, kontrolu objektu má inline jako
`parseSubtabs`, aby šla vytáhnout samostatně):
- `JSON.parse` v `try`; výsledek musí být objekt (ne `null`, ne pole), `v === 1`.
- `day` řetězec `^\d{4}-\d{2}-\d{2}$`; `right`, `wrong` celá nezáporná čísla
  (`Number.isSafeInteger(x) && x >= 0`), `right + wrong > 0`; `closed` boolean;
  `missed` pole řetězců s délkou `<= wrong`. Cokoli jiného → `emptyReviewSession()`.
- `missed` → indexy přes `indexOfKey`, `-1` vynechat, duplicity vynechat. Počty se nemění.

**Konstanta** na začátku bloku Kartiček (ř. ~603):
`const REVIEW_SESSION_KEY = "hiragana-review-session";` s komentářem „sessionStorage, only
across a language switch; not progress, not in the backup“.

**`buildFlashcardDeck` (ř. ~714):**

```js
// "Další dávka" passes keepSession (and reopens a finished session); other callers
// are new arrivals, which continue an unfinished session of today. summaryOnly
// shows a restored finished session's summary (an empty deck) after a language switch.
function buildFlashcardDeck({ keepSession = false, summaryOnly = false } = {}) {
  if (keepSession) reviewSession = { ...reviewSession, closed: false };
  else if (!summaryOnly && !continuesReviewSession(reviewSession, localDateKey(new Date()))) {
    reviewSession = emptyReviewSession();
  }
  flashcardOrder = summaryOnly ? []
    : flashcardMode === "review" ? dueCardIndices().slice(0, REVIEW_BATCH)
    : shuffle(FLASHCARDS.map((_, i) => i));
  ... zbytek beze změny
}
```

**`renderReviewSummary` (ř. ~747):** za výpočet `show` přidat
`if (show && !s.closed) reviewSession = { ...s, closed: true };` (nový objekt jen při
změně, takže opakovaný render/`refreshOpenDeck` identitu sezení nemění). Komentář „since
Opakování was opened“ → „of the current session“.

**`answerFlashcard` (ř. ~967):** `recordReviewAnswer(reviewSession, flashcardOrder[flashcardIndex],
correct, localDateKey(new Date()))`.

**Komentář u `let reviewSession` (ř. ~622):** nové pravidlo (pokračuje při novém příchodu
téhož dne, dokud se neukáže shrnutí; přežije přepnutí jazyka).

**Čipy režimu (ř. ~1007–1014):** kód beze změny – `buildFlashcardDeck()` už pravidlo
aplikuje. Upravit jen komentář u `setFlashcardMode`/listeneru, že přepnutí režimu sezení
nenuluje. `showTab` (ř. 156–159) se kódově nemění, mění se jen komentář ř. 154
(„A re-click … keeps the deck; a new arrival continues an unfinished session“).

**Nečisté obaly** (v bloku Kartiček, před řádkem `buildFlashcardDeck();` ř. ~1017, aby je
testoval `flashcard-review-flow.test.js`):

```js
function saveReviewSessionForReload() {
  try {
    const raw = serializeReviewSession(reviewSession, i => segmentsToPlainText(FLASHCARDS[i].segments));
    if (raw !== null) sessionStorage.setItem(REVIEW_SESSION_KEY, raw);
  } catch (err) {
    console.warn("Review session not kept across the language switch:", err);
  }
}
function takeSavedReviewSession() {
  let raw = null;
  try {
    raw = sessionStorage.getItem(REVIEW_SESSION_KEY);
    sessionStorage.removeItem(REVIEW_SESSION_KEY);
  } catch {}
  return parseReviewSession(raw, key =>
    FLASHCARDS.findIndex(card => segmentsToPlainText(card.segments) === key));
}
// After a language switch: an unfinished session continues on the next arrival;
// a finished one whose summary was on screen is shown again (showSummary).
function restoreReviewSession(saved, showSummary) {
  reviewSession = saved;
  if (showSummary) buildFlashcardDeck({ summaryOnly: true });
}
```

**Handler přepnutí jazyka (ř. 58–66):** mezi `sessionStorage.setItem(RETURN_TAB_KEY, …)`
a `location.reload()` přidat `saveReviewSessionForReload();` (funkce je hoistovaná, volá se
až při kliku). Pořadí zajišťuje, že selhání zápisu sezení neovlivní `hiragana-return-tab`.

**Start appky (konec souboru, ř. ~2577):**

```js
const returnTab = sessionStorage.getItem(RETURN_TAB_KEY);
sessionStorage.removeItem(RETURN_TAB_KEY);
// The review session saved by a language switch (read once, then gone).
const savedReview = takeSavedReviewSession();
restoreReviewSession(savedReview, false);
if (returnTab !== null) showTab(groupOfPanel(returnTab) ? returnTab : "wordOfDay");
// showTab started a new session for a finished one; show its summary again instead.
if (savedReview.closed && returnTab === "flashcards") restoreReviewSession(savedReview, true);
```

Proč dvakrát: `showTab("flashcards")` při startu je nový příchod (aktivní je `wordOfDay`)
a uzavřené sezení podle pravidla vynuluje; druhé volání ho vrátí a postaví prázdný balíček.
Nedělá se to přes skrytý „jednorázový“ příznak v `buildFlashcardDeck`, který by mohl zůstat
viset do pozdějšího příchodu.

### `index.html`, `i18n.js`, `style.css`, `data.js`, `service-worker.js`
Beze změny. Žádné nové UI texty. `?v=` ani `CACHE_NAME` se u nepushnutého commitu nezvedají
(zvednou se jednou před pushem podle konvence).

### Testy
- `tests/review-summary.test.js` – upravit očekávané tvary (`day`, `closed`); `record` volat
  se 4. parametrem; nový test: `day` se nastaví při prvním hodnocení a dál se nemění (i když
  další hodnocení přijde s jiným dnem).
- **nový `tests/review-session.test.js`** (čisté funkce vytažené `fnSrc`):
  `continuesReviewSession` (prázdné / uzavřené / jiný den / `day: null` → false, otevřené
  dnešní → true); `serializeReviewSession` (bez hodnocení → `null`, chybná slova jako klíče,
  pořadí zachované); round-trip serialize → parse; `parseReviewSession` tolerantní: `null`,
  `""`, `"{"`, `"[]"`, `"5"`, `"null"`, jiné `v`, chybějící/nečíselné/záporné/necelé
  `right`/`wrong`, `NaN`-like řetězce, součet 0, `closed` ne-boolean, špatný `day`
  (i `toISOString()` tvar), `missed` ne-pole / s ne-řetězcem / delší než `wrong` → prázdné
  sezení bez výjimky; neznámý klíč vynechán a počty zůstanou; duplicitní klíč jen jednou.
- `tests/flashcard-review-flow.test.js` – do `eval` přidat `fnSrc` pro `localDateKey`,
  `continuesReviewSession`, `serializeReviewSession`, `parseReviewSession`; falešný `Date`
  nahradit třídou (`new Date()` musí fungovat) s posuvným časem
  (`class extends globalThis.Date { constructor(...a) { super(...(a.length ? a : [clock.now])); } static now() { return clock.now; } }`);
  přidat falešné `sessionStorage` (mapa) a `console`; do `box` vystavit
  `saveReviewSessionForReload`, `takeSavedReviewSession`, `restoreReviewSession`,
  `buildFlashcardDeck`. Úpravy existujících testů:
  - ř. 172 „Všechny karty … Opakování začne znovu od nuly“ → přepsat: sezení po přepnutí na
    Všechny karty a zpět pokračuje (`wrong: 1`), hodnocení ve Všech kartách se nepřičítají.
  - ř. 188 – přepnutí režimu během otáčení: sezení `{ right: 1, … }` zůstane.
  - ř. 198 – konec testu (uzavřené sezení → změna režimu → nula) platí dál, jen nový tvar.
  - všechna `deepStrictEqual(…session, {…})` doplnit o `day`/`closed` (nebo porovnávat jen
    `right/wrong/missed`).
  Nové testy (AK ze spec): návrat do Kartiček = `buildFlashcardDeck()` pokračuje a balíček je
  postavený znovu ze splatných; uzavřené sezení + nový příchod → nula; nový den (posun
  `clock.now` o 24 h) + nový příchod → nula; půlnoc bez příchodu (posun času, hodnocení dál)
  → počty pokračují; otevřené sezení, po návratu nic splatného → shrnutí se ukáže a sezení se
  uzavře; „Další dávka“ uzavřené sezení znovu otevře; přepnutí jazyka: `save…` → nová instance
  appky se stejnou mapou sessionStorage → `take…` + `restore…(…, false)` + `buildFlashcardDeck()`
  dá stejné počty a chybná slova a klíč je smazaný; uzavřené sezení → `restore…(…, true)`
  ukáže totéž shrnutí (text „Hotovo N: …“, „Ještě neumíš: …“) a „Další dávka“ podle splatnosti;
  sezení bez hodnocení → nic se nezapíše; `setItem` hází → bez výjimky; poškozený obsah →
  prázdné sezení a klíč smazaný; uložené slovo, které v kartách není → vynechané, počty stejné.
- `tests/tab-navigation-dom.test.js` – `langBlock`/`returnBlock` nově volají
  `saveReviewSessionForReload`, `takeSavedReviewSession`, `restoreReviewSession`: v `makeApp`
  doplnit stuby, které jen zapisují volání do `calls` (`take…` vrací konfigurovatelný objekt
  `{ closed }`). Nové testy: přepnutí jazyka zavolá uložení sezení až po zápisu
  `hiragana-return-tab` a před `reload`; start s `returnTab = "flashcards"` a uzavřeným
  uloženým sezením zavolá `restoreReviewSession(…, true)` po `showTab`; s jiným panelem nebo
  otevřeným sezením jen `(…, false)` před `showTab`.

### `CLAUDE.md`
- **sessionStorage:** doplnit `hiragana-review-session` (sezení Opakování v Kartičkách přes
  přepnutí jazyka: `{v, day, right, wrong, missed: [klíče slov], closed}`, zapisuje jen
  handler jazyka a jen se sezením s hodnocením, po načtení se smaže; není v záloze).
- **Kartičky → Opakování** (odrážka „Po vyčerpání balíčku shrnutí…“): nahradit „nuluje ho
  `buildFlashcardDeck()` bez `keepSession`, tj. příchod do Kartiček z jiného panelu a změna
  režimu“ textem: sezení trvá, dokud se neukáže jeho shrnutí (`closed`) nebo nezačne nový místní
  den (`day`); nový příchod (jiný panel, druhý čip režimu) volá `buildFlashcardDeck()` bez
  `keepSession`, které podle `continuesReviewSession` pokračuje, nebo začne od nuly; hodnocení
  ve Všech kartách se nepočítá; „Další dávka“ (`keepSession`) uzavřené sezení znovu otevře;
  přes přepnutí jazyka ho nese `hiragana-review-session` (`saveReviewSessionForReload`,
  `takeSavedReviewSession`, `restoreReviewSession`); spec `docs/specs/karticky-shrnuti-sezeni.md`.
- **Soubory → docs/design:** doplnit `karticky-shrnuti-sezeni.md` do výčtu, ve specs také.
- **Ověřování:** aktualizovat počet testů podle skutečného výsledku `node --test`.

## Změny datového modelu
- **localStorage: beze změny.** `hiragana-srs`, `hiragana-kana-stats`, `hiragana-activity`,
  `hiragana-word-of-day`, předvolby ani jejich formát se nemění. Žádná migrace.
- **Záloha: beze změny.** `BACKUP_KEYS`, `BACKUP_VERSION`, `buildBackup`/`parseBackup` se
  nemění; sezení v záloze není.
- **Nový klíč v sessionStorage** `hiragana-review-session` (dočasný, per karta prohlížeče):

```json
{ "v": 1, "day": "2026-12-10", "right": 3, "wrong": 1, "missed": ["ねこ"], "closed": false }
```
  `missed` = klíče slov (`segmentsToPlainText(card.segments)`, unikátní – hlídá
  `tests/word-of-day.test.js`), v pořadí prvního chybného hodnocení.
- **Paměťový tvar** `reviewSession`: `{ right, wrong, missed: number[], day: string|null, closed: boolean }`
  (přibyly `day`, `closed`; `missed` zůstává jako indexy, převod jen při (de)serializaci).
- **Nová závislost: žádná.**

## Plán implementace
1. **Čisté funkce.** V `app.js` upravit `emptyReviewSession`, `recordReviewAnswer` (param
   `day`), přidat `continuesReviewSession`, `serializeReviewSession`, `parseReviewSession`.
   Upravit `answerFlashcard` (předat `localDateKey(new Date())`). Upravit
   `tests/review-summary.test.js`, přidat `tests/review-session.test.js`.
   Hotovo, když: `node --test tests/review-summary.test.js tests/review-session.test.js`
   projde; appka běží beze změny chování (sezení se zatím nuluje jako dřív).
2. **Pokračování při novém příchodu a uzavření.** `buildFlashcardDeck` (pravidlo +
   `summaryOnly`), `renderReviewSummary` (`closed`), komentáře u `reviewSession`, `showTab`,
   čipů. Upravit a doplnit `tests/flashcard-review-flow.test.js` (fake `Date`, nové AK).
   Hotovo, když: `node --test` projde celý; v náhledu: 1 hodnocení → Slovo dne → zpět
   do Kartiček → dohodnotit → shrnutí ukazuje součet; po shrnutí odchod a návrat → bez shrnutí.
3. **Přepnutí jazyka.** Konstanta `REVIEW_SESSION_KEY`, obaly `saveReviewSessionForReload`,
   `takeSavedReviewSession`, `restoreReviewSession`; volání v handleru `.lang-btn` a na konci
   souboru. Doplnit testy ve `flashcard-review-flow.test.js` a stuby + testy
   v `tests/tab-navigation-dom.test.js`.
   Hotovo, když: `node --test` projde; v náhledu (odregistrovaný SW nebo čerstvý port):
   rozpracované sezení → CS→EN → Kartičky v Opakování, dohodnocení ukáže součet; zobrazené
   shrnutí → CS→EN → totéž shrnutí anglicky; v DevTools `sessionStorage` po načtení klíč
   `hiragana-review-session` nemá; běžný F5 sezení zahodí.
4. **CLAUDE.md** podle oddílu výše (sessionStorage, Kartičky, výčet docs, počet testů).
   Hotovo, když: text odpovídá kódu; `node --test` (vč. `ui-copy`, `i18n`) projde.
5. Reviewer, pak jeden commit (kód + testy + CLAUDE.md + spec + tento návrh). Bez zvednutí
   `?v=` a `CACHE_NAME`.

## Rizika a co může selhat
- **Testy, které dnes hlídají nulování při změně režimu**, se musí vědomě přepsat (je to
  změna chování požadovaná spec) – reviewer by měl ověřit, že se nepřepsaly i ty, které
  hlídají uzavřené sezení (ř. 198 konec).
- **Fake `Date` ve `flashcard-review-flow.test.js`**: dnes je to objekt jen s `now()`;
  `new Date()` v `buildFlashcardDeck` by bez úpravy testu spadl.
- **Startup pořadí**: `restoreReviewSession(saved, false)` musí být před `showTab`, jinak by
  návrat do Kartiček sezení vynuloval; druhé volání musí být až po `showTab`. Hlídá
  `tab-navigation-dom.test.js` (pořadí volání).
- **Přepnutí jazyka těsně po půlnoci** s rozpracovaným sezením ze včerejška: po reloadu se při
  příchodu do Kartiček vynuluje (pravidlo nového dne). V souladu se spec.
- **`renderReviewSummary` mění stav** (nastaví `closed`) – vedlejší efekt v renderu. Je to
  vědomé: „uzavřené“ je definováno jako „shrnutí se zobrazilo“ a jediné místo, které to ví, je
  render. Funkce je jen v prázdném stavu Opakování.
- **Uzavřené sezení a „Všechny karty“**: přepnutí na Všechny karty uzavřené sezení vynuluje
  (nový příchod). Po návratu do Opakování se shrnutí neukáže – odpovídá AK „uzavřené sezení →
  přepnout a zpět → od nuly“.
- `localDateKey(new Date())` se volá při každém hodnocení a příchodu – zanedbatelné.

## Co tento návrh vědomě neřeší
- Přesnou pozici v balíčku, otočení karty a odhalenou větu po návratu / přepnutí jazyka.
- Přežití běžného reloadu, zavření appky, obnovy ze zálohy a přechodu do dalšího dne.
- Průběžné zobrazení počtů, tlačítko „Nové sezení“, potvrzovací dialogy.
- Kvíz a Psaní.
- Velikost `app.js` (~2 600 řádků) – rozdělení na moduly je samostatný úkol (vyžadoval by
  změnu načítání a testů, mimo rozsah).
