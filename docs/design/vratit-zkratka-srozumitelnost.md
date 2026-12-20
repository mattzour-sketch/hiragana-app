# Návrh: Vrátit – zkratka, fokus a srozumitelnost

## Co řešíme

Spec `docs/specs/vratit-zkratka-srozumitelnost.md` (backlog t-0f41a795). „Vrátit“ dostane zkratku
Ctrl/⌘+Z v Kartičkách i ve Slově dne. Po vrácení zůstane fokus na kartě nebo na slově.
Hláška po ✗ přestane znít jako popis tlačítka. Když se vrácení odmítne, appka to řekne.

Navazuje na `docs/design/uz-znam-vratit.md` (snímky `flashcardUndo` / `wodUndo`, `undoStoredStep`),
`docs/design/zkratky-karticky-fokus.md` a `docs/design/karticky-zkratky-soucast-karty.md`
(`keyTargetKind`, `shortcutAction`, listener `keydown`). Vychází z kódu po commitu 654d2eb.

## Rozhodnutí po user-advocate

- **Bez Backspace.** Zkratka je jen Ctrl/⌘+Z. Backspace leží vedle Enteru, kterým se otáčí karta,
  a stisk omylem by tiše vrátil hodnocení. `shortcutAction` Backspace nijak nezkoumá (chová se jako
  dřív), `aria-keyshortcuts="Control+Z Meta+Z"`. Body níže jsou podle toho upravené; testy
  ověřují, že Backspace (i s modifikátory) nevrací.
- **Text** `common.undoFailed`: CS „Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.“,
  EN „Can't undo, the word changed meanwhile. The current state stands.“
- Riziko „nelatinková rozložení“ (Ctrl+Z dává `e.key` „я“) už nemá záložní Backspace. Přijato,
  appka cílí na CS/EN a tlačítko Vrátit funguje vždy.

## Zvažované varianty

### 1. Kde rozhodovat o zkratce

| Varianta | Pro | Proti |
|---|---|---|
| **A. Rozšířit `shortcutAction`**: kontrola Ctrl/⌘+Z jako lokální konstanta uvnitř funkce, nová akce `undo`, v `ctx` nové `undoAvailable` | Jedno čisté místo pro všechny zkratky. Test `keyboard-shortcuts.test.js` funkci vytahuje dál beze změny extrakce. Listener jen klikne na existující tlačítko, stejně jako u ✓/✗. | `shortcutAction` je o kus delší a výjimka z pravidla Ctrl/Alt/Meta musí stát před ním (pořadí podmínek je důležité). |
| B. Samostatná top-level funkce `undoShortcutKey(e)` | Kontrola klávesy jde testovat zvlášť | Test by musel extrahovat další funkci a listener volat dvě rozhodovací funkce. Pravidlo „rozhoduje čistá `shortcutAction`“ z CLAUDE.md by se rozpadlo. |
| C. Vlastní listener `keydown` jen pro Vrátit | Nezasahuje do stávající logiky zkratek | Dva listenery se stejnými výjimkami (pole, `e.repeat`, `defaultPrevented`) by se časem rozešly. Nedá se ověřit pořadí vůči „Dál“. |

**Volba A.** Obětujeme samostatnou testovatelnost kontroly klávesy. Kontrolu ale stejně plně
pokryjí testy `shortcutAction`.

### 2. Jak dát kartě fokus

| Varianta | Pro | Proti |
|---|---|---|
| **A. Statické `tabindex="-1"` na `#flashcard` v `index.html`** | Jednoduché, viditelné v HTML, test na markup. Karta nejde do pořadí Tabu (nepřibude zastávka), ale `focus()` na ni jde. Tab z ní pokračuje na další prvek za ní. | Klik myší na kartu jí teď dá fokus (dřív `<body>`). Rámeček se po kliknutí neukáže (`:focus-visible`). Listener ale nesmí kartu po mezerníku `blur()`nout. |
| B. `tabindex` přidávat jen při vrácení a na `blur` ho odebírat | Klik myší nic nemění | Stav navíc, listener `blur`, větší prostor pro chyby. |
| C. `tabindex="0"` / `role="button"` | Karta je běžná zastávka Tabu | Porušuje bod 19 (karta se nesmí stát „tlačítkem“) a mění pořadí Tabu pro všechny. |

