// Run with: node --test tests/
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function loadRender() {
  const ctx = { GRE: {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "js", "render.js"), "utf8"), ctx);
  return ctx.GRE.r;
}

test("single-digit exponents become superscripts", () => {
  const r = loadRender();
  assert.strictEqual(r.mathText("x^2 + y^3"), "x² + y³");
});

test("multi-digit exponents are superscripted in full", () => {
  const r = loadRender();
  assert.strictEqual(r.mathText("2^10 = 1024"), "2¹⁰ = 1024");
  assert.strictEqual(r.mathText("7^83"), "7⁸³");
});

test("negative multi-digit exponents keep every digit", () => {
  const r = loadRender();
  assert.strictEqual(r.mathText("x^-12"), "x⁻¹²");
});
