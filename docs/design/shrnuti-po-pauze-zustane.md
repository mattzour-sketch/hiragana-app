# Návrh: Shrnutí opakování se po pauze neztratí

## Co řešíme

Spec `docs/specs/shrnuti-po-pauze-zustane.md`: zobrazené shrnutí přežije pauzu, „Vrátit“ i přepnutí
jazyka. Oprava vrácené karty patří do původního sezení, ale neprodlouží ho. Neplatný řádek „Sezení
od“ zmizí hned po kliku na otevřenou záložku.

## Zvažované varianty

| Varianta | Pro | Proti |
|---|---|---|
| A. Příznak „čeká oprava“ + výjimky ve funkcích | Čte se přímočaře. | Hodnocení opravy musí vynechat posun aktivity. „Další dávka“ po přepnutí jazyka potřebuje další příznak (viz níže). |
| B. Pole v objektu `reviewSession` | „Vrátit“ ho vrací samo. | Mění tvar sezení, hrozí únik do `hiragana-review-session`, rozbije testy celého objektu. |
| **C. Druhý čas `reviewSummaryAt`: od kdy se měří pauza při opuštění shrnutí** | Jedna proměnná řeší opravu i obnovu po přepnutí jazyka. Hodnocení se nemění. | Dva časy, je potřeba vysvětlit, který kdy platí. |

## Zvolené řešení

Varianta C. Oprava a obnovené shrnutí mají stejný problém: **pro otevřenou kartu platí jiný začátek
pauzy než pro opuštění shrnutí.**

| Situace | Karta na obrazovce (`reviewActiveAt`) | Opuštění, „Další dávka“, „Vrátit“ (`reviewSummaryAt ?? reviewActiveAt`) |
|---|---|---|
| Běžné sezení | poslední aktivita | totéž, `reviewSummaryAt` je `null` |
| Oprava po pauze | okamžik „Vrátit“ (bod 6) | původní poslední aktivita, tedy pauza už uplynula (body 4, 5) |
| Shrnutí obnovené po přepnutí jazyka | okamžik obnovení | `started` (bod 12), neznámý → okamžik obnovení |

**Jak se pozná čekající oprava:** `reviewSummaryAt !== null` a sezení není `closed`. Zvláštní příznak
není potřeba a žádná funkce se na opravu výslovně neptá.

**Kdy se `reviewSummaryAt` nastaví:**

- „Vrátit“ z uzavřeného sezení po pauze, pokud vrácené sezení není prázdné. Opakované „Vrátit“ nese
  původní čas dál (bod 3).
- Obnova uzavřeného sezení po přepnutí jazyka (na `started`).

**Kdy se ruší (`null`):**

- `buildFlashcardDeck` mimo `summaryOnly`: jiný panel, druhý čip, „Další dávka“.
- Skutečné ukončení sezení v `endReviewSessionAfterPause`, tedy i vypršení opravy po 2 hodinách.
- „Vrátit“, které není opravou, a obnova rozpracovaného sezení.

**Hodnocení opravy ho neruší.** Shrnutí se po něm znovu ukáže a „Další dávka“ i další „Vrátit“ se
musí řídit původním časem.

Proč nestačí `reviewActiveAt` nastavit po přepnutí jazyka na `started`: sezení od 8:00, přepnutí
v 9:30, „Další dávka“ v 9:59 projde, ale hodnocení v 10:01 by začalo nové sezení a řádek by zmizel.
S variantou C se po „Další dávka“ měří od obnovení, přesně jako dnes.

### Stav × událost

Stavy:

- **R** rozpracované sezení (i prázdné)
- **S** zobrazené shrnutí
- **O** karta čeká na opravu
- **J** shrnutí obnovené po přepnutí jazyka

„Po pauze“ znamená 2 hodiny od času v tabulce výše pro daný sloupec. Každá buňka popisuje chování po
pauze; bez pauzy platí dnešní chování.

