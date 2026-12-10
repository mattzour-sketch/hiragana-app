# Návrh: Texty a rozvržení po kole 2

## Co řešíme
Spec `docs/specs/texty-rozvrzeni-kolo-2.md`: nápověda `notice.review` neslibuje, že slovo
z „Už znám“ je v Opakování hned, a hlavička Slova dne (`.wod-head`) nepřeteče na 360/320 px
s nejširšími slovy.

**Nemění se uložená data ani závislosti.** Žádný localStorage klíč (ani `hiragana-review-notice`),
formát SRS, záloha, `BACKUP_VERSION`, `app.js` ani `data.js`; žádná nová knihovna ani build.
Mění se jen `i18n.js`, `index.html`, `style.css` a jeden test.

## Současný stav (ověřeno v kódu)
- `style.css` ř. 950–1017: `.wod-head` je `flex` + `flex-wrap: wrap`, děti mají
  `flex: 0 0 100%`, jen `.speak-btn` a `.wod-known-btn` mají `flex: 0 0 auto` (sdílí řádek).
- `.secondary-btn` nemá `white-space: nowrap`, ale díky `flex-shrink: 0` a `min-width: auto`
  se tlačítko nikdy nezúží pod svou max-content šířku → u širšího popisku nebo užšího obsahu
  by přeteklo místo zalomení. Totéž platí pro `.wod-word` (`min-width: auto` flex položky =
  min-content; nezalomitelný ruby blok ji drží).
- Odhad 320 px: obsah `.wod-head` = 320 − 2×16 (main) − 2×20 (padding) = 248 px;
  🔊 44 + mezera 9,6 + „Already known“ ~157 px = ~211 px → dnes se vejde i na 320 px, takže jde
  o pojistku, ne o viditelnou změnu. `携帯電話` při `16vw` ≈ 4 × 51 px ≈ 205 px < 248 px.
- Upozornění: `i18n.js` ř. 66 (CS) a 270 (EN), fallback `index.html` ř. 45, test
  `tests/texty-po-ux-kole.test.js` ř. 20–21 (`NOTICE_CS`, `NOTICE_EN`).

## Zvažované varianty
| Varianta | Pro | Proti |
|---|---|---|
| A. Tlačítko smí shrinkovat: `flex: 0 1 auto; min-width: 0; max-width: 100%` + `min-width: 0` u dětí `.wod-head` | Pár řádků CSS; flex-wrap zalamuje podle max-content, takže s 犬 zůstane vedle 🔊, jinak spadne na vlastní řádek a teprve tam případně zalomí text | Spoléhá na chování flex-wrap (standardní, všechny prohlížeče) |
| B. Media query `max-width: 359px` → tlačítko vždy `flex-basis: 100%` | Deterministické | Na 320 px mění vzhled i u 犬, na 360 px nepomůže; zbytečně hrubé |
| C. Grid se dvěma sloupci pro 🔊 + tlačítko | Přesná kontrola | Přestavba layoutu hlavičky, riziko regrese na desktopu (AC14) |

## Zvolené řešení
Varianta A. Flexbox láme řádek podle hypotetické (max-content) šířky položky, takže
`flex-shrink: 1` nezpůsobí zúžení vedle 🔊 – tlačítko nejdřív přejde na samostatný řádek
(AC11) a teprve když je širší než celý řádek, zúží se na 100 % a popisek se zalomí na dva řádky
(AC9, AC13). Na ≥ 820 px se nic nezmění, protože se tlačítko vejde (AC14).
Obětováno: chování v extrémech (zvětšené písmo) se netestuje automaticky, jen ručně.

