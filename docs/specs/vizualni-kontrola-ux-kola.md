# Vizuální kontrola UX kola v prohlížeči

## Kontext

Commit 7db4286 (UX kolo, spec `docs/specs/vylepseni-ux-ui.md`) přinesl změny vzhledu, které
testy v `node --test` hlídají jen strukturálně (markup, třídy). Jak vypadají v prohlížeči, už
ne: rychlé odkazy na sekce, odskok pod sticky lištu, 🔊 na zadní straně kartičky a číslo v rohu
možnosti Kvízu. Úkolem je projít je v Browser panelu ve světlém i tmavém motivu a opravit, co
nesedí. Opravy jsou jen ve vzhledu, data ani chování se nemění.

Co se kontroluje (aktuální stav v kódu):
- `.section-links` / `.section-link.chip` (Znaky: 2 odkazy, Gramatika: 4 odkazy) v `index.html`,
  vzhled v `style.css` (sekce „Section links“ a `.chip`).
- `.section-target`: `scroll-margin-top` 0,75rem, od 820 px 4,25rem kvůli sticky `.tabs`
  (`position: sticky; top: 0`).
- `.fc-word-speak` (třída `speak-btn`) vedle slova na zadní straně kartičky (`.flashcard-back`,
  indigový pruh `--band`, který si předefinuje `--text`, `--bg`, `--border`…).
- Číslo v rohu možnosti Kvízu: od 820 px `.option-btn::after` s `counter(opt)`, `position:
  absolute; top: 0.3rem; left: 0.5rem`, barva `--text-muted`, zatímco tlačítko má vnitřní
  odsazení jen 0,5rem × 0,6rem a text odpovědi se může zalomit přes celou šířku.

## User stories

- Jako uživatel na desktopu chci po kliknutí na rychlý odkaz vidět celý nadpis sekce, abych
  nemusel hned scrollovat zpátky.
- Jako uživatel, který ovládá Kvíz klávesami 1–4, chci číslo možnosti vidět, aniž by zakrývalo
  odpověď, abych odpověď přečetl a zvolil správnou klávesu.
- Jako uživatel s tmavým motivem chci, aby odkazy, 🔊 a čísla byly stejně čitelné jako ve
  světlém motivu.

## Akceptační kritéria

Kontrolní šířky okna: **820 px** (spodní hranice desktopu), **1280 px**, k tomu **390 px**
(mobil, aby se nic nerozbilo). Každé kritérium platí v obou motivech (`hiragana-theme` light
i dark) a v CS i EN, pokud není uvedeno jinak.

Rychlé odkazy a odskok
- [ ] Given Gramatika nebo Znaky při šířce ≥ 820 px, When kliknu na kterýkoli `.section-link`,
  Then horní hrana cílového `h2.section-target` je **pod** dolní hranou `.tabs`
  (`h2.getBoundingClientRect().top >= tabs.getBoundingClientRect().bottom`) a mezera mezi nimi
  je nejvýš 2rem (32 px), tj. nadpis není schovaný ani zbytečně daleko.
- [ ] Given šířka 390 px, When kliknu na odkaz, Then horní hrana nadpisu je ≥ 0 a celý
  nadpis je ve viewportu (není pod spodní lištou `.tabs`).
- [ ] Given odskok proběhl, Then `location.hash`, otevřený panel ani `localStorage` se nezměnily
  (regrese, chování nesmí oprava rozbít).
- [ ] Given panel s rychlými odkazy, Then `.section-link` vypadá jako ostatní `.chip`
  (výška ≥ 2,5rem, zaoblení, rámeček `--border-strong`), text nemá podtržení a mezi odkazy
  je mezera; v tmavém motivu má text proti pozadí odkazu kontrast ≥ 4,5 : 1.
- [ ] Given odkaz má fokus z klávesnice (Tab), Then je vidět focus ring (`:focus-visible`)
  v obou motivech; cílový nadpis po odskoku ring nemá.

🔊 na zadní straně kartičky
- [ ] Given otočená kartička v Kartičkách (Nové i Opakování), Then `.fc-word-speak` je kruh
  2,5rem na stejném řádku jako slovo, svisle zarovnaný na střed slova, ikona reproduktoru
  je vidět (ne emoji) a kontrast ikony proti pruhu je ≥ 3 : 1 v obou motivech.
- [ ] Given nejdelší slovo v `FLASHCARDS` (podle délky `segments` bez furigany) na šířce
  390 px i 820 px, Then 🔊 nepřetéká ven z karty a nepřekrývá slovo ani furiganu.

Číslo v rohu možnosti Kvízu
- [ ] Given Kvíz při šířce ≥ 820 px, Then každá ze 4 možností má v levém horním rohu své
  číslo 1–4 v pořadí zobrazení; pod 820 px číslo není.
- [ ] Given Kvíz se slovíčky ve směru znak → význam s **nejdelším významem** z `VOCAB_PAIRS`
  (zvlášť pro CS a EN) při 820 px, Then obdélník čísla (`::after`) se nepřekrývá s žádným
  řádkem textu odpovědi (ověřeno pohledem nebo porovnáním obdélníků; text nesmí začínat pod
  číslem ani na prvním, ani na dalším řádku).
- [ ] Given směr význam → slovo (možnosti s furiganou `rt`) a směr zvuk → znak, Then číslo se
  nepřekrývá ani s furiganou nad prvním řádkem.
