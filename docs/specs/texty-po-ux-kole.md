# Texty po UX kole

## Kontext

Výhrady z reviewu UX/UI kola (`docs/backlog.md`, ř. 43 a 62):

1. Nápověda `notice.review` (jednorázové upozornění v Kartičkách pro uživatele, kteří měli pokrok
   před změnou opakování) vyjmenovává cesty do opakování, ale chybí v ní „Už znám“ ze Slova dne.
   Přitom `prog.reviewHint` a `prog.rules` ho už zmiňují – nápověda je tedy neúplná a nekonzistentní.
2. V angličtině mají dvě různé akce stejný popisek „I know it“:
   - `fc.know` – tlačítko ✓ v Kartičkách = **hodnocení** odpovědi (pár k „✗ Not yet“),
   - `wod.known` – tlačítko ve Slově dne = slovo se **přeskočí jako známé** a zařadí rovnou do
     zvládnuté přihrádky SRS.
   Stejný text u různých akcí mate; navíc EN `prog.rules` a `prog.reviewHint` citují „I know it“,
   takže z nich nejde poznat, které tlačítko se myslí.

Jde jen o texty v `i18n.js` a statické fallbacky v `index.html`. Logika, data a formát úložiště
se nemění.

## User stories

- Jako uživatel, kterému se v Kartičkách ukáže upozornění na změnu opakování, chci v něm vidět
  všechny cesty, kterými se slovo do opakování dostane, abych nehledal slova označená „Už znám“.
- Jako uživatel s anglickým UI chci, aby tlačítko „už to slovo znám“ ve Slově dne a hodnocení ✓
  v Kartičkách měly různé popisky, abych z nápověd v Pokroku poznal, o které tlačítko jde.

## Akceptační kritéria

Uvozovky v CS textech jsou české „…“, v EN textech typografické “…” (jako dnes).

- [ ] **AC1** Given CS UI, When se zobrazí upozornění `notice.review`, Then jeho text je přesně:
  `Opakování v Kartičkách teď obsahuje jen slova označená „Naučeno“ nebo „Už znám“ ve Slově dne a slova ohodnocená ✓/✗ v Kartičkách. Nová slova najdeš ve Slově dne.`
- [ ] **AC2** Given EN UI, When se zobrazí upozornění `notice.review`, Then jeho text je přesně:
  `Review in Flashcards now contains only words marked “Learned” or “Already known” in Word of the day and words rated ✓/✗ in Flashcards. New words are in Word of the day.`
- [ ] **AC3** Given `index.html`, Then statický fallback `<p data-i18n="notice.review">` (dnes ř. 45)
  má přesně text z AC1.
- [ ] **AC4** Given EN UI a nové slovo ve Slově dne, Then tlačítko `wod.known` má text přesně
  `Already known`. CS zůstává `Už znám`.
- [ ] **AC5** Given EN UI a otočená kartička, Then tlačítko `fc.know` zůstává `✓ I know it`
  a `fc.dontKnow` `✗ Not yet`; CS `✓ Umím` / `✗ Ještě neumím` beze změny (fallback v `index.html`
  ř. 127–128 se nemění).
- [ ] **AC6** Given EN UI, záložka Pokrok, Then `prog.rules` končí větou přesně
  `A word marked “Already known” is mastered right away.` (zbytek textu beze změny).
- [ ] **AC7** Given EN UI, záložka Pokrok, Then `prog.reviewHint` je přesně
  `Words in review: added with “Learned” or “Already known” in Word of the day, or rated ✓/✗ in Flashcards.`
- [ ] **AC8** Given `i18n.js`, Then v sekci `en` se řetězec `I know it` vyskytuje už jen
  v `fc.know`; `t("fc.know")` ≠ `t("wod.known")` v obou jazycích (ověřitelné testem).
- [ ] **AC9** Given CS UI, Then `prog.rules` a `prog.reviewHint` (i18n i fallback v `index.html`)
  zůstávají beze změny – už „Už znám“ zmiňují.
- [ ] **AC10** Test `tests/uz-znam.test.js` (dnes ř. 64 `assert.strictEqual(t("wod.known"), "I know it")`)
  očekává `Already known`; `node --test` projde celý, včetně `tests/ui-copy.test.js`.
- [ ] **AC11** Podle Konvencí se zvedne cache-busting `?v=N` v `index.html` a `APP_SHELL`
  a `CACHE_NAME` v `service-worker.js` (jednou před pushem, viz CLAUDE.md).

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Uživatel už upozornění zavřel (`hiragana-review-notice` = `done`) | Znovu se neukáže; změna textu stav nemění. |
| Nový uživatel bez pokroku | Upozornění se neukáže (dnešní `resolveReviewNotice`), nový text uvidí jen ten, komu se zobrazuje. |
| Přepnutí jazyka při otevřeném upozornění | Text se přepne na CS/EN znění z AC1/AC2. |
| Úzký mobil, EN „Already known“ v hlavičce slova | Tlačítko se nesmí přetékat ani lámat hůř než dnešní „Už znám“ (vizuální kontrola v Browser panelu, 360 px). |
| Poznámka po „Už znám“ (`wod.knownNote`) | Beze změny – název tlačítka necituje. |

## Mimo rozsah

- Změna CS popisků tlačítek (`Umím`, `Ještě neumím`, `Naučeno`, `Už znám`).
- Změna logiky upozornění (kdy se ukazuje, opětovné zobrazení po změně textu).
- Úpravy starších specifikací a návrhů (`docs/specs/uz-znam.md`, `docs/design/uz-znam.md`,
  `docs/specs/vylepseni-ux-ui.md`), které citují „I know it“ – jsou to historické dokumenty.
- Ostatní výhrady z backlogu ř. 43 (fokus po kliku na záložku, šipky na jiném tlačítku, vizuální
  ověření) – samostatné úkoly.

## Předpoklady

- PŘEDPOKLAD: Rozlišení se dělá změnou jen `wod.known` (EN), `fc.know` zůstává „✓ I know it“.
  Důvod: hodnocení ✓ je párové s „✗ Not yet“ a odpovídá CS „Umím“; výjimečná akce je právě
  přeskočení slova ve Slově dne, a to má dostat výstižnější popisek. Méně změn = méně rozbitých
  textů a testů.
- PŘEDPOKLAD: EN „Already known“ – odpovídá CS „Už znám“ („už“ = already), tvarově ladí se
  sousedním „Learned“ (obojí příčestí) a dobře se cituje v nápovědách („marked “Already known””).
  Alternativy „I already know it“ (delší, na mobilu v hlavičce slova) a „Skip, I know it“ (zase
  obsahuje „I know it“) zamítnuty.
- PŘEDPOKLAD: Ve větě `notice.review` je „Naučeno“ i „Už znám“ spojeno „nebo“ a druhá cesta
  (✓/✗) spojkou „a slova…“ / „and words…“, aby věta neměla dvě „nebo“ za sebou. Pořadí tlačítek
  shodné s `prog.reviewHint`.
- PŘEDPOKLAD: Změněný text upozornění není důvod ho znovu ukázat těm, kdo ho už zavřeli.
- PŘEDPOKLAD: Klíče v `i18n.js` se nepřejmenovávají, mění se jen hodnoty.

## Otevřené otázky

- Žádné blokující. K potvrzení Martinem jen volba „Already known“ (a ponechání „✓ I know it“
  v Kartičkách) – snadno vratné, viz předpoklady.
