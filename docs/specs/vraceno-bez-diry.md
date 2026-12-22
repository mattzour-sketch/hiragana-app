# Slovo dne: po zmizení „Vráceno“ nezůstane díra

> Business-analytická specifikace, popisuje chování, ne implementaci. Navazuje na
> `docs/specs/vratit-potvrzeni-zkratka.md` (kolo 3) a `docs/specs/vratit-zkratka-hned.md` (kolo 4).
> Jejich body platí beze změny kromě těch v části Co se mění proti dřívějším specs.
> Backlog: t-9e06bff1.

## Kontext

Martin: „Když ‚Vráceno: …‘ ve Slově dne zmizí, zůstane nad slovem prázdné místo do dalšího
překreslení. Ať rozložení vypadá v pořádku, ale nic pod prstem nebo myší neposkočí. Po půlnoci, když
je na obrazovce už jiné slovo, ať hláška nemate, ke kterému slovu patří.“

Dnešní stav (ověřeno v kódu):

- Potvrzení (`#wodStatus`) je pruh nad obsahem a odsouvá ho dolů. Po 4 s `expireWodStatus` text
  smaže, ale výšku i okraj nechá, aby stránka neposkočila. Tak vzniká díra.
- Pod potvrzením je případný odkaz „K opakování: N“, řádek pořadí („Dnešní slovo · 1 / N“)
  a indigový pruh se slovem.
- Vrácené a zobrazené slovo se zpravidla shodují, i po půlnoci. Liší se, když nový den vybere jiné
  slovo. Hláška „Vráceno: 犬“ nad jiným slovem pak vypadá, jako by patřila k němu.

## User stories

- Jako uživatel, který vrátil „Už znám“, chci po zmizení potvrzení vidět běžnou obrazovku bez díry.
- Jako uživatel chci, aby se při zmizení nic nepohnulo, abych neklepl na něco jiného.
- Jako uživatel, který vrací krok po půlnoci, chci poznat, že hláška patří k předchozímu slovu.

## Rozhodnutí

- **Potvrzení od začátku nezabírá místo navíc.** Obsah stojí hned po vrácení tam, kde by stál bez
  potvrzení. Při zmizení se tak nemá co posunout ani co zůstat prázdné.
- **Potvrzení smí na 4 s vizuálně nahradit řádek pořadí**, nic jiného. Jak přesně, určí architekt.
- **O doplnění textu rozhoduje jiné slovo, ne datum.** Liší-li se vrácené slovo od zobrazeného,
  hláška zní „Vráceno: 犬 (přijde později)“ / „Undone: 犬 (comes later)“. Jinak se text nemění.

## Akceptační kritéria

„Běžné rozložení“ = stejné slovo, stav a šířka okna po překreslení bez jakékoli hlášky. Polohy se
měří přes `getBoundingClientRect()`, shoda znamená rozdíl nejvýš 0,5 px.

### A. Rozložení

1. [ ] Given úspěšné vrácení ve Slově dne, When je potvrzení vidět, Then řádek pořadí,
   `.wod-head`, `.wod-word`, „Už znám“, první věta a „Naučeno“ mají stejnou polohu jako v běžném
   rozložení a stejná je i výška stránky.
2. [ ] Given viditelné potvrzení, When po 4 s zmizí, Then se poloha prvků z bodu 1, `scrollY` ani
   výška stránky nezmění, ani když je stránka odrolovaná.
3. [ ] Given potvrzení zmizelo, Then je obrazovka shodná s běžným rozložením: žádné prázdné místo,
   podklad ani okraj navíc a řádek pořadí je vidět celý.
4. [ ] Given viditelné potvrzení, Then nezakrývá odkaz „K opakování“, slovo, čtení, význam ani
   tlačítka a nezachytává klepnutí určená jim. Mizet smí jen řádek pořadí.
5. [ ] Given šířka 320, 375 a 1280 px, písmo prohlížeče 16 i 32 px a nejdelší slovo z `FLASHCARDS`
   v obou zněních a jazycích, Then je text potvrzení celý čitelný, nepřetéká do strany a platí
   body 1–4.
6. [ ] Given světlý i tmavý motiv, Then potvrzení zůstává zelené, text má kontrast aspoň 4,5 : 1
   a neprosvítá pod ním jiný text.
7. [ ] Given zobrazený i skrytý odkaz „K opakování“, Then platí body 1–4 v obou případech.

### B. Jiné slovo na obrazovce

8. [ ] Given „Už znám“ před půlnocí a vrácení po ní, When je zobrazené jiné slovo než vrácené,
   Then hláška zní „Vráceno: <vrácené slovo> (přijde později)“, anglicky
   „Undone: <word> (comes later)“.
9. [ ] Given vrácení po půlnoci, When je zobrazené totéž slovo, Then hláška zní jen
   „Vráceno: <slovo>“ / „Undone: <word>“.
10. [ ] Given viditelné potvrzení, When přejde půlnoc bez překreslení, Then se text ani slovo
    nezmění a potvrzení zmizí ve svém čase.
