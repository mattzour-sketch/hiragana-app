# Sezení opakování: je vidět, že pokračuje

Backlog: „Sezení opakování: je vidět, že pokračuje“ (t-68b512d0). Navazuje na
`docs/specs/karticky-shrnuti-sezeni.md` a `docs/design/karticky-shrnuti-sezeni.md`.

## Kontext

Od minulé změny sezení v Kartičkách → Opakování (`reviewSession`) přežije odchod z panelu,
přepnutí čipu režimu i přepnutí jazyka a pokračuje, dokud se neukáže jeho shrnutí nebo nezačne
nový místní den (`continuesReviewSession`). Zadání od Martina řeší tři slabiny:

1. **Nejde poznat, jestli sezení pokračuje.** Počty a čas sezení se ukazují jen ve shrnutí
   (prázdný stav). Kdo se vrátí do Kartiček, nevidí, jestli hodnotí dál ve starém sezení, nebo
   v novém.
2. **„Ještě neumíš“ drží slova, která už umí.** `recordReviewAnswer` slovo po ✗ přidá do
   `missed` a ✓ ho odtud nikdy neodebere. Když se karta ohodnocená ✗ po 10 minutách vrátí
   (nový příchod nebo „Další dávka“) a dostane ✓, ve shrnutí je dál pod „Ještě neumíš“.
3. **Po půlnoci se ukáže včerejší shrnutí.** Při startu po přepnutí jazyka se uzavřené sezení
   obnoví se shrnutím (`restoreReviewSession(savedReview, true)` → `buildFlashcardDeck({
   summaryOnly: true })`) bez kontroly dne – `summaryOnly` den záměrně obchází. Uzavřené
   sezení ze dne D se tak po přepnutí jazyka v den D+1 zobrazí jako „Hotovo N …“. (Rozpracované
   sezení ze včerejška je v pořádku: při startu ho `showTab` → `buildFlashcardDeck()` podle
   `continuesReviewSession` zahodí.)

## Pojmy

Platí pojmy z `karticky-shrnuti-sezeni.md` (sezení, rozpracované, uzavřené, nový příchod). Navíc:

- **Začátek sezení** – okamžik prvního hodnocení v sezení (stejný okamžik, kterým se dnes
  nastavuje `day`). Zobrazuje se jako místní čas H:MM.
- **Řádek sezení** – nový stručný text v Kartičkách, který ukazuje začátek sezení, např.
  „Sezení od 8:15“.

## User stories

- Jako uživatel, který se vrací do Kartiček, chci na první pohled vidět, jestli pokračuji
  v rozpracovaném sezení (a od kdy běží), nebo začínám nové, abych věděl, co bude ve shrnutí.
- Jako uživatel, který slovo nejdřív nevěděl a později v tomtéž sezení věděl, chci, aby ve
  shrnutí nebylo pod „Ještě neumíš“, protože seznam má ukazovat, co mám ještě procvičit.
- Jako uživatel, který po půlnoci přepne jazyk, nechci vidět shrnutí včerejšího sezení, které
  se tváří jako dnešní.

## Akceptační kritéria

Řádek sezení
1. Given režim Opakování a sezení s aspoň jedním hodnocením, které začalo v 8:15 místního času,
   When se zobrazí Kartičky (karta i prázdný stav se shrnutím), Then je vidět řádek „Sezení od
   8:15“ (EN „Session since 8:15“).
2. Given sezení bez hodnocení (nové sezení), When se zobrazí Kartičky v režimu Opakování,
   Then řádek sezení není vidět (`hidden`).
3. Given nové sezení bez hodnocení, When uživatel ohodnotí první kartu (✓ nebo ✗) v 9:40,
   Then se řádek ukáže hned s „Sezení od 9:40“ (bez odchodu z panelu).
4. Given rozpracované sezení od 8:15, When uživatel odejde do jiného panelu (nebo přepne čip
   na Všechny karty a zpět) a vrátí se do Opakování, Then řádek dál ukazuje „Sezení od 8:15“.
5. Given uzavřené sezení od 8:15 (shrnutí bylo vidět), When uživatel odejde a vrátí se do
   Opakování, Then řádek sezení není vidět (sezení začalo znovu); po prvním hodnocení ukáže
   nový čas.
6. Given „Další dávka“ po shrnutí sezení od 8:15, When se zobrazí nová dávka, Then řádek dál
   ukazuje „Sezení od 8:15“ (sezení pokračuje, beze změny chování).
