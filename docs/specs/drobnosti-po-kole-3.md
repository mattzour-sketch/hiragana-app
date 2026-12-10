# Drobnosti po kole 3

## Kontext

Dvě výhrady reviewerů z předchozích kol (viz `docs/backlog.md`, „Texty a rozvržení po kole 2“
a „Kartičky: zkratky součástí karty“), které nestály za samostatný úkol:

1. **Slovo dne – „Už znám“ bez svislé mezery.** Hlavička `.wod-head` (`style.css`) je flex
   s `flex-wrap: wrap` a `gap: 0 0.6rem`, tj. **řádková mezera 0**. Slovo, romaji, významy
   a poznámka mají `flex: 0 0 100%` (každé vlastní řádek), 🔊 (`.speak-btn`) a „Už znám“
   (`.wod-known-btn`, renderuje `renderWordOfDay` v `app.js` jen u nezavedeného slova) sdílejí
   řádek. Na úzkém displeji (ověřeno 280 px) „Už znám“ / „Already known“ spadne na vlastní
   řádek a dnes se dotýká spodní hrany kruhu 🔊 – mezi nimi není žádná mezera.
2. **Kartičky – `refreshDueCount` dvakrát při opakovaném kliku.** `showTab("flashcards")` při
   otevřeném panelu (`leaving === id`) volá `refreshOpenDeck()`, která volá buď
   `refreshDueCount()` (zobrazená karta), nebo `renderFlashcard()` (prázdný balíček), a ta na
   prvním řádku volá `refreshDueCount()` také. Na konci `showTab` se pak `refreshDueCount()`
   volá znovu bezpodmínečně. Výsledek je stejný, jen se dvakrát počítá `dueCardIndices()`
   a dvakrát přepisuje DOM odznaku.
3. **Kartičky – režim ze dvou míst.** Aktuální režim (`review` / `all`) existuje dvakrát:
   proměnná `flashcardMode` a třída `active` na čipech `#flashcardModeChips .chip`. Obojí
   nastavuje `setFlashcardMode`. Klik na čip rozhoduje „aktivní, nebo jiný“ podle
   `chip.dataset.mode === flashcardMode`, kdežto klávesové zkratky (`keyTargetKind`) podle
   selektoru `#flashcardModeChips .chip.active`. Kdyby se obě místa rozešla, klávesa
   a klik na tentýž čip by se chovaly rozdílně (např. mezerník by kartu otočil, ale nativní
   klik by přestavěl balíček).

Jde o úklid a kosmetiku. Uživatelsky viditelná změna je jen ta mezera.

## User stories

- Jako uživatel na úzkém telefonu chci, aby tlačítko „Už znám“ nebylo přilepené ke 🔊, abych
  je od sebe vizuálně i prstem rozlišil.
- Jako vývojář chci, aby se počet k opakování při opakovaném kliku na Kartičky přepočítal jen
  jednou a aby režim Kartiček měl jediný zdroj pravdy, aby se klávesnice a klik nemohly
  rozejít.

## Akceptační kritéria

### A. Svislá mezera pod 🔊 ve Slově dne

- [ ] **AC1** Given Slovo dne s nezavedeným slovem a šířka okna, při které „Už znám“ / „Already
      known“ spadne na vlastní řádek (např. 280 px, CS i EN), When se panel vykreslí, Then mezi
      spodní hranou 🔊 a horní hranou „Už znám“ je svislá mezera **alespoň 0,5rem** a nejvýš
      **0,75rem** (orientačně stejná jako vodorovná mezera 0,6rem).
- [ ] **AC2** Given šířka, při které se „Už znám“ vejde vedle 🔊 (např. 360 px a víc, CS i EN),
      When se panel vykreslí, Then obě tlačítka jsou na jednom řádku, svisle zarovnaná na střed
      jako dnes, a výška hlavičky `.wod-head` se oproti dnešku **nezmění** (± 1 px).
- [ ] **AC3** Given libovolná šířka, Then svislé rozestupy mezi ostatními řádky hlavičky (slovo,
      romaji, významy, řádek s 🔊, poznámka `.wod-note`) zůstanou stejné jako dnes (± 1 px) –
      mezera přibude jen mezi řádkem s 🔊 a řádkem s „Už znám“.
