# Vrátit: potvrzení a viditelná zkratka

> Business-analytická specifikace, popisuje chování, ne implementaci. Navazuje na
> `docs/specs/uz-znam-vratit.md` a `docs/specs/vratit-zkratka-srozumitelnost.md` (dál „kolo 2“).
> Jejich body platí beze změny kromě těch v části Co se mění proti kolu 2.
> Backlog: t-92b7c5a3 „Vrátit: potvrzení a viditelná zkratka“.

## Kontext

Martin: „Po vrácení ať se krátce ukáže, co se vrátilo (třeba ‚Vráceno: 犬‘). Zkratka Ctrl+Z ať je
na počítači někde vidět. Hláška, že vrácení nejde, ať ve Slově dne nevypadá jako potvrzení (teď je
zelená). Zkontrolovat rámeček fokusu v obou motivech.“

Dnešní stav (ověřeno v kódu):

- **Po úspěšném vrácení** se řádek `#srsHint` vyprázdní a ve Slově dne poznámka zmizí. Hlavně po
  Ctrl+Z není poznat, co se stalo.
- **Zkratka** je jen v `aria-keyshortcuts`, na obrazovce ani v `title` není.
- **Odmítnutí ve Slově dne** má třídy `wod-known-note wod-undo-failed`. Vlastní vzhled nemá, takže
  dědí zelený podklad `--correct-bg` potvrzení „Už znám“.
- **Čtečky:** `#srsHint` ani poznámka ve Slově dne nejsou live region. Odmítnutí ve Slově dne se
  přečte díky fokusu na poznámce, v Kartičkách se nepřečte (fokus jde na kartu).
- **Rámeček fokusu** je společný: `2px solid var(--accent)`, odsazení 2 px. V indigovém pruhu je
  `--accent` bílá. V prohlížeči po vrácení zatím ověřený není.

## User stories

- Jako uživatel, který vrátil krok klávesou nebo klepnutím, chci vidět, které slovo se vrátilo,
  abych věděl, že jsem opravil to správné.
- Jako uživatel na počítači chci zkratku vidět přímo u „Vrátit“, abych se o ní dozvěděl.
- Jako uživatel chci na první pohled odlišit „nejde vrátit“ od potvrzení, abych nežil v domnění,
  že se krok vrátil.
- Jako uživatel klávesnice chci v obou motivech vidět, kde je po vrácení fokus.
- Jako uživatel čtečky chci výsledek vrácení slyšet.

## Rozhodnutí

- **Text potvrzení** `common.undone`: CS „Vráceno: 犬“, EN „Undone: 犬“. Slovo je čistý japonský
  text vráceného slova, stejný jako v hlášce po ✓/✗.
- **Bez časovače.** Potvrzení zůstane do další akce, stejně jako ostatní hlášky na tomto místě.
  Ve Slově dne by samovolné zmizení posunulo obsah pod prstem a pomalejší čtenář by text nestihl.
- **Zkratka je uvnitř tlačítka „Vrátit“** jako drobný tlumený popisek: „Vrátit Ctrl+Z“, na Macu
  „Vrátit ⌘Z“. Je vidět právě tehdy, kdy zkratka funguje.
- **Kdy se zkratka ukáže:** šířka od 820 px (jako čísla možností v Kvízu) a zároveň hlavní
  ukazatel je myš nebo touchpad (`hover: hover` a `pointer: fine`). Mobil a tablet ji nevidí.
- **Odmítnutí ve Slově dne je neutrální**, ne zelené ani červené. Nic se neztratilo a uživatel
  chybu neudělal.

## Akceptační kritéria

### A. Potvrzení

1. [ ] Given vratné hodnocení v Kartičkách (Opakování i Všechny karty), When ho vrátím klikem nebo
   Ctrl/⌘+Z, Then `#srsHint` ukáže „Vráceno: <slovo>“ / „Undone: <word>“ bez tlačítka „Vrátit“.
   Karta, data a fokus se chovají jako v kole 2.
2. [ ] Given „Už znám“ s viditelným „Vrátit“ ve Slově dne, When krok vrátím klikem nebo Ctrl/⌘+Z,
   Then je na místě poznámky nad slovem stejný text bez tlačítka, ve stylu dnešní poznámky „Už
   znám“. Fokus je na `.wod-word`. Totéž platí v prázdném stavu, pokud po vrácení nastane.
