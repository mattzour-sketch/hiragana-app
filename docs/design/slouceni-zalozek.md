# Návrh: Sloučení záložek (10 → 6)

## Co řešíme

Spec: `docs/specs/slouceni-zalozek.md` (41 AK, rozhodnutí z 2026-10-31). Hlavní lišta bude mít
6 skupin. Věty (Příklady · Konverzace · Gramatika · Skládání) a Procvičování (Kvíz · Psaní) dostanou
přepínač podzáložek, který si pamatuje poslední podzáložku i po zavření aplikace. Panely, jejich
`id` ani obsah se nemění, mění se jen navigace.

## Ověřený stav kódu (na čem plán stojí)

- `index.html` 35–46: `<nav class="tabs">` s 10 `button.tab-btn[data-tab]` a `data-i18n="tab.<id>"`.
  Bez `aria`. Panely `<section id class="tab-panel">` jsou v pořadí wordOfDay, read, sentences,
  flashcards, conversations, grammar, builder, typing, progress, quiz. Na začátku `<main>` jsou dva
  `.review-notice`.
- `app.js` 57–65: přepnutí jazyka uloží do **`sessionStorage`** `hiragana-return-tab` hodnotu
  `.tab-btn.active` `dataset.tab` a pak zavolá `location.reload()`. Po změně `data-tab` na liště by to
  přestalo fungovat, proto se musí změnit.
- `app.js` 69–88: `showTab(id)` přepne `.tab-btn.active`, posune lištu (`tabScrollTarget`, jen vodorovně),
  přepne `.tab-panel.active` a obnoví panely: `progress` → `renderProgress()`, `flashcards` →
  `buildFlashcardDeck()`, `typing` → `startTypingRound()`, když `typingRoundKey !== typingSettingsKey()`,
  `wordOfDay` → `renderWordOfDay()`. Klik na `.tab-btn` volá `showTab(btn.dataset.tab)`.
- `app.js` 90–105: `tabsEl`, `tabScrollTarget`, `updateTabFades` (ztmavené okraje). Fungují pro libovolný
  počet tlačítek beze změny.
- Volání `showTab("…")` s literálem: ř. 825 `wordOfDay`, ř. 1017 `flashcards`, ř. 2172 `quiz`. Všechno
  jsou id panelů, takže zůstávají beze změny.
- `app.js` 2023–2030: globální Enter/mezerník pro „Dál“ hledá `quizNextBtn`/`typingNextBtn` s
  `offsetParent !== null`, tedy jen ve viditelném panelu. Skryté panely (`display: none`) to vylučují.
  AK28 proto platí, dokud se panely skrývají přes `display`. Přepínač na tom nic nemění.
- `app.js` 2250–2257: start zavolá `renderProgress()` a `startTypingRound()` (nastaví `typingRoundKey`),
  potom `if (returnTab) { remove; showTab(returnTab) }`. Prázdný řetězec se dnes nesmaže a neznámé id
  skryje všechny panely (prázdná stránka).
- `app.js` 2183: `isPlainObject` je `const` arrow až na konci souboru. Funkce volaná v sekci Tabs
  při startu ho **nesmí** použít, jinak skončí na TDZ `ReferenceError` a spadne celá aplikace.
- `app.js` 1315 `parseKanaRows(raw)`: vzor tolerantního čtení předvolby (try/JSON.parse → výchozí
  hodnota). Zápis předvoleb je v projektu bez try/catch (`localStorage.setItem` přímo).
- `style.css` 146–201: `.tabs` (flex, `overflow-x: auto`, maska okrajů), `.tab-btn` (podtržení
  `--accent`), `.tab-panel { display: none }`. `.chip` (ř. 1352) má padding `0.5rem 1rem` a `0.9rem` a
  aktivní je plně vybarvený `--accent`. `.lang-btn[aria-pressed="true"]` stylují stav přes aria. V
  CSS nejsou žádné `@media` a žádné `:focus-visible` (prohlížeč kreslí výchozí obrys).
- `i18n.js`: `tab.*` klíče 10 záložek. `tab.flashcards` používá i Slovo dne (`app.js` 958),
  `tab.wordOfDay` i tlačítko v prázdných Kartičkách. Grep: kromě popisků lišty žádný text neodkazuje
  na „Čtení“ jako záložku. „čtení a překlad“ a EN „Reading → kana“ znamenají výslovnost, ne záložku.
  Nápovědy zmiňují Kvíz, Psaní, Kartičky a Slovo dne, a ty názvy zůstávají. AK33 tedy splní samotná
  změna popisků.
- Testy (135, všechny zelené) `showTab`, lištu ani panely netestují. Extrakce: `fnSrc` (`^function x(` …
  `^}`), `constSrc` (`^const X = ` … první `;` na konci řádku). Víceřádkový literál pole objektů bez
  středníků uvnitř se tak dá vytáhnout.

