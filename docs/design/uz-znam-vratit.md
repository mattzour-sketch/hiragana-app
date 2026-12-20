# Návrh: Vrátit „Už znám“ a hodnocení karty

> **Shrnutí omezení:** řešení **nemění tvar uložených dat** (žádný nový klíč v `localStorage`
> ani `sessionStorage`, žádné nové pole, `BACKUP_VERSION`/`BACKUP_KEYS` beze změny), **nepřidává
> závislost** a **neporušuje pravidla CLAUDE.md**. Pravidlo 4 se jen upřesní: vrácení ruší
> vědomou akci, slovo do SRS nezavádí. Mění se `app.js`, `i18n.js`, `style.css`, `index.html`
> (jedno statické tlačítko), testy a `CLAUDE.md`. `?v=` ani `CACHE_NAME` se nezvedají (commity
> nejsou pushnuté).

## Co řešíme

Spec `docs/specs/uz-znam-vratit.md` (t-4aa38ea4). Poslední „Už znám“ ve Slově dne a poslední
hodnocení ✓/✗ v Kartičkách půjde jedním tlačítkem „Vrátit“ zrušit tak, že data i obrazovka budou
jako před akcí. Předchozí stav se drží jen v paměti stránky.

## Ověřený stav kódu (na čem plán stojí)

- `introduceCard(key, true)` (app.js ~421) zapíše `{ box: SRS_MASTERED_BOX, due }`, jen když záznam
  chybí, a pak zavolá `recordActivity()` (+1 za místní den). Handler `known` (~1361) potom uloží
  `nextWordOfDayState(...)` a vykreslí `renderWordOfDay({ knownCard: card })`. Předchozí záznam
  slova je vždy „žádný“.
- `answerFlashcard(correct)` (~1048): `updateKanaStat` (statistika +1 a `recordActivity()`, tedy
  jedna aktivita za hodnocení), `scheduleSrs` (vrací zapsaný záznam), v Opakování
  `recordReviewAnswer` (vrací **nový** objekt, starý se nemutuje), pak v Opakování
  `flashcardOrder.splice(flashcardIndex, 1)`. U poslední karty `renderFlashcard()` →
  `renderReviewSummary()` sezení uzavře (`closed: true`, opět nový objekt). Ve Všech kartách
  `goToFlashcard(i + 1)` spustí odloženou výměnu (550 ms, `flashcardSwapGen`).
- `#srsHint` (`index.html` 131) leží **mimo** `#flashcardKnowActions`, takže je vidět i v prázdném
  stavu se shrnutím. Maže ho jen `buildFlashcardDeck` (`srsHintEl.textContent = ""`).
  `refreshOpenDeck` a `refreshDueOnTick` ho nechávají.
- `buildFlashcardDeck` běží při každém novém příchodu (`showTab` z jiného panelu), přepnutí režimu
  a „Další dávka“. Přepnutí jazyka a obnova zálohy dělají `location.reload()`.
- `renderWordOfDay(after)` volají `showTab("wordOfDay")`, start a handlery `learn`/`known`/`next`,
  vždy bez `knownCard` kromě úspěšného `known`. Tik ani jiný panel Slovo dne nepřekreslují.
- Klávesy: `keyTargetKind` vrací pro libovolné `button` v aktivním panelu, které není `.know-btn`,
  `.fc-word-speak`, záložka ani čip, hodnotu `"control"`. `shortcutAction` pak pro Kartičky vrací
  `null` (nativní chování, šipky nehodnotí). Listener „Dál“ (~2374) tlačítka ignoruje.
- Přidání a smazání klíče zachová pořadí klíčů v objektu, takže vrácení dá i stejný JSON řetězec
  (`delete` u klíče, který krok přidal na konec; přiřazení u existujícího klíče pořadí nemění).
