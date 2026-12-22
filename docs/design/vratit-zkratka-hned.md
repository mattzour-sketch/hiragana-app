# Návrh: Vrátit ve Slově dne – zkratka hned a potvrzení, které zmizí

## Co řešíme

Spec `docs/specs/vratit-zkratka-hned.md`: „Vrátit“ ve Slově dne z klávesnice nečeká na ochranu
proti dvojkliku a „Vráceno: …“ po 4 s samo zmizí, aniž se cokoli pohne.

## Zvažované varianty

**Klávesnice × ukazatel**

| Varianta | Pro | Proti |
|---|---|---|
| A. `e.detail === 0` v handleru `#wodContent` | Jedna podmínka, pokryje zkratku i nativní Enter/mezerník, listener zkratek se nemění | Asistivní technologie může spadnout do obou skupin (spec to dovoluje) |
| B. Zkratka volá vrácení přímo, mimo klik | Pro zkratku jednoznačné | Neřeší Enter/mezerník na tlačítku, vznikne druhá cesta |
| C. Sledovat poslední `pointerdown` / `keydown` | Nezávisí na `detail` | Další stav a listenery navíc |

**Místo po potvrzení ve Slově dne**

| Varianta | Pro | Proti |
|---|---|---|
| A. Změřit výšku, zafixovat ji a text smazat | Region zůstává, text pro čtečku zmizí, přesné i pro zalomený text | Jeden inline styl a jedna třída |
| B. `visibility: hidden` / `opacity: 0` na `#wodStatus` | Bez měření | `visibility` vyřadí live region ze stromu přístupnosti, `opacity` v něm text nechá (bod 25) |
| C. Stálá rezervovaná výška | Jen CSS | Ubírá místo každému, spec to odmítá (bod 13) |

**Časovač**

| Varianta | Pro | Proti |
|---|---|---|
| A. `clearTimeout` v jediném místě zápisu každé hlášky | Starý časovač po novém zápisu neexistuje, není co porovnávat | Dvě proměnné s id |
| B. Pořadové číslo hlášky jako `flashcardSwapGen` | Vzor v projektu je | Zbytečné, tady není druhá událost (`transitionend`), která by se s časovačem křížila |

## Zvolené řešení

Všude varianta A.

### 1. Rozlišení vstupu

Ve větvi `undo` handleru `#wodContent` se kontrola i nastavení ochrany podmíní ukazatelem:

```js
const byPointer = e.detail !== 0;
if (byPointer && Date.now() < wodActionBlockedUntil) return;
if (byPointer) wodActionBlockedUntil = Date.now() + WOD_NEXT_GUARD_MS;
```

Zbytek větve se nemění.

- **Myš a dotyk:** `detail` je počet kliknutí, tedy 1, u dvojkliku 2.
- **Enter/mezerník na tlačítku:** klik nevznikl z ukazatele, `detail` je 0.
- **`undoBtn.click()` ze zkratky:** syntetický klik má `detail` 0. Listener zkratek proto zůstává.
- **Ověření:** jde o chování podle standardů UI Events a HTML, v tomto projektu ho zatím nikdo
  v prohlížeči nezměřil. Měření je krok 5 plánu.
- **Asistivní technologie:** podle čtečky a prohlížeče přijde aktivace jako klik s 0, nebo jako
  simulované klepnutí s 1. V prvním případě vrátí hned, ve druhém platí ochrana. Dvakrát vrátit
  nejde: první průchod vynuluje `wodUndo` a překreslení tlačítko odstraní.
- **Jiné programové kliky:** v `app.js` jsou `.click()` na „Dál“ (Kvíz, Psaní), kartě, ✓/✗,
  možnostech Kvízu, odkazu ke stažení a výběru zálohy. Do `#wodContent` míří jediný,
  `undoBtn.click()`. Podmínka je navíc jen ve větvi `undo`, takže ostatní akce mají ochranu při
  jakémkoli původu kliku (bod 5).
- **Držený Enter:** po prvním vrácení jde fokus na `.wod-word`, což není tlačítko, opakování
  tedy nemá co stisknout (bod 6). Držené Ctrl/⌘+Z zahodí `e.repeat` v `shortcutAction`.

### 2. Časovač

Společná konstanta `UNDONE_SHOW_MS = 4000`, dvě proměnné `srsHintTimer` a `wodStatusTimer`.

- `setSrsHint` vždy nejdřív zruší `srsHintTimer`. Při druhu `"undone"` spustí nový, který zavolá
  `setSrsHint("")`. Všechny zápisy do řádku už tudy jdou, takže body 16–18 platí bez další práce.
- `renderWordOfDay` vždy nejdřív zruší `wodStatusTimer`. Při `after.undone` spustí nový, který
  zavolá `expireWodStatus`. Do `#wodStatus` nikdo jiný nepíše.
- Druh `"failed"` ani `undoFailed` časovač nespouští (bod 21).
- `refreshOpenDeck`, tik, otočení karty a 🔊 ani jednu z funkcí nevolají (bod 20).

### 3. Zachování místa

