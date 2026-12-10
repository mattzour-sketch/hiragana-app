# Shrnutí sezení v Kartičkách se tiše neztratí

Backlog: „Shrnutí sezení v Kartičkách se nemá tiše ztratit“ (t-d9119567).

## Kontext

Kartičky → Opakování ukazují po vyčerpání balíčku shrnutí „Hotovo N: X ✓ · Y ✗“ a seznam
„Ještě neumíš: …“. Počítadla drží `reviewSession` (jen v paměti, `recordReviewAnswer`).

Současné chování podle kódu (`app.js`):

| Akce uživatele | Co se stane se sezením dnes |
|---|---|
| Hodnocení ✓/✗ v režimu Opakování | přičte se (`answerFlashcard` → `recordReviewAnswer`) |
| Hodnocení v režimu Všechny karty | nepočítá se (shrnutí je jen pro Opakování) |
| „Další dávka“ | zachová se (`buildFlashcardDeck({ keepSession: true })`) |
| Opakovaný klik na otevřenou záložku Kartičky / na aktivní čip režimu | zachová se (`refreshOpenDeck`) |
| Klik na **neaktivní** čip režimu (Opakování ↔ Všechny karty) | **vynuluje se** (`buildFlashcardDeck()` bez `keepSession`) |
| Odchod do jiného panelu a návrat do Kartiček (i odkazem, např. „Slovo dne“ z prázdného stavu a zpět) | **vynuluje se** při návratu (`showTab` → `leaving !== id` → `buildFlashcardDeck()`) |
| Přepnutí jazyka CS/EN | **ztratí se** – stránka se reloadne (`location.reload()`), uloží se jen `hiragana-return-tab`; po načtení je sezení prázdné |
| Obnova ze zálohy, zavření/obnovení stránky | ztratí se (reload) |

Problém: kdo si uprostřed opakování odskočí (podívat se na Slovo dne, do Gramatiky, přepne
omylem režim nebo jazyk), přijde o rozpracované počty a seznam chybných slov, aniž by o tom
věděl. Výsledné shrnutí pak ukazuje jen část sezení a tváří se jako celé.

Zvolený přístup: **sezení se neztratí** (bez potvrzovacích dialogů). Sezení trvá, dokud ho
uživatel nedokončí (neuvidí shrnutí) nebo dokud nezačne nový den. Uložený pokrok
(`hiragana-srs` a další klíče z `BACKUP_KEYS`) se nemění.

## Pojmy

- **Sezení** – počty ✓/✗ a seznam chybných slov z hodnocení v režimu Opakování
  (`reviewSession`). Hodnocení v režimu Všechny karty do něj nepatří (beze změny).
- **Rozpracované sezení** – má aspoň jedno hodnocení a jeho shrnutí se ještě nezobrazilo.
- **Uzavřené sezení** – jeho shrnutí se zobrazilo, tj. balíček Opakování se vyprázdnil po
  aspoň jednom hodnocení (obrazovka „Dávka hotová“ i „Nic k opakování“ se shrnutím).
  „Další dávka“ uzavřené sezení znovu otevře a počítá dál (beze změny).
- **Nový příchod** – otevření Kartiček z jiného panelu nebo přepnutí na neaktivní čip režimu
  (dnešní situace, kdy se volá `buildFlashcardDeck()` bez `keepSession`).

## User stories

- Jako uživatel, který si během opakování odskočí do jiné záložky, chci po návratu pokračovat
  ve stejném sezení, aby závěrečné shrnutí zahrnulo všechna moje dnešní hodnocení z tohoto
  sezení.
- Jako uživatel, který omylem přepne čip na Všechny karty (nebo se tam chce na chvíli podívat),
  chci se vrátit do Opakování a nepřijít o rozpracované počty.
- Jako uživatel, který přepne jazyk UI, chci vidět totéž sezení (a případně totéž shrnutí) jen
  v druhém jazyce.
- Jako uživatel, který už shrnutí viděl, chci, aby další opakování (později, po odchodu
  z Kartiček) začalo s čistými počty, a ne aby se mi sčítalo do starého shrnutí.

## Akceptační kritéria

Odchod z panelu
- [ ] Given rozpracované sezení (např. 3 ✓, 1 ✗ ve slově A) a v balíčku zbývají karty, When
  uživatel otevře jinou záložku (libovolnou, i odkazem uvnitř appky) a vrátí se do Kartiček
  v režimu Opakování, Then sezení má dál 3 ✓, 1 ✗ a A v chybných; další hodnocení se přičítají
  a po vyčerpání balíčku shrnutí ukáže součet za celé sezení.