- Testy: `tests/flashcard-review-flow.test.js` spouští **skutečný blok** Kartiček (od
  `// --- Flashcards` po první `buildFlashcardDeck();`) nad falešným DOM. `updateKanaStat` je tam
  dnes no-op stub. `tests/uz-znam.test.js` staticky kontroluje větve handleru Slova dne (`branch()`).
- Dnes je 300 testů (CLAUDE.md uvádí zastaralých 281).

## Zvažované varianty

### A) Co si pamatovat

| Varianta | Pro | Proti |
|---|---|---|
| **Delta kroku: klíč, záznam SRS před/po, den aktivity, u hodnocení směr a „měl statistiku“** (zvoleno) | Vrací jen to, co krok změnil. Změny ze druhé záložky (statistiky z Kvízu, aktivita) se neztratí, jak chce spec | Tři malé čisté funkce místo jednoho přiřazení |
| Snímek celých objektů `srs`, `kana-stats`, `activity` | Triviální obnova | Přepíše cizí změny z mezidobí. Spec to u statistik výslovně nechce |
| Snímek do `sessionStorage` | Přežije přepnutí jazyka | Porušuje AC 24 (jen paměť), nový klíč |

### B) Kde je „Vrátit“

| Varianta | Pro | Proti |
|---|---|---|
| **V řádku potvrzení: `.wod-known-note` a `#srsHint`** (zvoleno) | Žádná nová komponenta, tlačítko je u textu, ke kterému patří, nezmizí samo | Na mobilu musí být tlačítko dost velké |
| Nový toast | Obecné | Nová komponenta, časový limit, spec ho vyřazuje z rozsahu |

### C) Tlačítko v Kartičkách

| Varianta | Pro | Proti |
|---|---|---|
| **Statické `<button id="flashcardUndo" hidden data-i18n>` v `#srsHint` vedle `<span id="srsHintText">`** (zvoleno) | Jeden listener, text přes `data-i18n`, žádné `innerHTML` | Malá změna `index.html`, `srsHintEl.textContent` se už nesmí přepisovat |
| Tlačítko přes `createElement` při každém hodnocení | Beze změny HTML | Listener při každém hodnocení, víc kódu |

Ve Slově dne je tlačítko součástí šablony v `innerHTML` (`data-action="undo"`, text `t()`), protože
celý obsah se tam renderuje šablonou a obsluhuje ho delegovaný listener.

## Zvolené řešení

1. **Jeden tvar snímku pro obě místa**, jen v proměnné modulu: `wodUndo` (Slovo dne)
   a `flashcardUndo` (Kartičky), každá nejvýš jeden krok, `null` = nic k vrácení.
   Datová část: `{ key, prev, wrote, day, stat }`
   - `prev` = záznam SRS před krokem (`{box, due}` nebo `null`), `wrote` = záznam, který krok zapsal,
   - `day` = místní den kroku (`localDateKey`), u něj se odečte aktivita,
   - `stat` = `null` („Už znám“ statistiky nemění) nebo `{ correct, had }` (směr hodnocení
     a jestli slovo mělo záznam v `hiragana-kana-stats`).
   UI část: Slovo dne `wod` (stav `hiragana-word-of-day` před krokem). Kartičky `cardIndex`,
   `position` (`flashcardIndex` před krokem), `mode` a `session` (`reviewSession` před krokem,
   je to neměnný objekt).
2. **Kontrola změny jinde** se dívá jen na záznam slova v SRS: musí mít stejné `box` i `due` jako
   `wrote`. Jinak se nic nezapíše, snímek zmizí a obrazovka se překreslí podle skutečnosti (AC 25).
3. **Vrácení dat:** SRS na `prev` (nebo `delete`), statistika o jednu odpověď zpět (a `delete`, pokud
   předtím neexistovala a klesla na 0/0), aktivita dne kroku −1 (a `delete` při 1). Chybějící
   záznam statistiky nebo dne se neopravuje.
