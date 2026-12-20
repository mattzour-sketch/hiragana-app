# Vrátit „Už znám“ a hodnocení karty

> Business-analytická specifikace (user stories + akceptační kritéria).
> Popisuje chování, ne implementaci. Navazuje na `docs/specs/uz-znam.md`, `docs/specs/slovo-dne.md`
> a `docs/specs/karticky-shrnuti-sezeni.md`; jejich pojmy (zavedené slovo, pořadí osnovy, sezení
> Opakování, místní den) platí beze změny. Backlog: t-4aa38ea4 „Už znám jde vrátit“.

## Kontext

Martin: „Klik na ‚Už znám‘ omylem teď nejde vrátit. Ať jde krok hned vrátit (třeba Vrátit
v toastu), v Kartičkách i ve Slově dne.“

Spec `uz-znam.md` vrácení výslovně vyřadila z rozsahu, `vylepseni-ux-ui.md` ho uvádí jako
odmítnuté. Teď ho Martin chce, protože omyl má trvalý následek:

- **Slovo dne, „Už znám“:** slovo A jde do přihrádky 3 (`SRS_MASTERED_BOX`, první opakování za
  7 dní), do dnešní aktivity se přičte 1, Slovo dne se posune na další slovo B (pořadí n + 1)
  a A se už jako Slovo dne neukáže. Omyl se dnes nedá napravit. A se vrátí až za 7 dní
  v Kartičkách a mezitím se počítá jako zvládnuté.
- **Kartičky:** tlačítko „Už znám“ tu **není**. Ověřeno v kódu: `#flashcardKnown` je počítadlo
  „Dlouhodobě: X / Y“, ne tlačítko. Jeho obdobou je hodnocení **„✓ Umím“** (EN „✓ I know it“,
  dřív se shodovalo s EN popiskem „Už znám“). Hodnocení (`answerFlashcard`) najednou:
  přeplánuje SRS (`scheduleSrs`, ✓ = přihrádka + 1, ✗ = přihrádka 0, ve Všech kartách zavede
  i dosud nezavedené slovo), přičte odpověď do `hiragana-kana-stats` (`updateKanaStat`) a do
  aktivity (`recordActivity`), v režimu Opakování ji započítá do sezení (`recordReviewAnswer`)
  a kartu z balíčku vyřadí. Kartu ohodnocenou omylem už nejde ohodnotit znovu.
- V appce dnes **není žádný toast**. Krátké potvrzení po akci ukazují dva řádky:
  ve Slově dne poznámka `wod.knownNote` („犬 (inu): zopakuješ za 7 dní v Kartičkách.“) nad dalším
  slovem a v Kartičkách řádek `#srsHint` (`fc.answeredYes` / `fc.answeredNo`, „✓ 犬 – příští
  opakování za 3 dny“).

## Pojmy

- **Vrácení (Vrátit)** = akce, která poslední „Už znám“ ve Slově dne nebo poslední hodnocení
  ✓/✗ v Kartičkách zruší tak, že **všechna uložená data i obrazovka jsou jako těsně před ní**.
- **Vratný krok** = poslední „Už znám“ (Slovo dne) nebo poslední hodnocení (Kartičky), pro které
  je ještě vidět tlačítko „Vrátit“. Každá část appky drží nejvýš jeden vratný krok.

## User stories

- Jako uživatel, který omylem klepl na „Už znám“ u slova, které neznám, chci krok hned vrátit,
  abych slovo dostal zpátky jako dnešní Slovo dne a mohl ho normálně naučit.
- Jako uživatel, který v Kartičkách omylem ohodnotil kartu (✓ místo ✗ nebo naopak), chci hodnocení
  hned vrátit, aby se karta vrátila a já ji mohl ohodnotit správně, a aby se mi do opakování,
  statistik ani shrnutí sezení nezapsalo nic, co neplatí.
