# Vrátit: zkratka, fokus a srozumitelnost

> Business-analytická specifikace (user stories + akceptační kritéria).
> Popisuje chování, ne implementaci. Navazuje na `docs/specs/uz-znam-vratit.md` (pojmy **Vrácení**,
> **Vratný krok**, body 1–29 platí beze změny, pokud tady není řečeno jinak),
> `docs/specs/zkratky-karticky-fokus.md` a `docs/specs/karticky-zkratky-soucast-karty.md`.
> Backlog: t-0f41a795 „Vrátit: zkratka a srozumitelnost“.

## Kontext

Martin: „‚Vrátit‘ ať má klávesovou zkratku a fokus po vrácení ať zůstane na kartě. V Kartičkách
se ‚Vrátit‘ plete s hláškou ‚vrátí se za …‘, je potřeba to rozlišit. Když Vrátit zmizí, protože
se data mezitím změnila, ať to krátce řekne.“

Dnešní stav (ověřeno v kódu):

- **Zkratka:** „Vrátit“ vlastní zkratku nemá. Pro zkratky je to `control` (`keyTargetKind`), takže
  mezerník/Enter na něm ho nativně stisknou a šipky nehodnotí. Zkratky platí jen v panelech
  `flashcards` a `quiz` (listener `keydown`) a `shortcutAction` odmítá každou klávesu s Ctrl/Alt/Meta.
  Spec `uz-znam-vratit.md` měla zkratku výslovně mimo rozsah.
- **Fokus po vrácení v Kartičkách:** Uživatel klepne nebo stiskne „Vrátit“ (`#flashcardUndo`
  v `#srsHint`). `undoFlashcardRating` pak volá `setSrsHint("")`, tlačítko se skryje (`hidden`)
  a fokus spadne na `<body>`. Karta (`#flashcard`) fokus dostat nemůže, protože nemá `tabindex`.
  Klávesy pak sice díky `other` fungují (mezerník otočí, šipky hodnotí), ale Tab začíná od
  začátku stránky a čtečka nehlásí, kde uživatel je.
- **Fokus po vrácení ve Slově dne:** `renderWordOfDay()` přepíše `#wodContent` přes `innerHTML`,
  tlačítko zanikne a fokus spadne na `<body>`.
- **Záměna textů:** Po ✗ ukazuje `#srsHint` text „✗ 犬 — vrátí se za 10 min“ (`fc.answeredNo`)
  a hned vedle něj je tlačítko „Vrátit“ (`common.undo`). Oba texty mají stejný kořen, takže
  hláška zní jako popis tlačítka. Po ✓ je text „✓ 犬 — příští opakování za 3 dny“
  (`fc.answeredYes`). EN: „back in“ / „next review in“ vedle „Undo“, tam se texty nepletou.
- **Odmítnuté vrácení:** Když se záznam slova v `hiragana-srs` mezitím změnil jinde
  (`srsUndoMatches` nesedí, např. druhá záložka nebo obnova zálohy), nic se nezapíše. V Kartičkách
  se řádek vyprázdní a zavolá se `refreshOpenDeck`, ve Slově dne proběhne `renderWordOfDay()`.
  Tlačítko tiše zmizí a uživatel neví, proč se nic nevrátilo.

## User stories

- Jako uživatel, který opakuje kartičky z klávesnice, chci omylem zadané hodnocení vrátit
  klávesou, abych nemusel sahat po myši a hledat malé tlačítko pod kartou.
- Jako uživatel, který omylem klikl na „Už znám“ ve Slově dne, chci krok vrátit stejnou klávesou
  jako v Kartičkách, abych si nemusel pamatovat dvě různá pravidla.
- Jako uživatel chci mít po vrácení fokus na vrácené kartě, abych ji mohl hned otočit nebo
  ohodnotit a nemusel se Tabem proklikávat od začátku stránky.
- Jako uživatel chci, aby potvrzení po ✗ neznělo jako popis tlačítka „Vrátit“, abych nemusel
  přemýšlet, co tlačítko udělá.
- Jako uživatel chci vědět, proč se krok nevrátil, když se data mezitím změnila jinde, abych
  nepřemýšlel, jestli jsem klepl vedle nebo jestli je appka rozbitá.

## Rozhodnutí

### Rozhodnutí po user-advocate

- **Bez Backspace.** Zkratka je jen Ctrl+Z (na Macu ⌘Z). Backspace leží vedle Enteru, kterým se
  otáčí karta, a stisk omylem by tiše vrátil hodnocení. Backspace se chová jako dřív
  (nic nedělá). `aria-keyshortcuts="Control+Z Meta+Z"`.
