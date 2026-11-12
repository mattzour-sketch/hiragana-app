"use strict";
// Přibalená písma (fonts/): appka za běhu nevolá cizí server, každé písmo
// z @font-face existuje a je v offline cache, Klee One je omezené na japonské
// znaky stejně jako v generátoru a znaky použité v textech appky jsou
// v ořezaných písmech (jinak by se vzaly z náhradního systémového písma).
// Spustit z adresáře hiragana-app:  node --test
//
// Když poslední test spadne po přidání nových slov: python fonts/gen_fonts.py

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const cssSrc = read("style.css");
const indexSrc = read("index.html");
const swSrc = read("service-worker.js");
const genSrc = read("fonts/gen_fonts.py");

// Bloky @font-face: rodina, soubor a unicode-range.
const fontFaces = [...cssSrc.matchAll(/@font-face\s*{([^}]*)}/g)].map((m) => ({
  family: (m[1].match(/font-family:\s*"([^"]+)"/) || [])[1],
  url: (m[1].match(/url\(\s*["']?([^"')]+)["']?\s*\)/) || [])[1],
  range: (m[1].match(/unicode-range:\s*([^;]+);/) || [])[1] || null,
}));
// APP_SHELL jako pole; komentáře pryč, aby zakomentovaná položka neplatila.
const appShell = JSON.parse(
  swSrc.match(/const APP_SHELL = (\[[\s\S]*?\]);/)[1]
    .replace(/\/\/.*$/gm, "")
    .replace(/,\s*\]/, "]")
);

test("běhové soubory neodkazují na cizí server", () => {
  // Jediná povolená adresa je jmenný prostor SVG v data-URI ikon.
  const allowed = "http://www.w3.org/2000/svg";
  const external = /https?:\/\/|["'(=\s]\/\/[a-z0-9-]+\.[a-z]{2,}/gi;
  for (const file of ["index.html", "style.css", "app.js", "i18n.js", "data.js", "service-worker.js", "manifest.json"]) {
    const hits = read(file).split(allowed).join("").match(external) || [];
    assert.deepStrictEqual(hits, [], file);
  }
});

test("každé písmo z @font-face existuje a je v APP_SHELL", () => {
  assert.strictEqual(fontFaces.length, 3, "čekají se 3 pravidla @font-face");
  for (const { url } of fontFaces) {
    assert.ok(/^fonts\/[a-z0-9-]+\.woff2$/.test(url), String(url));
    assert.ok(fs.statSync(path.join(root, url)).size > 10000, url + " je prázdný nebo chybí");
    assert.ok(appShell.includes(url), url + " chybí v APP_SHELL");
  }
});

test("preload v index.html míří na písma z @font-face", () => {
  const preloads = [...indexSrc.matchAll(/<link rel="preload" href="([^"]+)" as="font"/g)].map((m) => m[1]);
  assert.ok(preloads.length >= 1, "žádný preload písma");
  const urls = fontFaces.map((f) => f.url);
  for (const href of preloads) assert.ok(urls.includes(href), href);
});

test("každé font-family začíná přibaleným písmem", () => {
  const declared = new Set(fontFaces.map((f) => f.family));
  assert.deepStrictEqual([...declared].sort(), ["Klee One", "M PLUS 2"]);
  for (const name of ["--font-ui", "--font-study"]) {
    const value = cssSrc.match(new RegExp(name + ":\\s*([^;]+);"))[1];
    assert.ok(declared.has(value.match(/"([^"]+)"/)[1]), `${name}: ${value}`);
  }
  // Mimo @font-face se písmo bere jen z proměnných (nebo se dědí).
  const direct = [...cssSrc.replace(/@font-face\s*{[^}]*}/g, "").matchAll(/font-family:\s*([^;]+);/g)]
    .map((m) => m[1].trim())
    .filter((v) => !/^var\(--font-(ui|study)\)$/.test(v));
  assert.deepStrictEqual(direct, []);
});

test("unicode-range u Klee One odpovídá JAPANESE_RANGES v gen_fonts.py", () => {
  const block = genSrc.match(/^JAPANESE_RANGES = \[([\s\S]*?)^\]/m)[1];
  const expected = [...block.matchAll(/\(0x([0-9A-F]+), 0x([0-9A-F]+)\)/gi)]
    .map((m) => `U+${m[1].toUpperCase()}-${m[2].toUpperCase()}`);
  assert.ok(expected.length >= 3, "JAPANESE_RANGES se nepodařilo přečíst");
  const klee = fontFaces.filter((f) => f.family === "Klee One");
  assert.strictEqual(klee.length, 2);
  for (const face of klee) {
    const actual = String(face.range).split(",").map((r) => r.trim().toUpperCase());
    assert.deepStrictEqual(actual, expected, face.url);
  }
  // UI písmo nese všechno, omezení nemá.
  assert.strictEqual(fontFaces.find((f) => f.family === "M PLUS 2").range, null);
});

test("kana, kanji, interpunkce a písmena s diakritikou z textů appky jsou v přibalených písmech", () => {
  const charset = new Set(read("fonts/charset.txt"));
  // Znaky, které má nést písmo (rozsahy jako v gen_fonts.py); emoji, šipky
  // a ✓ ✗ zůstávají systému.
  const needed = (cp) =>
    (cp >= 0x00a1 && cp <= 0x017f) ||   // latinka s diakritikou, · « »
    (cp >= 0x2010 && cp <= 0x2027) ||   // pomlčky, uvozovky, výpustka
    (cp >= 0x3001 && cp <= 0x30ff) ||   // japonská interpunkce, hiragana, katakana
    (cp >= 0x3400 && cp <= 0x4dbf) ||   // kanji, rozšíření A
    (cp >= 0x4e00 && cp <= 0x9fff) ||   // kanji
    (cp >= 0xff01 && cp <= 0xff5e);     // znaky plné šířky
  assert.ok(charset.size > 500, "charset.txt je prázdný nebo neúplný");
  for (const file of ["data.js", "i18n.js", "index.html", "app.js", "style.css"]) {
    const missing = new Set();
    for (const ch of read(file)) {
      if (needed(ch.codePointAt(0)) && !charset.has(ch)) missing.add(ch);
    }
    assert.deepStrictEqual([...missing], [], `${file}: znaky mimo písma, spusť python fonts/gen_fonts.py`);
  }
});