- Jako uživatel chci, aby po vrácení nezůstala žádná stopa (aktivita, statistiky, počty),
  aby Pokrok a opakování odpovídaly tomu, co jsem opravdu udělal.

## Akceptační kritéria

### A. Slovo dne: „Už znám“

1. [ ] Given nezavedené slovo A a kliknutí na „Už znám“, které slovo opravdu zapsalo, Then poznámka
   „<A> (<romaji>): zopakuješ za 7 dní v Kartičkách.“ obsahuje tlačítko **„Vrátit“** (EN „Undo“).
   Totéž platí v prázdném stavu „Všechna slova jsou v opakování“, pokud A bylo poslední nezavedené
   slovo.
2. [ ] Given „Už znám“ nic nezapsalo (slovo už mezitím bylo v SRS, poznámka se neukáže), Then
   tlačítko „Vrátit“ není vidět.
3. [ ] Given „Vrátit“ po „Už znám“ u A, Then `hiragana-srs` je **stejný jako před kliknutím**: A
   v něm nemá záznam, ostatní záznamy se nezměnily (porovnání celého objektu).
4. [ ] Given „Vrátit“, Then `hiragana-word-of-day` je stejný jako před kliknutím na „Už znám“
   (stejné `date`, `key` = A a stejné `n`, případně bez `n`) a zobrazí se A se stejnou obrazovkou
   jako předtím: stejný ukazatel pořadí („Dnes“ / „n. slovo dnes“), „Už znám“ v hlavičce, „Naučeno“
   dole, bez poznámky.
5. [ ] Given „Vrátit“, Then počet v `hiragana-activity` za místní den kliknutí na „Už znám“ je
   stejný jako před kliknutím. Pokud den předtím neměl záznam, záznam znovu chybí.
6. [ ] Given „Vrátit“, Then se přepočítá odznak na záložce Kartičky, počet „Opakování (N)“
   a „Dlouhodobě“ a A se v Pokroku už nepočítá jako zvládnuté ani jako „v opakování“.
7. [ ] Given poznámka s „Vrátit“, When kliknu „Naučeno“, „Už znám“ nebo „Další slovo“ u B, přejdu
   na jinou záložku a vrátím se, znovu načtu stránku nebo přepnu jazyk, Then „Vrátit“ zmizí spolu
   s poznámkou a krok už vrátit nejde.
8. [ ] Given rychlé dvojité klepnutí na „Už znám“, Then platí ochrana `WOD_NEXT_GUARD_MS` jako dnes
   a „Vrátit“ během ní nereaguje. Po „Vrátit“ běží ochrana znovu, takže druhé klepnutí na
   „Vrátit“ nezavede A přes „Už znám“ ani „Naučeno“, které se na obrazovce s A objeví.
9. [ ] Given A bylo poslední nezavedené slovo (prázdný stav) a kliknu „Vrátit“, Then se místo
   prázdného stavu zobrazí A jako nezavedené slovo podle bodu 4.

### B. Kartičky: hodnocení ✓ / ✗

10. [ ] Given karta ohodnocená ✓ nebo ✗ (tlačítkem i klávesou ←/→), Then řádek s potvrzením pod
    tlačítky („✓ 犬 – příští opakování za …“ / „✗ 犬 – vrátí se za …“) obsahuje tlačítko
    **„Vrátit“** (EN „Undo“).
11. [ ] Given „Vrátit“, Then záznam slova v `hiragana-srs` je **přesně jako před hodnocením**
    (stejné `box` i `due`). Pokud slovo před hodnocením záznam nemělo (první ✓/✗ ve Všech kartách),
    záznam znovu chybí. Ostatní záznamy se nezmění.
12. [ ] Given „Vrátit“, Then záznam slova v `hiragana-kana-stats` je přesně jako před hodnocením
    (stejné `correct` i `wrong`). Pokud záznam předtím neexistoval, znovu chybí.
