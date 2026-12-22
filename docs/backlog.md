# Backlog

<!--
Nový úkol = nadpis a pod ním věta, co chceš. Nic dalšího nevyplňuješ. Například:

## Tmavý režim
Přidat přepínač tmavého režimu do nastavení.

Pořadí shora dolů = pořadí zpracování. Spouští se /koordinator v nadřazené složce projektů
(nejdřív /koordinator --plan ukáže, co by se spustilo).
Nadpis je identita úkolu: přejmenovaný nadpis = nový úkol.

Řádky "> klíč: hodnota" hned pod nadpisem doplňuje koordinátor (stav, důvod, commit).
Stavy: nový (bez řádku stav), rozpracováno, hotovo, hotovo s výhradami, čeká na Martina, odloženo.
Ručně:
- "> stav: odloženo" = přeskočit; "> stav: nový" = spustit znovu.
- Odpověď na čekající úkol: přidej pod nadpis řádek "> odpověď: <text>" (stav přepisovat nemusíš).
- Schválení: u řádku "> schválit: <kategorie> …" přepiš "schválit" na "schváleno".
Odpověď ani schválení nepiš do textu úkolu – musí být v řádcích hned pod nadpisem.

Úkol, který čeká na schválení, vypadá třeba takto:

## Export výdajů do CSV
> stav: čeká na Martina
> kategorie: uložená data
> důvod: Export přidá nový klíč do localStorage.
> co udělat: Schválit nový klíč, nebo napsat jiné řešení.
> schválit: uložená data (přepiš „schválit“ na „schváleno“)
Tlačítko, které stáhne výdaje za měsíc jako CSV.

Formát: README claude-framework, sekce Backlog.
-->

## Vylepšení stávajícího UX/UI
> stav: hotovo s výhradami · 2026-12-08 16:54
> soubory: CLAUDE.md, app.js, docs/design/vylepseni-ux-ui.md, docs/specs/vylepseni-ux-ui.md, i18n.js, index.html, style.css, tests/flashcard-review-flow.test.js, tests/keyboard-listener.test.js, tests/keyboard-shortcuts.test.js, tests/ui-copy.test.js, tests/ux-ui-markup.test.js
> commit: 7db4286
> větev: main
> změna: Klávesové zkratky v Kartičkách a Kvízu, rychlé odkazy v Gramatice a Znacích, 🔊 na zadní straně kartičky, sbalitelná pravidla v Pokroku a stručnější nápovědy.
> testy: node --test: 218/218 prošlo
> vyzkoušet: Kartičky na desktopu: mezerník otočí kartu, šipky ←/→ ohodnotí; Kvíz: klávesy 1–4. Gramatika: odkazy nahoře skočí na sekci; Pokrok: rozbal „Jak se počítá“.
> předpoklady: Zkratky = vylepšení ovládání, ne nová funkce; ← = ✗, → = ✓; výzvy „Klepni“ i na desktopu; místo ⓘ sbalitelný <details>; ?v=/CACHE_NAME se nezvedají (už zvednuté v nepushnutých commitech).
> výhrady: Vizuálně neověřeno v Browser panelu (tmavý motiv, scroll-margin-top 4,25 rem na desktopu, číslo v rohu možnosti Kvízu u dlouhých odpovědí). Po kliku myší na záložku zůstává fokus na .tab-btn, první mezerník pak kartu neotočí. Šipky hodnotí i s fokusem na jiném tlačítku. notice.review stále nezmiňuje „Už znám“. EN „I know it“ je stejné u fc.know i wod.known.
> architekt: navrhl; Z1 (mezerník nikdy nehodnotí) doplněno podle user-advocate
Projít stávající obrazovky a vylepšit UX a UI: srozumitelnost, rozvržení, texty, ovládání. Čistě vylepšení existujícího – žádné nové funkce a beze změny uložených dat.

## Opravy klávesových zkratek v Kartičkách
> stav: hotovo s výhradami · 2026-12-08 18:07
> soubory: CLAUDE.md, app.js, docs/design/zkratky-karticky-fokus.md, docs/specs/zkratky-karticky-fokus.md, tests/keyboard-listener.test.js, tests/keyboard-shortcuts.test.js
> commit: 1ee6751
> větev: main
> změna: Mezerník/Enter na záložce Kartičky otočí kartu místo přestavění balíčku a šipky nehodnotí, když je fokus na jiném tlačítku.
> testy: node --test: 229/229 prošlo; ručně v Browser panelu: klik na záložku + mezerník otočí, šipka na přepínači režimu nehodnotí, šipka po otočení hodnotí, prázdný stav se nepřestaví
> vyzkoušet: Klikni myší na Kartičky a stiskni mezerník – karta se otočí; pak → ohodnotí. Klikni na Všechny karty a stiskni → – nic se neohodnotí.
> předpoklady: Přepínače režimu Opakování/Všechny karty a 🔊 na kartě jsou 'jiné tlačítko' (mezerník nativně, šipky nehodnotí); po stisku na záložce fokus zmizí (blur).
> výhrady: User-advocate: 🔊 na kartě a přepínač režimu by chtěl brát jako součást karty (šipka po kliku na 🔊 nehodnotí; mezerník po kliku na přepínač režimu přestaví balíček a vynuluje shrnutí) – stačí přidat selektor do deckTab. Opakovaný klik myší na otevřenou záložku dál maže shrnutí sezení. Reviewer: v prázdném stavu Enter na odkazu ve skrytém panelu se nespolkne (dřívější chování). Firefox (aktivace na keyup) ručně neověřen.
> architekt: návrh docs/design/zkratky-karticky-fokus.md: nový druh cíle deckTab + blur, cache-busting nezvednut (už zvednut v nepushnutých commitech)
Po kliknutí myší na záložku má první mezerník kartu otočit (teď zůstane fokus na tlačítku záložky). Šipky ←/→ mají kartu hodnotit jen tehdy, když fokus není na jiném tlačítku.