- **Text hlášky** `common.undoFailed` říká, co se změnilo a co platí: CS „Nejde vrátit, slovo se
  mezitím změnilo. Platí aktuální stav.“, EN „Can't undo, the word changed meanwhile. The current
  state stands.“
- Kritéria a okrajové případy níže jsou podle toho upravené.

### Zkratka

- **Ctrl+Z** (na Macu **⌘Z**) provede totéž co klik na viditelné „Vrátit“. Backspace zkratka
  není (viz Rozhodnutí po user-advocate).
- Ctrl/⌘+Z se pozná podle **`e.key`** („z“ nebo „Z“), **ne podle `e.code`**. Na české klávesnici
  QWERTZ leží klávesa s popiskem Z na pozici `KeyY`, takže `e.code === "KeyZ"` by byla klávesa Y
  a Ctrl+Y je obvykle „Znovu“. U číslic v Kvízu se `e.code` používá kvůli horní řadě
  „+ěščř…“, u písmen ale správně funguje `e.key`.
- **Ctrl+Shift+Z** (konvence „Znovu“) ani **Ctrl+Alt+Z** (to je i AltGr) zkratka nejsou.
  Ctrl+Z je jediná výjimka z pravidla „zkratky s Ctrl/Alt/Meta neplatí“. Jinak to pravidlo platí
  dál beze změny.
- **Kde platí:** v Kartičkách a ve Slově dne, tedy všude, kde se „Vrátit“ ukazuje. Zkratka nic
  neudělá, když „Vrátit“ zrovna není vidět (žádný vratný krok).

### Rozlišení textů

- Hláška po ✗ dostane stejnou formulaci jako po ✓. Slovo „vrátí“ z řádku zmizí a tlačítko
  „Vrátit“ je pak v řádku jediný výraz s tímto kořenem:
  - CS `fc.answeredNo`: „✗ 犬 — příští opakování za 10 min“ (dnes „✗ 犬 — vrátí se za 10 min“)
  - EN `fc.answeredNo`: „✗ 犬 — next review in 10 min“ (dnes „✗ 犬 — back in 10 min“)
- Tlačítko dál zní „Vrátit“ / „Undo“, stejně jako ve Slově dne. Odlišení od textu nese už dnes
  vzhled tlačítka (`.undo-btn`, čip). Ten se nemění.

### Hláška při odmítnutém vrácení

- CS `common.undoFailed`: „Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.“
- EN `common.undoFailed`: „Can't undo, the word changed meanwhile. The current state stands.“
- Kartičky: hláška se ukáže v řádku `#srsHint` (přes `setSrsHint`, bez tlačítka „Vrátit“).
- Slovo dne: hláška se ukáže na místě poznámky „Už znám“ nad slovem, ve stejném stylu jako
  poznámka.

## Akceptační kritéria

### A. Zkratka

1. [ ] Given Kartičky s viditelným „Vrátit“ (po ✓/✗), When stisknu Ctrl+Z, Then se stane přesně
   totéž co po kliknutí na „Vrátit“ (všechna kritéria B a C z `uz-znam-vratit.md`: data, sezení,
   karta otočená na své místo, počty).
2. [ ] Given totéž, When stisknu ⌘Z (Mac), Then stejný výsledek jako v bodě 1. When stisknu
   Backspace, Then se nic nevrátí (Backspace zkratka není).
3. [ ] Given Slovo dne s poznámkou „Už znám“ a viditelným „Vrátit“, When stisknu Ctrl/⌘+Z, Then se stane přesně totéž co po kliknutí na „Vrátit“ (kritéria A z
   `uz-znam-vratit.md`).
4. [ ] Given česká klávesnice QWERTZ, When stisknu Ctrl + klávesu s popiskem Z, Then se krok vrátí.
   When stisknu Ctrl + klávesu s popiskem Y, Then se nic nevrátí.
5. [ ] Given viditelné „Vrátit“, When stisknu Ctrl+Shift+Z, Ctrl+Alt+Z (AltGr+Z), Ctrl+⌘+Z,
   Backspace (s modifikátory i bez nich) nebo samotné Z, Then se nic nevrátí.
6. [ ] Given viditelné „Vrátit“ a fokus v textovém poli, výběru (`<select>` hlasu) nebo
   v `contenteditable`, When stisknu Backspace nebo Ctrl+Z, Then se nic nevrátí a klávesa má své
   nativní chování (maže znak, vrací úpravu textu).
