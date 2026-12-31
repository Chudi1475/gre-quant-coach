// Run with: node --test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function loadCalc() {
  const els = { calcDisplay: { textContent: "" }, calcMem: { textContent: "" } };
  const ctx = { GRE: {}, document: { getElementById: (id) => els[id] || null } };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "js", "calculator.js"), "utf8"), ctx);
  return (keys) => {
    ctx.GRE.calc.handle("C");
    ctx.GRE.calc.handle("MC");
    keys.forEach((k) => ctx.GRE.calc.handle(k));
    return els.calcDisplay.textContent;
  };
}
const press = loadCalc();

test("a digit after sqrt starts a new number", () => {
  assert.strictEqual(press(["9", "sqrt", "5"]), "5");
  assert.strictEqual(press(["9", "sqrt", ".", "5"]), "0.5");
});

test("a digit after MR starts a new number", () => {
  assert.strictEqual(press(["7", "M+", "C", "MR", "2"]), "2");
});

test("sqrt and MR results still work as operands", () => {
  assert.strictEqual(press(["4", "+", "9", "sqrt", "="]), "7");
  assert.strictEqual(press(["4", "+", "9", "sqrt", "+", "1", "="]), "8");
  assert.strictEqual(press(["7", "M+", "C", "2", "*", "MR", "="]), "14");
  assert.strictEqual(press(["9", "sqrt", "*", "2", "="]), "6");
});
