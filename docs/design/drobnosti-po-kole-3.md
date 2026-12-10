# Návrh: Drobnosti po kole 3

## Co řešíme
Spec `docs/specs/drobnosti-po-kole-3.md` (úkol t-ee3f1a16): (A) svislá mezera mezi 🔊 a „Už znám“
ve `.wod-head`, jen když se „Už znám“ zalomí, (B) právě jedno `refreshDueCount` při opakovaném
kliku na Kartičky, (C) režim Kartiček pro klávesové zkratky z `flashcardMode`, ne z `.chip.active`.

**Uložená data ani závislosti se nemění.** Žádný nový localStorage/sessionStorage klíč, formát
SRS ani zálohy, `data.js` a `i18n.js` beze změny, žádná knihovna. Mění se `style.css`, `app.js`,
tři testy a `CLAUDE.md`.

**Cache-busting:** `?v=N` v `index.html`, `APP_SHELL` ani `CACHE_NAME` se v tomto commitu
**nezvedají** – commity jsou nepushnuté a Konvence v `CLAUDE.md` má přednost před AC20 spec
(zvedne se jednou před pushem).

---

## A. Mezera pod 🔊 jen při zalomení

### Zvažované varianty
| Varianta | Pro | Proti |
|---|---|---|
| `row-gap: 0.6rem` na `.wod-head` | Jeden řádek CSS | Mezera přibude i mezi slovem, romaji, významy a poznámkou (porušuje AC3) |
| Obal `.wod-head-actions` (vlastní flex s `gap: 0.6rem`) kolem 🔊 a „Už znám“ | `row-gap` uvnitř obalu platí jen mezi zalomenými řádky – čisté | Mění markup v `renderWordOfDay` (`app.js`) a selektory `.wod-head > .speak-btn` / `> .wod-known-btn`; zadání chce CSS řešení |
| **Kompenzovaný `margin-top` (zvoleno):** obě tlačítka dostanou `margin-top: 0.6rem`, `.wod-meanings` sníží `margin-bottom` z `1rem` na `0.4rem` | Jen CSS, žádný markup; na jednom řádku výška beze změny, při zalomení přesně 0,6rem | Vazba mezi dvěma pravidly (součet 0,4 + 0,6 = původní 1rem) – musí to říct komentář |

### Zvolené řešení
Ve flex kontejneru se okraje nesčítají do sebe (nekolabují), řádek má výšku podle margin-boxu
nejvyšší položky. Proto:

- **Jeden řádek (🔊 + „Už znám“):** výška řádku = `0.6rem + max(výšky)`, nad ním `.wod-meanings`
  s `0.4rem` → odstup od významů 1rem jako dnes, výška hlavičky beze změny (AC2). Obě tlačítka
  mají stejný horní okraj, takže `align-items: center` je dál zarovná na stejnou osu.
- **Zalomeno:** řádek s 🔊 = `0.6rem + 🔊`, řádek s „Už znám“ = `0.6rem + tlačítko` → mezi nimi
  přesně 0,6rem (AC1, v rozmezí 0,5–0,75rem a shodné s vodorovnou mezerou).
- **Zavedené slovo (jen 🔊):** 0,4 + 0,6 = 1rem jako dnes (AC4). Poznámka `.wod-note` má vlastní
  `margin-top`, tlačítka žádný spodní okraj → odstup poznámky se nemění (AC3).
- `.wod-meanings` se renderuje vždy (`meaningHtml(card, "wod")`) a používá se jen ve `.wod-head`,
  takže snížení jeho spodního okraje nic jiného neovlivní. Barvy se nemění (AC5), šířky taky (AC6).

### Dopad na kód (`style.css`, kolem ř. 992–1026)
```css
/* 0.4rem + the buttons' 0.6rem margin-top = the former 1rem; the margin on
   the buttons is what spaces the known button when it wraps below 🔊. */
.wod-meanings { margin: 0.5rem 0 0.4rem; }

.wod-head > .speak-btn,
.wod-head > .wod-known-btn { margin-top: 0.6rem; }
```
Přidat jako samostatné pravidlo vedle `.wod-head > .speak-btn { flex: 0 0 auto; }`, upravit
komentář nad `.wod-head` (věta o zalamování „Už znám“ + závislost na `.wod-meanings`).

**Ověření:** Browser panel, Slovo dne s nezavedeným slovem (ごめんなさい, 携帯電話, 郵便局),
CS i EN, světlý i tmavý motiv: na 280 px změřit `knownBtn.getBoundingClientRect().top −
speakBtn.getBoundingClientRect().bottom` ≈ 9,6 px (0,6rem); na 360 px a 400 px porovnat
`.wod-head` `offsetHeight` před a po změně (± 1 px); u zavedeného slova (bez „Už znám“) totéž;
na 280 px `document.documentElement.scrollWidth <= innerWidth`.

---

## B. Jedno `refreshDueCount` při opakovaném kliku

