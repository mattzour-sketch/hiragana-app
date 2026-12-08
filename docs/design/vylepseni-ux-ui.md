# Návrh: Vylepšení stávajícího UX/UI (U4–U8)

## Co řešíme

Spec: `docs/specs/vylepseni-ux-ui.md` (úkol t-65db9474). Klávesové zkratky v Kartičkách a Kvízu,
rychlé odkazy na sekce v Gramatice a Znacích, kratší úvod Pokroku se sbalitelnými pravidly, 🔊 na
zadní straně kartičky a úpravy textů. Nic z toho nepřidává funkci ani nemění uložená data.

**Shrnutí dopadu (výslovně):**
- **Uložená data: beze změny.** Žádný nový klíč v localStorage/sessionStorage, žádná změna tvaru
  `hiragana-srs`, `-kana-stats`, `-activity`, `-word-of-day`, `-subtabs`; `BACKUP_VERSION` beze
  změny; `data.js` beze změny. Stav `<details>` v Pokroku a pozice po skoku na sekci se nikam neukládají.
- **Závislosti: žádné nové.** Žádná knihovna, žádný build, testy dál přes `node:test`.
- **Verze (F3): nezvedají se.** `git log origin/main..HEAD` ukazuje 5 nepushnutých commitů
  (5efc5d2, 2ce4308, d46f6f8, 6d56ca6, ddcc48f) a `git diff origin/main..HEAD` ukazuje, že
  `?v=12 → 13` v `index.html` i `APP_SHELL` a `CACHE_NAME v13 → v14` v `service-worker.js` už
  v nich zvednuté jsou. Podle Konvencí se verze zvedají jednou před pushem, tj. tahle změna je
  **nezvedá** a `service-worker.js` se nemění. **AC F3 je tím splněné** (zvednuté jednou pro celý
  nepushnutý balík).

## Ověřený stav kódu (na čem plán stojí)

- `app.js` 2203–2210: globální `keydown` na `document` pro „Dál“ (Kvíz/Psaní) – Enter/mezerník,
  ignoruje `e.repeat` a cíle `button, input, select, textarea, a`, volá `preventDefault` jen když
  „Dál“ je vidět. Nová obsluha zkratek se k němu přidá **za něj** a respektuje `e.defaultPrevented`.
  `ignoreHeldKey` (2189) zůstává.
- `app.js` 899–912: klik na `#flashcard` (div bez `tabindex`) – zavře otevřenou glosu, jinak při
  `flashcardSwapPending` nic, jinak otočí, při otočení `setFlashcardRevealed(true)` + `speak`.
- `app.js` 921–952: `answerFlashcard` se sám brání (`!flashcardRevealed || flashcardSwapPending`),
  ✓/✗ jsou `disabled` do odhalení (`setFlashcardRevealed`). `button.click()` na zakázaném tlačítku
  nic nedělá – A4 tak drží dvojí pojistka.
- `app.js` 818–859: zadní strana se staví přes `innerHTML` při každém `renderFlashcard`; listenery
  příkladové věty se vážou na čerstvé uzly a volají `stopPropagation`. Test
  `tests/flashcard-review-flow.test.js` vytahuje celý blok `// --- Flashcards …` až po
  `buildFlashcardDeck();` a falešný `querySelector` vrací `null` – **nový listener 🔊 proto nesmí
  být `querySelector(…).addEventListener` uvnitř `renderFlashcard`**, ale jeden delegovaný listener
  na `flashcardBackEl` mimo render.
- `app.js` 1830–1841: možnosti Kvízu jsou `.option-btn` v `#quizOptions` v pořadí DOM; mřížka
  `grid-template-columns: 1fr 1fr` → pořadí DOM = zleva doprava, shora dolů. `handleAnswer`
  zakáže všechny možnosti, po chybě ukáže „Dál“.
- `app.js` 117–163 `showTab`: žádná práce s `location.hash` (grep `location.hash` = nic). Jazyk
  přepíná `location.reload()` (64) s `hiragana-return-tab`.
- `app.js` 2258 `renderProgress()` se volá jen ze `showTab("progress")` a jednou při startu (2434).
- `style.css` 302–312: `.tabs` na mobilu `position: fixed; bottom: 0`, horní `.topbar` **není**
  sticky (odjede). Od 820 px (430–450) je `.tabs` `position: sticky; top: 0` – výška zhruba
  0,35 rem + 2× 0,6 rem padding + řádek ~1,45 rem ≈ 3 rem. `main` má dole padding 5,5 rem, takže
  obsah nikdy nekončí pod dolní lištou.
