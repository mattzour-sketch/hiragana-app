# Návrh: Opravy klávesových zkratek v Kartičkách (fokus na tlačítku)

## Co řešíme

Spec `docs/specs/zkratky-karticky-fokus.md` (úkol t-81e0f395): mezerník/Enter s fokusem na záložce
Kartičky má otočit kartu a nesmí záložku nativně aktivovat (přestavění balíčku), šipky s fokusem na
jiném tlačítku nesmí hodnotit.

## Výchozí stav (ověřeno v kódu)

- `app.js` ř. ~2244–2310, blok `// --- Keyboard shortcuts (Kartičky, Kvíz) ---`:
  `keyTargetKind(el)` → `field` / `rate` / `control` / `other`; `shortcutAction(e, target, ctx)`;
  listener `keydown` na `document` (za listenerem „Dál“, respektuje `defaultPrevented`).
- Pro `control` dnes mezerník/Enter vrací `null` (nativně), šipky ale hodnotí (vada 2).
- Záložka `.tab-btn[data-group="flashcards"]` je `<button>` → `control` → nativní aktivace →
  `showTab("flashcards")` → `buildFlashcardDeck()` (vada 1).
- `#flashcard` je `<div>` bez `tabindex` (fokus na něj nejde přesunout bez změny markupu).
- Přepínání panelů dělá třída `.tab-panel.active`; neaktivní panel je skrytý.
- Precedent: u ✓/✗ listener dělá `preventDefault()` + `blur()`, aby uvolnění mezerníku (keyup,
  kdy prohlížeč tlačítko „klikne“) už nemířilo na tlačítko.

## Zvažované varianty

| Varianta | Pro | Proti |
|---|---|---|
| A. Nový druh cíle `deckTab` v `keyTargetKind`; listener na keydown `preventDefault()` + `blur()` cílového prvku (jako dnes u ✓/✗) | Malá změna, jeden mechanismus pro ✓/✗ i záložku; keyup pak míří na `body`, takže záložku nic „neklikne“ v žádném prohlížeči; logika zůstává v čisté `shortcutAction` | Fokus ze záložky zmizí (spec to v AC5 výslovně připouští); Tab pokračuje od místa blurnutého prvku (Chrome/Firefox drží „výchozí bod navigace“) |
| B. Fokus nechat na záložce; keydown `preventDefault()` + capture listener `keyup` na záložce, který mezerník potlačí | Fokus zůstane na místě | Spoléhá na rozdílnou sémantiku aktivace tlačítka (Chromium ruší klik už přes keydown, Firefox kliká na keyup); dva listenery a stav „byl potlačen keydown“; hůř testovatelné |
| C. V click handleru záložky rozpoznat klávesnicový klik (`e.detail === 0`) na už aktivní skupině a místo `showTab` otočit kartu | Žádná práce s fokusem | Míchá zkratky do navigace, `detail === 0` mají i programové `click()`; šipky (vada 2) neřeší; logika mimo testovanou `shortcutAction` |
| D. Přesunout fokus ze záložky na kartu (`tabindex="-1"` na `#flashcard`) | Klávesnicový uživatel zůstane v panelu | Změna markupu a vzhledu fokusu (spec: mimo rozsah); `#flashcard` by se pak musel řešit v `keyTargetKind` |

## Zvolené řešení

**Varianta A.** Je to rozšíření už existujícího a otestovaného vzoru (✓/✗ + `blur`), nepřidává
listener ani stav a rozhodování zůstává v čisté `shortcutAction`. Obětujeme to, že fokus po stisku
ze záložky zmizí (na `body`); spec to připouští a další Tab v Chrome/Firefoxu pokračuje od záložky.
Varianta D je možné budoucí vylepšení pro klávesnicové uživatele (samostatný úkol).

### `keyTargetKind(el)` – nové druhy

Pořadí kontrol (první shoda vyhrává):

