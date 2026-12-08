# Vylepšení stávajícího UX/UI (U4–U8)

## Kontext
Úkol z backlogu „Vylepšení stávajícího UX/UI“: projít obrazovky a zlepšit srozumitelnost,
rozvržení, texty a ovládání **bez nových funkcí a beze změny uložených dat**. Navazuje na UX
průchod z 2026-12-01 (mobil 375×812, návrhy U1–U8); U1–U3 jsou hotové (commit d46f6f8).

Z U4–U8 jsou vybrané jen body, které upravují nebo zpřístupňují něco, co appka už umí:

| Bod | Rozhodnutí | Proč |
|---|---|---|
| U4 klávesové zkratky | **ano** (Kartičky, Kvíz) | Spouštějí jen existující akce (otočit, ✓/✗, výběr možnosti). Na mobilu se nic nemění. Navazuje na už existující obsluhu Enter/mezerníku u „Dál“. |
| U5 orientace v dlouhých panelech | **částečně**: rychlé odkazy na sekce v Gramatice a ve Znacích | Obsah je už rozdělený nadpisy, přibudou jen skoky na ně. Hledání/filtr ve Větách by byla nová funkce, proto vynecháno. |
| U6 hustý úvod Pokroku | **ano** | Zkrácení textu, definice do sbalitelného bloku. |
| U7 texty | **ano** | Vata, verzálky, nejednotné „klikni/klepni“. |
| U8 🔊 na zadní straně kartičky | **ano** | Stejné tlačítko jako 🔊 u věty, přehraje slovo, které appka už teď přehrává při otočení. |

Ověřeno v kódu: duplicitní nápověda Kartiček z U7 („Klikni na kartičku…“ + „Klikni pro otočení“)
už v kódu není, zbývá jen `fc.flipHint` na přední straně. Bod U7 se tu proto týká jen sjednocení
jeho slovesa.

## User stories
- Jako uživatel na počítači chci kartičky otáčet a hodnotit z klávesnice a v Kvízu vybírat
  odpověď číslem, abych nemusel přejíždět myší mezi kartou a tlačítky.
- Jako uživatel chci v dlouhé Gramatice a ve Znacích skočit rovnou na sekci, abych nemusel
  sjíždět přes tisíce pixelů.
- Jako uživatel chci na Pokroku nahoře vidět čísla, ne odstavec pravidel; pravidla si rozbalím,
  když je potřebuju.
- Jako uživatel chci na zadní straně kartičky přehrát slovo znovu, když jsem ho napoprvé
  přeslechl.
- Jako uživatel chci krátké věcné nápovědy bez vaty a bez křiku verzálkami.

## Akceptační kritéria

### A. Klávesové zkratky (U4)
Společné pro A1–A9: zkratka se neuplatní, když je fokus v `input`, `select` nebo `textarea`,
když je stisknutý Ctrl, Alt nebo Meta (Cmd), ani při automatickém opakování držené klávesy
(`e.repeat`).

- [ ] **A1** Given aktivní panel Kartičky s neotočenou kartou a fokus mimo tlačítko/odkaz/pole,
  When stisknu mezerník nebo Enter, Then karta se otočí stejně jako po kliknutí na ni (včetně
  přehrání slova a odemčení ✓/✗) a stránka se neposune (výchozí akce mezerníku je potlačená).
- [ ] **A2** Given otočená karta a fokus mimo tlačítko/odkaz/pole, When stisknu mezerník nebo
  Enter, Then karta se otočí zpět na přední stranu (stejně jako druhé kliknutí).
- [ ] **A3** Given otočená karta (✓/✗ jsou povolená), When stisknu šipku vpravo, Then proběhne
  totéž co klik na „✓ Umím“; When stisknu šipku vlevo, Then proběhne totéž co klik na „✗ Ještě
  neumím“. Platí v režimu Opakování i Všechny karty.
- [ ] **A4** Given neotočená karta (✓/✗ jsou zakázané), When stisknu šipku vlevo/vpravo, Then nic
  se neohodnotí a SRS ani statistiky se nezmění.
- [ ] **A5** Mezerník a Enter na Kartičkách **nikdy neohodnotí kartu**. Given je fokus na „✓ Umím“
  nebo „✗ Ještě neumím“ (povoleném i zakázaném, např. po kliknutí myší), When stisknu mezerník
  nebo Enter, Then výchozí akce tlačítka se potlačí, karta se otočí jako po kliknutí na ni
  a fokus z tlačítka zmizí (blur). Hodnotí se jen šipkami (A3) nebo klikem. Given je fokus na jiném
  tlačítku nebo odkazu (🔊, režim, Další dávka…), Then platí nativní chování prohlížeče a zkratka
  A1/A2 se nespustí. *(Upraveno po user-advocate, Z1.)*
