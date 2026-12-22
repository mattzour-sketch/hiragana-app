# Návrh: Sezení opakování – dlouhá pauza a zvětšené písmo

## Co řešíme

Spec `docs/specs/sezeni-dlouha-pauza.md`: po 2 hodinách bez hodnocení začne v Opakování nové
sezení a řádek „Sezení od H:MM“ neposune kartu při žádné šířce ani velikosti písma.

## Zvažované varianty

### Kde držet čas poslední aktivity

| Varianta | Pro | Proti |
|---|---|---|
| **A. Samostatná proměnná `reviewActiveAt` vedle `reviewSession`** | Tvar sezení, uložený záznam ani testy porovnávající celý objekt se nemění. | Dvě proměnné, které k sobě patří. |
| B. Pole `activeAt` v objektu sezení | Vše pohromadě, Vrátit ho vrací samo. | Rozbije round-trip a `deepStrictEqual` testy. Vrátit by obnovilo starý čas, ale podle AC11 ho má posunout na teď. |
| C. Časovač na 2 hodiny | Řádek zmizí přesně. | Spánek zařízení ho zdrží, kontrola při hodnocení je nutná stejně. Minutový tik už existuje. |

### Rezerva místa v řádku

| Varianta | Pro | Proti |
|---|---|---|
| A. Vyšší hranice v `@media` + `min-height` | Jeden řádek CSS. | Počet řádků závisí na písmu, jazyku a číslech; při 200 % nestačí ani dva řádky. |
| B. `visibility: hidden` na skutečném textu | Bez nového HTML. | Čas prvního hodnocení předem neznáme („8:05“ × „23:59“) a „99“ → „100“ mění šířku. Zalomení se může změnit. |
| **C. Každý údaj leží na neviditelném nejširším textu téhož údaje** | Velikost údaje se během režimu nemění, takže se nemění ani zalomení. Nezávisí na šířce ani písmu. | Tři obalující prvky v HTML, údaje stojí v o něco širších místech. |

## Zvolené řešení

Pauza A, rozvržení C.

**Pauza.** Jediná konstanta `REVIEW_PAUSE_MS`, čistá funkce `reviewPauseElapsed` a jedna funkce
s účinkem `endReviewSessionAfterPause`, kterou volají všechna místa z tabulky Rozhodnutí.

`reviewActiveAt` se při ukončení sezení **záměrně nenuluje**. Když tik sezení ukončí a uživatel pak
použije „Vrátit“, musí být pořád poznat, že pauza proběhla. S vynulovaným časem by se z `undo.session`
vrátilo ranní sezení (porušení AC12). Opakované nahrazení prázdného sezení prázdným nevadí.
Funguje to proto, že „Vrátit“ v Opakování vždy patří k poslednímu hodnocení: `buildFlashcardDeck`
i nové hodnocení snímek mažou nebo přepisují.

**Rozvržení.** Každý údaj je v mřížce o jedné buňce. Ve stejné buňce leží neviditelný `::before`
s nejširším možným textem. Buňka má šířku i výšku většího z obou, tedy vždy toho neviditelného.
Skrývání samotného řádku přes `hidden` zůstává, takže `renderReviewSessionLine` se nemění.

## Dopad na kód

### `app.js`

1. **Konstanta** hned za `REVIEW_BATCH`:

   ```js
   // Kartičky → Opakování: this long without a rating ends the session.
   const REVIEW_PAUSE_MS = 2 * 60 * 60 * 1000;
   ```

2. **Čisté helpery** na nejvyšší úrovni, za `continuesReviewSession`:

   ```js
   // `activeAt` = last activity in ms, null = none yet. A moment in the future (clock set
   // back) is no pause.
   function reviewPauseElapsed(activeAt, now) {
     return activeAt !== null && now - activeAt >= REVIEW_PAUSE_MS;
   }
   // Widest form of a text whose digits change: 0 is as wide as any other digit.
   function widestText(text) {
     return text.replace(/\d/g, "0");
   }
   ```

3. **Stav** za `let reviewSession`:
   `let reviewActiveAt = null;` s komentářem: jen v paměti, neukládá se, po ukončení se nenuluje
   a proč (viz výše).

4. **`endReviewSessionAfterPause()`** před `buildFlashcardDeck`:

   ```js
   function endReviewSessionAfterPause() {
     if (!reviewPauseElapsed(reviewActiveAt, Date.now())) return false;
     reviewSession = emptyReviewSession();
     return true;
   }
   ```