1. `field` – beze změny (`input, select, textarea, [contenteditable]`).
2. **`other` pro prvek ve skrytém panelu** – `el.closest(".tab-panel:not(.active)")`. Okrajový případ
   ze spec: po odkazu „do Kartiček“ ze Slova dne může fokus zůstat na tlačítku ve skrytém panelu;
   takový prvek se nesmí nativně aktivovat a chová se jako fokus mimo ovládání. (Listener ho při
   otočení blurne, viz níže.)
3. `rate` – beze změny (`.know-btn`).
4. **`deckTab`** – `el.closest('.tab-btn[data-group="flashcards"]')`. Čistě podle prvku; že je panel
   Kartičky otevřený, řeší `ctx.panel` v `shortcutAction` (na Kvízu se `deckTab` chová jako
   `control`: Kvíz ho nijak nerozlišuje, mezerník tam otevře Kartičky nativně – AC7/spec „aktivní je
   jiný panel“).
5. `control` – beze změny (`button, a, summary`).
6. `other`.

Funkce zůstává top-level deklarace, závisí jen na `el.closest` (testovatelné falešným prvkem).

### `shortcutAction(e, target, ctx)` – větev Kartičky

```js
if (ctx.panel === "flashcards") {
  const flipKey = e.key === " " || e.key === "Enter";
  // Other buttons and links keep every key (Space/Enter natively, arrows never rate).
  if (target === "control") return null;
  // Empty deck: nothing to flip, but the Kartičky tab must not rebuild the deck.
  if (!ctx.cardShown) return flipKey && target === "deckTab" ? { action: "none" } : null;
  if (flipKey) return { action: "flip" };
  if (e.key === "ArrowRight") return ctx.cardRevealed ? { action: "know" } : null;
  if (e.key === "ArrowLeft") return ctx.cardRevealed ? { action: "dontKnow" } : null;
  return null;
}
```

- `deckTab` se chová jako `other` (otočí, šipky hodnotí – AC1–AC3, AC6, AC11).
- `control` vrací `null` pro všechny klávesy (AC12, AC14).
- Nová akce `{ action: "none" }` = „klávesu spolkni, nic nedělej“ (AC8). Doplnit do komentáře
  „Returns …“.
- Úvodní řádek (`e.repeat`, Ctrl/Alt/Meta → `null`, `field` → `null`) beze změny – Ctrl+mezerník na
  záložce zůstává nativní, jak chce spec.
- Kvízová větev beze změny (AC16).

### Listener `keydown`

Jediná změna je ve větvi po `e.preventDefault()`:

```js
if (!shortcut) return;
e.preventDefault(); // Space must not scroll the page or press a button
// Space/Enter: focus leaves ✓/✗, the Kartičky tab or a button in a hidden
// panel, so the key's release (Space presses a button on keyup) lands on
// <body> and can't press them. Blurring <body> or the card is a no-op.
if (shortcut.action === "flip" || shortcut.action === "none") e.target.blur?.();
if (shortcut.action === "flip") flashcardEl.click();
else if (shortcut.action === "know") flashcardKnowBtn.click();
...
```

- `preventDefault()` na keydown zruší nativní aktivaci Enterem (ta běží z keydown/keypress)
  a posun stránky mezerníkem; `blur()` přesměruje keyup mezerníku na `body` (AC4 včetně keyup).
- Druhý stisk (AC5) jde na `body` → `other` → otočí kartu; nic jiného se neaktivuje.
- Během `flashcardSwapPending` se vrátí `flip`, `flashcardEl.click()` handler karty ignoruje (jako
  dnes), ale záložka se stejně neaktivuje – shoda se spec.
- Otevřená glosa: `flashcardEl.click()` ji zavře jako dnes.
- Šipky na ✓/✗ ani na záložce neblurují (beze změny proti dnešku u ✓/✗).
- Listener musí dál končit `});` na samostatném řádku – na tom stojí regex v
  `tests/keyboard-listener.test.js`.
- Listener „Dál“ (ř. ~2235) se nemění: na tlačítkách končí hned, `body` po blur na panelu Kartičky
  nenajde viditelné „Dál“.

## Dopad na kód

