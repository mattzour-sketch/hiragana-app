# Zkratky v Kartičkách: 🔊 a přepínač režimu jako součást karty

Úkol z backlogu t-c699a9c7. Navazuje na `docs/specs/zkratky-karticky-fokus.md` (AC1–AC21, commit
1ee6751) a mění jeho předpoklad o přepínačích režimu a 🔊 („jiné tlačítko“). Výhrady
user-advocate k 1ee6751 jsou v `docs/backlog.md` u úkolu „Opravy klávesových zkratek…“.

## Kontext

Po 1ee6751 rozhoduje `keyTargetKind` mezi `field` / `rate` / `deckTab` / `control` / `other`.
Záložka Kartičky (`deckTab`) se chová jako fokus mimo ovládání, ale dva prvky, na kterých fokus
po kliknutí myší přirozeně zůstává, jsou dál `control`:

1. **🔊 na zadní straně karty** (`.fc-word-speak`). Uživatel otočí kartu, klikne na 🔊, aby slovo
   slyšel znovu, a pak stiskne → – nic se nestane, protože šipky na `control` nehodnotí. Musí
   kliknout jinam.
2. **Přepínač režimu** (`#flashcardModeChips .chip`, „Opakování (N)“ / „Všechny karty“). Po kliku
   myší na něj zůstane fokus na čipu. Mezerník/Enter čip nativně „klikne“, handler zavolá
   `buildFlashcardDeck()` a balíček se postaví znovu: karta se vymění, pořadí se změní a v režimu
   Opakování se vynuluje rozpracované shrnutí sezení (`reviewSession`).
3. **Opakovaný klik myší na otevřenou záložku Kartičky.** `showTab("flashcards")` při každém
   volání zavolá `buildFlashcardDeck()` a tím vynuluje `reviewSession` – i když uživatel panel
   neopustil. Stejně dnes funguje klik myší na **už aktivní** čip režimu.

Týká se jen panelu Kartičky (web/PWA, jediné rozhraní appky). Kvíz, Psaní a ostatní panely se
nemění.

## Pojmy

- **Záložka Kartičky**, **hodnoticí tlačítka** (✓/✗, `.know-btn`), **fokus mimo ovládání**,
  **jiné tlačítko** – jako ve `zkratky-karticky-fokus.md`, s úpravou níže.
- **🔊 karty** = tlačítko `.fc-word-speak` na zadní straně karty (jen to; jiná tlačítka na zadní
  straně, např. zobrazení/skrytí věty, sem nepatří).
- **Aktivní čip režimu** = čip v `#flashcardModeChips` s třídou `active` (režim, který je právě
  zobrazený). **Neaktivní čip režimu** = ten druhý.
- **Sezení** = `reviewSession` (shrnutí „Hotovo N: X ✓ · Y ✗“ + chybná slova). Dnes se nuluje
  v `buildFlashcardDeck()` bez `keepSession`.
- **Přestavění balíčku** = volání `buildFlashcardDeck()`: nové `flashcardOrder`, index 0, karta
  neotočená, prázdný `srsHint`, a bez `keepSession` vynulované sezení.
- **Jiné tlačítko** nově **nezahrnuje** 🔊 karty a aktivní čip režimu (neaktivní čip se klávesami
  chová jako jiné tlačítko, viz AC12, AC14). Dál sem patří Předchozí /
  Zamíchat / Další, „Další dávka“, „Slovo dne“ v prázdném stavu, tlačítka věty na zadní straně,
  ostatní záložky hlavní lišty, přepínač jazyka, motivu a zvuku.

## User stories

- Jako uživatel na počítači chci po kliknutí na 🔊 rovnou šipkou ohodnotit kartu, abych nemusel
  klikat jinam jen kvůli tomu, že jsem si slovo pustil znovu.
- Jako uživatel chci po přepnutí režimu myší ovládat kartu mezerníkem a šipkami, aniž by mi omylem
  stisknutý mezerník přestavěl balíček a smazal shrnutí sezení.