## Texty po UX kole
> stav: hotovo s výhradami · 2026-12-08 18:10
> soubory: CLAUDE.md, docs/specs/texty-po-ux-kole.md, i18n.js, index.html, tests/texty-po-ux-kole.test.js, tests/uz-znam.test.js
> commit: 95b8ee2
> větev: main
> změna: Nápověda k opakování zmiňuje i „Už znám“ a anglické tlačítko ve Slově dne je „Already known“ (v Kartičkách zůstává „✓ I know it“).
> testy: node --test: 233/233 prošlo (nový tests/texty-po-ux-kole.test.js); ručně v Browser panelu: „Already known“ na 360 px na jeden řádek
> vyzkoušet: Přepni na EN a otevři Slovo dne – tlačítko je „Already known“. Nápověda k opakování (CS i EN) zmiňuje „Už znám“/„Already known“.
> předpoklady: V EN se mění jen wod.known („Already known“), fc.know zůstává „✓ I know it“; kdo upozornění už zavřel, nové znění znovu neuvidí; spolu s wod.known upraveny EN prog.rules a prog.reviewHint.
> výhrady: User-advocate: „obsahuje“ v nápovědě slibuje, že slovo z „Už znám“ je v opakování hned vidět, ačkoli přijde až později. Reviewer: tlačítko .wod-known-btn se nezužuje (flex 0 0 auto) – s velmi dlouhým slovem na 360 px v EN může hlavička přetéct (s 犬 se vejde). Cache-busting nezvednut (už zvednut v nepushnutých commitech).
> architekt: přeskočen: jen hodnoty UI textů v i18n.js a fallback v index.html, bez dat a závislostí
Nápověda k opakování (notice.review) má zmínit i „Už znám“. Anglické texty fc.know a wod.known rozlišit, ať nejsou obě „I know it“.

## Vizuální kontrola UX kola v prohlížeči
> stav: hotovo s výhradami · 2026-12-08 18:13
> soubory: CLAUDE.md, docs/specs/vizualni-kontrola-ux-kola.md, style.css, tests/ux-ui-markup.test.js
> commit: a412352
> větev: main
> změna: Vizuální kontrola UX kola: odskok na sekce, tmavý motiv a kontrasty bez nálezu; možnosti Kvízu mají od 820 px boční odsazení 1.25rem, takže dlouhá odpověď nenaráží do čísla v rohu.
> testy: node --test: 234/234 prošlo (nový test v tests/ux-ui-markup.test.js); ručně v Browser panelu 1280 a 820 px, světlý i tmavý motiv: odskok sekce 21 px pod lištou (Gramatika, Znaky), kontrast odkazů 14:1, čísla 4,9–7,1:1, po opravě text od 20 px a číslo do 15 px
> vyzkoušet: Na šířce ≥ 820 px spusť Kvíz → Slovíčka → Slovo → význam a podívej se, že číslo v rohu možnosti nenaráží do dlouhé odpovědi.
> předpoklady: Kontrola jen v Chromiu (Browser panel), kontrast podle WCAG AA; zoom 125/150 % a Safari neověřeny; furigana ve směru Význam → slovo ověřena jen výpočtem (stejný levý okraj).
> výhrady: Reviewer: test hlídá padding ≥ 1.2rem natvrdo, ne vůči poloze čísla (left v ::after); nejdelší významy se na 820 px zalomí o řádek dřív. Poslední sekce Počítadla nejde doscrollovat k horní liště (konec stránky) – očekávané.
> architekt: přeskočen: jedno CSS pravidlo ve style.css, bez dat a závislostí; user-advocate přeskočen (jen odsazení bez změny chování)
Projít v prohlížeči změny z commitu 7db4286: tmavý motiv, odskok na sekci z rychlých odkazů na desktopu, číslo v rohu možnosti Kvízu u dlouhých odpovědí. Opravit, co nesedí.

