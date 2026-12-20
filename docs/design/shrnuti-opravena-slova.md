# Návrh: Shrnutí sezení – opravená slova (✗ → ✓)

> Řešení **nemění** localStorage (`hiragana-srs`, `hiragana-kana-stats`, `hiragana-activity`,
> `hiragana-word-of-day`) ani zálohu (`BACKUP_VERSION`, `BACKUP_KEYS`) a nepřidává závislost.
> Jediná změna uložených dat: sessionStorage `hiragana-review-session` dostane nepovinné pole
> `fixed` při zachování `v: 1`, s tolerantním čtením (stejný postup jako u `started`
> v `docs/design/sezeni-opakovani-pokracuje.md`).

## Co řešíme

Spec `docs/specs/shrnuti-opravena-slova.md` (backlog t-70405666), navazuje na
`docs/design/karticky-shrnuti-sezeni.md` a `docs/design/sezeni-opakovani-pokracuje.md`:
shrnutí Opakování ukáže pod „Ještě neumíš“ řádek „Opraveno: …“ se slovy, která v sezení dostala
✗ a jejich poslední hodnocení je ✓, aby každé ✗ v „Hotovo N: X ✓ · Y ✗“ patřilo k viditelnému slovu.

## Zvažované varianty

**Kde držet opravená slova**

| Varianta | Pro | Proti |
|---|---|---|
| A: nové pole `fixed` (indexy karet) v `reviewSession`, vedle `missed` | Stejný tvar jako `missed` (indexy v paměti, klíče v sessionStorage), stejné helpery a testy. Vrátit funguje bez změny – `flashcardUndo.session` je snímek celého sezení. Pořadí oprav je dané pořadím v poli. | Další pole, které musí `parseReviewSession` hlídat (průnik s `missed`, `missed + fixed <= wrong`). |
| B: místo `missed` jedno pole „slova s ✗“ + poslední výsledek u každého (`{i, last}`) a `missed`/`fixed` odvozovat | Jeden zdroj pravdy, invarianty platí z konstrukce. | Mění tvar `missed` v paměti i v sessionStorage – rozbije kompatibilitu `v: 1` se starou appkou (SW mezi uložením a reloadem), přepis desítek testů a `renderReviewSummary`; pořadí oprav by se muselo nést zvlášť. Nepřiměřené k featuře. |
| C: `fixed` jen v paměti, do sessionStorage neukládat | Žádná změna sessionStorage. | Po přepnutí jazyka by ukončené sezení znovu ukázalo „1 ✗“ bez slova – přesně chyba, kterou spec řeší (spec ji zamítá). Odvodit `fixed` z počtů nejde. |

**Verze sessionStorage:** `v: 1` + nepovinné `fixed` (zvoleno) vs. `v: 2`. Stejná úvaha jako
u `started`: stará appka cizí pole ignoruje, nová přijme starý tvar s prázdným `fixed`; `v: 2` by
stará appka zahodila celé sezení.

**Řádek ve shrnutí:** nový `<p id="flashcardFixed">` (zvoleno) vs. připsat „Opraveno“ do
`#flashcardMissed`. Samostatný prvek se skrývá nezávisle (kritéria 9–11) a test ho najde podle id.

## Zvolené řešení

Varianta A. `reviewSession` dostane `fixed: number[]` (indexy karet, každý nejvýš jednou, nikdy
zároveň v `missed`). Přechody počítá jen čistá `recordReviewAnswer`:

- ✗: slovo do `missed` (když tam není, na konec), z `fixed` pryč; `wrong + 1`.
- ✓ na slovo z `missed`: z `missed` pryč, na **konec** `fixed` (pořadí = okamžik opravného ✓); `right + 1`.
- ✓ na slovo mimo `missed` (nikdy ✗, nebo už ve `fixed`): obě pole beze změny (stejné reference).

Invariant `missed.length + fixed.length <= wrong` platí sám: každé slovo v jednom z polí má
v sezení aspoň jedno ✗ a pole jsou disjunktní. Všechny karty do sezení nezapisují (beze změny,
větev `if (flashcardMode === "review")` v `answerFlashcard`).

Vrátit (kritéria 16, 17) **nepotřebuje žádnou změnu**: `undoFlashcardRating` vrací
`reviewSession = undo.session`, tj. snímek celého sezení před hodnocením včetně `fixed`
a pořadí. Totéž „Další dávka“ (`{ ...reviewSession, closed: false }` pole zachová) a nové
sezení (`emptyReviewSession()` → prázdné `fixed`).

Obětováno: B by invarianty držela strukturou; tady je drží jedna funkce plus kontrola při čtení.

## Dopad na kód

### `app.js` – čisté helpery (blok u `emptyReviewSession`, ř. ~504–580, nejvyšší úroveň, bez DOM)

