# hiragana-app — pravidla projektu

Osobní PWA na učení japonštiny: hiragana a katakana, slovíčka s kartičkami a spaced repetition,
příkladové věty, konverzace, částice, skládání vět, psaní romaji a kvíz. Jeden uživatel, běží
v prohlížeči i offline (service worker), UI česky nebo anglicky (přepínač CS/EN).

## Stack

Čisté HTML + CSS + JavaScript (ES2020+, `const`/`let`, arrow funkce) bez frameworku, bez npm
a bez build kroku. Data jen v `localStorage`, záloha pokroku do JSON souboru (Pokrok → Záloha).
Novou knihovnu nebo build nejdřív navrhni a zdůvodni.

## Soubory

- `index.html` — hlavní lišta skupin (`.tab-btn[data-group]`), přepínače podzáložek
  (`.subtabs` s `.subtab-btn[data-tab]`) a panely `<section class="tab-panel">`; statické texty
  mají `data-i18n` / `data-i18n-html`.
- `app.js` (~2 200 řádků) — veškerá logika: taby, zvuk (Web Speech), statistiky znaků, SRS,
  Slovo dne, Kartičky, Konverzace, Gramatika, Skládání vět, výběr řad, Kvíz, Psaní, Pokrok, záloha.
- `data.js` (~3 600 řádků, ~0,5 MB) — **obsah, nečti celý**: tabulky kany (`HIRAGANA_*`,
  `KATAKANA_*`, `*_ROWS`), `SENTENCES`, `CONVERSATIONS`, `BUILDER_*`, `FLASHCARDS` (od ř. ~622),
  `PARTICLES`, `PARTICLE_GLOSS`. Hledej grepem podle slova nebo klíče.
- `i18n.js` — UI texty CS/EN v `I18N`, funkce `t(key, params)`; jazyk v `hiragana-lang`.
- `style.css` — vzhled, světlý a tmavý motiv (`hiragana-theme`); viz Architektura → Vzhled.
- `service-worker.js` — offline cache app shellu (`CACHE_NAME`), `manifest.json`, `icons/`
  (`gen_icons.py` generuje ikony).
- `fonts/` — přibalená písma (woff2) ořezaná na znaky appky, licence OFL, `charset.txt`
  (seznam pokrytých znaků) a generátor `gen_fonts.py`; viz Architektura → Vzhled.
- `docs/specs/` — specifikace (business-analyst), `docs/design/` — návrhy (architect);
  dnes `priklad-vety-karticky.md`, `slovo-dne.md`, `uz-znam.md`, `uz-znam-vratit.md`,
  `slouceni-zalozek.md`, `vylepseni-ux-ui.md`, `texty-rozvrzeni-kolo-2.md`,
  `karticky-shrnuti-sezeni.md`, `sezeni-opakovani-pokracuje.md`, `zkratky-karticky-fokus.md`,
  `karticky-zkratky-soucast-karty.md`, `drobnosti-po-kole-3.md`, `shrnuti-opravena-slova.md`,
  `vratit-zkratka-srozumitelnost.md`, `vratit-potvrzeni-zkratka.md`, `shrnuti-pocty-slova.md`,
  `vratit-zkratka-hned.md`, `sezeni-dlouha-pauza.md`, `shrnuti-po-pauze-zustane.md` a `vraceno-bez-diry.md`, ve specs navíc `ceske-vety-karticek.md`, `texty-po-ux-kole.md` a `vizualni-kontrola-ux-kola.md`.
- `tests/` — testy přes `node:test`, viz Ověřování.

## Architektura

**Pořadí načtení.** `i18n.js` → `data.js` → `app.js`, všechno jako globální skripty (bez modulů).
`app.js` čte globální konstanty z `data.js` a `t()` z `i18n.js`.