- [ ] **A6** Given Kartičky ukazují prázdný stav (balíček vyčerpaný / nic k opakování), When
  stisknu mezerník, Enter nebo šipky, Then nic se nestane.
- [ ] **A7** Given běžící Kvíz s nezodpovězenou otázkou se N možnostmi (N ≤ 4), When stisknu
  číslici 1…N (horní řada i numerická klávesnice), Then proběhne totéž co klik na N-tou možnost
  v pořadí, v jakém jsou zobrazené (zleva doprava, shora dolů).
- [ ] **A8** Given otázka už je zodpovězená (možnosti jsou zakázané), nebo stisknu číslici větší
  než N nebo 0/5–9, When stisknu číslici, Then nic se nestane (odpověď se nezapíše podruhé).
- [ ] **A9** Given je aktivní jiný panel než Kartičky/Kvíz (např. Psaní s polem pro odpověď,
  Slovo dne), When stisknu mezerník, Enter, šipky nebo číslice, Then zkratky z A1–A7 se
  neuplatní a dosavadní chování (Enter v Psaní, Enter/mezerník pro „Dál“) zůstává beze změny.
- [ ] **A10** Given šířka okna od 820 px, When je zobrazená otázka Kvízu, Then každá možnost má
  v rohu malé pořadové číslo 1…N (jen vzhled přes CSS, ne součást textu tlačítka). Pod 820 px
  se čísla nezobrazují.
- [ ] **A11** Tlačítka „✓ Umím“ a „✗ Ještě neumím“ mají `aria-keyshortcuts` (`ArrowRight`,
  `ArrowLeft`), karta `#flashcard` `aria-keyshortcuts="Space Enter"`.

### B. Rychlé odkazy na sekce (U5)
- [ ] **B1** Given panel Gramatika, Then nad prvním nadpisem je řádek odkazů v tomto pořadí:
  „Stavba věty“, „Částice“, „Vzorce vět“, „Počítadla“ (EN: „Sentence structure“, „Particles“,
  „Patterns“, „Counters“).
- [ ] **B2** Given panel Znaky, Then pod úvodní nápovědou je řádek odkazů „Hiragana“ a „Katakana“;
  „Hiragana“ míří na nadpis „Základní znaky (gojūon)“, „Katakana“ na „Katakana — základní“.
- [ ] **B3** When klepnu na odkaz, Then stránka sjede tak, že cílový nadpis je celý vidět
  a nepřekrývá ho horní lišta (desktop, sticky) ani dolní navigace (mobil).
- [ ] **B4** When klepnu na odkaz, Then nezmění se aktivní panel, podzáložka, paměť podzáložek
  (`hiragana-subtabs`) ani nic jiného v localStorage.
- [ ] **B5** Po přepnutí CS/EN mají odkazy texty v daném jazyce (nové klíče jsou v `cs` i `en`
  v `i18n.js`, test `tests/i18n.test.js` projde).
- [ ] **B6** Odkazy jsou ovladatelné klávesnicí (Tab + Enter) a vzhledově odpovídají stávajícím
  prvkům (např. styl `.chip`), nevypadají jako podzáložky.

### C. Pokrok – kratší úvod (U6)
- [ ] **C1** Given panel Pokrok, Then pod nadpisem „Tvůj pokrok“ je jedna krátká věta
  `prog.hint`: CS „Podle odpovědí v Kvízu, Psaní a Kartičkách.“ / EN „Based on answers in Quiz,
  Typing and Flashcards.“
- [ ] **C2** Hned pod ní je sbalitelný blok (nativní `<details>`, výchozí stav sbalený)
  s popiskem CS „Jak se počítá“ / EN „How it is counted“. Po rozbalení obsahuje definice
  (`prog.rules`, upraveno po user-advocate):
  CS „Nezačato: zatím žádná odpověď. Rozpracováno: aspoň jedna odpověď, nebo slovo v opakování.
  Zvládnuto: aspoň 3 správné odpovědi a chyb nejvýš polovina oproti správným; u slov stačí
  i další opakování za 7 a více dní. Slovo označené „Už znám“ je zvládnuté rovnou.“
  EN „Not started: no answer yet. Learning: at least one answer, or a word in review. Mastered: at
  least 3 right answers and no more than half as many wrong ones; for words a next review 7+ days
  away is enough too. A word marked “I know it” is mastered right away.“
  Odpovídá `itemMastery` v `app.js` (`correct >= 3 && correct >= wrong * 2`, nebo přihrádka
  `SRS_MASTERED_BOX` = interval 7 dní; „Už znám“ zavádí rovnou do této přihrádky).