- `app.js` – `keyTargetKind` (+2 řádky, upravený komentář), `shortcutAction` (větev Kartičky +
  komentář), listener (řádek s `blur`). Nic jiného; `showTab`, click handler záložek ani
  `buildFlashcardDeck` se nemění (AC17).
- `tests/keyboard-shortcuts.test.js` – úpravy a nové testy (níže).
- `tests/keyboard-listener.test.js` – rozšířený falešný cíl a nové testy (níže).
- `CLAUDE.md` – odstavec Klávesové zkratky + počet testů v Ověřování.
- Nové soubory žádné (kromě tohoto návrhu). `index.html`, `style.css`, `i18n.js`, `data.js`,
  `service-worker.js` beze změny.

## Změny datového modelu

Žádné. Neměníme localStorage klíče, formát SRS, zálohu ani `data.js`. Hodnocení šipkou dál jde přes
`flashcardKnowBtn.click()` / `flashcardDontKnowBtn.click()`, tj. stejnou cestou jako klik.

## Plán implementace

1. **`keyTargetKind`** – doplnit kontrolu skrytého panelu (→ `other`) a `deckTab` v pořadí výše;
   aktualizovat komentář nad funkcí (vyjmenovat `deckTab`).
   Hotovo, když: v `tests/keyboard-shortcuts.test.js` (test „keyTargetKind…“) přibudou a projdou
   aserce `el('.tab-btn[data-group="flashcards"]', ".tab-btn", "button")` → `"deckTab"`,
   `el(".tab-btn", "button")` → `"control"` (jiná záložka), `el(".tab-panel:not(.active)", "button")`
   → `"other"`, `el(".tab-panel:not(.active)", "input")` → `"field"`. Falešný prvek porovnává
   selektory přes `sel.split(", ")`, proto v kódu psát selektory přesně v tomto tvaru (každý
   samostatným voláním `closest` nebo oddělené `", "`).
2. **`shortcutAction`** – nová větev Kartičky dle kódu výše, komentář s akcí `none`.
   Hotovo, když v `tests/keyboard-shortcuts.test.js`:
   - test „fokus na jiném tlačítku/odkazu …“ (ř. 54–62): ř. 60–61 nahradit `null` pro → i ← na
     `control` s otočenou kartou (AC12), název testu doplnit „šipky nehodnotí“;
   - nový test „záložka Kartičky: mezerník/Enter otočí neotočenou i otočenou kartu“ (`deckTab`, AC1–3);
   - nový test „záložka Kartičky: šipky hodnotí otočenou kartu, neotočenou ne“ (AC11);
   - nový test „prázdný stav: mezerník/Enter na záložce → `{ action: "none" }`, šipky a jiné cíle
     → `null`“ (AC8; ponechat stávající A6 pro `other`);
   - `deckTab` + Ctrl/Alt/Meta/`repeat` → `null`; `deckTab` na panelu `quiz` → `null` pro
     mezerník/Enter (AC7 – jiný panel, nativní) a číslice dál vybírají možnost;
   - `node --test tests/keyboard-shortcuts.test.js` projde.
3. **Listener** – řádek `blur` pro `flip`/`none` místo dnešního `if (target === "rate") …blur()`.
   Hotovo, když v `tests/keyboard-listener.test.js`:
   - falešný `target(kind)` umí `"deckTab"` (`closest` vrátí prvek pro selektor obsahující
     `data-group="flashcards"`, pro ostatní `null`) a `"stale"` (vrátí prvek pro
     `.tab-panel:not(.active)` a pro selektory s `button`);
   - nový test AC4/AC19: mezerník i Enter na `deckTab` (neotočená i otočená karta) →
     `prevented === 1`, `blurred === 1`, `clicks` = `["flip"]`;
   - nový test AC8: prázdný balíček + mezerník/Enter na `deckTab` → `prevented === 1`,
     `blurred === 1`, `clicks` = `[]`;
   - nový test: `deckTab` + `flashcardSwapPending` → `prevented === 1`, `blurred === 1`
     (záložka se neaktivuje ani během přepínání);
   - nový test AC11/AC12: → na `deckTab` s otočenou kartou → `["know"]`; → / ← na `control` →
     `prevented === 0`, `clicks` = `[]`;
   - nový test okrajového případu: mezerník na `stale` → `prevented === 1`, `blurred === 1`,
     `["flip"]`;
   - nový test AC7: panel `quiz`, mezerník na `deckTab` → `prevented === 0`;
   - stávající test A5 (✓/✗ blurne) projde beze změny;
   - `node --test` projde celé (AC20).