7. Given rozpracované sezení od 8:15, When uživatel přepne jazyk, Then po načtení řádek
   ukazuje „Session since 8:15“ (resp. „Sezení od 8:15“) – začátek se přenese přes reload.
8. Given režim Všechny karty, When se zobrazí Kartičky, Then řádek sezení není vidět (do
   sezení Opakování se tam nehodnotí).
9. Given sezení začalo ve 23:50 a uživatel hodnotí přes půlnoc bez odchodu, When se zobrazí
   karta po půlnoci, Then řádek ukazuje „Sezení od 23:50“ (bez data).
10. Čas se formátuje v místním časovém pásmu jako 24hodinový `H:MM` (hodina bez úvodní nuly,
    minuty dvoumístně: 8:05, 13:40, 0:07) v obou jazycích. Formátování je čistá funkce na
    nejvyšší úrovni `app.js` s testem (vstup: `Date`/čas v ms, výstup: řetězec).

„Ještě neumíš“
11. Given sezení, ve kterém dostalo slovo A ✗, When A později v tomtéž sezení v režimu
    Opakování dostane ✓, Then A ve `missed` není a ve shrnutí pod „Ještě neumíš“ chybí.
12. Given krok 11, When jsou ve `missed` jen slova, která se mezitím opravila ✓, Then je
    `missed` prázdné a řádek „Ještě neumíš“ se nezobrazí (dnešní pravidlo pro prázdný seznam).
13. Given slovo A s pořadím ✗, ✓, ✗ v tomtéž sezení, When se zobrazí shrnutí, Then A je pod
    „Ještě neumíš“ právě jednou.
14. Given slovo A s ✗ v Opakování, When A dostane ✓ v režimu Všechny karty, Then A ve `missed`
    zůstává (hodnocení ve Všech kartách do sezení nepatří, beze změny).
15. Počty ve shrnutí „Hotovo N: X ✓ · Y ✗“ se nemění: ✗ opravené pozdějším ✓ zůstává
    započtené v Y, ✓ přibude do X, N = X + Y.
16. Pravidlo je v čisté funkci `recordReviewAnswer` (nebo její náhradě) a pokryté testem.

Přepnutí jazyka po půlnoci
17. Given uzavřené sezení (shrnutí na obrazovce) se dnem D, When uživatel přepne jazyk
    a stránka se načte v místní den D+1 (nebo později), Then se shrnutí nezobrazí; Kartičky se
    otevřou jako nový příchod (balíček ze splatných karet, sezení prázdné, řádek sezení skrytý).
18. Given uzavřené sezení se dnem D, When uživatel přepne jazyk a stránka se načte ve stejný
    den D, Then se zobrazí totéž shrnutí a řádek sezení se stejným časem (beze změny chování,
    jen nový řádek).
19. Given rozpracované sezení se dnem D, When uživatel přepne jazyk v den D+1, Then po načtení
    sezení začíná od nuly (dnešní chování, ověřit testem, aby se nerozbilo).
20. Rozhodnutí „obnovit shrnutí, nebo začít znovu“ podle dne je čistá funkce bez DOM s testem
    (vstup: obnovené sezení a dnešní `localDateKey`), den se nikdy neodvozuje z `toISOString()`.

Uložená data
21. sessionStorage `hiragana-review-session` nese navíc začátek sezení (viz Předpoklady →
    tvar dat). Čtení je tolerantní: starý tvar bez začátku se přijme (počty a chybná slova se
    obnoví), jen řádek sezení se pro toto sezení neukáže; neplatná hodnota začátku se chová
    jako chybějící, ostatní neplatná pole dál vedou na prázdné sezení (beze změny).
22. Formáty `hiragana-srs`, `hiragana-kana-stats`, `hiragana-activity`, `hiragana-word-of-day`
    a záloha (`buildBackup`, `BACKUP_VERSION`) se nemění; sezení není v záloze.
23. Nové UI texty (řádek sezení) jsou v `i18n.js` v CS i EN, věcné, bez motivačních frází;
    projde `tests/ui-copy.test.js`. Řádek se vkládá přes `textContent`.
24. `node --test` projde; CLAUDE.md (popis `hiragana-review-session` a Kartiček) se upraví ve
    stejném commitu.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Uzavřené sezení začalo 23:50 v den D, shrnutí se ukázalo 0:10, přepnutí jazyka 0:15 | Rozhoduje den sezení (`day` = den prvního hodnocení) → shrnutí se neukáže, Kartičky začnou znovu. Viz předpoklad. |
