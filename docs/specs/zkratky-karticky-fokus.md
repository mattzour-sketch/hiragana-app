# Opravy klávesových zkratek v Kartičkách (fokus na tlačítku)

Úkol z backlogu t-81e0f395. Navazuje na `docs/specs/vylepseni-ux-ui.md` (A1–A9) a návrh
`docs/design/vylepseni-ux-ui.md` (část A). Výchozí stav: commit 7db4286.

## Kontext

Zkratky v Kartičkách rozhoduje `shortcutAction(e, target, ctx)` podle druhu cíle z
`keyTargetKind` (`field` / `rate` / `control` / `other`). Při review hotové práce vyšly dvě
vady (backlog, výhrady k 7db4286):

1. **Mezerník po kliku myší na záložku.** Kliknutím na „Kartičky“ v hlavní liště zůstane fokus na
   `.tab-btn[data-group="flashcards"]`. Ten patří mezi `control`, takže mezerník/Enter dostane
   prohlížeč: nativně „klikne“ na záložku, `showTab("flashcards")` zavolá `buildFlashcardDeck()`
   a balíček se postaví znovu. Karta se neotočí, a v režimu Opakování se navíc vynuluje
   rozpracované shrnutí sezení (`reviewSession`) a pořadí karet se může změnit. Uživatel musí nejdřív
   kliknout jinam, a to je přesně to, co mají zkratky ušetřit.
2. **Šipky hodnotí i s fokusem na jiném tlačítku.** Dnes ←/→ hodnotí otočenou kartu bez ohledu na
   cíl (kromě pole). S fokusem třeba na „Další dávka“, 🔊, „Zamíchat“ nebo na jiné záložce tak šipka
   ohodnotí kartu, i když uživatel pracuje s jiným ovládacím prvkem. Hodnocení mění SRS, proto má být
   záměrné. Test `tests/keyboard-shortcuts.test.js` (ř. 60–61) dnešní chování výslovně hlídá, takže
   se musí změnit.

Týká se jen panelu Kartičky (web/PWA, jediné rozhraní appky). Kvíz se nemění.

## Pojmy

- **Záložka Kartičky** = tlačítko `.tab-btn[data-group="flashcards"]` v hlavní liště (na mobilu
  dolní lišta, od 820 px horní). Je to totéž tlačítko, jen jinak umístěné.
- **Hodnoticí tlačítka** = „✗ Ještě neumím“ a „✓ Umím“ (`.know-btn`).
- **Jiné tlačítko** = každý prvek, který dnes `keyTargetKind` řadí jako `control` (tlačítko, odkaz,
  `summary`), **kromě** záložky Kartičky, když je panel Kartičky otevřený. Patří sem hlavně
  přepínače režimu Opakování / Všechny karty, 🔊 na zadní straně karty, Předchozí / Zamíchat / Další,
  „Další dávka“, „Slovo dne“ v prázdném stavu, ostatní záložky hlavní lišty, přepínač jazyka, motivu
  a zvuku v hlavičce.
- **Fokus mimo ovládání** = fokus na `body`, na kartě nebo na jiném neovládacím prvku (dnes `other`).

## User stories

- Jako uživatel na počítači chci po kliknutí myší na záložku Kartičky rovnou mezerníkem otočit
  kartu, abych nemusel nejdřív klikat někam do stránky.
- Jako uživatel chci, aby šipky ohodnotily kartu jen tehdy, když nepracuji s jiným tlačítkem, abych
  omylem nezměnil plán opakování (SRS) slova.
- Jako uživatel, který ovládá appku jen klávesnicí, chci, aby se ostatní tlačítka (Další dávka,
  režim, 🔊, jiné záložky) chovala nativně, abych jimi mohl normálně procházet a aktivovat je.

## Akceptační kritéria

Společné: dál platí všechna dosavadní pravidla z `vylepseni-ux-ui.md` A1–A9 – zkratky neplatí
v polích, s Ctrl/Alt/Meta, při `e.repeat`, v prázdném stavu, na jiných panelech; mezerník/Enter
nikdy nehodnotí; šipky hodnotí jen otočenou kartu s povolenými ✓/✗.

### Záložka Kartičky (mezerník/Enter)

1. **AC1** Given panel Kartičky je otevřený kliknutím myší na záložku Kartičky, fokus zůstal na
   záložce a karta je neotočená, When stisknu mezerník, Then karta se otočí stejně jako po kliknutí
   na ni (přehraje se slovo, odemknou se ✓/✗) a stránka se neposune.
2. **AC2** Totéž jako AC1 pro Enter.
3. **AC3** Given fokus na záložce Kartičky a otočená karta, When stisknu mezerník nebo Enter, Then
   karta se otočí zpět na přední stranu (jako druhé kliknutí na kartu).
