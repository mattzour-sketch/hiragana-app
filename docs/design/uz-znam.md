# Návrh: Tohle už znám

## Co řešíme

Spec: `docs/specs/uz-znam.md` (schválená). Ve Slově dne přibude třetí vědomá akce „Už znám“: nezavedené
slovo jde rovnou do přihrádky `SRS_MASTERED_BOX` (3, první opakování za 7 dní) a hned se ukáže další
nezavedené slovo s poznámkou „<slovo> (<romaji>): zopakuješ za 7 dní v Kartičkách.“ **nad slovem**
(rozhodnutí Martina).

> **Změny při schválení (mají přednost před textem níže, kód je podle nich):**
> 1. Tlačítko „Už znám“ (`secondary-btn wod-known-btn`) je v `.wod-head` pod významem a 🔊, nad
>    poznámkou ke kartě (`.wod-note`), ne v `.wod-actions` pod „Naučeno“. Jde klikat bez posouvání
>    a je daleko od „Naučeno“. Vidět jen u nezavedeného slova. CSS `.wod-head .wod-known-btn`
>    (blok, na střed).
> 2. Poznámka `wod.knownNote` má parametry `{ word, romaji, time }`: CS „犬 (inu): zopakuješ za 7 dní
>    v Kartičkách.“, EN „犬 (inu): you'll review it in 7 days in Flashcards.“. Render proto dostává
>    kartu: `renderWordOfDay({ knownCard: card })` (místo `{ knownWord: key }`). Poznámka má vlastní
>    třídu `.wod-known-note` (podbarvený pruh `--accent-soft` + levý okraj `--accent`, oba motivy),
>    bez `.wod-learned-note`. `tests/i18n.test.js` má v `SAMPLE` navíc `romaji`.
> 3. Po review: guard nastavuje i `next` (po „Další slovo“ a posunu nahoru by druhý dotek mohl trefit
>    „Už znám“ v hlavičce dalšího slova) a respektuje ho i `review` (odkaz do Kartiček).

## Ověřený stav kódu (na čem plán stojí)

- `app.js` 242–253: `SRS_INTERVALS_MS[3]` = 7 dní, `SRS_MASTERED_BOX = 3`. `scheduleSrs` se nemění.
- `app.js` 287–291 `introduceInSrs(srs, key, now)`: čistá funkce, box 0, nepřepisuje. Vzor pro nový helper.
- `app.js` 308–316 `introduceCard(key)`: load → `introduceInSrs` → při zápisu `saveSrs` + `recordActivity()`.
  Volá ho jen handler Slova dne (`learn`).
- `app.js` 333–338 `longTermCardCount` počítá box ≥ `SRS_MASTERED_BOX`. Slovo z „Už znám“ se tam
  započítá bez úprav, stejně jako v Pokroku (spec to přijímá).
- `app.js` 907–963 `renderWordOfDay(justLearned = false)`: jediný parametr je boolean. Poznámka
  `wod.learnedNote` se vkládá do `.wod-actions` (pod status) nebo do prázdného stavu. Volající:
  `showTab` (ř. 84, bez argumentu), handler `learn` (ř. 985, `true`), handler `next` (ř. 997), start (ř. 1028).
- `app.js` 967–999: `WOD_NEXT_GUARD_MS = 700`, `wodNextBlockedUntil`. Guard dnes hlídá **jen `next`**,
  `learn` ne. Výpočet dalšího slova a pořadí `n` (ř. 990–996) je inline v handleru, takže ho nejde
  znovu použít ani otestovat.
- `app.js` 55–63: přepnutí jazyka dělá `location.reload()`. Poznámka tak po přepnutí zmizí a znovu
  vykreslený text je vždy v aktuálním jazyce. AC „poznámka v aktuálním jazyce“ tím splníme bez kódu navíc.
- `app.js` 2146–2158 `parseBackup` kontroluje jen tvar (plain object) a obsah záznamů neověřuje, takže
  `{ box: 3, due }` projde jako dnes.
- `i18n.js`: `interval.days` → CS `czechDays(7)` = „7 dní“, EN „7 days“. `tests/i18n.test.js` už má
  v `SAMPLE` parametr `word: "犬"`, takže nový klíč s `{ word, time }` projde kontrolou bez úprav testu.
- `style.css` 436–466: `.wod-actions` je sloupec (`flex-direction: column`), `.wod-actions .secondary-btn`
  má odsazení. Druhé tlačítko pod „Naučeno“ tedy nepotřebuje nové CSS.