## Zvažované varianty

### A) Kde žije mapování skupina → panely

| Varianta | Pro | Proti |
|---|---|---|
| **Konstanta `TAB_GROUPS` v `app.js` + statické HTML lišty a přepínačů, shodu hlídá test** (zvoleno) | Logika (validace, výchozí podzáložka, paměť) je čistá a jde testovat regexovou extrakcí. HTML zůstává čitelné a texty jdou přes `data-i18n` jako dnes. `applyStaticTexts` se nemění | Pořadí a obsah jsou zapsané dvakrát (JS + HTML). Rozjetí chytí test, ne kompilátor |
| Generovat lištu i přepínače z `TAB_GROUPS` v JS | Jediný zdroj | Navigace zmizí z `index.html`. Generování musí proběhnout před `applyStaticTexts` (ř. 53), nebo nastavovat texty samo. Větší diff a vzor, který jinde v projektu není |
| Odvodit skupiny z DOM (`data-group` na `<section>`) | Žádná konstanta | Čtení paměti by záviselo na DOM a nešlo by unit-testovat (požadavek AK16). Pořadí podzáložek by určovalo pořadí sekcí v HTML (quiz je dnes za progress) |

### B) Umístění přepínače v DOM

| Varianta | Pro | Proti |
|---|---|---|
| **Jeden `<div class="subtabs">` na skupinu v `<main>` nad všemi sekcemi, mimo `<section>`** (zvoleno) | Jedno místo pro každou skupinu, takže AK10 (stejné místo, nic neposkočí) platí z konstrukce. Fokus po kliknutí zůstane na tlačítku, protože přepínač se nepřepíná. Sekce ani jejich obsah se nemění | V DOM to není „uvnitř“ `<section>`. Vizuálně je přepínač nahoře nad nápovědou panelu, což je chování, které spec popisuje (viz Rozpory) |
| Kopie přepínače v každé sekci skupiny (6 kopií, 20 tlačítek) | Doslova „v panelu“ | Duplicitní markup a synchronizace aria mezi kopiemi. Tlačítko, na které uživatel klikl, se skryje (je v panelu, který odchází), takže klávesnice ztratí fokus. Kopie se můžou rozejít |
| Jeden společný přepínač pro obě skupiny, plněný JS | Méně HTML | Generovaný obsah a `innerHTML`/`createElement` navíc. Aria label se mění podle skupiny |

### C) API navigace

| Varianta | Pro | Proti |
|---|---|---|
| **`showTab(panelId)` zůstává jediným vstupem a odvodí si skupinu. Klik na skupinu = `showTab(panelToOpen(group, paměť))`** (zvoleno) | Stávající volání (3 literály, obnova po jazyku) se nemění. Obnovovací háky (Pokrok, Kartičky, Psaní, Slovo dne) zůstanou na jednom místě, klíčované id panelu | `showTab` má o 2 kroky víc (přepínač, paměť) |
| `showGroup(group)` + `showSubtab(id)` s rozdělenými háky | Oddělené pojmy | Háky by se musely volat ze dvou míst. Riziko, že se Psaní/Kartičky přestanou obnovovat při jedné z cest (AK22–AK24) |
| `showTab(groupId, panelId)` | Explicitní | Mění podpis a všechna volání |

### D) Klíč paměti podzáložek

| Varianta | Pro | Proti |
|---|---|---|
| **`hiragana-subtabs` = JSON objekt `{ "<groupId>": "<panelId>" }`, jen skupiny s podzáložkami** (zvoleno) | Čitelný v DevTools. Každá skupina se validuje zvlášť, takže poškozená hodnota jedné skupiny neovlivní druhou (AK16). Stejný vzor jako ostatní JSON předvolby | Id skupin se ukládají, takže musí být stabilní |
| Pole naposledy otevřených panelů `["grammar","typing"]` | Neukládá id skupin | Hůř čitelné. Pravidlo „první z pole, který patří do skupiny“ je méně zřejmé |
| Klíč pro každou skupinu (`hiragana-subtab-phrases`, …) | Bez JSON | Víc klíčů v seznamu předvoleb v `CLAUDE.md`. Přidání skupiny = nový klíč |
| Jen jeden řetězec „poslední podzáložka“ | Nejjednodušší | Porušuje AK13 (skupiny si drží podzáložku nezávisle) |

### E) Přístupnost přepínače

