# Sloučení záložek (10 → 6)

> Business-analytická specifikace (user stories + akceptační kritéria).
> Popisuje chování, ne implementaci. Zadání schválil uživatel (Martin) 2026-10-31 jako bod 6.

## Kontext

Hlavní lišta má dnes 10 záložek: Slovo dne, Čtení, Věty, Kartičky, Konverzace, Gramatika,
Skládání vět, Psaní, Kvíz, Pokrok. Na telefonu se většina nevejde, lišta se posouvá do strany
a okraje se ztmavují (`updateTabFades`, komentář v `showTab`: „On a phone most tabs sit
off-screen“). Příbuzné části (věty / konverzace / gramatika / skládání; kvíz / psaní) leží
v liště přeházeně a Psaní je před Kvízem.

Cíl: 6 skupin v hlavní liště. Skupiny Věty a Procvičování mají uvnitř panelu přepínač
podzáložek. Obsah panelů a jejich chování se nemění, mění se jen navigace.

## Pojmy

- **Skupina** — položka hlavní lišty (6 kusů).
- **Podzáložka** — položka přepínače nahoře v panelu skupiny. Každá podzáložka odpovídá
  jednomu stávajícímu panelu `<section id="…" class="tab-panel">`.
- **Jednoduchá skupina** — skupina s jediným panelem, bez přepínače (Slovo dne, Znaky,
  Kartičky, Pokrok).
- **Id panelu** — `id` stávající `<section>`; zůstává beze změny (10 kusů).
- **Zapamatovaná podzáložka** — podzáložka, která byla ve skupině otevřená naposledy.
  Pamatuje se i přes zavření aplikace (předvolba v `localStorage`, mimo zálohu).

### Mapování

| Pořadí | Skupina CS | Skupina EN | Podzáložky (pořadí, CS / EN) | Id panelů |
|---|---|---|---|---|
| 1 | Slovo dne | Word of the day | — | `wordOfDay` |
| 2 | Kartičky | Flashcards | — | `flashcards` |
| 3 | Procvičování | Practice | Kvíz / Quiz · Psaní / Typing | `quiz`, `typing` |
| 4 | Věty | Sentences | Příklady / Examples · Konverzace / Conversations · Gramatika / Grammar · Skládání / Builder | `sentences`, `conversations`, `grammar`, `builder` |
| 5 | Znaky | Kana | — | `read` |
| 6 | Pokrok | Progress | — | `progress` |

## User stories

- Jako uživatel na telefonu chci méně položek v hlavní liště, abych se k části aplikace
  dostal bez hledání v posouvané liště.
- Jako uživatel chci mít příbuzné části pohromadě (věty a gramatika; kvíz a psaní), abych
  mezi nimi přepínal na jednom místě.
- Jako uživatel chci, aby se skupina otevřela na podzáložce, kde jsem naposledy byl (i po
  zavření aplikace), abych pokračoval tam, kde jsem skončil.
- Jako uživatel chci, aby rozehraný kvíz, psaní nebo skládání po přepnutí záložky zůstaly,
  jak byly, a aby odkazy uvnitř aplikace (Pokrok → Procvičit, Slovo dne → Kartičky) vedly
  na správné místo.
- Jako uživatel chci po přepnutí jazyka zůstat na stejné podzáložce.

## Akceptační kritéria

### Hlavní lišta

- [ ] **AK1** Given načtená aplikace, Then hlavní lišta má právě 6 položek v pořadí podle
      tabulky Mapování, CS popisky „Slovo dne · Kartičky · Procvičování · Věty · Znaky ·
      Pokrok“, EN „Word of the day · Flashcards · Practice · Sentences · Kana · Progress“.
- [ ] **AK2** Given první načtení (bez `hiragana-return-tab`), Then je aktivní Slovo dne
      a je vidět jeho panel (jako dnes).
- [ ] **AK3** Given jakýkoli stav navigace, Then je aktivní právě jedna skupina a viditelný
      právě jeden `.tab-panel`. Ve skupině s podzáložkami je aktivní právě jedna podzáložka
      a viditelný panel je právě ten její.
- [ ] **AK4** Given jednoduchá skupina (Slovo dne, Znaky, Kartičky, Pokrok), Then panel nemá
      přepínač podzáložek a jeho obsah je beze změny. Znaky zobrazují dnešní obsah Čtení
      (nápověda + 6 tabulek hiragany a katakany).
