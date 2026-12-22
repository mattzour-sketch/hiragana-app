# Sezení opakování: dlouhá pauza a zvětšené písmo

Backlog: „Sezení opakování: dlouhá pauza a zvětšené písmo“.
Navazuje na `karticky-shrnuti-sezeni.md`, `sezeni-opakovani-pokracuje.md`,
`shrnuti-opravena-slova.md`, `shrnuti-pocty-slova.md` a `uz-znam-vratit.md`. Jejich pravidla platí
dál kromě části Co se mění proti dřívějším specs.

## Kontext

Martin: „Ranní nedokončené sezení opakování pokračuje až do večera, takže shrnutí míchá dvě různá
učení. Ať po dlouhé pauze začne nové sezení a uložený postup slov se nezmění. Řádek ‚Sezení od
H:MM‘ ať neposouvá kartu ani na šířce 421–460 px a se zvětšeným písmem.“

Dnešní stav (ověřeno v kódu):

- Rozpracované sezení končí jen zobrazením shrnutí nebo novým místním dnem, a den se kontroluje
  jen při novém příchodu (`continuesReviewSession`). „Další dávka“ pokračuje vždy.
- Kdo nechá Kartičky otevřené a vrátí se do appky, nový příchod nevyvolá. Kontrola jen při
  příchodu by proto nestačila.
- Sezení si pamatuje čas prvního hodnocení (`started`), čas posledního ne.
- Druhý řádek pro „Sezení od“ je rezervovaný jen do šířky 420 px. Na širším displeji nebo s větším
  písmem se řádek zalomí až po prvním hodnocení a posune kartu i tlačítka ✗/✓ dolů.

Týká se jen panelu Kartičky v režimu Opakování. Jiné rozhraní než web appka nemá.

## Pojmy

- **Poslední aktivita sezení** – čas posledního hodnocení ✓/✗ v Opakování. Posouvá ho i úspěšné
  „Vrátit“ takového hodnocení a obnovení sezení po přepnutí jazyka.
- **Pauza** – od poslední aktivity uplynuly aspoň **2 hodiny** (přesně 2:00:00 už je pauza).
- **Ukončení po pauze** – sezení se v paměti nahradí prázdným. Shrnutí se kvůli tomu neukazuje.

## User stories

- Jako učící se chci, aby večerní opakování mělo vlastní shrnutí, abych v něm neviděl ranní chyby.
- Jako učící se chci po krátkém odskočení pokračovat ve stejném sezení, abych o počty nepřišel.
- Jako uživatel s větším písmem chci, aby karta a tlačítka po prvním hodnocení zůstaly na místě,
  abych neklepl vedle.

## Rozhodnutí

| Kdy se pauza vyhodnotí | Co se stane, když uplynula |
|---|---|
| Nový příchod do Kartiček (jiný panel, druhý čip) | Sezení začne od nuly, balíček se sestaví jako dnes. |
| Návrat do appky a pravidelná minutová obnova | Rozpracované sezení skončí, řádek „Sezení od“ zmizí. Balíček, karta a její otočení zůstanou. |
| Hodnocení ✓/✗ v Opakování | Hodnocení je první v novém sezení. Rozhoduje vždy, i když obnova ještě neproběhla. |
| „Další dávka“ | Nová dávka začne nové sezení. |
| „Vrátit“ | Vrátí se data i karta, sezení zůstane prázdné. |
| Přepnutí jazyka | Sezení se neuloží. |

**Uzavřené sezení** (shrnutí na obrazovce) čas sám neschová. Zůstane, dokud uživatel něco neudělá.

## Akceptační kritéria

### A. Kdy začne nové sezení

1. [ ] Given poslední hodnocení v 8:15, When uživatel nově přijde do Opakování v 10:14:59, Then
   sezení pokračuje se všemi počty i začátkem. When přijde v 10:15:00 nebo později, Then začíná od
   nuly a řádek „Sezení od“ není vidět.
2. [ ] Given sezení od 8:00 s hodnoceními v 8:00, 9:30 a 11:00, When uživatel přijde ve 12:30, Then
   sezení pokračuje. Měří se od poslední aktivity, ne od začátku.
3. [ ] Given jen otočení karty, přehrání zvuku, jiný panel nebo hodnocení ve Všech kartách, Then se
   poslední aktivita neposouvá.
4. [ ] Given rozpracované sezení z předchozího místního dne a pauza kratší než 2 hodiny, When
   uživatel nově přijde, Then sezení začíná od nuly jako dnes. When hodnotí přes půlnoc bez odchodu
   a bez pauzy, Then sezení pokračuje jako dnes.

### B. Kartičky zůstaly otevřené

5. [ ] Given otevřené Opakování s kartou a pauza, When se uživatel vrátí do appky, Then řádek
   „Sezení od“ hned zmizí. Zůstane tatáž karta, její otočení, odhalená věta i pořadí balíčku. Karta
   se nepřekreslí a fokus se nepřesune.