- Komentář nad blokem doplnit: `fixed` = indexy slov, která v sezení měla ✗ a poslední hodnocení
  ✓, v pořadí oprav; slovo nikdy v `missed` i `fixed` zároveň.
- `emptyReviewSession()` → `{ right: 0, wrong: 0, missed: [], fixed: [], day: null, started: null, closed: false }`.
- `recordReviewAnswer(session, cardIndex, correct, day, at = null)` – signatura beze změny:
  ```js
  if (correct) {
    const wasMissed = session.missed.includes(cardIndex);
    const missed = wasMissed ? session.missed.filter(i => i !== cardIndex) : session.missed;
    const fixed = wasMissed ? [...session.fixed, cardIndex] : session.fixed;
    return { ...session, right: session.right + 1, missed, fixed, ...timing };
  }
  const missed = session.missed.includes(cardIndex) ? session.missed : [...session.missed, cardIndex];
  const fixed = session.fixed.includes(cardIndex) ? session.fixed.filter(i => i !== cardIndex) : session.fixed;
  return { ...session, wrong: session.wrong + 1, missed, fixed, ...timing };
  ```
  Komentář nahradit: „✓ moves a missed word to the end of `fixed`; ✗ moves it back. The ✗
  already counted stays in `wrong`.“
- `serializeReviewSession` – přidat `fixed: session.fixed.map(keyOfIndex)` (vždy, i prázdné);
  `v` zůstává 1. Komentář: „`fixed` is optional for the reader (added later, like `started`).“
- `parseReviewSession` – povinná pole a jejich odmítnutí beze změny. Nové nepovinné `fixed`
  z `stored.fixed`:
  ```js
  const fixedKeys = Array.isArray(fixed) && fixed.every(k => typeof k === "string")
    && missed.length + fixed.length <= wrong ? fixed : [];
  const fixedIndices = [];
  fixedKeys.forEach(key => {
    const i = indexOfKey(key);
    if (i !== -1 && !indices.includes(i) && !fixedIndices.includes(i)) fixedIndices.push(i);
  });
  return { right, wrong, missed: indices, fixed: fixedIndices, day, started: start, closed };
  ```
  Chybějící / ne-pole / s ne-řetězcem / `missed.length + fixed.length > wrong` (počítáno na
  uložených polích, stejně jako dnešní `missed.length > wrong`) → `fixed: []`, zbytek sezení
  platí (kritéria 19, 20, 23). Neznámé slovo a duplicita se vynechají (21), slovo zároveň
  v `missed` zůstane jen v `missed` (22). Doplnit do komentáře nad funkcí.

### `app.js` – DOM

- U ř. ~840: `const flashcardFixedEl = document.getElementById("flashcardFixed");`
- `renderReviewSummary()` – smyčku slov vytáhnout do pomocné funkce
  `fillSummaryWords(el, labelKey, indices)` (deklarace hned nad ní; pracuje s DOM, proto se
  netestuje extrakcí, ale tokovým testem): `el.replaceChildren(document.createTextNode(t(labelKey)))`,
  pak slova přesně jako dnes (` ·` mezi slovy, `<span class="flashcard-missed-word" lang="ja">`,
  nezlomitelná mezera + `cardMeaning(card)`), vše přes `textContent`/text nody (kritérium 13).
  V `renderReviewSummary`:
  `flashcardFixedEl.hidden = !show || s.fixed.length === 0;` vedle stávajícího řádku pro
  `flashcardMissedEl`, a za `return` při `!show` volat `fillSummaryWords` pro
  `flashcardMissedEl` / `"fc.missed"` / `s.missed` a `flashcardFixedEl` / `"fc.fixed"` / `s.fixed`.
  Výstup pro „Ještě neumíš“ musí zůstat znak po znaku stejný (hlídají existující testy).
- `answerFlashcard`, `undoFlashcardRating`, `buildFlashcardDeck`, `restoreReviewSession`,
  `saveReviewSessionForReload`, `takeSavedReviewSession` – **beze změny** (pracují s celým
  objektem sezení). Ověřeno: jiné místo, které by skládalo sezení literálem, v `app.js` není
  (`missed:` jen v helperech výše).

### `index.html`

Za `#flashcardMissed` (ř. ~122) uvnitř `#flashcardEmpty`:
```html
<p class="flashcard-missed flashcard-fixed" id="flashcardFixed" hidden></p>
```
Bez `data-i18n` (text staví JS). Pořadí prvků = pořadí řádků ve spec (počty, Ještě neumíš, Opraveno).

### `style.css`

