# Návrh: Vrátit – potvrzení a viditelná zkratka

## Co řešíme

Spec `docs/specs/vratit-potvrzeni-zkratka.md` (backlog t-92b7c5a3): po vrácení se ukáže a oznámí
„Vráceno: 犬“, u myši je v tlačítku vidět Ctrl+Z / ⌘Z a odmítnutí ve Slově dne přestane být zelené.
Navazuje na `docs/design/uz-znam-vratit.md` a `docs/design/vratit-zkratka-srozumitelnost.md`.

## Zjištěno v kódu

- Statické texty plní `applyStaticTexts()` (`app.js`): `[data-i18n]` dostane `textContent`. `#flashcardUndo`
  má `data-i18n` přímo na sobě, takže **vnořený `<span>` se zkratkou by se smazal** hned po startu.
  Pseudo-elementu se to netýká.
- `goToFlashcard` volají jen Předchozí, Další, Zamíchat a `answerFlashcard` (ten až po `setSrsHint`).
  Doběhnutí výměny (`swap`) volá jen `renderFlashcard`, do `#srsHint` nesahá.
- Prázdný stav Slova dne po **úspěšném** vrácení nastat nemůže: vrácené slovo je znovu nezavedené,
  takže `firstUnintroducedIndex` není -1 a `resolveWordOfDay` vždy vrátí slovo. Bod 2 (prázdný stav)
  je tím splněný. Po odmítnutí prázdný stav nastat může.
- `origin/main` je stejný commit jako `HEAD` (`b895fb0`), `?v=13` a `hiragana-cache-v14` jsou tedy už
  pushnuté. Viz Rizika.

## Zvažované varianty

### 1. Popisek zkratky

| Varianta | Pro | Proti |
|---|---|---|
| **A. CSS `.undo-btn::after`** | Beze změny HTML a `applyStaticTexts`, platí pro obě tlačítka, klik jde na tlačítko, stejný vzor jako čísla možností v Kvízu (`content: "…" / ""`) | Starý prohlížeč bez `/ ""` zkratku přečte v názvu tlačítka |
| B. `<span aria-hidden>` v tlačítku | Z názvu vypadne všude | `data-i18n` se musí přesunout na vnitřní `<span>`, zkratku plnit na dvou místech, mění přesné HTML v testech |

**Volba A.** Obětujeme název tlačítka ve starých prohlížečích, stejně jako dnes v Kvízu.

### 2. Live region

| Varianta | Pro | Proti |
|---|---|---|
| A. Jeden vizuálně skrytý region pro celou appku | Jedno místo | Text je na stránce dvakrát, čtečka ho při procházení najde dvakrát. Mazání se musí hlídat zvlášť. |
| **B. Viditelné potvrzení je samo `role="status"`**, v každém panelu jeden stálý prvek | Text existuje jednou a zmizí zároveň s oznámením (body 19–22) | Ve Slově dne je potvrzení mimo `#wodContent`; v Kartičkách přibude vnořený prvek |
| C. `role="status"` na celém `#srsHint` | Bez nového prvku | Oznamovalo by i hodnocení ✓/✗, což porušuje bod 22 |

**Volba B.** Obětujeme jednotné místo pro obě obrazovky.

## Zvolené řešení

1. **Kartičky, řádek.** V `#srsHint` bude jeden obal se dvěma prvky, text má vždy nejvýš jeden:
   ```html
   <p class="hint srs-hint" id="srsHint"><span><span id="srsHintText"></span><span id="srsHintStatus" role="status"></span></span> <button …beze změny…>Vrátit</button></p>
   ```
   Obal je nutný: `.srs-hint` je flex s `gap`, prázdný druhý prvek by hlášku po ✓/✗ posunul.
   ```js
   // kind: "" = hláška po hodnocení, "undone" / "failed" = výsledek Vrátit (oznámí se čtečce)
   function setSrsHint(text, kind = "") {
     srsHintKind = kind;
     srsHintTextEl.textContent = kind ? "" : text;
     srsHintStatusEl.textContent = kind ? text : "";
     flashcardUndoBtn.hidden = !text || !flashcardUndo;
   }
   ```
   `let srsHintKind = ""` patří vedle `flashcardUndo` (před první `buildFlashcardDeck()`).
