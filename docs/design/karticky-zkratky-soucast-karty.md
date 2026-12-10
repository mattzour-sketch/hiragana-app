# Návrh: Zkratky v Kartičkách – 🔊 a přepínač režimu jako součást karty

## Co řešíme

Spec `docs/specs/karticky-zkratky-soucast-karty.md` (úkol t-c699a9c7, navazuje na
`zkratky-karticky-fokus.md` / commit 1ee6751): šipky mají hodnotit i s fokusem na 🔊 karty a na
aktivním čipu režimu, mezerník/Enter na **aktivním** čipu má otočit kartu místo přestavění balíčku,
a opakovaný klik na otevřenou záložku Kartičky nebo na aktivní čip nesmí vynulovat sezení.

## Výchozí stav (ověřeno v kódu)

- `app.js` blok `// --- Keyboard shortcuts (Kartičky, Kvíz) ---` (ř. ~2244–2321):
  `keyTargetKind(el)` vrací `field` / `other` (skrytý panel) / `rate` / `deckTab` / `control` /
  `other`. `shortcutAction` pro `control` vrací vždy `null` → 🔊 karty (`.fc-word-speak`) i oba čipy
  `#flashcardModeChips .chip` (jsou to `<button>`) jsou dnes `control`.
- Listener `keydown` při akci `flip`/`none` dělá `preventDefault()` + `e.target.blur()` → keyup
  mezerníku míří na `body`, prvek se nativně neaktivuje. Tenhle mechanismus stačí i pro aktivní čip.
- `showTab(id)` (ř. 117) už počítá `leaving = document.querySelector(".tab-panel.active")?.id`
  **před** přepnutím tříd; na ř. 155 ale volá `buildFlashcardDeck()` bez ohledu na `leaving`.
- Handler čipů (ř. 994–999): `setFlashcardMode(chip.dataset.mode); buildFlashcardDeck();` –
  i pro čip, který už je aktivní. Zdroj pravdy o režimu je `flashcardMode`; třídu `active` na čipech
  s ní synchronizuje jen `setFlashcardMode` (výchozí HTML: `review` aktivní = výchozí `flashcardMode`).
- `refreshDueOnTick()` (ř. 1008) dělá přesně „obnov počty, a je-li otevřený prázdný balíček,
  přerenderuj ho“ – ale leží **za** řádkem `buildFlashcardDeck();`, kterým končí blok, jejž
  `tests/flashcard-review-flow.test.js` vytahuje a spouští. Handler čipu na něj proto odkazovat nemůže.
- Odkaz „Kartičky“ ze Slova dne (`wodContentEl`, akce `review`) volá `setFlashcardMode("review")`
  + `showTab("flashcards")` z jiného panelu → `leaving !== id` → přestavění (AC19 zůstane).
- Po přepnutí jazyka je v HTML aktivní `wordOfDay`, `showTab(returnTab)` tedy přichází z jiného
  panelu → přestavění (AC20 zůstane). Navíc se balíček staví při načtení skriptu.

## Zvažované varianty

### Klávesy (🔊 a čipy)

| Varianta | Pro | Proti |
|---|---|---|
| A. Tři nové druhy cíle v `keyTargetKind`: `cardSpeak`, `activeMode`, `otherMode`; `shortcutAction` je seskupí („jako záložka“ / „šipky hodnotí, mezerník nativně“ / „jako jiné tlačítko“) | Každý prvek jde v testu pojmenovat (AC23 chce rozlišení); listener se nemění; rozhodování zůstává v čisté funkci | Víc řetězců v kontraktu `keyTargetKind` |
| B. Aktivní čip vracet jako `deckTab`, 🔊 a neaktivní čip jako nový `arrowOnly` | Méně druhů | `deckTab` by lhal o prvku (test ani čtenář nerozliší záložku od čipu); rozdíl, proč je čip „aktivní“, by byl schovaný |
| C. Nechat čipy `control` a v click handleru čipu poznat klávesnicový klik (`e.detail === 0`) a otočit kartu | Bez zásahu do `keyTargetKind` | Míchá zkratky do handleru, `detail === 0` má i programový `click()`, šipky neřeší, mimo testovanou čistou funkci (zamítnuto už v předchozím návrhu) |