4. **Životnost:** snímek zmizí s řádkem potvrzení. Ve Slově dne ho maže každý `renderWordOfDay`
   bez `knownCard`. V Kartičkách ho maže `buildFlashcardDeck`, nové hodnocení (přepíše ho)
   a samotné vrácení. Reload a přepnutí jazyka ho zahodí, protože je jen v paměti.

Obětováno: vrácení přes reload a přepnutí jazyka (spec ho nechce) a obnova dne aktivity starého
přes 30 dní, který krok náhodou vyřadil (`addActivity` ho pročistí). Dashboard ho neukazuje a příští
aktivita by ho vyřadila tak jako tak.

## Dopad na kód

### `app.js`: čisté helpery (top-level `function`, `}` od kraje, bez DOM a storage)

Umístit za `introduceCard` (SRS blok), **před** `// --- Flashcards`:

```js
// Data part of an undoable step; entries are copied so later writes can't alias them.
function undoStep(key, prev, wrote, day, stat = null)
  // → { key, prev: prev ? {box, due} : null, wrote: {box, due}, day, stat }

// The step's SRS entry is still there unchanged (nothing else rewrote or removed it).
function srsUndoMatches(current, wrote)
  // → Boolean(current && wrote && current.box === wrote.box && current.due === wrote.due)

// Undoes the step on plain objects { srs, stats, activity } (stats only needed when
// step.stat). Returns false and changes nothing when srsUndoMatches fails.
function applyUndo(stores, step)
  //  1. !srsUndoMatches(stores.srs[step.key], step.wrote) → return false
  //  2. step.prev ? stores.srs[key] = {...step.prev} : delete stores.srs[key]
  //  3. step.stat && stores.stats[key]: field = correct ? "correct" : "wrong", -1 (min 0);
  //     if !step.stat.had && correct === 0 && wrong === 0 → delete
  //  4. activity[day] > 1 → -1; === 1 → delete; missing → nothing
  //  5. return true

// Deck after undoing a rating: review puts the card back at its old place
// (clamped), "all" keeps the order and points at the card.
function deckAfterUndo(order, mode, cardIndex, position)
  // review: order.includes(cardIndex) ? index = indexOf : splice(min(position, len), 0, cardIndex)
  // all: { order: order.slice(), index: max(0, order.indexOf(cardIndex)) }
  // → { order: <new array>, index }
```

Kroky 3 a 4 jsou uvnitř `applyUndo` inline, aby šla funkce vytáhnout jedním regexem bez dalších
závislostí (stejný důvod jako u `parseReviewSession`).

### `app.js`: I/O obal (SRS blok, za helpery)

- **Nová** `undoStoredStep(step)` → `boolean`: `stores = { srs: loadSrs(), stats: step.stat ?
  loadKanaStats() : null, activity: loadActivity() }`. Když `applyUndo` vrátí `false`, nic se
  nezapíše a vrátí `false`. Jinak `saveSrs`, při `step.stat` `saveKanaStats`, pak
  `localStorage.setItem(ACTIVITY_KEY, JSON.stringify(stores.activity))` a vrátí `true`. Pořadí
  zápisů: SRS první (je to kontrolovaný záznam).

### `app.js`: Kartičky (uvnitř bloku `// --- Flashcards` … `buildFlashcardDeck();`)

- **Nové** `let flashcardUndo = null;` vedle `reviewSession` s komentářem (jen paměť, jeden krok).
- **Nové** prvky `srsHintTextEl = #srsHintText`, `flashcardUndoBtn = #flashcardUndo`.
- **Nová** `setSrsHint(text)`: `srsHintTextEl.textContent = text;
  flashcardUndoBtn.hidden = !text || !flashcardUndo;`.
- `buildFlashcardDeck`: `srsHintEl.textContent = ""` nahradit za `flashcardUndo = null;
  setSrsHint("");`. Tím mizí „Vrátit“ po přepnutí režimu, „Další dávka“ a novém příchodu (AC 20).