**Taby:** Hlavní lišta má 6 skupin (`TAB_GROUPS` v `app.js`, pořadí pole = pořadí lišty):
Slovo dne, Kartičky, Procvičování (podzáložky Kvíz `quiz`, Psaní `typing`), Věty (Příklady
`sentences`, Konverzace, Gramatika, Skládání `builder`), Znaky (panel `read`), Pokrok. Id panelů
se nezměnila. `showTab(id)` bere id panelu a odvodí skupinu i podzáložku (`groupOfPanel`), neznámé
id nic neudělá. Klik na skupinu otevře `panelToOpen(group, subtabs)`, tj. zapamatovanou nebo první
podzáložku. Paměť podzáložek je v `hiragana-subtabs` (`parseSubtabs`, tolerantní čtení), id skupin
`phrases` a `practice` jsou v ní uložená, proto se nepřejmenovávají. Lišta a přepínače jsou
statické HTML; shodu s `TAB_GROUPS` hlídá `tests/tab-groups.test.js`. Po přepnutí jazyka se otevře
panel z `hiragana-return-tab` (neplatná hodnota → Slovo dne). Spec `docs/specs/slouceni-zalozek.md`.

**Vzhled (`style.css`).** Barvy, písma a ikony jsou proměnné v `:root` (tmavý motiv je
přepisuje). Indigový pruh `--band` nese horní lištu a panely se slovem (`.wod-head`,
`.flashcard-back`); tyhle tři selektory si uvnitř předefinují `--text`, `--border`, `--accent`…,
takže vnořené komponenty se přizpůsobí samy a nepotřebují vlastní „tmavé“ varianty. Japonský text
k učení je v učebnicovém písmu `--font-study` (Klee One), UI v `--font-ui` (M PLUS 2, umí češtinu
i japonštinu). Obě písma jsou přibalená ve `fonts/` a ořezaná na znaky použité v appce; Klee One
nemá č, ř, ň, proto má v `@font-face` `unicode-range` jen na japonské znaky a latinka vedle něj
padá na UI písmo. Po přidání nových kanji do `data.js` spusť `python fonts/gen_fonts.py` (potřebuje
`pip install fonttools brotli`, zdrojová písma si stáhne do `fonts/src/`, které git ignoruje);
chybějící znak ohlásí `tests/fonts.test.js`. Hlavní navigace je na
mobilu pevná lišta dole, od 820 px záložky v pruhu nahoře; znak u skupiny (日 札 練 文 あ 歩) kreslí
CSS `::before` podle `data-group`. Ikony reproduktoru, ztlumení a motivu kreslí `::before` přes
`mask` (`--icon-*`); emoji, které do tlačítek píše `app.js`, schovává `font-size: 0`. Atribut
`hidden` platí vždy (`[hidden] { display: none !important }`). Ve `.wod-head` je řádková mezera
0; mezeru mezi 🔊 a zalomeným „Už znám“ dělá jejich `margin-top: 0.6rem`, kompenzovaný spodním
okrajem `.wod-meanings` (0,4rem, součet = původní 1rem).

**Rychlé odkazy na sekce.** Gramatika a Znaky mají nahoře `<nav class="section-links">` s odkazy
`.section-link` (vzhled `.chip`) na nadpisy `.section-target` (`id` + `tabindex="-1"`) ve stejném
panelu. Klik ruší výchozí akci a volá `scrollIntoView`, takže `location.hash`, panel ani storage
se nemění; odstup pod sticky lištou na desktopu drží CSS `scroll-margin-top` (konstanta, při změně
výšky `.tabs` upravit). Strukturu hlídá `tests/ux-ui-markup.test.js`.

**Učení a pokrok:**
- Statistiky znaků (`hiragana-kana-stats`, `updateKanaStat`, `kanaWeight`) váží výběr v Kvízu
  a Psaní k slabým znakům (`weightedSample`, `renderWeakSpots`).
