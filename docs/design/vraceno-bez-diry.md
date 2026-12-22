# Návrh: Slovo dne, „Vráceno“ bez díry

## Co řešíme

Spec `docs/specs/vraceno-bez-diry.md`: potvrzení po „Vrátit“ nesmí zabírat místo navíc, po 4 s zmizí
bez posunu a bez díry, a když je na obrazovce jiné slovo, řekne to.

## Zvažované varianty

| Varianta | Pro | Proti |
|---|---|---|
| A. `#wodStatus` zůstane viditelný a přes obsah se položí absolutně | jeden prvek | Polohu řádku pořadí (pod případným odkazem) musí počítat JS a přepočítávat při změně šířky i písma. CSS anchor positioning nemají všechny prohlížeče. |
| B. Potvrzení a řádek pořadí ve stejné buňce gridu | bez absolutní polohy | Delší text buňku zvětší a slovo posune. Porušuje bod 1. |
| C. Plovoucí hláška u kraje okna | nezávislá na obsahu | Zakrývá věty nebo tlačítka. Porušuje bod 4. |
| **D. Oznamování a vzhled zvlášť: `#wodStatus` jen pro čtečku, viditelná kopie uvnitř řádku pořadí** | Poloha čistě v CSS, sedí i po změně šířky, s odkazem i bez něj | Text je v DOM dvakrát, kopie musí mít `aria-hidden`. |

## Zvolené řešení

Varianta D.

**Umístění (1).** `.wod-ordinal` dostane `position: relative` a na konec dovnitř se vloží
`<span class="wod-undone" aria-hidden="true">`. Je absolutní, výšku řádku ani stránky tedy nemění.
Kotví se dole a roste **nahoru**: 0,35rem pod řádek (mezera k `.wod-head` je 0,5rem), nahoře využije
mezeru nad řádkem. Ta je vždy aspoň 1rem: okraj `.wod-review-link` (1rem), nebo horní okraj `main`
(1,1rem, na desktopu 1,75rem), případně okraj oznámení (1,2rem). Odkaz se nezakryje, dokud platí

    výška potvrzení <= výška řádku pořadí + 0,35rem + 1rem

Odhad pro どういたしまして (9 znaků) s „(přijde později)“, celkem asi 23 em. Šířky písma jsou odhad,
**rozhodne měření v kroku 3**:

| Šířka / písmo | Řádek pořadí | K dispozici | Potvrzení | Výška |
|---|---|---|---|---|
| 320 / 16 | 1 řádek, 21 px | 43 px | 0,88rem, 2 řádky | 40 px |
| 375 / 16 | 1 řádek, 21 px | 43 px | 0,88rem, 1–2 řádky | nejvýš 40 px |
| 320 / 32 | 2 řádky, 84 px | 128 px | 0,7rem, 3 řádky | 94 px |
| 375 / 32 | 1–2 řádky, 42–84 px | 85–128 px | 0,7rem, 2 řádky | 66 px |
| 1280 / 16 i 32 | 1 řádek | 43 / 85 px | 0,88rem, 1 řádek | nejvýš 28 / 45 px |

Menší písmo zapíná `@media (max-width: 15em)`. `em` se tu počítá z výchozího písma prohlížeče, pravidlo
tedy platí jen pro úzké okno se zvětšeným písmem; 0,7rem je při 32 px pořád 22 px.

**Skrytí řádku pořadí (4).** Žádné `visibility`, `opacity` ani `aria-hidden` na řádku. Kopie má
neprůhledný podklad `--correct-bg`, plnou šířku a výšku aspoň jako řádek, takže ho celý překryje.
Čtečce zůstává řádek dostupný a po zmizení není co vracet. `pointer-events: none` nezachytí klepnutí.

**Live region (3).** `#wodStatus` zůstává v `index.html` před `#wodContent`, stále v DOM, jen se třídou
`sr-only` (mimo tok, nulový vliv na rozvržení). Text se do něj zapisuje jednou za render. Kopie je
`aria-hidden`, oznámení je tedy jedno.