- `answerFlashcard`: po vstupní kontrole a **před** zápisy si zapamatovat
  `cardIndex = flashcardOrder[flashcardIndex]`, `position = flashcardIndex`,
  `prev = loadSrs()[key] || null`, `had = Boolean(loadKanaStats()[key])`,
  `session = reviewSession`, `mode = flashcardMode`. Po `scheduleSrs` (vrací `entry`) a po
  `recordReviewAnswer` nastavit
  `flashcardUndo = { ...undoStep(key, prev, entry, localDateKey(new Date()), { correct, had }),
  cardIndex, position, mode, session }`. Místo `srsHintEl.textContent = …` volat
  `setSrsHint(…)` se stejným textem. Nové hodnocení tak starý snímek přepíše (AC 19).
- **Nová** `undoFlashcardRating()` + `flashcardUndoBtn.addEventListener("click", …)`:
  1. `const undo = flashcardUndo; if (!undo) return; flashcardUndo = null;`
  2. `undo.mode !== flashcardMode` (pojistka, nemá nastat) nebo `!undoStoredStep(undo)` →
     `setSrsHint(""); refreshOpenDeck(); return;` (AC 25: karta zůstává mimo balíček, počty jsou
     podle skutečnosti).
  3. `if (undo.mode === "review") reviewSession = undo.session;` (vrátí `right`, `wrong`,
     `missed`, `day`, `started` i `closed`, AC 14 a 16).
  4. `({ order: flashcardOrder, index: flashcardIndex } = deckAfterUndo(flashcardOrder, undo.mode,
     undo.cardIndex, undo.position));`
  5. Zrušit případnou odloženou výměnu: `flashcardSwapGen++; flashcardSwapPending = false;`
     (rychlé vrácení ve Všech kartách do 550 ms a AC 22).
  6. `flashcardFlipped = true; setFlashcardRevealed(true); setSrsHint(""); renderFlashcard();`
     `renderFlashcard` přepočítá odznak, „Opakování (N)“ a „Dlouhodobě“ (jednou, AC 18), řádek
     „Sezení od“, zobrazí kartu otočenou (`flipped`, `inert = false`) a počítadlo „i / N“
     (AC 15). V neprázdném stavu je prázdný stav se shrnutím skrytý (AC 16). Slovo se při vrácení
     nepřehrává.
- `refreshOpenDeck`, `refreshDueOnTick`, `showTab` beze změny: řádek a snímek nechávají (AC 21).
  Odchod na jiný panel snímek nemaže hned, ale skryté tlačítko nejde stisknout a návrat volá
  `buildFlashcardDeck`, který ho smaže (AC 20).

### `app.js`: Slovo dne

- **Nové** `let wodUndo = null;` vedle `wodCardIndex` (musí být deklarované před prvním
  `renderWordOfDay()`).
- `renderWordOfDay(after)`: na začátek `if (!after.knownCard) wodUndo = null;`. Do `knownHtml`
  za text poznámky přidat, když `wodUndo`:
  `<button type="button" class="undo-btn" data-action="undo">${t("common.undo")}</button>`
  (text z `i18n.js`, pravidlo 7 platí). Vidět je tak jen v renderu hned po úspěšném „Už znám“,
  na obrazovce dalšího slova i v prázdném stavu (AC 1, 2, 7).
- Handler `known` (zachovat strukturu, kterou kontroluje `uz-znam.test.js`): po úspěšném
  `introduceCard(key, true)`:
  `const prevWod = loadWordOfDayState();`
  `wodUndo = { ...undoStep(key, null, loadSrs()[key], localDateKey(new Date())), wod: prevWod };`
  a `nextWordOfDayState(prevWod, …)` místo druhého `loadWordOfDayState()`. Zbytek beze změny.