4. **CLAUDE.md** (Učení a pokrok → Klávesové zkratky): doplnit, že záložka Kartičky (`deckTab`)
   a tlačítko ve skrytém panelu se chovají jako fokus mimo ovládání – mezerník/Enter otočí kartu,
   prvek se `blur()`ne, aby se záložka nativně neaktivovala (ani keyup); v prázdném stavu se klávesa
   jen spolkne (`none`); na jiném tlačítku/odkazu platí nativní chování a **šipky nehodnotí**.
   V Ověřování aktualizovat počet testů (dnes 218) podle výstupu `node --test`.
   Hotovo, když text odpovídá kódu a počet sedí.
5. **Ruční ověření** v Browser panelu (`preview_start hiragana-app`, šířka ≥ 820 px) dle AC21:
   klik myší na Kartičky → mezerník otočí kartu (stránka se neposune, počítadlo N / M se nezmění)
   → → ohodnotí; v Opakování po několika hodnoceních klik na Kartičky + mezerník neresetuje
   shrnutí; klik na „Všechny karty“ → → nehodnotí; Tab na „Další dávka“ → mezerník ji stiskne;
   prázdný stav + mezerník na záložce → shrnutí „Hotovo N“ zůstane. Ideálně i ve Firefoxu
   (keyup aktivace). Service worker v náhledu odregistrovat (verze se nezvedají, viz níže).
6. **Commit** jednou logickou změnou (`app.js`, oba testy, `CLAUDE.md`, tento návrh, spec), po
   průchodu `reviewer`.

### Cache-busting

`git status -sb`: `main...origin/main [ahead 8]`. Mezi nepushnutými commity už je zvednutí
`?v=12 → 13` a `CACHE_NAME v13 → v14` (porovnáno `git diff origin/main -- service-worker.js`).
Podle Konvencí se proto `?v=` ani `CACHE_NAME` **nezvedají**; `index.html` a `service-worker.js`
zůstávají beze změny.

## Rizika a co může selhat

- **Klávesnicový uživatel ztratí fokus** po stisku na záložce. Chrome a Firefox pokračují Tabem od
  blurnutého prvku; Safari může začít od začátku stránky. Přijatelné (spec AC5), zlepšení =
  varianta D jako samostatný úkol.
- **Prohlížeč aktivuje tlačítko i přes `preventDefault` na keydown** – kryje to `blur()` (keyup jde
  na `body`). Ověřit ručně v Chrome i Firefoxu (krok 5).
- **Přepínače režimu Opakování / Všechny karty** zůstávají `control` – po kliku myší na ně mezerník
  balíček přestaví a šipky nehodnotí. Je to vědomý předpoklad spec; rozšíření = přidat jejich
  selektor do větve `deckTab`.
- **Regex testů**: když se změní hlavička bloku, ukončení listeneru `});` nebo funkce přestanou být
  top-level deklarace, testy je nenajdou – držet tvar.
- **Shift + šipka** zůstává jako dnes (Shift zkratky nevypíná) – beze změny, v souladu se spec.

## Co tento návrh vědomě neřeší

- Šipková navigace v liště (`role="tablist"`), nové zkratky, nápověda ke zkratkám v UI.
- Přesun fokusu na kartu (`tabindex` na `#flashcard`) a vzhled fokusu.
- Kvíz, Psaní, podzáložky (`.subtab-btn`) – Kartičky žádné nemají.
- Uložená data, záloha, `data.js`, `i18n.js` (nepřibývá text), `style.css`, závislosti.