- SRS kartiček (`hiragana-srs`): přihrádky `SRS_INTERVALS_MS`, `scheduleSrs`, dávka
  `REVIEW_BATCH`; „zvládnuté“ od `SRS_MASTERED_BOX`. Slovo se do opakování dostane jen
  potvrzením „Naučeno“ (přihrádka 0, `introduceInSrs`) nebo „Už znám“ (rovnou přihrádka
  `SRS_MASTERED_BOX`, `introduceAsKnown`) ve Slově dne, obojí přes `introduceCard(key, asKnown)`,
  nebo hodnocením ✓/✗ v Kartičkách; Kvíz a Psaní ho nezavádějí (`rescheduleIfIntroduced`).
  Pojmy viz `docs/specs/slovo-dne.md` a `docs/specs/uz-znam.md`.
- Kartičky → Opakování: Předchozí/Zamíchat/Další jsou skryté (ohodnocená karta z balíčku
  odchází sama). Po vyčerpání balíčku shrnutí „Hotovo, N odpovědí: X ✓ · Y ✗“ (N = hodnocení,
  ne slova; tvar `czechAnswers`) + chybná slova
  (`reviewSession`, jen v paměti, `recordReviewAnswer`). Sezení trvá, dokud se neukáže jeho
  shrnutí (`closed`, nastaví `renderReviewSummary`), nezačne nový místní den (`day`) nebo neuplyne
  pauza `REVIEW_PAUSE_MS` (2 h, přesně 2:00:00 už je pauza) od poslední aktivity. Tu drží
  `reviewActiveAt` (jen v paměti; posouvá ji hodnocení v Opakování, jeho úspěšné Vrátit a obnova po
  přepnutí jazyka; po ukončení se **nenuluje**, jinak by Vrátit oživilo staré sezení). Pauzu
  vyhodnocuje `endReviewSessionAfterPause` (nahradí sezení prázdným, bez shrnutí a bez zápisu):
  `buildFlashcardDeck`, `answerFlashcard` (před snímkem pro Vrátit), `undoFlashcardRating`,
  `saveReviewSessionForReload` a `dropPausedReviewSession` (tik `refreshDueOnTick` i
  `refreshOpenDeck`), kde jen zmizí řádek „Sezení od“ a karta se nepřekreslí. Pauza sama ukončí jen
  rozpracované sezení; zobrazené shrnutí zůstane, dokud ho uživatel neopustí (jiný panel, druhý čip,
  „Další dávka“, běžný reload). `reviewSummaryAt` (jen v paměti, obvykle `null`) je druhý čas: od
  něj se pauza měří při opuštění shrnutí a při Vrátit (`reviewSummaryAt ?? reviewActiveAt`), kdežto
  otevřená karta se řídí vždy `reviewActiveAt`. Nastaví ho Vrátit ze shrnutí po pauze (původní
  poslední aktivita, aby oprava staré sezení neprodloužila) a obnova shrnutí po přepnutí jazyka
  (`started`; neznámý → `null`, měří se od obnovení). Ruší ho `buildFlashcardDeck`, ukončení sezení
  po pauze a Vrátit, které není opravou; hodnocení opravy ho nechá.
  `buildFlashcardDeck({ summaryOnly })` pauzu nevyhodnocuje, jinak by obnovené shrnutí smazal. Nový
  příchod (jiný panel, druhý čip režimu) volá `buildFlashcardDeck()` bez `keepSession`, které
  podle `continuesReviewSession` pokračuje, nebo začne od nuly. Hodnocení ve Všech kartách se
  nepočítá; „Další dávka“ (`keepSession`) uzavřené sezení znovu otevře, jen bez pauzy: po opravě
  ze shrnutí po pauze začne od nuly, po přepnutí jazyka se pauza měří od `started`. Přes přepnutí jazyka ho
  nese `hiragana-review-session` (`saveReviewSessionForReload`, `takeSavedReviewSession`,
  `restoreReviewSession`); běžný reload ho zahodí. Uzavřené sezení (shrnutí) se po přepnutí
  jazyka obnoví jen ve stejný místní den (`restoresReviewSummary`), jinak Kartičky začnou znovu.
  ✓ v Opakování přesune slovo z chybných (`missed`) na konec opravených (`fixed`, řádek
  „Opraveno“ `#flashcardFixed` pod „Ještě neumíš“, oba plní `fillSummaryWords`), další ✗ ho
  vrátí; počet ✗ zůstane. Slovo je nejvýš v jednom z obou seznamů.
  `misses` = počet ✗ každého slova z obou seznamů (součet = `wrong`; ✓ ho nemění, ✗ vždy vytvoří
  nový objekt kvůli snímku pro Vrátit; `null` = neznámé, nikde se neukáže). Od 2 chyb stojí za
  významem „2 ✗“ bez závorek (`.flashcard-miss-count`). Čtečka má místo značek text slovy v prvcích
  `.sr-only` (`#flashcardSummarySpoken`, `fc.missCountSpoken`), viditelné značky mají `aria-hidden`.
  Nad kartou i ve shrnutí je
  řádek „Sezení od H:MM“ (`#flashcardSession` ve `.flashcard-progress`, `renderReviewSessionLine`
  podle `reviewSessionStart` a `formatClockTime`; začátek `started` = ms prvního hodnocení), jen
  v Opakování a po prvním hodnocení. Aby jeho objevení ani další číslice
  neposunuly kartu při žádné šířce ani velikosti písma, leží každý údaj v `.progress-slot` na
  neviditelném nejširším textu téhož údaje (`data-widest`, plní `reserveProgressRoom` přes `t()`
  a `widestText`, kreslí CSS `::before`), takže se zalomení řádku nemění; pod 30em jde sezení na
  vlastní řádek dole (jen pořadí). `white-space: nowrap` tam nepatří. Spec `docs/specs/karticky-shrnuti-sezeni.md`,
  `docs/specs/sezeni-opakovani-pokracuje.md`, `docs/specs/shrnuti-opravena-slova.md`
  a `docs/specs/shrnuti-pocty-slova.md` (návrh `docs/design/shrnuti-pocty-slova.md`), pauza
  a rozvržení řádku `docs/specs/sezeni-dlouha-pauza.md` (návrh `docs/design/sezeni-dlouha-pauza.md`), shrnutí po pauze
  `docs/specs/shrnuti-po-pauze-zustane.md` (návrh `docs/design/shrnuti-po-pauze-zustane.md`). Opakovaný klik na otevřenou záložku Kartičky (`showTab` podle `leaving`) nebo
  na aktivní čip režimu balíček nepřestaví, jen `refreshOpenDeck` (počty, prázdný stav,
  u karty po pauze skryje neplatný řádek „Sezení od“). Počet k opakování ukazuje i odznak na záložce
  Kartičky (`data-badge` + CSS `::after`, `dueBadgeText`); `refreshDueCount` běží v `showTab`
  (u Kartiček jen přes `buildFlashcardDeck` / `refreshOpenDeck`, jednou na klik),
  `renderFlashcard`, `renderWordOfDay` a po minutě / návratu do appky (`refreshDueOnTick`).
  Zadní strana má 🔊 slova (`.fc-word-speak`, delegovaný listener na `flashcardBackEl`) a je
  `inert`, dokud karta není otočená.
