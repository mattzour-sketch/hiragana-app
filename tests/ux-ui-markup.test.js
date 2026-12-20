"use strict";
// Statické kontroly index.html k vylepšení UX/UI (U4–U8): aria-keyshortcuts,
// rychlé odkazy na sekce v Gramatice a Znacích, sbalitelná pravidla v Pokroku.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const indexSrc = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const cssSrc = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");

// HTML jednoho panelu <section id="…" class="tab-panel">.
const panel = (id) => {
  const m = indexSrc.match(new RegExp(`<section id="${id}" class="tab-panel[^"]*">([\\s\\S]*?)</section>`));
  assert.ok(m, "panel " + id);
  return m[1];
};
const tagWithId = (html, id) => {
  const m = html.match(new RegExp(`<[a-z0-9]+\\b[^>]*\\sid="${id}"[^>]*>`));
  return m ? m[0] : null;
};

test("aria-keyshortcuts na kartě a na ✓/✗ (A11)", () => {
  assert.match(tagWithId(indexSrc, "flashcard"), /aria-keyshortcuts="Space Enter"/);
  assert.match(tagWithId(indexSrc, "flashcardKnowBtn"), /aria-keyshortcuts="ArrowRight"/);
  assert.match(tagWithId(indexSrc, "flashcardDontKnow"), /aria-keyshortcuts="ArrowLeft"/);
});

test("Vrátit: karta jde zaměřit (tabindex=-1, ne tlačítko), Vrátit má zkratku Ctrl/⌘+Z", () => {
  const cardTag = tagWithId(indexSrc, "flashcard");
  assert.match(cardTag, /\stabindex="-1"/);
  assert.doesNotMatch(cardTag, /role="button"/);
  const undo = tagWithId(indexSrc, "flashcardUndo");
  assert.match(undo, /aria-keyshortcuts="Control\+Z Meta\+Z"/);
  assert.doesNotMatch(undo, /Backspace/, "Backspace není zkratka (rozhodnutí po user-advocate)");
  // Rámeček fokusu kopíruje zaoblení stěn karty.
  const rule = cssSrc.match(/^\.flashcard \{([^}]*)\}/m);
  assert.ok(rule, "pravidlo .flashcard");
  assert.match(rule[1], /border-radius: 18px;/);
});

// Odkazy v <nav class="… section-links"> panelu: [href bez #, klíč textu].
const sectionLinks = (html) => {
  const nav = html.match(/<nav class="[^"]*\bsection-links\b[^"]*"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(nav, "chybí .section-links");
  return [...nav[1].matchAll(/<a class="chip section-link" href="#(\w+)" data-i18n="([\w.]+)">/g)].map((m) => [m[1], m[2]]);
};

// Každý cíl odkazu je ve stejném panelu a je to nadpis .section-target.
const assertTargets = (html, links) => {
  for (const [id] of links) {
    const tag = tagWithId(html, id);
    assert.ok(tag, `cíl #${id} není ve stejném panelu`);
    assert.match(tag, /^<h2\b/, id);
    assert.match(tag, /class="section-target"/, id);
    assert.match(tag, /tabindex="-1"/, id);
  }
};

test("Gramatika: rychlé odkazy nad prvním nadpisem, v pořadí sekcí (B1)", () => {
  const html = panel("grammar");
  const links = sectionLinks(html);
  assert.deepStrictEqual(links, [
    ["grStructure", "gr.linkStructure"], ["grParticles", "gr.linkParticles"],
    ["grPatterns", "gr.linkPatterns"], ["grCounters", "gr.linkCounters"],
  ]);
  assert.ok(html.indexOf("section-links") < html.indexOf("<h2"), "odkazy musí být nad prvním nadpisem");
  assertTargets(html, links);
  assert.match(tagWithId(html, "grStructure"), /data-i18n="gr.structure"/);
  assert.match(tagWithId(html, "grParticles"), /data-i18n="gr.particles"/);
  assert.match(tagWithId(html, "grPatterns"), /data-i18n="gr.patterns"/);
  assert.match(tagWithId(html, "grCounters"), /data-i18n="gr.counters"/);
});

test("Znaky: odkazy Hiragana a Katakana pod nápovědou (B2)", () => {
  const html = panel("read");
  const links = sectionLinks(html);
  assert.deepStrictEqual(links, [["readHiragana", "cat.hiragana"], ["readKatakana", "cat.katakana"]]);
  assert.ok(html.indexOf('data-i18n="read.hint"') < html.indexOf("section-links"));
  assert.ok(html.indexOf("section-links") < html.indexOf("<h2"));
  assertTargets(html, links);
  assert.match(tagWithId(html, "readHiragana"), /data-i18n="read.basic"/);
  assert.match(tagWithId(html, "readKatakana"), /data-i18n="read.kataBasic"/);
});

// Číslo v rohu možnosti Kvízu se nesmí dotýkat dlouhé odpovědi (AC5 vizuální kontroly).
test("Kvíz: od 820 px má .option-btn boční padding ≥ 1.2rem kvůli číslu v rohu", () => {
  const block = cssSrc.match(/@media \(min-width: 820px\) \{\s*\.quiz-options \{[\s\S]*?\.option-btn \{([^}]*)\}\s*\.option-btn::after \{/);
  assert.ok(block, "chybí blok s číslem v rohu možnosti");
  const pad = block[1].match(/padding-inline:\s*([\d.]+)rem\s*;/);
  assert.ok(pad, "chybí padding-inline v rem");
  assert.ok(parseFloat(pad[1]) >= 1.2, `padding-inline ${pad[1]}rem je menší než 1.2rem`);
});

test("Pokrok: pravidla ve sbaleném <details> mezi úvodem a Opakováním (C1–C3)", () => {
  const html = panel("progress");
  const m = html.match(/<details\b[^>]*id="progressRules"[^>]*>([\s\S]*?)<\/details>/);
  assert.ok(m, "chybí <details id=\"progressRules\">");
  assert.doesNotMatch(m[0].match(/<details\b[^>]*>/)[0], /\sopen\b/);
  assert.match(m[1], /<summary data-i18n="prog.howCounted">/);
  assert.match(m[1], /data-i18n="prog.rules"/);
  const at = html.indexOf("progressRules");
  assert.ok(html.indexOf('data-i18n="prog.hint"') < at);
  assert.ok(at < html.indexOf('data-i18n="prog.review"'));
});