## Zkratky v Kartičkách: 🔊 a přepínač režimu jako součást karty
> stav: hotovo s výhradami · 2026-12-10 18:58
> soubory: CLAUDE.md, app.js, docs/design/karticky-zkratky-soucast-karty.md, docs/specs/karticky-zkratky-soucast-karty.md, tests/flashcard-review-flow.test.js, tests/keyboard-listener.test.js, tests/keyboard-shortcuts.test.js, tests/tab-navigation-dom.test.js
> commit: 2d8452e
> větev: main
> změna: Šipky hodnotí i s fokusem na 🔊 a aktivním čipu, mezerník na aktivním čipu otočí kartu a opakovaný klik na záložku Kartičky nebo aktivní čip nemaže shrnutí sezení.
> testy: node --test: 249/249 prošlo; Browser panel: 🔊+šipky, mezerník na aktivním čipu, opakovaný klik na záložku ověřeny
> vyzkoušet: V Opakování otoč kartu, klikni na 🔊 a zmáčkni →: karta se ohodnotí. Ohodnoť pár karet a klikni znovu na záložku Kartičky: počítadlo i shrnutí zůstanou.
> předpoklady: Mezerník/Enter na 🔊 dál přehraje slovo; na neaktivním čipu režimu šipky nehodnotí a mezerník přepne režim (rozhodnutí po user-advocate); opakovaný klik nedoplní nově dozrálé karty do rozpracované dávky.
> výhrady: Sezení se dál tiše vynuluje tapem na neaktivní čip, odchodem z panelu a přepnutím jazyka (user-advocate chce vědomé rozhodnutí); refreshDueCount se při opakovaném kliku volá dvakrát; keyTargetKind čte třídu active, handler proměnnou flashcardMode.
> architekt: návrh docs/design/karticky-zkratky-soucast-karty.md, odchylka: otherMode šipky nehodnotí
Po kliknutí na 🔊 na kartě mají šipky dál hodnotit. Mezerník po kliknutí na přepínač Opakování/Všechny karty nemá přestavět balíček a vynulovat shrnutí sezení. Opakovaný klik myší na otevřenou záložku Kartičky nemá mazat shrnutí sezení.

## Texty a rozvržení po kole 2
> stav: hotovo s výhradami · 2026-12-10 19:03
> soubory: docs/design/texty-rozvrzeni-kolo-2.md, docs/specs/texty-rozvrzeni-kolo-2.md, i18n.js, index.html, style.css, tests/texty-po-ux-kole.test.js
> commit: 8496d88
> větev: main
> změna: Nápověda k opakování už neslibuje, že slovo z „Už znám“ je v opakování hned, a tlačítko „Už znám“ ve Slově dne na úzkém displeji spadne na vlastní řádek místo přetečení hlavičky.
> testy: node --test: 249/249 prošlo; Browser panel 360 px CS/EN se slovy ごめんなさい, 携帯電話, 郵便局, レストラン, 犬: tlačítko vedle 🔊 v hlavičce, bez vodorovného posunu; 280 px: tlačítko na vlastním řádku uvnitř pruhu
> vyzkoušet: Na mobilu (nebo v DevTools na 360 px) otevři Slovo dne v EN: Already known je celé uvnitř pruhu. Nápovědu uvidíš jen s vymazaným hiragana-review-notice.
> předpoklady: Text uvádí „za několik dní“ místo přesných 7 dní (přesný termín ukazuje poznámka po kliknutí); znění upravené podle user-advocate (postupně, slovo označené „Už znám“, EN věta začíná Only words); kdo upozornění už zavřel, nové znění neuvidí.
> výhrady: Když tlačítko spadne pod 🔊, nemá svislou mezeru (gap 0 v řádcích); min-width: 0 na potomcích .wod-head by budoucí extrémně dlouhé nezalomitelné slovo nechalo vytéct přes vnitřní okraj pruhu místo roztažení.
> architekt: návrh docs/design/texty-rozvrzeni-kolo-2.md
Nápověda k opakování nemá slibovat, že slovo z „Už znám“ je v opakování hned (přijde až později). Tlačítko „Already known“ ve Slově dne nemá na 360 px s dlouhým slovem přetéct hlavičku.

## Shrnutí sezení v Kartičkách se nemá tiše ztratit
> stav: hotovo s výhradami · 2026-12-10 23:47
> soubory: CLAUDE.md, app.js, docs/design/karticky-shrnuti-sezeni.md, docs/specs/karticky-shrnuti-sezeni.md, tests/flashcard-review-flow.test.js, tests/review-session.test.js, tests/review-summary.test.js, tests/tab-navigation-dom.test.js
> commit: 057e044
> větev: main
> změna: Rozpracované sezení opakování (bez zobrazeného shrnutí, týž místní den) při odchodu z Kartiček, přepnutí čipu režimu i přepnutí jazyka pokračuje; uzavřené sezení začne znovu; přes přepnutí jazyka ho nese dočasný klíč hiragana-review-session v sessionStorage.
> testy: node --test: 274/274 prošlo
> vyzkoušet: V Kartičkách → Opakování ohodnoť 1–2 karty, přejdi na Slovo dne (nebo přepni CS/EN) a vrať se; po dohodnocení shrnutí sečte celé sezení. F5 sezení zahodí. V náhledu odregistruj service worker (verze se nezvedaly).
> předpoklady: Varianta 'ať se neztratí' bez dialogu a nového UI textu; sezení končí zobrazením shrnutí; platí jen pro místní den vzniku; Všechny karty sezení jen pozastaví; po přepnutí jazyka se Kartičky otevřou v režimu Opakování; běžný reload a zavření appky sezení dál zahodí.
> výhrady: User-advocate: nepozná, zda sezení pokračuje nebo začalo znovu (chybí náznak/od kdy se počítá); ranní a večerní opakování se slije do jednoho shrnutí; slovo dané ✗ a později ✓ zůstává v 'Ještě neumíš'; na mobilu se sezení po ukončení PWA stejně ztratí. Reviewer: zalomit dlouhý řádek v CLAUDE.md u odrážky Opakování; uzavřené sezení přenesené přes jazyk po půlnoci ukáže včerejší shrnutí. Ruční ověření v prohlížeči neproběhlo.
> architekt: návrh docs/design/karticky-shrnuti-sezeni.md
Sezení se teď vynuluje bez varování tapem na neaktivní čip režimu, odchodem z panelu a přepnutím jazyka. Ať o ztrátě rozpracovaného sezení rozhoduješ vědomě (nebo ať se neztratí).