- Klávesové zkratky (Kartičky, Kvíz; Vrátit i Slovo dne): rozhoduje čistá `shortcutAction(e, target, ctx)`,
  cíl klávesy třídí `keyTargetKind`; listener `keydown` je za listenerem „Dál“ a respektuje
  `defaultPrevented`. Kartičky: mezerník/Enter otočí kartu, ←/→ ohodnotí ✗/✓ jen otočenou kartu.
  Mezerník/Enter **nikdy nehodnotí** – s fokusem na ✓/✗ kartu otočí a tlačítko `blur()`ne.
  Záložka Kartičky (`deckTab`) a tlačítko ve skrytém panelu se chovají jako fokus mimo ovládání:
  mezerník/Enter otočí kartu a prvek se `blur()`ne, aby se záložka nativně neaktivovala (ani
  keyup) a nepřestavěla balíček; šipky na záložce hodnotí. V prázdném stavu se mezerník/Enter na
  záložce jen spolkne (akce `none`). Aktivní čip režimu (`activeMode`) se chová jako záložka;
  aktivní je čip s `data-mode === flashcardMode` (`keyTargetKind(el, mode)`, stejně jako handler
  kliku), třída `.chip.active` je jen vzhled.
  Na 🔊 slova karty (`cardSpeak`) šipky hodnotí otočenou kartu, mezerník/Enter nativně přehraje.
  Na neaktivním čipu režimu (`otherMode`) a jiném tlačítku/odkazu (`control`) platí nativní
  chování (mezerník/Enter přepne režim / stiskne) a **šipky nehodnotí**. Kvíz: číslice 1…N vybírá možnost podle `e.code`
  (funguje i na české klávesnici a Numpadu), od 820 px mají možnosti číslo v rohu (CSS). Zkratky
  neplatí v polích, s Ctrl/Alt/Meta ani při `e.repeat`. Jediná výjimka je Ctrl/⌘+Z = Vrátit
  (akce `undo`): pozná se podle `e.key` „z“/„Z“ (ne `e.code`, na QWERTZ je Z na `KeyY`), přesně
  jeden z Ctrl/Meta, bez Alt (AltGr) a bez Shift (Znovu); platí v Kartičkách i ve Slově dne
  z jakéhokoli cíle kromě pole, ale jen s `ctx.undoAvailable` – listener ho počítá z viditelného
  tlačítka (`#flashcardUndo` bez `hidden`, `.undo-btn` ve `#wodContent`) a klikne na něj.
  Klik z klávesnice (`e.detail === 0`: zkratka, Enter, mezerník) u „Vrátit“ ve Slově dne na
  ochranu `WOD_NEXT_GUARD_MS` nečeká ani ji nespouští. Backspace zkratka záměrně není (leží vedle Enteru, který
  otáčí kartu). Slovo dne jinou zkratku nemá. Od 820 px s myší (`hover: hover`, `pointer: fine`)
  je zkratka vidět v tlačítku: CSS `.undo-btn::after` s „Ctrl+Z“, na Apple „⌘Z“
  (`data-keys="apple"` na `<html>` podle `isApplePlatform`); mění se jen popisek a do názvu
  tlačítka nepatří (`content: … / ""`). Testy `tests/keyboard-shortcuts.test.js`
  (logika) a `tests/keyboard-listener.test.js` (listener v `app.js`; hlavička bloku
  `// --- Keyboard shortcuts (Kartičky, Kvíz) ---` se nemění, podle ní test blok vytahuje).