- Jako uživatel chci, aby opakované kliknutí na už otevřenou záložku Kartičky nebo na už zvolený
  režim nesmazalo shrnutí sezení, které právě dělám.
- Jako uživatel ovládající appku jen klávesnicí chci dál přepnout režim (Tab na druhý čip +
  mezerník/Enter) a pustit slovo přes 🔊 klávesou, abych o tyto funkce nepřišel.

## Akceptační kritéria

Společné: dál platí všechna pravidla ze `zkratky-karticky-fokus.md` a `vylepseni-ux-ui.md` A1–A9,
pokud je níže výslovně nemění – zkratky neplatí v polích, s Ctrl/Alt/Meta, při `e.repeat`, na
jiných panelech; mezerník/Enter nikdy nehodnotí; šipky hodnotí jen otočenou kartu s povolenými ✓/✗
(`cardRevealed` a ne `flashcardSwapPending`).

### 🔊 karty

1. **AC1** Given otočená karta s povolenými ✓/✗ a fokus na 🔊 karty (např. po kliknutí myší na
   něj), When stisknu →, Then proběhne totéž co klik na „✓ Umím“ (SRS, statistika, v režimu
   Opakování záznam do sezení).
2. **AC2** Totéž jako AC1 pro ← → „✗ Ještě neumím“.
3. **AC3** Given fokus na 🔊 karty, When stisknu mezerník nebo Enter, Then platí nativní chování:
   slovo se přehraje (jako klik na 🔊), karta se **neotočí**, neohodnotí, balíček se nepřestaví.
   (Beze změny proti dnešku.)
4. **AC4** Given fokus na 🔊 karty a karta právě přepíná (`flashcardSwapPending`), When stisknu →
   nebo ←, Then se nic neohodnotí (jako klik na ✓/✗ během přepínání).
5. **AC5** Given fokus na jiném tlačítku na zadní straně karty (např. zobrazení věty), When stisknu
   → nebo ←, Then se karta **neohodnotí** (beze změny proti dnešku, AC12 předchozí spec).

### Čipy režimu – klávesy

6. **AC6** Given panel Kartičky s kartou, fokus na **aktivním** čipu režimu (např. po kliknutí
   myší na „Všechny karty“) a neotočená karta, When stisknu mezerník, Then karta se otočí stejně
   jako po kliknutí na ni (přehraje se slovo, odemknou se ✓/✗), stránka se neposune a balíček se
   **nepřestaví** (stejná karta, stejné pořadí, stejné „N / M“, sezení beze změny).
7. **AC7** Totéž jako AC6 pro Enter.
8. **AC8** Given fokus na aktivním čipu režimu a otočená karta, When stisknu mezerník nebo Enter,
   Then karta se otočí zpět; balíček se nepřestaví.
9. **AC9** Given fokus na aktivním čipu režimu, When stisknu mezerník nebo Enter, Then čip se
   **neaktivuje** ani při uvolnění klávesy (keyup): handler čipu se nespustí,
   `buildFlashcardDeck()` se nezavolá. Opakované samostatné stisky kartu otáčejí tam a zpět a
   žádný z nich čip ani jiné tlačítko neaktivuje (analogie AC4/AC5 předchozí spec).
10. **AC10** Given režim Opakování, rozpracované sezení (aspoň jedna ohodnocená karta, balíček
    ještě nevyčerpaný) a fokus na aktivním čipu „Opakování“, When stisknu mezerník, Then se
    karta otočí a po dalším ohodnocení šipkou ukáže shrnutí po vyčerpání balíčku součet **včetně**
    karet ohodnocených před stiskem.
11. **AC11** Given prázdný stav Kartiček (balíček vyčerpaný se shrnutím „Hotovo N: …“, nebo nic
    k opakování) a fokus na aktivním čipu režimu, When stisknu mezerník nebo Enter, Then se nic
    neotočí, čip se neaktivuje, balíček se nepřestaví a shrnutí zůstane zobrazené (analogie AC8
    předchozí spec u záložky).
