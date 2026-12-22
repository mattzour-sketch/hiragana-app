# Shrnutí opakování se po pauze neztratí

Backlog: „Shrnutí opakování se po pauze neztratí“.
Navazuje na `sezeni-dlouha-pauza.md`, `karticky-shrnuti-sezeni.md`, `sezeni-opakovani-pokracuje.md`
a `uz-znam-vratit.md`. Jejich pravidla platí dál kromě části Co se mění proti dřívějším specs.

## Kontext

Martin: „Když je na obrazovce shrnutí sezení a uplynou víc než 2 hodiny, ‚Vrátit‘ i přepnutí jazyka
ho zahodí i se seznamem chybných slov. Ať zobrazené shrnutí zůstane, dokud ho uživatel sám neopustí,
a po Vrátit ať sedí na vrácený stav. Opětovné kliknutí na otevřenou záložku ať neschová platný řádek
‚Sezení od H:MM‘. Další hodnocení po pauze ať dál začne nové sezení.“

Týká se jen Kartiček v režimu Opakování. Pauza jsou dál 2 hodiny (`REVIEW_PAUSE_MS`).

### Dnešní stav (přečteno v kódu)

- **Vrátit** po pauze sezení vždy vyprázdní, i když je na obrazovce shrnutí
  (`undoFlashcardRating` → `endReviewSessionAfterPause`).
- **Přepnutí jazyka** po pauze sezení neuloží, i když je na obrazovce shrnutí
  (`saveReviewSessionForReload`).
- **Opětovný klik** na otevřenou záložku i na aktivní čip volá totéž, `refreshOpenDeck`:

| Na obrazovce | Před pauzou | Po pauze |
|---|---|---|
| Shrnutí | Shrnutí i řádek zůstanou. | Shrnutí i řádek zůstanou. |
| Karta | Řádek zůstane. | Řádek **zůstane, i když už neplatí**. Zmizí až při minutové obnově nebo návratu do appky. |

Platný řádek se tedy opětovným klikem neschová ani dnes. Skutečná vada je opačná: neplatný řádek po
kliku ještě až minutu visí. Tak ji nejspíš myslela i výhrada v backlogu, ze které zadání vzniklo.

## Pojmy

- **Zobrazené shrnutí** – sezení je uzavřené a uživatel ho ještě neopustil.
- **Opuštění shrnutí** – jiný panel, druhý čip režimu, „Další dávka“, běžný reload nebo zavření
  appky. Uplynulý čas, minutová obnova, návrat do appky, opětovný klik na otevřenou záložku nebo
  aktivní čip, odmítnuté „Vrátit“ a přepnutí jazyka téhož dne opuštěním **nejsou**.
- **Platný řádek „Sezení od“** – patří k zobrazenému shrnutí, nebo k sezení, do kterého by se
  započítalo příští hodnocení karty na obrazovce.
- **Oprava** – nové hodnocení karty vrácené ze shrnutí po pauze. V balíčku je tehdy jen ona, takže
  po hodnocení se hned znovu ukáže shrnutí.

## User stories

- Jako učící se chci shrnutí najít i po delší pauze, abych viděl, která slova ještě neumím.
- Jako učící se chci i po pauze opravit poslední hodnocení, aby shrnutí odpovídalo skutečnosti.
- Jako učící se chci, aby další učení po pauze mělo vlastní shrnutí.

## Rozhodnutí: oprava, nebo nové sezení

Zadání chce, aby shrnutí po „Vrátit“ sedělo, a zároveň aby hodnocení po pauze začalo nové sezení.
Platí obojí: **oprava patří do původního sezení, každé jiné hodnocení po pauze do nového.** Oprava
jen nahrazuje dřívější odpověď, proto původní sezení neprodlužuje. „Další dávka“ po ní začne od nuly.

## Akceptační kritéria

Příklad pro části A a B: sezení od 8:00, poslední hodnocení v 8:15 vyčerpalo balíček a je vidět
shrnutí. Uživatel se vrátí v 18:00.

### A. Vrátit ze zobrazeného shrnutí po pauze

1. [ ] Given příklad, When uživatel v 18:00 použije „Vrátit“, Then se SRS, statistika a aktivita
   vrátí jako dnes a karta se ukáže otočená. Sezení má přesně stav před vráceným hodnocením (počty,
   „Ještě neumíš“, „Opraveno“, počty chyb slov) a řádek ukazuje „Sezení od 8:00“. Platí bez
   předchozí minutové obnovy i po ní.