- Vrátit (poslední „Už znám“ ve Slově dne, poslední ✓/✗ v Kartičkách): snímek kroku je jen
  v paměti (`wodUndo`, `flashcardUndo`, tvar z `undoStep`), žádný klíč ve storage. `applyUndo`
  vrací záznam SRS na předchozí (nebo ho smaže), statistiku a aktivitu dne kroku o jednu
  odpověď; zapisuje `undoStoredStep`. Kontrola změny jinde je `srsUndoMatches` (jen záznam SRS):
  nesedí-li, nic se nezapíše a ukáže se skutečný stav. Tlačítko `.undo-btn` je ve
  `.wod-known-note` (`data-action="undo"`, ochrana `WOD_NEXT_GUARD_MS` jen pro myš a dotyk, větev stojí před
  vyhledáním karty kvůli prázdnému stavu) a v `#srsHint` (`#flashcardUndo` vedle
  `#srsHintText`; všechny zápisy do řádku jdou přes `setSrsHint`). Snímek maže
  `renderWordOfDay` bez `knownCard`, `buildFlashcardDeck` a nové hodnocení; `refreshOpenDeck`
  a tik ho nechají. Vrácená karta se ukáže otočená (`deckAfterUndo`, Opakování na původní místo,
  vrací se i `reviewSession` – proto se sezení jen nahrazuje, nemutuje; po pauze
  se v rozdělaném balíčku vrátí jen data a karta a sezení zůstane prázdné, kdežto ze zobrazeného
  shrnutí se vrátí i sezení a nové hodnocení do 2 h od Vrátit je oprava: patří do původního
  shrnutí, později začne nové sezení); vrácení zvedá
  `flashcardSwapGen`. Zkratka Ctrl/⌘+Z (viz Klávesové zkratky); mezerník/Enter na samotném
  tlačítku je `control` (nativní stisk). Po vrácení jde fokus (`focus({ preventScroll: true })`)
  na kartu `#flashcard` (`tabindex="-1"`, není v pořadí Tabu ani tlačítko) nebo na slovo
  `.wod-word` (`tabindex="-1"`), nikdy na „Už znám“/„Naučeno“. Listener zkratek kartu s fokusem
  po mezerníku/Enteru `blur()`ne jen tehdy, když fokus není na kartě (`e.target !== flashcardEl`).
  Úspěšné vrácení ukáže `common.undone` („Vráceno: 犬“) a po `UNDONE_SHOW_MS` (4 s) samo
  zmizí v obou panelech; odmítnutí nemizí. Časovač ruší každý zápis přes `setSrsHint` /
  `renderWordOfDay`. Ve Slově dne potvrzení nezabírá místo: viditelná kopie `.wod-undone`
  (`aria-hidden`, absolutní, neprůhledná) leží uvnitř `.wod-ordinal` přes řádek pořadí a roste nahoru
  nejvýš do mezery pod odkazem „K opakování“; `expireWodStatus` ji odebere bez renderu, takže se nic
  nepohne. Je-li na obrazovce jiné slovo než vrácené (např. po půlnoci), platí `wod.undoneOther`
  („Vráceno: 犬 (přijde později)“). V Kartičkách potvrzení píše
  `setSrsHint(text, "undone")` do `#srsHintStatus` (`role="status"`; odmítnutí tamtéž s `"failed"`,
  hláška po ✓/✗ jde do `#srsHintText` a neoznamuje se); druh drží `srsHintKind` a `goToFlashcard`
  maže jen `"undone"`. Ve Slově dne ho čtečce oznamuje `#wodStatus` (stálý live region před
  `#wodContent`, `.sr-only`, jediný zápis za render), plní ho `renderWordOfDay({ undone: slovo })` a každý další
  render ho smaže. Po vrácení i odmítnutí se Slovo dne odroluje nahoru, po zastaralém klepnutí ne.
  Potvrzení je zelené, odmítnutí (`.wod-undo-failed`) neutrální s okrajem.
  Odmítnuté vrácení ukáže `common.undoFailed`: v Kartičkách `setSrsHint` až po `refreshOpenDeck`
  (fokus na kartu, v prázdném stavu `flashcardUndoBtn.blur()`), ve Slově dne
  `renderWordOfDay({ undoFailed: true })` na místě poznámky (`.wod-undo-failed`, fokus na ní).
  Zastaralé klepnutí (bez snímku) hlášku neukazuje. Hláška po ✗ zní „příští opakování za …“,
  aby se nepletla s tlačítkem. Spec `docs/specs/uz-znam-vratit.md`,
  `docs/specs/vratit-zkratka-srozumitelnost.md`, `docs/specs/vratit-potvrzeni-zkratka.md`,
  `docs/specs/vratit-zkratka-hned.md` a `docs/specs/vraceno-bez-diry.md` (návrh
  `docs/design/vraceno-bez-diry.md`), testy `tests/undo.test.js`, `tests/wod-undo-flow.test.js`
  a `tests/flashcard-review-flow.test.js`.