3. [ ] Given potvrzení v Kartičkách, Then zůstane při otočení karty, `refreshOpenDeck` a minutovém
   tiku. Zmizí při dalším hodnocení (nahradí ho nová hláška), přestavění balíčku
   (`buildFlashcardDeck`) a přechodu na jinou kartu (Předchozí, Další, Zamíchat).
4. [ ] Given Předchozí/Další/Zamíchat po hodnocení, které nebylo vráceno, Then hláška po ✓/✗
   i „Vrátit“ zůstávají jako dnes.
5. [ ] Given potvrzení ve Slově dne, Then zmizí při dalším překreslení slova (Naučeno, Už znám,
   Další slovo, odchod a návrat). Přehrání 🔊, zobrazení čtení a význam slova ve větě ho nechají.
6. [ ] Given potvrzení na obrazovce, When uživatel nic nedělá, Then samo nezmizí a nic se nepohne.
7. [ ] Given nic k vrácení, zastaralé klepnutí nebo odmítnuté vrácení, Then se „Vráceno“ neukáže.

### B. Rozvržení

8. [ ] Given Kartičky na šířce 320, 375 a 1280 px a potvrzení s běžným slovem, Then se karta,
   ✓/✗ ani řada Předchozí/Zamíchat/Další při vrácení neposunou (řádek dál drží výšku `--tap`).
9. [ ] Given stránka Slova dne odrolovaná dolů, When stisknu Ctrl/⌘+Z, Then se stránka vrátí
   nahoru (jako po „Už znám“) a výsledek je vidět, ať potvrzení, nebo odmítnutí.
10. [ ] Given nejdelší slovo z `FLASHCARDS` na šířce 320 px, Then se potvrzení zalomí a stránka
    nepřeteče do strany.

### C. Viditelná zkratka

11. [ ] Given okno od 820 px s myší, When je vidět „Vrátit“ v Kartičkách nebo ve Slově dne, Then
    je v tlačítku zkratka: „⌘Z“ na zařízeních Apple, jinak i při neznámé platformě „Ctrl+Z“.
12. [ ] Given užší okno nebo dotykové zařízení, Then zkratka vidět není a tlačítko vypadá jako dnes.
13. [ ] Given rozpoznání platformy, Then ho rozhoduje čistá funkce s testem (Mac, Windows, prázdná
    hodnota). Mění se jen popisek: Ctrl+Z i ⌘Z dál fungují všude.
14. [ ] Given čtečka, Then název tlačítka je dál jen „Vrátit“ / „Undo“ a zkratku nese jen
    `aria-keyshortcuts`, takže se nečte dvakrát.
15. [ ] Given přepnutí jazyka, Then tlačítko má správný text i zkratku. Klik na popisek zkratky
    vrátí krok stejně jako klik na zbytek tlačítka.
16. [ ] Given tlačítko se zkratkou, Then se jeho výška nezmění, nezalomí se a popisek zkratky má
    v obou motivech kontrast aspoň 4,5 : 1, i při najetí myší.

### D. Odmítnuté vrácení

17. [ ] Given odmítnuté vrácení ve Slově dne (i v prázdném stavu), Then hláška nemá podklad
    `--correct-bg` ani barvu `--correct`, `--wrong` či `--wrong-bg`. Od okolí ji odděluje neutrální
    podklad nebo okraj a text má v obou motivech kontrast aspoň 4,5 : 1.
18. [ ] Given totéž, Then text, fokus na hlášce a její zmizení jsou jako v kole 2. Poznámka „Už
    znám“ zůstává zelená. Řádek v Kartičkách se nemění (podklad nemá).

### E. Čtečky

19. [ ] Given úspěšné vrácení v Kartičkách nebo ve Slově dne, Then se potvrzení oznámí přes live
    region (`role="status"`, zdvořile), aniž by vzalo fokus kartě nebo slovu. Region existuje
    v DOM už před změnou textu, tedy nevzniká až překreslením `#wodContent`.
20. [ ] Given odmítnutí v Kartičkách, Then se oznámí stejně. Ve Slově dne se dál čte díky fokusu
    a neoznámí se podruhé.
21. [ ] Given vrácení stejného slova dvakrát po sobě (vrátit, ohodnotit, vrátit), Then se potvrzení
    oznámí pokaždé.