## Drobnosti po kole 3
> stav: hotovo s výhradami · 2026-12-10 23:56
> soubory: CLAUDE.md, app.js, docs/design/drobnosti-po-kole-3.md, docs/specs/drobnosti-po-kole-3.md, style.css, tests/flashcard-review-flow.test.js, tests/keyboard-listener.test.js, tests/keyboard-shortcuts.test.js, tests/tab-navigation-dom.test.js
> commit: 1ca8110
> větev: main
> změna: Tlačítko Už znám má pod 🔊 mezeru 0,6rem, když se zalomí; opakovaný klik na Kartičky / aktivní čip volá refreshDueCount jen jednou; klávesové zkratky poznají aktivní čip podle flashcardMode místo třídy .chip.active.
> testy: node --test: 281/281 prošlo; v Browser panelu (EN, zalomené tlačítko) mezera 9,6 px, na 360 px jeden řádek a odstup 1rem beze změny
> vyzkoušet: Na úzkém telefonu (nebo okně ~280 px, EN) otevři Slovo dne: Already known je pod 🔊 s mezerou. V Kartičkách mezerník na aktivním čipu otočí kartu, na neaktivním přepne režim.
> předpoklady: Mezera 0,6rem; zdrojem pravdy o režimu je flashcardMode; ?v= a CACHE_NAME se zvednou až před pushem.
> výhrady: Reviewer: součet 0,4rem + 0,6rem hlídají jen komentáře v style.css; pojistkový test ve flashcard-review-flow je regexem navázaný na formátování buildFlashcardDeck. AC17 (mezerník/šipky na čipech) ručně neověřeno, jen testy. User-advocate mimo rozsah: Už znám nejde vrátit při omylu.
> architekt: návrh docs/design/drobnosti-po-kole-3.md
Tlačítko „Už znám“ ve Slově dne ať má pod 🔊 svislou mezeru, když spadne na vlastní řádek. Úklid v Kartičkách: refreshDueCount se při opakovaném kliku nevolá dvakrát a zkratky čtou režim z jednoho místa.
## Sezení opakování: je vidět, že pokračuje
> stav: hotovo s výhradami · 2026-12-19 20:40
> soubory: CLAUDE.md, app.js, docs/design/sezeni-opakovani-pokracuje.md, docs/specs/sezeni-opakovani-pokracuje.md, i18n.js, index.html, style.css, tests/flashcard-review-flow.test.js, tests/review-session.test.js, tests/review-summary.test.js
> commit: a69ded5
> větev: main
> změna: V Opakování je řádek „Sezení od H:MM“, slovo opravené ✓ zmizí z „Ještě neumíš“ a uzavřené sezení z předchozího dne se po přepnutí jazyka neobnoví.
> testy: node --test: 300/300 pass
> vyzkoušet: Kartičky → Opakování: ohodnoť kartu ✗ a pak jiné ✓, nahoře se objeví „Sezení od H:MM“; dej ✗ a později stejnému slovu ✓ a ve shrnutí slovo v „Ještě neumíš“ chybí.
> předpoklady: Řádek ukazuje jen čas začátku (24h H:MM, bez data), objeví se po prvním hodnocení; nové sezení se pozná chybějícím řádkem. Opravené slovo zůstává v počtu ✗. sessionStorage hiragana-review-session zůstává v:1 s volitelným polem started, starý tvar se čte.
> výhrady: User-advocate: po opravě ✗→✓ ukazuje shrnutí např. 1 ✗, ale „Ještě neumíš“ je prázdné – zvážit poznámku nebo seznam „Opraveno“. Ranní nedokončené sezení pokračuje až do večera (řádek to jen ukáže). Do 420 px je pod počítadlem trvale rezervovaný druhý řádek; nevykresleno na 421–460 px a se zvětšeným písmem, tam by karta mohla poskočit. Browser panel nebyl k dispozici, UI ověřeno v headless Edge nad kopií.
> architekt: plán docs/design/sezeni-opakovani-pokracuje.md; odchylka: media query do 420 px s rezervovaným řádkem
Ať je v Kartičkách poznat, jestli sezení opakování pokračuje, nebo začalo znovu (třeba „od 8:15“). Slovo dané ✗ a později ✓ ať zmizí z „Ještě neumíš“. Uzavřené sezení přenesené přes přepnutí jazyka po půlnoci nemá ukázat včerejší shrnutí.