- Pokrok: pravidla zvládnuto/rozpracováno/nezačato jsou ve sbaleném `<details id="progressRules">`,
  `renderProgress` ho při každém otevření sbalí; text `prog.rules` musí odpovídat `itemMastery`.
- Slovo dne (`hiragana-word-of-day`): `parseWordOfDayState`, `resolveWordOfDay`; pořadí osnovy
  = pořadí v `FLASHCARDS`. Další slovo a jeho pořadí `n` po „Další slovo“ i „Už znám“ počítá
  `nextWordOfDayState`. Proti dvojkliku blokuje „Naučeno“, „Už znám“, „Další slovo“ i „Vrátit“
  na `WOD_NEXT_GUARD_MS` tyto akce i odkaz do Kartiček (`wodActionBlockedUntil`);
  u „Vrátit“ to platí jen pro myš a dotyk, ostatní akce i z klávesnice. „Už znám“ je
  v hlavičce slova, „Naučeno“ dole.
- Aktivita po dnech (`hiragana-activity`): klíč dne je **místní** datum (`localDateKey`).
- Výběr řad kany pro Kvíz a Psaní (`hiragana-kana-rows`): `kanaPoolFor`, `parseKanaRows`;
  poslední řada nejde vypnout.

**Záloha.** `buildBackup` / `parseBackup`: `{app: "hiragana-app", version: 1, exported, data}`,
`data` obsahuje jen `BACKUP_KEYS` (kana-stats, srs, activity, word-of-day). Cizí, poškozený
nebo jinou verzí označený soubor se odmítne celý.