5. **Volání:**

   | Funkce | Změna |
   |---|---|
   | `buildFlashcardDeck` | První řádek `endReviewSessionAfterPause();`, zbytek beze změny. Pokryje příchod, druhý čip i „Další dávka“. Pro `summaryOnly` neškodí, obnova právě nastavila aktivitu. |
   | `answerFlashcard` | `if (flashcardMode === "review") endReviewSessionAfterPause();` **před** `const session = reviewSession;`. Snímek pro Vrátit tak drží prázdné sezení (AC13). Po `recordReviewAnswer` přidat `reviewActiveAt = now.getTime();`. |
   | `undoFlashcardRating` | Řádek `if (undo.mode === "review") reviewSession = undo.session;` nahradit blokem níže. Odmítnutá větev končí dřív, aktivitu tedy neposune (AC14). |
   | `saveReviewSessionForReload` | První řádek `endReviewSessionAfterPause();`. Prázdné sezení `serializeReviewSession` neuloží (AC16). |
   | `restoreReviewSession` | Za `reviewSession = saved;` přidat `reviewActiveAt = Date.now();` (AC15). Musí být před `buildFlashcardDeck({ summaryOnly: true })`. |
   | `refreshDueOnTick` | První řádek `if (!reviewSession.closed && endReviewSessionAfterPause()) renderReviewSessionLine();`. Uzavřené shrnutí zůstane (AC9), karta se nepřekreslí (AC5). |

   ```js
   if (undo.mode === "review") {
     // After a pause the old session stays ended; only the data and the card come back.
     if (!endReviewSessionAfterPause()) reviewSession = undo.session;
     reviewActiveAt = Date.now();
   }
   ```

   Beze změny zůstávají `serializeReviewSession`, `parseReviewSession`, `continuesReviewSession`,
   `recordReviewAnswer` a `refreshOpenDeck`.

6. **Rezerva řádku.** Nová funkce vedle `renderReviewSessionLine`:

   ```js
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
   ```

   Volá se v `renderFlashcard` za `refreshDueCount();`. Ten musí zůstat první, hlídá ho existující
   test. Texty jdou z `i18n.js`, takže rezerva sedí v CS i EN.

7. Upravit komentáře u `continuesReviewSession`, `let reviewSession`, `buildFlashcardDeck`
   a `refreshDueOnTick`: „pokračuje“ platí jen bez pauzy.

### `index.html`

Jen obaly; id, `hidden` i `title` zůstávají na vnitřních prvcích:

```html
<div class="flashcard-progress">
  <span class="progress-slot"><span id="flashcardCount">1 / 1</span></span>
  <span class="progress-slot progress-slot-session"><span id="flashcardSession" hidden></span></span>
  <span class="progress-slot"><span id="flashcardKnown" …>Dlouhodobě: 0</span></span>
</div>
```

### `style.css`

Základní pravidlo `.flashcard-progress` (`margin-top`, `flex-wrap`, `row-gap`, `line-height`)
zůstává. Celý blok `@media (max-width: 420px)` s `min-height` a `#flashcardSession` se nahradí:

```css
/* Each item sits on an invisible copy of its widest text (data-widest, app.js) in the
   same grid cell. The size of the items never changes, so the wrapping doesn't either
   and the card stays put, whatever the screen width and font size. */
.progress-slot {
  display: grid;
}

.progress-slot > *,
.progress-slot::before {
  grid-area: 1 / 1;
}

.progress-slot::before {
  content: attr(data-widest);
  visibility: hidden;
}

.progress-slot:last-child {
  text-align: end;
}

/* Too narrow for one line: the session goes last, on its own line. In em, so the limit
   grows with the browser's font size. Order only; the room is held by the rule above. */
@media (max-width: 29.99em) {
  .progress-slot-session {
    order: 1;
    flex-basis: 100%;
  }
}
```

**Proč to drží**

- Flex zalamuje podle přirozené šířky položek. Tu určuje neviditelný text, který je v daném režimu
  a jazyce stálý. Rozdělení do řádků proto nezávisí na tom, zda sezení běží ani kolik mají čísla číslic.
- Když se údaj nevejde ani sám, zalomí se uvnitř. Skutečný text má stejná místa zlomu a slova
  nejvýš stejně široká, takže má nejvýš tolik řádků jako neviditelný. Výška se nezmění.
- `white-space: nowrap` se **nepoužije**: při 320 px a 200 % by údaj přetekl. Čas se nerozdělí ani
  bez něj, protože mezi dvojtečkou a číslicemi prohlížeč nezalamuje.