### Dnešní stav
`showTab("flashcards")` volá v otevřeném panelu `refreshOpenDeck()` (→ `refreshDueCount()` nebo
`renderFlashcard()`, která ho volá na prvním řádku) a pak na konci znovu `refreshDueCount()`.
Při novém příchodu totéž přes `buildFlashcardDeck()` → `renderFlashcard()`.

### Zvažované varianty
| Varianta | Pro | Proti |
|---|---|---|
| **Konec `showTab`: `if (id !== "flashcards") refreshDueCount();` (zvoleno)** | Jeden řádek; Kartičky si počet obnoví samy v obou větvích (`buildFlashcardDeck` i `refreshOpenDeck`); srovná i dvojí volání při novém příchodu (mimo rozsah, ale bez rizika) | `showTab` spoléhá na to, že obě větve `refreshDueCount` volají – hlídá se testem |
| `refreshOpenDeck` přestane volat `refreshDueCount`, nechá to na volajícím | — | Klik na aktivní čip (nevolá `showTab`) by přestal obnovovat počet (porušuje AC9) |
| Příznak „už obnoveno“ v rámci `showTab` | Obecné | Stav navíc, zbytečně složité pro jeden případ |

### Dopad na kód (`app.js`, `showTab`, ř. ~168–169)
```js
  // Kvíz, Psaní and the word of the day can change what is due. Kartičky refresh
  // the count themselves (buildFlashcardDeck → renderFlashcard, refreshOpenDeck).
  if (id !== "flashcards") refreshDueCount();
```
Chování po kliku na aktivní čip se nemění (handler volá jen `refreshOpenDeck` → jedno volání).
Slovo dne (`renderWordOfDay` + konec `showTab`) zůstává se dvěma voláními – mimo rozsah, neřešíme.

---

## C. Režim Kartiček z `flashcardMode`

### Zvažované varianty
| Varianta | Pro | Proti |
|---|---|---|
| **`keyTargetKind(el, mode)`: čip se najde selektorem `#flashcardModeChips .chip`, aktivní = `chip.dataset.mode === mode`; listener předá `flashcardMode` (zvoleno)** | Stejné porovnání jako v handleru kliku (`chip.dataset.mode === flashcardMode`); funkce zůstává čistá a top-level, režim přichází parametrem | Test musí falešnému čipu dát `dataset.mode` |
| `keyTargetKind` čte globální `flashcardMode` přímo | Bez změny signatury | Závislost na proměnné z uzávěru – porušuje Testovatelnost v `CLAUDE.md` (AC16) |
| Listener po `keyTargetKind` překlasifikuje `activeMode`/`otherMode` sám | `keyTargetKind` beze změny | Dvě místa rozhodování o čipu, logika mimo testovanou funkci |

### Dopad na kód (`app.js`)
- `keyTargetKind(el, mode)` (ř. ~2349): řádky s `.chip.active` / `.chip` nahradit
  ```js
  const chip = el?.closest?.("#flashcardModeChips .chip");
  if (chip) return chip.dataset?.mode === mode ? "activeMode" : "otherMode";
  ```
  Pořadí kontrol zůstává (pole → skrytý panel → ✓/✗ → záložka → 🔊 → čip → control → other),
  takže čip ve skrytém panelu je dál `other`. Komentář nad funkcí: „The active chip is the one
  whose data-mode equals `mode` (pass flashcardMode); the "active" class is only its look.“
- Listener `keydown` (ř. ~2410): `keyTargetKind(e.target, flashcardMode)`.
- `setFlashcardMode` a handler kliku beze změny; třída `active` zůstává jen pro vzhled (AC13).
  `shortcutAction` beze změny.

---

## Úpravy testů

1. **`tests/keyboard-shortcuts.test.js`**
   - Helper `el(...)`: `closest` vrací objekt s `dataset` (např. `{ dataset: { mode } }`), přidat
     variantu čipu `chip(mode, ...extraMatches)`, která odpovídá na `#flashcardModeChips .chip`.
   - Test AC23 (ř. 187–199): volat `keyTargetKind(chip("review"), "review")` → `activeMode`,
     `keyTargetKind(chip("all"), "review")` → `otherMode`; skrytý panel s čipem → `other`.
     Ostatní volání bez druhého argumentu fungují dál (mode `undefined` se týká jen čipu).
   - **Nový test AC14:** rozejití – čip, který odpovídá i na `.chip.active`, ale `data-mode="all"`
     při režimu `review` → `otherMode`; čip bez třídy `active` s `data-mode="review"` → `activeMode`.
2. **`tests/keyboard-listener.test.js`**
   - `target(kind)`: přidat `dataset: { mode: kind === "activeMode" ? "review" : "all" }`;
     `setup()` dostane parametr `mode = "review"` a do `env` přidat `flashcardMode: mode`
     (blok se spouští přes `new Function` a `flashcardMode` je v něm volná proměnná).
   - Mock `otherMode` (ř. 32) se zjednoduší na `/flashcardModeChips/` (selektor už `.active`
     neobsahuje).
   - **Nový test:** `setup({ mode: "all", revealed: true })` + mezerník na čipu s `data-mode="all"`
     → otočí kartu (dokazuje, že listener předává `flashcardMode`, ne konstantu).
