# Vrátit ve Slově dne: zkratka hned a potvrzení, které zmizí

> Business-analytická specifikace, popisuje chování, ne implementaci. Navazuje na
> `docs/specs/uz-znam-vratit.md` (kolo 1), `docs/specs/vratit-zkratka-srozumitelnost.md` (kolo 2)
> a `docs/specs/vratit-potvrzeni-zkratka.md` (kolo 3). Jejich body platí beze změny kromě těch
> v části Co se mění proti dřívějším specs.

## Kontext

Martin: „Ctrl+Z ve Slově dne prvních 0,7 s po ‚Už znám‘ nereaguje – ať funguje hned, ochrana proti
dvojkliku ať zůstane u myši a dotyku. ‚Vráceno: …‘ ať po chvíli samo zmizí (v Kartičkách i ve Slově
dne) bez posunu stránky a ať se dá dál odlišit od hlášky, že vrácení nejde. Pokrýt testy.“

Dnešní stav (ověřeno v kódu):

- **Ctrl/⌘+Z** ve Slově dne programově klikne na „Vrátit“ a handler ho během `WOD_NEXT_GUARD_MS`
  (700 ms) po „Už znám“ zahodí. Totéž platí pro Enter a mezerník na tlačítku. Kartičky tuhle ochranu
  nemají, tam zkratka funguje hned.
- **Potvrzení ve Slově dne** (`#wodStatus`) stojí nad slovem a prázdné nezabírá místo. Kdyby se jen
  vymazalo, slovo i zbytek stránky by poskočily nahoru.
- **Potvrzení v Kartičkách** je v řádku `#srsHint`, který drží výšku aspoň `--tap`. Text na jeden
  řádek jde smazat bez posunu, delší zalomený text je potřeba ověřit.
- **Odmítnutí** ve Slově dne je neutrální s okrajem, v Kartičkách prostý text v `#srsHint`.

## User stories

- Jako uživatel klávesnice chci omylem stisknuté „Už znám“ vrátit hned, abych nemusel čekat.
- Jako uživatel myši nebo dotyku chci dál ochranu proti dvojkliku, abych druhým klepnutím
  neprovedl akci na jiném slově.
- Jako uživatel chci, aby potvrzení po přečtení samo zmizelo a nic se přitom nepohnulo.
- Jako uživatel chci poznat, že se krok nevrátil, i když se na obrazovku podívám později.

## Rozhodnutí

- **Ochrana platí pro ukazatel, ne pro klávesnici, a výjimku má jen „Vrátit“.** Ctrl/⌘+Z i Enter
  a mezerník na tlačítku „Vrátit“ fungují hned. „Už znám“, „Naučeno“, „Další slovo“ a odkaz do
  Kartiček mají ochranu jako dnes, ať je spustí cokoli.
- **Vrácení z klávesnice ochrannou dobu nemění.** Doba spuštěná předchozí akcí doběhne, nezruší se
  ani se neprodlouží. Druhé klepnutí z dvojkliku na „Už znám“ tak nic neprovede ani po rychlém
  Ctrl+Z. Vrácení myší nebo dotykem spustí novou dobu jako dnes.
- **Potvrzení je vidět 4 sekundy** od zobrazení, v Kartičkách i ve Slově dne stejně.
- **Místo po potvrzení ve Slově dne zůstane prázdné do dalšího překreslení slova.** Obsah se
  pohne až po akci uživatele, která obrazovku stejně překreslí.
- **Odmítnutí samo nezmizí.** Od potvrzení se liší textem, trváním a ve Slově dne i vzhledem.

## Akceptační kritéria

### A. Zkratka hned

1. [ ] Given Slovo dne a právě provedené „Už znám“, When do 700 ms stisknu Ctrl/⌘+Z, Then se krok
   hned vrátí se stejným výsledkem jako po uplynutí ochrany (data, slovo, potvrzení, fokus na
   `.wod-word`, stránka nahoře).
2. [ ] Given totéž a fokus na „Vrátit“, When do 700 ms stisknu Enter nebo mezerník, Then se krok
   také hned vrátí.
3. [ ] Given totéž, When do 700 ms kliknu nebo klepnu na „Vrátit“, Then se nic nestane a „Vrátit“
   zůstane. Po uplynutí ochrany klepnutí krok vrátí a spustí novou ochranu 700 ms.
4. [ ] Given „Už znám“ v čase 0 a Ctrl/⌘+Z v čase 200 ms, When přijde klepnutí na „Už znám“,
   „Naučeno“ nebo odkaz do Kartiček v čase 400 ms, Then se nic neprovede. V čase 750 ms už
   klepnutí akci provede.
5. [ ] Given „Naučeno“, „Už znám“, „Další slovo“ a odkaz do Kartiček, Then jejich ochrana
   `WOD_NEXT_GUARD_MS` je beze změny, i při ovládání klávesnicí.