- [ ] **AC4** Given zavedené slovo (bez „Už znám“, jen 🔊), Then hlavička vypadá stejně jako dnes.
- [ ] **AC5** Given tmavý i světlý motiv, Then AC1–AC4 platí v obou (změna je jen v rozestupu,
      ne v barvách).
- [ ] **AC6** Given 280 px, Then nevznikne vodorovný posuvník a „Už znám“ zůstane celé uvnitř
      pruhu (stávající chování z kola 2 se nerozbije).

### B. `refreshDueCount` jednou při opakovaném kliku

- [ ] **AC7** Given otevřený panel Kartičky se zobrazenou kartou, When kliknu na záložku
      Kartičky (nebo se zavolá `showTab("flashcards")`), Then `refreshDueCount` proběhne
      **právě jednou** a balíček se nepřestaví (karta, otočení, „N / M“, `srsHint` a sezení
      zůstanou – beze změny proti AC15 v `docs/specs/karticky-zkratky-soucast-karty.md`).
- [ ] **AC8** Given otevřený panel Kartičky v prázdném stavu (se shrnutím sezení nebo bez),
      When kliknu na záložku Kartičky, Then `refreshDueCount` proběhne **právě jednou**, prázdný
      stav se překreslí podle aktuálního SRS (např. nabídne „Další dávka“ místo „Nic
      k opakování“, pokud mezitím karty dozrály) a shrnutí sezení zůstane (AC16 téže spec).
- [ ] **AC9** Given otevřený panel Kartičky, When kliknu na **aktivní** čip režimu, Then
      `refreshDueCount` proběhne právě jednou (jako dnes) a balíček se nepřestaví.
- [ ] **AC10** Given jakýkoli jiný panel než Kartičky, When se na něj přepnu, Then se počet na
      odznaku Kartiček obnoví stejně jako dnes (alespoň jedno volání `refreshDueCount`;
      `tests/tab-navigation-dom.test.js` „číslo na záložce Kartičky se obnoví při každém
      přepnutí panelu (U3)“ dál platí).
- [ ] **AC11** Given nový příchod do Kartiček z jiného panelu, Then se balíček přestaví a odznak
      i počet na čipu Opakování ukazují aktuální stav (chování beze změny).
- [ ] **AC12** AC7–AC9 jsou pokryté automatickým testem, který počítá volání `refreshDueCount`
      (stávající aserce „`dueRefresh - due === 2`“ v `tests/tab-navigation-dom.test.js` se
      upraví tak, aby odpovídala novému počtu, nebo se nahradí testem s reálnou
      `refreshOpenDeck`).

### C. Režim Kartiček z jednoho místa

- [ ] **AC13** V kódu existuje **jediný zdroj pravdy** o aktivním režimu Kartiček, ze kterého
      čte jak handler kliku na čip (rozhodnutí „aktivní = jen obnovit / jiný = přepnout
      a přestavět“), tak klasifikace cíle klávesy (`activeMode` / `otherMode`). Třída `active`
      na čipu zůstává jen pro vzhled a nastavuje ji dál `setFlashcardMode`.
- [ ] **AC14** Given test, ve kterém se třída `active` na čipu a zdroj pravdy záměrně rozejdou
      (simulace), Then klávesová klasifikace čipu se řídí zdrojem pravdy, ne třídou – tj. klik
      a klávesa na tentýž čip se chovají konzistentně.
- [ ] **AC15** Chování klávesových zkratek se nezmění: všechny dnešní testy
      `tests/keyboard-shortcuts.test.js` a `tests/keyboard-listener.test.js` (tabulka
      `activeMode` / `otherMode` × prázdný / neotočená / otočená, blur, `defaultPrevented`)
      projdou, nejvýš s úpravou toho, jak test předává režim nebo čip.
- [ ] **AC16** Klasifikační funkce zůstane testovatelná bez DOM (deklarace na nejvyšší úrovni
      bez uzávěrů, extrahovatelná regulárním výrazem podle pravidel v CLAUDE.md →
      Testovatelnost).