- `style.css` 193–220: `.speak-btn` bere barvy z `--bg`, `--border`, `--text`; `.flashcard-back`
  je v „indigovém poli“ (136–151), takže 🔊 na zadní straně se přizpůsobí sám (jako 🔊 věty).
  `.flashcard-back .flashcard-word` má `margin-top: auto` (svislé centrování) – po obalení se
  přesune na obal.
- `style.css` 640: `.chip` je stylovaný pro `<button>` (bez `display`, bez `text-decoration`).
- `style.css` 356: vzor pro pseudo-obsah s prázdným alternativním textem `content: … / ""`.
- `i18n.js`: `common.playWord` existuje (cs 55, en 251); `cat.hiragana` / `cat.katakana` = „Hiragana“
  / „Katakana“ v obou jazycích.

## Zvažované varianty

### Klávesové zkratky

| Varianta | Pro | Proti |
|---|---|---|
| **A. Čistá funkce `shortcutAction(e, target, ctx)` + tenké lepidlo v jednom `keydown`** (zvoleno) | Celá matice pravidel A1–A9 testovatelná bez DOM; akce se spouští `.click()` na existujících prvcích → „totéž co klik“ doslova, včetně glosy, zakázaných tlačítek a `flashcardSwapPending` | Kontext (aktivní panel, stav karty) se musí sestavit v lepidle – kus netestované logiky, ale bez rozhodování |
| B. `keydown` přímo na `#flashcard` s `tabindex="0"` + `role="button"` | Nativní fokus, žádný globální listener | Spec chce zkratky „při fokusu mimo tlačítko“, tedy i na `body`; šipky by po kliknutí na ✓ nefungovaly; přidává fokusovatelný prvek a mění tabulátorové pořadí |
| C. Rozšířit existující listener „Dál“ | Jeden listener | Míchá dva účely, listener nejde testovat; ten blok má vlastní pečlivě vyladěná pravidla (repeat, cíle) |

### Rychlé odkazy na sekce

| Varianta | Pro | Proti |
|---|---|---|
| **A. `<a href="#id" class="chip section-link">` + `preventDefault` + `scrollIntoView`, posun řeší CSS `scroll-margin-top`** (zvoleno) | Sémanticky odkaz, Tab + Enter nativně; hash se nezmění (výchozí akce zrušená); bez JS výšek; `scroll-margin` platí i pro fokus | Odhad výšky sticky lišty na desktopu (konstanta v CSS), při záložním písmu může být těsné – rezerva 1 rem |
| B. Stejné, ale offset počítá JS (`tabsEl.getBoundingClientRect()` a `window.scrollTo`) | Přesné i při jiném písmu | Víc JS, vlastní větvení mobil/desktop podle `getComputedStyle(...).position`; ruční scroll nerespektuje `scroll-margin` při fokusu |
| C. Obyčejná kotva bez JS | Nulový kód | Trvale změní `location.hash` (spec to nechce), zpět v historii by skákalo po sekcích |

### 🔊 na zadní straně

| Varianta | Pro | Proti |
|---|---|---|
| **A. Tlačítko v šabloně zadní strany + jeden delegovaný listener na `flashcardBackEl`** (zvoleno) | Nepadá v testovacím harnessu (žádný `querySelector` v renderu); jeden listener na celý život stránky | Delegace musí sama hlídat `flashcardSwapPending` (během otáčení index už ukazuje na další kartu) |
| B. `querySelector(".fc-word-speak").addEventListener` v `renderFlashcard` jako u věty | Stejný vzor jako 🔊 věty | Rozbije `tests/flashcard-review-flow.test.js` (fake `querySelector` → `null`), nebo vyžaduje podmínku jen kvůli testu |

### Sbalení pravidel v Pokroku při novém otevření (C3)

| Varianta | Pro | Proti |
|---|---|---|
| **A. `renderProgress()` na začátku nastaví `#progressRules.open = false`** (zvoleno) | `renderProgress` běží právě při každém otevření Pokroku; mimo blok Tabs, takže `tests/tab-navigation-dom.test.js` (stubuje `renderProgress`) se nemění | Opětovný klik na už aktivní „Pokrok“ blok taky sbalí – to je „nové otevření“, přijatelné |
| B. Totéž v `showTab` | Explicitní | Sahá do bloku, který vytahuje `tab-navigation-dom.test.js` s falešným DOM; nová závislost na prvku Pokroku v navigaci |