**Prázdný stav (2).** Po úspěšném „Vrátit“ nastat nemůže. Vrácení maže záznam SRS slova, takže aspoň jedno
slovo není zavedené a `resolveWordOfDay` vždy něco vybere. Potvrzený stav se slovem se ukáže i při
vrácení posledního slova. Větev `.flashcard-empty` proto viditelnou kopii nedostane; kdyby nastala
souběhem s jinou záložkou, oznámí se text jen čtečce. Odmítnuté vrácení v prázdném stavu se nemění.

**Po 4 s (5).** `expireWodStatus` vyprázdní live region a odebere kopii. Obojí je mimo tok, takže se
nepohne nic a slovo se nepřekreslí. Kopie je uvnitř `#wodContent`, každý další render ji smaže sám.

**Text pro jiné slovo.** Rozhoduje `after.undone !== state.key`, ne datum. Nový klíč
`wod.undoneOther`; `common.undone` se nemění, Kartičky tedy zůstanou stejné.

## Dopad na kód

### `index.html`

`<p id="wodStatus" class="sr-only" role="status"></p>` (dřív `wod-known-note wod-undone`).

### `i18n.js`

Za `wod.nth` v obou jazycích:
- cs: `"wod.undoneOther": (p) => \`Vráceno: ${p.word} (přijde později)\``
- en: `"wod.undoneOther": (p) => \`Undone: ${p.word} (comes later)\``

### `app.js`

- `expireWodStatus`: jen `wodStatusEl.textContent = ""` a
  `wodContentEl.querySelector(".wod-undone")?.remove()`. Měření výšky a třída `wod-undone-spent` zmizí.
- `renderWordOfDay`: `clearTimeout` zůstane na začátku, řádky se třídou a výškou se smažou. Text se
  spočítá až po určení `state` a před větví prázdného stavu:

  ```js
  const undoneText = !after.undone ? ""
    : t(state && state.key !== after.undone ? "wod.undoneOther" : "common.undone", { word: after.undone });
  wodStatusEl.textContent = undoneText; // jediný zápis za render
  if (undoneText) wodStatusTimer = setTimeout(expireWodStatus, UNDONE_SHOW_MS);
  ```

  Na konec `.wod-ordinal` se bez mezery přidá
  `${undoneText ? \`<span class="wod-undone" aria-hidden="true">${undoneText}</span>\` : ""}`.
  Slovo je klíč z `data.js`, pravidlo 7 o `innerHTML` platí.
- Upravit komentáře u `wodStatusEl`, `expireWodStatus` a `renderWordOfDay`.
- Obsluha kliknutí, ochrana 700 ms, fokus a rolování se nemění.

### `style.css`

Smazat `.wod-undone:empty` a `.wod-undone-spent:empty`. Do `.wod-ordinal` přidat `position: relative`. Přidat:

```css
/* "Vráceno: …" lies over the ordinal, out of flow, so nothing moves when it comes or
   goes. Opaque and at least as big as the ordinal; grows up into the 1rem above it. */
.wod-undone {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -0.35rem;
  min-height: calc(100% + 0.6rem);
  display: flex;
  align-items: center;
  padding: 0.15rem 0.5rem;
  background: var(--correct-bg);
  border-radius: 0.5rem;
  color: var(--text);
  line-height: 1.25;
  overflow-wrap: anywhere;
  pointer-events: none;
}

/* Narrow window with enlarged text (em = the browser's font size): must not reach the link above. */
@media (max-width: 15em) {
  .wod-undone { font-size: 0.7rem; }
}
```

Velikost 0,88rem dědí z řádku pořadí. Kontrast `--text` na `--correct-bg` je v obou motivech vysoko nad 4,5 : 1.

### Testy

`tests/wod-undo-flow.test.js`
- Harness: `querySelector(".wod-undone")` vrátí objekt s `remove()`, který span vyřízne z `innerHTML`.
  `spent`, `NO_SPACE`, `statusClasses` a `getBoundingClientRect` zrušit; přidat `shown()` = text kopie
  nebo `null`.
- Porovnání `html() === htmlBefore` hned po vrácení (dva testy) dělat bez kopie.
- „místo zůstane do dalšího renderu“ obrátit: ve 3999 ms je kopie i status, ve 4000 ms nic a HTML je
  přesně jako běžný render; bez renderu, fokusu a rolování. Falešný `wodStatusEl` nemá `style` ani
  `classList`, takže návrat k rezervované výšce test shodí.