**localStorage klíče:** `hiragana-kana-stats`, `hiragana-srs`, `hiragana-activity`,
`hiragana-word-of-day` (pokrok, jsou v záloze); `hiragana-kana-rows`, `hiragana-lang`,
`hiragana-theme`, `hiragana-sound`, `hiragana-voice`, `hiragana-voice-notice`,
`hiragana-review-notice`, `hiragana-subtabs` (předvolby, nejsou v záloze).
**sessionStorage:** `hiragana-return-tab` (id panelu otevřeného před přepnutím jazyka, po načtení
se smaže); `hiragana-review-session` (sezení Opakování v Kartičkách přes přepnutí jazyka:
`{v: 1, day, right, wrong, missed: [klíče slov], fixed?: [klíče slov],
misses?: {klíč slova: počet ✗} | null, closed, started?}`;
`started` je volitelné, chybějící nebo neplatné → sezení bez řádku „Sezení od“; `fixed` je
volitelné, chybějící nebo neplatné → prázdné, slovo zároveň v `missed` zůstane jen tam; `misses` je
volitelné, chybějící nebo neplatné (součet ≠ `wrong`) → každému slovu 1, když to sedí na `wrong`,
jinak `null`; zapisuje jen handler jazyka a jen se
sezením s hodnocením, po načtení se smaže; čas poslední aktivity se neukládá, rozpracované
sezení se po pauze nezapíše, uzavřené (shrnutí) ano; není v záloze).

**Testovatelnost.** Testy vytahují reálné funkce z `app.js` regulárním výrazem
(`^function jméno(` … `^}`, `^const JMÉNO = … ;`). Testované helpery proto musí být
deklarace na nejvyšší úrovni bez závislosti na DOM a uzávěrech.

## Neporušitelná pravidla

> **NÁVRH k potvrzení** — odvozeno z kódu a specifikací, uživatel zatím neschválil.

1. **Pokrok uživatele se neztratí.** Formát `hiragana-srs`, `hiragana-kana-stats`,
   `hiragana-activity` a `hiragana-word-of-day` neměň bez migrace; změna formátu zálohy
   znamená nové `BACKUP_VERSION` a čtení staré verze.
2. **Obnova ze zálohy je všechno, nebo nic.** Soubor, který neprojde `parseBackup`, nesmí
   přepsat nic z uloženého pokroku.