## Dopad na kód
- `style.css`
  - `.wod-head > *` – přidat `min-width: 0` (flex položky slova/romaji/významů se nesmí
    roztáhnout přes obsah pruhu; `.wod-word` už má `overflow-wrap: anywhere`).
  - pravidlo `.wod-head > .speak-btn, .wod-head > .wod-known-btn { flex: 0 0 auto }` rozdělit:
    `.speak-btn` zůstává `flex: 0 0 auto` (kruh se nesmí deformovat),
    `.wod-head > .wod-known-btn` dostane `flex: 0 1 auto; min-width: 0; max-width: 100%;`
    `white-space: normal; overflow-wrap: anywhere; line-height: 1.25;` a malé svislé
    odsazení (`padding-block: 0.35rem`), aby dvouřádkový popisek nepřilepil k okraji.
    `min-height: var(--tap)` ze `.secondary-btn` zůstává (AC12).
  - Komentář nad `.wod-head` doplnit: „buttons share a row; the known button drops to its own
    row and wraps its label only when it does not fit“.
  - Do `@media (min-width: 820px)` se nesahá.
- `i18n.js` – `notice.review` CS přesně dle AC1, EN přesně dle AC2 (znění upravené po
  user-advocate: „Na řadu přijdou postupně, slovo označené „Už znám“ až za několik dní.“;
  EN věta začíná „Only words marked …“ a „They come up gradually; …“). Uvozovky jako ve
  stávajících řetězcích: CS „…“, EN “…”.
- `index.html` ř. 45 – fallback přesně dle AC1.
- `tests/texty-po-ux-kole.test.js` – `NOTICE_CS`/`NOTICE_EN` na nové znění a v testu
  „AC1–AC3“ přidat asserce AC4: `!cs.includes("obsahuje")`, `!en.includes("contains")`
  (komentář česky s odkazem na novou spec). Nový testovací soubor nevzniká.
- `app.js`, `data.js`, `service-worker.js` beze změny (cache-busting až jednou před pushem, AC15).

## Změny datového modelu
Žádné. Klíč `hiragana-review-notice` a `resolveReviewNotice` beze změny (AC6).

## Plán implementace
1. Text: `i18n.js` CS+EN, `index.html` fallback, test. Hotovo, když `node --test` projde celý
   (včetně `tests/ui-copy.test.js`).
2. CSS `.wod-head` dle výše. Hotovo, když v Browser panelu (nezavedené slovo, sada
   ごめんなさい, 携帯電話, 郵便局, レストラン, 犬; CS i EN) na 360 × 740 a 320 px platí AC7–AC9
   (kontrola `getBoundingClientRect` a `scrollWidth` z konzole), s 犬 na 360 px EN je tlačítko
   vedle 🔊 (AC11) a na 820+ px je hlavička vizuálně stejná (AC14). Slovo z sady se otevře
   ručně přes `hiragana-word-of-day` v localStorage náhledu (port náhledu, ne uživatelská data).
3. Commit (jedna logická změna), cache-busting až před pushem.

## Rizika a co může selhat
- `min-width: 0` u `.wod-head > *` by u nezalomitelného ruby (携帯電話) vedl spíš k vizuálnímu
  přesahu obsahu než k roztažení pruhu; dnes se vejde i na 320 px, ale přibude-li delší kanji
  složenina, je nutné ruční přeměření (sada ve spec).
- `overflow-wrap: anywhere` na tlačítku může v extrému rozdělit slovo uprostřed („Alrea-dy“);
  nastane jen, pokud by jediné slovo popisku bylo širší než pruh – v měřené sadě ne.
- Dvouřádkové tlačítko je vyšší než 🔊; `align-items: center` je drží zarovnané, vzhled je
  přijatelný (spec to u 320 px připouští).
- Kdo už upozornění zavřel, nové znění neuvidí (záměr, AC6).

## Co tento návrh vědomě neřeší
- Přesný počet dní v nápovědě („za několik dní“ – předpoklad spec, k potvrzení Martinem).
- Automatický test rozvržení (projekt nemá headless prohlížeč).
- Rozvržení `.flashcard-back` a jiných panelů, intervaly SRS, popisky tlačítek.