**Volba A.**

### 3. Kam dát fokus ve Slově dne

| Varianta | Pro | Proti |
|---|---|---|
| `.wod-head` s `tabindex="-1"` | Celá hlavička slova | `.wod-head` si přepisuje `--accent` na `--on-band` (světlá). Rámeček `:focus-visible` se kreslí **vně** pruhu na světlém pozadí stránky a ve světlém motivu by skoro nebyl vidět. Vyžadoval by vlastní CSS výjimku. |
| **`.wod-word` s `tabindex="-1"`** | Rámeček je uvnitř indigového pruhu, světlý `--accent` je tam kontrastní. Čtečka přečte samotné slovo. Další Tab jde na 🔊 slova, tedy první ovládací prvek hlavičky (bod 20). | Fokus je na slově, ne na celé hlavičce. Spec to připouští („na obnoveném slově“). |

**Volba `.wod-word`.**

### 4. Jak dostat hlášku `common.undoFailed` na obrazovku

- Kartičky: `setSrsHint(t("common.undoFailed"))` **po** `refreshOpenDeck()`. Funkce
  `renderFlashcard`, `refreshOpenDeck` ani `refreshDueOnTick` do `#srsHint` nesahají, takže
  hláška vydrží stejně jako dnešní potvrzení hodnocení. Smaže ji `buildFlashcardDeck`
  (`setSrsHint("")`) nebo další hodnocení. Tlačítko se neukáže, protože `flashcardUndo` je `null`.
- Slovo dne: nový klíč v parametru `renderWordOfDay(after)`: `{ undoFailed: true }`, stejný
  mechanismus jako `learned` / `knownCard` („platí jen pro tento render“). Další render bez
  parametru ji smaže, takže bod 26 je splněný bez dalšího stavu. Alternativa s modulovou
  proměnnou `wodUndoFailed` by vyžadovala ruční mazání a nic by nepřinesla.

## Zvolené řešení

1. **`shortcutAction`**: na začátku se odmítne `e.repeat` a `field`. Pak přijde kontrola klávesy
   Vrátit, ještě **před** obecným odmítnutím Ctrl/Alt/Meta:
   - ~~Backspace~~ (vypuštěno po user-advocate, Backspace se nezkoumá);
   - Z: `e.key === "z" || e.key === "Z"` (podle **`e.key`**, ne `e.code`), přesně jeden
     z `ctrlKey` / `metaKey` (`e.ctrlKey !== e.metaKey`), bez `altKey` (AltGr = Ctrl+Alt) a bez
     `shiftKey` (Ctrl+Shift+Z = Znovu). „Z“ velké pokrývá Caps Lock.
   - Když je to klávesa Vrátit: `{ action: "undo" }` jen pro `ctx.panel` ∈ {`flashcards`,
     `wordOfDay`} a `ctx.undoAvailable`, jinak `null`. Klávesa se pak nepotlačí (bod 8) a dál se
     nevyhodnocuje (Ctrl+Z dnes nic nedělá, takže `null` je beze změny).
   - Cíl (`target`) se pro Vrátit kromě `field` nezkoumá: platí na `<body>`, kartě, ✓/✗,
     záložce, čipech, Předchozí/Další i na samotném Vrátit (bod 7).
   - Zbytek funkce (Kartičky, Kvíz) se nemění.
2. **`keyTargetKind` se nemění.** Karta s fokusem je dál `other` (není `button, a, summary`),
   takže mezerník/Enter na ní otočí a šipky hodnotí. To je přesně bod 16.
