# Návrh: Shrnutí sezení – počty sedí na slova

## Co řešíme

Spec `docs/specs/shrnuti-pocty-slova.md` (t-772c1d0c), navazuje na
`docs/design/shrnuti-opravena-slova.md`: souhrn pojmenuje, že počítá odpovědi, a slovo se 2 a více
chybami ukáže jejich počet, aby součet chyb u slov odpovídal ✗ v souhrnu.

`localStorage` ani záloha se nemění, žádná nová závislost. Mění se jen dočasné sezení
v `sessionStorage`.

## Zvažované varianty

**Kde držet počty**

| Varianta | Pro | Proti |
|---|---|---|
| A: nové pole `misses` = objekt slovo → počet vedle `missed` a `fixed` | Dosavadní pole a jejich pravidla beze změny. Přesun mezi seznamy se počtů netýká. | Další údaj, který se musí při čtení ověřit proti `wrong`. |
| B: `missed`/`fixed` jako pole `{slovo, počet}` | Počet je přímo u slova. | Mění tvar polí, který spec zachovává; stará appka by sezení zahodila. |
| C: pole počtů souběžné s `[...missed, ...fixed]` | Kratší zápis. | Závisí na pořadí, rozbije se při vynechání slova nebo duplicitě. |

**Souhrn pro čtečku**

| Varianta | Pro | Proti |
|---|---|---|
| A: druhý, vizuálně skrytý odstavec; viditelný má `aria-hidden` | Oba se plní přes `textContent`, testy souhrnu mění jen text. | Dva prvky, které se skrývají společně. |
| B: `aria-label` na `<p>` | Jeden prvek. | Na odstavci není spolehlivě podporovaný. |
| C: dva `<span>` v jednom `<p>` | Jeden odstavec. | Přepis asi 25 očekávání v testech bez užitku. |

## Zvolené řešení

V obou případech A.

- **Paměť:** `reviewSession.misses` = `{ [index karty]: počet ✗ }`, nebo `null` = počty neznámé.
- **Přičítá jen ✗** v `recordReviewAnswer`. ✓ nechá stejnou referenci. `null` zůstává `null` až do
  `emptyReviewSession()`.
- **Neměnnost:** ✗ vytvoří nový objekt, starý se nemění. `flashcardUndo.session` je odkaz na sezení
  před hodnocením, takže Vrátit nepotřebuje žádnou úpravu. `session.misses[i]++` by snímek
  rozbilo, proto je zakázané a hlídá ho test.
- **Obětováno:** `misses` jde odvodit jen spolu s `wrong`; shodu drží jedna funkce a kontrola
  při čtení, ne sama struktura dat.

## Změny datového modelu

`sessionStorage` `hiragana-review-session`:

```json
{ "v": 1, "day": "2026-12-21", "right": 2, "wrong": 4, "missed": ["猫", "山"], "fixed": ["犬"],
  "misses": { "猫": 2, "山": 1, "犬": 1 }, "closed": true, "started": 1766304000000 }
```

- `misses` je nepovinné, klíče jsou klíče slov jako v `missed` a `fixed`. Neznámé počty se zapíšou
  jako `null`.
- `v` zůstává 1: stará appka pole ignoruje, nová přijme sezení bez něj. Migrace není potřeba.

Pravidla čtení (počítá se nad **uloženými** klíči, před vynecháním slov mimo `FLASHCARDS`):

1. Každé slovo z `missed` a přijatého `fixed` má celé číslo ≥ 1 a součet = `wrong` → počty platí.
2. Jinak, je-li `wrong` = počet různých uložených slov → každé má 1.
3. Jinak `misses: null`. Zbytek sezení se přijme jako dnes.
4. Slovo mimo `FLASHCARDS` se vynechá i s počtem. Přebytečné klíče v `misses` se ignorují.

## Dopad na kód

### `app.js` – čisté funkce

- `emptyReviewSession()`: přidat `misses: {}`.
- `recordReviewAnswer`, větev ✗ (větev ✓ beze změny, pole přenese `...session`):

  ```js
  // Always a new object: "Vrátit" keeps the previous session as its snapshot.
  const misses = session.misses
    && { ...session.misses, [cardIndex]: (session.misses[cardIndex] || 0) + 1 };
  ```

- `serializeReviewSession`: přidat

  ```js
  misses: session.misses && Object.fromEntries(
    [...session.missed, ...session.fixed].map(i => [keyOfIndex(i), session.misses[i]])),
  ```