## Zvolené řešení

### A. Klávesové zkratky (U4)

**Čistá funkce na nejvyšší úrovni `app.js`** (deklarace `function`, bez DOM, bez uzávěrů – test ji
vytáhne regexem):

```js
// e: { key, code, repeat, ctrlKey, altKey, metaKey } (a KeyboardEvent fits as is)
// target: "field" | "rate" | "control" | "other"  (see keyTargetKind)
// ctx: { panel, cardShown, cardRevealed, optionCount, optionsEnabled }
// Returns null, { action: "flip" | "know" | "dontKnow" } or { action: "option", index }.
function shortcutAction(e, target, ctx)
```

Pravidla (v tomto pořadí):
1. `e.repeat || e.ctrlKey || e.altKey || e.metaKey` → `null`. (Shift se **nezakazuje** – na české
   klávesnici jsou číslice v horní řadě pod Shiftem. AltGr na Windows hlásí Ctrl+Alt → `null`.)
2. `target === "field"` → `null` (input/select/textarea/contenteditable).
3. `ctx.panel === "flashcards"`:
   - `!ctx.cardShown` → `null` (A6, prázdný stav).
   - `key === " "` nebo `key === "Enter"`: `target === "control"` → `null` (A5, nativní chování),
     jinak (`"other"` i `"rate"`) `{ action: "flip" }` (A1, A2, A5 – mezerník/Enter nikdy nehodnotí).
   - `ArrowRight` → `ctx.cardRevealed ? { action: "know" } : null`; `ArrowLeft` → totéž s
     `"dontKnow"` (A3, A4). Šipky platí i při fokusu na tlačítku (nemají tam nativní akci).
4. `ctx.panel === "quiz"`: číslice se čte z **`e.code`** (`/^(?:Digit|Numpad)([1-9])$/`), záložně
   z `e.key` (`/^[1-9]$/`, pro klávesnice bez `code`). **Důvod:** na české klávesnici dává horní
   řada bez Shiftu `e.key` „+ěščř…“, takže `e.key` by tam nefungoval; `code` je na rozložení
   nezávislý. `n` v `1…optionCount` a `optionsEnabled` → `{ action: "option", index: n - 1 }`,
   jinak `null` (A7, A8; 0 i 5–9 se neshodují nebo jsou nad N). Platí i při fokusu na možnosti.
5. Jinak `null` (A9 – jiné panely).

**Pomocná funkce na nejvyšší úrovni** (bez globálního DOM, jen metoda `closest` předaného prvku,
testovatelná s falešným objektem):

```js
// "field" for text entry, "control" for things Enter/Space activate natively, else "other".
function keyTargetKind(el)
```
`el?.closest?.("input, select, textarea, [contenteditable]")` → `"field"`;
`el?.closest?.(".know-btn")` → `"rate"` (✓/✗ na kartičce);
`el?.closest?.("button, a, summary")` → `"control"`; jinak `"other"` (i pro `document`/`null`).

**Lepidlo** (jediný nový `document.addEventListener("keydown", …)`, umístěný hned **za**
existující listener „Dál“ v `app.js` ~2210, kde už existují `quizPlay`, `quizOptions`,
`flashcardEl`, `flashcardKnowBtn`, `flashcardDontKnowBtn`):
- `if (e.defaultPrevented) return;` – Enter/mezerník už vzal „Dál“.
- `panel = document.querySelector(".tab-panel.active")?.id`; mimo `flashcards`/`quiz` hned návrat.
- `options = quizPlay.hidden ? [] : [...quizOptions.querySelectorAll(".option-btn")]`
  (nastavení/výsledek Kvízu → 0 možností → číslice nic).
- `ctx = { panel, cardShown: flashcardOrder.length > 0, cardRevealed: flashcardRevealed &&
  !flashcardSwapPending, optionCount: options.length, optionsEnabled: options.length > 0 &&
  !options[0].disabled }`.