- **Nová větev** `undo` v delegovaném handleru, **hned za `review` a před
  `const card = FLASHCARDS[wodCardIndex]; if (!card) return;`** (v prázdném stavu je
  `wodCardIndex = -1`):
  ```js
  if (action === "undo") {
    if (Date.now() < wodActionBlockedUntil) return;
    wodActionBlockedUntil = Date.now() + WOD_NEXT_GUARD_MS;
    const undo = wodUndo;
    wodUndo = null;
    if (undo && undoStoredStep(undo) && undo.wod) saveWordOfDayState(undo.wod);
    renderWordOfDay();
    return;
  }
  ```
  Ochrana: během 700 ms po „Už znám“ „Vrátit“ nereaguje (AC 8). Po vrácení běží znovu, takže
  druhé klepnutí nezavede A přes „Už znám“ ani „Naučeno“ na obnovené obrazovce. Při změně jinde
  se stav Slova dne nepřepíše a render ukáže skutečnost (AC 25). `renderWordOfDay` přepočítá
  odznak (`refreshDueCount`). „Dlouhodobě“ a Pokrok se přepočítají při příchodu na svůj panel.
  `undo.wod` je `null` jen teoreticky („Už znám“ existuje jen se stavem). Pak se stav nezapisuje.
- Komentář u `WOD_NEXT_GUARD_MS`: doplnit `undo` mezi akce, které ochranu nastavují i respektují.

Vrácení „Už znám“ přes půlnoc: `undo.wod` má včerejší datum, `resolveWordOfDay` pak vybere první
nezavedené slovo (obvykle A, pořadí „Dnes“), jak popisuje spec. Pokud uživatel včera přeskakoval
„Další slovo“, může to být dřívější přeskočené slovo. To je dnešní pravidlo nového dne, ne chyba
vrácení.

### Klávesové zkratky

Beze změny kódu. „Vrátit“ v Kartičkách je obyčejné `<button>` bez `.know-btn` v aktivním panelu,
takže `keyTargetKind` → `"control"` a `shortcutAction` → `null`: mezerník a Enter ho nativně
stisknou, šipky nehodnotí (AC 26). Po stisku se tlačítko skryje a fokus padne na `<body>`. Další
mezerník pak kartu otočí jako kdekoli jinde (vědomá akce, `e.repeat` se ignoruje). Ve Slově dne
zkratky neplatí.

### `index.html`

`<p class="hint srs-hint" id="srsHint"><span id="srsHintText"></span> <button type="button"
id="flashcardUndo" class="undo-btn" hidden data-i18n="common.undo">Vrátit</button></p>`

### `i18n.js`

| Klíč | CS | EN |
|---|---|---|
| `common.undo` | `"Vrátit"` | `"Undo"` |

K ostatním `common.*` (CS ~ř. 52–61, EN obdobně).

### `style.css`

Za `.srs-hint` nová `.undo-btn`: textové tlačítko (`background: none; border: 0; font: inherit;
color: var(--accent); text-decoration: underline; cursor: pointer`), dotyková plocha přes
`padding` (~0.4rem 0.6rem, výška aspoň ~2.75rem), `margin-left: 0.25rem`, `:focus-visible`
obrys jako u ostatních tlačítek. Ve `.wod-known-note` stejná třída, jen proměnné motivu, takže
funguje ve světlém i tmavém motivu. Kontrast `--accent` na `--correct-bg` ověřit v obou motivech.

## Změny datového modelu

**Žádné.** Vrácení zapisuje do `hiragana-srs`, `hiragana-kana-stats`, `hiragana-activity`
a `hiragana-word-of-day` jen hodnoty ve stávajícím tvaru, které tam byly před krokem. Snímek je
jen v proměnných `wodUndo` a `flashcardUndo`. Nový klíč, příznak „vráceno“ ani změna zálohy
nevzniká, migrace není potřeba. `hiragana-review-session` se nemění. Po vrácení prvního hodnocení
je sezení prázdné a `serializeReviewSession` ho při přepnutí jazyka neuloží, jako dnes.