- `parseReviewSession`: přečíst `misses` ze `stored`, za výpočet `fixedKeys` a `fixedIndices` přidat

  ```js
  const listed = [...new Set([...missed, ...fixedKeys])];
  const given = misses !== null && typeof misses === "object" ? misses : {};
  let perWord = listed.map(key => given[key]);
  if (!perWord.every(n => Number.isSafeInteger(n) && n >= 1)
    || perWord.reduce((sum, n) => sum + n, 0) !== wrong) {
    perWord = listed.length === wrong ? listed.map(() => 1) : null;
  }
  const missesByIndex = perWord && {};
  if (perWord) listed.forEach((key, pos) => {
    const i = indexOfKey(key);
    if (i !== -1) missesByIndex[i] = perWord[pos];
  });
  ```

  a vrátit `misses: missesByIndex`. Doplnit komentáře nad blokem i nad funkcí.

### `app.js` – DOM

- Nový `flashcardSummarySpokenEl` (`#flashcardSummarySpoken`). `renderReviewSummary` mu nastaví
  stejné `hidden` jako `#flashcardSummary` a `textContent` z `fc.summarySpoken` se stejnými
  parametry.
- `fillSummaryWords(el, labelKey, indices, misses)`: za význam slova, jen když `misses` není `null`
  a počet je aspoň 2:

  ```js
  const count = document.createElement("span");
  count.className = "flashcard-miss-count";
  count.setAttribute("aria-hidden", "true");
  count.textContent = t("fc.missCount", { n });
  const spoken = document.createElement("span");
  spoken.className = "sr-only";
  spoken.textContent = t("fc.missCountSpoken", { n });
  el.append("\u00a0", count, spoken);
  ```

  Pevná mezera před číslem drží počet u posledního slova významu, druhá je uvnitř „2 ✗“.
  Počet je bez závorek, protože významy samy často závorkou končí („otec (můj) 2 ✗“).
  Skrytý text je až za viditelným, aby spoj s významem nepřerušil. Oba prvky jsou mimo
  `<span lang="ja">`. Bez `innerHTML`.
- `answerFlashcard`, `undoFlashcardRating`, `buildFlashcardDeck` a uložení/obnova sezení: beze
  změny, pracují s celým objektem.

### `index.html`

`#flashcardSummary` dostane `aria-hidden="true"`, hned za něj:

```html
<p class="sr-only" id="flashcardSummarySpoken" hidden></p>
```

Pořadí `#flashcardMissed` + `#flashcardFixed` zůstává, pravidlo `:has(+ …)` platí dál.

### `style.css`

`.sr-only` v projektu chybí, přidat ji a styl počtu:

```css
/* Number of mistakes after the meaning ("2 ✗"), set apart without brackets. */
.flashcard-miss-count {
  color: var(--text-muted);
  font-weight: 700;
}

/* Text for screen readers only; out of flow, so it never affects the layout. */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

Kontrast počtu na `--surface`: 6,1 : 1 ve světlém a 7,1 : 1 v tmavém motivu. Mezera mezi řádky (kritérium 23) už v CSS je, jen ověřit.

### `i18n.js`

| Klíč | CS | EN |
|---|---|---|
| `fc.summary` | `Hotovo, ${czechAnswers(n)}: ${right}\u00a0✓ · ${wrong}\u00a0✗` | `Done, 1 answer: …` / `Done, ${n} answers: …` |
| `fc.summarySpoken` | `Hotovo, …: ${right} správně, ${wrong} chybně` | `Done, …: ${right} right, ${wrong} wrong` |
| `fc.missCount` | `${n}\u00a0✗` | totéž |
| `fc.missCountSpoken` | `${n} chyby` pro n < 5, jinak `${n} chyb` | `${n} mistakes` |

Vedle `czechDays` přidat `czechAnswers(n)`: 1 odpověď, 2–4 odpovědi, jinak odpovědí (tedy i 21, 22
a 104). `fc.missCount*` se volá jen pro n ≥ 2. `prog.answers` se nemění (mimo rozsah).

### Dopad na existující testy

- **Plné tvary sezení** (`deepStrictEqual`) v `review-summary.test.js`, `review-session.test.js`
  (i `EMPTY` a `open`) a `flashcard-review-flow.test.js`: doplnit `misses`. Pomocník `counts`
  zůstane beze změny, jeho očekávání tedy také. Pozor na odvozené hodnoty:
  - `raw(...)` s `wrong: 2` a dvěma slovy → každé 1;
  - `rawF({})` s `wrong: 3` a jedním slovem → `null`;
  - `rawF` se dvěma platnými `fixed` → každé 1;
  - uložené slovo mimo karty (tok, ř. ~612) → `{ 1: 1 }`.
- **Text souhrnu** v `flashcard-review-flow.test.js`: všechna „Hotovo N:“ a „Done N:“ na nový tvar.
- **Řádek slov:** jen ř. ~1151 (語1 má dvě ✗) → `…slovo1\u00a02\u00a0✗2 chyby`; `childrenText`
  spojuje i text pro čtečku. Ostatní slova mají 1 chybu a nemění se.
- **Falešný DOM:** `flashcardSummarySpoken` přidat mezi prvky, které začínají skryté.
- `i18n.test.js` a `ui-copy.test.js` musí projít; do prvního přibudou tvary čísel.

Nové testy:

- `review-summary.test.js`: kritéria 1–4; do testu náhodných posloupností přidat součet `misses` =
  `wrong` a shodu klíčů s `missed` + `fixed`; zmrazený vstup (`Object.freeze` na sezení, polích
  i `misses`) po ✗ i ✓ nespadne a nezmění se; `null` zůstane `null`.
- `review-session.test.js`: uložení a načtení s počty (i `null`), každý případ z kritéria 16, obě
  větve kritéria 14, vynechané slovo (15).
- `flashcard-review-flow.test.js`: 5, 6, 7, 11–13, neznámé počty a další ✗, text pro čtečku
  a `aria-hidden`, `innerHTML === ""`.
- `i18n.test.js`: 1, 2, 4, 5, 21, 22, 104 v CS i EN (10).

### `CLAUDE.md`

Nový text souhrnu, `misses` v popisu Opakování a v tvaru `hiragana-review-session`, odkaz na spec
a návrh, počet testů. Ten je už teď zastaralý: uvádí 392, `node --test` jich spustí 405.

## Plán implementace

1. **Počítání a uložení:** čtyři čisté funkce, úprava plných tvarů a nové jednotkové testy.
   Hotovo: `node --test` projde, vzhled beze změny.
2. **Texty a zobrazení:** `i18n.js`, `index.html`, `style.css`, `renderReviewSummary`,
   `fillSummaryWords`, tokové testy. Hotovo: `node --test` projde a ✗, „Další dávka“, ✗ ukáže
   „Hotovo, 2 odpovědi: 0 ✓ · 2 ✗“ a „2 ✗“ u slova.
3. **Kontrola v prohlížeči** (20–24) se syntetickými daty na záložním portu, aby se nedotkla
   Martinova pokroku; service worker v náhledu odregistrovat. CS i EN, 320, 375 a 1280 px, oba
   motivy. Data: どういたしまして (nejdelší slovo), 休む „odpočívat; mít volno; chybět (ve škole)“
   (nejdelší český význam), 20 slov v řádku. Hotovo: `scrollWidth <= clientWidth` stránky
   i rámečku, „N ✗“ na stejném řádku jako konec významu, ve stromu přístupnosti je souhrn
   i počet jen slovy.
4. **`CLAUDE.md`** a jeden commit. Hotovo: popis odpovídá kódu.

`?v=` ani `CACHE_NAME` se v této změně nezvedají. Nepushnutý `a6a7513` je také nezvedl, takže je
nutné zvednout je jednou před pushem.

## Rizika a co může selhat

- **Mutace `misses`** by tiše rozbila Vrátit. Hlídá ji test se zmrazeným vstupem.
- **Zalomení na 320 px:** souhrn je delší. Číslo a značku drží pohromadě pevná mezera
  v `fc.summary`, zbytek posoudit v kroku 3.
- **Vynechané slovo a druhé přepnutí jazyka:** po vynechání už součet nesedí na `wrong`, takže další
  načtení dá neznámé počty. Kritérium 15 tak platí jen pro první načtení. Vyžaduje odebrání slova
  z `data.js` během sezení a dvě přepnutí; výsledek nelže, jen počty neukáže. Přijato.
- **Čtečka:** strom přístupnosti ověří obsah, ne skutečnou výslovnost.

## Co tento návrh vědomě neřeší

- Sloučení `missed`, `fixed` a `misses` do jedné struktury (samostatný refaktor).
- Vše, co spec uvádí v části Mimo rozsah.

## Soulad s Neporušitelnými pravidly

Bez rozporu. Pokrok, záloha (1, 2) ani zavádění do SRS (4) se nemění, den zůstává místní (3), texty
jdou přes `textContent` (7) a data zůstávají v prohlížeči (6).
