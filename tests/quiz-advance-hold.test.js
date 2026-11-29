"use strict";
// Odložený posun Kvízu (bod 8): skutečné cancelQuizAdvance / holdQuizAdvance /
// resumeQuizAdvance z app.js, časovač a nextQuestion jsou podvržené.
// Spustit z adresáře hiragana-app:  node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const appSrc = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const grab = (re, what) => {
  const m = appSrc.match(re);
  if (!m) throw new Error("Nenalezeno v app.js: " + what);
  return m[0];
};
const fnSrc = (name) => grab(new RegExp("^function " + name + "\\([\\s\\S]*?^}", "m"), name);

function makeQuiz() {
  const env = { advanced: 0, timers: new Map(), nextId: 1 };
  const setTimeout = (fn) => { const id = env.nextId++; env.timers.set(id, fn); return id; };
  const clearTimeout = (id) => { env.timers.delete(id); };
  // Jako v app.js: nextQuestion nejdřív zruší odložený posun.
  let api;
  const nextQuestion = () => { api.cancel(); env.advanced++; };
  const box = {};
  eval(
    grab(/^let quizAdvanceTimer = .*$/m, "quizAdvanceTimer") + "\n" +
    grab(/^let quizAdvanceHeld = .*$/m, "quizAdvanceHeld") + "\n" +
    ["cancelQuizAdvance", "holdQuizAdvance", "resumeQuizAdvance"].map(fnSrc).join("\n") +
    "\n; box.cancel = cancelQuizAdvance; box.hold = holdQuizAdvance; box.resume = resumeQuizAdvance;" +
    " box.answerCorrect = () => { quizAdvanceTimer = setTimeout(nextQuestion, 900); };" +
    " box.fire = () => { const fn = env.timers.get(quizAdvanceTimer); env.timers.delete(quizAdvanceTimer); if (fn) fn(); };" +
    " box.state = () => ({ timer: quizAdvanceTimer, held: quizAdvanceHeld });"
  );
  api = box;
  return Object.assign(env, box);
}

test("odchod během čekání posun zastaví, návrat ho dokončí právě jednou", () => {
  const q = makeQuiz();
  q.answerCorrect();
  q.hold();
  assert.strictEqual(q.timers.size, 0, "časovač je zrušený");
  assert.strictEqual(q.advanced, 0, "skrytý Kvíz se neposunul");
  q.resume();
  assert.strictEqual(q.advanced, 1);
  q.resume();
  assert.strictEqual(q.advanced, 1, "druhý návrat už neposouvá");
});

test("odchod bez čekajícího posunu nic nepodrží", () => {
  const q = makeQuiz();
  q.hold();
  q.resume();
  assert.strictEqual(q.advanced, 0);
  q.answerCorrect();
  q.fire();
  assert.strictEqual(q.advanced, 1);
  q.hold();
  q.resume();
  assert.strictEqual(q.advanced, 1, "po proběhlém posunu se nic neopakuje");
});

test("nové kolo nebo nastavení (cancel) zruší i podržený posun", () => {
  const q = makeQuiz();
  q.answerCorrect();
  q.hold();
  q.cancel();
  q.resume();
  assert.strictEqual(q.advanced, 0);
  assert.deepStrictEqual(q.state(), { timer: null, held: false });
});