12. **AC12** Given fokus na **neaktivním** čipu režimu (např. Tabem na „Všechny karty“ v režimu
    Opakování), When stisknu mezerník nebo Enter, Then platí nativní chování: režim se přepne,
    balíček se postaví pro nový režim a sezení se vynuluje (jako dnes klik myší). Karta se
    neotočí.
13. **AC13** Given otočená karta s povolenými ✓/✗ a fokus na **aktivním** čipu režimu, When
    stisknu → / ←, Then karta se ohodnotí jako klik na ✓ / ✗.
14. **AC14** Given fokus na **neaktivním** čipu režimu (libovolný stav karty), nebo neotočená
    karta a fokus na aktivním čipu, When stisknu → nebo ←, Then se nic neohodnotí; na neaktivním
    čipu platí nativní chování jako u jiného tlačítka (bez `preventDefault`). Šipky hodnotí jen
    na 🔊 karty a na aktivním čipu.

### Opakovaný klik myší (nebo tap)

15. **AC15** Given panel Kartičky je otevřený (libovolný stav karty, režim, rozpracované sezení),
    When kliknu myší na záložku Kartičky v hlavní liště, Then balíček se **nepřestaví**:
    zobrazená karta, její otočení, pořadí, „N / M“, `srsHint` i sezení zůstanou. Počet k opakování
    na čipu a odznak na záložce se obnoví (`refreshDueCount`, jako dnes v `showTab`).
16. **AC16** Given prázdný stav Kartiček se shrnutím sezení a mezitím dozrály další karty, When
    kliknu na otevřenou záložku Kartičky, Then shrnutí zůstane a texty prázdného stavu odpovídají
    aktuálnímu stavu SRS (např. se objeví „Dávka hotová“ + počet zbývajících a tlačítko „Další
    dávka“, které sezení počítá dál – `keepSession`).
17. **AC17** Given panel Kartičky je otevřený, When kliknu myší na **aktivní** čip režimu, Then
    platí totéž co AC15 (žádné přestavění, sezení zůstane).
18. **AC18** Given panel Kartičky je otevřený, When kliknu myší na **neaktivní** čip režimu, Then
    se režim přepne, balíček se postaví znovu a sezení se vynuluje (beze změny proti dnešku).
19. **AC19** Given otevřený jiný panel (např. Slovo dne, Kvíz), When otevřu Kartičky (klik na
    záložku nebo odkaz z jiného panelu, např. „Kartičky“ ze Slova dne), Then balíček se postaví
    znovu a sezení se vynuluje (beze změny proti dnešku – nové sezení začíná příchodem do panelu).
20. **AC20** Po přepnutí jazyka (reload s `hiragana-return-tab` = `flashcards`) se balíček postaví
    znovu jako dnes (sezení je jen v paměti).

### Beze změny

21. **AC21** Záložka Kartičky se klávesami chová jako po 1ee6751 (mezerník/Enter otočí, šipky
    hodnotí, v prázdném stavu se mezerník/Enter spolkne).
22. **AC22** Hodnoticí tlačítka ✓/✗, pole, Kvíz (číslice 1…N) a jiná tlačítka (viz Pojmy) se
    chovají jako dnes; na jiném tlačítku šipky nehodnotí a nevolá se `preventDefault`.

### Testy a dokumentace

23. **AC23** `tests/keyboard-shortcuts.test.js` pokrývá: `keyTargetKind` rozliší 🔊 karty, aktivní
    čip režimu a neaktivní čip režimu od ostatních `control` (a od tlačítka věty na zadní straně);
    `shortcutAction` pro každou kombinaci klávesa (mezerník, Enter, ←, →) × cíl (🔊, aktivní čip,
    neaktivní čip) × stav karty (prázdný, neotočená, otočená) vrací výsledek podle AC1–AC14.
    Dnešní aserce, které čip režimu nebo 🔊 vedou jako `control` se šipkami → `null`, se nahradí.
    Testované helpery zůstanou čisté deklarace bez DOM.
