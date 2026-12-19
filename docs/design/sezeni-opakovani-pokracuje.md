# Návrh: Sezení opakování – je vidět, že pokračuje

> Řešení **nemění** formát localStorage (`hiragana-srs`, `hiragana-kana-stats`,
> `hiragana-activity`, `hiragana-word-of-day`) ani zálohu (`BACKUP_VERSION`, `BACKUP_KEYS`),
> nepřidává závislost a neporušuje pravidla CLAUDE.md. Mění se jen tvar sessionStorage
> `hiragana-review-session` (přibude volitelné pole), a to zpětně i dopředně kompatibilně.

## Co řešíme

Spec `docs/specs/sezeni-opakovani-pokracuje.md` (t-68b512d0), navazuje na
`docs/design/karticky-shrnuti-sezeni.md`: v Kartičkách → Opakování ukázat řádek „Sezení od H:MM“,
✓ v Opakování odebere slovo z „Ještě neumíš“ a po přepnutí jazyka v jiný den se neukáže
včerejší shrnutí.

## Zvažované varianty

**Tvar `hiragana-review-session`**

| Varianta | Pro | Proti |
|---|---|---|
| A: `v: 1` + volitelné `started` (ms) | Nejmenší změna. Stará verze appky nové pole ignoruje (parser `v === 1` cizí pole nekontroluje), nová přijme starý tvar bez `started` – kompatibilní oběma směry při aktualizaci SW mezi uložením a reloadem. Žádná větev pro dvě verze. | Verze nerozliší, zda pole chybí kvůli staré appce, nebo chybou – pro chování to ale nic nemění (obojí → `started: null`). |
| B: `v: 2`, číst `v: 1` i `v: 2` | Explicitní verze. | Víc kódu a testů; když se SW vrátí na starou verzi (nebo stará záložka čte nový zápis), stará appka `v: 2` zahodí celé sezení. Pro klíč žijící jeden reload zbytečné. |

**Uložený začátek:** čas v ms od epochy (zvoleno) vs. hotový řetězec „H:MM“. Řetězec by nešel
ověřit proti `day` ani budoucnosti a formátování patří do zobrazení.

**Místo řádku:** v `.flashcard-progress` (zvoleno) vs. nad shrnutím v prázdném stavu vs. ve
`srsHint`. `.flashcard-progress` je sourozenec `.flashcard-stage` (který se v prázdném stavu
skrývá), takže je vidět u karty i ve shrnutí; `srsHint` se přepisuje každým hodnocením
a nadpis prázdného stavu u karty vidět není.

**Kontrola dne u obnovy shrnutí:** uvnitř `restoreReviewSession` (zvoleno) vs. v podmínce na
konci `app.js`. Uvnitř funkce ji pokryje tokový test (`box.restore`) a startovní sekvence
v `app.js` i `tests/tab-navigation-dom.test.js` zůstane beze změny. Kontrola musí proběhnout
**před** `reviewSession = saved`, jinak by v paměti zůstalo včerejší uzavřené sezení vedle
čerstvě postaveného balíčku a další ✓/✗ by se přičetlo k němu.

## Zvolené řešení

Varianta A. Do sezení v paměti přibude `started` (ms prvního hodnocení nebo `null`), nastavuje
ho `recordReviewAnswer` stejně jako `day` (ze stejného okamžiku). Ukládá se do sessionStorage
pod `v: 1`; `parseReviewSession` ho přijme jen jako platný okamžik dne `day`, který není
v budoucnosti, jinak `null` (sezení zůstane). Řádek kreslí `renderReviewSessionLine()` podle
čisté `reviewSessionStart(session, mode)` a `formatClockTime(ms)`. ✓ odebere slovo z `missed`.
Obnovu shrnutí po přepnutí jazyka rozhodne čistá `restoresReviewSummary(saved, today)`.
Obětováno: sezení začaté před půlnocí a uzavřené po ní se po přepnutí jazyka neobnoví (spec
to přijímá).

## Dopad na kód

### `app.js` – čisté helpery (nejvyšší úroveň, blok u `emptyReviewSession`, bez DOM)

- `emptyReviewSession()` → `{ right: 0, wrong: 0, missed: [], day: null, started: null, closed: false }`.
  Komentář nad blokem doplnit o `started`.
- `recordReviewAnswer(session, cardIndex, correct, day, at = null)` – nový 5. parametr `at`
  (ms). Při prvním hodnocení (`right + wrong === 0`) nastaví `day` i `started = at`, jinak
  oba drží. ✓: `right + 1` a `missed` bez `cardIndex` (`filter`; když tam není, ponechat
  původní pole). ✗: beze změny (`wrong + 1`, přidat, pokud chybí). Výchozí `at = null` drží
  staré volání v testech funkční.
- `formatClockTime(ms)` – nová: `const d = new Date(ms); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;`
  (místní pásmo, 24 h, hodina bez nuly: 8:05, 13:40, 0:07). Přijme i `Date`.
- `reviewSessionStart(session, mode)` – nová: vrátí `session.started`, když
  `mode === "review" && session.right + session.wrong > 0 && session.started !== null`, jinak
  `null`. (AC1, 2, 5, 8; přes půlnoc AC9 nic nepřepočítává.)