7. [ ] Given viditelné „Vrátit“ a fokus kdekoli jinde v aktivním panelu nebo v liště (`<body>`,
   karta, ✓/✗, záložka, čip režimu, Předchozí/Další, samotné „Vrátit“, tlačítka ve Slově dne),
   When stisknu Ctrl/⌘+Z, Then se krok vrátí. Výchozí akce klávesy se potlačí.
8. [ ] Given žádný vratný krok („Vrátit“ není vidět), When stisknu Ctrl/⌘+Z,
   Then se nic nestane: žádná změna dat ani obrazovky, nic se neotočí ani neohodnotí a výchozí
   akce klávesy se nepotlačí.
9. [ ] Given podržená klávesa (`e.repeat`), Then vrátí jen první stisk. Opakované události
   nic nedělají, takže nevrátí ani starší krok, který stejně neexistuje.
10. [ ] Given dva rychlé stisky Ctrl/⌘+Z za sebou, Then se krok vrátí jen jednou. Druhý stisk
    nic neudělá (bod 8). Ve Slově dne platí i ochrana `WOD_NEXT_GUARD_MS`: stisk během ní nic
    neudělá, stejně jako klepnutí.
11. [ ] Given jiný aktivní panel než Kartičky a Slovo dne (Kvíz, Psaní, Věty, Znaky, Pokrok),
    When stisknu Ctrl/⌘+Z, Then se nic nevrátí a dosavadní chování panelu se
    nemění. Číslice v Kvízu fungují dál.
12. [ ] Given dosavadní zkratky Kartiček a Kvízu (mezerník/Enter, ←/→, číslice), Then se jejich
    chování nemění. Pravidlo „s Ctrl/Alt/Meta zkratky neplatí“ platí pro všechny klávesy kromě
    Ctrl/⌘+Z.
13. [ ] Given obě tlačítka „Vrátit“ (`#flashcardUndo` a `.undo-btn` ve Slově dne), Then mají
    `aria-keyshortcuts="Control+Z Meta+Z"`.
14. [ ] Given rozhodování o zkratce, Then je v čisté funkci (rozšíření `shortcutAction`, případně
    `keyTargetKind`). Funkce dostane z kontextu, jestli je vratný krok k dispozici, a vrátí novou
    akci (např. `undo`). Pokrývají ji testy v `tests/keyboard-shortcuts.test.js`: Ctrl+Z,
    Meta+Z, varianty z bodu 5 včetně Backspace, rozlišení `e.key` a `e.code` z bodu 4, pole, panel bez
    vratného kroku, `e.repeat` a oba panely. Napojení listeneru ověřuje
    `tests/keyboard-listener.test.js`.

### B. Fokus po vrácení

15. [ ] Given úspěšné vrácení v Kartičkách (klikem, mezerníkem/Enterem na „Vrátit“ nebo zkratkou),
    Then je fokus na vrácené kartě (`document.activeElement` je karta `#flashcard`) a karta je
    otočená na zadní stranu s aktivními ✓/✗.
16. [ ] Given fokus na kartě po vrácení, When stisknu ←/→, Then se karta ohodnotí. When stisknu
    mezerník/Enter, Then se karta otočí. Nic z toho se neprovede dvakrát a ✓/✗ se nativně
    nestisknou.
17. [ ] Given fokus na kartě po vrácení, When stisknu Tab, Then fokus přejde na další ovládací
    prvek za kartou, nejpozději na ✗ Ještě neumím. Neskočí na začátek stránky.
18. [ ] Given vrácení klávesnicí, Then je fokus na kartě vidět (stejný styl fokusu jako
    u ostatních prvků, `:focus-visible`). Po klepnutí myší nebo prstem se rámeček fokusu
    ukazovat nemusí.
19. [ ] Given karta má nově fokus, Then klik/klepnutí na ni dál jen otáčí. Karta se nestane
    „tlačítkem“, které by se dalo navíc aktivovat nativně mezerníkem při keyup.
20. [ ] Given úspěšné vrácení ve Slově dne, Then fokus není na `<body>` ani na žádném tlačítku,
    které by mezerník/Enter aktivoval (hlavně ne na „Už znám“ ani na „Naučeno“). Fokus je na
    obnoveném slově (hlavička slova) a další Tab vede na jeho první ovládací prvek.
21. [ ] Given vrácení skončilo hláškou `common.undoFailed` (část C), Then v Kartičkách s ukázanou
    kartou je fokus na kartě. V prázdném stavu Kartiček (shrnutí, „Nic k opakování“) a ve Slově dne
    fokus nezůstane na zaniklém ani skrytém tlačítku a mezerník/Enter nic nestisknou.