## Testy

**Nový `tests/undo.test.js`** (čisté funkce vytažené regexem: `undoStep`, `srsUndoMatches`,
`applyUndo`, `deckAfterUndo`, případně `localDateKey`):
- „Už znám“: `applyUndo` smaže jen klíč A, ostatní záznamy `deepStrictEqual` původním, a JSON
  řetězec je shodný s původním. Aktivita dne 3 → 2 a 1 → klíč zmizí. Chybějící den → beze změny.
- ✓ i ✗ s dřívějším záznamem SRS → přesně `prev`. Bez dřívějšího záznamu → klíč chybí.
- Statistiky: `had: true` → −1 ve správném poli. `had: false` → záznam zmizí. Statistika mezitím
  navýšená Kvízem (`correct` +1 jinde) → odečte se jen jedna odpověď. Chybějící záznam → nic.
- Odmítnutí: záznam SRS s jiným `due`, jiným `box` nebo smazaný → `false` a všechny tři objekty
  `deepStrictEqual` vstupu.
- `undoStep` kopíruje záznamy (změna původního objektu snímek nezmění).
- `deckAfterUndo`: Opakování doprostřed, na konec, do prázdného balíčku, pozice za koncem (clamp).
  Všechny karty: zamíchané pořadí → index karty, pořadí beze změny (nové pole).

**`tests/flashcard-review-flow.test.js`** (skutečný blok Kartiček): harness doplnit o skutečné
`KANA_STATS_KEY`, `ACTIVITY_KEY`, `loadKanaStats`, `saveKanaStats`, `updateKanaStat`,
`loadActivity`, `addActivity`, `recordActivity`, `undoStep`, `srsUndoMatches`, `applyUndo`,
`deckAfterUndo`, `undoStoredStep` místo stubu `updateKanaStat`. Do `box.state` přidat
`flipped`, `revealed` a `undo`. Případy:
- Opakování, ✓ druhé karty → „Vrátit“ viditelné, klik → `hiragana-srs`, `hiragana-kana-stats`
  a `hiragana-activity` jsou řetězcově shodné se stavem před hodnocením, pořadí `[0,1,2]`, index 1,
  karta otočená, ✓/✗ povolené, sezení `deepStrictEqual` předchozímu, tlačítko skryté.
- První hodnocení sezení → po vrácení `#flashcardSession` skryté, `started: null`.
- ✓, které odebralo slovo z `missed` → po vrácení je v `missed` zpět.
- Poslední karta → shrnutí vidět, `closed: true` → vrácení → `closed: false`, balíček s kartou
  a `#flashcardEmpty` skryté.
- Všechny karty: vrácení před `flush()` (odložená výměna) i po Další/Předchozí → ukázaná ohodnocená
  karta, `pending: false`. Pozdější `flush()` index nepohne. Sezení se nemění.
- Nové hodnocení přepíše snímek (vrátí se jen druhé). `build()` (režim, Další dávka) snímek smaže.
  `refreshOpenDeck` a tik prázdného balíčku ho nechají.
- Změna jinde: mezi hodnocením a vrácením přepsat `hiragana-srs` slova → vrácení nic nezapíše,
  snímek i tlačítko zmizí, karta zůstane mimo balíček.
- Dvojklik na „Vrátit“ → druhý klik nic (snímek už je `null`).
- Pravidlo 7: `#flashcardUndo` se nikdy neplní přes `innerHTML`.

**`tests/uz-znam.test.js`** (statická kontrola handleru): větev `undo` má jako první řádek kontrolu
ochrany a nastavuje ji. Stojí v souboru před `if (!card) return;`. Volá `undoStoredStep` dřív než
`saveWordOfDayState`. `renderWordOfDay` maže `wodUndo`, když chybí `knownCard`. `known` vyplní
`wodUndo` až po úspěšném `introduceCard`. Stávající test se seznamem akcí rozšířit o `undo`.
Doplnit kontrolu, že tlačítko v `knownHtml` nese jen `t("common.undo")`.