- [ ] Given rozpracované sezení, When se uživatel vrátí do Kartiček, Then balíček se sestaví
  znovu z aktuálně splatných karet (`dueCardIndices`, dávka `REVIEW_BATCH`) jako dnes – již
  ohodnocené a nesplatné karty v něm nejsou, nově zavedená slova ze Slova dne ano.
- [ ] Given uzavřené sezení (shrnutí bylo zobrazené), When uživatel odejde do jiného panelu
  a vrátí se do Kartiček, Then sezení začíná od nuly (shrnutí skryté, dokud nepřibude
  hodnocení) – tj. dnešní chování.

Přepnutí režimu
- [ ] Given rozpracované sezení v Opakování, When uživatel klikne na čip Všechny karty, Then
  sezení se nevynuluje; hodnocení ve Všech kartách se do něj nepočítají (SRS se dál plánuje
  jako dnes).
- [ ] Given předchozí krok, When uživatel klikne zpět na čip Opakování, Then sezení pokračuje
  se stejnými počty a seznamem chybných slov; balíček Opakování se sestaví znovu ze splatných
  karet.
- [ ] Given uzavřené sezení, When uživatel přepne na Všechny karty a zpět na Opakování, Then
  sezení začíná od nuly.

Přepnutí jazyka
- [ ] Given rozpracované sezení a otevřené Kartičky, When uživatel přepne jazyk, Then po
  načtení stránky jsou otevřené Kartičky v režimu Opakování a sezení má stejné počty
  a stejná chybná slova.
- [ ] Given uzavřené sezení a zobrazené shrnutí, When uživatel přepne jazyk, Then po načtení
  se zobrazí totéž shrnutí („Done N: X ✓ · Y ✗“, „Not yet: …“) v novém jazyce; významy
  chybných slov jsou v novém jazyce (`cardMeaning`).
- [ ] Given rozpracované sezení a otevřený jiný panel než Kartičky, When uživatel přepne
  jazyk a pak otevře Kartičky, Then sezení pokračuje (platí pravidla pro odchod z panelu).
- [ ] Given uložený stav sezení pro přepnutí jazyka, When stránka po reloadu dočte stav, Then
  se uložený stav ze sessionStorage smaže (jako `hiragana-return-tab`), takže další běžný
  reload ho znovu neobnoví.
- [ ] Given sezení bez jediného hodnocení, When uživatel přepne jazyk, Then po načtení je
  sezení prázdné a nic se do sessionStorage ukládat nemusí.

Nový den
- [ ] Given rozpracované sezení založené v místní den D (`localDateKey`), When uživatel
  v den D+1 (nebo později) nově přijde do Kartiček (z jiného panelu nebo přepnutím režimu),
  Then sezení začíná od nuly.
- [ ] Given otevřené Kartičky přes půlnoc, When uživatel dál hodnotí bez odchodu, Then sezení
  se uprostřed nevynuluje (den se kontroluje jen při novém příchodu).

Co se nemění
- [ ] „Další dávka“, opakovaný klik na otevřenou záložku a na aktivní čip, `refreshDueOnTick`
  se chovají jako dnes (sezení zachovají).
- [ ] Formát a obsah `hiragana-srs`, `hiragana-kana-stats`, `hiragana-activity`,
  `hiragana-word-of-day` a zálohy (`buildBackup`, `BACKUP_VERSION`) se nemění; sezení není
  v záloze.
