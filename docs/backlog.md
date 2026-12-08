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
Po kliknutí myší na záložku má první mezerník kartu otočit (teď zůstane fokus na tlačítku záložky). Šipky ←/→ mají kartu hodnotit jen tehdy, když fokus není na jiném tlačítku.

## Texty po UX kole
Nápověda k opakování (notice.review) má zmínit i „Už znám“. Anglické texty fc.know a wod.known rozlišit, ať nejsou obě „I know it“.

## Vizuální kontrola UX kola v prohlížeči
Projít v prohlížeči změny z commitu 7db4286: tmavý motiv, odskok na sekci z rychlých odkazů na desktopu, číslo v rohu možnosti Kvízu u dlouhých odpovědí. Opravit, co nesedí.