6. [ ] Given podržené Ctrl/⌘+Z (`e.repeat`), Then se vrátí nejvýš jeden krok, a to prvním stiskem.
   Podržený Enter na „Vrátit“ také vrátí jen jednou a nespustí žádnou akci obnoveného slova.
7. [ ] Given krok vrácený zkratkou, When hned znovu stisknu Ctrl/⌘+Z, Then se nic nestane
   a potvrzení doběhne ve svém původním čase.
8. [ ] Given vrácení zkratkou, pak znovu „Už znám“ po uplynutí ochrany a hned Ctrl/⌘+Z, Then se
   vrátí i tento druhý krok.
9. [ ] Given data změněná jinde, When do 700 ms stisknu Ctrl/⌘+Z, Then se hned ukáže odmítnutí
   a nic se nezapíše.
10. [ ] Given Kartičky, Then se chování zkratky ani tlačítka „Vrátit“ nemění.

### B. Potvrzení samo zmizí

11. [ ] Given „Vráceno: <slovo>“ v Kartičkách nebo ve Slově dne, When uplynou 4 s bez další akce,
    Then potvrzení zmizí. Do té doby zůstává vidět.
12. [ ] Given Slovo dne po zmizení potvrzení, Then jsou poloha `.wod-word` v okně, `scrollY`
    i výška stránky stejné jako těsně před ním. Nezůstane zelený podklad ani okraj.
13. [ ] Given prázdné místo po potvrzení, When se slovo překreslí (Naučeno, Už znám, Další slovo,
    odchod a návrat, klik na otevřenou záložku), Then místo zmizí. Bez předchozího potvrzení nad
    slovem žádné místo navíc není.
14. [ ] Given Kartičky na šířce 320, 375 a 1280 px a nejdelší slovo z `FLASHCARDS`, Then se při
    zmizení potvrzení karta, ✓/✗ ani řada Předchozí/Zamíchat/Další neposunou.
15. [ ] Given zmizení potvrzení, Then se nezmění fokus, otočení karty, otevřený význam slova ani
    rozbalené čtení věty a nepřekreslí se slovo ani karta.
16. [ ] Given potvrzení, které mezitím nahradila jiná hláška (✓/✗, „Už znám“, odmítnutí), Then
    doběhlý čas novou hlášku ani její „Vrátit“ neskryje.
17. [ ] Given nové potvrzení dřív než 4 s po předchozím (i pro stejné slovo), Then je vidět celé
    4 s od svého zobrazení.
18. [ ] Given akce, která potvrzení ruší už dnes (další hodnocení, přechod na jinou kartu,
    přestavění balíčku, překreslení slova), Then zmizí hned a nečeká na čas.
19. [ ] Given přepnutí na jiný panel během 4 s, Then doběhlý čas nic nezobrazí, nezpůsobí chybu
    a po návratu potvrzení vidět není.
20. [ ] Given otočení karty, přehrání 🔊, `refreshOpenDeck` nebo minutový tik, Then potvrzení
    nezmizí dřív a jeho čas se neprodlouží.

### C. Odlišení od odmítnutí

21. [ ] Given odmítnuté vrácení v Kartičkách i ve Slově dne, When uplyne víc než 4 s, Then hláška
    zůstává vidět a zmizí až další akcí jako dnes.
22. [ ] Given odmítnutí hned po dřívějším potvrzení, Then je vidět jen odmítnutí, bez zbytku
    „Vráceno“ a bez prázdného místa po něm.
23. [ ] Given obě hlášky ve Slově dne, Then potvrzení je dál zelené, odmítnutí neutrální s okrajem.
    Texty `common.undone` a `common.undoFailed` se nemění.

### D. Přístupnost

24. [ ] Given úspěšné vrácení, Then se potvrzení oznámí přes `role="status"` jednou, i při
    opakovaném vrácení stejného slova.
25. [ ] Given zmizení potvrzení, Then se nic neoznámí, fokus zůstane na místě a čtečka text už na
    stránce nenajde. Live region zůstává v DOM.
26. [ ] Given `prefers-reduced-motion: reduce`, Then potvrzení zmizí naráz bez přechodu. Jinak
    smí krátce zeslábnout (nejvýš 300 ms), nesmí se posouvat ani měnit velikost.

### E. Testy a společné

27. [ ] Given automatické testy s řízeným časem, Then pokrývají nejméně: Ctrl/⌘+Z do 700 ms, Enter
    a klepnutí na „Vrátit“ do 700 ms, zachovanou ochranu ostatních akcí po vrácení zkratkou (bod 4),
    `e.repeat`, zmizení po 4 s v obou panelech, starý čas proti nové hlášce (body 16 a 17)
    a trvalé odmítnutí (bod 21).