Řádek i slova přebírají vzhled z `.flashcard-missed` / `.flashcard-missed-word` (spec: bez
vlastní barvy či ikony, zalamování stejné). Jediné pravidlo navíc, aby mezi oběma seznamy nebyla
velká mezera 0,8rem určená pro konec bloku:
```css
.flashcard-missed:has(+ .flashcard-fixed:not([hidden])) { margin-bottom: 0.3rem; }
```
(`:has` – Chrome 105+, Safari 15.4+, Firefox 121+; ve starším prohlížeči jen větší mezera.)
Skrytý `#flashcardMissed` má `display: none`, takže jeho okraj se nepočítá.

### `i18n.js`

`"fc.fixed": "Opraveno:"` (CS, za `fc.missed`) a `"fc.fixed": "Corrected:"` (EN, za `fc.missed`).

### Testy (`tests/`)

- `review-summary.test.js` (čistá `recordReviewAnswer`, `emptyReviewSession`): nové testy pro
  kritéria 1–6 a 8 – ✗ → `missed`; ✗,✓ → `fixed`, `wrong` stejné; ✗,✓,✗ → zpět v `missed`;
  ✗,✓,✗,✓ → ve `fixed` jednou, `right = wrong = 2`; ✓ bez předchozího ✗ → nikde a stejné
  reference polí; pořadí `fixed` podle oprav (A ✗, B ✗, B ✓, A ✓ → `[B, A]`); invariant přes
  pevně danou delší posloupnost (smyčka přes několik pseudonáhodných sekvencí s pevným semínkem,
  kontrola disjunktnosti a `missed + fixed <= wrong` po každém kroku); nemutování vstupu.
  Upravit existující `deepStrictEqual` na plný tvar (přidat `fixed`) – ř. 29, 39, 46, 112.
- `review-session.test.js` (`serializeReviewSession`, `parseReviewSession`): kritéria 19–24 –
  serializace ukládá `fixed` klíči a `v: 1`; round-trip se `fixed`; starý tvar bez `fixed` →
  `fixed: []` a ostatní pole zůstanou; `fixed` jako řetězec / `null` / objekt / s číslem →
  `[]`, sezení platí; neznámé slovo a duplicita vynechané; slovo v obou → jen v `missed`;
  `missed + fixed > wrong` → `fixed: []`. Upravit `EMPTY` (ř. 33) a očekávané tvary (ř. 51–53,
  67–81, 122–124).
- `flashcard-review-flow.test.js` (tok přes reálné `app.js`): do seznamu prvků, které začínají
  skryté (ř. 106), přidat `"flashcardFixed"`; `counts` (ř. 71) rozšířit o `fixed`; očekávané
  plné tvary sezení (ř. 202, 223, 267, 455, 470, 480, 525, 532, 594, 602) doplnit o `fixed`.
  Nové toky: ✗ na slovo, posun hodin o 10 min + „Další dávka“, ✓ → shrnutí má
  `flashcardMissed.hidden === true`, `flashcardFixed` text „Opraveno: 語0\u00a0slovo0“
  a `innerHTML === ""` (9, 13); varianta s jedním chybným a jedním opraveným (10); sezení bez ✗
  → oba řádky skryté (11); Všechny karty: ✓ na slovo z `missed` sezení nezmění a řádek se
  neukazuje (7, 14); Vrátit po opravném ✓ → slovo zpět v `missed` (16) a Vrátit po ✗ na
  opravené slovo → zpět ve `fixed` na původním místě (17); přepnutí jazyka s uzavřeným sezením
  → `fixed` v sessionStorage jako klíče, po reloadu řádek „Corrected: 語0\u00a0slovo0 (en)“ (15, 18).
- `review-summary.test.js` (markup, ř. ~125): přidat `id="flashcardFixed"` a že je v HTML za
  `flashcardMissed`.
- `ui-copy.test.js` / `i18n.test.js`: bez úprav, nový klíč musí projít (25).

### `CLAUDE.md`

- Učení a pokrok → Kartičky → Opakování: věta „✓ v Opakování slovo z chybných (`missed`)
  odebere, počet ✗ zůstane“ nahradit: „✓ v Opakování přesune slovo z chybných (`missed`) na konec
  opravených (`fixed`, řádek „Opraveno“ `#flashcardFixed` pod „Ještě neumíš“), další ✗ ho vrátí;
  počet ✗ zůstane. Slovo je nejvýš v jednom z obou seznamů.“ Doplnit odkaz na spec
  `docs/specs/shrnuti-opravena-slova.md`.
- sessionStorage: tvar `{v: 1, day, right, wrong, missed: [klíče slov], fixed?: [klíče slov], closed, started?}`;
  „`fixed` je volitelné, chybějící nebo neplatné → prázdné, slovo zároveň v `missed` zůstane jen tam“.
