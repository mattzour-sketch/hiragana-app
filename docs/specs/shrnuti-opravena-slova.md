# Shrnutí sezení: opravená slova (✗ → ✓)

Backlog: t-70405666 „Shrnutí sezení po opravě ✗→✓“.
Navazuje na `docs/specs/karticky-shrnuti-sezeni.md` a `docs/specs/sezeni-opakovani-pokracuje.md`.

## Kontext

Kartičky → Opakování vedou sezení `reviewSession` (`right`, `wrong`, `missed`, `day`, `started`,
`closed`). Po vyčerpání balíčku `renderReviewSummary` ukáže „Hotovo N: X ✓ · Y ✗“ a pod tím
„Ještě neumíš: …“ se slovy z `missed`.

Od `sezeni-opakovani-pokracuje.md` platí, že ✓ v Opakování slovo z `missed` odebere, ale počet ✗
zůstane (počítá hodnocení, ne slova). Typická cesta: slovo A dostane ✗, za 10 minut je znovu
splatné, přes „Další dávka“ nebo nový příchod se vrátí a dostane ✓. Shrnutí pak ukáže
„Hotovo 2: 1 ✓ · 1 ✗“, ale řádek „Ještě neumíš“ chybí (je prázdný, a proto skrytý). Uživatel
vidí ✗ a neví, ke kterému slovu patří – shrnutí nesedí.

Řešení: shrnutí nově ukáže i slova, která v tomto sezení dostala ✗ a později ✓, v samostatném
řádku „Opraveno: …“. Každé ✗ ve shrnutí tak patří ke slovu, které je vidět buď pod „Ještě
neumíš“, nebo pod „Opraveno“.

Rozhraní: aplikace má jen webové UI (PWA); požadavek se týká jen panelu Kartičky v režimu
Opakování. Režim Všechny karty sezení nevede a nemění se.

## Pojmy

- **Chybné slovo** (`missed`, beze změny) – slovo, jehož poslední hodnocení v tomto sezení
  Opakování je ✗.
- **Opravené slovo** (nové, pracovně `fixed`) – slovo, které v tomto sezení Opakování dostalo
  aspoň jednou ✗ a jeho poslední hodnocení v sezení je ✓.
- Slovo je nejvýš v jednom z obou seznamů a v každém nejvýš jednou.

## User stories

- Jako učící se chci ve shrnutí sezení vidět, u kterých slov jsem chyboval a pak je opravil,
  abych rozuměl, odkud se bere počet ✗.
- Jako učící se chci mít „Ještě neumíš“ dál jen pro slova, která mám opravdu procvičit, aby se
  mi nemíchala s těmi, která už umím.
- Jako učící se chci, aby shrnutí po přepnutí jazyka vypadalo stejně jako před ním.

## Akceptační kritéria

Záznam do sezení (čistá funkce, dnes `recordReviewAnswer`):

- [ ] 1. Given prázdné sezení, When slovo A dostane v Opakování ✗, Then A je v `missed`
      a není v `fixed`.
- [ ] 2. Given A v `missed`, When A dostane v Opakování ✓, Then A není v `missed`, je ve `fixed`,
      `wrong` se nemění a `right` vzroste o 1.
- [ ] 3. Given A ve `fixed`, When A dostane v Opakování znovu ✗, Then A je v `missed`, není ve
      `fixed` a `wrong` vzroste o 1.
- [ ] 4. Given A ve `fixed`, When A dostane v Opakování znovu ✓, Then A zůstane ve `fixed` právě
      jednou.
- [ ] 5. Given slovo B, které v sezení ✗ nedostalo, When B dostane ✓, Then B není ani v `missed`,
      ani ve `fixed`.
- [ ] 6. Given libovolná posloupnost hodnocení v Opakování, Then žádné slovo není zároveň
      v `missed` i ve `fixed` a platí `missed.length + fixed.length <= wrong`.
- [ ] 7. Given A v `missed`, When A dostane ✓ v režimu Všechny karty, Then sezení se nemění
      (A zůstane v `missed`, ve `fixed` není) – stejně jako dnes.
- [ ] 8. Given nové sezení (`emptyReviewSession`), Then `fixed` je prázdné.

Shrnutí (`renderReviewSummary`):

- [ ] 9. Given ukončené sezení s A ve `fixed` a prázdným `missed`, When se ukáže shrnutí, Then
      je vidět „Hotovo N: X ✓ · Y ✗“, řádek „Opraveno: A <význam>“ a řádek „Ještě neumíš“ skrytý.