- [ ] Nepřibývá žádný potvrzovací dialog ani nový UI text.
- [ ] Logika rozhodnutí „pokračovat, nebo začít znovu“ a čtení uloženého sezení jsou čisté
  funkce na nejvyšší úrovni `app.js` bez DOM, pokryté testy v `tests/` (tolerantní čtení:
  poškozený/cizí obsah → prázdné sezení, bez výjimky).

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Rozpracované sezení, po návratu nic splatného (`dueCardIndices` prázdné, např. ✗ karta ještě nemá 10 min) | Prázdný stav jako dnes; protože sezení má hodnocení, zobrazí se jeho shrnutí a sezení se tím uzavře. |
| Rozpracované sezení, mezitím uplynulo 10 min a ✗ karta je znovu splatná | Karta je v novém balíčku; další hodnocení se přičte (počet N roste, slovo je v chybných jen jednou) – stejně jako dnes po „Další dávka“. |
| Uživatel ve Slově dne zavede nová slova a vrátí se | Nová slova jsou v balíčku, sezení pokračuje. |
| Kvíz/Psaní mezitím přeplánují zavedená slova (`rescheduleIfIntroduced`) | Balíček odráží aktuální SRS; počty sezení se nemění. |
| Uložený stav sezení v sessionStorage je poškozený, není objekt, má záporná/necelá čísla nebo nečíselné hodnoty | Po načtení prázdné sezení, žádná chyba v konzoli nezastaví start appky; klíč se smaže. |
| Uložené chybné slovo už neodpovídá žádné kartě (nová verze `data.js` po aktualizaci SW mezi uložením a reloadem) | Slovo se ze seznamu vynechá, počty zůstanou. |
| Zápis do sessionStorage selže (plné úložiště, soukromý režim) | Jazyk se přepne i tak; sezení se jen neobnoví (jako dnes). Uložení `hiragana-return-tab` tím neselže. |
| Obnova ze zálohy (reload) | Sezení se zahodí (stav se pro ni neukládá) – obnovený pokrok neodpovídá starým počtům. |
| Běžný reload, zavření a otevření appky | Sezení se ztratí (jako dnes) – mimo rozsah. |
| Dvě karty/okna prohlížeče s appkou | sessionStorage je per karta; každé okno má své sezení. Nic se nesynchronizuje. |
| Přepnutí jazyka během animace otočení karty (`flashcardSwapPending`) | Uloží se sezení se všemi již provedenými hodnoceními; rozpracovaná animace nevadí. |
| Sezení v režimu Všechny karty (bez hodnocení v Opakování) | Prázdné sezení, nic se neukládá ani neobnovuje. |

## Mimo rozsah

- Obnovení přesné pozice v balíčku (která karta, zda otočená, odhalená věta) po návratu nebo
  po přepnutí jazyka – balíček se staví znovu ze splatných karet.
- Uchování sezení přes běžný reload, zavření appky nebo do druhého dne.
- Počítání hodnocení z režimu Všechny karty do shrnutí.
- Průběžné zobrazení počtů během sezení (shrnutí zůstává jen v prázdném stavu).
- Ruční tlačítko „Začít nové sezení“ a jakékoli potvrzovací dialogy.
- Změny Kvízu a Psaní (mají vlastní stav kol).

## Předpoklady

- PŘEDPOKLAD: Zadání dovoluje variantu „ať se neztratí“; volím ji místo varování, protože
  uživatel nechce otravné UI. Žádný nový UI text tím nevzniká.
- PŘEDPOKLAD: Sezení končí zobrazením svého shrnutí. Kdo shrnutí viděl a odešel, začíná příště
  znovu; kdo odešel uprostřed, pokračuje. „Další dávka“ po shrnutí sezení prodlužuje (dnešní
  chování).
- PŘEDPOKLAD: Rozpracované sezení platí jen pro místní den, ve kterém vzniklo (`localDateKey`,
  nikdy `toISOString()`); kontroluje se při novém příchodu do Kartiček, ne uprostřed práce.
- PŘEDPOKLAD: Přepnutí čipu na Všechny karty sezení Opakování jen „pozastaví“ – nevynuluje ho
  a hodnocení ve Všech kartách do něj nepřičte.
- ROZHODNUTÍ (nový klíč): pro přežití reloadu při přepnutí jazyka přibude klíč
  **`hiragana-review-session`** v **sessionStorage** (ne v localStorage). Zapisuje se jen
  v handleru přepnutí jazyka (vedle `hiragana-return-tab`) a jen když sezení má aspoň jedno
  hodnocení; po startu se jednou přečte a smaže. Obsah: počty ✓/✗, chybná slova, den vzniku
  a příznak uzavřeného sezení. Chybná slova je vhodné ukládat jako klíč slova
  (`segmentsToPlainText`), ne jako index do `FLASHCARDS` – přesný tvar určí architekt. Klíč
  není v `BACKUP_KEYS` ani v záloze; patří do seznamu v CLAUDE.md (sessionStorage).
- PŘEDPOKLAD: Po přepnutí jazyka se režim Kartiček vrátí na Opakování (výchozí po startu) –
  shrnutí existuje jen tam. Kdo přepnul jazyk ve Všech kartách, uvidí po reloadu Opakování
  s rozpracovaným sezením; ukládat režim není nutné.
- PŘEDPOKLAD: Funkce platí jen pro web/PWA (appka nemá jiné rozhraní).

## Otevřené otázky

- žádné
