"use strict";
// Sloučení záložek do skupin (docs/specs/slouceni-zalozek.md): TAB_GROUPS v app.js
// odpovídá liště a přepínačům podzáložek v index.html, každý panel patří právě
// do jedné skupiny, paměť podzáložek (hiragana-subtabs) se čte tolerantně a odkazy
// showTab("…") míří na existující panely.
// Spustit z adresáře hiragana-app:  node --test
//
// Testy načítají REÁLNÉ funkce z ../app.js.

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const appSrc = read("app.js");
const indexSrc = read("index.html");

const grab = (re, name) => {
  const m = appSrc.match(re);
  if (!m) throw new Error("V app.js chybí " + name);
  return m[0];
};
const fnSrc = (name) => grab(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"), name);
const constSrc = (name) => grab(new RegExp("^const " + name + " = [\\s\\S]*?;$", "m"), name);

// Záměrně bez isPlainObject: parseSubtabs běží při startu nad ním (TDZ),
// takže kdyby ho použil, spadne tady i v aplikaci.
const box = {};
eval(
  read("i18n.js") + "\n" +
  constSrc("TAB_GROUPS") + "\n" + constSrc("SUBTABS_KEY") + "\n" +
  ["groupOfPanel", "parseSubtabs", "panelToOpen"].map(fnSrc).join("\n") +
  "\n; Object.assign(box, { TAB_GROUPS, SUBTABS_KEY, groupOfPanel, parseSubtabs, panelToOpen, t," +
  " setLang: (l) => { lang = l; } });"
);
const { TAB_GROUPS, SUBTABS_KEY, groupOfPanel, parseSubtabs, panelToOpen, t, setLang } = box;

// Tabulka Mapování ze specifikace (pořadí lišty i podzáložek).
const MAPPING = [
  { id: "wordOfDay", panels: ["wordOfDay"] },
  { id: "flashcards", panels: ["flashcards"] },
  { id: "practice", panels: ["quiz", "typing"] },
  { id: "phrases", panels: ["sentences", "conversations", "grammar", "builder"] },
  { id: "kana", panels: ["read"] },
  { id: "progress", panels: ["progress"] },
];
const DEFAULTS = { practice: "quiz", phrases: "sentences" };

// Atribut z textu otevírací značky.
const attr = (tag, name) => {
  const m = tag.match(new RegExp("\\s" + name + "=\"([^\"]*)\""));
  return m ? m[1] : null;
};
// Tlačítka z kusu HTML: otevírací značka + text.
const buttons = (html) =>
  [...html.matchAll(/(<button\b[^>]*>)([\s\S]*?)<\/button>/g)].map((m) => ({ tag: m[1], text: m[2].trim() }));

const navHtml = indexSrc.match(/<nav class="tabs">([\s\S]*?)<\/nav>/)[1];
const barButtons = buttons(navHtml);
const switchers = [...indexSrc.matchAll(/(<div class="subtabs"[^>]*>)([\s\S]*?)<\/div>/g)]
  .map((m) => ({ tag: m[1], buttons: buttons(m[2]) }));
const panelIds = [...indexSrc.matchAll(/<section id="([^"]+)" class="tab-panel[" ]/g)].map((m) => m[1]);

const labelsIn = (l, keys) => { setLang(l); const out = keys.map((k) => t(k)); setLang("cs"); return out; };

test("TAB_GROUPS odpovídá tabulce Mapování", () => {
  assert.deepStrictEqual(JSON.parse(JSON.stringify(TAB_GROUPS)), MAPPING);
});

test("každý .tab-panel patří právě do jedné skupiny a každá skupina má panel (AK39)", () => {
  assert.strictEqual(panelIds.length, 10, "v index.html má být 10 panelů");
  const all = TAB_GROUPS.flatMap((g) => g.panels);
  assert.deepStrictEqual([...all].sort(), [...panelIds].sort());
  assert.strictEqual(new Set(all).size, all.length, "panel ve dvou skupinách");
  for (const g of TAB_GROUPS) assert.ok(g.panels.length >= 1, g.id);
  // Id skupin s podzáložkami se nekryje s id panelu (záměna by omylem fungovala).
  for (const g of TAB_GROUPS.filter((x) => x.panels.length > 1)) assert.ok(!all.includes(g.id), g.id);
});

test("hlavní lišta: skupiny v pořadí TAB_GROUPS a popisky CS/EN (AK1)", () => {
  assert.deepStrictEqual(barButtons.map((b) => attr(b.tag, "data-group")), TAB_GROUPS.map((g) => g.id));
  assert.ok(barButtons.every((b) => attr(b.tag, "data-tab") === null), "lišta už nemá data-tab");
  const keys = barButtons.map((b) => attr(b.tag, "data-i18n"));
  assert.deepStrictEqual(keys, TAB_GROUPS.map((g) => (g.panels.length > 1 ? `group.${g.id}` : `tab.${g.panels[0]}`)));
  assert.strictEqual(labelsIn("cs", keys).join(" · "), "Slovo dne · Kartičky · Procvičování · Věty · Znaky · Pokrok");
  assert.strictEqual(labelsIn("en", keys).join(" · "), "Word of the day · Flashcards · Practice · Sentences · Kana · Progress");
  // Statický text v HTML je česká verze (než ji přepíše applyStaticTexts).
  assert.deepStrictEqual(barButtons.map((b) => b.text), labelsIn("cs", keys));
  // Výchozí aktivní je Slovo dne (AK2).
  assert.deepStrictEqual(barButtons.filter((b) => /class="tab-btn active"/.test(b.tag)).map((b) => attr(b.tag, "data-group")), ["wordOfDay"]);
});

test("přepínače podzáložek jen u skupin s více panely, v pořadí panels (AK4, AK6–AK8)", () => {
  const multi = TAB_GROUPS.filter((g) => g.panels.length > 1);
  assert.deepStrictEqual(switchers.map((s) => attr(s.tag, "data-group")).sort(), multi.map((g) => g.id).sort());
  for (const g of multi) {
    const s = switchers.find((x) => attr(x.tag, "data-group") === g.id);
    assert.strictEqual(attr(s.tag, "role"), "group", g.id);
    assert.strictEqual(attr(s.tag, "data-i18n-label"), `group.${g.id}`, g.id);
    assert.strictEqual(attr(s.tag, "aria-label"), t(`group.${g.id}`), g.id);
    assert.ok(/\shidden[\s>]/.test(s.tag), `${g.id}: přepínač je na startu skrytý`);
    assert.deepStrictEqual(s.buttons.map((b) => attr(b.tag, "data-tab")), g.panels);
    for (const b of s.buttons) {
      assert.strictEqual(attr(b.tag, "type"), "button");
      assert.strictEqual(attr(b.tag, "class"), "subtab-btn");
      assert.strictEqual(attr(b.tag, "data-i18n"), `tab.${attr(b.tag, "data-tab")}`);
      assert.strictEqual(attr(b.tag, "aria-pressed"), String(attr(b.tag, "data-tab") === g.panels[0]));
    }
    assert.deepStrictEqual(s.buttons.map((b) => b.text), labelsIn("cs", g.panels.map((p) => `tab.${p}`)));
  }
  const labels = (l, id) => labelsIn(l, TAB_GROUPS.find((g) => g.id === id).panels.map((p) => `tab.${p}`)).join(" · ");
  assert.strictEqual(labels("cs", "phrases"), "Příklady · Konverzace · Gramatika · Skládání");
  assert.strictEqual(labels("en", "phrases"), "Examples · Conversations · Grammar · Builder");
  assert.strictEqual(labels("cs", "practice"), "Kvíz · Psaní");
  assert.strictEqual(labels("en", "practice"), "Quiz · Typing");
});

test("groupOfPanel: id panelu → skupina, cokoli jiného → null", () => {
  for (const g of MAPPING) {
    for (const p of g.panels) assert.strictEqual(groupOfPanel(p).id, g.id, p);
  }
  for (const v of ["x", "", null, undefined, "phrases", "practice", "kana"]) {
    assert.strictEqual(groupOfPanel(v), null, String(v));
  }
});

test("parseSubtabs: chybějící nebo nečitelná hodnota → první podzáložky (AK11, AK16)", () => {
  for (const raw of [null, "", "{", "{rozbité", "null", "42", "true", '"grammar"', '["grammar"]', "{}"]) {
    assert.deepStrictEqual(parseSubtabs(raw), DEFAULTS, String(raw));
  }
});

test("parseSubtabs: každá skupina se ověřuje zvlášť (AK13, AK16)", () => {
  const p = (v) => parseSubtabs(JSON.stringify(v));
  assert.deepStrictEqual(p({ phrases: "grammar", practice: "typing" }), { phrases: "grammar", practice: "typing" });
  // Id z jiné skupiny neprojde.
  assert.deepStrictEqual(p({ phrases: "typing", practice: "grammar" }), DEFAULTS);
  // Neplatná hodnota jedné skupiny neovlivní druhou.
  assert.deepStrictEqual(p({ phrases: "grammar", practice: "nope" }), { phrases: "grammar", practice: "quiz" });
  assert.deepStrictEqual(p({ phrases: 5, practice: "typing" }), { phrases: "sentences", practice: "typing" });
  assert.deepStrictEqual(p({ phrases: ["grammar"], practice: { x: 1 } }), DEFAULTS);
  // Cizí klíče se zahodí, jednoduché skupiny se neukládají.
  assert.deepStrictEqual(p({ phrases: "builder", practice: "typing", x: 1, kana: "read" }), { phrases: "builder", practice: "typing" });
  // Vždy nový objekt: úprava jednoho výsledku se nepřenese do dalšího.
  const a = parseSubtabs(null);
  a.phrases = "grammar";
  assert.deepStrictEqual(parseSubtabs(null), DEFAULTS);
});

test("panelToOpen: zapamatovaná podzáložka, jinak první panel skupiny", () => {
  const memory = { phrases: "grammar", practice: "typing" };
  assert.strictEqual(panelToOpen("kana", memory), "read");
  assert.strictEqual(panelToOpen("progress", { progress: "quiz" }), "progress");
  assert.strictEqual(panelToOpen("wordOfDay", {}), "wordOfDay");
  assert.strictEqual(panelToOpen("phrases", memory), "grammar");
  assert.strictEqual(panelToOpen("practice", memory), "typing");
  assert.strictEqual(panelToOpen("phrases", {}), "sentences");
  assert.strictEqual(panelToOpen("phrases", { phrases: "typing" }), "sentences");
  assert.strictEqual(panelToOpen("practice", undefined), "quiz");
  assert.strictEqual(panelToOpen("xyz", memory), null);
  assert.strictEqual(panelToOpen("grammar", memory), null, "id panelu není id skupiny");
});

test("každé showTab(\"…\") v app.js míří na existující panel (AK21)", () => {
  const ids = [...appSrc.matchAll(/\bshowTab\("([^"]+)"\)/g)].map((m) => m[1]);
  assert.ok(ids.length >= 3, `nalezeno jen ${ids.length} volání`);
  assert.deepStrictEqual(ids.filter((id) => !panelIds.includes(id)), []);
});

test("paměť podzáložek je předvolba mimo zálohu a čte se při startu bezpečně", () => {
  assert.strictEqual(SUBTABS_KEY, "hiragana-subtabs");
  const backupKeys = grab(/^const BACKUP_KEYS = .*$/m, "BACKUP_KEYS");
  assert.ok(!/SUBTABS_KEY|hiragana-subtabs/.test(backupKeys), backupKeys);
  assert.doesNotMatch(fnSrc("parseSubtabs"), /isPlainObject/);
  // Inicializace paměti stojí za TAB_GROUPS a SUBTABS_KEY a před showTab.
  const at = (s) => { const i = appSrc.indexOf(s); assert.ok(i >= 0, s); return i; };
  const init = at("let subtabs = parseSubtabs(localStorage.getItem(SUBTABS_KEY));");
  assert.ok(at("const TAB_GROUPS = ") < init && at("const SUBTABS_KEY = ") < init && init < at("function showTab("));
});