- [ ] **C2a** `prog.reviewHint` zmiňuje obě cesty ze Slova dne: CS „Slova v opakování: přidaná
  tlačítkem „Naučeno“ nebo „Už znám“ ve Slově dne, nebo ohodnocená ✓/✗ v Kartičkách.“ / EN „Words
  in review: added with “Learned” or “I know it” in Word of the day, or rated ✓/✗ in Flashcards.“
- [ ] **C3** Stav rozbalení se nikam neukládá; po novém otevření Pokroku nebo po přepnutí jazyka
  je blok sbalený.
- [ ] **C4** Výpočet zvládnuto/rozpracováno/nezačato a čísla v Pokroku se nemění (stávající
  testy projdou beze změny logiky).

### D. 🔊 na zadní straně kartičky (U8)
- [ ] **D1** Given otočená karta, Then vedle slova (`.flashcard-word`) je tlačítko 🔊 se stejným
  vzhledem jako 🔊 u příkladové věty a s `title` z existujícího klíče `common.playWord`.
- [ ] **D2** When na něj klepnu, Then přehraje se slovo karty (stejný text jako při otočení)
  a karta se **neotočí** (klik se nepropaguje na `#flashcard`).
- [ ] **D3** Given je otevřený pruh s glosou, When klepnu na 🔊 slova, Then slovo se přehraje;
  pruh glosy se může zavřít, karta se neotočí.
- [ ] **D4** Given vypnutý zvuk, When klepnu na 🔊, Then nic se nepřehraje (chování `speak`)
  a karta se neotočí.
- [ ] **D5** 🔊 je jen na zadní straně; na přední není (přední strana nesmí prozradit výslovnost).

### E. Texty (U7)
Každá změna v `cs` i `en`; data-i18n výchozí text v `index.html` odpovídá CS verzi.
- [ ] **E1** `typ.hint`: CS „Napiš výslovnost latinkou a potvrď Enterem.“ / EN „Type the reading
  in Latin letters and press Enter.“ (bez věty o aktivním vybavování).
- [ ] **E2** `gr.structureHint`: „AŽ NA KONCI“ → „Sloveso je vždy <strong>na konci</strong> věty.“;
  EN „AT THE VERY END“ → „The verb always comes <strong>at the end</strong>.“ Stejně
  v `gr.countersHint`: „CO se počítá“ → „<strong>co</strong> se počítá“, EN „WHAT is counted“ →
  „<strong>what</strong> is counted“. Na panelu Gramatika nezůstane žádné slovo celé verzálkami
  kromě zkratky SOV/SVO.
- [ ] **E3** Sjednocené sloveso výzvy: v CS „Klepni“ (jako už `wod.hint`), v EN „Tap“, u klíčů
  `fc.flipHint` („Klepni pro otočení“ / „Tap to flip“), `read.hint`, `conv.hint`,
  `gr.particlesHint`, `sent.hint`, `bld.hint`. V `app.js`, `index.html` ani `i18n.js` nezůstane
  „Klikni“ ani „Click“ v UI textu.
- [ ] **E4** `read.hint`: CS „Klepni na znak a uslyšíš jeho výslovnost.“ / EN „Tap a character to
  hear its pronunciation.“ (bez závorky o podpoře prohlížeče — chybějící hlas hlásí `notice.voice`).
- [ ] **E5** `bld.hint`: CS „Klepáním na slova dole poskládej japonskou větu ve správném pořadí.“ /
  EN „Tap the words below to build the Japanese sentence in the right order.“
- [ ] **E6** `sent.hint`: CS „Přečti si větu nahlas, pak klepni na „Ukázat čtení a překlad“.“ / EN
  „Read the sentence aloud, then tap “Show reading and translation”.“ Čtení a překlad v Příkladech
  odkrývá tlačítko `common.showReading`, klepnutí na větu nic nedělá, proto nápověda jmenuje
  tlačítko (ne „klepni na větu“).
- [ ] **E7** `tests/ui-copy.test.js` a `tests/i18n.test.js` projdou; nový test ověří, že
  `i18n.js` (obě jazykové verze) ani `index.html` neobsahují „Klikni“, „Click“, „AŽ NA KONCI“,
  „AT THE VERY END“ a „Aktivní vybavování“.

### F. Obecné
- [ ] **F1** Žádný nový klíč v localStorage/sessionStorage, žádná změna tvaru uložených hodnot,
  `BACKUP_VERSION` beze změny; `data.js` beze změny.
- [ ] **F2** Vzhled odpovídá světlému i tmavému motivu (nové prvky používají proměnné z `:root`,
  ne pevné barvy); na 375 px nevzniká vodorovný posuv.
- [ ] **F3** Zvednuté `?v=N` v `index.html`, `APP_SHELL` a `CACHE_NAME` v `service-worker.js`
  (podle Konvencí, jednou před pushem).