- Jiné slovo po půlnoci: „(přijde později)“ / „(comes later)“; totéž slovo po půlnoci bez doplnění.
  Obojí v obou jazycích (harness potřebuje volbu `hiragana-lang`) a ve statusu i v kopii.
- Kopie má `aria-hidden="true"`, je uvnitř `.wod-ordinal` a text pořadí v něm zůstává.
- Poslední slovo z prázdného stavu: po vrácení je kopie vidět a prázdný stav ne.
- Odmítnutí (i v prázdném stavu a po půlnoci): bez kopie, status prázdný, text beze změny.
- Starý časovač: dosavadní testy ověří navíc kopii.

`tests/ux-ui-markup.test.js`
- `#wodStatus` má třídu `sr-only`, `role="status"`, je prázdný a před `#wodContent`.
- Testy `:empty` a `spent` nahradit: `.wod-ordinal` má `position: relative`; `.wod-undone` má
  `position: absolute`, `pointer-events: none`, neprůhledný `--correct-bg` a `min-height` od 100 %;
  `wod-undone-spent` v `style.css` ani `app.js` není. Část o `.wod-undo-failed` zůstává.

`tests/texty-po-ux-kole.test.js`: přesné znění `wod.undoneOther` v obou jazycích.

### `CLAUDE.md`

V odstavci Vrátit nahradit prázdné místo a `.wod-undone-spent` novým chováním (kopie přes řádek
pořadí, `#wodStatus` jen pro čtečku, `wod.undoneOther`). Opravit zmínku o `:empty`, přidat spec i návrh do výčtu a počet testů
(dnes 481). Verze `?v=` a `CACHE_NAME` až před pushem.

## Změny datového modelu

Žádné. Žádná nová závislost.

## Plán implementace

1. **Text a logika:** `i18n.js`, `app.js`, `index.html`, `style.css` najednou (samostatně by nechaly
   rozbitý vzhled). Hotovo, když appka po vrácení ukáže zelený pruh místo řádku pořadí.
2. **Testy** podle seznamu. Hotovo, když projde celé `node --test`.
3. **Prohlížeč:** 320, 375 a 1280 px, písmo 16 i 32 px, oba motivy a jazyky, s odkazem „K opakování“
   i bez něj, slovo どういたしまして v obou zněních. Písmo 32 px nastavit ve výchozím písmu prohlížeče;
   `font-size` na `<html>` nespustí `@media` v `em`. Hotovo, když:
   - polohy z bodu 1, `scrollY` a `scrollHeight` se v běžném stavu, s potvrzením a po něm liší
     nejvýš o 0,5 px, i po odrolování;
   - horní hrana `.wod-undone` je pod spodní hranou odkazu a spodní nad `.wod-head`;
   - `.wod-undone` má `scrollWidth <= clientWidth` a překrývá celý řádek pořadí.
4. **`CLAUDE.md`.** Hotovo, když v něm není `wod-undone-spent` a počet testů sedí.

## Rizika a co může selhat

- **Odhad zalomení.** Nejtěsnější je 320 / 16 (rezerva asi 3 px) a zvětšené písmo s jednořádkovým
  pořadím. Přesáhne-li pruh k odkazu, zmenšit písmo (0,8rem, v `@media` 0,65rem), ne posouvat obsah.
- **Delší slova v budoucnu.** Slovo nad 9 znaků může potřebovat další řádek; přeměřit.
- **Čtečka během 4 s** najde text v live regionu i řádek pořadí. Spec to dovoluje, po zmizení zbude jen řádek.
- **Dva texty.** Rozejít se nemohou, oba plní jedna proměnná v jednom renderu.

## Odchylky od spec

Žádná známá. Bod 5 je podložený odhadem, potvrdí ho až měření v kroku 3. Při 32 px na úzkém displeji
má potvrzení menší písmo (22 px) než řádek pořadí (28 px); je to cena za to, že nic jiného nezakryje.

## Co tento návrh vědomě neřeší

- Kartičky a jejich potvrzení, vzhled odmítnutí a poznámky „Už znám“.
- Posun při samotném klepnutí na „Vrátit“, kdy zmizí poznámka.