## Už znám jde vrátit
> stav: hotovo s výhradami · 2026-12-20 01:27
> soubory: CLAUDE.md, app.js, docs/design/uz-znam-vratit.md, docs/specs/uz-znam-vratit.md, i18n.js, index.html, style.css, tests/flashcard-review-flow.test.js, tests/keyboard-shortcuts.test.js, tests/undo.test.js, tests/uz-znam.test.js, tests/wod-undo-flow.test.js
> commit: fda5134
> větev: main
> změna: Po „Už znám“ ve Slově dne a po hodnocení ✓/✗ v Kartičkách je tlačítko „Vrátit“, které obnoví předchozí stav SRS, statistik, aktivity, sezení i zobrazení.
> testy: node --test: 340/340 pass
> vyzkoušet: Slovo dne: klikni „Už znám“, pak „Vrátit“ – vrátí se stejné slovo a v Kartičkách nepřibude k opakování. Kartičky: ohodnoť kartu ✓ nebo ✗ a klikni „Vrátit“ v řádku pod kartou – karta je zpět otočená.
> předpoklady: V Kartičkách tlačítko „Už znám“ není, proto se vrací poslední hodnocení ✓ i ✗. Vrátit jde jen poslední krok, bez časového limitu, snímek jen v paměti (zmizí po další akci, odchodu z panelu, přepnutí režimu, reloadu nebo přepnutí jazyka). Popisek CS „Vrátit“, EN „Undo“. Vrácení ruší starší rozhodnutí ze specs uz-znam.md a vylepseni-ux-ui.md, že se Už znám nevrací.
> výhrady: Klávesová zkratka pro Vrátit není (user-advocate ji chtěl). V Kartičkách se „Vrátit“ objeví vedle hlášky „… vrátí se za …“, slova se můžou plést. Když se data mezitím změnila jinde, Vrátit tiše zmizí bez vysvětlení. Řádek pod kartou má teď stálou výšku 44 px, řada Předchozí/Zamíchat/Další je o ~1 rem níž; na ~320 px s dlouhou hláškou může zbýt malý skok. Chybějící klíč localStorage může po vrácení zůstat jako {} (neškodné). Fokus po vrácení klávesnicí padne na body. Browser panel nebyl k dispozici, UI ověřeno v headless Edge nad kopií.
> architekt: plán docs/design/uz-znam-vratit.md; odchylky: .undo-btn ve stylu chip, ve Slově dne na vlastním řádku, #srsHint se stálou výškou
Klik na „Už znám“ omylem teď nejde vrátit. Ať jde krok hned vrátit (třeba Vrátit v toastu), v Kartičkách i ve Slově dne.
## Shrnutí sezení po opravě ✗→✓
> stav: hotovo s výhradami · 2026-12-20 17:18
> soubory: CLAUDE.md, app.js, docs/design/shrnuti-opravena-slova.md, docs/specs/shrnuti-opravena-slova.md, i18n.js, index.html, style.css, tests/flashcard-review-flow.test.js, tests/review-session.test.js, tests/review-summary.test.js
> commit: 654d2eb
> větev: main
> změna: Shrnutí sezení Opakování ukazuje řádek Opraveno: se slovy, která dostala ✗ a pak ✓, takže každé ✗ ve shrnutí patří k viditelnému slovu; přežije i přepnutí jazyka.
> testy: node --test: 367/367 prošlo
> vyzkoušet: V Kartičkách → Opakování ohodnoť slovo ✗, po Další dávce ho ohodnoť ✓; shrnutí ukáže Opraveno: <slovo> a prázdné Ještě neumíš se skryje. Přepni na EN – řádek zní Corrected:.
> předpoklady: Rozhoduje poslední hodnocení slova v sezení; řádek Opraveno je pod Ještě neumíš a prázdný se skryje; řazení podle okamžiku opravy. sessionStorage hiragana-review-session zůstává v:1 s nepovinným polem fixed (stejně jako dřív started), localStorage ani záloha se nemění.
> výhrady: User-advocate: slovo spletené víckrát (✗✓✗✓) dál dává 2 ✗ u jednoho slova – chtěl by u slova počet chyb (2×); Hotovo N počítá hodnocení, ne slova; Opraveno může být dvojznačné (návrh Napodruhé:). UI neověřeno v prohlížeči (vzhled, mezera přes :has, zalamování do 420 px), chování kryjí tokové testy.
Po opravě slova ✗→✓ ukazuje shrnutí třeba „1 ✗“, ale „Ještě neumíš“ je prázdné. Ať shrnutí sedí (např. „Opraveno: …“).