### Opakovaný klik (záložka, aktivní čip)

| Varianta | Pro | Proti |
|---|---|---|
| D. `showTab`: přestavět jen když `leaving !== "flashcards"`, jinak `refreshOpenDeck()`; handler čipu: je-li `mode === flashcardMode`, jen `refreshOpenDeck()` | Využije už spočtené `leaving`; dvě podmínky po jednom řádku; testovatelné stávajícími DOM harnessy (`tab-navigation-dom`, `flashcard-review-flow`) | Rozhodnutí není v samostatné čisté funkci |
| E. Čistá funkce `shouldRebuildDeck(prevPanel, nextPanel, prevMode, nextMode)` | Testovatelná izolovaně | Funkce na `a !== b \|\| c !== d`; stejně je potřeba ověřit zapojení v `showTab` a handleru, tj. DOM testy navíc – dvojí testování triviality |
| F. Ponechat `buildFlashcardDeck()`, jen ho volat s `keepSession: true` při opakovaném kliku | Jednořádková změna | Karta se vymění, pořadí se znovu zamíchá (Všechny karty), index na 0 – porušuje AC15/AC17 („balíček se nepřestaví“) |

## Zvolené řešení

**A + D.** Klávesy: tři pojmenované druhy cíle, logika v `shortcutAction`, listener beze změny
(jeho `blur()` při `flip`/`none` už zabraňuje nativní aktivaci aktivního čipu, stejně jako u záložky).
Opakovaný klik: dvě strážní podmínky a malý helper `refreshOpenDeck()` uvnitř bloku Kartiček.
Obětujeme samostatnou čistou funkci pro „přestavět?“ (E) – rozhodnutí je tak triviální, že ho
pokryjí DOM testy, které už zapojení `showTab` a čipů spouštějí na skutečném kódu.

### `keyTargetKind(el)` – nové pořadí kontrol

1. `field` – beze změny.
2. `other` pro prvek ve skrytém panelu – beze změny (pokrývá i čipy a 🔊, když Kartičky nejsou
   otevřené; spec „Fokus na čipu režimu, ale aktivní je jiný panel“).
3. `rate` – beze změny.
4. `deckTab` – beze změny.
5. **`cardSpeak`** – `el.closest(".fc-word-speak")`. Jen 🔊 slova; `.fc-example-speak`
   a `.fc-example-reveal` zůstávají `control` (AC5).
6. **`activeMode`** – `el.closest("#flashcardModeChips .chip.active")`.
7. **`otherMode`** – `el.closest("#flashcardModeChips .chip")`.
8. `control`, 9. `other` – beze změny.

Každý selektor je jediný (bez čárky) – falešný prvek v `tests/keyboard-shortcuts.test.js`
porovnává `sel.split(", ")` přesně. Aktivitu čipu bere funkce z DOM třídy `active` (zůstává čistá,
nesahá na `flashcardMode`); třídu drží v souladu `setFlashcardMode`.

### `shortcutAction` – větev `flashcards`

```
if (target === "control" || target === "otherMode") return null;  // neaktivní čip = jiné tlačítko
const tabLike = target === "deckTab" || target === "activeMode";
if (!ctx.cardShown) return flipKey && tabLike ? { action: "none" } : null;
if (flipKey) return target === "cardSpeak" ? null : { action: "flip" };
// šipky beze změny: know/dontKnow jen při ctx.cardRevealed
```

Odchylka od původního návrhu (rozhodnutí po user-advocate): na neaktivním čipu (`otherMode`)
šipky nehodnotí, `otherMode` se chová stejně jako `control`. Druh cíle zůstává samostatný, aby ho
šlo v testu pojmenovat (AC23).

Výsledná tabulka (karta zobrazená; „otočená“ = `cardRevealed`, které už obsahuje
`!flashcardSwapPending` → AC4):