13. [ ] Given „Vrátit“, Then počet v `hiragana-activity` za místní den hodnocení je stejný jako
    před hodnocením (pravidlo z bodu 5).
14. [ ] Given hodnocení v režimu Opakování a „Vrátit“, Then sezení (`right`, `wrong`, `missed`,
    `started`, `day`, `closed`) je přesně jako před hodnocením. Po vrácení prvního hodnocení
    sezení zmizí řádek „Sezení od H:MM“. Po vrácení ✓, které slovo vyřadilo z „Ještě neumíš“, je
    slovo v seznamu zase.
15. [ ] Given hodnocení v režimu Opakování a „Vrátit“, Then se karta vrátí do balíčku na své
    původní místo, je zobrazená, **otočená na zadní stranu** a ✓/✗ jsou aktivní, takže ji jde hned
    ohodnotit znovu. Počítadlo „i / N“ odpovídá stavu před hodnocením.
16. [ ] Given hodnocení **poslední** karty balíčku (zobrazí se shrnutí „Hotovo N: …“ a sezení se
    uzavře) a „Vrátit“, Then shrnutí zmizí, karta se vrátí podle bodu 15 a sezení je znovu
    otevřené (`closed` jako před hodnocením).
17. [ ] Given hodnocení ve Všech kartách (karta se posune na další) a „Vrátit“, Then se zobrazí
    znovu ohodnocená karta, otočená, s aktivními ✓/✗. Hodnocení ve Všech kartách se do sezení
    nepočítá ani po vrácení.
18. [ ] Given „Vrátit“, Then se přepočítají odznak na záložce Kartičky, „Opakování (N)“
    a „Dlouhodobě“ a řádek s potvrzením (a s ním „Vrátit“) zmizí.
19. [ ] Given „Vrátit“ je vidět, When ohodnotím další kartu, Then „Vrátit“ patří k **novému**
    hodnocení a starší hodnocení už vrátit nejde (jen jeden krok).
20. [ ] Given „Vrátit“ je vidět, When přepnu režim, kliknu „Další dávka“, přejdu na jiný panel,
    znovu načtu stránku nebo přepnu jazyk, Then „Vrátit“ zmizí a krok už vrátit nejde.
21. [ ] Given „Vrátit“ je vidět, When se balíček jen obnoví bez přestavění (opakovaný klik na
    otevřenou záložku Kartičky nebo na aktivní čip režimu, minutový tik / návrat do appky
    u prázdného balíčku), Then „Vrátit“ zůstane a dál funguje.
22. [ ] Given „Vrátit“ je vidět a mezitím jsem ve Všech kartách přešel tlačítkem Předchozí/Další
    na jinou kartu, When kliknu „Vrátit“, Then se vrátí data podle bodů 11–13 a zobrazí se
    ohodnocená karta podle bodu 17.

### C. Společné

23. [ ] Given vrácení, Then do `localStorage` se zapisují jen hodnoty, které tam byly před krokem.
    Nevzniká nový klíč, nové pole ani příznak „vráceno“ a tvar `hiragana-srs`,
    `hiragana-kana-stats`, `hiragana-activity`, `hiragana-word-of-day` ani zálohy se nemění.
24. [ ] Given vratný krok, Then se jeho předchozí stav drží **jen v paměti** stránky (ne
    v `localStorage` ani `sessionStorage`). Reload nebo přepnutí jazyka ho zahodí.
25. [ ] Given uložená data se mezi krokem a „Vrátit“ změnila jinde (druhá záložka prohlížeče,
    obnova zálohy): záznam slova v `hiragana-srs` už není ten, který krok zapsal. Then
    „Vrátit“ nic nepřepíše, zmizí a obrazovka se překreslí podle skutečného stavu.
26. [ ] Given tlačítko „Vrátit“, Then je to skutečné `<button>`, dá se na něj dostat Tabem,
    stisknout mezerníkem i Enterem a v Kartičkách ho klávesové zkratky nepřebíjejí (mezerník
    nebo Enter s fokusem na „Vrátit“ vrátí krok, kartu neotočí ani neohodnotí). Šipky s fokusem
    na „Vrátit“ nehodnotí (platí pravidlo pro ostatní tlačítka, `control`).