## Vrátit: zkratka a srozumitelnost
> stav: hotovo s výhradami · 2026-12-20 17:36
> soubory: CLAUDE.md, app.js, docs/design/vratit-zkratka-srozumitelnost.md, docs/specs/vratit-zkratka-srozumitelnost.md, i18n.js, index.html, style.css, tests/flashcard-review-flow.test.js, tests/keyboard-listener.test.js, tests/keyboard-shortcuts.test.js, tests/texty-po-ux-kole.test.js, tests/ux-ui-markup.test.js, tests/uz-znam.test.js, tests/vratit-fokus-cil.test.js, tests/wod-undo-flow.test.js
> commit: 280b0da
> větev: main
> změna: Vrátit má zkratku Ctrl/⌘+Z v Kartičkách i Slově dne, fokus po vrácení zůstává na kartě / slově, hláška po ✗ zní „příští opakování za …“ a odmítnuté vrácení řekne „Nejde vrátit, slovo se mezitím změnilo. Platí aktuální stav.“
> testy: node --test: 392/392 prošlo; Browser panel (syntetická data): Ctrl+Z i na QWERTZ vrací ve Slově dne i v Kartičkách, fokus na .wod-word / #flashcard
> vyzkoušet: V Kartičkách ohodnoť kartu ✗ (hláška „příští opakování za 10 min“) a stiskni Ctrl+Z – karta se vrátí otočená a šipky ji hned hodnotí. Ve Slově dne klikni Už znám a stiskni Ctrl+Z.
> předpoklady: Zkratka platí v Kartičkách i ve Slově dne a jen s viditelným Vrátit; tlačítko se nepřejmenovává, mění se hláška po ✗; hláška při odmítnutí bez časového limitu, zmizí s další akcí. Backspace jako druhá zkratka vypuštěn (po user-advocate: leží vedle Enteru, hrozí nechtěné vrácení) – lze doplnit.
> výhrady: User-advocate: po vrácení klávesou chybí krátké potvrzení (např. Vráceno: 犬); zkratka není vidět v UI (jen aria-keyshortcuts, žádný title). Hláška o odmítnutí ve Slově dne má zelenou výplň .wod-known-note a může působit jako potvrzení. Rámeček :focus-visible na kartě a .wod-word v obou motivech vizuálně neověřen.
> architekt: návrh docs/design/vratit-zkratka-srozumitelnost.md
„Vrátit“ ať má klávesovou zkratku a fokus po vrácení ať zůstane na kartě. V Kartičkách se „Vrátit“ plete s hláškou „vrátí se za …“ – rozlišit. Když Vrátit zmizí, protože se data mezitím změnila, ať to krátce řekne.
## Vrátit: potvrzení a viditelná zkratka
> stav: hotovo s výhradami · 2026-12-21 13:31
> soubory: CLAUDE.md, app.js, docs/design/vratit-potvrzeni-zkratka.md, docs/specs/vratit-potvrzeni-zkratka.md, i18n.js, index.html, style.css, tests/flashcard-review-flow.test.js, tests/texty-po-ux-kole.test.js, tests/undo.test.js, tests/ux-ui-markup.test.js, tests/wod-undo-flow.test.js
> commit: a6a7513
> větev: main
> změna: Po vrácení se ukáže „Vráceno: slovo“ (Kartičky i Slovo dne), tlačítko Vrátit na počítači ukazuje Ctrl+Z (na Macu ⌘Z) a odmítnuté vrácení ve Slově dne je neutrální s okrajem místo zelené.
> testy: node --test: 405 prošlo, 0 selhalo; prohlížeč 320/375/1280 px: bez posunu; rámeček fokusu v obou motivech celý, kontrast nejméně 7:1, neopravoval se
> vyzkoušet: Kartičky → Všechny karty: otoč kartu, dej ✗ a pak Ctrl+Z. Ve Slově dne dej Už znám, chvilku počkej a dej Vrátit.
> předpoklady: „Krátce“ = do další akce, bez časovače; „na počítači“ = okno od 820 px s myší; potvrzení uvádí jen slovo, ne vrácené ✓/✗; po vrácení ve Slově dne se stránka odroluje nahoru
> výhrady: User-advocate by „Vráceno“ ve Slově dne chtěl neutrální místo zelené (zůstalo zelené, aby se lišilo od odmítnutí) a vadí mu, že samo nezmizí; Ctrl+Z ve Slově dne prvních 0,7 s po Už znám nereaguje (dosavadní ochrana proti dvojkliku); oznámení čtečkou a popisek na Macu nejsou vyzkoušené naživo; před pushem zvednout ?v= a CACHE_NAME
Po vrácení ať se krátce ukáže, co se vrátilo (třeba „Vráceno: 犬“). Zkratka Ctrl+Z ať je na počítači někde vidět. Hláška, že vrácení nejde, ať ve Slově dne nevypadá jako potvrzení (teď je zelená). Zkontrolovat rámeček fokusu v obou motivech.

## Shrnutí sezení: počty sedí na slova
> stav: hotovo s výhradami · 2026-12-21 13:39
> soubory: CLAUDE.md, app.js, docs/design/shrnuti-pocty-slova.md, docs/specs/shrnuti-pocty-slova.md, i18n.js, index.html, style.css, tests/flashcard-review-flow.test.js, tests/i18n.test.js, tests/review-session.test.js, tests/review-summary.test.js
> commit: dcc72ec
> větev: main
> změna: Shrnutí sezení píše „Hotovo, 6 odpovědí: 1 ✓ · 5 ✗“ a slovo spletené aspoň dvakrát má u sebe počet chyb („猫 kočka 2 ✗“), součet chyb slov sedí na ✗ nahoře.
> testy: node --test: 420 prošlo, 0 selhalo; prohlížeč 320/375/1280 px s 20 dlouhými slovy: nic nepřetéká, počet se od významu neodtrhne; ověřen i Vrátit, Další dávka a přepnutí jazyka
> vyzkoušet: Kartičky → Opakování: dej slovu ✗, po 10 minutách přes Další dávku znovu ✗. Ve shrnutí bude u slova 2 ✗.
> předpoklady: Číslo se ukazuje až od 2 chyb, slovo bez čísla = jedna chyba; opravená slova ukazují všechny své chyby; počet různých slov se nepřidává; počet je bez závorek, protože řada významů závorkou končí
> výhrady: Na 320 px se dlouhý souhrn (100 a více odpovědí) zalomí na dva řádky; čtení čtečkou není vyzkoušené naživo; sezení uložené starou verzí přes přepnutí jazyka nemusí počty ukázat; před pushem zvednout ?v= a CACHE_NAME
Slovo spletené víckrát dá ve shrnutí 2 ✗, ale ukáže se jednou – ať je u něj vidět počet chyb. „Hotovo N“ počítá hodnocení, ne slova – ať je jasné, co číslo znamená. Vzhled shrnutí ověřit v prohlížeči i na úzkém displeji.
## Vrátit ve Slově dne: zkratka hned a potvrzení, které zmizí
> stav: hotovo s výhradami · 2026-12-22 20:56
> soubory: CLAUDE.md, app.js, docs/design/vratit-zkratka-hned.md, docs/specs/vratit-zkratka-hned.md, style.css, tests/flashcard-review-flow.test.js, tests/keyboard-listener.test.js, tests/ux-ui-markup.test.js, tests/uz-znam.test.js, tests/wod-undo-flow.test.js
> commit: 6ad4806
> větev: main
> změna: Vrátit ve Slově dne funguje z klávesnice hned po „Už znám“ (myš a dotyk mají ochranu 0,7 s dál) a „Vráceno: …“ po 4 s samo zmizí bez posunu stránky; odmítnutí zůstává vidět.
> testy: node --test: 435/435 prošlo; v prohlížeči změřeno na 320, 375 a 1280 px
> vyzkoušet: Slovo dne → „Už znám“ a hned Ctrl+Z: slovo se vrátí okamžitě, „Vráceno: …“ po 4 s zmizí a slovo zůstane na místě. Totéž zmizení v Kartičkách po ✓/✗ a Ctrl+Z.
> předpoklady: „Po chvíli“ = 4 s; Enter a mezerník na tlačítku Vrátit se berou jako klávesnice, tedy bez ochrany; ostatní akce mají ochranu i z klávesnice; hláška zmizí naráz, bez zeslábnutí
> výhrady: Po zmizení hlášky zůstane ve Slově dne nad slovem prázdné místo do dalšího překreslení. Když se vrací po půlnoci a na obrazovce je jiné slovo, hláška zmizí také po 4 s. Čtečka obrazovky, podržený Enter a skutečný dotyk nevyzkoušené naživo. Před pushem zvednout ?v= a CACHE_NAME.
> architekt: návrh docs/design/vratit-zkratka-hned.md
Ctrl+Z ve Slově dne prvních 0,7 s po „Už znám“ nereaguje – ať funguje hned, ochrana proti dvojkliku ať zůstane u myši a dotyku. „Vráceno: …“ ať po chvíli samo zmizí (v Kartičkách i ve Slově dne) bez posunu stránky a ať se dá dál odlišit od hlášky, že vrácení nejde. Pokrýt testy.