Nová funkce na nejvyšší úrovni, v bloku Slova dne:

```js
function expireWodStatus() {
  wodStatusEl.style.height = `${wodStatusEl.getBoundingClientRect().height}px`;
  wodStatusEl.classList.add("wod-undone-spent");
  wodStatusEl.textContent = "";
}
```

- `getBoundingClientRect`, ne `offsetHeight`: to zaokrouhluje a obsah by se mohl pohnout o zlomek px.
- `box-sizing: border-box` platí globálně, výška tedy zahrnuje dosavadní padding, který `:empty` nuluje.
- Třída drží spodní okraj 1rem a ruší zelený podklad. Okraj musí zůstat okrajem (ne součástí
  výšky), aby se stejně skládal s okrajem prvního prvku v `#wodContent`.
- `renderWordOfDay` na začátku třídu i výšku odstraní, místo tak zmizí s každým překreslením (body 13, 22).
- Doběhnutí ve skrytém panelu změří 0 a nic neukáže. Návrat přes `showTab` slovo stejně
  překreslí (bod 19).
- Region zůstává v DOM i ve stromu přístupnosti. Smazání textu `role="status"` běžně neoznamuje.

V Kartičkách není potřeba nic: `.srs-hint` má `min-height: var(--tap)`, „Vrátit“ je v tu chvíli
skryté a nejdelší slovo z `FLASHCARDS` má 8 znaků (どういたしまして), text se tedy má vejít na řádek.
Potvrdí to měření v kroku 5.

### 4. `prefers-reduced-motion`

Potvrzení zmizí naráz vždy, bez přechodu. Spec zeslábnutí jen dovoluje a bez něj není potřeba
druhý časovač ani `@media`. Bod 26 je splněný pro obě nastavení.

## Dopad na kód

- `app.js`
  - Blok Flashcards, vedle `srsHintKind`: `const UNDONE_SHOW_MS = 4000;` a `let srsHintTimer = 0;`.
    Musí být před prvním `buildFlashcardDeck()`, které `setSrsHint` volá už při načtení.
  - `setSrsHint`: zrušení a případné spuštění časovače.
  - Vedle `wodStatusEl`: `let wodStatusTimer = 0;` a funkce `expireWodStatus`.
  - `renderWordOfDay`: zrušení časovače, úklid třídy a výšky, spuštění při `after.undone`.
  - Handler `#wodContent`, větev `undo`: podmínka `byPointer`.
  - Komentáře: u `WOD_NEXT_GUARD_MS` výjimka pro klávesnici, u listeneru zkratek už neplatí
    „Vrátit in Slovo dne honours WOD_NEXT_GUARD_MS“. Hlavička
    `// --- Keyboard shortcuts (Kartičky, Kvíz) ---` se nemění.
- `style.css`, hned za `.wod-undone:empty` (stejná specificita, rozhoduje pořadí):

  ```css
  .wod-undone-spent:empty {
    margin: 0 0 1rem;
    background: none;
  }
  ```

- `index.html`, `i18n.js`, `data.js`, `service-worker.js`: beze změny. `?v=` ani `CACHE_NAME` se nezvedají.
- Nové soubory s kódem nevznikají.

### Testy

- `tests/wod-undo-flow.test.js`
  - Harness: `makeWod` dostane falešné `setTimeout`/`clearTimeout` nad `clock`, funkci
    `advance(ms)` (posune čas a spustí dozrálé časovače) a `constSrc("UNDONE_SHOW_MS")`. Bez toho by
    běžel skutečný čtyřsekundový časovač nad neúplným DOM. `wodStatusEl` dostane `classList`,
    `style` a `getBoundingClientRect` s pevnou výškou.
  - `click(action, detail = 1)`: dnešní testy tak dál představují ukazatel, klávesnice je `detail` 0.
  - Nové testy:
    1. Klávesnice do 700 ms vrátí hned, data i fokus jako po ochraně (body 1, 2).
    2. „Už znám“ v 0, vrácení klávesnicí ve 200 ms; `known`, `learn` a `review` ve 400 ms nic,
       `known` v 750 ms projde (bod 4).
    3. Ostatní akce s `detail` 0 během ochrany nic neudělají (bod 5).
    4. Vrátit, po ochraně znovu „Už znám“ a hned vrátit (bod 8).
    5. Změna jinde a klávesnice do 700 ms: odmítnutí hned, bez zápisu (bod 9).
    6. V 3 999 ms text je, ve 4 000 ms ne; výška a třída nastavené, HTML slova a počet fokusů beze
       změny; další render místo uklidí (body 11–13, 15).
    7. Starý časovač nesmaže novější potvrzení ani poznámku „Už znám“ (body 16, 17).
    8. Odmítnutí je vidět i po 10 s, bez třídy a výšky (body 21, 22).
- `tests/flashcard-review-flow.test.js`
  - Harness: časovače ponesou id a čas, přibude `clearTimeout` a `advance(ms)`. `flush()` bude dál
    spouštět jen krátké časovače (pod 1 000 ms, výměna karty), jinak by potvrzení smazal
    v dnešních testech.
  - Nové testy: zmizení po 4 s bez změny karty, otočení a fokusu; tik a `refreshOpenDeck` čas
    neprodlouží; starý čas proti novému hodnocení a novému potvrzení; trvalé odmítnutí.
