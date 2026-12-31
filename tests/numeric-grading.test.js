// Run with: node --test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function loadQuiz() {
  const ctx = { GRE: {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of ["render", "questions"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "js", f + ".js"), "utf8"), ctx);
  }
  return ctx.GRE.quiz;
}
const quiz = loadQuiz();
const grade = (key, typed, accepted) =>
  quiz.grade({ type: "NumericEntry", numericAnswer: key, acceptedAnswers: accepted || [] }, typed);

test("a wrong last digit is not accepted", () => {
  assert.strictEqual(grade("12.35", "12.36"), false);
  assert.strictEqual(grade("12.35", "12.34"), false);
  assert.strictEqual(grade("2.468", "2.469"), false);
  assert.strictEqual(grade("152.5", "152.6"), false);
  assert.strictEqual(grade("37.5%", "37.6%"), false);
});

test("the exact key and equivalent forms are still accepted", () => {
  assert.strictEqual(grade("12.35", "12.35"), true);
  assert.strictEqual(grade("12.35", "12.350"), true);
  assert.strictEqual(grade("0.333", "1/3"), true);      // 1/3 rounds to 0.333
  assert.strictEqual(grade("0.5", "1/2"), true);
  assert.strictEqual(grade("0.75", "75%"), true);
  assert.strictEqual(grade("37.5%", "0.375"), true);
  assert.strictEqual(grade("1,250", "1250"), true);
  assert.strictEqual(grade("33", "33"), true);
  assert.strictEqual(grade("0.2879", "19/66"), true);   // 19/66 = 0.28787...
});

test("acceptedAnswers are matched at their own precision", () => {
  assert.strictEqual(grade("0.5", "1/2", ["1/2", "50%"]), true);
  assert.strictEqual(grade("0.5", "50%", ["1/2", "50%"]), true);
  assert.strictEqual(grade("0.5", "0.6", ["1/2", "50%"]), false);
});