- Při akci `e.preventDefault()` (mezerník neposune stránku ani nestiskne ✓/✗). U `flip` s cílem
  `"rate"` se tlačítko ✓/✗ nejdřív `blur()`ne (puštění mezerníku ho pak nestiskne). Pak **`.click()`** na
  `flashcardEl` / `flashcardKnowBtn` / `flashcardDontKnowBtn` / `options[index]`. Tím se zachová
  přesně stávající chování kliku: zavření glosy místo otočení, ignorování během
  `flashcardSwapPending`, `speak` při otočení, zakázané tlačítko nic neudělá.

**Vzhled a přístupnost (A10, A11), jen statické HTML + CSS:**
- `index.html`: `#flashcard` dostane `aria-keyshortcuts="Space Enter"`, `#flashcardKnowBtn`
  `aria-keyshortcuts="ArrowRight"`, `#flashcardDontKnow` `aria-keyshortcuts="ArrowLeft"`.
- `style.css`: v `@media (min-width: 820px)` `.quiz-options { counter-reset: opt }`,
  `.option-btn { position: relative; counter-increment: opt }`,
  `.option-btn::after { content: counter(opt); content: counter(opt) / ""; position: absolute;
  top: 0.3rem; left: 0.5rem; font: 600 0.7rem/1 var(--font-ui); color: var(--text-muted); }`.
  `/ ""` drží číslo mimo přístupný název tlačítka (stejný vzor jako odznak na záložce). Pod 820 px
  se nic nevykreslí. `.option-btn` dnes žádné `::after` nemá.

**Skrytá zadní strana a fokus (doplněk k D5/A5):** dnes jdou tlačítka na zadní straně (Zobrazit
větu, 🔊 věty) fokusovat tabulátorem i u neotočené karty; s novým 🔊 slova by šlo Tab + mezerník
přehrát výslovnost z přední strany. Řešení: `flashcardBackEl.inert = !flashcardFlipped` na třech
místech, kde se mění `flipped` (viz Dopad na kód). `inert` je atribut prohlížeče, žádná závislost.

### B. Rychlé odkazy (U5)

**HTML (statické, `index.html`):**
- Gramatika, nad `<h2 data-i18n="gr.structure">`:
  ```html
  <nav class="chip-group section-links" aria-label="Sekce gramatiky" data-i18n-label="gr.sections">
    <a class="chip section-link" href="#grStructure" data-i18n="gr.linkStructure">Stavba věty</a>
    <a class="chip section-link" href="#grParticles" data-i18n="gr.linkParticles">Částice</a>
    <a class="chip section-link" href="#grPatterns" data-i18n="gr.linkPatterns">Vzorce vět</a>
    <a class="chip section-link" href="#grCounters" data-i18n="gr.linkCounters">Počítadla</a>
  </nav>
  ```
  a čtyři `<h2>` dostanou `id="grStructure"` … `id="grCounters"`, `class="section-target"`,
  `tabindex="-1"`.
- Znaky, hned pod `<p data-i18n="read.hint">`: `<nav … aria-label="Sekce znaků"
  data-i18n-label="read.sections">` s odkazy `href="#readHiragana"` (`data-i18n="cat.hiragana"`) a
  `href="#readKatakana"` (`data-i18n="cat.katakana"`) – **existující klíče**, texty jsou totožné.
  `id="readHiragana"` na `<h2 data-i18n="read.basic">`, `id="readKatakana"` na
  `<h2 data-i18n="read.kataBasic">`, obojí `class="section-target" tabindex="-1"`.
- Id jsou camelCase jako ostatní id v `index.html` a nekolidují s id panelů (`TAB_GROUPS`).

**JS (`app.js`, nová malá sekce za blokem Tabs, např. `// --- Section links ---`):**
```js
document.querySelectorAll(".section-link").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();                       // location.hash stays as it is
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (!target) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    target.focus({ preventScroll: true });    // Tab continues from the section
  });
});
```
Nevolá `showTab`, nesahá na `subtabs` ani storage (B4). Enter na odkazu vyvolá `click` nativně
(B6). Existující listener „Dál“ cíle `a` ignoruje, nový listener zkratek panely `grammar`/`read`
neobsluhuje – kolize nejsou.

**Posun pod lištou (B3) – CSS `scroll-margin-top`, bez trvalé změny hash:**
- Mobil (< 820 px): horní `.topbar` není sticky, dolní `.tabs` je `fixed` dole. Nadpis zarovnaný
  nahoru tedy nic nepřekrývá; dolní lišta by ho zakryla jen u konce stránky, kam `block: "start"`
  nedojede, a tam ho drží nad lištou `main { padding-bottom: 5.5rem }`. Stačí
  `.section-target { scroll-margin-top: 0.75rem; }` (vzduch nad nadpisem).