4. **AC4** Given fokus na záložce Kartičky, When stisknu mezerník nebo Enter, Then záložka se
   **neaktivuje**: `buildFlashcardDeck()` se nezavolá, zobrazená karta, pořadí balíčku, počítadlo
   „N / M“ ani rozpracované shrnutí sezení v režimu Opakování se nezmění. Platí i pro uvolnění
   mezerníku (keyup) – ani to nesmí záložku „kliknout“.
5. **AC5** Given fokus na záložce Kartičky, When stisknu mezerník/Enter **opakovaně** (samostatné
   stisky, ne držení), Then každý stisk kartu otočí (tam a zpět); fokus nemusí na záložce zůstat,
   ale druhý stisk nesmí aktivovat žádné jiné tlačítko ani záložku.
6. **AC6** Given fokus se na záložku Kartičky dostal klávesou Tab (ne myší) a panel Kartičky je
   otevřený, When stisknu mezerník nebo Enter, Then chování je stejné jako v AC1–AC4 (karta se
   otočí, balíček se nepřestaví). Rozhoduje stav (otevřený panel Kartičky + fokus na jeho záložce),
   ne to, jestli se kliklo myší.
7. **AC7** Given panel Kartičky je otevřený a fokus je na **jiné** záložce hlavní lišty (např. Slovo
   dne), When stisknu mezerník nebo Enter, Then platí nativní chování – otevře se ta záložka, karta se
   neotočí.
8. **AC8** Given Kartičky v prázdném stavu (nic k opakování / balíček vyčerpaný) a fokus na záložce
   Kartičky, When stisknu mezerník nebo Enter, Then karta se neotočí (žádná není) a záložka se
   neaktivuje, tj. balíček se nepřestaví a shrnutí „Hotovo N: …“ zůstane zobrazené.

### Šipky ←/→

9. **AC9** Given otočená karta s povolenými ✓/✗ a fokus mimo ovládání, When stisknu → / ←, Then
   proběhne totéž co klik na „✓ Umím“ / „✗ Ještě neumím“ (beze změny proti dnešku).
10. **AC10** Given otočená karta a fokus na hodnoticím tlačítku (✓ nebo ✗), When stisknu → / ←,
    Then karta se ohodnotí podle šipky (→ = ✓, ← = ✗) bez ohledu na to, které z obou tlačítek má
    fokus (beze změny proti dnešku).
11. **AC11** Given otočená karta a fokus na záložce Kartičky (např. po kliku myší na ni a otočení
    mezerníkem), When stisknu → / ←, Then karta se ohodnotí jako v AC9.
12. **AC12** Given otočená karta a fokus na jiném tlačítku nebo odkazu (viz Pojmy), When stisknu →
    nebo ←, Then karta se **neohodnotí**, `hiragana-srs`, `hiragana-kana-stats` ani shrnutí sezení
    se nezmění a nespustí se `preventDefault` (šipka zůstane prohlížeči).
13. **AC13** Given fokus v poli (`input`, `select`, `textarea`, `contenteditable`), When stisknu
    šipku, mezerník nebo Enter, Then se nic z Kartiček nespustí (beze změny).

### Ostatní ovládání beze změny

14. **AC14** Given fokus na jiném tlačítku (např. „Další dávka“, „Všechny karty“, 🔊, Zamíchat),
    When stisknu mezerník nebo Enter, Then platí nativní chování tlačítka a karta se neotočí
    (beze změny proti dnešku, A5 druhá část).
15. **AC15** Given fokus na hodnoticím tlačítku, When stisknu mezerník nebo Enter, Then karta se
    otočí, neohodnotí se a fokus z tlačítka zmizí (beze změny, A5).
16. **AC16** Kvíz se chová přesně jako dnes, včetně číslic 1…N s fokusem na tlačítku.
17. **AC17** Kliknutí myší (nebo tap) na záložku Kartičky dál otevírá panel a přestavuje balíček
    jako dnes; změna se týká jen kláves.

### Testy a dokumentace

18. **AC18** `tests/keyboard-shortcuts.test.js` pokrývá: mezerník/Enter na záložce Kartičky →
    otočení (neotočená i otočená karta, prázdný stav → nic); šipky na záložce Kartičky a na ✓/✗ →
    hodnocení; šipky na jiném tlačítku → `null` (náhrada dnešních asercí na ř. 60–61);
    `keyTargetKind` rozliší záložku Kartičky od ostatních ovládacích prvků (včetně jiné záložky).
    Testované helpery zůstanou čisté deklarace bez DOM (viz Testovatelnost v CLAUDE.md).
19. **AC19** `tests/keyboard-listener.test.js` ověří, že listener při akci „flip“ s fokusem na
    záložce Kartičky zabrání její aktivaci (AC4), stejně jako dnes u ✓/✗.
20. **AC20** `node --test` projde celé. CLAUDE.md (Učení a pokrok → Klávesové zkratky) popisuje nové
    pravidlo: záložka Kartičky se pro zkratky chová jako fokus mimo ovládání, šipky na jiném
    tlačítku nehodnotí.