| Cíl | Mezerník/Enter | ← / → neotočená | ← / → otočená | prázdný stav, mezerník/Enter |
|---|---|---|---|---|
| `deckTab`, `activeMode` | `flip` (+ blur) | `null` | `dontKnow`/`know` | `none` (+ blur) |
| `cardSpeak` | `null` (nativně: přehraje) | `null` | `dontKnow`/`know` | `null` |
| `otherMode`, `control` | `null` (nativně: přepne režim / stiskne) | `null` | `null` | `null` |

Kvízová větev se nemění (cíl tam rozhoduje jen `field`). Komentáře nad oběma funkcemi a v listeneru
(„Space/Enter: focus leaves ✓/✗, the Kartičky tab, the active mode chip…“) se doplní.

### Handler čipů režimu

```
chip.addEventListener("click", () => {
  // The active mode again (a click, or a key the shortcut listener let through) only refreshes counts.
  if (chip.dataset.mode === flashcardMode) { refreshOpenDeck(); return; }
  setFlashcardMode(chip.dataset.mode);
  buildFlashcardDeck();
});
```

Porovnává se `flashcardMode` (zdroj pravdy), ne třída. Neaktivní čip: beze změny (AC12, AC18).

### `refreshOpenDeck()` – nový helper v bloku Kartiček

Top-level deklarace hned za `setFlashcardMode` (tj. uvnitř bloku, který testy vytahují):
prázdný balíček → `renderFlashcard()` (ten sám volá `refreshDueCount`, přepočítá „Dávka hotová“ /
„Další dávka“ a vykreslí shrnutí z nezměněného `reviewSession` – AC16), jinak jen
`refreshDueCount()`. Nezobrazenou kartu **nerenderuje** znovu: `renderFlashcard` přepisuje
`innerHTML` zadní strany (zavřela by se glosa, ztratil fokus na 🔊) a během `flashcardSwapPending`
by překreslila kartu mimo animaci. `refreshDueOnTick` se nemění (může volitelně volat
`refreshOpenDeck` – není nutné, nechat beze změny kvůli menšímu diffu).

### `showTab(id)`

ř. 155: `if (id === "flashcards") { if (leaving !== id) buildFlashcardDeck(); else refreshOpenDeck(); }`.
`leaving` se už počítá výš; komentář u bloku „refresh on every visit“ doplnit o „a re-click on the
open Kartičky keeps the deck and its session“. `refreshDueCount()` na konci `showTab` zůstává.

## Dopad na kód

- `app.js`
  - `keyTargetKind` – tři nové větve (viz výše), komentář s výčtem druhů.
  - `shortcutAction` – seskupení cílů, komentář.
  - listener `keydown` – jen komentář (kód beze změny).
  - blok Kartiček – nová `function refreshOpenDeck()`, handler čipů se strážní podmínkou,
    komentář u `setFlashcardMode` („the caller rebuilds the deck“ platí dál) a u `reviewSession`
    („Reset when Kartičky are opened from another panel or the mode changes, kept across
    'Další dávka' and a re-click on the open tab / active mode“).
  - `showTab` – podmínka u `buildFlashcardDeck()`.
- `tests/keyboard-shortcuts.test.js` – nové a upravené testy (viz plán).
- `tests/keyboard-listener.test.js` – falešný cíl `activeMode` (a `cardSpeak`) + testy.
- `tests/flashcard-review-flow.test.js` – upravit test „Další dávka počítá dál, nové otevření režimu
  začne od nuly“ (dnes čeká vynulování po kliku na **aktivní** Opakování – to je přesně chování,
  které spec ruší), přidat testy AC17.
- `tests/tab-navigation-dom.test.js` – do prostředí přidat stub `refreshOpenDeck` (počítadlo),
  jinak `showTab("flashcards")` při opakování skončí `ReferenceError`; nové testy AC15/AC19.
- `CLAUDE.md` – viz plán, krok 5.
- Žádné nové soubory kromě tohoto návrhu. `index.html`, `style.css`, `i18n.js`, `data.js` beze změny.

## Změny datového modelu