6. [ ] Given Opakování nepřetržitě na obrazovce, When pauza uplyne, Then řádek zmizí nejpozději při
   další minutové obnově.
7. [ ] Given sezení od 8:15 a pauza, When uživatel v 18:00 ohodnotí otevřenou kartu, Then nové
   sezení má právě toto jedno hodnocení a řádek „Sezení od 18:00“. Platí i bez předchozí obnovy
   a pro kartu otočenou už před pauzou.
8. [ ] Given bod 7 a dohraný balíček, Then shrnutí obsahuje jen hodnocení od 18:00. Slovo spletené
   ráno i večer má jen večerní počet chyb.
9. [ ] Given zobrazené shrnutí a pauza, When se uživatel vrátí do appky nebo proběhne obnova, Then
   shrnutí i jeho řádek „Sezení od“ zůstanou.
10. [ ] Given bod 9, When klepne na „Další dávka“, Then sezení začíná od nuly a řádek není vidět.
    Given pauza neuplynula, Then „Další dávka“ pokračuje jako dnes.

### C. Vrátit

11. [ ] Given hodnocení A v 8:00 a B v 9:55, When uživatel v 10:05 B vrátí a v 10:06 ohodnotí znovu,
    Then sezení pokračuje od 8:00 a obsahuje A i nové B.
12. [ ] Given ranní hodnocení, po něm pauza a stále viditelné „Vrátit“, When ho uživatel použije
    (i ze zobrazeného shrnutí), Then se SRS, statistika a aktivita vrátí jako dnes a karta se ukáže
    otočená. Sezení je prázdné, řádek ani shrnutí nejsou vidět a další hodnocení je první v novém.
13. [ ] Given první hodnocení po pauze, When ho uživatel vrátí, Then je sezení prázdné a ranní se
    neobnoví.
14. [ ] Given odmítnuté „Vrátit“, Then se poslední aktivita neposouvá a hláška je jako dnes.

### D. Přepnutí jazyka

15. [ ] Given sezení bez pauzy, When uživatel přepne jazyk, Then se obnoví jako dnes a poslední
    aktivitou je okamžik obnovení.
16. [ ] Given rozpracované nebo uzavřené sezení po pauze, When uživatel přepne jazyk, Then se
    `hiragana-review-session` nezapíše a Kartičky se otevřou bez sezení i bez shrnutí.
17. [ ] Given uložené sezení, Then má záznam přesně dnešní tvar: `v: 1` a stejná pole, bez času
    poslední aktivity.

### E. Uložená data

18. [ ] Given ukončení sezení po pauze samo o sobě, Then se nezapíše žádný klíč `localStorage`.
19. [ ] Given totéž hodnocení před pauzou a po ní, Then se `hiragana-srs`, `hiragana-kana-stats`
    a `hiragana-activity` změní podle stejných pravidel jako dnes. Záloha se nemění.

### F. Rozvržení

Měří se horní hrana karty (`.flashcard-stage`) a tlačítek ✗/✓ vůči začátku stránky. Tolerance je
0,5 px.

20. [ ] Given nové sezení s aspoň 2 kartami, When uživatel ohodnotí první kartu, Then se horní hrana
    karty nezmění. Totéž platí, když řádek „Sezení od“ zmizí po pauze nebo po „Vrátit“ prvního
    hodnocení.
21. [ ] Given bod 20, Then platí pro každou kombinaci:
    - šířka 320, 360, 375, 420, 421, 440, 460, 461, 480, 600, 819, 820 a 1280 px;
    - písmo prohlížeče 100, 125, 150 a 200 % (výchozí velikost 16, 20, 24, 32 px);
    - CS a EN;
    - malé hodnoty („2 / 2“, „0 / 352“, „8:05“) i největší („20 / 20“, „352 / 352“, „23:59“).
22. [ ] Given kombinace z bodu 21, Then jsou všechny tři údaje celé čitelné. Nepřekrývají se
    navzájem ani s kartou, nejsou oříznuté a stránka se kvůli nim neposouvá do strany.
23. [ ] Given kombinace z bodu 21, Then se text „Sezení od H:MM“ nerozdělí uvnitř času.
24. [ ] Given písmo 100 % a šířka od 480 px, Then jsou údaje na jednom řádku a nad kartou není
    prázdná rezerva. Jinde je předem rezervované volné místo přijatelné.
25. [ ] Given přiblížení stránky (zoom) 125, 150 a 200 %, Then body 20–23 platí, dokud je výsledná
    šířka aspoň 320 CSS px.

### G. Ověření

26. [ ] Given testy, Then body 1–19 kryjí testy čistých funkcí a toku s řízeným časem. Hranice
    2 hodin je otestovaná těsně před, přesně a po. `node --test` projde.
