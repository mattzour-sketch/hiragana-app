# Tohle už znám

> Business-analytická specifikace (user stories + akceptační kritéria).
> Popisuje chování, ne implementaci. Navazuje na `docs/specs/slovo-dne.md` (pojmy „zavedené slovo“,
> „v opakování“, „pořadí osnovy“, „den“ platí beze změny).

## Kontext

Slovo dne nabízí slova v pořadí osnovy (`FLASHCARDS`). Na začátku osnovy jsou slova, která
uživatel často zná už odjinud (犬, 猫, 水 …). Dnes má s takovým slovem dvě možnosti:

- **„Naučeno“** — slovo jde do přihrádky 0 a vrátí se v Kartičkách za 10 min, pak za 1 a 3 dny.
  Na známé slovo jsou to tři zbytečná opakování a do Kartiček se nahrnou slova, která nepotřebuje.
- **Ignorovat ho** — slovo zůstane prvním nezavedeným, takže je slovem dne i zítra a pozítří
  a osnova se zasekne.

„Už znám“ je třetí vědomá akce: slovo vstoupí do opakování rovnou s dlouhým intervalem (přihrádka
`SRS_MASTERED_BOX` = 3, první opakování za 7 dní). Uživatel ho tak nemusí procházet od začátku
a zároveň neztratí kontrolu — když ho za 7 dní nezná, ✗ ho vrátí do přihrádky 0 jako každé jiné.

## Pojmy

- **Už znám** = akce ve Slově dne, která nezavedené slovo zavede do SRS rovnou do přihrádky
  `SRS_MASTERED_BOX` (3). Je to **vědomá akce** ve smyslu neporušitelného pravidla 4.
- **Interval „Už znám“** = `SRS_INTERVALS_MS[SRS_MASTERED_BOX]` (dnes 7 dní).
- Ostatní pojmy viz `docs/specs/slovo-dne.md`.

## User stories

- Jako uživatel, který část slov z osnovy už zná, chci slovo jedním klepnutím označit jako známé,
  abych ho neopakoval od přihrádky 0 a v Kartičkách měl jen slova, která se opravdu učím.
- Jako uživatel chci po označení hned vidět další nové slovo, abych známá slova na začátku osnovy
  rychle přeskočil a nemusel klikat ještě na „Další slovo“.
- Jako uživatel chci, aby se známé slovo přesto za čas vrátilo k opakování, abych si ověřil, že ho
  opravdu znám, a když ne, aby se začalo učit znovu.

## Akceptační kritéria

### Tlačítko

- [ ] Given Slovo dne zobrazuje **nezavedené** slovo, Then v hlavičce slova (pod významem, vedle 🔊,
      nad poznámkou ke kartě a nad větami) je tlačítko **„Už znám“** (EN „I know it“), vizuálně
      méně výrazné než „Naučeno“ (sekundární tlačítko). Je daleko od „Naučeno“ (méně omylů)
      a dá se klikat bez posouvání, když uživatel přeskakuje víc známých slov za sebou.
- [ ] Given Slovo dne zobrazuje **zavedené** slovo (stav „V opakování“ + „Další slovo“), Then
      tlačítko „Už znám“ **není** vidět.
- [ ] Given prázdný stav „Všechna slova jsou v opakování“, Then tlačítko „Už znám“ není vidět.
- [ ] Given přepnutí jazyka CS/EN, Then popisek tlačítka i poznámka (níže) jsou v aktuálním jazyce.

### Zápis do SRS

- [ ] Given nezavedené slovo s klíčem K, When kliknu „Už znám“ v čase `now`, Then `hiragana-srs`
      obsahuje pro K záznam `{ box: SRS_MASTERED_BOX, due: now + SRS_INTERVALS_MS[SRS_MASTERED_BOX] }`
      (tj. `{ box: 3, due: now + 7 dní }`) a ostatní záznamy v `hiragana-srs` jsou beze změny.
- [ ] Given K už má SRS záznam (jakýkoli box a due), When se provede „Už znám“ pro K, Then se
      záznam **nepřepíše** (box i due zůstanou stejné).