**Žádné.** Nemění se žádný klíč ani formát v `localStorage` / `sessionStorage`
(`hiragana-srs`, `hiragana-kana-stats`, `hiragana-activity`, `hiragana-word-of-day`,
`hiragana-subtabs`, …), ani formát zálohy (`BACKUP_VERSION`, `BACKUP_KEYS`). `reviewSession` zůstává
jen v paměti. **Žádná nová závislost** (dál bez npm a buildu). Nepřibývá UI text.

## Plán implementace

1. **`keyTargetKind` + `shortcutAction`** (app.js) a `tests/keyboard-shortcuts.test.js`:
   - `keyTargetKind`: aserce `cardSpeak` pro `el(".fc-word-speak", ".speak-btn", "button")`,
     `activeMode` pro `el("#flashcardModeChips .chip.active", "#flashcardModeChips .chip", "button")`,
     `otherMode` pro `el("#flashcardModeChips .chip", "button")`, `control` pro
     `el(".fc-example-speak", "button")` a `el(".fc-example-reveal", "button")`; ve skrytém panelu
     čip i 🔊 → `other`.
   - `shortcutAction`: maticový test klávesa (mezerník, Enter, ←, →) × cíl (`cardSpeak`,
     `activeMode`, `otherMode`) × stav (prázdný, neotočená, otočená) proti tabulce výše; modifikátory
     a `repeat` → `null` i pro nové cíle; `control` zůstává `null` pro všechno.
   - Do pole cílů v testu prázdného stavu (AC8) přidat nové druhy.
   - Hotovo: `node --test tests/keyboard-shortcuts.test.js` projde.
2. **Listener** – `tests/keyboard-listener.test.js`: falešný `target("activeMode")` (closest vrací
   prvek pro selektor obsahující `flashcardModeChips` s `.active` a pro `button`) a
   `target("cardSpeak")`. Testy: aktivní čip + mezerník/Enter → `preventDefault`, `blurred === 1`,
   klik jen `flip` (AC6, AC7, AC9); prázdný stav → `blurred === 1`, žádný klik (AC11); 🔊 + → na
   otočené kartě → klik `know`, bez blur (AC1); 🔊 + mezerník → `prevented === 0` (AC3); 🔊 + → při
   `swapPending` → nic (AC4). Kód listeneru se nemění, jen komentář.
   Hotovo: soubor projde.
3. **Čipy a `refreshOpenDeck`** (app.js, blok Kartiček) + `tests/flashcard-review-flow.test.js`:
   - Upravit konec testu „Další dávka…“: klik na aktivní Opakování → shrnutí „Hotovo 21: …“ zůstane,
     `session` beze změny; nový režim od nuly ověřit přes `chips[1]` → `chips[0]`.
   - Nový test AC17: ohodnotit 1 kartu z 3, `chips[0].click()` → `order`, `index`, `session`
     beze změny, `flashcardCount` stejné.
   - Nový test AC16 přes `chips[0]` v prázdném stavu: vyčerpat dávku, posunout splatnost (dozrání
     další karty v `store`), klik na aktivní čip → shrnutí zůstane, `flashcardNextBatch` viditelné.
   - Nový test: aktivní „Všechny karty“ → klik → pořadí se nezamíchá (stub `shuffle` vrací kopii –
     ověřit stejnou referenci obsahu / index).
   - Hotovo: soubor projde, „Všechny karty: … Opakování začne znovu od nuly“ beze změny prochází
     (klik na neaktivní čip).
4. **`showTab`** (app.js) + `tests/tab-navigation-dom.test.js`: stub
   `const refreshOpenDeck = () => { calls.flashcardsRefresh++; }`; test: `showTab("flashcards")`
   ze Slova dne → `calls.flashcards === 1`; znovu `showTab("flashcards")` (i klik na
   `group("flashcards")`) → `flashcards` zůstává 1, `flashcardsRefresh === 1`, `dueRefresh` roste
   (AC15); `showTab("quiz")` → `showTab("flashcards")` → `flashcards === 2` (AC19); návrat po
   přepnutí jazyka na `flashcards` → přestavění (AC20). Ověřit, že stávající testy, které volají
   `showTab` pro všechny panely dvakrát, počty `calls.flashcards` nečekají (případně upravit).
   Hotovo: `node --test` celé projde.