- `restoresReviewSummary(saved, today)` – nová: `saved.closed && saved.right + saved.wrong > 0
  && saved.day === today`. `today` dodá volající přes `localDateKey`.
- `serializeReviewSession` – do objektu přidat `started: session.started` (číslo nebo `null`),
  `v` zůstává `1`.
- `parseReviewSession(raw, indexOfKey, now = Date.now())` – po stávajících kontrolách (beze
  změny, včetně `missed.length > wrong`):
  `const start = Number.isSafeInteger(started) && started > 0 && started <= now && localDateKey(new Date(started)) === day ? started : null;`
  a vrátit `{ right, wrong, missed: indices, day, started: start, closed }`. Chybějící
  i neplatné `started` → `null`, sezení zůstane (AC21). Závisí na top-level `localDateKey`
  (testy ji vytáhnou s ní).

### `app.js` – blok Kartiček (DOM)

- Nová konstanta `const flashcardSessionEl = document.getElementById("flashcardSession");`
  vedle `flashcardCountEl`.
- Nová `renderReviewSessionLine()`:
  `const start = reviewSessionStart(reviewSession, flashcardMode); flashcardSessionEl.hidden = start === null; flashcardSessionEl.textContent = start === null ? "" : t("fc.sessionSince", { time: formatClockTime(start) });`
  (jen `textContent`, AC23).
- `renderFlashcard()` – volat `renderReviewSessionLine()` hned za `refreshDueCount()`, tj.
  před větví prázdného stavu (platí pro kartu i shrnutí).
- `answerFlashcard(correct)` – v review větvi předat okamžik:
  `const now = new Date(); reviewSession = recordReviewAnswer(reviewSession, flashcardOrder[flashcardIndex], correct, localDateKey(now), now.getTime());`
  a hned za tím `renderReviewSessionLine()` (AC3 – řádek se ukáže už během animace otočení,
  ne až po časovači `goToFlashcard`).
- `restoreReviewSession(saved, showSummary)` – na začátek
  `if (showSummary && !restoresReviewSummary(saved, localDateKey(new Date()))) return;`
  (před přiřazením, viz varianty). Komentář: „a finished session of another day is dropped;
  showTab already built a fresh deck“. Startovní kód na konci souboru se **nemění**.
- `buildFlashcardDeck` (`keepSession` spread) a `renderReviewSummary` (`closed: true` spread)
  `started` přenesou samy – beze změny.

### `index.html`

- V `.flashcard-progress` mezi `#flashcardCount` a `#flashcardKnown`:
  `<span id="flashcardSession" hidden></span>` (bez statického textu, proto bez `data-i18n`).

### `style.css`

- `.flashcard-progress` doplnit o `flex-wrap: wrap; row-gap: 0.25rem;` – se třemi položkami
  („1 / 10 · Sezení od 8:15 · Dlouhodobě: 12 / 400“) se na úzkém mobilu (≈360 px) nemusí vejít
  na řádek; bez zalomení by text přetekl. Když je řádek skrytý (`[hidden]` = `display: none
  !important`), vzhled se nemění.

### `i18n.js`

- CS: `"fc.sessionSince": (p) => \`Sezení od ${p.time}\``
- EN: `"fc.sessionSince": (p) => \`Session since ${p.time}\``
  (u ostatních `fc.*` klíčů, oba jazyky).

### `service-worker.js`, `?v=` v `index.html`

**Nezvedat.** `git status`/`git branch -vv`: `main` je `ahead 24` před `origin/main`, poslední
commity jsou nepushnuté → podle Konvencí se `?v=` a `CACHE_NAME` zvednou jednou před pushem.

## Změny datového modelu

- Paměť: `reviewSession` = `{ right, wrong, missed: [indexy], day: "YYYY-MM-DD"|null,
  started: ms|null, closed }`.
- sessionStorage `hiragana-review-session`: `{ v: 1, day, right, wrong, missed: [klíče],
  closed, started? }`. `started` volitelné; chybí/neplatné (není kladné bezpečné celé číslo,
  je v budoucnosti, nebo jeho `localDateKey` ≠ `day`) → `started: null`. Migrace není potřeba
  (klíč žije jeden reload).
- localStorage a záloha: beze změny.

## Plán implementace