- [ ] **AC17** Ruční ověření v prohlížeči: v Kartičkách (Opakování i Všechny karty) mezerník na
      aktivním čipu otočí kartu a nepřestaví balíček; mezerník na neaktivním čipu přepne režim;
      šipky na neaktivním čipu nehodnotí.

### Společné

- [ ] **AC18** `node --test` projde celé.
- [ ] **AC19** Žádný nový UI text (`i18n.js` beze změny), žádná změna `data.js`, localStorage,
      sessionStorage ani formátu zálohy.
- [ ] **AC20** Protože se mění `app.js` a `style.css`, zvedne se před pushem `?v=N` v
      `index.html`, `APP_SHELL` a `CACHE_NAME` v `service-worker.js` (podle Konvencí, jednou
      za push).

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Velmi dlouhý anglický popisek „Already known“ na 280 px, zalomený do dvou řádků | Mezera nad tlačítkem jako v AC1; tlačítko zůstane v pruhu (AC6). |
| Slovo s poznámkou `.wod-note` pod tlačítky | Mezera přibude jen nad „Už znám“; odstup poznámky (`margin-top` + čára) se nemění. |
| Okno se roztahuje/zužuje přes hranici zalomení | Mezera se objeví/zmizí podle toho, zda je „Už znám“ na vlastním řádku; žádný skok výšky na jednom řádku (AC2). |
| Opakovaný klik na Kartičky během animace přepnutí karty (`flashcardSwapPending`) | Jako dnes: karta se nepřekresluje, jen jeden přepočet počtu. |
| Opakovaný klik na Kartičky v prázdném stavu se shrnutím | Shrnutí zůstane, jeden přepočet (AC8). |
| Mezerník na aktivním čipu v prázdném stavu | Jako dnes: akce `none`, nic se nepřestaví. |
| Fokus na čipu v skrytém panelu (odešel jsem jinam) | Jako dnes: `other`, nativní aktivace se potlačí. |
| Přepnutí jazyka (reload) a návrat do Kartiček | Režim po reloadu je výchozí `review` jako dnes; obě místa (zdroj pravdy a třída) souhlasí od startu. |

## Mimo rozsah

- Dvojí `refreshDueCount` při **novém příchodu** do Kartiček (`buildFlashcardDeck` →
  `renderFlashcard` + konec `showTab`) a při příchodu do Slova dne (`renderWordOfDay` + konec
  `showTab`) – úkol se týká jen opakovaného kliku. Pokud to architekt srovná stejným tahem bez
  rizika, nevadí, ale není to podmínka.
- Jiné svislé rozestupy v hlavičce Slova dne, velikost 🔊, umístění „Už znám“.
- Riziko `min-width: 0` u extrémně dlouhého nezalomitelného slova (druhá výhrada z kola 2).
- Ztráta rozpracovaného sezení (řešeno commitem 057e044, samostatná položka backlogu).
- Ukládání režimu Kartiček do storage.

## Předpoklady

- PŘEDPOKLAD: Velikost mezery 0,5–0,75rem; přesnou hodnotu volí architekt (doporučení: stejná
  jako vodorovná 0,6rem, aby to ladilo).
- PŘEDPOKLAD: Zdrojem pravdy o režimu je proměnná `flashcardMode` (logický stav, z něj se
  odvozuje vše ostatní: sestavení balíčku, shrnutí, skrytí akcí); třída `active` je jen
  prezentace. Jak se hodnota dostane do klasifikace (parametr, porovnání `data-mode` apod.),
  rozhodne architekt.
- PŘEDPOKLAD: „Právě jednou“ v AC7–AC9 platí pro jeden klik / jedno volání `showTab`; minutový
  tik `refreshDueOnTick` se nepočítá.
- PŘEDPOKLAD: Z hlediska uživatele je část B a C neviditelná; ověří se testy, ne v UI.
- PŘEDPOKLAD: Ruční vizuální ověření části A v Browser panelu na 280 px a 360 px, CS i EN,
  světlý i tmavý motiv, se slovy použitými v kole 2 (např. ごめんなさい, 携帯電話, 郵便局).

## Otevřené otázky

- Žádné.