| Varianta | Pro | Proti |
|---|---|---|
| **`role="group"` + `aria-label` (název skupiny) a tlačítka s `aria-pressed`** (zvoleno) | Stejný vzor jako `.lang-switch` v projektu. Tab a Enter/mezerník fungují nativně. CSS styluje stav přes `[aria-pressed="true"]`, takže vzhled a stav pro čtečku se nemůžou rozejít | Čtečka neohlásí „záložka 2 ze 4“ |
| `role="tablist"`/`tab`/`tabpanel` + `aria-selected` | Sémanticky přesnější | Bez šipek a roving tabindex jde o neúplný vzor, kde čtečka slibuje ovládání, které nefunguje. Spec šipky výslovně nevyžaduje. `aria-controls` by musel ukazovat na sekce mimo přepínač |

## Zvolené řešení

1. **Konstanta skupin** (top-level, jednořádkové objekty, bez `;` uvnitř):
   ```js
   const TAB_GROUPS = [
     { id: "wordOfDay", panels: ["wordOfDay"] },
     { id: "flashcards", panels: ["flashcards"] },
     { id: "practice", panels: ["quiz", "typing"] },
     { id: "phrases", panels: ["sentences", "conversations", "grammar", "builder"] },
     { id: "kana", panels: ["read"] },
     { id: "progress", panels: ["progress"] },
   ];
   ```
   Pořadí pole = pořadí lišty, pořadí `panels` = pořadí přepínače, `panels[0]` = výchozí podzáložka (AK11).
   Pořadí lišty Slovo dne · Kartičky · Procvičování · Věty · Znaky · Pokrok určil Martin při
   schválení návrhu (spec, Rozhodnuto bod 4).
   **Id skupin se nekryjí s id panelů.** Skupina Věty je `phrases`, ne `sentences` (to je panel
   Příklady), aby záměna skupiny a panelu nemohla omylem fungovat. Jednoduché skupiny mají id
   rovné id panelu, kromě `kana` (panel `read`). Id `phrases` a `practice` se ukládají do
   `hiragana-subtabs`, takže se později nepřejmenovávají.

2. **Čisté helpery** (top-level `function`, bez DOM, závislé jen na `TAB_GROUPS`, **bez `isPlainObject`**):
   - `groupOfPanel(id)` vrátí objekt skupiny, do které panel patří, jinak `null` (neznámé id, `""`,
     `null`, id skupiny jako `"practice"`).
   - `parseSubtabs(raw)` vrátí `{ phrases, practice }`, tj. pro **každou** skupinu s ≥ 2 panely platné id
     panelu. Postup: `try { stored = JSON.parse(raw) } catch {}`, potom pro každou skupinu
     `v = stored !== null && typeof stored === "object" ? stored[g.id] : undefined` a
     `g.panels.includes(v) ? v : g.panels[0]`. `JSON.parse(null)` vrátí `null`, takže chybějící klíč
     nepotřebuje zvláštní větev. Ne-řetězce, id z jiné skupiny, pole i čísla neprojdou `includes`.
     Výsledek je vždy nový objekt.
   - `panelToOpen(groupId, memory)` vrátí pro jednoduchou skupinu `panels[0]`, pro skupinu s podzáložkami
     `memory[groupId]`, pokud patří do skupiny, jinak `panels[0]`. Pro neznámou skupinu vrátí `null`.

3. **Stav v paměti:** `const SUBTABS_KEY = "hiragana-subtabs";` a hned za ním
   `let subtabs = parseSubtabs(localStorage.getItem(SUBTABS_KEY));`. Obojí stojí v sekci `--- Tabs ---`
   **před** `showTab`. Za běhu se paměť čte jen z proměnné, takže se `localStorage` nepřečte znovu
   a selhání zápisu neovlivní běžící navigaci.

4. **`showTab(id)`** (podpis beze změny, id = id panelu):
   1. `const group = groupOfPanel(id); if (!group) return;` Neznámé id nic neskryje (AK3), takže
      prázdná stránka už nevznikne.
   2. `.tab-btn`: `active` podle `b.dataset.group === group.id`. Posun lišty na
      `.tab-btn[data-group="${group.id}"]` stávajícím `tabScrollTarget` (AK5).
   3. `.subtabs`: `s.hidden = s.dataset.group !== group.id`. V aktivním přepínači nastavit
      `aria-pressed` = `String(b.dataset.tab === id)`.
   4. `.tab-panel`: `active` podle `p.id === id` (beze změny).
   5. Paměť: pokud `group.panels.length > 1 && subtabs[group.id] !== id`, nastavit `subtabs[group.id] = id`
      a `localStorage.setItem(SUBTABS_KEY, JSON.stringify(subtabs))`. Paměť se tak zapíše při kliku,
      u odkazu (AK15) i u obnovy po jazyku. Zápis stojí před háky, aby výjimka v háku nezahodila paměť.
   6. Obnovovací háky **beze změny** a klíčované id panelu: `progress`, `flashcards`, `typing`
      (`typingRoundKey`), `wordOfDay`. Platí to pro klik na skupinu, podzáložku i odkaz (AK22–AK24).
      Klik na už aktivní podzáložku Příklady/Konverzace/Gramatika/Skládání/Kvíz nic neobnoví (okrajový
      případ „nic se nezmění“).
   Zvuk ani časovače se v `showTab` nespouštějí (AK29).