2. **Kartičky, volání.** Úspěch: `setSrsHint(t("common.undone", { word: undo.key }), "undone")` místo
   `setSrsHint("")`. Odmítnutí: `setSrsHint(t("common.undoFailed"), "failed")`. Pořadí kroků a fokus
   se nemění.
3. **Mizení v Kartičkách.** Na začátek `goToFlashcard`: `if (srsHintKind === "undone") setSrsHint("");`.

   | Událost | Potvrzení | Hláška po ✓/✗ a „Vrátit“ | Odmítnutí |
   |---|---|---|---|
   | Předchozí / Další / Zamíchat | zmizí | zůstane | zůstane (jako dnes) |
   | Nové hodnocení | nahradí se (`kind` je `""`, `goToFlashcard` ho nesmaže) | nahradí se | nahradí se |
   | `buildFlashcardDeck` | zmizí | zmizí | zmizí |
   | Otočení, `refreshOpenDeck`, tik, zrušený `swap`, druhé Ctrl+Z | zůstane | zůstane | zůstane |

4. **Slovo dne, potvrzení.** Nový stálý prvek **před** `#wodContent`, uvnitř nesmí být mezera:
   ```html
   <p id="wodStatus" class="wod-known-note wod-undone" role="status"></p>
   ```
   `renderWordOfDay(after)` dostane `{ undone: slovo }` a hned za řádkem, který maže `wodUndo`, nastaví
   `wodStatusEl.textContent = after.undone ? t("common.undone", { word: after.undone }) : "";`.
   Každý další render ho tak smaže; 🔊, čtení a význam slova nerenderují. CSS
   `.wod-undone:empty { margin: 0; padding: 0; }`, **ne** `display: none` (region by zmizel ze stromu
   přístupnosti). Místo na obrazovce je stejné jako u poznámky „Už znám“.
5. **Slovo dne, větev `undo`:**
   ```js
   renderWordOfDay(done ? { undone: undo.key } : { undoFailed: true });
   window.scrollTo(0, 0);
   wodContentEl.querySelector(…)?.focus({ preventScroll: true }); // beze změny
   ```
   Zastaralé klepnutí (`!undo`) zůstává bez textu i rolování. Odmítnutí do `#wodStatus` nepíše,
   čte se fokusem, tedy jednou.
6. **Odmítnutí ve Slově dne.** Třídy v HTML zůstávají. Za `.wod-known-note` přijde
   `.wod-undo-failed { background: var(--surface); border: 1px solid var(--border-strong); }`. Okraj ho
   oddělí i v prázdném stavu, který má podklad `--surface`. Text `--text`: 16,7 : 1 / 14,1 : 1.
7. **Zkratka v tlačítku:**
   ```css
   @media (min-width: 820px) and (hover: hover) and (pointer: fine) {
     .undo-btn::after {
       content: "Ctrl+Z";
       content: "Ctrl+Z" / "";
       margin-left: 0.5rem; font-size: 0.78rem; font-weight: 500; color: var(--text-muted);
     }
     :root[data-keys="apple"] .undo-btn::after { content: "⌘Z"; content: "⌘Z" / ""; }
   }
   ```
   Tlačítko je už flex s `nowrap` a `min-height: var(--tap)`, výška se nemění. Kontrast světlý / tmavý:
   6,1 / 7,1, při najetí (`--accent-soft`) 4,95 / 5,9.
8. **Platforma.** Čistá funkce na nejvyšší úrovni za blokem Theme (mimo bloky, které testy vytahují):
   `function isApplePlatform(platform) { return /^(mac|iphone|ipad|ipod)/i.test(platform || ""); }`.
   Jednou při startu: `if (isApplePlatform(navigator.userAgentData?.platform || navigator.platform))
   document.documentElement.dataset.keys = "apple";`