1. **Čisté helpery + jejich testy.** `emptyReviewSession`, `recordReviewAnswer` (+`at`, ✓ odebírá),
   `formatClockTime`, `reviewSessionStart`, `restoresReviewSummary`, `serializeReviewSession`,
   `parseReviewSession`. Upravit v `answerFlashcard` volání (předat `now.getTime()`).
   Testy:
   - `tests/review-summary.test.js`: všechny tvary doplnit o `started: null`; test „slovo chybné
     a později správné zůstává mezi chybnými“ **obrátit** (AC11: zmizí, počty 1 ✓ / 1 ✗, AC15);
     nový: ✗, ✓, ✗ → slovo v `missed` jednou (AC13); jen opravená slova → `missed: []` (AC12);
     ✓ na slovo mimo `missed` vrátí totéž pole; `started` se nastaví při prvním hodnocení
     (i ✗) a dál nemění ani přes půlnoc; `reviewSessionStart`: prázdné → null, `all` → null,
     `started: null` → null, review s hodnocením → ms (i uzavřené).
   - `tests/review-session.test.js`: do extrakce přidat `localDateKey`, `formatClockTime`,
     `restoresReviewSummary`; tvary doplnit o `started`; round-trip se `started`; starý tvar
     bez `started` → sezení obnovené, `started: null`; neplatné `started` (`"8:15"`, `0`, `-1`,
     `1.5`, `now + 1`, okamžik jiného dne) → `started: null`, ostatní pole zachovaná;
     `formatClockTime` pro `new Date(2026, 11, 10, 8, 5)` → „8:05“, 13:40, 0:07 (místní čas
     přes konstruktor, nezávislé na pásmu stroje); `restoresReviewSummary`: uzavřené dnes → true,
     uzavřené včera / otevřené / prázdné → false.
   Hotovo: `node --test tests/review-summary.test.js tests/review-session.test.js` projde;
   appka běží (řádek ještě není).
2. **Řádek sezení v UI.** `index.html` span, `i18n.js` klíče, `style.css` zalomení,
   `flashcardSessionEl` + `renderReviewSessionLine()`, volání v `renderFlashcard`
   a `answerFlashcard`. Testy v `tests/flashcard-review-flow.test.js`: do seznamu výchozích
   skrytých prvků přidat `flashcardSession`; do extrakce `formatClockTime`,
   `reviewSessionStart`, `restoresReviewSummary`; nové testy pro AC1–AC9 (čas z `clock.now`,
   očekávaný text počítat `formatClockTime`-nezávisle, např. z `new Date(...)` místního času;
   přes půlnoc spustit s `clock` nastaveným na místní 23:50). Hotovo: testy projdou; v Browser
   panelu (`hiragana-app`, 8732, SW odregistrovat) se po prvním ✓ ukáže „Sezení od H:MM“,
   na šířce 360 px nic nepřetéká, ve Všech kartách řádek chybí.
3. **Obnova po přepnutí jazyka.** `restoreReviewSession` s kontrolou `restoresReviewSummary`.
   Testy v toku: uložené uzavřené sezení, druhá instance s `clock.now + 24 h` →
   `restore(saved, false)`, `build()`, `restore(saved, true)` → balíček ze splatných, sezení
   prázdné, shrnutí i řádek skryté (AC17); stejný den → shrnutí + „Session since H:MM“ (AC7,
   AC18); rozpracované ze včerejška → od nuly (AC19). Stávající tvary v tomto souboru
   (ř. ~218, 262, 450, 465, 475, 520, 527, 589, 597) doplnit o `started`.
   `tests/tab-navigation-dom.test.js` se nemění (startovní sekvence stejná). Hotovo: celé
   `node --test` projde.
4. **CLAUDE.md** ve stejném commitu: v Kartičky → Opakování doplnit, že ✓ v Opakování slovo
   z chybných odebere, řádek „Sezení od H:MM“ (`#flashcardSession`, `reviewSessionStart`,
   `formatClockTime`) a že shrnutí po přepnutí jazyka se obnoví jen ve stejný místní den
   (`restoresReviewSummary`); v sessionStorage tvar `{v, day, right, wrong, missed, closed,
   started?}` (volitelné, neplatné → bez řádku); počet testů v Ověřování; do seznamu `docs/`
   přidat tuto spec a návrh. Hotovo: popis odpovídá kódu.

## Rizika a co může selhat

- **Rozbité stávající testy tvaru** – všude, kde `deepStrictEqual` porovnává celé sezení,
  chybí `started`. Očekávané, jsou vyjmenované v kroku 1 a 3.
- **Test „zůstává mezi chybnými“** dnes hlídá opačné chování – musí se obrátit, ne smazat.
- **Pořadí v `restoreReviewSession`**: kontrola dne po přiřazení by nechala včerejší sezení
  v paměti a míchala počty. Tokový test AC17 musí po obnově ohodnotit kartu a ověřit
  „Hotovo 1“.
- **Časová pásma v testech**: očekávané „H:MM“ nepočítat z ms přes UTC; den přes `dayOf`
  (místní), nikdy `toISOString()`.
- **`started <= now` po změně systémového času zpět** – sezení se obnoví bez řádku; přijatelné
  (spec, okrajové případy).
- **Rozvržení `.flashcard-progress`** se třemi položkami a `space-between` – řádek bude uprostřed;
  ověřit vizuálně na mobilu i desktopu, včetně tmavého motivu (barva je `--text-muted`, beze změny).
- Zapomenuté `?v=`/`CACHE_NAME` před pushem – připomenout při pushi (teď se nezvedají).

## Co tento návrh vědomě neřeší

- Průběžné počty ✓/✗ v řádku, datum, relativní čas, 12h formát.
- Tlačítko „Nové sezení“, uchování sezení přes běžný reload.
- Obnovu shrnutí sezení začatého před půlnocí a uzavřeného po ní.
- Kvíz, Psaní, localStorage, zálohu.