5. **Události:**
   - `.tab-btn` click → `showTab(panelToOpen(btn.dataset.group, subtabs))`. Klik na aktivní Věty tak otevře
     zapamatovanou, tedy právě otevřenou podzáložku (AK14).
   - `.subtab-btn` click → `showTab(btn.dataset.tab)` (AK9).

6. **Jazyk a návrat (`sessionStorage`, klíč beze změny):**
   - Přepnutí jazyka uloží `document.querySelector(".tab-panel.active").id`, tedy id panelu
     a podzáložky, místo `.tab-btn.active`.
   - Start: `const returnTab = sessionStorage.getItem(RETURN_TAB_KEY); sessionStorage.removeItem(RETURN_TAB_KEY);`
     a `if (returnTab !== null) showTab(groupOfPanel(returnTab) ? returnTab : "wordOfDay");`. Mazat se
     bude vždy, i prázdný řetězec (AK31). Staré hodnoty (`read`, `typing`, …) jsou platná id panelů,
     takže migrace není potřeba. `returnTab` má přednost před pamětí a přes krok 4.5 se stane
     zapamatovanou (AK30, okrajový případ „odporují si“).
   - Bez `returnTab` zůstává výchozí stav z HTML: aktivní Slovo dne (AK2).

7. **HTML.** Lišta:
   ```html
   <nav class="tabs">
     <button class="tab-btn active" data-group="wordOfDay" data-i18n="tab.wordOfDay">Slovo dne</button>
     <button class="tab-btn" data-group="flashcards" data-i18n="tab.flashcards">Kartičky</button>
     <button class="tab-btn" data-group="practice" data-i18n="group.practice">Procvičování</button>
     <button class="tab-btn" data-group="phrases" data-i18n="group.phrases">Věty</button>
     <button class="tab-btn" data-group="kana" data-i18n="tab.read">Znaky</button>
     <button class="tab-btn" data-group="progress" data-i18n="tab.progress">Pokrok</button>
   </nav>
   ```
   Přepínače stojí v `<main>` za oběma `.review-notice` a před `<section id="wordOfDay">`:
   ```html
   <div class="subtabs" data-group="practice" role="group" aria-label="Procvičování" data-i18n-label="group.practice" hidden>
     <button type="button" class="subtab-btn" data-tab="quiz" aria-pressed="true" data-i18n="tab.quiz">Kvíz</button>
     <button type="button" class="subtab-btn" data-tab="typing" aria-pressed="false" data-i18n="tab.typing">Psaní</button>
   </div>
   <div class="subtabs" data-group="phrases" role="group" aria-label="Věty" data-i18n-label="group.phrases" hidden>
     <button type="button" class="subtab-btn" data-tab="sentences" aria-pressed="true" data-i18n="tab.sentences">Příklady</button>
     <button type="button" class="subtab-btn" data-tab="conversations" aria-pressed="false" data-i18n="tab.conversations">Konverzace</button>
     <button type="button" class="subtab-btn" data-tab="grammar" aria-pressed="false" data-i18n="tab.grammar">Gramatika</button>
     <button type="button" class="subtab-btn" data-tab="builder" aria-pressed="false" data-i18n="tab.builder">Skládání</button>
   </div>
   ```
   Sekce zůstávají, jak jsou, včetně pořadí. Na viditelnost nemá pořadí sekcí vliv. Jednoduché
   skupiny přepínač nemají (AK4). Texty jdou přes stávající `applyStaticTexts` (`data-i18n`,
   `data-i18n-label`) a do `innerHTML` nic nového nejde.

8. **i18n – pravidlo klíčů:** `tab.<panelId>` = popisek panelu (podzáložka nebo jednoduchá skupina),
   `group.<groupId>` = popisek skupiny s podzáložkami.

   | Klíč | CS | EN | Změna |
   |---|---|---|---|
   | `tab.read` | Znaky | Kana | hodnota (bylo Čtení / Reading) |
   | `tab.sentences` | Příklady | Examples | hodnota (bylo Věty / Sentences) |
   | `tab.builder` | Skládání | Builder | hodnota (bylo Skládání vět / Sentence builder) |
   | `group.phrases` | Věty | Sentences | nový |
   | `group.practice` | Procvičování | Practice | nový |

   Ostatní `tab.*` se nemění. `tab.flashcards` a `tab.wordOfDay` použité mimo lištu dál sedí
   na názvy skupin (AK33).

