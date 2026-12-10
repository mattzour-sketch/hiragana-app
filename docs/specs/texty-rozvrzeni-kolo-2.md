# Texty a rozvržení po kole 2

Backlog: „Texty a rozvržení po kole 2“ (t-2694ed9c). Navazuje na `docs/specs/texty-po-ux-kole.md`
(commit 95b8ee2) a jeho výhrady od user-advocate a revieweru.

## Kontext

1. **Nápověda k opakování slibuje víc, než appka dělá.** Upozornění `notice.review`
   (`#reviewNotice`, zobrazí se jednou, stav v `hiragana-review-notice`) dnes zní
   „Opakování v Kartičkách teď **obsahuje** jen slova označená „Naučeno“ nebo „Už znám“…“.
   Slovo z „Už znám“ ale jde rovnou do přihrádky `SRS_MASTERED_BOX` (= 3) s termínem
   `now + SRS_INTERVALS_MS[3]` = 7 dní (`introduceAsKnown` v `app.js`), takže v Opakování se
   objeví až za týden. Uživatel, který klepne „Už znám“ a hned otevře Kartičky → Opakování,
   slovo nenajde a text mu tvrdí opak. (Totéž v menší míře platí pro „Naučeno“ – box 0, 10 minut.)
2. **Tlačítko „Already known“ v hlavičce Slova dne se nesmí ani teoreticky vytlačit z pruhu.**
   V `.wod-head` (flex, wrap) sedí 🔊 (`.speak-btn`) a `.wod-known-btn` vedle sebe na jednom
   řádku s `flex: 0 0 auto` – nezužují se. Delší EN popisek „Already known“ (proti „Už znám“) a
   úzký displej mohou řádek přetéct přes vnitřní okraj pruhu. Ruční kontrola v kole 2 proběhla
   jen se slovem 犬; je potřeba garance pro nejširší slova z `FLASHCARDS` v obou jazycích.

## User stories

- Jako učící se uživatel chci, aby mi nápověda k opakování neslibovala, že slovo z „Už znám“
  uvidím v Opakování hned, abych si nemyslel, že se akce neuložila.
- Jako uživatel na úzkém mobilu (360 px) chci, aby tlačítko „Už znám“ / „Already known“ bylo celé
  uvnitř hlavičky slova a čitelné u jakéhokoli slova, abych ho mohl spolehlivě trefit.

## Akceptační kritéria

### A. Text nápovědy k opakování (`notice.review`)

- [ ] **AC1** Given CS UI, When se zobrazí `#reviewNotice`, Then text `notice.review` je přesně:
  `Do opakování v Kartičkách se teď zařazují jen slova označená „Naučeno“ nebo „Už znám“ ve Slově dne a slova ohodnocená ✓/✗ v Kartičkách. Na řadu přijdou postupně, slovo označené „Už znám“ až za několik dní. Nová slova najdeš ve Slově dne.`
- [ ] **AC2** Given EN UI, When se zobrazí `#reviewNotice`, Then text `notice.review` je přesně:
  `Only words marked “Learned” or “Already known” in Word of the day and words rated ✓/✗ in Flashcards now go into Review in Flashcards. They come up gradually; a word marked “Already known” only after several days. New words are in Word of the day.`
- [ ] **AC3** Given `index.html`, Then statický fallback `<p data-i18n="notice.review">` má přesně
  text z AC1.
- [ ] **AC4** Given `i18n.js`, Then `notice.review` neobsahuje v CS slovo „obsahuje“ a v EN slovo
  „contains“ (ověřitelné testem; pojistka proti návratu slibu „hned“).
- [ ] **AC5** Given `tests/texty-po-ux-kole.test.js` (konstanty `NOTICE_CS`, `NOTICE_EN`), Then
  očekává znění z AC1/AC2 (nebo se test přesune do nového souboru pro tuto spec); `node --test`
  projde celý včetně `tests/ui-copy.test.js`.
- [ ] **AC6** Given chování upozornění, Then se nemění: kdo ho už zavřel (`hiragana-review-notice`
  = `done`), znovu ho neuvidí; `resolveReviewNotice` ani klíč se nemění.

### B. Rozvržení hlavičky Slova dne na 360 px

Měří se v Browser panelu, viewport **360 × 740 px**, panel Slovo dne, slovo dosud nezavedené do
SRS (jinak tlačítko „Už znám“ není vidět), světlý i tmavý motiv stačí ověřit v jednom.
Testovací sada slov (nejširší v `FLASHCARDS`):
`ごめんなさい` (nejvíc znaků, bez furigany), `携帯電話` (nejdelší nezalomitelný ruby blok,
furigana けいたいでんわ), `郵便局` (furigana ゆうびんきょく, nejdelší romaji `yuubinkyoku`),
`レストラン`, a pro srovnání `犬`.

- [ ] **AC7** Given EN UI a 360 px a kterékoli slovo ze sady, Then pravý okraj `.wod-known-btn`
  (`getBoundingClientRect().right`) je ≤ pravému okraji obsahu `.wod-head` (rect.right − padding-right)
  a levý okraj ≥ levému okraji obsahu; totéž pro `.speak-btn`.
- [ ] **AC8** Given stav z AC7, Then `.wod-head.scrollWidth ≤ .wod-head.clientWidth` a
  `document.documentElement.scrollWidth ≤ window.innerWidth` (žádné vodorovné posouvání).