- [ ] **AK5** Given lišta se na šířku displeje nevejde (telefon), Then se dál posouvá do
      strany se ztmavenými okraji a aktivní skupina se po otevření (i odkazem z jiné záložky)
      posune do viditelné části lišty, aniž by se posunula stránka (jako dnes u záložek).

### Přepínač podzáložek

- [ ] **AK6** Given aktivní skupina Věty, Then je nahoře v panelu (nad nápovědou a obsahem)
      přepínač se 4 položkami v pořadí Příklady · Konverzace · Gramatika · Skládání
      (EN Examples · Conversations · Grammar · Builder).
- [ ] **AK7** Given aktivní skupina Procvičování, Then je nahoře v panelu přepínač se
      2 položkami v pořadí Kvíz · Psaní (EN Quiz · Typing).
- [ ] **AK8** Given přepínač, Then aktivní podzáložka je vizuálně odlišená a má stav
      pro čtečky (`aria-selected` nebo `aria-pressed` = `true`, ostatní `false`); položky
      jsou tlačítka ovladatelná klávesnicí (Tab, Enter/mezerník).
- [ ] **AK9** Given skupina s podzáložkami, When kliknu na podzáložku X, Then se zobrazí
      panel X, ostatní panely skupiny se skryjí, skupina v hlavní liště zůstane aktivní
      a stránka se nenačítá znovu.
- [ ] **AK10** Given přepínač, Then je na stejném místě a ve stejném pořadí u všech
      podzáložek skupiny (přepnutím nezmizí ani neposkočí).
- [ ] **AK11** Given skupina bez zapamatované podzáložky (první spuštění po změně, smazaná
      nebo neplatná uložená hodnota), When ji otevřu, Then se otevře první podzáložka
      (Příklady, resp. Kvíz).

### Zapamatovaná podzáložka

- [ ] **AK12** Given ve skupině Věty je otevřená Gramatika, When přejdu na Kartičky a pak
      kliknu na Věty, Then se otevře Gramatika.
- [ ] **AK13** Given ve Větách byla naposledy Skládání a v Procvičování Psaní, When střídám
      skupiny, Then si každá skupina drží svou podzáložku nezávisle na druhé.
- [ ] **AK14** Given aktivní skupina Věty s otevřenou Konverzací, When kliknu znovu na
      skupinu Věty v hlavní liště, Then zůstane otevřená Konverzace (nepřepne se na první).
- [ ] **AK15** Given otevření podzáložky odkazem (`showTab(id)` z jiné záložky), Then se
      i tato podzáložka stane zapamatovanou pro svou skupinu.
- [ ] **AK16** Given zapamatovaná Gramatika ve Větách a Psaní v Procvičování, When aplikaci
      zavřu a znovu otevřu (nebo stránku znovu načtu), Then se Věty otevřou na Gramatice
      a Procvičování na Psaní. Paměť je v novém klíči `localStorage` (název a tvar určí
      architekt), který:
  - [ ] je **předvolba**: není v `BACKUP_KEYS`, záloha ho neobsahuje a obnova zálohy ho
        nemění ani nemaže;
  - [ ] se čte **tolerantně**: chybějící, nečitelná (neplatný JSON), jinak tvarovaná hodnota,
        neznámé id nebo id panelu z jiné skupiny vede pro dotčenou skupinu na první
        podzáložku, bez výjimky v konzoli a bez vlivu na ostatní skupiny; ověřitelné
        jednotkovým testem;
  - [ ] je uvedený v `CLAUDE.md` v seznamu localStorage klíčů mezi předvolbami.

### `showTab(id)` a odkazy mezi záložkami

- [ ] **AK17** Given kterékoli z 10 id panelů (tabulka Mapování), When se zavolá
      `showTab(id)`, Then je aktivní správná skupina, u skupin s přepínačem správná podzáložka,
      a viditelný je panel `id`.
- [ ] **AK18** Given Pokrok se slabými místy a v Procvičování je zapamatované Psaní, When
      kliknu „Procvičit“ v sekci Slabá místa, Then je aktivní Procvičování s podzáložkou Kvíz,
      běží kolo ze slabých míst a stránka je posunutá nahoru.
- [ ] **AK19** Given Slovo dne s odkazem do Kartiček (`data-action="review"`), When na něj
      kliknu (mimo ochranu `WOD_NEXT_GUARD_MS`), Then je aktivní skupina Kartičky v režimu
      Opakování s nově sestaveným balíčkem (jako dnes).
- [ ] **AK20** Given prázdný stav Kartiček s tlačítkem „Slovo dne“, When na něj kliknu, Then
      je aktivní Slovo dne (jako dnes).