- `tests/keyboard-listener.test.js`: držené Ctrl+Z ve Slově dne (`repeat`) neklikne.
- `tests/uz-znam.test.js`: test „dvojklik: learn, known, next, undo i review…“ dnes vyžaduje jako
  první řádek větve `undo` nepodmíněnou ochranu. `undo` se z obou smyček vyjme a dostane vlastní
  kontrolu, že podmínka i nastavení ochrany závisí na `byPointer`. Ostatní akce zůstanou přísné.
- `tests/ux-ui-markup.test.js`: pravidlo `.wod-undone-spent:empty` stojí za `.wod-undone:empty`,
  má `background: none` a nemá `display` ani `visibility`.

### CLAUDE.md

- Soubory: do výčtu v `docs/specs/` a `docs/design/` přidat `vratit-zkratka-hned.md`.
- Klávesové zkratky: část „klikne na něj, takže platí i ochrana `WOD_NEXT_GUARD_MS`“ nahradit tím,
  že klik z klávesnice (`detail === 0`: zkratka, Enter, mezerník) ochranu u „Vrátit“ nemá ani ji
  nespouští.
- Vrátit: „bez časovače“ nahradit zmizením po `UNDONE_SHOW_MS` (4 s) v obou panelech; doplnit, že
  odmítnutí nemizí, že časovač ruší každý zápis přes `setSrsHint` / `renderWordOfDay` a že prázdné
  místo ve Slově dne drží `expireWodStatus` do dalšího renderu. Přidat odkaz na spec.
- Slovo dne: u věty o ochraně proti dvojkliku doplnit, že u „Vrátit“ platí jen pro myš a dotyk.
- Ověřování: počet testů podle skutečného výstupu (dnes 420).

## Změny datového modelu

Žádné. `localStorage`, `sessionStorage` ani záloha se nemění.

## Plán implementace

1. **Vstup.** Větev `undo`, komentáře, úprava `uz-znam.test.js`, testy 1–5 ve `wod-undo-flow` a test
   v `keyboard-listener`. Hotovo, když projde `node --test`.
2. **Časovač v Kartičkách.** Konstanta, `setSrsHint`, harness a testy ve `flashcard-review-flow`.
   Hotovo, když projdou nové i všechny dosavadní testy souboru.
3. **Časovač a místo ve Slově dne.** `expireWodStatus`, `renderWordOfDay`, CSS, harness, testy 6–8
   a `ux-ui-markup`. Hotovo, když projde celé `node --test` a běh se neprodlouží o sekundy.
4. **CLAUDE.md** podle seznamu výše. Hotovo, když „bez časovače“ v souboru není a počet testů sedí.
5. **Prohlížeč** (375 a 1280 px, oba motivy; Kartičky i 320 px). Service worker v náhledu
   odregistrovat. Hotovo, když je změřeno:
   - `detail` je 0 pro Ctrl+Z, Enter i mezerník a 1 pro klik; vrácení do 700 ms projde jen z klávesnice.
   - `getBoundingClientRect().top` u `.wod-word`, `scrollY` a `scrollHeight` jsou před zmizením
     a po něm stejné, nahoře i po odrolování; nezůstal zelený pruh.
   - V Kartičkách se slovem どういたしまして se nepohne karta, ✓/✗ ani řada pod nimi.
   - Odmítnutí je po 5 s vidět v obou panelech.

## Rizika a co může selhat

- **`detail` v méně obvyklém prostředí.** Kdyby prohlížeč nebo ovládání hlasem poslaly dotyk s 0,
  chybí na „Vrátit“ ochrana. Dopad je malý: vrátí se jeden krok, druhé klepnutí by ale mohlo
  trefit tlačítko obnoveného slova, pokud už uplynulo 700 ms od „Už znám“.
- **Čtečky.** Že smazání textu nic neohlásí, plyne z běžného chování `role="status"`; živě to
  ověřené nebude, pokud čtečka není k dispozici.
- **Změna písma nebo šířky po zmizení.** Výška je pevná v px, místo tedy může být o řádek jiné, než
  by odpovídalo novému zalomení. Obsah se nepřekryje a další render místo uklidí.
- **Úprava harnessu Kartiček** se dotkne všech testů souboru, proto je samostatný krok.
- **Appka na pozadí.** Prohlížeč časovač zpozdí, potvrzení zmizí po návratu (spec dovoluje).

## Odchylky od spec

Žádné. Volitelné zeslábnutí z bodu 26 se nepoužije.

## Co tento návrh vědomě neřeší

- Sjednocení hlášek Kartiček a Slova dne do společné komponenty; dvě krátká místa to neospravedlní.
- Ochranu u ostatních akcí při ovládání klávesnicí a její zavedení v Kartičkách.
- Mizení ostatních hlášek, pozastavení času při najetí myší, nastavení délky.
