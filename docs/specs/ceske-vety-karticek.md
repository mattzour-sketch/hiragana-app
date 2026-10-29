# České překlady vět u kartiček – dávka D (karty 168–260)

> Obsahová dávka v rámci bodu 7, krok 4 (přepínač CS/EN). Nová funkce to není: zobrazení
> českého překladu věty už aplikace umí, doplňují se jen data.

## Kontext

V režimu CS ukazuje aplikace u vět kartiček český překlad, pokud ho věta má; jinak spadne na
anglický. Karty 0–167 mají české překlady hotové (dávky B a C), karty 168–351 zatím ne, takže
student v češtině u nich vidí angličtinu. Dávka D pokryje další úsek osnovy, dávka E zbytek.

## User stories

- Jako student s rozhraním v češtině chci u příkladových vět kartiček vidět český překlad,
  abych nemusel přecházet přes angličtinu.
- Jako student chci, aby český překlad odpovídal japonské větě a bylo v něm poznat hlavní slovo
  karty, abych si slovo spojil s jeho českým významem.

## Rozsah

- Karty `FLASHCARDS` s indexy **168–260** včetně (0-based, 93 karet; první je 友達 *tomodachi*,
  poslední 多い *ooi*).
- U každé z nich všechny věty: `example` a obě položky `examples` – celkem **279 vět**.
- Každá věta dostane pole `czech` hned za `english` (`english: "…", czech: "…" }`).
- Mění se jen `data.js` a v `tests/sentence-czech.test.js` konstanta
  `CZECH_SENTENCES_DONE_UNTIL` ze 168 na **261**.

## Akceptační kritéria

- [ ] Given `CZECH_SENTENCES_DONE_UNTIL = 261`, When spustím `node --test`, Then projdou všechny
      testy (dnes 121, počet se nemění) včetně „věty hotových karet mají český překlad“.
- [ ] Given karty 168–260, Then každá z 279 vět má `czech`, který je neprázdný, nemá mezery
      na okrajích, končí `.`, `?` nebo `!`, neobsahuje `"`, `<`, `>`, `&` ani japonské znaky
      (hlídá test).
- [ ] Given diff `data.js`, Then se změnilo právě 279 řádků vět a každý se liší jen vloženým
      `, czech: "…"` za hodnotou `english`; segmenty, furigana, glosy, `romaji`, `english`
      a hlavičky karet (`czech`, `note`, `noteEn`) zůstaly beze změny.
- [ ] Given karty 0–167 a 261–351, Then jejich řádky v `data.js` nejsou dotčené (karty 261+
      dál nemají `czech` u vět).
- [ ] Given český překlad věty, Then je přeložený z japonské věty, ne z angličtiny: kde se
      anglický překlad od japonštiny odchyluje, řídí se čeština japonštinou (kontrola v review).
- [ ] Given věta karty, Then je v českém překladu vyslovené hlavní slovo karty (`hl`) v jeho
      českém významu, i když by ho čeština jinak mohla vynechat (např. „zouvám si boty“, ne
      „zouvám se“; u příbuzenských slov konkrétní osoba, ne zájmeno) (kontrola v review).
- [ ] Given český překlad, Then zní přirozeně česky: přivlastnění ke mluvčímu nebo podmětu
      přes „svůj/své“ tam, kde to sedí (ne „vaší“), názvy měsíců a dnů malým písmenem, české
      uvozovky „ “ místo ASCII `"` (kontrola v review).
- [ ] Given aplikace v režimu CS, When otevřu Kartičky na kartě z rozsahu (např. 友達) a odhalím
      větu, Then vidím český překlad; v režimu EN vidím u téže věty anglický.
- [ ] Given hotová dávka, Then je to jeden commit s anglickou zprávou ve stylu předchozích
      dávek (např. „Add Czech sentence translations, batch D (cards 168-260)“), LF konce řádků,
      bez pomocných skriptů v repu.

## Pokyny pro překlad (doplněno po user-advocate, Martin OK)

Dávka D je hlavně slovesa a přídavná jména, proto tato upřesnění:

1. **Slovní druh se smí změnit.** Hlavní slovo může být vyslovené i jiným slovním druhem
   (horko, zima, daleko, blízko, draho, hodně): „V létě je horko“, ne „Léto je horké“. Kde by
   se to tlouklo s jiným slovem věty (冬は寒い → „zima“ 2×), zvolit odlišné vyjádření
   („V zimě je chladno“, „je mi zima“).