22. [ ] Given hodnocení ✓/✗ a poznámka „Už znám“, Then se nově neoznamují. Text live regionu
    nezůstane k přečtení, když viditelná hláška zmizí.

### F. Rámeček fokusu

23. [ ] Given vrácení klávesnicí nebo přechod Tabem, Then je rámeček ve světlém i tmavém motivu
    vidět celý, neořezaný a nezakrývá text na těchto prvcích: karta `#flashcard` otočená
    i neotočená, `.wod-word`, 🔊 a „Už znám“ v indigovém pruhu, hláška odmítnutí a obě tlačítka
    „Vrátit“.
24. [ ] Given tytéž prvky, Then má rámeček proti sousednímu podkladu kontrast aspoň 3 : 1. Prvek,
    který nevyhoví, se opraví. Vyhovující styl se nemění.
25. [ ] Given kontrola bodů 8, 12, 17, 23 a 24, Then proběhne v prohlížeči v obou motivech, na
    šířce 375 a 1280 px, a výsledek je v závěrečné zprávě.

### G. Společné

26. [ ] Given celá změna, Then se `localStorage`, `sessionStorage` ani záloha nemění.
27. [ ] Given nový text, Then je v `i18n.js` v CS i EN a projde `tests/ui-copy.test.js`
    a `tests/i18n.test.js`. Do `#srsHint` se píše jen přes `setSrsHint`, do `innerHTML` jde jen text
    z `i18n.js` a `data.js`.
28. [ ] Given hotová změna, Then `CLAUDE.md` popisuje potvrzení, viditelnou zkratku, vzhled
    odmítnutí a live region a sedí v něm počet testů.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Vrácení poslední karty ze shrnutí „Hotovo N“ | Shrnutí zmizí, karta je zpět otočená, pod ní potvrzení. |
| Vrácení během posunu karty ve Všech kartách (do 550 ms) | Vrátí se jako dnes. Zrušený posun potvrzení nesmaže. |
| Druhé Ctrl/⌘+Z hned po vrácení | Nic, potvrzení zůstane. |
| Vrácení ve Slově dne po půlnoci, obrazovka ukáže jiné slovo | Potvrzení uvádí vrácené slovo, ne zobrazené. |
| Přepnutí jazyka nebo reload | Potvrzení zmizí, nikam se neukládá. |
| Změna šířky okna přes 820 px | Zkratka se ukáže nebo schová hned, bez překreslení obsahu. |
| Tablet s klávesnicí bez myši | Zkratka funguje, ale není vidět. |

## Co se mění proti kolu 2

- Bod 27 („úspěšné vrácení žádnou hlášku neukazuje“) nahrazuje část A.
- Mimo rozsah „viditelná nápověda ke zkratkám“ už neplatí pro „Vrátit“.
- Předpoklad „nové `aria-live` se nepřidává“ nahrazuje část E.
- Bod 25: hláška odmítnutí ve Slově dne má místo stylu poznámky neutrální vzhled.

## Mimo rozsah

- Viditelná nápověda k ostatním zkratkám, nové zkratky, Znovu a víc kroků zpět.
- Změna textu odmítnutí a hlášek po ✓/✗, oznamování hodnocení čtečkám.
- Celková revize fokusu a kontrastu mimo prvky z bodu 23.

## Předpoklady

- PŘEDPOKLAD: „Krátce“ znamená do další akce, ne na pevný počet sekund.
- PŘEDPOKLAD: Potvrzení uvádí jen slovo, ne vrácené hodnocení (✓/✗), podle Martinova příkladu.
- PŘEDPOKLAD: Potvrzení ve Slově dne je zelené, protože jde o skutečné potvrzení.
- PŘEDPOKLAD: „Na počítači“ znamená okno od 820 px s myší nebo touchpadem. Fyzickou klávesnici
  prohlížeč spolehlivě nepozná.
- PŘEDPOKLAD: Zkratka je vidět jen s tlačítkem „Vrátit“, samostatná legenda nevzniká.
- PŘEDPOKLAD: Rolování nahoru po vrácení ve Slově dne (bod 9) je nové, ale nutné, jinak by
  potvrzení po Ctrl+Z zůstalo mimo obrazovku.

## Otevřené otázky

- Žádné.