3. **Den je místní kalendářní den** (`localDateKey`), nikdy z `toISOString()`.
4. **Do opakování (SRS) se slovo dostane jen vědomou akcí** — „Naučeno“ nebo „Už znám“ ve
   Slově dne nebo ✓/✗ v Kartičkách. Kvíz, Psaní ani otočení karty ho nezavádějí. „Vrátit“
   (poslední „Už znám“ ve Slově dne, poslední ✓/✗ v Kartičkách) tuto akci jen ruší a obnoví
   předchozí stav, slovo nezavádí.
5. **Japonský text je čistý.** Ve slovech a větách nesmí být latinka a v romaji/překladech
   japonské znaky (hlídá `tests/data-charset.test.js`).
6. **Žádný server, žádné externí požadavky kromě hlasu prohlížeče, žádné API klíče.**
7. **Do `innerHTML` jde jen text z `i18n.js` nebo `data.js`**, nikdy vstup uživatele ani obsah
   zálohy.

## Konvence

- UI texty česky (a anglicky v `i18n.js`), věcně a stručně, bez motivačních frází, chvály
  a oslavných emoji (hlídá `tests/ui-copy.test.js`). Každý nový text patří do obou jazyků.
- Identifikátory a komentáře v kódu anglicky, commit zprávy anglicky. Komentáře v testech
  jsou česky.
- Změna `app.js`, `data.js`, `i18n.js` nebo `style.css` zvedá cache-busting `?v=N` v
  `index.html` i v `APP_SHELL` a `CACHE_NAME` v `service-worker.js`, jinak se nainstalovaná
  appka neaktualizuje. U nepushnutých commitů se `?v=` ani `CACHE_NAME` nezvedají; zvednou
  se jednou před pushem.
- Rozsáhlé doplňování obsahu do `data.js` se dělá po dávkách (jedna dávka = jeden commit
  s testem obsahu). Přibudou-li nové znaky, patří do stejného commitu i přegenerovaná písma.

## Rozsah

> **NÁVRH k potvrzení.**

- Nové funkce navrhuj, ale neimplementuj bez souhlasu uživatele.
- Žádné účty, synchronizace mezi zařízeními ani server — přenos pokroku je záloha JSON.
- Obsah (slova, věty, překlady) se mění jen v `data.js`, UI texty jen v `i18n.js`.

## Postup práce se subagenty
Každá změna projde subagenty. Celý tým spouští `/feature <popis>`, kontrolu hotového kódu
`/review`. U drobné opravy stačí minimálně `reviewer`. Po větší změně uprav tento soubor ve
stejném commitu.

Architekt je povinný, když změna sahá do formátu uložených dat (localStorage klíče, SRS,
záloha), do tvaru položek v `data.js`, nebo do víc tabů najednou.

## Ověřování

Testy: `node --test` z kořene projektu (spustí `tests/*.test.js`, 484 testů); jeden soubor:
`node --test tests/backup.test.js`. Bez `package.json` a bez `tests/run.js`.

UI se ověřuje v Browser panelu: `preview_start` s `hiragana-app` (Python `http.server`, port
8732; záložní `hiragana-app-alt` 8742 a `hiragana-app-alt2` 8752, config v `.claude/launch.json`).
localStorage je vázané na port. Service worker drží starý shell v cache — po změně zvedni
verze (viz Konvence) nebo ho v náhledu odregistruj.

## Git

- **Commity dělej sám, bez ptaní:** hotovou a ověřenou změnu (testy prošly, reviewer ji
  pustil) rovnou commitni — jen soubory té změny, jedna logická změna = jeden commit. Cizí
  rozdělanou práci v pracovní složce do commitu nepřibaluj. Push jen na výslovnou žádost.
- Vlastní repo, větev `main`, remote `origin` (GitHub `mattzour-sketch/hiragana-app`).
  Push jen na výslovnou žádost uživatele.
- LF všude (`.gitattributes`: `* text=auto eol=lf`).
- Po testech ukliď pomocné soubory; `icons/gen_icons.py` je dnes necommitnutý.