### C. Srozumitelnost textů

22. [ ] Given ✗ v Kartičkách, Then řádek pod tlačítky zní CS „✗ <slovo> — příští opakování za
    <interval>“, EN „✗ <word> — next review in <interval>“. Hláška po ✓ se nemění.
23. [ ] Given řádek `#srsHint` s viditelným „Vrátit“, Then v jeho textu (mimo tlačítko) není
    žádný tvar slovesa „vrátit“ (CS) ani slovo „back“ (EN).
24. [ ] Given vrácení odmítnuté kvůli změně dat jinde (bod 25 z `uz-znam-vratit.md`) v Kartičkách,
    Then se nic nezapíše, balíček se obnoví podle skutečného stavu jako dnes a řádek `#srsHint`
    ukáže CS „Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.“ / EN „Can't undo,
    the word changed meanwhile. The current state stands.“ bez tlačítka „Vrátit“.
25. [ ] Given totéž ve Slově dne, Then se nic nezapíše, obrazovka se překreslí podle skutečného
    stavu a na místě poznámky „Už znám“ (nad slovem, v prázdném stavu ve stejném bloku) je stejná
    hláška bez tlačítka „Vrátit“.
26. [ ] Given hláška `common.undoFailed`, Then zmizí při další akci, která řádek nebo poznámku
    přepisuje: v Kartičkách při dalším hodnocení nebo přestavění balíčku (`buildFlashcardDeck`),
    ve Slově dne při dalším renderu (Naučeno, Už znám, Další slovo, odchod z panelu a návrat).
    `refreshOpenDeck` a minutový tik ji v Kartičkách nechají, stejně jako dnes nechávají
    potvrzení hodnocení.
27. [ ] Given úspěšné vrácení, Then se žádná hláška neukazuje (jako dnes, výsledkem je obnovená
    obrazovka).
28. [ ] Given nové a změněné texty (`fc.answeredNo`, `common.undoFailed`), Then jsou v `i18n.js`
    v CS i EN a projdou `tests/ui-copy.test.js` i `tests/i18n.test.js`. Do `innerHTML` (Slovo dne)
    jde jen text z `i18n.js`. Do `#srsHint` se dál zapisuje jen přes `setSrsHint`.

### D. Společné

29. [ ] Given celá změna, Then se `localStorage`, `sessionStorage` ani záloha nemění: žádný nový
    klíč, pole ani příznak. Vrácení zapisuje jen hodnoty podle `uz-znam-vratit.md`.
30. [ ] Given hotová změna, Then `CLAUDE.md` v sekcích Klávesové zkratky a Vrátit popisuje zkratku
    (Ctrl/⌘+Z přes `e.key`, Kartičky i Slovo dne, Backspace ne), fokus po vrácení a hlášku
    při odmítnutí. Věta „vlastní zkratku nemá“ se nahradí a počet testů v Ověřování odpovídá.
    Cache-busting podle Konvencí (`?v=`, `CACHE_NAME`) se zvedne až před pushem.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Backspace (s vratným krokem i bez něj) | Nic, Backspace zkratka není (Rozhodnutí po user-advocate). |
| Ctrl+Z bez vratného kroku, fokus mimo pole | Nic, výchozí akce se nepotlačí (prohlížeč mimo pole stejně nic nedělá). |
| Fokus na skrytém tlačítku ve skrytém panelu (`other`) a Ctrl/⌘+Z | Platí pravidla aktivního panelu: s vratným krokem se vrátí, jinak nic. |
| Ctrl/⌘+Z hned po hodnocení ve Všech kartách, karta se ještě posouvá (do 550 ms) | Stejné jako klik na „Vrátit“ v té chvíli: posun se zruší a ukáže se ohodnocená karta otočená (`flashcardSwapGen`). |
| Ctrl/⌘+Z po hodnocení poslední karty (je vidět shrnutí „Hotovo N“) | Shrnutí zmizí, karta se vrátí podle bodu 16 z `uz-znam-vratit.md` a fokus je na kartě. |
| Ctrl/⌘+Z ve Slově dne v prázdném stavu „Všechna slova jsou v opakování“ | Vrátí se a zobrazí se obnovené slovo podle bodu 9 z `uz-znam-vratit.md` s fokusem podle bodu 20. |
| Stisk zkratky během `WOD_NEXT_GUARD_MS` po „Už znám“ | Nic, stejně jako klepnutí. Vratný krok trvá, po ochranné době zkratka funguje. |
| Data se změnila jinde, uživatel Ctrl/⌘+Z mačká opakovaně | První stisk ukáže hlášku a krok zahodí. Další stisky nic nedělají (bod 8) a hláška zůstává. |
| Vrácení odmítnuté z jiného důvodu než změny dat (režim balíčku mezitím jiný, prakticky nenastane) | Stejná hláška `common.undoFailed` (viz Předpoklady). |
| Přepnutí jazyka s viditelnou hláškou `common.undoFailed` | Hláška zmizí jako ostatní obsah řádku (reload). Nikam se neukládá. |
| Čtečka obrazovky | Fokus na kartě se oznámí jako dnešní obsah karty. Pro hlášku se nové `aria-live` nezavádí (viz Předpoklady). |
| Mobil bez klávesnice | Beze změny, jen nové texty a fokus (ten na dotyku nevadí, bod 18). |