9. **CSS** (jen proměnné motivu, takže funguje ve světlém i tmavém motivu bez zvláštních pravidel):
   Vzhled podtržených záložek určil Martin při schválení návrhu (spec, Rozhodnuto bod 5) místo
   původně navržených obrysových pilulek.
   - `.subtabs { display: flex; flex-wrap: wrap; margin: 0 0 1.25rem; }` – bez čáry na kontejneru.
   - `.subtabs[hidden] { display: none; }` – **nutné**, `display: flex` by jinak přebil `[hidden]`
     (stejná past jako `.row-chips[hidden]`).
   - Čáru kreslí každá položka sama (`box-shadow: inset 0 -1px 0 var(--border)`), takže při zalomení
     vede souvisle v každém řádku a řádky se nepřekrývají. `.subtab-btn` má `flex: 1 0 auto`, bez mezer,
     a `.subtabs::after { content: ""; flex: 1000 0 0; box-shadow: inset 0 -1px 0 var(--border); }`
     dotáhne čáru do konce posledního řádku. Na jednom řádku si tak položky drží přirozenou šířku,
     plný řádek nad zalomením si rozdělí jeho položky.
   - `.subtab-btn { background: none; border: none; padding: calc(0.5rem + 1px) 1rem; font-size: 0.9rem; color: var(--text-muted); cursor: pointer; white-space: nowrap; }`.
     Písmo a vodorovný padding jako `.chip`, 1 px navíc nahoře a dole nahrazuje obrys `.chip`, takže
     dotyková plocha odpovídá AK35. `box-shadow` na rozdíl od okraje nemění rozměr.
   - `.subtab-btn:hover { color: var(--text); }`
   - `.subtab-btn[aria-pressed="true"] { color: var(--accent); box-shadow: inset 0 -2px 0 var(--accent); cursor: default; }`
     – podtržení leží na téže čáře.
   - `.subtab-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }`
   - `@media (max-width: 480px) { .subtab-btn { padding: calc(0.5rem + 2px) 0.4rem; font-size: 0.85rem; } }`
     – na 360 px (obsah asi 312 px) se Příklady · Konverzace · Gramatika · Skládání vejdou do řádku,
     svislý padding drží výšku `.chip`.
   - **Aktivní podzáložka nemění `font-weight`.** Tučné písmo by tlačítko rozšířilo a sousedé by
     poskočili (AK10).
   - Podřízenost (AK36): hlavní lišta je 1rem text, aktivní tučně v `--text` s 3px podtržením a bez
     čáry pod lištou. Přepínač je menší text (0.9rem), aktivní v barvě `--accent` s 2px podtržením
     ležícím na tenké čáře přes celou šířku, bez tučného písma. Od nastavovacích `.chip` (pilulka
     s obrysem, aktivní plně vybarvená `--accent`) se liší tím, že nemá rámeček ani pozadí.
   - Mobil: s užšími položkami (`@media` výše) se 4 položky na 360 px vejdou do řádku. Kdyby se přesto
     zalomily (větší písmo), vypadá to díky čáře u každé položky správně a spec to povoluje. Hlavní
     lišta se nemění. 6 položek (EN nejdelší „Word of the day“) zabere
     zhruba 650 px, takže od 900 px se vejdou bez posouvání (AK34).

## Dopad na kód

- `index.html` – lišta 6 tlačítek s `data-group` (místo `data-tab`), dva `.subtabs` v `<main>`.
  Sekce beze změny. `?v=` se nemění.
- `app.js` – sekce `--- Tabs ---`: `TAB_GROUPS`, `SUBTABS_KEY`, `groupOfPanel`, `parseSubtabs`,
  `panelToOpen`, `let subtabs`, nový `showTab`, listenery `.tab-btn` (přes `data-group`)
  a `.subtab-btn`. Přepnutí jazyka (ř. 62) ukládá id aktivního panelu. Konec souboru: obnova
  `returnTab` s validací a vždy smazáním. Stávající `showTab("…")` volání a obnovovací háky
  se nemění.
- `i18n.js` – 3 změněné hodnoty a 2 nové klíče, vše v CS i EN.
- `style.css` – `.subtabs`, `.subtabs[hidden]`, `.subtab-btn`, `[aria-pressed="true"]`, `:focus-visible`.
  Za `.tab-panel` (ř. 201).
- `tests/tab-groups.test.js` – **nový** (viz Testy).
- `tests/backup.test.js` – do fixture uloženého `localStorage` přidat `"hiragana-subtabs"`, aby test
  potvrdil, že se do zálohy nedostane (AK16, AK38).
- `CLAUDE.md` – viz Úprava `CLAUDE.md`.
- `service-worker.js`, `manifest.json`, `data.js` – beze změny.

## Změny datového modelu