3. **Listener `keydown`** (blok „Keyboard shortcuts“):
   - aktivní panely rozšíří o `wordOfDay`;
   - spočítá `undoBtn`: v Kartičkách `flashcardUndoBtn`, pokud není `hidden`, ve Slově dne
     `wodContentEl.querySelector(".undo-btn")`, jinak `null`; do `ctx` jde
     `undoAvailable: Boolean(undoBtn)`;
   - akce `undo`: `e.preventDefault()` a `undoBtn.click()`. Klik projde stejnou cestou jako
     klepnutí: ve Slově dne delegovaný listener s ochranou `WOD_NEXT_GUARD_MS` (bod 10),
     v Kartičkách `undoFlashcardRating`, který zruší i rozjetou výměnu karty. Bez `blur()`, fokus
     nastaví handler vrácení;
   - `blur()` u `flip` / `none` jen když `e.target !== flashcardEl`. Jinak by mezerník na kartě
     s fokusem fokus shodil na `<body>` a Tab by začínal znovu (bod 16, 17). Upravit i komentář
     „Blurring <body> or the card is a no-op“.
4. **Fokus v Kartičkách** (`undoFlashcardRating`):
   - úspěch: po `renderFlashcard()` zavolat `flashcardEl.focus({ preventScroll: true })`;
   - odmítnutí: `refreshOpenDeck()`, `setSrsHint(t("common.undoFailed"))`, pak
     `flashcardOrder.length > 0 ? flashcardEl.focus({ preventScroll: true }) : flashcardUndoBtn.blur()`.
     `blur()` na prvku bez fokusu nic neudělá. V prázdném stavu tak fokus nezůstane na skrytém
     tlačítku (bod 21). Starší prohlížeče fokus na `display: none` prvku nechávaly a mezerník by
     ho při keyup mohl stisknout.
   - `preventScroll: true`: na mobilu by `focus()` mohl stránku posunout tak, aby byla vidět celá
     karta, a řádek s hláškou by odjel. Dnes se po vrácení nic neposouvá a necháváme to tak.
5. **Fokus ve Slově dne**: větev `action === "undo"` v delegovaném listeneru:
   ```js
   const undo = wodUndo;
   wodUndo = null;
   if (!undo) { renderWordOfDay(); return; }            // stale tap, as today
   const done = undoStoredStep(undo);
   if (done && undo.wod) saveWordOfDayState(undo.wod);
   renderWordOfDay(done ? {} : { undoFailed: true });
   wodContentEl.querySelector(done ? ".wod-word" : ".wod-undo-failed")?.focus({ preventScroll: true });
   ```
   Při úspěchu jde fokus na slovo (bod 20), při odmítnutí na hlášku: ta je ve slovu i v prázdném
   stavu a čtečka ji tak přečte, i když nová `aria-live` nevzniká. Na „Už znám“ ani „Naučeno“
   fokus nikdy nejde.
6. **Texty**: `fc.answeredNo` CS „✗ ${word} — příští opakování za ${time}“, EN
   „✗ ${word} — next review in ${time}“. Nový `common.undoFailed` CS „Nejde vrátit, slovo se
   mezitím změnilo. Platí aktuální stav.“, EN „Can't undo, the word changed meanwhile. The current
   state stands.“
7. **`aria-keyshortcuts="Control+Z Meta+Z"`** na `#flashcardUndo` (statické HTML) a na
   `.undo-btn` v šabloně `renderWordOfDay`.

## Dopad na kód

- `app.js`
  - `shortcutAction`: kontrola klávesy Vrátit (lokální `const`), akce `undo`, nové pole
    `ctx.undoAvailable` a `e.shiftKey` v komentáři k tvaru `e`. Komentář nad funkcí doplnit
    o výjimku Ctrl/⌘+Z a o to, proč se bere `e.key`, ne `e.code`.
  - Listener `keydown`: panel `wordOfDay`, `undoBtn` / `undoAvailable`, větev `undo`, podmínka
    `e.target !== flashcardEl` u `blur()`. Hlavičku bloku `// --- Keyboard shortcuts (Kartičky,
    Kvíz) ---` **neměnit**: podle ní blok vytahuje `tests/keyboard-listener.test.js`. Obsah
    rozšířit jen v komentáři pod ní.
  - `undoFlashcardRating`: hláška a fokus (viz výše), komentář nad funkcí.
  - `renderWordOfDay`: parametr `after.undoFailed`. `knownHtml` přejmenovat na `noteHtml`,
    aby nesl poznámku „Už znám“ i hlášku
    `<p class="wod-known-note wod-undo-failed" tabindex="-1">${t("common.undoFailed")}</p>`.
    Hláška je na stejném místě v obou větvích (slovo i prázdný stav). `.wod-word` dostane
    `tabindex="-1"`, `.undo-btn` dostane `aria-keyshortcuts`. Komentář k `after` doplnit.
    Řádek `if (!after.knownCard) wodUndo = null;` musí zůstat druhý ve funkci, hlídá to
    `uz-znam.test.js`.
  - Delegovaný listener Slova dne, větev `undo` (viz výše). Komentář u `WOD_NEXT_GUARD_MS` se
    nemění, protože zkratka jde přes klik.