## Sezení opakování: dlouhá pauza a zvětšené písmo
> stav: hotovo s výhradami · 2026-12-22 21:10
> soubory: CLAUDE.md, app.js, docs/design/sezeni-dlouha-pauza.md, docs/specs/sezeni-dlouha-pauza.md, index.html, style.css, tests/flashcard-review-flow.test.js, tests/review-session.test.js, tests/ux-ui-markup.test.js
> commit: 0a302d9
> větev: main
> změna: Po 2 hodinách bez hodnocení začne v Opakování nové sezení (postup slov se nemění) a řádek „Sezení od H:MM“ má místo rezervované předem na každé šířce i se zvětšeným písmem.
> testy: node --test: 456/456 prošlo; v prohlížeči změřeno 13 šířek 320–1280 px × písmo 100/125/150/200 % × CS/EN: karta ani ✗/✓ se nepohnou
> vyzkoušet: Kartičky → Opakování: ohodnoť pár karet, vrať se za víc než 2 hodiny a ohodnoť další – „Sezení od“ ukáže nový čas a shrnutí počítá jen nové odpovědi. Posun karty: zvětši písmo v prohlížeči a ohodnoť první kartu.
> předpoklady: Dlouhá pauza = 2 hodiny od posledního ✓/✗ v Opakování (nebo jeho vrácení či přepnutí jazyka); otočení karty ani jiný panel se jako aktivita nepočítají; rozdělaná karta zůstane, zmizí jen řádek „Sezení od“; zobrazené shrnutí samo nezmizí
> výhrady: Vrátit ze shrnutí po pauze vrátí slovo správně, ale ranní shrnutí se seznamem chybných slov zmizí. Přepnutí jazyka po pauze zahodí i zobrazené shrnutí. Při opětovném kliknutí na otevřenou záložku zmizí starý řádek „Sezení od“ až do minuty. Do 479 px (a s velkým písmem i výš) je nad kartou předem volný řádek. Před pushem zvednout ?v= a CACHE_NAME.
> architekt: návrh docs/design/sezeni-dlouha-pauza.md
Ranní nedokončené sezení opakování pokračuje až do večera, takže shrnutí míchá dvě různá učení. Ať po dlouhé pauze začne nové sezení (délku pauzy navrhnout a zapsat do předpokladů) a uložený postup slov se nezmění. Řádek „Sezení od H:MM“ ať neposouvá kartu ani na šířce 421–460 px a se zvětšeným písmem. Ověřit v prohlížeči, pokrýt testy.
## Shrnutí opakování se po pauze neztratí
> stav: hotovo s výhradami · 2026-12-22 21:25
> soubory: CLAUDE.md, app.js, docs/design/shrnuti-po-pauze-zustane.md, docs/specs/shrnuti-po-pauze-zustane.md, tests/flashcard-review-flow.test.js, tests/review-session.test.js, tests/tab-navigation-dom.test.js
> commit: 040a09a
> větev: main
> změna: Zobrazené shrnutí opakování po pauze přežije Vrátit i přepnutí jazyka; karta vrácená ze shrnutí se opravuje v původním sezení a každé jiné hodnocení po pauze začne nové.
> testy: node --test: 481/481 prošlo; v prohlížeči ověřeno s posunutými hodinami (Vrátit a oprava po 3 h, dvojí přepnutí jazyka, Další dávka)
> vyzkoušet: Kartičky → Opakování: dokonči dávku, nech shrnutí na obrazovce déle než 2 hodiny, dej Vrátit a kartu ohodnoť znovu – shrnutí má stejný počet odpovědí a opravený výsledek. Přepnutí CS/EN ho nechá, Další dávka začne nové sezení.
> předpoklady: Shrnutí opouští jiný panel, druhý čip režimu, Další dávka nebo znovunačtení appky; na opravu vrácené karty jsou 2 hodiny od Vrátit; včerejší shrnutí se po přepnutí jazyka dál neukáže
> výhrady: Když systém na mobilu appku vyhodí z paměti nebo se stránka znovu načte, shrnutí zmizí. Vrátit ze shrnutí a pak odejít nebo přepnout jazyk bez ohodnocení karty ho po pauze zahodí. Po přepnutí jazyka se pauza pro Další dávku měří od začátku sezení, takže sezení delší než 2 hodiny se rozdělí i bez pauzy. Opětovné kliknutí platný řádek Sezení od neschovávalo už dřív; opraveno je, že neplatný po kliknutí zmizí hned. Shrnutí z předchozího dne nemá u času datum. Před pushem zvednout ?v= a CACHE_NAME.
> architekt: návrh docs/design/shrnuti-po-pauze-zustane.md
Když je na obrazovce shrnutí sezení a uplynou víc než 2 hodiny, „Vrátit“ i přepnutí jazyka ho zahodí i se seznamem chybných slov. Ať zobrazené shrnutí zůstane, dokud ho uživatel sám neopustí, a po Vrátit ať sedí na vrácený stav. Opětovné kliknutí na otevřenou záložku ať neschová platný řádek „Sezení od H:MM“. Další hodnocení po pauze ať dál začne nové sezení. Pokrýt testy.

