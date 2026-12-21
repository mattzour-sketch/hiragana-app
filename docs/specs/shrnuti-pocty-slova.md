# Shrnutí sezení: počty sedí na slova

Backlog: t-772c1d0c „Shrnutí sezení: počty sedí na slova“.
Navazuje na `karticky-shrnuti-sezeni.md`, `sezeni-opakovani-pokracuje.md`,
`shrnuti-opravena-slova.md` (dál „opravená slova“) a `vratit-potvrzeni-zkratka.md`. Jejich
pravidla platí dál kromě části Co se mění.

## Kontext

Martin: „Slovo spletené víckrát dá ve shrnutí 2 ✗, ale ukáže se jednou – ať je u něj vidět počet
chyb. ‚Hotovo N‘ počítá hodnocení, ne slova – ať je jasné, co číslo znamená. Vzhled shrnutí ověřit
v prohlížeči i na úzkém displeji.“

Dnešní stav (ověřeno v kódu):

- `reviewSession` drží součty `right` a `wrong` a seznamy slov `missed` a `fixed`. Kolikrát se
  které slovo spletlo, neví.
- Příklad: 猫 ✗, po „Další dávka“ znovu ✗, 犬 ✓. Shrnutí ukáže „Hotovo 3: 1 ✓ · 2 ✗“
  a „Ještě neumíš: 猫 kočka“. Trojka vypadá jako tři slova a druhé ✗ nemá kam patřit.
- Vzhled řádků „Ještě neumíš“ a „Opraveno“ zatím nikdo neověřil v prohlížeči.

Týká se jen panelu Kartičky v režimu Opakování. Jiné rozhraní než web appka nemá.

## User stories

- Jako učící se chci u slova vidět, kolikrát jsem ho spletl, abych poznal, co mi nejde nejvíc.
- Jako učící se chci vědět, že číslo v souhrnu znamená odpovědi, abych si ho nepletl s počtem slov.
- Jako uživatel čtečky chci slyšet počty slovy, ne názvy značek.

## Rozhodnutí

- **Souhrn pojmenuje jednotku:** „Hotovo, 3 odpovědi: 1 ✓ · 2 ✗“. Slovo „odpověď“ už pro totéž
  používá Pokrok. Počet slov se nepřidává, dvě různá čísla by se zase pletla.
- **Počet chyb je za významem slova, bez závorek:** „猫 kočka 2 ✗“, „父 otec (můj) 2 ✗“. Významy
  často samy končí závorkou, dvě za sebou by se pletly. Od významu ho odlišuje tlumená barva
  a tučnost. Stejná značka jako v souhrnu ukazuje, odkud se jeho ✗ berou. Tvar „2×“ se nepoužije, v řádku „Opraveno“ by se četl jako „opraveno
  dvakrát“.
- **U jedné chyby se počet neukazuje**, v obou řádcích. Slovo bez čísla znamená jednu chybu,
  kromě neznámých počtů (bod 14).
- **Počet chyb slova** = všechna jeho ✗ v tomto sezení. Opravné ✓ ho nesnižuje a při přesunu mezi
  řádky zůstává.

Příklad výsledku:

```
Hotovo, 6 odpovědí: 2 ✓ · 4 ✗
Ještě neumíš: 猫 kočka 2 ✗ · 山 hora
Opraveno: 犬 pes
```

## Akceptační kritéria

### A. Počítání

1. [ ] Given prázdné sezení, When slovo A dostane v Opakování ✗, Then má A 1 chybu. Každé další ✗
   v sezení přidá 1.
2. [ ] Given A se 2 chybami v `missed`, When dostane ✓, Then je ve `fixed` a má dál 2 chyby. When
   pak dostane ✗, Then je v `missed` a má 3.
3. [ ] Given slovo, které ✗ nedostalo, When dostane ✓, Then žádný počet chyb nemá.
4. [ ] Given libovolná posloupnost hodnocení v Opakování od začátku sezení, Then součet chyb všech
   slov v `missed` a `fixed` = `wrong`.
5. [ ] Given hodnocení ve Všech kartách, Then se počty chyb v sezení nemění.
6. [ ] Given „Další dávka“ nebo návrat do rozpracovaného sezení, Then počty chyb pokračují. Given
   nové sezení, Then začínají od nuly.