- Desktop (≥ 820 px): `.tabs` je sticky nahoře (~3 rem). V existujícím `@media (min-width: 820px)`
  `.section-target { scroll-margin-top: 4.25rem; }` (≈ 3 rem lišta + 1,25 rem rezerva, pokryje
  i záložní písmo). Komentář v CSS: „hodnota musí pokrýt výšku sticky `.tabs`; změní-li se jejich
  padding/písmo, upravit“.
- `.section-target:focus { outline: none; }` – fokus po skoku je jen pro pořadí tabulátoru, nemá
  kreslit rámeček kolem nadpisu.
- `.section-links` (styl odkazu jako `.chip`): `display: inline-flex; align-items: center;
  text-decoration: none; font-size: 0.85rem;` + `margin: 0 0 1rem`. Barvy jen z `.chip`
  (`--surface`, `--border-strong`, `--text`) → světlý i tmavý motiv. `chip-group` má `flex-wrap:
  wrap`, takže na 375 px se 4 odkazy zalomí, nevznikne vodorovný posuv. Neaktivní stav (`.active`
  se nepoužívá) → nevypadají jako podzáložky. Hover dědí z `.chip:not(.active):hover`;
  `:focus-visible` z globálního stylu (ověřit v náhledu, případně `outline: 2px solid var(--accent)`).

### C. Pokrok (U6)

- `index.html`: `prog.hint` dostane nové CS znění a hned pod ním
  ```html
  <details class="hint-details" id="progressRules">
    <summary data-i18n="prog.howCounted">Jak se počítá</summary>
    <p class="hint" data-i18n="prog.rules">Rozpracováno: … 7 a více dní.</p>
  </details>
  ```
  bez atributu `open` → po načtení (i po přepnutí jazyka, které reloaduje) sbalené.
- `renderProgress()` první řádek: `document.getElementById("progressRules").open = false;` (C3).
  Výpočty v `renderProgress` se nemění (C4).
- `style.css`: `.hint-details summary { cursor: pointer; color: var(--text-muted); font-size:
  0.9rem; }`, `.hint-details { margin: -0.4rem 0 1rem; }` (doladit v náhledu). Jen proměnné.

### D. 🔊 na zadní straně (U8)

- Šablona zadní strany v `renderFlashcard`:
  ```html
  <div class="flashcard-word-line">
    <div class="flashcard-word">…</div>
    <button type="button" class="speak-btn fc-word-speak" title="${t("common.playWord")}">🔊</button>
  </div>
  ```
  Přední strana se nemění (D5). `title` je text z `i18n.js` → pravidlo 7 drží.
- Jeden delegovaný listener (v bloku Kartiček, hned za listenerem `flashcardEl` „click“):
  ```js
  flashcardBackEl.addEventListener("click", (e) => {
    if (!e.target.closest(".fc-word-speak")) return;
    e.stopPropagation();                  // the card must not flip (D2)
    if (flashcardSwapPending) return;     // the old card is still on screen
    hideGloss(flashcardBackEl);           // like any tap outside a gloss word (D3)
    speak(segmentsToPlainText(FLASHCARDS[flashcardOrder[flashcardIndex]].segments));
  });
  ```
  Text je stejný jako při otočení (`speak` dělá převod na čtení přes `speechText`); vypnutý zvuk
  řeší `speak` sám (D4). Kliky na ostatní místa zadní strany jdou dál beze změny (listener
  vrací hned).
- `style.css`: `.flashcard-word-line { margin-top: auto; display: flex; align-items: center;
  justify-content: center; gap: 0.5rem; }`, z `.flashcard-back .flashcard-word` odebrat
  `margin-top: auto` a přidat `min-width: 0`. Barvy 🔊 přebírá z indigového pole.

### E. Texty (U7)

Doslova podle spec (C1, C2, E1–E6); `index.html` výchozí texty = CS verze. Spec neuvádí celé znění
dvou klíčů z E3, navrhuji jen výměnu slovesa:
- `conv.hint`: CS „Krátké dialogy dvou lidí. Klepni na řádek a uvidíš čtení a překlad.“ /
  EN „Short dialogues between two people. Tap a line to see the reading and translation.“