- `index.html`: `#flashcard` dostane `tabindex="-1"`, `#flashcardUndo` dostane
  `aria-keyshortcuts="Control+Z Meta+Z"` (za `class`, stejně jako u ✓/✗).
- `i18n.js`: `fc.answeredNo` (CS, EN), nový `common.undoFailed` (CS, EN) vedle `common.undo`.
- `style.css`: `.flashcard` dostane `border-radius: 18px`, aby rámeček `:focus-visible`
  kopíroval zaoblení stěn karty (prvek nemá pozadí, jinak se vzhled nemění). Barvu a tloušťku
  rámečku dává obecné `:focus-visible`, nic dalšího se nepřidává. `.wod-word` je uvnitř pruhu,
  kde je `--accent` světlý, takže rámeček je čitelný v obou motivech. `.wod-undo-failed` používá
  styl `.wod-known-note`, vlastní pravidlo nepotřebuje.
- Žádné nové soubory v kódu. Testy viz plán.

## Změny datového modelu

Žádné. `localStorage`, `sessionStorage`, záloha, `BACKUP_VERSION`, SRS a intervaly se nemění.
Hláška žije jen v DOM (text řádku / jeden render), snímky `flashcardUndo` a `wodUndo` dál jen
v paměti.

## Plán implementace

Po každém kroku musí projít `node --test` a appka jde spustit.

1. **Texty.** `i18n.js`: `fc.answeredNo` CS/EN a nový `common.undoFailed` CS/EN.
   Test do `tests/undo.test.js` nebo `tests/texty-po-ux-kole.test.js`: `fc.answeredNo`
   i `fc.answeredYes` v CS neobsahují `/vrát/i` a v EN `/\bback\b/i` (bod 22, 23).
   `common.undoFailed` přesně podle specu.
   *Hotovo:* `i18n.test.js` (parita CS/EN) a `ui-copy.test.js` projdou.
2. **Logika zkratky.** `shortcutAction` podle bodu 1 řešení. Testy v
   `tests/keyboard-shortcuts.test.js` (ctx `card({ undoAvailable: true })` a nový pomocník
   `wod(...)` s `panel: "wordOfDay"`):
   - Ctrl+`z`, Meta+`z`, Ctrl+`Z` (Caps Lock) → `undo` v obou panelech pro všechny
     cíle kromě `field` (`other`, `rate`, `deckTab`, `cardSpeak`, `activeMode`, `otherMode`,
     `control`);
   - bez `undoAvailable` → `null` (bod 8);
   - Ctrl+Shift+Z, Ctrl+Alt+Z, Backspace (bez i s modifikátory), Ctrl+Meta+Z, samotné `z` → `null`
     (bod 5);
   - QWERTZ: `{ key: "z", code: "KeyY", ctrlKey }` → `undo`, `{ key: "y", code: "KeyZ", ctrlKey }`
     → `null` (bod 4);
   - `field` → `null` (bod 6), `e.repeat` → `null` (bod 9), panely `quiz`, `typing`, `progress`
     s `undoAvailable` → `null` (bod 11);
   - stávající testy Ctrl/Alt/Meta (mezerník, Enter, šipky, číslice) projdou beze změny (bod 12).
   *Hotovo:* testy projdou. Listener se zatím nemění, takže v UI se nic neděje.