- [ ] Given krátká odpověď (jedna kana, např. あ), Then odpověď zůstává opticky na středu
  tlačítka a číslo ji nijak neposouvá.
- [ ] Given možnost po odpovědi ve stavu `.correct` nebo `.wrong`, Then číslo je čitelné
  (kontrast ≥ 4,5 : 1 proti `--correct-bg` / `--wrong-bg`) v obou motivech.
- [ ] Given tmavý motiv, Then číslo na `--surface` má kontrast ≥ 4,5 : 1.

Rozsah oprav
- [ ] Všechny opravy jsou v `style.css`, nanejvýš v `index.html` (markup), bez změny
  `app.js`, `data.js`, `i18n.js` a bez změny uložených dat.
- [ ] Při změně výšky `.tabs` nebo `scroll-margin-top` je upravený i komentář u
  `.section-target` (konstanta je v CSS ručně).
- [ ] `node --test` projde (218 testů), zvlášť `tests/ux-ui-markup.test.js`.
- [ ] Pokud se `style.css` nebo `index.html` změní, platí konvence cache-bustingu z
  `CLAUDE.md` (`?v=N` a `CACHE_NAME` se zvednou jednou před pushem).
- [ ] Pokud kontrola nic nenajde, výsledkem je zápis „bez nálezu“ u každého kritéria, žádná
  změna kódu.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Poslední sekce (Gramatika → Počítadla, Znaky → Katakana) je blízko konce stránky a nejde doscrollovat až nahoru | Přijatelné: nadpis je ve viewportu a není pod `.tabs`; nedoplňuje se umělé místo na konec stránky |
| Šířka těsně kolem 820 px (819 / 820 px) | Pod 820 px mobilní varianta (lišta dole, bez čísel), od 820 px desktopová; žádný mezistav s překryvem |
| Záložky v `.tabs` se nevejdou a lišta je vyšší / scrolluje (náhradní písmo) | Nadpis po odskoku stále není schovaný; ověřit i s vypnutými přibalenými písmy, pokud to jde bez úpravy kódu |
| Zvětšené písmo prohlížeče (zoom 125 %, 150 %) | Kritéria odskoku a čísla platí i tak (`rem` se škáluje s lištou) |
| Velmi dlouhý význam se zalomí do 3+ řádků | Číslo nepřekrývá žádný řádek, tlačítko se zvětší a mřížka 2 × 2 zůstane |
| Tmavý motiv přepnutý během otevřeného Kvízu / otočené kartičky | Barvy se přepnou hned, bez reloadu |
| Fokus z klávesnice na možnosti Kvízu | Focus ring je vidět a číslo ho nezakrývá |

## Mimo rozsah

- Změny chování (`app.js`): jiná logika odskoku, hash v URL, nové zkratky.
- Změny obsahu (`data.js`), zkracování dlouhých významů, změny textů (`i18n.js`).
- Nové rychlé odkazy v dalších panelech, úpravy ostatních částí UX kola (U4–U8 z backlogu).
- Automatizované vizuální (screenshot) testy.

## Předpoklady

- PŘEDPOKLAD: Prvky z commitu 7db4286 odpovídají současnému stavu `style.css` a `index.html`
  (pozdější commity měnily texty a klávesové zkratky, ne tyhle styly). Analytik neměl
  k dispozici `git show`, kontrola vychází z aktuálního kódu.
- PŘEDPOKLAD: Čitelnost se měří podle WCAG 2.1 AA: text (číslo, odkaz) ≥ 4,5 : 1, ikona a
  rámeček ovládacího prvku ≥ 3 : 1. Průhledné barvy (`rgba` v pruhu) se počítají po smíchání
  s podkladem.
- PŘEDPOKLAD: Kontroluje se v Chromiu v Browser panelu (`hiragana-app`, port 8732); jiné
  prohlížeče se neověřují.
- PŘEDPOKLAD: „Nejdelší odpověď v Kvízu“ = nejdelší `cardMeaning` mezi `VOCAB_PAIRS` v daném
  jazyce UI (směr znak → význam); vyhledá se v `data.js` grepem/skriptem, ne ručně. Kana
  odpovědi jsou krátké a slouží jen jako kontrola, že se střed nerozbil.
- PŘEDPOKLAD: Přípustná oprava čísla je např. větší vnitřní odsazení tlačítka od 820 px nebo
  posun čísla; konkrétní řešení volí implementace, jen v CSS.
- PŘEDPOKLAD: Pro vynucení konkrétní dlouhé odpovědi při kontrole se smí dočasně použít
  konzole prohlížeče nebo upravené `localStorage` v náhledu; nic z toho se necommituje a
  pokrok na portu 8732 se nakonec vrátí do původního stavu (nebo se použije záložní port).
- PŘEDPOKLAD: Horní mez mezery po odskoku 2rem je vkus analytika (současná rezerva je zhruba
  1,25rem nad ~3rem lišty); pokud lišta naměří jinak, upraví se hodnota `scroll-margin-top`.

## Otevřené otázky

- Žádné blokující. (Pokud by oprava čísla v Kvízu vyžadovala změnu markupu z `app.js`, např.
  číslo jako samostatný prvek místo `::after`, je to mimo tento rozsah a vrátí se Martinovi
  jako návrh.)