- `gr.particlesHint`: CS „… Klepni na příklad pro přehrání.“ / EN „… Tap an example to hear it.“

## Dopad na kód

- `app.js`
  - nové top-level funkce `keyTargetKind(el)` a `shortcutAction(e, target, ctx)` (bez DOM) a
    listener `keydown` za listenerem „Dál“ (~ř. 2210);
  - `renderFlashcard` – obal `.flashcard-word-line` + tlačítko `.fc-word-speak` v šabloně zadní
    strany; `flashcardBackEl.inert = !flashcardFlipped` hned na začátku renderu, **před** návratem
    pro prázdný balíček (pokryje i `buildFlashcardDeck` a vyčerpání balíčku);
  - listener `flashcardEl` „click“ – `flashcardBackEl.inert = !flashcardFlipped` po přepnutí (906);
  - `goToFlashcard` – `flashcardBackEl.inert = true` vedle `classList.remove("flipped")` (875);
  - nový delegovaný listener `flashcardBackEl` „click“ pro 🔊 (za 912, uvnitř bloku Kartiček);
  - nová sekce „Section links“ (listener `.section-link`);
  - `renderProgress` – sbalení `#progressRules`.
- `index.html` – `aria-keyshortcuts` (3×), dvě `<nav class="section-links">`, `id`/`class`/
  `tabindex` na 6 nadpisech, `<details id="progressRules">`, výchozí CS texty změněných klíčů
  (`read.hint`, `sent.hint`, `conv.hint`, `gr.structureHint`, `gr.particlesHint`,
  `gr.countersHint`, `bld.hint`, `typ.hint`, `prog.hint`). **`?v=` se nemění.**
- `i18n.js` – cs + en (po user-advocate navíc `prog.reviewHint` zmiňuje „Už znám“, `prog.rules`
  má i „Nezačato“ a „Už znám“, viz spec C2/C2a; `sent.hint` jmenuje tlačítko, viz spec E6): nové klíče `gr.sections`, `gr.linkStructure`, `gr.linkParticles`,
  `gr.linkPatterns`, `gr.linkCounters`, `read.sections`, `prog.howCounted`, `prog.rules`
  (texty viz níže); změněné `prog.hint`, `typ.hint`, `gr.structureHint`, `gr.countersHint`,
  `fc.flipHint`, `read.hint`, `conv.hint`, `gr.particlesHint`, `sent.hint`, `bld.hint`.
- `style.css` – čísla možností Kvízu (≥ 820 px), `.section-links`, `.section-target`
  (`scroll-margin-top` mobil/desktop, `:focus`), `.hint-details`, `.flashcard-word-line`.
- `tests/keyboard-shortcuts.test.js` – **nový** (viz Plán, krok 2).
- `tests/ux-ui-markup.test.js` – **nový**, statické kontroly `index.html` (B, C, A11).
- `tests/ui-copy.test.js` – nový test E7.
- `tests/flashcard-review-flow.test.js` – nové testy D (🔊 na zadní straně, `inert`).
- `CLAUDE.md` – zkratky, rychlé odkazy, počet testů (F4).
- **Nemění se:** `data.js`, `service-worker.js`, `manifest.json`, `fonts/` (nové texty jsou
  latinka/čeština – žádné nové japonské znaky, `tests/fonts.test.js` to potvrdí), `.claude/settings.json`,
  `icons/gen_icons.py`.

Nové texty (`i18n.js`):

| Klíč | CS | EN |
|---|---|---|
| `gr.sections` | Sekce gramatiky | Grammar sections |
| `gr.linkStructure` | Stavba věty | Sentence structure |
| `gr.linkParticles` | Částice | Particles |
| `gr.linkPatterns` | Vzorce vět | Patterns |
| `gr.linkCounters` | Počítadla | Counters |
| `read.sections` | Sekce znaků | Character sections |
| `prog.howCounted` | Jak se počítá | How it is counted |
| `prog.rules` | znění z C2 | znění z C2 |

## Změny datového modelu

Žádné. Žádný nový klíč, žádná migrace, záloha beze změny.

## Plán implementace

Po každém kroku `node --test` projde a appka jde spustit.