3. **`tests/tab-navigation-dom.test.js`**
   - Stub `refreshOpenDeck` nahradit **skutečnou** funkcí (`fnSrc("refreshOpenDeck")` do `eval`)
     se stuby `let flashcardOrder = [0]` (ovladatelné přes `env`) a `renderFlashcard`, který stejně
     jako skutečný volá `refreshDueCount()` a počítá `calls.flashcardsRefresh`/render. Stub
     `buildFlashcardDeck` volá `renderFlashcard()` (jako skutečný). `calls.flashcardsRefresh`
     se počítá v obalu nebo podle větve.
   - Test AC15/AC19 (ř. 289–305): aserce `dueRefresh - due === 2` platí dál pro dva opakované
     kliky, ale teď je to jedno volání na klik; doplnit po každém kliku samostatně `=== 1`
     (AC7), totéž s prázdným balíčkem (`flashcardOrder = []`, AC8) a nový příchod z Kvízu
     `=== 1` (AC11).
   - Test U3 (ř. 314–322) beze změny (AC10).
4. **`tests/flashcard-review-flow.test.js`** (skutečný blok Kartiček včetně handleru čipů)
   - Počítat volání `document.querySelector('.tab-btn[data-group="flashcards"]')` – volá ho jen
     `refreshDueCount`. **Nový test AC9:** klik na aktivní čip (`chips[0]` v režimu review) se
     zobrazenou kartou i v prázdném stavu se shrnutím → přesně 1 volání, `order`/`session`
     beze změny.
   - **Pojistka:** krátká kontrola zdroje, že `renderFlashcard` volá `refreshDueCount()`
     a `buildFlashcardDeck` volá `renderFlashcard()` (na tom stojí vynechání v `showTab`).

## Úprava `CLAUDE.md`
- Učení a pokrok → Kartičky: „`refreshDueCount` běží v `showTab` …“ doplnit „(u Kartiček jen
  přes `buildFlashcardDeck` / `refreshOpenDeck`, jednou na klik)“.
- Klávesové zkratky: „Aktivní čip režimu (`activeMode`) …“ doplnit, že aktivní čip určuje
  `keyTargetKind(el, mode)` podle `data-mode === flashcardMode`; třída `.chip.active` je jen vzhled.
- Vzhled: jedna věta, že mezeru mezi 🔊 a zalomeným „Už znám“ dělá jejich `margin-top`
  kompenzovaný spodním okrajem `.wod-meanings`.

## Plán implementace
1. **C – `keyTargetKind` + listener** a úpravy `keyboard-shortcuts` / `keyboard-listener` testů
   (vč. AC14). Hotovo: `node --test tests/keyboard-shortcuts.test.js tests/keyboard-listener.test.js` projde.
2. **B – `showTab`** + úpravy `tab-navigation-dom` a nový test v `flashcard-review-flow`.
   Hotovo: oba soubory projdou, AC7–AC9 a AC11 mají vlastní aserce s počtem 1.
3. **A – `style.css`** (dvě pravidla + komentář). Hotovo: ruční měření v Browser panelu podle
   „Ověření“ výše (280/360/400 px, CS/EN, světlý/tmavý, zavedené i nezavedené slovo); při
   ověřování odregistrovat service worker, protože `?v=` se nezvedá.
4. **AC17 ručně:** Kartičky, Opakování i Všechny karty – mezerník na aktivním čipu otočí kartu,
   na neaktivním přepne režim, šipky na neaktivním nehodnotí.
5. `CLAUDE.md` (body výše, vč. počtu testů v Ověřování), `node --test` celé (AC18), reviewer,
   commit. `?v=`/`CACHE_NAME` ne.

## Rizika a co může selhat
- **A:** Někdo později změní `margin-bottom` u `.wod-meanings` nebo vloží prvek mezi významy
  a 🔊 a rozbije součet – proto komentář u obou pravidel. Výchozí `margin` tlačítek v Safari je
  v appce už vynulovaný/nepoužívaný; ověřit, že `margin-top` nepřepíše jiné pravidlo s vyšší
  specificitou (`.secondary-btn` okraj nemá).
- **B:** Pokud budoucí změna vyřadí `refreshDueCount` z `renderFlashcard`, odznak se v Kartičkách
  přestane obnovovat – hlídá pojistka v testu.
- **C:** Pokud by `data-mode` na čipu chybělo nebo se lišilo od hodnot `flashcardMode`, oba čipy
  budou `otherMode` (klávesa i klik se ale shodnou – oba porovnávají totéž).

## Co tento návrh vědomě neřeší
- Dvojí `refreshDueCount` při příchodu do Slova dne.
- Riziko `min-width: 0` u dlouhého nezalomitelného slova, velikost 🔊, umístění „Už znám“.
- Ukládání režimu Kartiček do storage.
- Zvednutí `?v=` a `CACHE_NAME` (až před pushem).