- [ ] **AK21** Given `app.js`, Then každé volání `showTab("…")` s řetězcovým literálem
      používá id existujícího panelu v `index.html` (ověřitelné testem).

### Obnova obsahu při otevření (dnešní chování `showTab`)

- [ ] **AK22** Given otevření skupiny Pokrok, Slovo dne nebo Kartičky (klikem i odkazem),
      Then se panel obnoví stejně jako dnes (Pokrok se překreslí, Slovo dne se překreslí,
      Kartičkám se znovu sestaví balíček).
- [ ] **AK23** Given rozepsané kolo Psaní se skóre 3, sérií a otázkou Q, When přepnu na Kvíz
      nebo do jiné skupiny a zpět na Psaní, aniž by se změnila kategorie Psaní nebo řady kany,
      Then skóre, série, otázka Q i rozepsaný text v poli zůstanou.
- [ ] **AK24** Given kolo Psaní a v nastavení Kvízu změním řady kany, When otevřu Psaní
      (podzáložkou, klikem na Procvičování se zapamatovaným Psaním nebo `showTab("typing")`),
      Then začne nové kolo (skóre 0) a nezapsaná chyba z rozpracované otázky se započítá jako
      chyba (jako dnes, `settleTypingMiss`). Totéž platí, když se Psaní otevře hned po startu
      aplikace díky zapamatované podzáložce.

### Zachování stavu při přepínání

- [ ] **AK25** Given Kvíz ve fázi nastavení, hry (otázka k/n, skóre, případně odhalená
      chyba s viditelným „Dál“) nebo výsledku, When přepnu na Psaní nebo do jiné skupiny
      a zpět, Then je Kvíz ve stejné fázi se stejnými údaji.
- [ ] **AK26** Given rozpracovaná věta ve Skládání (pořadí, vložená slova, skóre), When přepnu
      na jinou podzáložku nebo skupinu a zpět, Then je stav stejný.
- [ ] **AK27** Given v Příkladech, Konverzaci nebo Gramatice jsou rozkliknuté řádky (čtení,
      překlad), When přepnu jinam a zpět, Then zůstanou rozkliknuté jako dnes.
- [ ] **AK28** Given v Kvízu je po chybě vidět „Dál“, When přepnu na Psaní a stisknu Enter
      nebo mezerník mimo vstupní pole a tlačítka, Then se v Kvízu nic nestane a po návratu je
      „Dál“ stále vidět. Totéž obráceně pro „Dál“ v Psaní a podzáložku Kvíz i pro jiné skupiny.
- [ ] **AK29** Given zapnutý zvuk, When přepnu skupinu nebo podzáložku, Then se samotným
      přepnutím nic nepřehraje a nastavení zvuku a hlasu se nezmění.

### Přepnutí jazyka

- [ ] **AK30** Given otevřený kterýkoli z 10 panelů (např. Gramatika), When přepnu CS ↔ EN,
      Then se po znovunačtení otevře stejná skupina a stejná podzáložka a popisky skupin
      i podzáložek jsou v novém jazyce.
- [ ] **AK31** Given `hiragana-return-tab` obsahuje neznámé nebo prázdné id, When se stránka
      načte, Then se otevře Slovo dne (nikdy prázdná stránka bez aktivního panelu) a hodnota
      se smaže.

### Texty

- [ ] **AK32** Given nové popisky (skupiny Znaky a Procvičování, podzáložky Příklady
      a Skládání), Then jsou v `i18n.js` v CS i EN, věcné, bez emoji a chvály;
      `tests/i18n.test.js` a `tests/ui-copy.test.js` projdou.
- [ ] **AK33** Given texty, které odkazují na části aplikace (tlačítko „Kartičky“ ve Slově
      dne, „Slovo dne“ v Kartičkách, nápovědy zmiňující Kvíz, Psaní, Kartičky, Slovo dne),
      Then odpovídají názvům skupin nebo podzáložek po změně. Žádný text neodkazuje na
      záložku „Čtení“.

### Vzhled

- [ ] **AK34** Given šířka okna ≥ 900 px, Then je všech 6 skupin vidět v jednom řádku bez
      posouvání lišty. Pod 900 px se lišta smí posouvat (AK5).
- [ ] **AK35** Given šířka 360 px, Then stránka nepřetéká do strany, všechny položky
      přepínače podzáložek jsou vidět bez vodorovného posouvání (smí se zalomit) a každá má
      dotykovou plochu aspoň jako dnešní `.chip`.
- [ ] **AK36** Given přepínač podzáložek, Then je vizuálně podřízený hlavní liště (nedá se
      zaměnit za druhou hlavní lištu).