| Událost (funkce) | R | S | O | J |
|---|---|---|---|---|
| Příchod, druhý čip (`buildFlashcardDeck`) | prázdné | prázdné (i bez pauzy) | prázdné vždy | prázdné (i bez pauzy) |
| „Další dávka“ (`keepSession`) | nenastane | prázdné | nenastane; po opravě je stav S → prázdné | prázdné od 2 h po `started` |
| Vykreslení obnoveného shrnutí (`summaryOnly`) | nenastane | nenastane | nenastane | **nevyhodnocuje se** |
| Hodnocení (`answerFlashcard`) | první v novém sezení | nenastane, není karta | do 2 h od „Vrátit“ oprava → S; potom první v novém | nenastane |
| „Vrátit“ (`undoFlashcardRating`) | data a karta zpět, sezení prázdné | → O; jediné hodnocení → prázdné R | nenastane, snímek je spotřebovaný | nenastane, snímek není |
| Odmítnuté „Vrátit“, klik na otevřenou záložku nebo čip (`refreshOpenDeck`) | prázdné, řádek zmizí | beze změny | do 2 h beze změny, potom jako R | beze změny |
| Tik, návrat do appky (`refreshDueOnTick`) | prázdné, řádek zmizí | beze změny | do 2 h beze změny, potom jako R | beze změny |
| Přepnutí jazyka (`saveReviewSessionForReload`) | neuloží se | uloží se → J | neuloží se | uloží se → J |

Přechod S → O po „Vrátit“ před pauzou nenastane: sezení jen pokračuje jako R.
Když tik ukončí R, sezení je prázdné a neuzavřené, takže ho „Vrátit“ nezamění se shrnutím (bod 19).

## Dopad na kód

### `app.js`

1. **Stav** za `let reviewActiveAt`:

   ```js
   // Where the pause is measured from when a summary is left ("Další dávka", a new arrival,
   // a language switch) or undone, if that isn't reviewActiveAt; null = it is. Set for a card
   // taken back from a summary after a pause (the old session's last activity, so correcting
   // the rating doesn't prolong it) and for a summary restored after a language switch (its
   // start). Memory only, never stored.
   let reviewSummaryAt = null;
   ```

   Upravit komentář u `reviewActiveAt`: po „Vrátit“ ze shrnutí platí jen pro otevřenou kartu.
   Upravit i komentář nad `reviewSession` („All of that only without a pause“).

2. **`endReviewSessionAfterPause`** dostane výchozí parametr a při ukončení zruší druhý čas:

   ```js
   function endReviewSessionAfterPause(since = reviewActiveAt) {
     if (!reviewPauseElapsed(since, Date.now())) return false;
     reviewSession = emptyReviewSession();
     reviewSummaryAt = null;
     return true;
   }
   ```

3. **Nový `dropPausedReviewSession`** hned za ní, společný pro tik a opětovný klik:

   ```js
   // An unfinished session after a pause: only its line goes; the card and a shown summary stay.
   function dropPausedReviewSession() {
     if (!reviewSession.closed && endReviewSessionAfterPause()) renderReviewSessionLine();
   }
   ```

4. **`buildFlashcardDeck`**: první řádek nahradit. Bez výjimky pro `summaryOnly` by se obnovené
   shrnutí starší než 2 hodiny hned vymazalo.

   ```js
   if (!summaryOnly) {
     endReviewSessionAfterPause(reviewSummaryAt ?? reviewActiveAt);
     reviewSummaryAt = null;
   }
   ```

5. **`undoFlashcardRating`**, blok `undo.mode === "review"`. `fromSummary` a `since` se musí přečíst
   před ukončením sezení:

   ```js
   const fromSummary = reviewSession.closed;
   const since = reviewSummaryAt ?? reviewActiveAt;
   const paused = endReviewSessionAfterPause(since);
   // After a pause an unfinished session stays ended; a shown summary goes back one rating.
   if (fromSummary || !paused) reviewSession = undo.session;
   const correcting = fromSummary && paused && undo.session.right + undo.session.wrong > 0;
   reviewSummaryAt = correcting ? since : null;
   reviewActiveAt = Date.now();
   ```

6. **`refreshOpenDeck`**, větev s kartou: `dropPausedReviewSession();` a pak `refreshDueCount();`.
   Prázdná větev se nemění. Upravit komentář („keeps the deck and the session“).

7. **`refreshDueOnTick`**: první řádek nahradit voláním `dropPausedReviewSession();`.

8. **`saveReviewSessionForReload`**: první řádek
   `if (!reviewSession.closed) endReviewSessionAfterPause(reviewSummaryAt ?? reviewActiveAt);`.

9. **`restoreReviewSession`**: za `reviewActiveAt = Date.now();` přidat
   `reviewSummaryAt = saved.closed ? saved.started : null;`. Musí být před `buildFlashcardDeck`.