## Slovo dne: po zmizení „Vráceno“ nezůstane díra
> stav: hotovo s výhradami · 2026-12-22 21:39
> soubory: CLAUDE.md, app.js, docs/design/vraceno-bez-diry.md, docs/specs/vraceno-bez-diry.md, i18n.js, index.html, style.css, tests/texty-po-ux-kole.test.js, tests/ux-ui-markup.test.js, tests/wod-undo-flow.test.js
> commit: a9284f0
> větev: main
> změna: Potvrzení „Vráceno“ se na 4 s ukáže přes řádek „Dnešní slovo · 1 / N“, nezabírá místo navíc a po zmizení nic neposune; když je na obrazovce jiné slovo, zní „Vráceno: 犬 (přijde později)“.
> testy: node --test: 484/484; prohlížeč 320, 375 a 1280 px, písmo 16 i 32 px, posun 0 px
> vyzkoušet: Slovo dne → Už znám → Vrátit: zelený pruh nahradí řádek pořadí, po 4 s zmizí a stránka se nehne.
> předpoklady: Skrýt řádek pořadí na 4 s je přijatelné; při samotném klepnutí na Vrátit se obrazovka překreslí jako dřív; doplněk „(přijde později)“ se ukáže při každém rozdílu slov.
> výhrady: Písmo 32 px v prohlížeči napodobeno, ne nastaveno v předvolbách; čtečka ověřena jen z kódu a testů; při jiném slovu by uživatel ocenil delší zobrazení než 4 s.
Když „Vráceno: …“ ve Slově dne zmizí, zůstane nad slovem prázdné místo do dalšího překreslení. Ať rozložení vypadá v pořádku, ale nic pod prstem nebo myší neposkočí. Po půlnoci, když je na obrazovce už jiné slovo, ať hláška nemate, ke kterému slovu patří. Ověřit v prohlížeči na úzkém i širokém okně, pokrýt testy.

## Shrnutí opakování přežije znovunačtení
> stav: čeká na Martina · 2026-12-22 22:25
> kategorie: uložená data
> důvod: Shrnutí má přežít zavření appky, což dnešní sessionStorage neumí. Návrh přidává klíč hiragana-review-summary v localStorage a dvě volitelná pole (active, summary), také do hiragana-review-session. Pokrok, záloha ani její verze se nemění, starší záznamy se načtou bez migrace; varianta beze změny uložených dat není.
> co udělat: Schválit nový klíč a pole podle návrhu, pak se úkol dodělá. Případně napsat, jestli se má shrnutí obnovit i u sezení, které přešlo přes půlnoc (dnes navrženo ne).
> schválit: uložená data (přepiš „schválit“ na „schváleno“)
> soubory: docs/design/shrnuti-prezije-nacteni.md, docs/specs/shrnuti-prezije-nacteni.md
> předpoklady: Po načtení se ve stejném dni otevře rovnou shrnutí místo Slova dne; zavření appky ho neopouští; rozpracované sezení se po načtení dál zahodí; stejný den = den prvního hodnocení; shrnutí nepatří do zálohy; mezi okny platí nejnovější. User-advocate: bez zásadních námitek; chtěl by čas konce sezení a zachování rozpracovaného sezení.
> architekt: návrh docs/design/shrnuti-prezije-nacteni.md
> spec: docs/specs/shrnuti-prezije-nacteni.md
> návrh: docs/design/shrnuti-prezije-nacteni.md
Když mobil appku vyhodí z paměti nebo se stránka znovu načte, zobrazené shrnutí sezení i se seznamem chybných slov zmizí. Ať se po návratu ve stejném dni obnoví, dokud ho uživatel neopustí nebo nezačne další dávku. Po přepnutí jazyka ať se pauza pro „Další dávku“ měří od posledního hodnocení, ne od začátku sezení. Starší uložená data ať se dál načtou. Pokrýt testy.