- Čtečka neviditelný text nečte (`visibility: hidden`). Prvek s `hidden` nečte také.

**Výpočet.** Písmo řádku je 0,9rem, mezery 2 × 1rem, okraje `main` 2 × 1rem. Šířky textu jsou
odhad se záměrně vysokým průměrem 0,6em na znak, neměřil jsem je.

| Případ | Znaků | Potřeba při 16 px | K dispozici při 480 px |
|---|---|---|---|
| CS, Opakování | 7 + 15 + 21 = 43 | 372 + 32 = 404 px | 448 px |
| EN, Opakování | 7 + 19 + 20 = 46 | 397 + 32 = 429 px | 448 px |
| EN, Všechny karty | 9 + 19 + 20 = 48 | 415 + 32 = 447 px | 448 px |

- Hranice 30em je při 16 px přesně 480 px (AC24). Při 125, 150 a 200 % je to 600, 720 a 960 px,
  takže poměr textu k místu zůstává stejný.
- Výjimka: `main` má strop 760 px. Při 200 % zbývá i na 1280 px jen 696 px a potřeba je až dvojnásobek
  tabulky (CS 808 px). „Dlouhodobě“ tam přirozeně spadne na druhý řádek, spec to dovoluje a karta stojí.
- 320 px a 200 %: k dispozici 256 px. Nejdelší nedělitelné slovo „Dlouhodobě:“ má
  11 × 0,6 × 28,8 = 190 px, vejde se. Celý údaj (asi 360 px) se zalomí uvnitř.

Hodnota 30em ovlivňuje jen vzhled. Kdyby nevyšla, karta se stejně nepohne.

### Testy

`tests/flashcard-review-flow.test.js`

- `makeEl`: `parentElement: { hidden: false, dataset: {} }`.
- Do seznamu v `makeApp` přidat `constSrc("REVIEW_PAUSE_MS")`, `reviewPauseElapsed` a `widestText`.
- „půlnoc bez odchodu“ (ř. 517): posun o 24 h je nově pauza. Změnit na 23:50 → 0:10.
- „nový den“ (ř. 501): po změně by prošel i bez pravidla dne. Obě části změnit na 23:40 → 0:15.
- „přepnutí jazyka ve stejný den“ (ř. 732): projde beze změny, mezi uložením a obnovou se pauza neměří.

| Nový test toku | AC |
|---|---|
| Příchod po 1:59:59 pokračuje, po 2:00:00 začíná od nuly; totéž přes druhý čip | 1 |
| 8:00, 9:30, 11:00, příchod 12:30 pokračuje | 2 |
| Otočení, 🔊 a hodnocení ve Všech kartách aktivitu neposunou | 3 |
| Tik po pauze: řádek zmizí; pořadí, index, otočení, `innerHTML` karty a fokus stejné; `localStorage` stejný | 5, 6, 18 |
| Hodnocení v 18:00 bez tiku i po tiku, karta otočená předem: jedno hodnocení, „Sezení od 18:00“; shrnutí jen s večerními chybami | 7, 8 |
| Shrnutí přežije tik i s řádkem; „Další dávka“ po pauze od nuly, bez pauzy pokračuje | 9, 10 |
| Vrátit v 10:05 a hodnocení po 10:05 + 1:59:59 pokračuje od 8:00 | 11 |
| Vrátit po pauze **bez tiku, po tiku i ze shrnutí**: data zpět, sezení prázdné | 12 |
| Vrátit první hodnocení po pauze: prázdné sezení | 13 |
| Odmítnuté Vrátit aktivitu neposune | 14 |
| Přepnutí jazyka: obnova posune aktivitu; po pauze se klíč nezapíše (rozpracované i uzavřené) | 15, 16 |
| Stejné hodnocení před pauzou a po ní dá stejnou přihrádku, statistiku a přírůstek aktivity | 19 |
| `data-widest` v obou režimech, před hodnocením i po něm stejné | 20 |

`tests/review-session.test.js`

- `reviewPauseElapsed`: null, 1 ms před, přesně, 1 ms po, čas v budoucnosti.
- `widestText`: „8:05“ → „0:00“, „352 / 352“ → „000 / 000“, text bez číslic beze změny.
- Uložený záznam má přesně klíče `v, day, right, wrong, missed, fixed, misses, closed, started` (AC17).

`tests/ux-ui-markup.test.js` (AC27)

- Každý ze tří údajů je uvnitř `.progress-slot`.
- `.progress-slot` má `display: grid`, `::before` má `content: attr(data-widest)`
  a `visibility: hidden`, společné pravidlo má `grid-area: 1 / 1`.
