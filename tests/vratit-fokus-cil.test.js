"use strict";
// Vrátit – zkratka a fokus (docs/specs/vratit-zkratka-srozumitelnost.md, AC7, AC16, AC19, AC20):
// prvky, které po vrácení dostanou fokus (karta #flashcard, slovo .wod-word, hláška
// .wod-undo-failed), musí SKUTEČNÉ keyTargetKind zařadit jako „other“, ne jako „control“.
// Jinak by šipky na kartě s fokusem nehodnotily a mezerník/Enter by ji neotočil.
// Atributy prvků se berou ze skutečného index.html a app.js, selektory z keyTargetKind
// vyhodnocuje malý matcher (tag, .třída, #id, [atribut], [atribut="hodnota"], :not(.třída),
// potomek).
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");
const indexSrc = fs.readFileSync(path.join(root, "index.html"), "utf8");
const fnSrc = (name) => {
  const m = appSrc.match(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"));
  if (!m) throw new Error("Nenalezeno v app.js: " + name);
  return m[0];
};
const box = {};
eval(fnSrc("keyTargetKind") + "\n" + fnSrc("shortcutAction") +
  "\n; box.keyTargetKind = keyTargetKind; box.shortcutAction = shortcutAction;");
const { keyTargetKind, shortcutAction } = box;

// Atributy otevírací značky: '<div class="a b" id="x" tabindex="-1">' → {tag, attrs}.
function parseTag(tagSrc) {
  const tag = /^<([a-z0-9]+)/i.exec(tagSrc)[1].toLowerCase();
  const attrs = {};
  for (const m of tagSrc.matchAll(/\s([a-z-]+)(?:="([^"]*)")?/gi)) attrs[m[1].toLowerCase()] = m[2] ?? "";
  return { tag, attrs };
}

// Jednoduchý selektor (bez čárky a mezery) proti jednomu prvku.
function matchSimple(node, sel) {
  let rest = sel;
  const tagM = /^[a-z][a-z0-9]*/i.exec(rest);
  if (tagM) {
    if (node.tag !== tagM[0].toLowerCase()) return false;
    rest = rest.slice(tagM[0].length);
  }
  while (rest) {
    let m;
    if ((m = /^\.([\w-]+)/.exec(rest))) {
      if (!(node.attrs.class || "").split(/\s+/).includes(m[1])) return false;
    } else if ((m = /^#([\w-]+)/.exec(rest))) {
      if (node.attrs.id !== m[1]) return false;
    } else if ((m = /^\[([\w-]+)(?:="([^"]*)")?\]/.exec(rest))) {
      if (!(m[1] in node.attrs)) return false;
      if (m[2] !== undefined && node.attrs[m[1]] !== m[2]) return false;
    } else if ((m = /^:not\(([^)]*)\)/.exec(rest))) {
      if (matchSimple(node, m[1])) return false;
    } else {
      throw new Error("Matcher neumí: " + rest);
    }
    rest = rest.slice(m[0].length);
  }
  return true;
}

// Prvek s řetězem předků; closest() jako v DOM (prvek sám, pak předci).
function makeEl(chain) {
  const nodes = chain.map((n) => ({ ...n }));
  for (let i = 0; i < nodes.length; i++) {
    const startAt = i;
    nodes[i].closest = (selector) => {
      for (const part of selector.split(",").map((s) => s.trim())) {
        const steps = part.split(/\s+/);
        for (let j = startAt; j < nodes.length; j++) {
          if (!matchSimple(nodes[j], steps[steps.length - 1])) continue;
          // Předchůdci selektoru (potomek) hledáme výš v řetězu.
          let k = j + 1;
          let ok = true;
          for (let s = steps.length - 2; s >= 0; s--) {
            while (k < nodes.length && !matchSimple(nodes[k], steps[s])) k++;
            if (k >= nodes.length) { ok = false; break; }
            k++;
          }
          if (ok) return nodes[j];
        }
      }
      return null;
    };
  }
  return nodes[0];
}

const tagWithId = (src, id) => {
  const m = new RegExp(`<[a-z0-9]+[^>]*\\sid="${id}"[^>]*>`, "i").exec(src);
  if (!m) throw new Error("Značka s id nenalezena: " + id);
  return m[0];
};
const activePanel = (id) => ({ tag: "section", attrs: { class: "tab-panel active", id } });
const body = { tag: "body", attrs: {} };

const cardNode = parseTag(tagWithId(indexSrc, "flashcard"));
const stageNode = { tag: "div", attrs: { class: "flashcard-stage" } };
const cardEl = makeEl([cardNode, stageNode, activePanel("flashcards"), body]);

// .wod-word a hláška z šablony renderWordOfDay ve skutečném app.js.
const wodWordTag = /<div class="wod-word"[^>]*>/.exec(appSrc)[0];
const wodFailedTag = /<p class="wod-known-note wod-undo-failed"[^>]*>/.exec(appSrc)[0];
const wodHead = { tag: "div", attrs: { class: "wod-head" } };
const wodContent = { tag: "div", attrs: { id: "wodContent" } };
const wodWordEl = makeEl([parseTag(wodWordTag), wodHead, wodContent, activePanel("wordOfDay"), body]);
const wodFailedEl = makeEl([parseTag(wodFailedTag), wodContent, activePanel("wordOfDay"), body]);

const key = (k, extra = {}) => ({ key: k, code: k === " " ? "Space" : k, repeat: false,
  ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, ...extra });
const cardCtx = (extra = {}) => ({ panel: "flashcards", cardShown: true, cardRevealed: true,
  optionCount: 0, optionsEnabled: false, undoAvailable: false, ...extra });

test("matcher sám: tlačítko a pole třídí jako dřív (kontrola testovací pomůcky)", () => {
  const btn = makeEl([{ tag: "button", attrs: { id: "flashcardUndo", class: "undo-btn" } },
    { tag: "p", attrs: { id: "srsHint" } }, activePanel("flashcards"), body]);
  assert.strictEqual(keyTargetKind(btn, "review"), "control");
  const know = makeEl([{ tag: "button", attrs: { class: "know-btn know-btn-yes" } }, activePanel("flashcards"), body]);
  assert.strictEqual(keyTargetKind(know, "review"), "rate");
  const chip = makeEl([{ tag: "button", attrs: { class: "chip", "data-mode": "all" } },
    { tag: "div", attrs: { id: "flashcardModeChips" } }, activePanel("flashcards"), body]);
  assert.strictEqual(keyTargetKind(chip, "review"), "otherMode");
  const hidden = makeEl([cardNode, stageNode, { tag: "section", attrs: { class: "tab-panel", id: "flashcards" } }, body]);
  assert.strictEqual(keyTargetKind(hidden, "review"), "other");
  const input = makeEl([{ tag: "input", attrs: {} }, activePanel("typing"), body]);
  assert.strictEqual(keyTargetKind(input, "review"), "field");
});

test("karta #flashcard s tabindex je pro zkratky „other“: šipky hodnotí, mezerník/Enter otočí, Ctrl+Z vrátí (AC7, AC16, AC19)", () => {
  assert.ok("tabindex" in cardNode.attrs, "karta má tabindex (fokus po vrácení)");
  assert.strictEqual(cardNode.attrs.tabindex, "-1", "karta není v pořadí Tabu");
  const kind = keyTargetKind(cardEl, "review");
  assert.strictEqual(kind, "other");
  assert.deepStrictEqual(shortcutAction(key("ArrowRight"), kind, cardCtx()), { action: "know" });
  assert.deepStrictEqual(shortcutAction(key("ArrowLeft"), kind, cardCtx()), { action: "dontKnow" });
  assert.deepStrictEqual(shortcutAction(key(" "), kind, cardCtx()), { action: "flip" });
  assert.deepStrictEqual(shortcutAction(key("Enter"), kind, cardCtx()), { action: "flip" });
  assert.deepStrictEqual(shortcutAction(key("z", { ctrlKey: true }), kind, cardCtx({ undoAvailable: true })), { action: "undo" });
});

test("slovo .wod-word a hláška .wod-undo-failed s fokusem: Ctrl+Z vrátí jen s vratným krokem, jiné klávesy nic (AC20, AC21)", () => {
  const wodCtx = (extra = {}) => ({ panel: "wordOfDay", cardShown: false, cardRevealed: false,
    optionCount: 0, optionsEnabled: false, undoAvailable: false, ...extra });
  for (const el of [wodWordEl, wodFailedEl]) {
    const kind = keyTargetKind(el, "review");
    assert.strictEqual(kind, "other");
    for (const k of [" ", "Enter", "ArrowLeft", "ArrowRight", "Backspace"]) {
      assert.strictEqual(shortcutAction(key(k), kind, wodCtx({ undoAvailable: true })), null, k);
    }
    assert.deepStrictEqual(shortcutAction(key("z", { metaKey: true }), kind, wodCtx({ undoAvailable: true })), { action: "undo" });
    assert.strictEqual(shortcutAction(key("z", { ctrlKey: true }), kind, wodCtx()), null);
  }
});