2. [ ] Given bod 1, When v 18:01 kartu ohodnotí, Then se ukáže shrnutí původního sezení s novou
   odpovědí místo vrácené. Celkový počet odpovědí je stejný jako před „Vrátit“ a řádek ukazuje
   „Sezení od 8:00“.
3. [ ] Given bod 2, When znovu použije „Vrátit“ a kartu ohodnotí, Then platí totéž co v bodech 1 a 2.
4. [ ] Given bod 2, When hned klepne na „Další dávka“, Then sezení začíná od nuly a řádek není
   vidět. První hodnocení nové dávky ukáže nový čas.
5. [ ] Given bod 1 a karta zatím neohodnocená, When uživatel odejde a vrátí se (jiný panel, druhý
   čip) nebo přepne jazyk, Then sezení začíná od nuly.
6. [ ] Given bod 1, When karta zůstane neohodnocená 1:59:59 od „Vrátit“, Then je hodnocení stále
   oprava. When uplynou 2:00:00, Then řádek zmizí při nejbližší obnově a hodnocení je první v novém
   sezení. Karta i její otočení zůstanou.
7. [ ] Given shrnutí s jediným hodnocením a pauza, When ho uživatel vrátí, Then je sezení prázdné
   a řádek není vidět. Další hodnocení začne běžné nové sezení s novým časem.
8. [ ] Given zobrazené shrnutí po pauze, When je „Vrátit“ odmítnuté, Then shrnutí i řádek zůstanou
   a hláška je jako dnes.

### B. Přepnutí jazyka

9. [ ] Given příklad, When uživatel v 18:00 téhož dne přepne jazyk, Then se ukáže totéž shrnutí
   v novém jazyce: počty, oba seznamy slov, počty chyb i řádek od 8:00.
10. [ ] Given bod 9, When jazyk přepne znovu, i opakovaně a po další pauze téhož dne, Then shrnutí
    zůstane stejné.
11. [ ] Given bod 9, When klepne na „Další dávka“, Then sezení začíná od nuly.
12. [ ] Given shrnutí obnovené po přepnutí jazyka, Then se pauza pro „Další dávka“ měří od začátku
    sezení. Začátek před méně než 2 hodinami: pokračuje jako dnes. Přesně 2 hodiny a víc: od nuly.
    Bez známého začátku: měří se od obnovení jako dnes.
13. [ ] Given shrnutí sezení z předchozího místního dne, When uživatel přepne jazyk, Then se
    neobnoví a Kartičky začnou znovu, jako dnes.
14. [ ] Given shrnutí opuštěné odchodem do jiného panelu, When uživatel přepne jazyk tam a pak
    přijde do Kartiček, Then shrnutí není vidět a sezení začíná od nuly.
15. [ ] Given rozpracované sezení po pauze, When uživatel přepne jazyk, Then se neuloží, jako dnes.

### C. Opětovný klik na otevřenou záložku nebo aktivní čip

16. [ ] Given zobrazené shrnutí před pauzou i po ní, When uživatel klikne, Then shrnutí i řádek
    zůstanou.
17. [ ] Given rozdělaný balíček bez pauzy nebo karta čekající na opravu (bod 1), When klikne, Then
    řádek zůstane.
18. [ ] Given rozdělaný balíček po pauze, When klikne, Then neplatný řádek zmizí hned. Karta,
    otočení, pořadí balíčku, fokus i „Vrátit“ zůstanou a karta se nepřekreslí.

### D. Co se nemění

19. [ ] Given rozdělaný balíček po pauze, When uživatel použije „Vrátit“, Then se vrátí data i karta,
    sezení je prázdné a ranní se neobnoví. Platí před obnovou, po ní i po kliku z bodu 18.
20. [ ] Given první hodnocení po pauze, When ho uživatel vrátí, Then je sezení prázdné.
21. [ ] Given zobrazené shrnutí a pauza, When proběhne obnova nebo návrat do appky, Then shrnutí
    i řádek zůstanou, i po půlnoci. „Další dávka“ začne od nuly.
22. [ ] Given kterýkoli bod, Then se nemění formát `localStorage`, zálohy ani
    `hiragana-review-session` (stejná pole, `v: 1`) a nepřibude žádný klíč úložiště.