- Pro `.progress-slot` není nikde `nowrap` a `#flashcardSession` nemá vlastní pravidlo.

### `CLAUDE.md`

- **Učení a pokrok → Kartičky → Opakování:** „Sezení trvá, dokud se neukáže jeho shrnutí, nezačne
  nový místní den nebo neuplyne pauza `REVIEW_PAUSE_MS` (2 h) od poslední aktivity.“ Doplnit
  `reviewActiveAt` (jen v paměti; posouvá ho hodnocení v Opakování, úspěšné Vrátit a obnova po
  přepnutí jazyka; po ukončení se nenuluje kvůli Vrátit), `endReviewSessionAfterPause` a že
  zobrazené shrnutí tik neschová.
- „Další dávka“ znovu otevře uzavřené sezení jen bez pauzy.
- Větu „do 420 px má vlastní, předem rezervovaný druhý řádek…“ nahradit popisem `.progress-slot`,
  `data-widest` a `reserveProgressRoom`.
- **Vrátit:** po pauze se vrátí data a karta, sezení zůstane prázdné.
- **sessionStorage:** čas poslední aktivity se neukládá.
- Přidat spec a návrh do seznamů, upravit počet testů.

## Změny datového modelu

Žádné. `localStorage`, `hiragana-review-session` ani záloha se nemění, migrace není potřeba.
`?v=` a `CACHE_NAME` se teď nezvedají.

## Plán implementace

1. **Helpery a konstanta** s testy v `review-session.test.js`. Hotovo: testy projdou, chování stejné.
2. **Pauza**: `reviewActiveAt`, `endReviewSessionAfterPause`, šest volání, úprava dvou starých testů
   a nové testy toku. Hotovo: `node --test` projde. Kontrola: s nulováním `reviewActiveAt`
   v `endReviewSessionAfterPause` musí spadnout test „Vrátit po tiku“.
3. **Rozvržení**: HTML, CSS, `reserveProgressRoom`, testy značek. Hotovo: `node --test` projde
   a řádek vypadá na 375 a 1280 px při 100 % jako dnes.
4. **Měření v prohlížeči** podle AC20–25. Velikost písma nastavit v prohlížeči; `html { font-size }`
   nezmění em v `@media`, takže by ověřilo jen stabilitu, ne hranici 30em. Navíc:
   - změřit šířku číslic 0–9 v písmu řádku; 0 musí být nejširší nebo stejná,
   - změřit potřebnou šířku všech tří údajů při 480 px v obou jazycích a režimech.
5. **`CLAUDE.md`** ve stejném commitu.

## Rizika a co může selhat

- **Pořadí v `answerFlashcard`.** Vyhodnocení až za `const session` by přes Vrátit oživilo ranní
  sezení. Hlídá test AC13.
- **Číslice nestejně široké.** `gen_fonts.py` výslovně nežádá `tnum`, takže `tabular-nums` nemusí
  působit. Rezerva z nul to kryje, jen pokud je 0 nejširší. Jinak `widestText` použije nejširší
  číslici; změna je na jednom místě.
- **Jeden řádek při 480 px** má v nejhorším odhadu (EN, Všechny karty) rezervu 1 px. Kdyby nevyšel,
  zmenšit `column-gap` řádku na 0.75rem.
- **Načítání písma.** Než se načte M PLUS 2, může být zalomení jiné. Prvního hodnocení se to netýká.
- **Posun hodin zpět po ukončení sezení.** „Vrátit“ pak ranní sezení obnoví, protože podle hodin
  pauza neproběhla. Odpovídá to pravidlu ve spec, dopad je jen na shrnutí.

## Odchylky od spec

Od akceptačních kritérií žádné. Dvě upřesnění míst, kde spec mlčí:

- Klik na už otevřenou záložku nebo aktivní čip pauzu nevyhodnocuje. Řádek zmizí při tiku, nejpozději
  do minuty, a hodnocení se započítá správně vždy.
- Rezerva řádku platí i ve Všech kartách, kde se „Sezení od“ neukazuje. Na úzkém displeji to tak je
  už dnes.

## Co tento návrh vědomě neřeší

- Posun karty při přepnutí mezi Opakováním a Všemi kartami (počítadlo má jinou nejdelší hodnotu).
- Počítadla v Kvízu, Psaní a Skládání vět; `.progress-slot` se pro ně dá později použít.
- Vše z části Mimo rozsah ve spec.