**`tests/keyboard-shortcuts.test.js`:** falešné `button.undo-btn` v aktivním panelu →
`keyTargetKind` = `"control"`. Pro mezerník, Enter, ← a → s kartou otočenou vrací `shortcutAction`
hodnotu `null`.

`tests/i18n.test.js` a `tests/ui-copy.test.js` musí projít beze změny (nový klíč v obou jazycích,
`data-i18n` v `index.html`). Odhad: 300 → zhruba 325 testů.

**Nejde unit-testovat:** handler Slova dne nad DOM (pokrývají ho statické kontroly + ruční ověření)
a vzhled tlačítka.

## Úprava `CLAUDE.md` (ve stejném commitu jako kód)

- Pravidlo 4: doplnit větu „„Vrátit“ (poslední „Už znám“ ve Slově dne, poslední ✓/✗ v Kartičkách)
  tuto akci jen ruší a obnoví předchozí stav, slovo nezavádí.“
- Učení a pokrok, nová odrážka **Vrátit**: snímek jen v paměti (`wodUndo`, `flashcardUndo`,
  `undoStep`), `applyUndo` vrací SRS na předchozí záznam, statistiku a aktivitu o jednu odpověď.
  Kontrola změny jinde je `srsUndoMatches` (jen záznam SRS). Tlačítko je v `.wod-known-note`
  (`data-action="undo"`, ochrana `WOD_NEXT_GUARD_MS`) a v `#srsHint` (`#flashcardUndo`,
  `setSrsHint`). Snímek maže `renderWordOfDay` bez `knownCard`, `buildFlashcardDeck` a nové
  hodnocení. `refreshOpenDeck` a tik ho nechají. Vrácená karta se ukáže otočená (`deckAfterUndo`).
  „Vrátit“ je pro zkratky `control`. Spec `docs/specs/uz-znam-vratit.md`.
- Odrážka Slovo dne: ochrana platí i pro `undo`.
- Soubory → `docs/`: doplnit `uz-znam-vratit.md` (specs i design) a zaktualizovat výčet.
- Ověřování: počet testů podle skutečného výstupu `node --test`.

## Plán implementace

Aplikace jde spustit po každém kroku.

1. **Čisté helpery a jejich testy.** `undoStep`, `srsUndoMatches`, `applyUndo`, `deckAfterUndo`,
   obal `undoStoredStep`, nový `tests/undo.test.js`. Nikdo je zatím nevolá.
   _Hotovo:_ `node --test` je zelený a aplikace se chová jako dřív.
2. **Kartičky.** `index.html` (span + tlačítko), `common.undo` v `i18n.js`, `.undo-btn`
   v `style.css`, `flashcardUndo`, `setSrsHint`, úpravy `buildFlashcardDeck` a `answerFlashcard`,
   `undoFlashcardRating`. Rozšířený harness a případy v `flashcard-review-flow.test.js`, test
   v `keyboard-shortcuts.test.js`.
   _Hotovo:_ testy jsou zelené. V Browser panelu (port 8732): ✓ → „✓ 犬 — příští opakování za …
   Vrátit“, klik → karta zpět otočená, „i / N“ jako předtím, odznak a „Opakování (N)“ se vrátí,
   v DevTools `hiragana-srs`/`kana-stats`/`activity` stejné jako před ✓. Poslední karta →
   shrnutí → Vrátit → karta. Tab na „Vrátit“ + Enter vrátí krok, šipky na něm nehodnotí. Přepnutí
   režimu nebo jiný panel → „Vrátit“ pryč. Opakovaný klik na záložku Kartičky → zůstane.