## Mimo rozsah

- Zkratky pro ostatní akce ve Slově dne (Naučeno, Už znám, Další slovo, 🔊).
- Vrácení v Kvízu, Psaní a dalších panelech, víc kroků zpět, „Znovu“ (Ctrl+Y, Ctrl+Shift+Z).
- Viditelná nápověda ke zkratkám v UI (tooltip, legenda). Stejně jako u ✓/✗ jen
  `aria-keyshortcuts`.
- Průběžné hlídání změn z jiné záložky (událost `storage`) a schování „Vrátit“ dřív, než na něj
  uživatel klepne. Hláška se ukáže až při pokusu o vrácení.
- Přejmenování tlačítka „Vrátit“ / „Undo“ a změna jeho vzhledu.
- Změna formátu `localStorage`, `sessionStorage`, zálohy, SRS a intervalů.

## Předpoklady

- ~~PŘEDPOKLAD: Zkratky jsou dvě, Backspace i Ctrl/⌘+Z.~~ Rozhodnuto po user-advocate: jen
  Ctrl/⌘+Z. Ctrl+Z zná každý z jiných programů; Backspace vedle Enteru by vracel omylem.
- PŘEDPOKLAD: Zkratka platí i ve Slově dne. „Vrátit“ tam existuje a stejná klávesa na obou
  místech je předvídatelnější. Slovo dne tím dostane první a jedinou zkratku. Mezerník/Enter
  a šipky tam dál nic nedělají.
- PŘEDPOKLAD: „Fokus zůstane na kartě“ znamená, že fokus po vrácení je na kartě `#flashcard`
  (dnes fokus dostat nemůže, jak to zařídit, rozhodne architekt). Ve Slově dne karta není, proto
  fokus jde na obnovené slovo a záměrně ne na „Už znám“, aby Enter nezopakoval omyl.
- PŘEDPOKLAD: Rozlišení textů řeší přeformulování hlášky po ✗ na „příští opakování za …“, stejně
  jako po ✓. Tlačítko se nepřejmenovává, protože „Vrátit“ je ve Slově dne i v Kartičkách stejné
  a delší popisek („Vrátit hodnocení“) by na mobilu zalamoval řádek, jehož výšku hlídá test.
- PŘEDPOKLAD: Hláška při odmítnutí neuvádí slovo ani příčinu (druhá záložka nebo obnova zálohy).
  Appka příčinu nezná a Martin chce stručné texty.
- PŘEDPOKLAD: Hláška se ukáže při každém odmítnutém vrácení, i v prakticky nedosažitelném případě
  jiného režimu balíčku. Uživatel má vždy vědět, proč se nic nevrátilo.
- PŘEDPOKLAD: Hláška nemá časový limit, zmizí s další akcí (bod 26), stejně jako dnešní
  potvrzení hodnocení.
- PŘEDPOKLAD: Nové `aria-live` se nepřidává. Pokud `#srsHint` nebo poznámka ve Slově dne už
  hlášky oznamují, platí to i pro novou hlášku.
- PŘEDPOKLAD: Appka má jediné rozhraní (PWA v prohlížeči). Požadavek platí pro CS i EN, světlý
  i tmavý motiv, mobil i desktop. Zkratky mají smysl jen s fyzickou klávesnicí.

## Otevřené otázky

- Žádné blokující. Zkratky jsou rozhodnuté (jen Ctrl/⌘+Z, viz Rozhodnutí po user-advocate).
  K potvrzení s Martinem: má zkratka platit i ve Slově dne? Zatím rozhodnuté v Předpokladech.