11. [ ] Given Kartičky, Then se text, vzhled ani chování jejich potvrzení nemění.

### C. Čtečka a fokus

12. [ ] Given úspěšné vrácení, Then se celý text oznámí přes `role="status"` jednou, i při
    opakovaném vrácení stejného slova. Live region je v DOM stále a před změnou textu.
13. [ ] Given zmizení potvrzení, Then se nic neoznámí a čtečka text na stránce nenajde. Řádek
    pořadí je pro čtečku dostupný po celou dobu.
14. [ ] Given úspěšné vrácení, Then je fokus na `.wod-word`, zmizení ho nezmění a rámeček fokusu
    není potvrzením zakrytý.
15. [ ] Given zmizení potvrzení, Then se slovo nepřekreslí: otevřený význam a rozbalené čtení
    věty zůstanou.

### D. Beze změny

16. [ ] Given odmítnuté vrácení (i v prázdném stavu), Then text, neutrální vzhled, místo v obsahu,
    fokus na hlášce i to, že sama nezmizí, jsou jako dnes.
17. [ ] Given poznámka po „Už znám“ s „Vrátit“, ochrana 700 ms, zkratka Ctrl/⌘+Z a rolování nahoru
    po vrácení, Then se nemění.
18. [ ] Given potvrzení, Then trvá 4 s a dřív zmizí každým překreslením slova. Starý čas nesmaže
    novější potvrzení ani jinou hlášku.
19. [ ] Given celá změna, Then se `localStorage`, `sessionStorage` ani záloha nemění a nepřibude
    závislost.

### E. Ověření

20. [ ] Given automatické testy, Then pokrývají: po 4 s nezůstane vyhrazená výška ani třída (dnešní
    test očekává opak), zmizení bez překreslení a změny fokusu, body 8 a 9 v obou jazycích,
    bod 16 a bod 18. Celé `node --test` projde.
21. [ ] Given kontrola v prohlížeči na 320, 375 a 1280 px v obou motivech, a na 320 px i s písmem
    32 px, Then jsou body 1–5 změřené před vrácením, s potvrzením a po něm a naměřené posuny v px
    jsou v závěrečné zprávě.
22. [ ] Given hotová změna, Then `CLAUDE.md` už nepopisuje prázdné místo po potvrzení, popisuje nové
    chování i znění pro jiné slovo, uvádí tuto spec a sedí v něm počet testů.

## Okrajové případy a chybové stavy

| Situace | Očekávané chování |
|---|---|
| Vrácení posledního slova z prázdného stavu | Ukáže se obnovené slovo, platí body 1–4. |
| Změna šířky okna nebo velikosti písma při viditelném potvrzení | Obsah odpovídá běžnému rozložení nové šířky, po zmizení nezůstane místo. |
| Appka na pozadí, čas mezitím doběhne | Po návratu potvrzení není vidět nebo hned zmizí, bez posunu. |
| Odchod na jiný panel během 4 s a návrat | Potvrzení není vidět, rozložení je běžné. |
| Klepnutí na „Už znám“ nebo větu ve chvíli zmizení | Zasáhne prvek, na který uživatel mířil. |
| Přepnutí jazyka nebo reload | Potvrzení zmizí, nikam se neukládá. |
| Odmítnuté vrácení po půlnoci | Dnešní text odmítnutí, bez doplnění. |

## Co se mění proti dřívějším specs

- **Kolo 4**, rozhodnutí „Místo po potvrzení zůstane prázdné do dalšího překreslení“, bod 13,
  předpoklad o prázdném místě a řádek „Změna šířky okna po zmizení“: nahrazuje část A.
  Bod 12 (nic se nepohne) platí dál.
- **Kolo 3**, bod 2: potvrzení už nemusí stát na místě poznámky ani mít její rozměry, zelené
  zůstává. Řádek o vrácení po půlnoci a neměnný text z kola 4 (bod 23) doplňuje část B.

## Mimo rozsah

- Kartičky, délka zobrazení, text a vzhled odmítnutí a poznámky „Už znám“.
- Který den a které slovo se po půlnoci vybere.
- Posun obsahu při samotném klepnutí na „Vrátit“, kdy zmizí poznámka „Už znám“.

## Předpoklady

- PŘEDPOKLAD: Skrýt na 4 s řádek pořadí je přijatelné. Není k ovládání a hned se vrátí.
- PŘEDPOKLAD: „Neposkočí“ se týká samovolného zmizení. Při klepnutí na „Vrátit“ se obrazovka
  překreslí jako dnes a před druhým klepnutím chrání 700 ms.
- PŘEDPOKLAD: Trvale vyhrazené prázdné místo nad slovem není řešení, díra by tam byla pořád.
- PŘEDPOKLAD: „(přijde později)“ stačí. Platí při každém rozdílu slov, i kdyby nevznikl půlnocí.
- PŘEDPOKLAD: Pro delší znění stačí také 4 s.
- PŘEDPOKLAD: Velký text znamená písmo prohlížeče 32 px, tedy dvojnásobek výchozího.

## Otevřené otázky

- Žádné.