- [ ] Given čistá funkce `introduceAsKnown(srs, key, now)` (deklarace na nejvyšší úrovni, bez DOM
      a `localStorage`, v duchu `introduceInSrs`), Then:
  - [ ] pro klíč bez záznamu přidá `{ box: SRS_MASTERED_BOX, due: now + SRS_INTERVALS_MS[SRS_MASTERED_BOX] }`
        a vrátí `true`;
  - [ ] pro klíč se záznamem objekt nezmění a vrátí `false`;
  - [ ] jiné klíče v objektu nezmění.
- [ ] Given „Už znám“ slovo skutečně zapsalo, Then se do dnešní aktivity (`hiragana-activity`,
      místní den) započítá **právě 1** (stejně jako „Naučeno“).
- [ ] Given „Už znám“ nic nezapsalo (slovo už bylo v SRS), Then se aktivita **nezapočítá**.

### Co se zobrazí potom

- [ ] Given zobrazené nezavedené slovo A a v osnově existuje další nezavedené slovo B, When kliknu
      „Už znám“, Then se **hned** zobrazí B (první nezavedené v pořadí osnovy) se stejnou obrazovkou
      jako po „Další slovo“ (3 věty, „Naučeno“, „Už znám“) — bez mezikroku se stavem „V opakování“.
- [ ] Given stav Slova dne s dnešním datem a pořadím n, When kliknu „Už znám“, Then uložený stav
      `hiragana-word-of-day` ukazuje na B s pořadím **n + 1** (u slova bez `n` = 1 → 2) a ukazatel nad
      slovem zobrazí „(n + 1). slovo dnes“ — stejně jako po „Další slovo“.
- [ ] Given uložený stav s jiným než dnešním datem (aplikace otevřená přes půlnoc), When kliknu
      „Už znám“, Then se uloží dnešní datum a pořadí 1 (stejné pravidlo jako u „Další slovo“).
- [ ] Given „Už znám“ slovo zapsalo, Then na obrazovce s B je poznámka
      **„<A> (<romaji>): zopakuješ za 7 dní v Kartičkách.“** (EN „<A> (<romaji>): you'll review it in
      7 days in Flashcards.“), kde <A> je japonský zápis slova A (klíč karty), <romaji> jeho romaji
      a interval je `formatInterval(SRS_INTERVALS_MS[SRS_MASTERED_BOX])` (CS „7 dní“, EN „7 days“),
      stejně jako `wod.learnedNote` formátuje interval přihrádky 0. Poznámka je vizuálně odlišená
      od nového slova (podbarvený pruh), aby se s ním nedala zaměnit.
- [ ] Given poznámka je zobrazená, When stránku znovu načtu nebo přepnu záložku a vrátím se, Then
      poznámka už není vidět (B zůstává).
- [ ] Given A bylo **poslední** nezavedené slovo, When kliknu „Už znám“, Then se zobrazí prázdný
      stav „Všechna slova jsou v opakování“ s odkazem na Kartičky jako dnes a s toutéž poznámkou
      „<A> (<romaji>): zopakuješ za 7 dní v Kartičkách.“.
- [ ] Given po „Už znám“ se zobrazilo B, Then je stránka posunutá nahoru (jako po „Další slovo“)
      a poznámka je vidět bez posouvání.

### Dvojklik

- [ ] Given rychlé dvojité klepnutí na „Už znám“ u slova A, Then se jako známé zapíše **jen A**;
      druhé klepnutí nesmí zapsat B jako známé, zavést B přes „Naučeno“ ani přeskočit B přes
      „Další slovo“. Ochrana trvá `WOD_NEXT_GUARD_MS` (700 ms) od kliknutí, stejně jako u „Naučeno“.
- [ ] Given po „Už znám“ uplynulo víc než `WOD_NEXT_GUARD_MS`, When kliknu „Naučeno“ nebo „Už znám“
      u B, Then se akce provede normálně.
- [ ] Given rychlé dvojité klepnutí na „Naučeno“, Then se chování nemění oproti dnešku (druhé
      klepnutí nepřeskočí slovo a nezapíše ho jako známé).

### Opakování a pokrok

- [ ] Given slovo zapsané přes „Už znám“ a due ≤ teď, Then je v režimu „Opakování“ v Kartičkách
      a v počítadle „K opakování“ jako každé jiné zavedené slovo.