28. [ ] Given kontrola v prohlížeči (375 a 1280 px, oba motivy), Then jsou ověřené body 1, 12, 14
    a 21 a výsledek je v závěrečné zprávě.
29. [ ] Given celá změna, Then se `localStorage`, `sessionStorage` ani záloha nemění a celé
    `node --test` projde.
30. [ ] Given hotová změna, Then `CLAUDE.md` popisuje výjimku z ochrany pro klávesnici a zmizení
    potvrzení po 4 s místo „bez časovače“, uvádí tuto spec a sedí v něm počet testů.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Ctrl/⌘+Z do 700 ms po „Naučeno“ nebo „Další slovo“ | Nic, „Vrátit“ není vidět. |
| Dvojklik na „Už znám“ a hned Ctrl/⌘+Z | Druhý klik zahodí ochrana, zkratka vrátí jediný krok. |
| Čtečka aktivuje „Vrátit“ během ochrany | Smí se chovat jako klávesnice i jako klepnutí. Nesmí vrátit dvakrát. |
| „Už znám“ u posledního slova, prázdný stav a hned Ctrl/⌘+Z | Vrátí se hned a ukáže se obnovené slovo. |
| Vrácení po půlnoci, obrazovka ukáže jiné slovo | Potvrzení uvádí vrácené slovo a zmizí po 4 s jako jinde. |
| Uživatel po vrácení odroluje dolů a potvrzení zmizí | Obsah v okně se nepohne. |
| Appka je na pozadí a čas mezitím doběhne | Po návratu potvrzení vidět není nebo hned zmizí. Doba se nenastavuje znovu. |
| Změna šířky okna po zmizení potvrzení | Prázdné místo smí zůstat, obsah se kvůli němu nepřekrývá. |
| Přepnutí jazyka nebo reload | Potvrzení i prázdné místo zmizí, nikam se neukládá. |

## Co se mění proti dřívějším specs

- **Kolo 1**, bod 8 a řádek „Rychlé dvojité klepnutí na Vrátit“: platí dál pro myš a dotyk.
- **Kolo 2**, bod 10 (část „stisk během ní nic neudělá“) a řádek „Stisk zkratky během
  `WOD_NEXT_GUARD_MS`“: nahrazuje část A. Dva rychlé stisky dál vrátí jen jeden krok.
- **Kolo 2**, body 1 a 3 („totéž co klik“): výsledek je stejný, ve Slově dne ale zkratka nečeká na
  ochranu a nespouští ji.
- **Kolo 2**, bod 26 a předpoklad, že odmítnutí nemá časový limit: platí beze změny.
- **Kolo 3**, rozhodnutí „Bez časovače“, bod 6 a předpoklad „krátce znamená do další akce“:
  nahrazuje část B.
- **Kolo 3**, body 3 a 5: vyjmenované akce potvrzení dál ruší nebo nechávají, nejdéle ale trvá 4 s.
- **Kolo 3**, řádek „Druhé Ctrl/⌘+Z hned po vrácení“: potvrzení zůstane jen do konce svého času.

## Mimo rozsah

- Změna délky ochrany, její zrušení u jiných akcí a její zavedení v Kartičkách.
- Samovolné mizení ostatních hlášek (po ✓/✗, „Už znám“, „Naučeno“, odmítnutí).
- Nastavení délky zobrazení, zavírací křížek, pozastavení času při najetí myší.
- Znovu, víc kroků zpět, nové zkratky, změna textů a barev hlášek.

## Předpoklady

- PŘEDPOKLAD: „Po chvíli“ jsou 4 s. Text má dvě slova, takže se stihne přečíst, a nepřekáží dlouho.
- PŘEDPOKLAD: Enter a mezerník na „Vrátit“ patří ke klávesnici, takže ochranu také nemají.
- PŘEDPOKLAD: Klávesnice u ostatních akcí ochranu má dál, zadání mluví jen o vrácení.
- PŘEDPOKLAD: Prázdné místo nad slovem do dalšího překreslení je přijatelná cena za to, že se
  stránka nepohne. Trvale rezervované místo by ubíralo výšku i těm, kdo nic nevracejí.
- PŘEDPOKLAD: „Bez posunu stránky“ se týká zmizení. Změna rozvržení při samotném vrácení ve Slově
  dne (poznámka s tlačítkem se nahradí potvrzením) zůstává jako dnes.
- PŘEDPOKLAD: V Kartičkách odlišení stačí textem a trváním, vzhled řádku se nemění.
- PŘEDPOKLAD: Zmizení potvrzení nebere informaci, která by jinde chyběla. Vrácené slovo nebo karta
  jsou na obrazovce (výjimkou je vrácení po půlnoci).

## Otevřené otázky

- Žádné.