27. [ ] Given nové texty („Vrátit“ / „Undo“), Then jsou v `i18n.js` v CS i EN a projdou
    `tests/ui-copy.test.js` i `tests/i18n.test.js`. Do `innerHTML` jde jen text z `i18n.js`
    a z `data.js`.
28. [ ] Given čisté helpery pro vrácení (výpočet předchozího stavu, kontrola, zda se data mezitím
    nezměnila), Then jsou to deklarace na nejvyšší úrovni bez DOM a `localStorage`, pokryté testy
    `node:test`: vrácení „Už znám“ (SRS, stav Slova dne s `n` i bez `n`, aktivita včetně dne bez
    záznamu), vrácení ✓ i ✗ (SRS včetně dosud nezavedeného slova, statistiky, aktivita, sezení
    včetně prvního hodnocení a uzavřeného sezení) a odmítnutí po změně jinde.
29. [ ] Given hotová změna, Then `CLAUDE.md` popisuje vrácení u Slova dne i Kartiček (pravidlo 4:
    vrácení je zrušení vědomé akce, ne nová cesta do SRS) a počet testů v sekci Ověřování odpovídá.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| „Už znám“ ve 23:59, „Vrátit“ v 0:01 | Data se vrátí přesně: stav Slova dne se včerejším datem, aktivita −1 u **včerejšího** dne (dne kroku). Render pak podle dnešních pravidel ukáže první nezavedené slovo, tedy A, s pořadím „Dnes“. |
| Hodnocení ve 23:59, „Vrátit“ po půlnoci | Data podle bodů 11–14 (aktivita u dne hodnocení). Sezení je jako před hodnocením, další nový příchod se řídí `continuesReviewSession` jako dnes. |
| Aktivita dne kroku mezitím vypadla z 30denního okna | Nemůže nastat (vrácení je možné jen do reloadu). Kdyby den v `hiragana-activity` chyběl, nic se nezapisuje. |
| Rychlé dvojité klepnutí na „Vrátit“ | Vrátí se jen jednou. Druhé klepnutí neprovede akci na obnovené obrazovce (Slovo dne: ochrana `WOD_NEXT_GUARD_MS`; Kartičky: „Vrátit“ po prvním klepnutí zmizí a otočená karta se neohodnotí ani neotočí, protože ✓/✗ jsou jinde než „Vrátit“). |
| Druhá záložka prohlížeče mezitím slovo přeplánovala nebo smazala | „Vrátit“ nic nepřepíše, zmizí, obrazovka podle skutečného stavu (bod 25). |
| Obnova zálohy mezi krokem a „Vrátit“ | Jako řádek výš. Obnova přepíše data a „Vrátit“ se nesmí pokusit vrátit stav z doby před obnovou. |
| Mezi krokem a „Vrátit“ Kvíz/Psaní změnil statistiky téhož slova | Psaní může slovo přeplánovat (`rescheduleIfIntroduced`), pak platí bod 25. Pokud se změnily jen statistiky: PŘEDPOKLAD níže. |
| Export zálohy mezi krokem a „Vrátit“ | Záloha obsahuje stav po kroku. Vrácení ji neovlivní. |
| Chyba zápisu do `localStorage` při vrácení | Stejně jako u ostatních zápisů dnes, žádné nové ošetření. |
| Vrácení ✗ u slova, které bylo v „Ještě neumíš“ už z dřívějška | `missed` je přesně jako před hodnocením, slovo v seznamu zůstává. |

## Mimo rozsah