### B. Zobrazení

7. [ ] Given slovo se 2 a více chybami, Then je v „Ještě neumíš“ i „Opraveno“ za jeho významem
   „N ✗“ bez závorek. Given slovo s 1 chybou, Then tam nic není.
8. [ ] Given shrnutí, Then součet chyb u slov (slovo bez čísla = 1) = ✗ v souhrnu. Výjimkou jsou
   jen neznámé počty (bod 14) a vynechané slovo (bod 15).
9. [ ] Given pořadí slov, oddělovač ` · `, skrývání prázdných řádků a jejich pořadí, Then platí beze
   změny. Text se dál skládá bez `innerHTML`.
10. [ ] Given souhrn, Then má text podle tabulky Texty se správným tvarem: 1 odpověď, 2–4 odpovědi,
    5 a více odpovědí (i 21, 22 a 104); EN 1 answer, jinak answers. Číslo a jeho značka (62 ✓, 42 ✗) se
    nerozdělí na dva řádky.

### C. Vrátit

11. [ ] Given A se 2 chybami, When vrátím poslední ✗, Then má 1. When vrátím ✗, které bylo jeho
    první, Then A ze seznamů i počtů zmizí. When vrátím opravné ✓, Then je zpět v `missed`
    s původním počtem.
12. [ ] Given vrácení a nové ohodnocení téže karty, Then jsou počty stejné, jako by vrácení nebylo.
    Dřívější snímek sezení se hodnocením nesmí změnit.

### D. Přepnutí jazyka

13. [ ] Given rozpracované nebo uzavřené sezení, When přepnu jazyk, Then počty chyb zůstanou.
    Uzavřené shrnutí je ukáže v novém jazyce, rozpracované počítá dál.
14. [ ] Given uložené sezení bez počtů chyb nebo s neplatnými, Then se zbytek sezení přijme jako
    dnes. Je-li `wrong` rovno počtu uložených slov v `missed` a `fixed`, má každé 1 chybu. Jinak
    jsou počty neznámé a do konce sezení se neukazují u žádného slova, aby appka netvrdila
    nepravdu. Slovo bez čísla v tom případě neznamená jednu chybu (přijaté omezení).
15. [ ] Given uložené slovo, které už není ve `FLASHCARDS`, Then se vynechá i s počtem. Ostatní
    slova si počty nechají a souhrn se nemění.
16. [ ] Given neplatné počty, Then jde o kterýkoli z případů: špatný typ, necelé číslo, číslo menší
    než 1, chybějící slovo, součet různý od `wrong`. Čtení nikdy nevyhodí výjimku.

### E. Čtečka

17. [ ] Given souhrn, Then ho čtečka přečte slovy „Hotovo, 3 odpovědi: 1 správně, 2 chybně“ / „Done,
    3 answers: 1 right, 2 wrong“. Značky ✓ a ✗ se nečtou navíc.
18. [ ] Given slovo s počtem chyb, Then se počet přečte jako „2 chyby“ / „2 mistakes“ (2–4 chyby,
    5 a více chyb) a není uvnitř prvku s `lang="ja"`.
19. [ ] Given text pro čtečku, Then není vidět a neovlivní rozvržení ani šířku stránky.

### F. Vzhled, ověřit v prohlížeči

20. [ ] Given šířka 320, 375 a 1280 px a shrnutí s oběma řádky, slovem se 2 chybami a slovem s 1,
    Then nic nepřetéká ani se nepřekrývá a stránka se neposouvá do strany.
21. [ ] Given nejdelší slovo a nejdelší význam z `FLASHCARDS` a 20 slov v řádku na 320 px, Then se
    text zalomí uvnitř rámečku a nezkracuje se.
22. [ ] Given zalomení, Then se „2 ✗“ nerozdělí a nezačíná řádek odděleně od posledního slova
    významu. Japonské slovo zůstává u začátku významu jako dnes.
23. [ ] Given řádky „Ještě neumíš“ a „Opraveno“, Then je mezi nimi menší mezera než pod celým blokem,
    i když je vidět jen jeden z nich.
24. [ ] Given světlý a tmavý motiv, Then má počet chyb kontrast aspoň 4,5 : 1. Od významu ho neodlišuje jen barva a nemá
    výplň ani ikonu.