3. **Slovo dne.** `wodUndo`, úprava `renderWordOfDay` a handleru `known`, větev `undo`, rozšíření
   `uz-znam.test.js`.
   _Hotovo:_ testy jsou zelené. V náhledu: „Už znám“ u 犬 → poznámka s „Vrátit“ nad 猫 → klik →
   犬 s „Dnes“ (nebo „n. slovo dnes“), „Už znám“ v hlavičce, „Naučeno“ dole, bez poznámky.
   `hiragana-srs` bez 犬, aktivita jako předtím, odznak přepočítaný. Rychlý dvojklik na „Už znám“
   a hned „Vrátit“ → Vrátit nereaguje během ochrany. Dvojklik na „Vrátit“ slovo znovu nezavede.
   Poslední nezavedené slovo → prázdný stav s „Vrátit“ → slovo zpět. EN: „Undo“. Tmavý motiv
   a mobilní šířka: tlačítko čitelné a dost velké. Změna `hiragana-srs["犬"]` v DevTools před
   „Vrátit“ → nic se nepřepíše, ukáže se skutečný stav.
4. **Dokumentace.** `CLAUDE.md` podle oddílu výše, počet testů podle výstupu.
   _Hotovo:_ `node --test` je zelený a číslo v `CLAUDE.md` odpovídá výstupu.

Bump `?v=` / `CACHE_NAME` není součástí plánu (jednou před pushem).

## Rizika a co může selhat

- **Odložená výměna karty (550 ms).** Když se při vrácení nezvedne `flashcardSwapGen`, starý
  časovač přepne kartu pryč z vrácené. Hlídá to test „vrácení před `flush()`“.
- **`srsHintEl.textContent` jinde.** Každé přímé přepsání `#srsHint` by smazalo tlačítko. Všechny
  zápisy jdou přes `setSrsHint` (dnes jen dva). Grep po implementaci.
- **Odkaz na objekt sezení.** `session` ve snímku spoléhá na to, že `reviewSession` se jen
  nahrazuje, nikdy nemutuje (dnes platí: `recordReviewAnswer`, `renderReviewSummary`
  i `buildFlashcardDeck` tvoří nové objekty). Kdyby to někdo změnil, vrácení obnoví špatné sezení.
  Pojistkou je komentář u `reviewSession` a test `deepStrictEqual`.
- **Den aktivity.** `day` se bere hned po kroku, `recordActivity` si bere vlastní `new Date()`.
  Okno na nesoulad o půlnoci je zlomek milisekundy. Pak se odečte u sousedního dne nebo nic (den
  chybí). Přijato.
- **Druhá záložka změní jen statistiky nebo aktivitu.** Odečte se jedna odpověď, cizí změny
  zůstanou (podle spec). Druhá záložka ale snímek nevidí: pokud mezitím přeplánovala slovo,
  vrácení odmítne kontrola SRS.
- **Fokus po vrácení klávesnicí** padne na `<body>`. Další mezerník kartu otočí zpět na líc. Je to
  běžné chování zkratek, ne hodnocení.
- **Handler Slova dne nejde spustit v testu**, takže ho kryjí jen statické kontroly a ruční
  ověření. Hlavní pravidla (data, odmítnutí) jsou v čistých funkcích.
- **`app.js` naroste** o ~80 řádků. Známý dluh, mimo rozsah.

## Co tento návrh vědomě neřeší

- Vrácení „Naučeno“, „Další slovo“, odpovědí v Kvízu a Psaní, víc kroků zpět a „Znovu“.
- Vrácení po reloadu, přepnutí jazyka nebo odchodu z panelu, klávesovou zkratku pro „Vrátit“.
- Obecný toast a potvrzení „Vráceno“.
- Obnovu dne aktivity staršího než 30 dní, který krok vyřadil při pročištění.
- Zvednutí `?v=` a `CACHE_NAME` (až před pushem).