- Testy: `tests/word-of-day.test.js` (čisté funkce, reálná `FLASHCARDS`) a `tests/srs-introduce.test.js`
  (I/O obaly nad podvrženým `localStorage`, `recordActivity` jako počítadlo).

## Zvažované varianty

### A) Zápis do SRS

| Varianta | Pro | Proti |
|---|---|---|
| **Nová čistá `introduceAsKnown(srs, key, now)` + `introduceCard(key, asKnown = false)`** (zvoleno) | Přesně podle spec (jméno, podpis). `introduceInSrs` ani stávající volání se nemění. Aktivita a „zapiš jen když chybí“ zůstanou na jednom místě | Booleovský parametr v obalu |
| `introduceInSrs(srs, key, now, box = 0)` | Jedna funkce | Spec chce `introduceAsKnown` jménem. Mění podpis testované funkce |
| Nový obal `introduceCardAsKnown(key)` | Žádný flag | Duplikuje 7 řádků včetně pravidla o aktivitě, a to by se mohlo časem rozejít |
| `scheduleSrs` s ručním boxem | — | Přepisuje existující záznam, což porušuje AC |

### B) Přechod na další slovo

| Varianta | Pro | Proti |
|---|---|---|
| **Vytáhnout výpočet z handleru `next` do čisté `nextWordOfDayState(current, today, cards, srs)`** (zvoleno) | `known` i `next` sdílí pravidlo n + 1 a půlnoc, takže chování je z definice „stejně jako po Další slovo“. Pravidlo jde poprvé otestovat | Sahá i do `next`. Jde o refaktor beze změny chování, hlídá ho test |
| Zkopírovat 6 řádků do větve `known` | Netknutý `next` | Dvě kopie pravidla, které spec výslovně váže k sobě |

### C) Předání poznámky do renderu

| Varianta | Pro | Proti |
|---|---|---|
| **`renderWordOfDay(after = {})`, kde `after` je `{ learned: true }` nebo `{ knownCard: card }`** (zvoleno) | Čitelné volání, každá poznámka má své místo (learned v akcích, known nad slovem) | Změní se jedno stávající volání (`true` → `{ learned: true }`) |
| Druhý poziční parametr `renderWordOfDay(false, key)` | Menší diff | Nečitelné volání |
| Předat hotové HTML poznámky | Render nic neví | Ztratí se rozdíl v umístění (akce vs. nad slovem vs. prázdný stav) |

## Zvolené řešení

1. Čistý helper `introduceAsKnown` zapíše `{ box: SRS_MASTERED_BOX, due: now + SRS_INTERVALS_MS[SRS_MASTERED_BOX] }`,
   jen když záznam chybí. Obal `introduceCard(key, true)` ho použije a aktivitu přičte jen při zápisu.
2. Tlačítko `data-action="known"` (`secondary-btn`) se vykreslí v `.wod-head` pod 🔊 (viz Změny při
   schválení), a to jen u nezavedeného slova. U zavedeného slova a v prázdném stavu tak není vidět.
3. Handler `known`: guard → zápis. Při zápisu se uloží stav dalšího slova přes `nextWordOfDayState`,
   vykreslí se s `{ knownCard: card }` a stránka se posune nahoru. Když se nic nezapsalo, jen se překreslí
   (`renderWordOfDay()`), bez poznámky a bez posunu.
4. Poznámka `wod.knownNote` je **první prvek** `#wodContent` (nad nápovědou a slovem), takže je po
   `scrollTo(0, 0)` vidět. V prázdném stavu sedí na stejném místě jako `wod.learnedNote`.
5. Guard proti dvojkliku se rozšíří na všechny tři akce (`learn`, `known`, `next`) a nastavuje ho `learn`
   i `known`.
6. Formát dat se nemění, nic se neukládá navíc (poznámka existuje jen v jednom renderu).

Obětováno: booleovský parametr u `introduceCard` a malý zásah do handleru `next` (refaktor bez změny
chování). Nic jiného se nepřestavuje. `app.js` naroste zhruba o 30 řádků.

## Dopad na kód

### `app.js`

**Čisté helpery** (top-level `function`, `}` od kraje řádku, bez DOM a `localStorage`):

- **Nová** `introduceAsKnown(srs, key, now)` → `boolean`, umístit hned za `introduceInSrs`:
  - `srs[key]` existuje → `false`, objekt beze změny,
  - jinak `srs[key] = { box: SRS_MASTERED_BOX, due: now + SRS_INTERVALS_MS[SRS_MASTERED_BOX] }` a vrátí `true`.