- [ ] Given takové slovo v opakování, When ho ohodnotím ✗, Then spadne do přihrádky 0
      (`scheduleSrs` beze změny); When ✓, Then postoupí do přihrádky 4 (14 dní).
- [ ] Given slovo zapsané přes „Už znám“, Then se hned po zápisu počítá v Pokroku jako **zvládnuté**
      (pruh „Slovíčka“, `itemMastery` = 2), v údaji „X / 352 v opakování“, v „naplánováno na
      později“ a v Kartičkách v počítadle „Dlouhodobě“ (`longTermCardCount`, box ≥ 3).
- [ ] Given slovo zapsané přes „Už znám“, Then se v Kartičkách (režimy, tlačítka, texty) nic
      nového neobjeví.

### Data, záloha, dokumentace

- [ ] Given „Už znám“, Then formát `hiragana-srs` (`{ box, due }`), `hiragana-word-of-day`
      a zálohy (`BACKUP_VERSION`) zůstává beze změny; záloha s takovým slovem se exportuje
      a obnoví jako dnes.
- [ ] Given nové UI texty, Then jsou v `i18n.js` v CS i EN, věcné, bez chvály a emoji, a
      `tests/ui-copy.test.js` i `tests/i18n.test.js` projdou.
- [ ] Given hotová změna, Then neporušitelné pravidlo 4 v `CLAUDE.md` vyjmenovává i „Už znám“ ve
      Slově dne jako vědomou akci, popis Slova dne/SRS v `CLAUDE.md` ji zmiňuje a počet testů
      v sekci Ověřování odpovídá.
- [ ] Given hotová změna `app.js` / `i18n.js` (případně `style.css`), Then se před pushem zvedne
      `?v=N` v `index.html` i `APP_SHELL` a `CACHE_NAME` v `service-worker.js` (podle Konvencí).

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Dvojklik / rychlé opakované klepnutí na „Už znám“ | Zapíše se jen první slovo; během `WOD_NEXT_GUARD_MS` se ignorují „Už znám“, „Naučeno“ i „Další slovo“ na nové obrazovce. Aktivita +1 jen jednou. |
| Slovo mezitím zavedené jinde (Kartičky v jiné záložce prohlížeče), obrazovka ještě ukazuje „Už znám“ | SRS záznam se nepřepíše, aktivita se nezapočítá, poznámka „zopakuješ za 7 dní“ se **neukáže**; obrazovka se překreslí podle skutečného stavu (viz PŘEDPOKLAD). |
| „Už znám“ u posledního nezavedeného slova | Prázdný stav „Všechna slova jsou v opakování“ + poznámka + tlačítko do Kartiček. |
| Slovo dne (n = 1) označené „Už znám“, pak reload týž den | Zobrazí se B s ukazatelem „2. slovo dnes“, bez poznámky. A se dnes znovu neukáže. |
| Druhý den | Slovem dne je první nezavedené slovo v pořadí osnovy (A ne, protože je zavedené). |
| Klik přes půlnoc (stav ze včerejška) | Uloží se dnešní datum, n = 1. Aktivita jde do místního dne kliknutí (`localDateKey`). |
| Slovo „Už znám“ je pak v Psaní (zavedené slovo) | Psaní ho přeplánuje jako dnes každé zavedené slovo (`rescheduleIfIntroduced`): chyba → přihrádka 0, správně → přihrádka 4. Beze změny. |
| ✗ v opakování po 7 dnech | Přihrádka 0, další opakování za 10 min; slovo přestane být „zvládnuté“ podle SRS (Pokrok ho může dál počítat jako zvládnuté podle statistik Kvízu/Psaní). |
| Nedostupné `localStorage` / chyba zápisu | Stejně jako u „Naučeno“ dnes — žádné nové ošetření se nepožaduje. |
| Japonský zápis slova v poznámce | Text pochází z `data.js` (klíč karty), ne od uživatele — v souladu s pravidlem 7. |

## Dopad na stávající uživatele

- Existující SRS záznamy, Slovo dne, aktivita i záloha se nemění; nejsou potřeba migrace ani nová
  verze zálohy.
- Starší záloha jde obnovit beze změny; nová záloha je čitelná i starší verzí aplikace (tvar
  záznamu je stejný jako u slova, které se k přihrádce 3 dostalo opakováním).