- [ ] **AK37** Given světlý i tmavý motiv, Then hlavní lišta i přepínač berou barvy
      z proměnných motivu (žádné natvrdo zadané barvy) a aktivní podzáložka je v obou
      motivech zřetelně odlišená.

### Data, testy, dokumentace

- [ ] **AK38** Given hotová změna, Then se formát `hiragana-srs`, `hiragana-kana-stats`,
      `hiragana-activity`, `hiragana-word-of-day` ani zálohy nemění; `BACKUP_VERSION`
      i `BACKUP_KEYS` zůstávají; `tests/backup.test.js` projde.
- [ ] **AK39** Given `node --test`, Then projdou všechny stávající testy a nové testy ověří,
      že každý `.tab-panel` v `index.html` patří právě do jedné skupiny, každá skupina má
      aspoň jeden panel a čtení paměti podzáložek je tolerantní (AK16).
- [ ] **AK40** Given hotová změna, Then `?v=` v `index.html` ani `APP_SHELL` a `CACHE_NAME`
      v `service-worker.js` se nemění (nepushnuté commity).
- [ ] **AK41** Given hotová změna, Then `CLAUDE.md` ve stejném commitu popisuje 6 skupin
      a podzáložky (sekce Taby), uvádí nový klíč paměti podzáložek mezi předvolbami, uvádí,
      že `hiragana-return-tab` je v `sessionStorage` (dnes chybně mezi localStorage klíči)
      a ukládá id podzáložky, a má aktuální počet testů.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| `hiragana-return-tab` z doby před změnou (např. `read`, `typing`) | Platné id panelu, otevře se příslušná skupina/podzáložka. Id panelů se nemění, migrace není potřeba. |
| `hiragana-return-tab` s neznámou hodnotou | Slovo dne, hodnota se smaže (AK31). Dnes by zůstala prázdná stránka. |
| Paměť podzáložek chybí (první spuštění po změně) | Obě skupiny se otevřou na první podzáložce (Příklady, Kvíz). |
| Paměť podzáložek poškozená, s neznámým id nebo s id z jiné skupiny | Dotčená skupina se otevře na první podzáložce, bez chyby; platné údaje ostatních skupin se použijí (AK16). |
| `hiragana-return-tab` a paměť podzáložek si odporují (po přepnutí jazyka) | Vyhrává `hiragana-return-tab`, otevře se ta podzáložka a stane se zapamatovanou (AK15, AK30). |
| Přepnutí jazyka uprostřed kola Kvízu | Po reloadu je aktivní Procvičování / Kvíz ve fázi nastavení; rozehrané kolo se ztratí (jako dnes). |
| Klik na už aktivní podzáložku | Nic se nezmění, stav panelu zůstává. |
| Klik na už aktivní skupinu Pokrok, Kartičky nebo Slovo dne | Obnoví se jako dnes (Pokrok překreslí, Kartičky sestaví balíček znovu). |
| Správná odpověď v Kvízu a hned přepnutí jinam | Automatický posun za 900 ms proběhne na pozadí (jako dnes). Ve směru Poslech → znak se přitom přehraje další otázka, i když je uživatel jinde. Beze změny, viz Mimo rozsah. |
| Správná odpověď v Psaní a hned přepnutí jinam | Další otázka se připraví na pozadí (800 ms), po návratu je vidět nová otázka (jako dnes). |
| Chyba v Psaní, odchod bez „Dál“ | Chyba se nezapíše přepnutím, ale až při opuštění otázky (Dál, Přeskočit, nové kolo), jako dnes. |
| Pokrok → „Procvičit“, když Kvíz právě běží | Rozehrané kolo nahradí kolo ze slabých míst (jako dnes). |
| Pokrok → „Procvičit“, ale slabá místa už nejdou sestavit (`startWeakQuiz` vrátí `false`) | Otevře se Kvíz v té fázi, v jaké byl (jako dnes). |
| Obnova zálohy (reload) | Otevře se Slovo dne; paměť podzáložek zůstane, jak byla (není v záloze). |
| Změna šířky okna (otočení telefonu) | Lišta i přepínač se přizpůsobí bez přetečení stránky; aktivní skupina ani podzáložka se nezmění. |
| Starý app shell v cache service workeru | Nainstalovaná appka ukáže novou navigaci až po zvednutí verzí před pushem (Konvence). Pro ověřování v náhledu SW odregistrovat. |

## Dopad na stávající uživatele