3. **Listener.** Úpravy podle bodu 3 řešení. `tests/keyboard-listener.test.js`:
   do `setup` přidat `flashcardUndoBtn` (`btn("undo", { hidden })`) a `wodContentEl`
   (`querySelector` vrací tlačítko „wodUndo“ nebo `null`), volby `undoShown` a `wodUndoShown`.
   Bez nich stávající testy spadnou na `ReferenceError`, protože `ctx` se počítá u každé klávesy.
   Nové testy:
   - Ctrl/⌘+Z v Kartičkách s viditelným Vrátit → klik `undo`, `preventDefault`;
   - totéž ve `wordOfDay` → klik na tlačítko Slova dne;
   - bez Vrátit → žádný klik ani `preventDefault`;
   - `defaultPrevented` → nic;
   - panel `quiz` s Ctrl+Z → nic; Backspace nikde nic;
   - mezerník s `target === flashcardEl` → klik `flip` a karta **není** `blur`nutá;
     s fokusem na ✓/✗ se `blur` dál volá.
   *Hotovo:* testy projdou. V náhledu Ctrl+Z po ✓ vrátí kartu (fokus zatím na `<body>`).
4. **Fokus a hláška v Kartičkách.** `index.html` (`tabindex="-1"`, `aria-keyshortcuts`),
   `style.css` (`border-radius`), `undoFlashcardRating`. Testy:
   - `tests/flashcard-review-flow.test.js`: `makeEl` dostane `focus(opts)` (zapíše
     `doc.activeElement` a `opts`) a `blur()`;
   - po úspěšném vrácení je `activeElement` karta a `preventScroll: true`;
   - po odmítnutí (AC25 test) je text řádku `t("common.undoFailed")`, Vrátit skryté a fokus na
     kartě; v prázdném stavu se volá `flashcardUndoBtn.blur()`;
   - `refreshOpenDeck()` ani `tick()` hlášku nesmažou, `build()` ji smaže;
   - upravit regex statického HTML `#srsHint` (ř. ~953) o `aria-keyshortcuts`;
   - `tests/ux-ui-markup.test.js`: `#flashcard` má `tabindex="-1"` a pořád nemá `role="button"`,
     `#flashcardUndo` má `aria-keyshortcuts="Control+Z Meta+Z"`.
   *Hotovo:* testy projdou a v náhledu platí body 15–18 a 24.
5. **Slovo dne.** `renderWordOfDay` (`undoFailed`, `tabindex` na `.wod-word`,
   `aria-keyshortcuts`) a větev `undo`. Testy:
   - `tests/wod-undo-flow.test.js`: falešný `wodContentEl` dostane `querySelector(sel)`, který
     vrátí prvek s `focus()` zapisujícím `sel`, jen když aktuální `innerHTML` obsahuje danou
     třídu;
   - po úspěchu se fokus volá na `.wod-word`;
   - po odmítnutí obsahuje HTML `t("common.undoFailed")`, `class="wod-known-note wod-undo-failed"`
     a ne `data-action="undo"`, fokus jde na `.wod-undo-failed`. Totéž v prázdném stavu;
   - další render (`next`, `known`, `learn`, `render()`) hlášku smaže;
   - zastaralé klepnutí (`wodUndo === null`) hlášku neukáže.
   - `tests/uz-znam.test.js` (ř. 172, 174): očekávaný markup tlačítka doplnit
     o `aria-keyshortcuts="Control+Z Meta+Z"`.
   - Pravidlo 7: hláška v `innerHTML` je jen `t(...)`, test regexem na šablonu.
   *Hotovo:* testy projdou a v náhledu platí body 3, 10, 20, 25 a 26.
6. **Ruční ověření v Browser panelu** (port 8732, odregistrovat SW nebo hard reload):
   - Kartičky: ✓, pak Ctrl+Z, pak Backspace (nic), pak Ctrl+klávesa Y (nic). Rámeček je na kartě, Tab jde
     dovnitř karty a pak na ✗;
   - klik myší na Vrátit: bez rámečku;
   - Slovo dne: Už znám, počkat 0,7 s, Ctrl+Z. Fokus je na slově, Tab jde na 🔊;
   - simulace odmítnutí: v DevTools přepsat `hiragana-srs[slovo]` a stisknout Vrátit. Ukáže se
     hláška;
   - v obou motivech zkontrolovat rámeček na kartě a na slově v pruhu;
   - na mobilní šířce zkontrolovat, že klepnutí na Vrátit stránku neposune.