- Uživatel, který dnes známá slova potvrzoval „Naučeno“, si je nechá v nižších přihrádkách;
  nic se zpětně nepřeřazuje.
- Pokrok a Kartičky („Dlouhodobě“) mohou po použití „Už znám“ skokově vzrůst — přijatý důsledek.

## Mimo rozsah

- Tlačítko „Zpět“ / vrácení „Už znám“.
- „Už znám“ v Kartičkách, Kvízu, Psaní nebo jinde než ve Slově dne.
- „Už znám“ u slova, které už je v opakování (např. posunutí do vyšší přihrádky).
- Hromadné označení více slov / celé sekce osnovy jako známých.
- Odlišení slov „Už znám“ od ostatních v SRS, v Pokroku nebo v záloze (nové pole, příznak).
- Změna `scheduleSrs`, intervalů `SRS_INTERVALS_MS`, `SRS_MASTERED_BOX` nebo výpočtu zvládnutí
  v Pokroku.
- Změna chování „Naučeno“ a „Další slovo“ (kromě rozšíření ochrany proti dvojkliku).

## Rozhodnutí

Potvrzeno uživatelem (Martin):
1. Tlačítko „Už znám“ v hlavičce slova (pod významem a 🔊, nad větami), jen u nezavedeného slova;
   méně výrazné. (Původně pod „Naučeno“, změněno při schválení plánu.)
2. Zápis do přihrádky `SRS_MASTERED_BOX` (3), due = now + 7 dní, nikdy nepřepíše existující záznam.
3. Aktivita jako u „Naučeno“, jen při skutečném zápisu.
4. Hned další nezavedené slovo (n + 1) s poznámkou „<slovo> (<romaji>): zopakuješ za 7 dní
   v Kartičkách.“; bez slova
   prázdný stav s toutéž poznámkou.
5. ✗ v opakování → přihrádka 0 jako u každého slova.
6. Formát SRS ani zálohy se nemění, v Kartičkách nic nového, bez „Zpět“.
7. Slovo se hned počítá jako zvládnuté — přijatý důsledek.
8. Pravidlo 4 v `CLAUDE.md` se rozšíří o „Už znám“.

## Předpoklady

- PŘEDPOKLAD: Poznámka se zobrazuje jen v překreslení hned po kliknutí (jako `wod.learnedNote`);
  po reloadu, přepnutí záložky nebo „Další slovo“ zmizí. Nikam se neukládá.
- PŘEDPOKLAD: Poznámka je na obrazovce dalšího slova umístěná tak, aby byla vidět po posunu
  stránky nahoru (nad slovem), protože „Naučeno“ je dole pod větami.
- PŘEDPOKLAD: <slovo> v poznámce je japonský zápis karty (klíč `segmentsToPlainText`, např. 犬),
  bez furigany, za ním v závorce romaji karty (`card.romaji`); v obou jazycích UI stejné.
- PŘEDPOKLAD: Když „Už znám“ nic nezapíše (slovo už mezitím bylo v SRS), obrazovka se jen překreslí
  podle skutečného stavu (u zavedeného slova „V opakování“ + „Další slovo“), bez poznámky
  a bez posunu na další slovo.
- PŘEDPOKLAD: Ochrana proti dvojkliku po „Už znám“ blokuje na `WOD_NEXT_GUARD_MS` všechny tři akce
  („Už znám“, „Naučeno“, „Další slovo“), protože na nové obrazovce leží „Naučeno“/„Už znám“ na
  stejném místě jako tlačítko, na které uživatel právě klepl.
- PŘEDPOKLAD: Přesné znění CS „Už znám“, EN „I know it“; poznámka CS „<slovo> (<romaji>):
  zopakuješ za 7 dní v Kartičkách.“, EN „<word> (<romaji>): you'll review it in 7 days in
  Flashcards.“ (ve stylu `wod.learnedNote`) — drobné úpravy znění při implementaci jsou v pořádku,
  pokud zůstanou věcné.
- PŘEDPOKLAD: Aplikace má jediné rozhraní (PWA v prohlížeči); požadavek platí pro něj, CS i EN.

## Otevřené otázky

- Žádné blokující. K ověření s uživatelem jen předpoklad o umístění poznámky (nad slovem, aby byla
  vidět po posunu nahoru).