- [ ] 10. Given sezení s B v `missed` a A ve `fixed`, When se ukáže shrnutí, Then je vidět
      „Ještě neumíš: B …“ a pod ním „Opraveno: A …“ (pořadí řádků: počty, Ještě neumíš, Opraveno).
- [ ] 11. Given sezení bez ✗ (`wrong` = 0), When se ukáže shrnutí, Then není vidět ani „Ještě
      neumíš“, ani „Opraveno“.
- [ ] 12. Given víc opravených slov, Then jsou v řádku „Opraveno“ v pořadí, v jakém dostala
      opravné ✓, oddělená stejně jako v „Ještě neumíš“ (` · `), každé jako japonské slovo
      (`lang="ja"`) následované významem v aktuálním jazyce UI (`cardMeaning`).
- [ ] 13. Given shrnutí se slovy ve „Opraveno“, Then je řádek vystavěný přes `textContent`/text
      nody, ne `innerHTML` (stejně jako „Ještě neumíš“).
- [ ] 14. Given režim Všechny karty, Then řádek „Opraveno“ není vidět (shrnutí se tam neukazuje).
- [ ] 15. Given UI v angličtině, Then řádek začíná anglickým popiskem (viz Texty).

Vrátit (`undoFlashcardRating`):

- [ ] 16. Given A v `missed`, When A dostane ✓ (přesun do `fixed`) a uživatel klikne „Vrátit“,
      Then A je zpět v `missed`, není ve `fixed` a počty jsou jako před ✓.
- [ ] 17. Given A ve `fixed`, When A dostane ✗ a uživatel klikne „Vrátit“, Then A je zpět ve
      `fixed` na původním místě a není v `missed`.

Přepnutí jazyka (`hiragana-review-session`):

- [ ] 18. Given rozpracované nebo ukončené sezení s A ve `fixed`, When uživatel přepne jazyk,
      Then po načtení je A dál ve `fixed` (u ukončeného sezení je ve shrnutí řádek „Opraveno“
      s významem v novém jazyce).
- [ ] 19. Given uložené sezení bez pole `fixed` (starší tvar), When se načte, Then sezení se
      přijme s prázdným `fixed`; počty, `missed`, `started` a `closed` zůstanou.
- [ ] 20. Given uložené `fixed`, které není pole řetězců, When se načte, Then `fixed` je prázdné
      a zbytek sezení se přijme (tolerantní čtení, stejně jako u `started`).
- [ ] 21. Given uložené slovo ve `fixed`, které už není ve `FLASHCARDS`, When se načte, Then se
      vynechá; duplicity se vynechají.
- [ ] 22. Given uložené slovo, které je zároveň v `missed` i ve `fixed`, When se načte, Then
      zůstane jen v `missed`.
- [ ] 23. Given uložené `missed.length + fixed.length > wrong`, When se načte, Then `fixed` je
      prázdné a zbytek se přijme (pravidlo `missed.length <= wrong` platí dál beze změny).
- [ ] 24. Given sezení serializované se `fixed`, Then `v` zůstává `1` a slova ve `fixed` jsou
      uložená klíčem slova (jako `missed`), ne indexem.

Texty a dokumentace:

- [ ] 25. Nový text je v `i18n.js` v CS i EN a prochází `tests/ui-copy.test.js`.
- [ ] 26. `CLAUDE.md` (Kartičky → Opakování, sessionStorage) popisuje `fixed` a nový tvar
      `hiragana-review-session`.
- [ ] 27. Testy pokrývají kritéria 1–8 a 19–24 na úrovni čistých funkcí; `node --test` prochází.

## Texty

| Klíč (návrh) | CS | EN |
|---|---|---|
| `fc.fixed` | `Opraveno:` | `Corrected:` |