- [ ] **AC9** Given stav z AC7, Then popisek tlačítka není oříznutý ani skrytý:
  `.wod-known-btn.scrollWidth ≤ .wod-known-btn.clientWidth` a celý text „Already known“ je
  vidět (smí se zalomit na dva řádky nebo tlačítko spadnout na samostatný řádek pod 🔊, viz AC11).
- [ ] **AC10** Given CS UI („Už znám“), Then AC7–AC9 platí stejně pro celou sadu.
- [ ] **AC11** Given 360 px, EN, slovo `犬`, Then 🔊 a „Already known“ zůstávají na jednom řádku
  vedle sebe jako dnes (ověřeno v kole 2) – oprava nesmí zhoršit běžný případ. Na samostatný
  řádek / do dvou řádků smí tlačítko přejít jen tehdy, když se vedle 🔊 nevejde.
- [ ] **AC12** Given tlačítko po úpravě, Then cílová plocha je dál aspoň `var(--tap)` vysoká
  (`min-height` u `.secondary-btn`) a klik/klávesa na něm dělá totéž co dnes (`data-action="known"`,
  ochrana `WOD_NEXT_GUARD_MS` beze změny).
- [ ] **AC13** Given 320 px (nejužší podporovaný mobil, CSS má `@media (max-width: 359px)`), EN,
  celá sada, Then platí AC7–AC9 (pojistka; vzhled smí být méně úhledný, ale nic nepřetéká).
- [ ] **AC14** Given desktop ≥ 820 px, Then hlavička Slova dne vypadá jako dnes (žádná vizuální
  regrese).
- [ ] **AC15** Podle Konvencí: změna `i18n.js`/`style.css` zvedá `?v=N` v `index.html`, `APP_SHELL`
  a `CACHE_NAME` v `service-worker.js` – jednou před pushem (u nepushnutých commitů se nezvedá).

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Uživatel už upozornění zavřel | Nové znění neuvidí; stav se nemaže ani neresetuje (AC6). |
| Přepnutí jazyka při otevřeném upozornění | Text se přepne mezi AC1 a AC2. |
| Slovo už je v SRS (zavedené) | Tlačítko „Už znám“ se nevykresluje; rozvržení hlavičky se kontroluje jen u nezavedeného slova. |
| Velmi dlouhé slovo bez furigany (`ごめんなさい`) | Slovo se smí zalomit (`overflow-wrap: anywhere` dnes), tlačítko zůstane uvnitř pruhu. |
| Nezalomitelný ruby blok (`携帯電話`) | Nesmí roztáhnout `.wod-head` přes šířku displeje (AC8). |
| Zvětšené písmo prohlížeče / systému | Mimo měření AC; očekává se, že tlačítko spíš zalomí text, než aby přeteklo (nekontroluje se testem). |
| Poznámka po „Už znám“ (`wod.knownNote`) | Beze změny, už dnes uvádí přesný termín (`formatInterval`, 7 dní). |

## Mimo rozsah

- Změna intervalů SRS, přihrádky pro „Už znám“ nebo logiky zobrazení upozornění.
- Texty `prog.reviewHint` a `prog.rules` (CS i EN) – popisují, co je „v opakování“ (má záznam
  v SRS), ne kdy slovo přijde na řadu; neslibují „hned“.
- Popisky tlačítek `wod.known` („Už znám“ / „Already known“) a `fc.know` – zůstávají.
- Rozvržení jiných panelů nebo hlavičky kartičky (`.flashcard-back`).
- Návrh konkrétního CSS řešení (zúžení, zalomení, přesun tlačítka) – je na architektovi /
  vývojáři, spec určuje jen výsledek.

## Předpoklady

- PŘEDPOKLAD: Nápověda neuvádí přesný počet dní („za několik dní“ / „after several days“).
  Důvod: `notice.review` je statický text přes `data-i18n` bez parametrů, takže by „7 dní“ musel
  být natvrdo a při změně `SRS_INTERVALS_MS` by lhal. Přesný termín už ukazuje `wod.knownNote`
  hned po klepnutí. Snadno vratné, kdyby Martin chtěl „za týden“.
- PŘEDPOKLAD: „Teď“ / „now“ zůstává – upozornění oznamuje změnu chování Opakování pro stávající
  uživatele.
- PŘEDPOKLAD: Věta „Na řadu přijdou postupně“ / “They come up gradually” pokrývá i „Naučeno“ (10 minut) a ✓/✗,
  takže nápověda nic neslibuje „hned“ u žádné cesty.
- PŘEDPOKLAD: Rozhodující šířka je 360 px (zadání); 320 px je jen pojistka (AC13). Sada slov
  v části B byla vybrána z `data.js` podle počtu znaků, délky furigany a romaji; přibude-li
  širší slovo, sada se rozšíří (stačí ruční kontrola, automatický test rozvržení se nezavádí –
  projekt nemá headless prohlížeč v testech).
- PŘEDPOKLAD: Dnešní výpočet (360 px: `main` 2 × 1 rem, `.wod-head` 2 × 1,25 rem → asi 288 px
  obsahu; 🔊 44 px + mezera + „Already known“ asi 160 px) naznačuje, že s běžnými slovy se vše
  vejde; úkol je hlavně garance pro krajní případy (AC7–AC9, AC13), ne viditelná změna vzhledu.
- PŘEDPOKLAD: Architekt není povinný (jen text v `i18n.js`/`index.html` a CSS jednoho panelu,
  bez dat a úložiště); stačí reviewer.

## Otevřené otázky

- Žádné blokující. K potvrzení Martinem jen formulace „za několik dní“ místo přesného „za 7 dní“
  (viz předpoklady).