Beze změny zůstávají `answerFlashcard`, `renderReviewSummary`, `recordReviewAnswer`,
`continuesReviewSession`, `reviewPauseElapsed`, `serializeReviewSession`, `parseReviewSession`
a `restoresReviewSummary`. Objekt sezení se dál jen nahrazuje.

### `tests/flashcard-review-flow.test.js`

Falešný DOM ani `makeApp` se nemění: nový stav i helper leží v bloku Kartiček, který se vytahuje celý.

**Upravit dva testy, které hlídají zrušené chování:**

- „Vrátit po pauze… i ze shrnutí (AC12)“ (ř. 1631): ponechat jen případy s 3 slovy, z názvu vypustit
  shrnutí a přidat variantu s klikem na aktivní čip (bod 19).
- „přepnutí jazyka po pauze: sezení ani shrnutí se neuloží (AC16)“ (ř. 1696): ponechat jen
  rozpracované sezení (bod 15).

**Nové testy** v části `// --- Shrnutí po pauze (docs/specs/shrnuti-po-pauze-zustane.md) ---`.
Pomocníci:

- `summaryAfterPause()`: 2 splatná slova a 1 navíc, ✗ v 8:00, ✓ v 8:15, hodiny na 18:00, panel
  `flashcards` má třídu `active`.
- Hodnocení opravy kliká přímo na ✓/✗. `rate()` by už otočenou kartu otočil zpět.
- `switchLanguage(app, { onFlashcards })`: `save` → `reloaded` → `take` → `restore(saved, false)` →
  `build` → `restore(saved, true)`, stejně jako konec `app.js`. Mimo Kartičky skončí po prvním `restore`.

| Test | Body |
|---|---|
| Vrátit ze shrnutí v 18:00, bez tiku i po něm: data zpět, sezení před hodnocením, řádek 8:00 | 1 |
| Oprava v 18:01 → shrnutí se stejným N a řádkem 8:00; třikrát za sebou | 2, 3 |
| Po opravě „Další dávka“ → prázdné sezení, první hodnocení ukáže nový čas | 4 |
| Neohodnocená oprava a odchod: `build()`, druhý čip tam a zpět, `save()` (nic neuloží) | 5 |
| 2 h − 1 ms a přesně 2 h od Vrátit; bez obnovy, s tikem, s klikem; karta zůstane otočená | 6, 17 |
| Po vypršení opravy a novém hodnocení „Další dávka“ pokračuje v novém sezení | 6 |
| Shrnutí s jediným hodnocením → prázdné sezení, další hodnocení má nový čas | 7 |
| Odmítnuté Vrátit po pauze: shrnutí, řádek i hláška zůstanou | 8 |
| Přepnutí jazyka třikrát po dalších pauzách: počty, oba seznamy, počty chyb a řádek stejné, pak „Další dávka“ od nuly | 9, 10, 11 |
| „Další dávka“ po obnově 2 h − 1 ms a přesně 2 h od `started`; bez `started` od obnovení | 12 |
| Obnova v 9:30, „Další dávka“ v 9:59, tik a hodnocení v 10:10 → sezení pokračuje | 12 |
| Včerejší shrnutí po pauze a přepnutí jazyka → prázdné | 13 |
| Přepnutí jazyka z jiného panelu, pak příchod → prázdné, shrnutí skryté | 14 |
| Klik na čip ve shrnutí před pauzou i po ní | 16 |
| Klik na čip u karty po pauze: řádek zmizí, karta, fokus, pořadí a `innerHTML` stejné (vzor testu tiku, ř. 1538), počet obnoven jednou | 18 |
| Shrnutí po tiku přes půlnoc zůstane, „Další dávka“ od nuly | 21 |

Bod 20 kryje dnešní test „Vrátit první hodnocení po pauze“ (ř. 1657).

### `tests/review-session.test.js`

Čisté funkce se nemění. Test přesných polí záznamu (ř. 282) rozšířit o uzavřené sezení (bod 22).

### `tests/tab-navigation-dom.test.js`

Spouští skutečnou `refreshOpenDeck` samostatně, proto potřebuje náhradu
`const dropPausedReviewSession = () => {};`. Bez ní spadnou dva testy opakovaného kliku.

### `CLAUDE.md`