9. **Zkratky a fokus.** `shortcutAction`, `keyTargetKind` ani listener se nemění. Po vrácení je tlačítko
   skryté nebo chybí, takže `undoAvailable` je `false` a druhé Ctrl/⌘+Z potvrzení nechá.
10. **Rámeček fokusu.** Spočtený kontrast `--accent` k podkladu je všude nad 7 : 1 (stránka 10,0 / 9,7;
    pruh 11,1 / 12,1; zelená poznámka 9,2 / 7,2). Změna CSS se nepředpokládá. Změřit v prohlížeči:
    `.wod-word` těsně sousedí s romaji (mezera 0, rámeček sahá 4 px ven). Kdyby zakrýval text, pak jen
    `.wod-word:focus-visible { outline-offset: -2px; }`.

## Dopad na kód

- `i18n.js`: `common.undone` jako funkce, CS `Vráceno: ${p.word}`, EN `Undone: ${p.word}`.
- `index.html`: obal a `#srsHintStatus` v `#srsHint`, `#wodStatus` před `#wodContent`.
- `app.js`: `isApplePlatform`, `srsHintKind`, `srsHintStatusEl`, `setSrsHint`, `goToFlashcard`,
  `undoFlashcardRating`, `wodStatusEl` (hned za `wodContentEl`), `renderWordOfDay`, větev `undo`,
  komentáře u nich.
- `style.css`: body 4, 6 a 7, případně 10.
- `CLAUDE.md` a testy podle plánu. Nové soubory ani závislosti nevznikají.

## Změny datového modelu

Žádné. `localStorage`, `sessionStorage` i záloha beze změny, `srsHintKind` je jen v paměti.

## Plán implementace

Po každém kroku musí projít `node --test` (dnes 392) a appka jde spustit.

1. **Texty.** `common.undone`; přesné znění v `tests/texty-po-ux-kole.test.js`.
   *Hotovo:* projde i `i18n.test.js` a `ui-copy.test.js`.
2. **Kartičky** (řešení 1–3). `tests/flashcard-review-flow.test.js`:
   - ř. ~993: přesné HTML `#srsHint` upravit na nový obal; samotné tlačítko zůstává beze změny;
   - `hintText` číst jako součet `srsHintText` + `srsHintStatus`, aby stávající kontroly platily;
   - první test Vrátit: místo prázdného řádku čekat „Vráceno: 語1“ ve `srsHintStatus` a prázdný
     `srsHintText`;
   - počet zápisů `srsHintTextEl.textContent =` zůstává 1, totéž přidat pro `srsHintStatusEl`;
   - nové: každý řádek tabulky z řešení 3, `keepPending` + `flush` potvrzení nesmaže, vrátit →
     ohodnotit (status prázdný) → vrátit (znovu vyplněný), hodnocení status nikdy neplní, odmítnutí ano.

   *Hotovo:* testy projdou, v náhledu ✓ a Ctrl+Z ukáže „Vráceno: …“ a Další ho smaže.
3. **Slovo dne** (řešení 4–6). `tests/wod-undo-flow.test.js`:
   - falešný `document` musí pro `wodStatus` vracet prvek (dnes `null`, jinak spadnou všechny testy
     souboru), přidat pomůcku `status()`;
   - úspěch: status má vrácené slovo i po půlnoci, `html()` je dál shodné s `htmlBefore`, `calls.scroll`
     se zvýší, fokus `.wod-word`; další render, known, learn i next status smažou;
   - odmítnutí: status prázdný, `scroll` se zvýší, fokus `.wod-undo-failed`; zastaralé klepnutí: status
     prázdný a `scroll` beze změny.

   `tests/uz-znam.test.js` se nemění a musí projít: řádek mazání `wodUndo` zůstává druhý ve funkci,
   HTML tlačítka i hlášky je stejné, volání dál začíná `renderWordOfDay(done`.
   `tests/ux-ui-markup.test.js`: `#wodStatus` je prázdný, má `role="status"` a stojí před `#wodContent`;
   `#srsHint` sám `role` nemá; pravidlo `.wod-undo-failed` nemá `--correct*` ani `--wrong*`;
   `.wod-undone:empty` nemá `display: none`.

   *Hotovo:* testy projdou, odmítnutí je v náhledu neutrální.