- [ ] **F4** `node --test` projde celé; CLAUDE.md doplněný o klávesové zkratky (sekce Učení
  a pokrok / Kartičky) a o rychlé odkazy.

## Okrajové případy a chybové stavy
| Situace | Očekávané chování |
|---|---|
| Mezerník/Enter při fokusu na „✓ Umím“/„✗ Ještě neumím“ | Tlačítko se nestiskne, karta se otočí, fokus z tlačítka zmizí (A5). |
| Šipka během animace otočení zpět / přepínání karty (`flashcardSwapPending`) | Nic se neohodnotí — chování stejné jako klik na zakázané tlačítko. |
| Rychle dvakrát → | Druhý stisk dopadne na další, neotočenou kartu, kde jsou ✓/✗ zakázané → nic (A4). |
| Držená klávesa (auto-repeat) | Ignoruje se (A společné). |
| Ctrl/Cmd + šipka, Alt + číslice | Zkratka se neuplatní, prohlížeč dělá své (historie, přepínání karet). |
| Kvíz v nastavení nebo na výsledku (`quizPlay` skrytý) | Číslice nic nedělají. |
| Kvíz se 2–3 možnostmi (malý fond) | Platí jen 1…N; čísla v rohu jen u existujících možností. |
| Poslech → znak (`audio2char`) | Číslice fungují stejně; tlačítko 🔊 otázky se zkratkou nespouští. |
| Kvíz po chybě (čeká se na „Dál“) | Číslice nic nedělají; Enter/mezerník dál stisknou „Dál“ jako dnes. |
| Klávesa na Kartičkách při otevřeném pruhu glosy | Mezerník/Enter se chová jako klik na kartu: nejdřív zavře glosu, neotočí (stejně jako dnes klik). |
| Odkaz na sekci v Gramatice při malé výšce okna, kdy sekce nemůže dojet nahoru | Stránka sjede, kam to jde; nadpis je vidět. |
| Odkaz na sekci a následné přepnutí jazyka | Po přepnutí se otevře týž panel (`hiragana-return-tab`) nahoře; pozice se nepamatuje. |
| 🔊 slova bez japonského hlasu | Nic se nepřehraje, jako u ostatních 🔊; upozornění řeší existující `notice.voice`. |

## Mimo rozsah
- Hledání/filtr ve Větách (Příklady) a v Konverzacích — nová funkce.
- Přesun Gramatiky mimo skupinu „Věty“ nebo jiná změna lišty a `TAB_GROUPS`.
- Sticky přepínač podzáložek; změna chování „Procvičit“ z Pokroku vůči paměti podzáložek
  (dnešní chování je záměrné a zdokumentované v `showTab`).
- Zkratky pro Psaní, Skládání, Slovo dne a pro Předchozí/Zamíchat/Další ve Všech kartách.
- Viditelný seznam zkratek / nápověda ke zkratkám v UI.
- Vrácení „Už znám“ a oddělené počítání zvládnutých (Martin odmítl).
- Jakékoli změny `data.js`, formátu dat, zálohy.

## Předpoklady
- PŘEDPOKLAD: Klávesové zkratky jsou vylepšení ovládání existujících akcí, ne nová funkce;
  proto jsou v rozsahu. Na dotykových zařízeních bez klávesnice nemají žádný dopad.
- PŘEDPOKLAD: Šipka vlevo = „✗ Ještě neumím“, vpravo = „✓ Umím“, protože tak jsou tlačítka
  rozmístěná na obrazovce.
- PŘEDPOKLAD: Zkratky se uživateli neoznamují textem v UI (jeden uživatel, dozví se je z commitu
  / CLAUDE.md); objevitelnost zajišťují jen čísla u možností Kvízu na desktopu a `aria-keyshortcuts`.
- PŘEDPOKLAD: Rychlé odkazy scrollují skriptem nebo kotvou tak, aby se neměnil `location.hash`
  natrvalo ani paměť panelů; konkrétní technika je na architektovi.
- PŘEDPOKLAD: Ve Znacích stačí dva odkazy (Hiragana / Katakana); jemnější dělení (dakuten, yōon)
  by řádek zbytečně zahustilo.
- PŘEDPOKLAD: Sbalitelný blok v Pokroku je nativní `<details>` bez ukládání stavu; ikona ⓘ
  z původního návrhu U6 se nahrazuje tímto blokem, protože tooltip na mobilu nefunguje.
- PŘEDPOKLAD: Sjednocení na „Klepni“/„Tap“ je v pořádku i pro desktop (appka je primárně
  mobilní, `wod.hint` už „Klepni“ používá).
- PŘEDPOKLAD: Znění nových a upravených textů v sekcích C a E je finální návrh; architekt/
  programátor je přebírá doslova.
- PŘEDPOKLAD: Celá změna se vejde do jednoho commitu.

## Otevřené otázky
- Žádné.