- **Kartičky → Opakování**, odstavec o pauze:
  - pauza ukončí jen rozpracované sezení, zobrazené shrnutí zůstane do opuštění,
  - `reviewSummaryAt`: co znamená, kdy se nastaví a kdy ruší,
  - `dropPausedReviewSession` volá tik i `refreshOpenDeck`,
  - `buildFlashcardDeck({ summaryOnly })` pauzu nevyhodnocuje.
- **„Další dávka“:** po opravě začne od nuly; po přepnutí jazyka se pauza měří od `started`.
- **`refreshOpenDeck`:** u karty navíc skryje neplatný řádek.
- **Vrátit:** větu „po pauze se vrátí jen data a karta a sezení zůstane prázdné“ omezit na
  rozdělaný balíček a doplnit opravu ze shrnutí.
- **sessionStorage:** „po pauze se nezapíše nic“ platí jen pro rozpracované sezení.
- Přidat `shrnuti-po-pauze-zustane.md` do seznamu spec a návrhů a upravit počet testů (dnes 456).

## Změny datového modelu

Žádné. `localStorage`, záloha ani `hiragana-review-session` (`v: 1`, stejná pole) se nemění.
`?v=` a `CACHE_NAME` se nezvedají.

## Plán implementace

1. **Opětovný klik:** `dropPausedReviewSession`, `refreshOpenDeck`, `refreshDueOnTick`, náhrada
   v `tab-navigation-dom.test.js`, testy bodů 16 a 18.
   Hotovo: `node --test` projde.
2. **Vrátit a oprava:** `reviewSummaryAt`, `endReviewSessionAfterPause(since)`,
   `buildFlashcardDeck`, `undoFlashcardRating`, parametr v `saveReviewSessionForReload`, úprava testu
   AC12, testy bodů 1–8, 17, 19 a 21.
   Hotovo: testy projdou a po odebrání `reviewSummaryAt ??` z `buildFlashcardDeck` spadnou testy bodů 4 a 5.
3. **Přepnutí jazyka:** podmínka `closed` v `saveReviewSessionForReload`, `restoreReviewSession`,
   úprava testu AC16, testy bodů 9–15 a 22.
   Hotovo: testy projdou a po odebrání podmínky `summaryOnly` spadne test bodu 9.
4. **`CLAUDE.md`** a kontrola v prohlížeči: shrnutí, Vrátit, oprava, přepnutí jazyka. Pauzu lze
   v konzoli navodit přes `reviewActiveAt -= 3 * 60 * 60 * 1000`; sdílený `let` je tam dostupný.
   Po přepnutí jazyka se měří od `started`, ten takto posunout nejde, hranici kryjí testy.

Všechno patří do jednoho commitu.

## Rizika a co může selhat

- **`summaryOnly` bez výjimky** by obnovené shrnutí hned smazalo. Hlídá test bodu 9, pokud obnova
  proběhne aspoň 2 hodiny po `started`.
- **Pořadí v `undoFlashcardRating`:** `fromSummary` přečtené až po ukončení by bylo vždy `false`.
  Hlídá test bodu 1.
- **Záměna obou časů** v tiku nebo hodnocení by opravu ihned ukončila. Hlídají testy bodů 2 a 6.
- **Oprava předpokládá balíček s jedinou kartou.** Dnes platí: dozrálé karty se do otevřeného
  balíčku nepřidávají. Kdyby se to změnilo, je potřeba opravu omezit na vrácenou kartu.
- **Hodiny posunuté zpět** během opravy: odchod pak nemusí být pauza a sezení bude pokračovat. Odpovídá
  pravidlu ze spec, dopad je jen na shrnutí.

## Odchylky od spec

Od akceptačních kritérií žádné. Dvě upřesnění:

- **Bod 12:** hranice od začátku sezení platí jen pro samotné „Další dávka“. Když projde, další
  hodnocení se měří od obnovení, jako dnes.
- **Bod 18:** odmítnuté „Vrátit“ u rozdělaného balíčku po pauze také hned skryje neplatný řádek,
  protože volá `refreshOpenDeck`.

## Co tento návrh vědomě neřeší

- Vše z části Mimo rozsah ve spec.
- Sezení delší než 2 hodiny se po přepnutí jazyka a „Další dávka“ rozdělí i bez skutečné pauzy
  (přijaté omezení ve spec).