| Úložiště | Klíč | Změna |
|---|---|---|
| `localStorage` | `hiragana-subtabs` | **Nový**, předvolba. Tvar `{"phrases":"<panelId>","practice":"<panelId>"}`, např. `{"phrases":"grammar","practice":"typing"}`. Zapisuje ho jen `showTab`, čte ho jen `parseSubtabs`. Není v `BACKUP_KEYS` a obnova zálohy ho nemaže ani nemění (obnova prochází jen `BACKUP_KEYS`) |
| `sessionStorage` | `hiragana-return-tab` | Klíč beze změny. Hodnota = id panelu (podzáložky), stejný obor hodnot jako dnes. Nově se vždy smaže a neplatná hodnota vede na Slovo dne |
| `localStorage` | pokrok (`srs`, `kana-stats`, `activity`, `word-of-day`) a záloha | Beze změny, `BACKUP_VERSION` i `BACKUP_KEYS` zůstávají (AK38) |

Migrace není potřeba. Chybějící `hiragana-subtabs` znamená obě skupiny na první podzáložce.

## Testy

**Nový `tests/tab-groups.test.js`** (komentáře česky). Načte `index.html`, `i18n.js` (eval jako
`i18n.test.js`) a z `app.js` přes `constSrc`/`fnSrc` vytáhne `TAB_GROUPS`, `groupOfPanel`,
`parseSubtabs` a `panelToOpen`:

1. `TAB_GROUPS` přesně odpovídá tabulce Mapování (id a pořadí skupin, `panels` a jejich pořadí).
2. **AK39:** množina `<section id="…" class="tab-panel">` z `index.html` = sjednocení `panels`. Každý
   panel je právě v jedné skupině a každá skupina má ≥ 1 panel.
3. Lišta: `data-group` v `<nav class="tabs">` v pořadí = id `TAB_GROUPS`. `data-i18n` je `tab.<panel>`
   u jednoduché skupiny a `group.<id>` u ostatních. Přes `t()` CS = „Slovo dne · Kartičky ·
   Procvičování · Věty · Znaky · Pokrok“, EN = „Word of the day · Flashcards · Practice · Sentences ·
   Kana · Progress“ (AK1).
4. Přepínače: pro každou skupinu s ≥ 2 panely právě jeden `.subtabs[data-group]` s `role="group"`
   a `data-i18n-label`. `data-tab` tlačítek v pořadí = `panels`, každé tlačítko má `type="button"`
   a `aria-pressed`. CS/EN popisky podle AK6/AK7. Jednoduché skupiny přepínač nemají (AK4).
5. `groupOfPanel`: všech 10 id → správná skupina. `"x"`, `""`, `null`, `"phrases"`, `"practice"` → `null`.
6. **AK16 – tolerantní čtení `parseSubtabs`**, vždy bez výjimky a s klíči jen `phrases` a `practice`:
   - `null`, `""`, `"{"`, `"null"`, `"42"`, `"\"grammar\""`, `"[\"grammar\"]"` → `{ phrases: "sentences", practice: "quiz" }`,
   - `{"phrases":"typing","practice":"grammar"}` (prohozené skupiny) → výchozí obě,
   - `{"phrases":"grammar","practice":"nope"}` → `grammar` + `quiz` (jedna skupina neovlivní druhou),
   - `{"phrases":5,"practice":"typing"}` → `sentences` + `typing`,
   - `{"phrases":"grammar","practice":"typing","x":1}` → `grammar` + `typing`,
   - dvě volání vrátí různé objekty (mutace jednoho nepřenese stav).
7. `panelToOpen`: `"kana"` → `"read"`, `"progress"` → `"progress"` (paměť se ignoruje). `"phrases"`
   s pamětí `grammar` → `grammar`, s prázdnou pamětí → `sentences`, s cizím id → `sentences`.
   Neznámá skupina → `null`.
8. **AK21:** každé `showTab("…")` s literálem v `app.js` (`/\bshowTab\("([^"]+)"\)/g`) je id `.tab-panel`
   v `index.html`. Pojistka: nalezeny aspoň 3.
9. Zdrojové pojistky (styl jako `uz-znam.test.js`): přepnutí jazyka ukládá
   `document.querySelector(".tab-panel.active").id`. `SUBTABS_KEY` je `"hiragana-subtabs"` a v
   `const BACKUP_KEYS = [...]` není. `parseSubtabs` neobsahuje `isPlainObject` (TDZ při startu).

**`tests/backup.test.js`:** do fixture přidat `"hiragana-subtabs"` (stávající aserce „klíče zálohy =
`BACKUP_KEYS`“ tak pokryje i nový klíč).

Stávající `i18n.test.js` (stejné klíče CS/EN, klíče z `data-i18n*` existují, EN bez diakritiky,
`t("tab.quiz") === "Quiz"`) a `ui-copy.test.js` projdou beze změn. Očekávaný počet testů je zhruba
135 + 9 = 144. Do `CLAUDE.md` patří skutečné číslo z výstupu.