1. **Texty (E, C1).** `i18n.js` cs+en podle E1–E6 a C1; výchozí texty v `index.html`.
   Do `tests/ui-copy.test.js` nový test „žádné Klikni/Click/verzálky v nápovědách“: v `i18n.js`
   a `index.html` se nevyskytuje `/klikni|klikání|\bClick\b|AŽ NA KONCI|AT THE VERY END|Aktivní
   vybavování/i` (app.js se nekontroluje – má `"click"` v `addEventListener`); a hodnoty klíčů
   `gr.*` v obou jazycích (bez HTML tagů) nemají slovo ze ≥ 2 velkých písmen kromě `SOV`, `SVO`, `EN`
   (`gr.ownLang` = „Čeština/EN (SVO)“). *Hotovo:* test projde, `i18n.test.js` projde.
2. **Logika zkratek.** `keyTargetKind` a `shortcutAction` do `app.js` (zatím bez listeneru).
   Nový `tests/keyboard-shortcuts.test.js` (vytažení `^function jméno(` … `^}`), případy:
   - Kartičky, karta neotočená, cíl `other`: `" "`/`Enter` → flip; `ArrowRight/Left` → null (A4).
   - otočená (`cardRevealed: true`): `ArrowRight` → know, `ArrowLeft` → dontKnow (A3);
     `" "` → flip (A2).
   - cíl `control`: `" "`/`Enter` → null (A5), `ArrowRight` u otočené → know.
   - `cardShown: false` → null pro všechny klávesy (A6).
   - Kvíz, 4 možnosti povolené: `code` `Digit1`…`Digit4` i `Numpad1`…`Numpad4` → index 0…3;
     `code: "Digit2", key: "ě"` (česká klávesnice) → index 1; `key: "3", code: ""` → index 2;
     `Digit0`, `Digit5`, `Digit9` → null; 3 možnosti + `Digit4` → null; `optionsEnabled: false` →
     null (A7, A8); `optionCount: 0` → null.
   - společné: `repeat`, `ctrlKey`, `altKey`, `metaKey` → null; Shift + `Digit1` → index 0;
     cíl `field` → null pro všechno.
   - jiný panel (`typing`, `wordOfDay`, `grammar`) → null pro mezerník, Enter, šipky, číslice (A9).
   - Kartičky ignorují číslice, Kvíz ignoruje mezerník/Enter/šipky.
   - `keyTargetKind` s falešnými prvky (`closest` vrací podle selektoru), `null` → `"other"`.
   *Hotovo:* nový test projde.
3. **Lepidlo zkratek + ARIA + čísla Kvízu.** Listener `keydown` za „Dál“, `aria-keyshortcuts`
   v `index.html`, CSS čísla. Do `tests/ux-ui-markup.test.js` kontrola tří `aria-keyshortcuts`.
   *Hotovo:* v Browser panelu (8732, SW odregistrovat): mezerník otočí kartu bez posunu stránky,
   → / ← hodnotí jen otočenou kartu, po kliknutí na ✓ mezerník kartu neotočí; v Kvízu 1–4 vybírá
   (i na CZ rozložení, i Numpad), po odpovědi nic; po chybě Enter = „Dál“; Psaní beze změny;
   čísla v rozích jen od 820 px.
4. **🔊 na zadní straně + `inert`.** Šablona, delegovaný listener, `inert` na třech místech, CSS.
   Do `tests/flashcard-review-flow.test.js`: (a) po renderu obsahuje `flashcardBack.innerHTML`
   `fc-word-speak` a `flashcardFront.innerHTML` ne (D5); (b) zavolání click listenerů zadní strany
   s událostí `{ target: { closest: s => s === ".fc-word-speak" ? {} : null }, stopPropagation }`
   zvýší `calls.speak` o 1, zavolá `stopPropagation` a nezmění `classList` „flipped“ ani
   `flashcardRevealed` (D2); (c) neotočená karta → `flashcardBack.inert === true`, po kliknutí na
   kartu `false`, po ✓ znovu `true`. Harness možná potřebuje rozšířit `click`, aby šlo předat
   vlastní událost (nebo test zavolá uložené listenery přímo). *Hotovo:* testy projdou; v náhledu
   🔊 přehraje slovo, karta zůstane otočená, Tab u neotočené karty nevede na tlačítka zadní strany.