- Vrácení „Naučeno“ a „Další slovo“ ve Slově dne.
- Vrácení odpovědí v Kvízu a Psaní.
- Víc kroků zpět (historie) a „Znovu“ (redo).
- Vrácení po reloadu, po přepnutí jazyka nebo po odchodu z panelu.
- Klávesová zkratka pro „Vrátit“ (např. Ctrl+Z nebo Backspace).
- Nová obecná komponenta oznámení (toast) pro jiné části appky.
- Změna `scheduleSrs`, intervalů, `SRS_MASTERED_BOX`, výpočtu zvládnutí a formátu zálohy.

## Dopad na uložená data

**Žádný.** Předchozí stav se drží jen v paměti stránky. Vrácení zapisuje do `hiragana-srs`,
`hiragana-kana-stats`, `hiragana-activity` a `hiragana-word-of-day` jen hodnoty, které tam
byly před krokem, ve stávajícím tvaru. Nový klíč v `localStorage` ani `sessionStorage`
nevzniká, `BACKUP_VERSION` ani `BACKUP_KEYS` se nemění. Migrace není potřeba.

## Předpoklady

- PŘEDPOKLAD: Ve větě „v Kartičkách i ve Slově dne“ se Kartičkami myslí hodnocení **✓ Umím**,
  protože tlačítko „Už znám“ v Kartičkách neexistuje. Vrátit jde i **✗ Ještě neumím**. Omyl ✗ je
  dokonce horší, protože shodí slovo do přihrádky 0, a mechanismus je stejný.
- PŘEDPOKLAD: Místo nového toastu je „Vrátit“ součástí řádku, který po akci už dnes potvrzuje, co
  se stalo (`wod.knownNote` ve Slově dne, `#srsHint` v Kartičkách). Martin psal „třeba v toastu“,
  podstatné je mít vrácení hned po ruce. Přesné umístění a vzhled určí návrh (architect).
- PŘEDPOKLAD: „Vrátit“ **nemá časový limit**. Platí, dokud nenastane další akce měnící stav, odchod
  z panelu, reload nebo přepnutí jazyka (body 7, 20). Mizející toast by se na mobilu dal snadno
  propásnout.
- PŘEDPOKLAD: Drží se jen jeden krok zpět na každou část (Slovo dne a Kartičky zvlášť).
- PŘEDPOKLAD: Po vrácení se žádné další potvrzení („Vráceno“) neukazuje, výsledkem je obnovená
  obrazovka.
- PŘEDPOKLAD: Vrácená karta v Kartičkách se ukáže otočená na zadní stranu, aby šla hned
  ohodnotit správně. Uživatel ji už viděl, takže otočením se nic neprozradí.
- PŘEDPOKLAD: Statistiky slova (`hiragana-kana-stats`) se vracejí na hodnotu před hodnocením
  (o jednu odpověď zpět), ne na uložený snímek celého objektu. Změna statistik téhož slova
  z Kvízu v jiné záložce prohlížeče se tím neztratí. Kontrola změny jinde (bod 25) se dívá
  jen na záznam v `hiragana-srs`.
- PŘEDPOKLAD: Aktivita se vrací odečtením té jedné započítané odpovědi u dne kroku. Pokud by tím
  den klesl na 0 a předtím neměl záznam, záznam se odstraní.
- PŘEDPOKLAD: Vrácení není nová vědomá akce zavádějící slovo do SRS (pravidlo 4). Jen ruší
  předchozí akci, takže slovo po vrácení „Už znám“ v SRS není.
- PŘEDPOKLAD: Popisek CS „Vrátit“, EN „Undo“.
- PŘEDPOKLAD: Appka má jediné rozhraní (PWA v prohlížeči), požadavek platí pro CS i EN, světlý
  i tmavý motiv a mobil i desktop.

## Otevřené otázky

- Žádné blokující. K potvrzení s Martinem jen výklad „v Kartičkách“ = vrácení hodnocení ✓/✗
  (první předpoklad). Kdyby měl na mysli jen ✓, ✗ se z rozsahu vypustí a jinak se nic nemění.