2. **Vid a čas sloves podle japonské věty.** Vidový protějšek (kupovat/koupit) se počítá jako
   hlavní slovo. Čas a vid určuje kontext věty (毎日 = opakovaně → „kupuju“, 明日 = budoucí).
3. **Karty se dvěma významy** (聞く, 取る, 教える, 送る, 遅い, 高い, 持つ …): použije se ten
   význam z `czech` karty, který má japonská věta, klidně i druhý v pořadí
   (先生に聞きました → „Zeptal jsem se učitele.“).
4. **貸す / 借りる:** z každé věty musí být jasné, kdo komu půjčuje (půjčit × půjčit si);
   review kontroluje směr výslovně.
5. **Soulad s glosou věty.** Překlad má sedět s glosami té věty (glosa 母 „maminka“ → „maminka“),
   i když se tím rozejde s dávkami A–C. Nejednotné glosy se zapíšou jako nález k pozdější opravě.
6. **Význam věty má přednost.** Když vyslovení hlavního slova podle `czech` karty zní nepřirozeně
   nebo mění smysl, vyhrává správný význam věty (友達と遊びます → „Jdu ven s kamarádem.“);
   nesedící `czech` karty se zapíše jako nález.
7. **Tykání/vykání jednotně v rámci jedné karty**, bez kontextu vykat. Mluvčí v mužském rodě,
   „kamarád“ (ne „kamarádka“), pokud věta neříká jinak.
8. Poznámka: „suši“, ne „sushi“.

## Okrajové případy

| Situace | Očekávané chování |
|---|---|
| Japonská věta je tázací, anglický překlad oznamovací (nebo naopak) | Čeština drží japonskou větu, interpunkce na konci tomu odpovídá. |
| Věta obsahuje přímou řeč nebo citaci | České uvozovky „ “; ASCII `"` test odmítne. |
| Japonská věta končí „…“ nebo nemá koncovou interpunkci | Český překlad i tak končí `.`, `?` nebo `!`. |
| Hlavní slovo je v japonštině implicitní nebo má víc významů (homonymum) | Překlad volí význam dané karty (podle `czech` na kartě) a slovo vysloví. |
| Dvojice protikladů přes hranici dávek (多い 260 v D, 少ない 261 v E) | 少ない se v této dávce nepřekládá; konzistence dvojice se pohlídá v dávce E. |
| Věta v `romaji` nebo `english` obsahuje chybu | Neopravuje se v této dávce; zapíše se do výstupu review jako nález. |

## Mimo rozsah

- Dávka E: karty 261–351.
- Jakékoli změny `app.js`, `i18n.js`, `index.html`, `style.css`, UI a chování aplikace.
- Úpravy japonského textu, furigany, glos, `romaji`, `english` a polí karty (`czech`, `note`,
  `noteEn`).
- Zvedání `?v=` v `index.html` / `APP_SHELL` a `CACHE_NAME` v `service-worker.js`
  (viz Rozhodnutí).
- Nové testy kvality překladu (přirozenost a přítomnost hlavního slova hlídá review, ne test).
- Push na GitHub.

## Předpoklady

- PŘEDPOKLAD: Indexy jsou 0-based jako v testu (`slice(0, 261)`); „dávka D 169–261“ v poznámkách
  k projektu je tentýž rozsah číslovaný od 1.
- PŘEDPOKLAD: Mluvčí je v mužském rodě („šel jsem“, „mám rád“), stejně jako v dávkách A–C.
- PŘEDPOKLAD: Tykání/vykání se řídí situací věty (zdvořilá prosba, oslovení cizího → vykání),
  v rámci jedné karty jednotně (viz Pokyny, bod 7).
- PŘEDPOKLAD: Test `data-charset` ani jiné testy nové pole `czech` u vět nijak dál neomezují;
  stačí kritéria ze `sentence-czech.test.js`.
- PŘEDPOKLAD: Ověření v prohlížeči stačí namátkově na 1–2 kartách z rozsahu, data se jinak
  ověřují testem a review.

## Rozhodnutí

- Verze cache (`?v=`, `CACHE_NAME`) se u nepushnutých commitů nezvedají; zvednou se jednou
  před pushem. Dávka D to doplní do `CLAUDE.md` (Konvence) ve stejném commitu (Martin,
  2026-10-29).