7. **CLAUDE.md** (ve stejném commitu jako kód):
   - Klávesové zkratky: „(jen Kartičky a Kvíz)“ → „(Kartičky, Kvíz; Vrátit i Slovo dne)“.
     Odstavec o Vrátit: jen Ctrl/⌘+Z přes `e.key` (QWERTZ), Backspace ne, výjimka z pravidla
     Ctrl/Alt/Meta, ne se Shift/Alt, akce `undo` jen s `ctx.undoAvailable`, listener kliká na
     viditelné tlačítko;
   - Vrátit: větu „Pro zkratky je ‚Vrátit‘ `control`, vlastní zkratku nemá.“ nahradit. Doplnit
     fokus po vrácení (`#flashcard` s `tabindex="-1"`, `.wod-word`, `preventScroll`, listener
     kartu po mezerníku `blur()`ne jen mimo kartu) a hlášku `common.undoFailed` (`setSrsHint`
     po `refreshOpenDeck`, `renderWordOfDay({ undoFailed })`);
   - počet testů v Ověřování podle výstupu `node --test`;
   - seznam `docs/` doplnit o `vratit-zkratka-srozumitelnost.md` (spec i design) a chybějící
     `shrnuti-opravena-slova.md`.
8. **Cache-busting se nezvedá.** `git log origin/main..HEAD` ukazuje nepushnuté commity
   a `index.html` už má `?v=13` (origin `?v=12`), `CACHE_NAME` `hiragana-cache-v14` (origin
   v13). Podle Konvencí se to zvedá jednou před pushem.

## Rizika a co může selhat

- **Klik myší na kartu jí teď dá fokus.** Rámeček se nezobrazí (`:focus-visible`) a klávesy
  fungují stejně (`other`). Ruší se jen to, že mezerník po kliknutí kartu `blur()`nul. To je
  ošetřené podmínkou `e.target !== flashcardEl`. Kdyby se ukázal problém se zvýrazněním textu
  nebo s iOS, záložní plán je varianta 2B (tabindex jen dočasně).
- **Pořadí podmínek v `shortcutAction`.** Kdyby kontrola Vrátit stála za odmítnutím Ctrl/Meta,
  Ctrl+Z by nefungovalo. Kdyby stála před kontrolou `field`, Ctrl+Z v poli by vracel kroky místo úprav textu.
  Obojí pokrývají testy z kroku 2.
- **Nelatinková rozložení** (ruština apod.): `e.key` pro Ctrl+Z je „я“, zkratka nezabere.
  Funguje tlačítko Vrátit. Vědomě přijato, appka cílí na CS/EN.
- **Mac: Ctrl+Z** (bez ⌘) vrátí taky. Nevadí, je to neškodné rozšíření.
- **Test harnessy** (`keyboard-listener`, `flashcard-review-flow`, `wod-undo-flow`) mají falešné
  prvky bez `focus`/`blur`/`querySelector`. Bez jejich rozšíření spadnou i stávající testy.
  Proto je jejich úprava součástí každého kroku.
- **Hláška se zelenou výplní** (`.wod-known-note` má `--correct-bg`) působí jako potvrzení.
  Spec chce „stejný styl jako poznámka“. Kdyby to Martin vnímal jako matoucí, stačí jedno
  CSS pravidlo `.wod-undo-failed` s neutrálním pozadím, bez dopadu na logiku.
- `focus({ preventScroll: true })`: když je karta mimo obrazovku (desktop, odscrollováno)
  a uživatel vrací klávesnicí, fokus ji do zorného pole nepřinese. Klávesy přesto fungují.

## Co tento návrh vědomě neřeší

- Zkratky pro další akce ve Slově dne, „Znovu“ (Ctrl+Y, Ctrl+Shift+Z), víc kroků zpět, vrácení
  v Kvízu a Psaní.
- Nápovědu ke zkratkám v UI (jen `aria-keyshortcuts`) a nové `aria-live`.
- Hlídání změn z jiné záložky (událost `storage`).
- Přejmenování a nový vzhled tlačítka Vrátit.
- Úpravu barvy hlášky odmítnutí (viz Rizika).
- Jakoukoli změnu uložených dat, zálohy nebo závislostí.