- **Nová** `nextWordOfDayState(current, today, cards, srs)` → `{ date, key, n }` nebo `null`, umístit v sekci
  Word of the day za `resolveWordOfDay`:
  - `i = firstUnintroducedIndex(cards, srs)`, při `-1` vrátí `null`,
  - `n = current && current.date === today ? (current.n || 1) + 1 : 1`,
  - vrátí `{ date: today, key: segmentsToPlainText(cards[i].segments), n }`.
  Je to přesně dnešní logika z ř. 990–995, jen přesunutá (včetně uložení `n: 1` u nového dne, které
  `parseWordOfDayState` při čtení zahodí).

**I/O obal** (SRS blok):

- **Změna** `introduceCard(key)` → `introduceCard(key, asKnown = false)`: místo `introduceInSrs` volá
  `(asKnown ? introduceAsKnown : introduceInSrs)(srs, key, Date.now())`, zbytek se nemění. Komentář
  rozšířit o „Už znám“.

**Slovo dne:**

- **Změna** `renderWordOfDay(justLearned = false)` → `renderWordOfDay(after = {})`:
  - `learnedHtml` jako dnes, jen podmínka `after.learned`,
  - nové `knownHtml` z `after.knownCard`: `<p class="wod-known-note">` s `t("wod.knownNote", { word: segmentsToPlainText(card.segments), romaji: card.romaji, time: formatInterval(SRS_INTERVALS_MS[SRS_MASTERED_BOX]) })`,
  - prázdný stav: pod titulek `${learnedHtml}` a `${knownHtml}`,
  - obrazovka slova: `${knownHtml}` jako první řádek obsahu (před `.hint`),
  - nezavedené slovo: v `.wod-head` za 🔊 (před `.wod-note`)
    `<button type="button" class="secondary-btn wod-known-btn" data-action="known">${t("wod.known")}</button>`.
  - slovo i romaji v poznámce jsou z karty v `data.js`, nikdy vstup uživatele, takže pravidlo 7 platí.
- **Přejmenování** `wodNextBlockedUntil` → `wodActionBlockedUntil` a přepsání komentáře: guard platí
  pro všechny akce, které mění stav (`learn`, `known`, `next`). `WOD_NEXT_GUARD_MS` zůstává (jméno je
  ve spec).
- **Delegovaný handler:**
  - `learn`: na začátek přidat `if (Date.now() < wodActionBlockedUntil) return;`, zbytek beze změny,
    jen `renderWordOfDay({ learned: true })`,
  - **nové** `known`:
    1. pokud běží guard, `return`,
    2. nastavit guard na `Date.now() + WOD_NEXT_GUARD_MS`,
    3. `added = introduceCard(key, true)`,
    4. při `added`: `next = nextWordOfDayState(loadWordOfDayState(), localDateKey(new Date()), FLASHCARDS, loadSrs())`,
       když `next`, tak `saveWordOfDayState(next)`, pak `renderWordOfDay({ knownCard: card })` a `window.scrollTo(0, 0)`,
    5. jinak `renderWordOfDay()`,
  - `next`: guard jako dnes, výpočet nahradit voláním `nextWordOfDayState(...)`, uložit, pokud není
    `null`, a vykreslit a posunout jako dnes.

Poslední slovo: `nextWordOfDayState` vrátí `null` a stav zůstane na A. Render pak vidí, že A je zavedené
a `firstUnintroducedIndex === -1`, a ukáže prázdný stav s poznámkou. Přes půlnoc se vrátí
`{ today, B, n: 1 }`. U posledního slova přes půlnoc vrátí `resolveWordOfDay` hodnotu `null`
a zobrazí se prázdný stav s poznámkou. Obě větve pokrývá stávající render.

### `i18n.js`

| Klíč | CS | EN |
|---|---|---|
| `wod.known` | `"Už znám"` | `"I know it"` |
| `wod.knownNote` | `` (p) => `${p.word} (${p.romaji}): zopakuješ za ${p.time} v Kartičkách.` `` | `` (p) => `${p.word} (${p.romaji}): you'll review it in ${p.time} in Flashcards.` `` |

Umístit k ostatním `wod.*` (CS kolem ř. 111, EN kolem ř. 300).

### `style.css`

Za `.flashcard-empty .wod-learned-note`: `.wod-head .wod-known-btn` (blok na střed pod 🔊),
`.wod-known-note` (podbarvený pruh `--accent-soft` s levým okrajem `--accent`, text `--text`, vlevo;
proměnné motivu, takže funguje ve světlém i tmavém) a `.flashcard-empty .wod-known-note` (odsazení
v prázdném stavu).