**Nejde unit-testovat (DOM):** přepínání, `aria-pressed` za běhu, posun lišty, zachování stavu Kvízu,
Psaní a Skládání, Enter u „Dál“ a vzhled. Ověří se ručně v kroku 4.

## Úprava `CLAUDE.md` (ve stejném commitu)

- **Taby:** „Hlavní lišta má 6 skupin (`TAB_GROUPS` v `app.js`): Slovo dne, Kartičky,
  Procvičování (Kvíz, Psaní), Věty (podzáložky Příklady `sentences`, Konverzace, Gramatika,
  Skládání `builder`), Znaky (panel `read`), Pokrok. `showTab(id)` bere id panelu a odvodí skupinu i podzáložku. Klik
  na skupinu otevře `panelToOpen(group, subtabs)`. Paměť podzáložek je v `hiragana-subtabs`
  (`parseSubtabs`). Po přepnutí jazyka se otevře panel z `hiragana-return-tab`.“
- **localStorage klíče:** mezi předvolby přidat `hiragana-subtabs`. `hiragana-return-tab` ze seznamu
  vyjmout a uvést zvlášť: „`sessionStorage`: `hiragana-return-tab` (id panelu otevřeného před
  přepnutím jazyka, po načtení se smaže)“.
- **Soubory → `docs/`:** doplnit `slouceni-zalozek.md` do design i specs.
- **Ověřování:** počet testů podle výstupu `node --test`.

## Plán implementace

Aplikace jde spustit po každém kroku.

1. **Konstanta, čisté helpery a jejich testy.** V `app.js` (sekce Tabs, před `showTab`) přidat
   `TAB_GROUPS`, `SUBTABS_KEY`, `groupOfPanel`, `parseSubtabs`, `panelToOpen` a `let subtabs`. Zatím je
   nic nevolá kromě inicializace `subtabs`. Do `tests/tab-groups.test.js` dát testy 1, 2, 5, 6, 7, 8 a
   z 9 část o `SUBTABS_KEY`/`isPlainObject`. Doplnit fixture v `backup.test.js`.
   _Hotovo:_ `node --test` je zelený a aplikace se v náhledu chová jako dřív (10 záložek, v konzoli
   žádná chyba).
2. **Navigace: HTML + i18n + `showTab`.** Nová lišta a dva `.subtabs` v `index.html`, i18n klíče (CS+EN),
   nový `showTab`, listenery, přepnutí jazyka a obnova `returnTab`. Do testů dát 3, 4 a zbytek 9.
   Bez CSS je přepínač funkční jako řada neostylovaných tlačítek (`div` bez `display: flex` respektuje
   `hidden`).
   _Hotovo:_ testy jsou zelené. V náhledu je 6 skupin, Věty/Procvičování přepínají panely a přepínač se
   u jednoduchých skupin neukazuje.
3. **CSS přepínače.** Pravidla z bodu 9 Zvoleného řešení (podtržené záložky).
   _Hotovo:_ ve světlém i tmavém motivu je aktivní podzáložka zřetelná, přepínač nevypadá jako druhá
   lišta ani jako nastavovací `.chip` a skrytý přepínač není vidět.
4. **Ruční ověření v Browser panelu** (port 8732, předtím odregistrovat service worker, protože drží
   starý shell):
   - čisté `localStorage`: aktivní je Slovo dne, Věty → Příklady, Procvičování → Kvíz (AK2, AK11),
   - Gramatika → Kartičky → Věty = Gramatika. Klik na aktivní Věty nechá Konverzaci (AK12, AK14).
     Skládání ve Větách a Psaní v Procvičování se drží nezávisle (AK13),
   - reload → Věty = Gramatika, Procvičování = Psaní. V DevTools `hiragana-subtabs` =
     `{"phrases":"grammar","practice":"typing"}` (AK16),
   - do `hiragana-subtabs` zapsat `{rozbité`, pak `{"phrases":"typing","practice":"typing"}` a reload →
     Příklady + Psaní, v konzoli bez chyby,
   - Psaní: skóre 3 a rozepsaný text → Kvíz → zpět, vše zůstane. Změna řad v Kvízu → Psaní = nové kolo
     (AK23, AK24). Kvíz s odhaleným „Dál“ → Psaní → Enter mimo pole nic neudělá → zpět, „Dál“ je vidět
     (AK25, AK28). Skládání a rozkliknuté řádky se zachovají (AK26, AK27),
   - Pokrok → „Procvičit“ se zapamatovaným Psaním → Procvičování/Kvíz, běží kolo, stránka nahoře (AK18).
     Slovo dne → Kartičky a Kartičky (prázdné) → Slovo dne (AK19, AK20),
   - Gramatika → EN → Sentences/Grammar, popisky anglicky (AK30). V DevTools
     `sessionStorage['hiragana-return-tab']='xyz'` a reload → Slovo dne a klíč smazaný (AK31),
   - šířka 360 px: lišta se posouvá s okraji a aktivní skupina se po „Procvičit“ posune do lišty bez
     posunu stránky. Přepínač Vět se zalomí a stránka nepřeteče (AK5, AK35). Šířka 900 px: 6 skupin
     v řádku (AK34). Tab/Enter/mezerník na podzáložkách a čtečka/DevTools Accessibility ukazuje
     `pressed` (AK8),
   - obnova zálohy → Slovo dne a `hiragana-subtabs` beze změny.
   _Hotovo:_ všechny body sedí.