24. **AC24** `tests/keyboard-listener.test.js` ověří, že listener při „flip“/„none“ s fokusem na
    aktivním čipu režimu zabrání jeho aktivaci (AC9, AC11), stejně jako dnes u záložky.
25. **AC25** Test ověří, že opakovaný klik na otevřenou záložku a na aktivní čip sezení nevynuluje
    (AC15, AC17), a že příchod z jiného panelu ho vynuluje (AC19). Pokud to vyžaduje vytažení
    rozhodnutí do čisté funkce (např. „přestavět balíček?“ podle předchozího a nového panelu /
    režimu), je to na architektovi.
26. **AC26** `node --test` projde celé. CLAUDE.md (Klávesové zkratky a Kartičky → Opakování)
    popisuje nová pravidla: 🔊 karty – šipky hodnotí, mezerník/Enter nativně; aktivní čip režimu
    jako záložka; neaktivní čip nativně včetně šipek (nehodnotí); sezení nuluje jen příchod do panelu,
    změna režimu a přestavění bez `keepSession`, ne opakovaný klik na otevřenou záložku / aktivní
    čip.
27. **AC27** Ruční ověření v Browser panelu (desktop ≥ 820 px): otočit kartu → klik na 🔊 → →
    ohodnotí; klik na aktivní „Opakování“ → mezerník otočí kartu, „N / M“ se nezmění; ohodnotit
    2 karty → klik na záložku Kartičky → karta i počítadlo zůstanou, po dokončení dávky shrnutí
    počítá i ty 2; Tab na neaktivní „Všechny karty“ → mezerník přepne režim.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| 🔊 karty má fokus, ale karta se otočila zpět na přední stranu (zadní strana je `inert`) | Fokus z `inert` podstromu prohlížeč přesune pryč (typicky na `body`) – pak platí fokus mimo ovládání. Pokud by fokus na 🔊 zůstal: šipky stejně nehodnotí, protože karta není otočená (AC14 obdobně). |
| 🔊 karty a vypnutý zvuk (`hiragana-sound`) | AC3 jako klik na 🔊 – chová se jako dnes při vypnutém zvuku. Šipky hodnotí. |
| Mezerník na aktivním čipu během přepínání karty (`flashcardSwapPending`) | Jako klik na kartu během přepínání: nic se neotočí; čip se ani tak neaktivuje. |
| Mezerník na aktivním čipu s otevřenou glosou | Jako klik na kartu: zavře glosu, neotočí. |
| Držený mezerník/šipka na čipu nebo 🔊 (`e.repeat`) | Ignoruje se; opakované události nesmí čip nativně aktivovat. |
| Ctrl/Alt/Meta + klávesa na čipu nebo 🔊 | Zkratka se neuplatní, nativní chování. |
| Fokus na čipu režimu, ale aktivní je jiný panel | Čipy jsou ve skrytém panelu → `other` jako dnes (nativně se neaktivují). |
| Opakovaný klik na záložku Kartičky během přepínání karty | Nic se nepřestaví; přepínání doběhne jako obvykle. |
| Opakovaný klik na záložku Kartičky v režimu Všechny karty | Pořadí ani pozice se nezmění (nezamíchá se znovu); míchání je „Zamíchat“. |
| Odkaz „Kartičky“ z jiného panelu v situaci, kdy Kartičky už jsou otevřené | Nenastane (odkaz je v jiném panelu). Kdyby přesto, platí AC15. |
| Klik na čip/záložku přes klávesnici s fokusem jinde (Tab + Enter na záložku Kartičky) | Záložka: AC21 (otočí kartu). |
| Uživatel nechá Kartičky otevřené přes půlnoc / dlouho | Sezení zůstane do odchodu z panelu, přepnutí režimu nebo reloadu; počty k opakování obnovuje `refreshDueOnTick` jako dnes. |