- Pokrok ani záloha se nemění; žádná migrace. Přibývá jedna předvolba (paměť podzáložek).
- Psaní a Kvíz si mění pořadí (Kvíz je první podzáložka Procvičování).
- Záložka „Čtení“ se jmenuje „Znaky“ (EN „Kana“), záložka „Věty“ je teď podzáložka
  „Příklady“ (EN „Examples“) ve skupině Věty; obsah je stejný.

## Mimo rozsah

- Změny obsahu a chování panelů (kromě navigace).
- Zastavení zvuku nebo časovačů Kvízu/Psaní při odchodu ze záložky.
- Zachování rozehraného kola Kvízu přes přepnutí jazyka.
- Paměť podzáložek v záloze nebo přenos mezi zařízeními.
- Otevření naposledy otevřené skupiny po startu (výchozí zůstává Slovo dne).
- Adresa v URL (`#hash`), tlačítko Zpět v prohlížeči, gesta (swipe) mezi podzáložkami.
- Přepínač podzáložek přilepený nahoře při posouvání (sticky).
- Přejmenování id panelů.
- Zvednutí `?v=` / `CACHE_NAME` a push.

## Předpoklady

- PŘEDPOKLAD: Aplikace má jediné rozhraní (PWA v prohlížeči); požadavek platí pro CS i EN.
- PŘEDPOKLAD: EN názvy: Znaky = „Kana“, Procvičování = „Practice“, Příklady = „Examples“,
  Skládání = „Builder“. Podzáložka se jmenuje „Skládání“ (zkráceně z „Skládání vět“,
  protože už je ve skupině Věty).
- PŘEDPOKLAD: Výchozí podzáložka skupiny je první v pořadí (Příklady, Kvíz).
- PŘEDPOKLAD: Klik na aktivní skupinu nevrací na první podzáložku (AK14).
- PŘEDPOKLAD: Přepnutí záložky dál nemění posun stránky. Výjimkou je „Procvičit“ z Pokroku,
  které posouvá nahoru jako dnes. Přepínač není sticky.
- PŘEDPOKLAD: `hiragana-return-tab` (je v `sessionStorage`) ukládá id panelu, tj.
  podzáložky; neplatná hodnota vede na Slovo dne. Při přepnutí jazyka má přednost před
  pamětí podzáložek.
- PŘEDPOKLAD: Paměť podzáložek se ukládá při každé změně podzáložky (klikem i odkazem).
- PŘEDPOKLAD: Zvuk a časovače při přepnutí se chovají jako dnes. Kvíz v režimu Poslech → znak
  tak může přehrát další otázku na pozadí; oprava je samostatný požadavek.
- PŘEDPOKLAD: Přístupnost v rozsahu AK8 (aria stav aktivní podzáložky, ovládání klávesnicí);
  plný vzor WAI-ARIA tabs se šipkami se nevyžaduje.

## Rozhodnuto 2026-10-31

Potvrzeno uživatelem (Martin):

1. **Telefon:** posouvání lišty se ztmavenými okraji stačí; všech 6 skupin bez posouvání
   je povinné až od 900 px (AK5, AK34).
   *Změna 2026-11-12 (redesign):* pod 820 px je lišta pevně dole a všech 6 skupin se vejde
   bez posouvání; od 820 px jsou záložky v indigovém pruhu nahoře. Posouvání se ztmavenými
   okraji (AK5) zůstává jen jako pojistka, kdyby se záložky v pruhu nevešly.
2. **Název podzáložky:** podzáložka „Věty“ se přejmenuje na „Příklady“ (EN „Examples“);
   skupina zůstává „Věty“. Podzáložky: Příklady · Konverzace · Gramatika · Skládání (AK6).
3. **Paměť podzáložek:** přetrvá zavření aplikace, v novém klíči `localStorage` jako
   předvolba mimo zálohu (`BACKUP_KEYS` beze změny). Název a tvar klíče určí architekt;
   povinné je tolerantní čtení a zápis do seznamu klíčů v `CLAUDE.md` (AK16, AK41).
4. **Pořadí lišty** (při schválení návrhu): Slovo dne · Kartičky · Procvičování · Věty ·
   Znaky · Pokrok (tabulka Mapování, AK1). Název skupiny zůstává „Procvičování“ (EN „Practice“).
5. **Vzhled přepínače** (při schválení návrhu): podtržené textové položky bez rámečku
   a pozadí, aktivní má podtržení a text v barvě akcentu (bez tučného písma); pod celým
   přepínačem tenká čára přes celou šířku, na které podtržení aktivní položky leží. Ne obrysové
   pilulky (AK36).