5. **Dokumentace.** `CLAUDE.md` podle sekce výše a skutečný počet testů.
   _Hotovo:_ `node --test` je zelený a číslo v `CLAUDE.md` odpovídá výstupu.

`?v=` a `CACHE_NAME` se **nezvedají** (AK40). Zvednou se jednou před pushem.

## Rizika a co může selhat

- **TDZ při startu.** `subtabs` se inicializuje v sekci Tabs (ř. ~70), dlouho před `isPlainObject`
  (ř. 2183) i před `typingRoundKey` (ř. 1977). `parseSubtabs` proto nesmí volat nic deklarovaného
  přes `const`/`let` níž v souboru, jinak spadne celá aplikace. Hlídá to test 9. `showTab` čte
  `typingRoundKey` jen za běhu, ne při inicializaci, takže tam problém není (jako dnes).
- **`display: flex` přebije `hidden`.** Bez `.subtabs[hidden] { display: none }` by byly vidět oba
  přepínače na každé záložce.
- **HTML a `TAB_GROUPS` se rozejdou.** Při přidání panelu se musí upravit obojí. Testy 2–4 to hlasitě
  zachytí.
- **`showTab` s neznámým id je tichý no-op.** Překlep v novém odkazu by nic neudělal. Literály hlídá
  test 8, dynamická hodnota (`returnTab`) se validuje zvlášť.
- **Id skupin jsou uložená.** Přejmenování `phrases`/`practice` neškodí, paměť jen spadne na první
  podzáložku. Přesto patří do `CLAUDE.md` jako stabilní.
- **Selhání zápisu do `localStorage`** (plné úložiště, privátní režim) vyhodí výjimku při `setItem`.
  Zápis je až za přepnutím panelů a je v try/catch (varování do konzole), paměť běží v proměnné,
  takže navigace i obnova panelu (háky) proběhnou a ztratí se jen persistence.
- **Service worker** v náhledu ukáže starou lištu, dokud se neodregistruje (Ověřování v `CLAUDE.md`).
- **Časovače na pozadí** (Kvíz Poslech → znak přehraje otázku, i když je uživatel jinde) zůstávají.
  Spec to vědomě nechává.
- **`app.js` dál roste.** Je to známý dluh, mimo rozsah.

## Rozpory a upřesnění vůči spec

- **AK6 „nahoře v panelu“:** přepínač je v DOM mimo `<section>`, ale vizuálně je nahoře nad nápovědou
  a obsahem zobrazeného panelu, na stejném místě pro všechny podzáložky. Chování je stejné, jako spec
  popisuje, a díky tomu AK10 i fokus z klávesnice fungují bez duplikace. Pokud by Martin trval na
  doslovném umístění v `<section>`, znamená to variantu B2 (kopie) s jejími nevýhodami.
- **AK8:** zvoleno `aria-pressed` s `role="group"`, ne `aria-selected` s `tablist`. Spec připouští obojí.
- **AK33:** po grepu stačí změna popisků lišty a přepínače. Žádná nápověda neodkazuje na „Čtení“.
- **Pojmenování „Věty“:** i18n klíč `tab.sentences` teď znamená „Příklady“ a skupina Věty má
  `group.phrases`. Id panelu `sentences` se podle spec nepřejmenovává.

## Co tento návrh vědomě neřeší

- Aria stav hlavní lišty (`aria-current`/`aria-pressed` na `.tab-btn`). Dnes ho nemá, spec ho nežádá.
  Případně jde o drobný samostatný krok.
- WAI-ARIA tabs se šipkami, sticky přepínač, `#hash` v URL, tlačítko Zpět, swipe.
- Otevření naposledy otevřené skupiny po startu (výchozí zůstává Slovo dne).
- Zastavení zvuku a časovačů Kvízu/Psaní při odchodu z panelu.
- Změnu pořadí `<section>` v `index.html` (není potřeba, jen kosmetika diffu).
- Zvednutí `?v=` a `CACHE_NAME` (až před pushem).