| Přepnutí jazyka po půlnoci s jiným otevřeným panelem než Kartičky | Nic se nezobrazí; při příchodu do Kartiček sezení začne od nuly (dnešní kontrola dne). |
| Uložený začátek chybí (starý tvar z doby před aktualizací SW) | Sezení se obnoví bez začátku; řádek sezení skrytý; po uzavření a novém sezení se čas ukazuje normálně. |
| Uložený začátek není kladné celé číslo, je v budoucnosti nebo neodpovídá dni `day` | Chová se jako chybějící začátek (sezení zůstane, řádek skrytý). |
| Změna systémového času / časového pásma během sezení | Čas se formátuje z uloženého okamžiku v aktuálním pásmu; nic se nepřepočítává jinak. Den sezení zůstává podle `localDateKey` z okamžiku prvního hodnocení. |
| ✓ na slovo, které ve `missed` není | `missed` se nemění. |
| Slovo opravené ✓ a pak „Další dávka“ / nový příchod | Slovo zůstane mimo `missed`, dokud znovu nedostane ✗. |
| Uložené chybné slovo už není ve `FLASHCARDS` | Vynechá se (beze změny). |
| Animace otočení karty během přepnutí jazyka | Uloží se sezení s provedenými hodnoceními a začátkem (beze změny). |

## Mimo rozsah

- Průběžné počty ✓/✗ během sezení (řádek ukazuje jen začátek; počty zůstávají ve shrnutí).
- Datum v řádku sezení, relativní čas („před 20 min“) a 12hodinový formát.
- Tlačítko „Začít nové sezení“ a potvrzovací dialogy.
- Uchování sezení přes běžný reload nebo zavření appky.
- Změny pravidel, kdy sezení pokračuje a kdy začíná znovu (kromě bodu 17).
- Kvíz a Psaní.

## Předpoklady

- PŘEDPOKLAD: Řádek sezení ukazuje jen začátek („Sezení od 8:15“ / „Session since 8:15“), ne
  počty – stačí k rozlišení „pokračuje / začalo znovu“ a nezahlcuje kartu. Přesné místo určí
  architekt (návrh: v řádku `.flashcard-progress` vedle `flashcardCount`, aby byl vidět u karty
  i v prázdném stavu).
- PŘEDPOKLAD: Nové sezení bez hodnocení řádek nemá (žádný text „Nové sezení“). Chybějící řádek
  = začalo znovu; sezení vzniká až prvním hodnocením (jako dnes `day`).
- PŘEDPOKLAD: Formát času je 24hodinový `H:MM` v obou jazycích (appka má jednoho uživatele
  v ČR); bez data, i když sezení běží přes půlnoc.
- PŘEDPOKLAD: „Zmizí z Ještě neumíš“ znamená odebrání z `missed` po ✓ v režimu Opakování
  v tomtéž sezení. Počet ✗ ve shrnutí zůstává (počítá hodnocení, ne slova); „Ještě neumíš“
  ukazuje stav slova podle posledního hodnocení v sezení.
- PŘEDPOKLAD: „Včerejší shrnutí“ = uzavřené sezení, jehož `day` (den prvního hodnocení) není
  dnešní `localDateKey`. Stejné kritérium jako u rozpracovaného sezení (`continuesReviewSession`),
  i za cenu, že sezení začaté před půlnocí a uzavřené po ní se po přepnutí jazyka neobnoví.
- PŘEDPOKLAD (dopad na tvar uložených dat): sessionStorage `hiragana-review-session` dostane
  nové pole se začátkem sezení, návrh `started` = čas v ms od epochy (`Date.now()` při prvním
  hodnocení); totéž pole přibude do `reviewSession` v paměti (`emptyReviewSession` → `null`).
  Klíč žije jen přes jeden reload při přepnutí jazyka, takže starý tvar se může potkat jen
  jednou, když se mezi uložením a reloadem aktualizuje service worker. Proto: buď ponechat
  `v: 1` s volitelným `started`, nebo zvednout na `v: 2` a číst `v: 1` i `v: 2`; v obou
  případech chybějící/neplatné `started` → `started: null`, ostatní validace beze změny.
  Volbu verze nechávám na architektovi. localStorage ani záloha se nemění.
- PŘEDPOKLAD: Funkce platí jen pro web/PWA (jiné rozhraní appka nemá).

## Otevřené otázky

- žádné blokující