21. **AC21** Ruční ověření v Browser panelu (desktop ≥ 820 px): klik myší na Kartičky → mezerník
    otočí kartu → → ohodnotí; klik na „Všechny karty“ → → nehodnotí; Tab na „Další dávka“ → mezerník
    ji stiskne.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Kartičky otevřené odkazem z jiného panelu (např. ze Slova dne); fokus zůstal na tlačítku ve skrytém panelu nebo spadl na `body` | Chová se jako fokus mimo ovládání: mezerník otočí, šipky hodnotí. Tlačítko ve skrytém panelu se nesmí nativně aktivovat. |
| Mezerník na záložce během animace přepínání karty (`flashcardSwapPending`) | Stejně jako klik na kartu během přepínání: nic se neotočí; záložka se ani tak neaktivuje. |
| Mezerník na záložce s otevřeným pruhem glosy | Jako klik na kartu: zavře glosu, neotočí (jako dnes A1). |
| Držený mezerník/šipka na záložce (`e.repeat`) | Ignoruje se jako dnes. Opakované stisky nesmí nakonec nativně aktivovat záložku (AC4). |
| Fokus na záložce Kartičky, ale aktivní je jiný panel | Nenastane (klik na záložku Kartičky otevře Kartičky). Kdyby přesto: zkratky Kartiček neplatí, nativní chování. |
| Fokus na přepínači režimu po kliku myší („Opakování“ / „Všechny karty“) | Jiné tlačítko: mezerník/Enter nativně (přestaví balíček), šipky nehodnotí. Viz předpoklad. |
| Ctrl/Alt/Meta + mezerník/šipka na záložce | Zkratka se neuplatní, nativní chování (jako dnes). |
| Shift + šipka | Beze změny proti dnešku (Shift zkratky nevypíná). |
| Mobil / dotyk bez klávesnice | Žádný dopad. |

## Mimo rozsah

- Kvíz (číslice s fokusem na tlačítku zůstávají funkční), Psaní, Slovo dne a další panely.
- Šipková navigace mezi záložkami (vzor `tablist`), nové zkratky, nápověda ke zkratkám v UI.
- Změna chování kliku/tapu na záložku Kartičky nebo na jiné záložky.
- Změna `aria-keyshortcuts`, vzhledu fokusu, uložených dat, zálohy. Žádná změna `data.js` ani
  `i18n.js` (nepřibývá text).
- Jak přesně zabránit nativní aktivaci záložky (blur, přesun fokusu, potlačení keyup) – rozhoduje
  architekt.

## Předpoklady

- PŘEDPOKLAD: „Záložka“ v zadání = tlačítko skupiny Kartičky v hlavní liště. Kartičky nemají
  podzáložky, `.subtab-btn` se jich netýká.
- PŘEDPOKLAD: Mezerník/Enter na záložce už otevřeného panelu nemá pro uživatele užitečný účinek
  (jen přestaví balíček a vynuluje shrnutí sezení), proto se může bez ztráty nahradit otočením karty,
  a to i při fokusu z klávesnice (AC6). Pravidlo podle stavu, ne podle toho, čím se kliklo, je
  jednodušší, předvídatelné a testovatelné.
- PŘEDPOKLAD: Hodnoticí tlačítka ✓/✗ nejsou „jiné tlačítko“ – šipky na nich hodnotí jako dnes
  (zadání mění jen „jiná“ tlačítka; A5 je už zvlášť ošetřuje).
- PŘEDPOKLAD: Záložka Kartičky také není „jiné tlačítko“ pro šipky (AC11). Jinak by po kliku na
  záložku fungoval mezerník, ale šipky ne, a oprava by vyřešila jen polovinu stejného problému.
- PŘEDPOKLAD: Přepínače režimu (Opakování / Všechny karty) zůstávají „jiné tlačítko“. Zadání je
  jmenuje jen záložku; mezerník na nich má nativní smysl (zvolit režim) a uživatel ovládající
  klávesnicí ho tam čeká. Rozšíření na ně je snadné, pokud o něj Martin stojí.
- PŘEDPOKLAD: „Jiné tlačítko“ zahrnuje i odkazy a `summary` (vše, co dnes `keyTargetKind` značí
  `control`), ne jen `<button>`.
- PŘEDPOKLAD: S fokusem na jiném tlačítku se šipka nechá prohlížeči bez `preventDefault`; v appce
  na tlačítkách nic nedělá a stránku vodorovně neposouvá.
- PŘEDPOKLAD: Cache-busting (`?v=`, `CACHE_NAME`) se řídí Konvencemi v CLAUDE.md – u nepushnutých
  commitů se znovu nezvedá.

## Otevřené otázky

- Žádné blokující. K potvrzení Martinem jen předpoklad o přepínačích režimu (mají se chovat jako
  záložka, tj. mezerník po kliku myší otočí kartu?). Spec počítá s „ne“.