5. **Rychlé odkazy.** HTML, listener, CSS, i18n klíče. Do `tests/ux-ui-markup.test.js`: v panelu
   `grammar` je `.section-links` před prvním `<h2>` a jeho `href` jsou v pořadí `#grStructure`,
   `#grParticles`, `#grPatterns`, `#grCounters`; v panelu `read` `#readHiragana`, `#readKatakana`;
   každé `href` míří na `id`, které existuje **ve stejném panelu** a má `class="section-target"`;
   `readHiragana` je na `h2 data-i18n="read.basic"`, `readKatakana` na `read.kataBasic` (B1, B2).
   Klíče odkazů hlídá `i18n.test.js` (B5). *Hotovo:* testy projdou; v náhledu na 375 px i 1280 px
   nadpis po skoku celý vidět pod sticky lištou, `location.hash` prázdné, `hiragana-subtabs`
   v localStorage beze změny, Tab + Enter funguje, tmavý motiv OK, bez vodorovného posuvu.
6. **Pokrok.** `<details id="progressRules">`, klíče `prog.howCounted`, `prog.rules`, sbalení
   v `renderProgress`, CSS. Do `tests/ux-ui-markup.test.js`: `#progressRules` je `<details>` bez
   `open`, obsahuje `<summary data-i18n="prog.howCounted">` a `data-i18n="prog.rules"`, leží za
   `prog.hint` a před `prog.review`. *Hotovo:* testy projdou (včetně stávajících testů Pokroku
   beze změny – C4); v náhledu rozbalit → přepnout na jinou záložku a zpět → sbalené; přepnout
   jazyk → sbalené.
7. **CLAUDE.md** (F4): v „Učení a pokrok“ odstavec o zkratkách (`shortcutAction`,
   `keyTargetKind`, mezerník/Enter otočí, ←/→ hodnotí, 1–4 v Kvízu podle `e.code`, neplatí
   v polích, s Ctrl/Alt/Meta a při repeat); v Architektuře zmínka o rychlých odkazech
   (`.section-link`, `scroll-margin-top` na `.section-target`, hash se nemění); v Ověřování nový
   počet testů. *Hotovo:* `node --test` celé projde; jeden commit.

## Rizika a co může selhat

- **Fokus na ✓/✗.** Po kliku myší na ✓ zůstane fokus na tlačítku (i zakázaném). Upraveno po
  user-advocate (Z1): cíl `"rate"` → mezerník/Enter kartu otočí, `preventDefault` + `blur()`
  zabrání stisku tlačítka; hodnotí se jen šipkami nebo klikem.
- **`scroll-margin-top` na desktopu je konstanta.** Při jiném písmu nebo změně paddingu `.tabs`
  může být těsná; rezerva 1,25 rem, komentář v CSS. Alternativa B (měření v JS) je připravená.
- **`inert`** podporují aktuální Chrome/Edge/Safari/Firefox (od 2023). Ve starším prohlížeči se
  ignoruje → jen dnešní stav (tlačítka zadní strany fokusovatelná), nic se nerozbije.
- **Globální `keydown`** může kolidovat s budoucí obsluhou kláves; pořadí registrace (za „Dál“)
  a `e.defaultPrevented` jsou zdokumentované v komentáři.
- **Harness `flashcard-review-flow.test.js`** – delegovaný listener i přiřazení `inert` musí být
  v bloku Kartiček (`// --- Flashcards …` až `buildFlashcardDeck();`) a nesmí volat
  `querySelector` při renderu; fake prvky přiřazení `inert` snesou (obyčejný objekt).
- **`renderProgress` sbalí pravidla i při kliknutí na už otevřený Pokrok** – vědomě přijato.
- **`aria-keyshortcuts` na `<div id="flashcard">` bez role** – čtečky ho mohou ignorovat; spec
  ho požaduje, roli nepřidávám (změnila by sémantiku a fokus karty).

## Co tento návrh vědomě neřeší

- Zkratky pro Psaní, Skládání, Slovo dne, Předchozí/Zamíchat/Další; nápověda ke zkratkám v UI.
- Hledání/filtr ve Větách a Konverzacích; sticky přepínač podzáložek; změny `TAB_GROUPS`.
- Pamatování pozice po skoku na sekci nebo stavu `<details>`.
- Zvedání `?v=` / `CACHE_NAME` – už zvednuté v nepushnutých commitech (F3 splněno).
- Fokusovatelnost tlačítek zadní strany obecně je řešená jen přes `inert`; větší úklid obsluhy
  karty (jedna funkce `setFlashcardFlipped` místo tří míst, která mění `flipped`) je samostatný
  refaktor.