4. **Zkratka v tlačítku** (řešení 7–8). `tests/undo.test.js`: `isApplePlatform` pro `MacIntel`, `macOS`,
   `iPhone` → ano; `Win32`, `Windows`, `Linux x86_64`, `""`, `undefined` → ne.
   `tests/ux-ui-markup.test.js`: `::after` je jen v uvedené `@media` a má variantu `/ ""`.
   *Hotovo:* od 820 px s myší je zkratka vidět, pod 820 px ne, a po přepnutí jazyka zůstane.
5. **Regrese.** `keyboard-shortcuts`, `keyboard-listener` a `vratit-fokus-cil` projdou **bez úprav**.
6. **Prohlížeč**, oba motivy, 375 a 1280 px, navíc 320 px (service worker v náhledu odregistrovat):
   - pozice karty, ✓/✗ a řady Předchozí/Zamíchat/Další před vrácením a po něm (bod 8);
   - どういたしまして na 320 px nepřeteče (bod 10); výška tlačítka se zkratkou a bez ní;
   - odrolované Slovo dne + Ctrl+Z skončí nahoře; prázdný `#wodStatus` má výšku 0;
   - rámeček na všech prvcích bodu 23, karta otočená i neotočená;
   - v panelu přístupnosti je název tlačítka jen „Vrátit“;
   - po vrácení mezerník otočí kartu, šipky hodnotí, Tab pokračuje z karty nebo slova.

   *Hotovo:* výsledky bodů 8, 12, 17, 23 a 24 jsou v závěrečné zprávě (bod 25).
7. **`CLAUDE.md`** ve stejném commitu: odstavec Vrátit (potvrzení, `srsHintKind`, `#srsHintStatus`,
   `#wodStatus`, rolování nahoru, neutrální odmítnutí), Klávesové zkratky (viditelný popisek,
   `data-keys`), seznam `docs/` a počet testů.

`?v=` ani `CACHE_NAME` se v tomto commitu nezvedají.

## Rizika a co může selhat

- **Verze před pushem.** Verze 13 / v14 už jsou na `origin/main`. Commit téhle změny je nezvedá, ale
  před příštím pushem se zvednout **musí** (14 / v15), jinak nainstalovaná appka změnu nedostane.
- **Čtečky.** Fokus na kartu nebo slovo jde hned po změně statusu a některá čtečka může zdvořilé
  oznámení přeskočit. Automaticky to ověřit nejde, chce to zkoušku s NVDA. Časovač zatím nepřidávat.
- **Mezera uvnitř `#wodStatus`** (třeba po formátování HTML) by zrušila `:empty` a nad slovem by zůstal
  zelený proužek. Hlídá test z kroku 3.
- **Pořadí v CSS.** `.wod-undo-failed` a `.wod-undone:empty` musí být za `.wod-known-note`.
- **Výška řádku na 320 px.** Delší hláška po ✓/✗ se může zalomit nad `--tap` a řada pod ní by se po
  vrácení posunula. Karta a ✓/✗ jsou nad řádkem, těch se to netýká. Ověřit v kroku 6.
- **`⌘`** v přibaleném písmu není, na Macu ho dodá systém. `fonts.test.js` ho nevyžaduje a písma se
  negenerují.

## Neporušitelná pravidla

Spec žádnému neodporuje. Data ani záloha se nemění (1, 2), vrácení slovo nezavádí (4), texty jsou
z `i18n.js`, slovo z `data.js` a zapisují se přes `textContent` (5, 7), nic nejde na síť (6).

## Co tento návrh vědomě neřeší

- Nápovědu k ostatním zkratkám, Znovu a víc kroků zpět.
- Oznamování hodnocení ✓/✗ a poznámky „Už znám“ čtečkám.
- Smazání hlášky odmítnutí v Kartičkách při Předchozí/Další (zůstává jako v kole 2).
- Revizi fokusu mimo prvky z bodu 23.