- Seznam `docs/` doplnit o `shrnuti-opravena-slova.md` (design i spec); v Ověřování aktualizovat
  počet testů (dnes 340) na skutečný po změně.

### Cache-busting

`git log origin/main..HEAD` ukazuje nepushnuté commity (od `5efc5d2` po `5250ad5`) a ty už verzi
zvedly: `index.html` `?v=12 → 13`, `service-worker.js` `CACHE_NAME` `v13 → v14` a `APP_SHELL`
`?v=13`. Podle konvence se tedy **nezvedá nic** – zůstává `?v=13` a `hiragana-cache-v14`. Kdyby
mezitím proběhl push (implementátor ověří `git log origin/main..HEAD` těsně před commitem a že
`git diff origin/main -- service-worker.js` je prázdný), zvedne se jednou na `?v=14` /
`hiragana-cache-v15`.

## Změny datového modelu

- **Paměť** `reviewSession`: `{ right, wrong, missed: number[], fixed: number[], day, started, closed }`.
- **sessionStorage** `hiragana-review-session` (jen přes přepnutí jazyka):
  ```json
  { "v": 1, "day": "2026-12-20", "right": 2, "wrong": 2, "missed": ["いぬ"], "fixed": ["ねこ"], "closed": true, "started": 1766217600000 }
  ```
  Zápis vždy s `fixed` (i `[]`); čtení bez `fixed` je platné. Migrace není potřeba – klíč žije
  jeden reload a starý tvar se přijme s `fixed: []`.
- **localStorage a záloha: beze změny.**

## Plán implementace

1. **Čisté helpery** – `emptyReviewSession`, `recordReviewAnswer`, `serializeReviewSession`,
   `parseReviewSession` podle výše. Současně upravit očekávané tvary v `review-summary.test.js`,
   `review-session.test.js` a `flashcard-review-flow.test.js` (jen doplnění `fixed: []`
   / `fixed` v `counts`) a přidat nové jednotkové testy (1–8, 19–24).
   Hotovo: `node --test` prochází; appka běží beze změny vzhledu (řádek ještě neexistuje).
2. **Řádek ve shrnutí** – `index.html` (`#flashcardFixed`), `i18n.js` (`fc.fixed` CS/EN),
   `app.js` (`flashcardFixedEl`, `fillSummaryWords`, `renderReviewSummary`), `style.css`
   (pravidlo `:has`), harness v `flashcard-review-flow.test.js` (skrytý `flashcardFixed`)
   a tokové testy 7, 9–18. Hotovo: `node --test` prochází; v Browser panelu (port 8732, SW
   odregistrovat) cesta ✗ → po 10 min (nebo ručně posunutý `due` v `hiragana-srs`) „Další
   dávka“ → ✓ ukáže „Hotovo 2: 1 ✓ · 1 ✗“ a „Opraveno: …“, „Ještě neumíš“ skryté; po přepnutí
   na EN „Corrected: …“; do 420 px se řádek zalamuje jako „Ještě neumíš“; tmavý motiv.
3. **Dokumentace** – `CLAUDE.md` podle výše, počet testů. Hotovo: popis odpovídá kódu, `node --test`.
4. Cache-busting: nic (viz výše), jen ověřit před commitem. Jeden commit, např.
   „Flashcards: review summary lists corrected words“.

## Rizika a co může selhat

- **Zapomenutý plný tvar v testech** – desítky `deepStrictEqual` na sezení; neúplná úprava se
  projeví hned jako pád testu, ne tichá chyba.
- **Sezení bez `fixed` v paměti** by shodilo `recordReviewAnswer` (`session.fixed.includes`).
  Nevznikne: všechny cesty jdou přes `emptyReviewSession`, `parseReviewSession` nebo spread
  existujícího sezení. Tokový test s uloženým starým tvarem (19) to hlídá.
- **Index karty po aktualizaci `data.js`** – stejné jako u `missed`: v sessionStorage jsou klíče,
  neznámé se vynechají.
- **`:has` ve starém prohlížeči** – jen větší mezera mezi řádky, žádná funkční vada.
- **Stará verze appky čte nový zápis** (SW se aktualizuje mezi uložením a reloadem) – `fixed`
  ignoruje; shrnutí ukáže dnešní stav bez „Opraveno“. Přechodné, přijatelné.

## Co tento návrh vědomě neřeší

- Význam počtů „Hotovo N: X ✓ · Y ✗“ (dál hodnocení, ne slova).
- Sledování oprav ve Všech kartách, Kvízu a Psaní; proklik ze shrnutí na kartu; opakování jen
  chybných / opravených slov.
- Sjednocení `missed`/`fixed` do jedné struktury (varianta B) – případně samostatný refaktor.
- Přejmenování třídy `.flashcard-missed-word` na obecnější (dnes ji sdílí oba řádky).