### `index.html`, `service-worker.js`

Beze změny (obsah Slova dne renderuje JS). `?v=` a `CACHE_NAME` se **nezvedají**, protože commity nejsou
pushnuté. Zvednou se jednou před pushem podle Konvencí.

## Změny datového modelu

**Žádné.** Potvrzeno čtením kódu:

| Klíč | Dopad |
|---|---|
| `hiragana-srs` | Tvar `{ [key]: { box, due } }` beze změny. Nový záznam `{ box: 3, due }` je k nerozeznání od slova, které se do přihrádky 3 dostalo opakováním. Žádný příznak |
| `hiragana-word-of-day` | Beze změny (`{ date, key, n? }`), zapisuje se stejným pravidlem jako po „Další slovo“ |
| `hiragana-activity` | +1 jen při skutečném zápisu (přes `introduceCard`) |
| Záloha | `BACKUP_VERSION` ani `BACKUP_KEYS` se nemění, `parseBackup` záznamy neověřuje. Starší i novější verze aplikace si zálohu přečtou |

Migrace není potřeba. Poznámka se nikam neukládá.

## Testy

**`tests/word-of-day.test.js`.** Do `FN_NAMES` přidat `introduceAsKnown` a `nextWordOfDayState`. Do `loadAppFns`
přidat grab `^const SRS_MASTERED_BOX = .*$` a exportovat ho. Nové případy:
- `introduceAsKnown`: prázdný objekt → `true` a `{ box: SRS_MASTERED_BOX, due: NOW + SRS_INTERVALS_MS[SRS_MASTERED_BOX] }`.
  Kontrolně `box === 3` a `due - NOW === 7 * 86400000`, aby test zachytil i změnu konstanty.
- `introduceAsKnown`: existující záznam (box 0 i box 5) → `false`, záznam `deepStrictEqual` původnímu.
- `introduceAsKnown`: jiné klíče v objektu zůstanou netknuté (deep compare zbytku).
- `nextWordOfDayState`: dnešní stav bez `n` → `n: 2`, s `n: 3` → `n: 4`. `key` = první nezavedené po
  zavedení A (`keyOf(1)`, když je zavedené `keyOf(0)`).
- `nextWordOfDayState`: včerejší stav nebo `null` → `{ date: today, key, n: 1 }`.
- `nextWordOfDayState`: všechno zavedeno → `null`.

**`tests/srs-introduce.test.js`.** V `makeEnv` přidat grab `SRS_MASTERED_BOX` a do seznamu funkcí `introduceAsKnown`
(před `introduceCard`). Nové případy:
- „Už znám“: `introduceCard("猫", true)` → `true`, záznam box 3, aktivita 1. Druhé volání → `false`,
  záznam stejný, aktivita stále 1.
- „Už znám“ u slova v SRS (`{ 猫: {box:1,due:5}, 犬: … }`) → `false`, celé SRS `deepStrictEqual` původnímu,
  aktivita 0.

Stávající testy (`ui-copy`, `i18n`, `backup`) musí projít bez úprav. `i18n.test.js` automaticky ověří
oba jazyky, existenci `wod.known*` použitých v `app.js` a angličtinu bez diakritiky.

**Nejde to unit-testovat:** guard a umístění poznámky (handler a render závisí na DOM). Ověří se ručně
v Browser panelu (viz krok 3).

## Úprava `CLAUDE.md` (ve stejném commitu)

- Pravidlo 4: „… jen vědomou akcí — „Naučeno“ nebo „Už znám“ ve Slově dne nebo ✓/✗ v Kartičkách. …“
- Učení a pokrok, odrážka SRS: „Slovo se do opakování dostane jen potvrzením „Naučeno“ (přihrádka 0)
  nebo „Už znám“ (přihrádka `SRS_MASTERED_BOX`, `introduceAsKnown`) ve Slově dne …“
- Odrážka Slovo dne: doplnit `nextWordOfDayState` (další slovo a pořadí `n` po „Další slovo“ i „Už znám“)
  a ochranu `WOD_NEXT_GUARD_MS` pro všechny tři akce.
- Soubory → `docs/design/`: doplnit `uz-znam.md` a ve specs `uz-znam.md`.
- Ověřování: počet testů podle skutečného výstupu `node --test` (dnes 121, po změně zhruba 129).

## Plán implementace

Aplikace jde spustit po každém kroku.

1. **Čisté helpery a jejich testy.** `introduceAsKnown`, `nextWordOfDayState`, testy v `word-of-day.test.js`.
   Handler zatím netknutý.
   _Hotovo:_ `node --test` je zelený včetně nových případů a aplikace se chová jako dřív.