### E. Ověření

23. [ ] Given testy s řízeným časem, Then kryjí body 1–22 včetně hranic v bodech 6 a 12.
    `node --test` projde.
24. [ ] Given hotová změna, Then `CLAUDE.md` popisuje nová pravidla.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| „Vrátit“ ze shrnutí před uplynutím pauzy | Jako dnes: sezení pokračuje, „Vrátit“ i nové hodnocení posunou poslední aktivitu. |
| „Vrátit“ ze včerejšího shrnutí, které zůstalo na obrazovce | Platí body 1–4. Přepnutí jazyka po opravě se řídí bodem 13. |
| Po přepnutí jazyka | „Vrátit“ není k dispozici, jako dnes. |
| Zápis do `sessionStorage` selže | Jen varování v konzoli, shrnutí se neobnoví, jako dnes. |
| Hodiny posunuté zpět | Není to pauza, jako dnes. |
| Při zobrazeném shrnutí dozrají další karty | Nabídne se „Další dávka“, shrnutí zůstane, jako dnes. |

## Co se mění proti dřívějším specs

`sezeni-dlouha-pauza.md`:

- **Tabulka Rozhodnutí**, řádky „Vrátit“ a „Přepnutí jazyka“: nově platí jen pro rozpracované
  sezení. Pro zobrazené shrnutí platí části A a B.
- **Bod 12**: ruší se dovětek „i ze zobrazeného shrnutí“, nahrazují ho body 1–7. Pro rozdělaný
  balíček platí dál.
- **Bod 13**: beze změny.
- **Bod 15**: pro obnovené shrnutí ho nahrazuje bod 12. Pro rozpracované sezení platí dál.
- **Bod 16**: pro uzavřené sezení ho nahrazují body 9–11. Pro rozpracované platí dál.
- **Pojem Poslední aktivita**: „Vrátit“ ze shrnutí po pauze ani oprava původní sezení neprodlužují.
- **Předpoklad** „Přepnutí jazyka po pauze ho zahodí“ se ruší.

Další:

- `docs/design/sezeni-dlouha-pauza.md`, Odchylky od spec: „klik na otevřenou záložku pauzu
  nevyhodnocuje“ nahrazuje bod 18.
- `uz-znam-vratit.md`, bod 16: návrat do stavu před hodnocením platí ze shrnutí i po pauze.
- `sezeni-opakovani-pokracuje.md`: bod 17 zůstává. Bod 18 platí bez ohledu na pauzu.
- `karticky-shrnuti-sezeni.md`, `shrnuti-opravena-slova.md`, `shrnuti-pocty-slova.md`: „Další dávka“
  po přepnutí jazyka pokračuje jen podle bodu 12.

## Mimo rozsah

- Obnova shrnutí po odchodu z panelu, běžném reloadu nebo zavření appky a historie sezení.
- Včerejší shrnutí po přepnutí jazyka.
- Změna délky pauzy, nové texty, tlačítka a hlášky.

## Předpoklady

- PŘEDPOKLAD: Včerejší shrnutí se po přepnutí jazyka dál neukáže. „Dokud ho sám neopustí“ by šlo
  číst i opačně, ale Martin dříve výslovně zadal, že „po půlnoci nemá ukázat včerejší shrnutí“,
  a nové zadání mluví o pauze, ne o dni. Bez přepnutí jazyka shrnutí půlnoc přežije.
- PŘEDPOKLAD: „Platný řádek“ zahrnuje i to, že neplatný má po kliku zmizet hned (bod 18).
- PŘEDPOKLAD: Kdo vrátí kartu ze shrnutí a odejde bez hodnocení, původní shrnutí opustil (bod 5).
  Postup slov zůstává.
- PŘEDPOKLAD: Na opravu platí stejné 2 hodiny jako na pauzu, počítané od „Vrátit“.
- PŘEDPOKLAD (přijaté omezení): Uložený záznam nenese čas posledního hodnocení a jeho tvar se měnit
  nesmí, proto se po přepnutí jazyka měří od začátku sezení (bod 12). Sezení delší než 2 hodiny se
  tak po přepnutí jazyka a „Další dávka“ rozdělí i bez skutečné pauzy. Opačná volba by do starého
  shrnutí přimíchala nové učení, což zadání zakazuje.

## Otevřené otázky

- Žádné.