25. [ ] Given kontrola bodů 20–24, Then proběhne se syntetickými daty v CS i EN a výsledek je
    v závěrečné zprávě.

### G. Společné

26. [ ] Given celá změna, Then se `localStorage` ani záloha nemění.
27. [ ] Given nové texty, Then jsou v `i18n.js` v CS i EN a projdou `tests/i18n.test.js`
    a `tests/ui-copy.test.js`.
28. [ ] Given testy, Then body 1–6, 10–16 kryjí testy funkcí a toku, dosavadní očekávání „Hotovo N:“
    jsou upravená na nový text a `node --test` projde.
29. [ ] Given hotová změna, Then `CLAUDE.md` popisuje nový souhrn, počty chyb a tvar
    `hiragana-review-session`.

## Texty

| Kde | CS | EN |
|---|---|---|
| Souhrn (`fc.summary`) | `Hotovo, 3 odpovědi: 1 ✓ · 2 ✗` | `Done, 3 answers: 1 ✓ · 2 ✗` |
| Souhrn pro čtečku | `Hotovo, 3 odpovědi: 1 správně, 2 chybně` | `Done, 3 answers: 1 right, 2 wrong` |
| Počet u slova | `2 ✗` | `2 ✗` |
| Počet pro čtečku | `2 chyby`, `5 chyb` | `2 mistakes` |

„Ještě neumíš:“ a „Opraveno:“ se nemění.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| A: ✗ ✓ ✗ ✓ | „Hotovo, 4 odpovědi: 2 ✓ · 2 ✗“, „Opraveno: A 2 ✗“. |
| A: ✗ ✗ ✓ ✗ | „Hotovo, 4 odpovědi: 1 ✓ · 3 ✗“, „Ještě neumíš: A 3 ✗“. |
| Jediná odpověď ✗ | „Hotovo, 1 odpověď: 0 ✓ · 1 ✗“, slovo bez čísla. |
| Sezení bez chyb | „Hotovo, 5 odpovědí: 5 ✓ · 0 ✗“, řádky slov skryté jako dnes. |
| Hodnocení přes půlnoc bez odchodu | Počty pokračují jako zbytek sezení. |
| Neznámé počty (bod 14) a pak další ✗ | `wrong` roste, čísla u slov se neukážou až do nového sezení. |
| Vrácení poslední karty ze shrnutí | Shrnutí zmizí, po novém hodnocení má správné počty. |

## Dopad na uložená data

- `localStorage` a záloha: žádný.
- `sessionStorage` `hiragana-review-session`: přibudou počty chyb jako nepovinný údaj, `v` zůstává 1
  a `missed` i `fixed` zůstávají poli klíčů slov. Přesný tvar určí architekt. Jde o dočasné sezení
  mezi přepnutím jazyka a načtením stránky, ne o pokrok.

## Co se mění proti dřívějším specs

- „Opravená slova“, Mimo rozsah: text souhrnu se nově mění. Význam zůstává, dál počítá odpovědi.
- Všude, kde dřívější specs uvádějí „Hotovo N: X ✓ · Y ✗“, platí nový text.

## Mimo rozsah

- Počet různých slov v souhrnu, řazení slov podle chyb, počty ✓ u slov.
- Přejmenování „Opraveno“ (dřívější návrh „Napodruhé“).
- Automatické oznámení shrnutí čtečce při jeho objevení.
- Statistiky chyb v Pokroku, Kvíz, Psaní, Všechny karty a plánování SRS.
- Oprava jiných textů s množným číslem (např. „Zbývá ještě 1 karet“).

## Předpoklady

- PŘEDPOKLAD: Stačí pojmenovat, co číslo počítá. Počítat místo odpovědí slova Martin nežádá.
- PŘEDPOKLAD: „Odpověď“ je srozumitelnější než „hodnocení“ a sjednocuje Kartičky s Pokrokem.
- PŘEDPOKLAD: Číslo jen od 2 chyb stačí a drží shrnutí stručné.
- PŘEDPOKLAD: U „Opraveno“ se ukazují všechny chyby slova, i když už je opravené.
- PŘEDPOKLAD: Neznámé počty je lepší neukázat než odhadnout. Nastanou jen výjimečně, když se appka
  aktualizuje právě při přepnutí jazyka.

## Otevřené otázky

- Žádné.