2. **Obal a refaktor `next`.** `introduceCard(key, asKnown)`, handler `next` přepnout na `nextWordOfDayState`,
   přejmenovat guard a přidat ho i do `learn`. Testy v `srs-introduce.test.js`.
   _Hotovo:_ testy jsou zelené. V náhledu „Naučeno“ → „V opakování“ + poznámka 10 min, „Další slovo“ →
   další slovo s „2. slovo dnes“, dvojklik na „Naučeno“ slovo nepřeskočí (stejně jako dnes).
3. **Tlačítko, poznámka, i18n, CSS.** `wod.known`, `wod.knownNote` (CS/EN), větev `known` v handleru,
   `renderWordOfDay(after)`, `.wod-known-note`.
   _Hotovo:_ v Browser panelu na čistém `localStorage` (port 8732):
   - u 犬 je „Už znám“ v hlavičce slova pod 🔊 jako méně výrazné tlačítko, u zavedeného slova a v prázdném stavu chybí,
   - klik → `hiragana-srs["犬"]` = `{ box: 3, due ≈ now + 7 d }`, `hiragana-activity` dnes +1, zobrazí se 猫
     s „2. slovo dnes“, nahoře „犬 (inu): zopakuješ za 7 dní v Kartičkách.“, stránka je nahoře,
   - reload → 猫 bez poznámky, EN → „I know it“ a po kliknutí „犬 (inu): you'll review it in 7 days in Flashcards.“,
   - rychlý dvojklik na „Už znám“ zapíše jen jedno slovo (v SRS přibude jediný klíč),
   - Kartičky → „Dlouhodobě“ 1, Pokrok počítá slovo jako zvládnuté,
   - když se v DevTools zapíše do `hiragana-srs` záznam pro zobrazené slovo a klikne se „Už znám“, záznam
     se nezmění, poznámka se nezobrazí a ukáže se „V opakování“ + „Další slovo“,
   - když jsou všechna slova kromě jednoho v SRS, „Už znám“ → prázdný stav s poznámkou a tlačítkem Kartičky.
4. **Dokumentace.** Úprava `CLAUDE.md` (viz výše), počet testů.
   _Hotovo:_ `node --test` je zelený, číslo v `CLAUDE.md` odpovídá výstupu a pravidlo 4 obsahuje „Už znám“.

Bump `?v=` / `CACHE_NAME` není součástí tohoto plánu (jednou před pushem).

## Rizika a co může selhat

- **Dvojklik přes posun stránky.** Po `scrollTo(0, 0)` může pod prstem skončit cokoli na obrazovce B.
  Guard kryje jen `learn`, `known` a `next`. Ostatní akce (🔊, odhalení věty, glosa) se mohou druhým
  klepnutím spustit, což je neškodné a odpovídá spec.
- **Guard se nově ptá i v `learn`.** Po „Naučeno“ tlačítko „Naučeno“ na obrazovce není, takže se nic
  nemění. Riziko je jen to, že by guard omylem blokoval první klik. Proto je výchozí hodnota `0` a ověřuje
  to ruční kontrola v kroku 2.
- **Refaktor `next`.** Musí zachovat ukládání `n: 1` u nového dne i chování bez dalšího slova (stav se
  neuloží, jen se překreslí). Hlídají to testy `nextWordOfDayState` a ruční kontrola v kroku 2.
- **Skokový růst „Dlouhodobě“ a zvládnutých v Pokroku.** Spec to přijímá jako důsledek, ale ve statistikách
  nejde rozlišit „Už znám“ od opravdu zopakovaných slov.
- **Testy tahají kód regexem.** Nový helper musí být top-level `function` s `}` od kraje řádku
  a `SRS_MASTERED_BOX` musí zůstat jednořádkový `const`, jinak test hlasitě spadne.
- **`app.js` dál roste.** Je to známý dluh, mimo rozsah.

## Co tento návrh vědomě neřeší

- Vrácení „Už znám“ (Zpět), „Už znám“ jinde než ve Slově dne nebo u zavedeného slova, hromadné označení.
- Odlišení slov „Už znám“ v SRS, Pokroku nebo záloze.
- Změnu `scheduleSrs`, intervalů, `SRS_MASTERED_BOX` a výpočtu zvládnutí.
- Uchování poznámky přes reload nebo přepnutí jazyka (jazyk dělá reload, poznámka zmizí, jak spec předpokládá).
- Zvednutí `?v=` a `CACHE_NAME` (až před pushem).