Formát řádku jako u `fc.missed`: popisek, pak slova s významem oddělená ` · `.
„Hotovo N: X ✓ · Y ✗“ a „Ještě neumíš:“ se nemění.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| A: ✗, ✓, ✗, ✓ v jednom sezení | `wrong` = 2, `right` = 2, A jen ve „Opraveno“, jednou. |
| A: ✗, ✓, ✗ | A jen v „Ještě neumíš“; ve „Opraveno“ není. |
| ✗ a ✓ na totéž slovo jsou v jedné dávce nemožné (ohodnocená karta z balíčku odchází); oprava nastane po „Další dávka“ nebo novém příchodu ve stejný den | Funguje stejně bez ohledu na to, kterou cestou se karta vrátila. |
| Nový místní den / nové sezení | `fixed` začíná prázdné spolu se zbytkem sezení. |
| „Další dávka“ (`keepSession`) | `fixed` se zachová, sezení pokračuje. |
| Vrácení ✓, které slovo opravilo, a pak znovu ✓ | Výsledek stejný, jako by vracení nebylo (A ve `fixed`). |
| Slovo opravené ✓ v Opakování, pak ✗ ve Všech kartách | Sezení se nemění, A zůstane ve `fixed` (Všechny karty se do sezení nepočítají). |
| Uložený tvar sezení z verze před touto změnou | Načte se bez `fixed` (kritérium 19). |
| Poškozené `fixed` v sessionStorage | `fixed` prázdné, zbytek sezení platí (kritéria 20–23). |
| Hodně opravených slov (např. 20) | Řádek se zalomí stejně jako „Ještě neumíš“; bez zkracování. |
| Úzký displej (do 420 px) | Řádek „Opraveno“ se zalamuje jako „Ještě neumíš“; slovo a význam drží pohromadě stejně jako dnes. |

## Dopad na uložená data

- **localStorage: žádný.** `hiragana-srs`, `hiragana-kana-stats`, `hiragana-activity`,
  `hiragana-word-of-day` ani záloha (`BACKUP_KEYS`, `BACKUP_VERSION`) se nemění.
- **sessionStorage `hiragana-review-session`: přibude nepovinné pole `fixed`** (pole klíčů slov),
  tvar `{v: 1, day, right, wrong, missed, fixed?, closed, started?}`. Verze `v` zůstává 1, protože
  změna je jen rozšiřující a čtení je tolerantní (chybějící/neplatné → prázdné), stejně jako
  u dřívějšího přidání `started`. Klíč žije jen mezi uložením před reloadem při přepnutí jazyka
  a startem appky, do zálohy nepatří.
- Varianta „jen v paměti“ (bez ukládání `fixed`) byla zvážena a zamítnuta: po přepnutí jazyka by
  se u ukončeného sezení vrátil přesně ten nesoulad, který požadavek řeší („1 ✗“ bez slova).
  Odvodit `fixed` z uložených počtů nejde (`wrong` počítá hodnocení, ne slova).
- Pokud by architekt chtěl `fixed` neukládat, musí to být vědomé rozhodnutí s vysvětlením
  v designu – viz Otevřené otázky.

## Mimo rozsah

- Změna textu nebo významu „Hotovo N: X ✓ · Y ✗“ (počty dál počítají hodnocení, ne slova).
- Proklik ze slova ve shrnutí na kartu, opakování jen chybných / opravených slov.
- Sledování oprav v režimu Všechny karty, ve Kvízu nebo v Psaní.
- Ukládání sezení přes běžný reload nebo mezi dny; statistiky oprav v Pokroku.
- Změna SRS (přihrádky, intervaly) po opravě.

## Předpoklady

- PŘEDPOKLAD: „Opraveno“ = poslední hodnocení slova v sezení je ✓ a dřív v sezení mělo ✗. Slovo,
  které po opravě znovu dostane ✗, se vrací do „Ještě neumíš“ a z „Opraveno“ zmizí.
- PŘEDPOKLAD: Řádek „Opraveno“ je pod „Ještě neumíš“ (to, co je třeba procvičit, má přednost)
  a skrývá se, když je prázdný – stejné pravidlo jako u „Ještě neumíš“.
- PŘEDPOKLAD: Pořadí ve „Opraveno“ je podle okamžiku opravného ✓ (nové slovo na konec).
- PŘEDPOKLAD: Anglický popisek „Corrected:“; český „Opraveno:“ podle Martinova návrhu.
- PŘEDPOKLAD: Vzhled řádku je stejný jako „Ještě neumíš“ (stejná třída slov nebo její obdoba),
  bez vlastní barvy či ikony – shrnutí zůstává věcné, bez oslavných prvků.
- PŘEDPOKLAD: `fixed` se ukládá do `hiragana-review-session` jako nepovinné pole při zachování
  `v: 1` (viz Dopad na uložená data).

## Otevřené otázky

- Žádná blokující. K potvrzení jen to, zda je Martinovi přijatelné rozšířit sessionStorage
  `hiragana-review-session` o nepovinné pole `fixed` (doporučeno); alternativa „jen v paměti“
  znamená, že po přepnutí jazyka by shrnutí opět ukázalo ✗ bez slova.