5. **CLAUDE.md** (Architektura → Učení a pokrok):
   - „Kartičky → Opakování“: sezení nuluje příchod do panelu z jiného panelu, změna režimu
     a `buildFlashcardDeck()` bez `keepSession`; opakovaný klik na otevřenou záložku / aktivní čip
     balíček nepřestaví, jen `refreshOpenDeck` (počty, prázdný stav).
   - „Klávesové zkratky“: 🔊 karty (`cardSpeak`) – šipky hodnotí, mezerník/Enter nativně (přehraje);
     aktivní čip režimu (`activeMode`) jako záložka (otočí + `blur()`, v prázdném stavu `none`);
     neaktivní čip (`otherMode`) nativně včetně šipek (mezerník/Enter přepne režim, šipky nehodnotí). „Jiné
     tlačítko“ už nezahrnuje 🔊 karty ani čipy režimu.
   - Ověřování: aktualizovat počet testů.
6. **Ruční ověření** v Browser panelu (AC27, ≥ 820 px) podle scénáře ve spec; před tím odregistrovat
   service worker v náhledu. Cache-busting (`?v=`, `CACHE_NAME`) podle Konvencí – jednou před pushem.
7. Commit (jedna logická změna), reviewer.

Po každém kroku 1–4 aplikace běží (kroky jsou nezávislé; krok 3 a 4 mění jen click cesty).

## Rizika a co může selhat

- **Rozjetí třídy `active` a `flashcardMode`.** `keyTargetKind` čte třídu, handler čipu proměnnou.
  Dnes je synchronizuje jedině `setFlashcardMode` a výchozí HTML odpovídá výchozí hodnotě; kdyby
  někdo v budoucnu nastavil `flashcardMode` přímo, aktivní čip by se klávesou mohl „kliknout“.
  Dopad malý (handler by jen obnovil počty nebo přepnul režim jako dnes).
- **Tichý odkaz na funkci mimo extrahovaný blok.** Kdyby handler čipu volal `refreshDueOnTick`
  (definováno za `buildFlashcardDeck();`), `flashcard-review-flow` harness spadne na
  `ReferenceError` – proto nový helper uvnitř bloku.
- **Zastaralý rozpracovaný balíček.** Opakovaný klik už nepřidá do běžící dávky nově dozrálé karty
  ani v režimu Všechny karty znovu nezamíchá – záměr spec (Předpoklady), dozrálé karty nabídne
  prázdný stav / „Další dávka“. Kdo si zvykl „obnovovat“ klikem na záložku, musí odejít z panelu.
- **Fokus po mezerníku na aktivním čipu zmizí na `body`** (stejně jako u záložky po 1ee6751); Tab
  v Chrome/Firefox pokračuje od čipu, Safari od začátku stránky. Připuštěno spec AC5 předchozí spec.
- **🔊 po hodnocení šipkou**: karta se otočí zpět, zadní strana dostane `inert` a prohlížeč fokus
  přesune na `body` – další stisk platí jako fokus mimo ovládání (žádoucí, spec okrajový případ).
- **Stávající testy**: test „Další dávka…“ v `flashcard-review-flow` se musí upravit (jeho poslední
  část testuje rušené chování); `tab-navigation-dom` potřebuje stub `refreshOpenDeck`.
- **Neaktivní čip a šipka**: nehodnotí (rozhodnutí po user-advocate), takže uživatel, který Tabem
  přejde na „Všechny karty“ a zmáčkne →, kartu v Opakování omylem neohodnotí. Cenou je, že na
  neaktivním čipu musí nejdřív kliknout jinam / na kartu.

## Co tento návrh vědomě neřeší

- Šipková navigace mezi čipy (`radiogroup`), `aria-pressed` na čipech, nové zkratky, nápovědu.
- Přesun fokusu na kartu (`tabindex` na `#flashcard`) místo `blur()` – případný samostatný úkol.
- Uchování sezení přes odchod z panelu / reload.
- Sjednocení `refreshDueOnTick` s `refreshOpenDeck` (kosmetický refaktor, není nutný).
- Ostatní záložky a podzáložky (opakovaný klik na ně se nemění).