## Mimo rozsah

- Jiná tlačítka na zadní straně karty (věta, glosa) a Předchozí / Zamíchat / Další – zůstávají
  „jiné tlačítko“.
- Šipková navigace mezi čipy režimu (vzor `radiogroup`), nové zkratky, nápověda ke zkratkám v UI.
- Uchovávání sezení přes odchod z panelu, přepnutí režimu nebo reload.
- Kvíz, Psaní, Slovo dne, ostatní záložky a podzáložky (opakovaný klik na ně se nemění).
- Uložená data, záloha, `data.js`, `i18n.js` (nepřibývá text).
- Jak technicky zabránit nativní aktivaci čipu a jak rozlišit „opakovaný klik“ (podmínka
  v `showTab` / handleru čipu, nový druh cíle, …) – rozhoduje architekt.

## Předpoklady

- PŘEDPOKLAD: Na 🔊 karty se mění jen šipky (zadání mluví jen o nich). Mezerník/Enter na 🔊 zůstává
  nativní (přehraje slovo): je to jediný způsob, jak slovo klávesnicí pustit znovu, a nemění SRS
  ani sezení. Kdyby měl mezerník na 🔊 kartu otáčet, přišli by uživatelé klávesnice o přehrání.
- PŘEDPOKLAD: „Přepínač Opakování/Všechny karty jako součást karty“ platí plně (otočení i
  hodnocení) jen pro **aktivní** čip – jeho nativní aktivace dnes jen přestaví balíček a smaže
  sezení, nic užitečného. **Neaktivní** čip si mezerník/Enter nechává nativně, aby šel režim
  přepnout klávesnicí (AC12); po kliku myší je čip vždy aktivní, takže zadání to pokrývá celé.
- ROZHODNUTÍ (po user-advocate, mění původní předpoklad): Šipky hodnotí jen na **aktivním** čipu
  režimu. Neaktivní čip je „jiné tlačítko“ i pro šipky – uživatel, který Tabem přejde na druhý
  režim, aby ho přepnul, nemá šipkou omylem ohodnotit kartu ve stávajícím režimu. Na aktivním čipu
  se hodnotí jen otočená karta.
- PŘEDPOKLAD: Klik myší na **aktivní** čip má stejný problém jako opakovaný klik na záložku
  (nativní aktivace = klik), proto ho spec opravuje stejně (AC17). Klik na neaktivní čip je
  záměrná změna režimu a sezení nuluje jako dnes.
- PŘEDPOKLAD: Sezení se dál nuluje příchodem do panelu z jiného panelu (AC19). Zadání mluví jen
  o opakovaném kliku na *otevřenou* záložku; přenášení sezení přes odchod z panelu by bylo nové
  chování s otázkou „kdy vlastně sezení končí“.
- PŘEDPOKLAD: Opakovaný klik na otevřenou záložku nemá vůbec měnit kartu (ani v režimu Všechny
  karty nové zamíchání, ani doplnění nově dozrálých karet do rozpracovaného balíčku). Dozrálé
  karty se ukážou až v prázdném stavu („Další dávka“, AC16). Dnešní „obnov balíček klikem na
  záložku“ nebyl záměrná funkce, ale vedlejší účinek `showTab`.
- PŘEDPOKLAD: „Opakovaný klik“ zahrnuje i tap na mobilu (dolní lišta) – je to stejná událost
  `click`.
- PŘEDPOKLAD: Cache-busting (`?v=`, `CACHE_NAME`) se řídí Konvencemi v CLAUDE.md – u nepushnutých
  commitů se znovu nezvedá.

## Otevřené otázky

- Žádné blokující. K potvrzení Martinem jen dva předpoklady: mezerník na 🔊 přehraje slovo
  (neotočí kartu) a neaktivní čip režimu se dá mezerníkem přepnout. Spec počítá s „ano“ u obou.