27. [ ] Given styly, Then test hlídá pravidlo, které drží rezervu místa. Body 20–25 se změří
    v prohlížeči se syntetickými daty a výsledky jsou v závěrečné zprávě.
28. [ ] Given hotová změna, Then `CLAUDE.md` popisuje pauzu, poslední aktivitu a rozvržení řádku.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Hodiny posunuté zpět (poslední aktivita je v budoucnosti) | Nepovažuje se to za pauzu, sezení pokračuje. Další hodnocení nastaví aktivitu podle nového času. Pravidlo místního dne platí dál. |
| Hodiny posunuté dopředu o 2 hodiny a víc | Chová se jako pauza. Dopad je jen na shrnutí. |
| Změna časového pásma nebo letního času | Délka pauzy se nemění, měří se skutečně uplynulý čas. |
| Počítač nebo telefon byl uspaný | Doba spánku se do pauzy počítá. |
| Ráno zbylo rozpracované sezení, po pauze není nic splatného | Prázdný stav bez shrnutí. Ranní shrnutí se zpětně neukáže. |
| Pauza přes půlnoc v otevřených Kartičkách | Sezení skončí kvůli pauze. |
| Pauza uplyne v režimu Všechny karty nebo v jiném panelu | Po příchodu do Opakování začíná sezení od nuly. |
| Sezení bez hodnocení | Pauza se neměří, nic se neděje. |
| Přepnutí jazyka v 9:50 po hodnocení v 8:00, návrat v 11:45 | Sezení pokračuje, přepnutí se počítá jako aktivita. Přijaté omezení. |
| Karta z ranního balíčku byla mezitím procvičená v Kvízu | Zůstane v otevřeném balíčku jako dnes. |
| Více splatných karet než ráno | Otevřený balíček se nedoplní, zbytek nabídne „Další dávka“. |
| Hodnocením se změní počet číslic („10 / 10“ na „1 / 9“, „99“ na „100“) | Karta se neposune. |

## Co se mění proti dřívějším specs

- `karticky-shrnuti-sezeni.md`: rozpracované sezení nově končí i pauzou, nejen shrnutím a novým
  dnem. „Uprostřed se nevynuluje“ platí jen bez pauzy. Obnova po minutě a „Další dávka“ sezení
  zachovají jen bez pauzy.
- `sezeni-opakovani-pokracuje.md`: body 4, 6, 7, 9 a 18 platí jen bez pauzy. Vyloučení změn pravidel
  pokračování v části Mimo rozsah tímto končí.
- `shrnuti-opravena-slova.md` a `shrnuti-pocty-slova.md`: pokračování přes „Další dávka“, návrat
  a přepnutí jazyka platí jen bez pauzy.
- `uz-znam-vratit.md`, body 14 a 16: sezení se vrátí do stavu před hodnocením jen bez pauzy, jinak
  zůstane prázdné. Vrácení uložených dat se nemění.
- Rezerva druhého řádku „jen do 420 px“ se nahrazuje částí F.

## Mimo rozsah

- Nastavení délky pauzy, tlačítko „Nové sezení“, dialog nebo hláška o ukončení.
- Historie sezení a zpětné zobrazení neukončeného shrnutí.
- Uchování sezení přes běžný reload.
- Změna textů, plánování SRS a velikosti dávky.
- Rozvržení ostatních částí appky se zvětšeným písmem, i počítadel v Kvízu, Psaní a Skládání vět.

## Předpoklady

- PŘEDPOKLAD: Pauza je 2 hodiny. Oddělí ráno, poledne a večer, ale oběd nebo hodinová pochůzka
  sezení nerozdělí. Slovo po ✗ se vrací za 10 minut, takže běžné čekání na něj je hluboko pod
  hranicí. Hodnota má být na jednom místě, aby šla snadno změnit.
- PŘEDPOKLAD: Měří se od posledního hodnocení v Opakování. Otočení karty ani pobyt jinde v appce
  nedokazují, že sezení pokračuje.
- PŘEDPOKLAD: Rozdělaná karta se po návratu nebere uživateli z ruky. Mění se jen to, kam se její
  hodnocení započítá.
- PŘEDPOKLAD: Neukončené ranní shrnutí se může ztratit bez upozornění, jako dnes po půlnoci. Postup
  slov zůstává.
- PŘEDPOKLAD: Shrnutí na obrazovce po pauze nezmizí samo, uživatel ho možná ještě neviděl. Přepnutí
  jazyka po pauze ho zahodí, protože se tehdy sezení neukládá.
- PŘEDPOKLAD: „Zvětšené písmo“ je velikost písma v prohlížeči. Zoom stránky zmenšuje šířku v CSS px,
  proto má vlastní bod.
- PŘEDPOKLAD: Nejužší podporovaná šířka je 320 CSS px.

## Otevřené otázky

- Žádné.
