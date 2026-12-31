// Run with: node --test
// Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
// The test is skipped if Playwright is not installed.
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");

let chromium = null;
try { ({ chromium } = require("playwright")); } catch (e) { /* skipped below */ }

const APP = "file://" + path.join(__dirname, "..", "app", "index.html");
const PROBLEM = {
  type: "MC_single", topic: "primes", area: "Arithmetic", difficulty: "easy",
  stem: "Which is prime?", choices: ["4", "6", "7", "8", "9"], correct: [2],
  fastMethod: "f", trap: "t", solution: "s"
};

test("Skip records a skip even when a choice is selected", { skip: !chromium && "playwright not installed" }, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(APP);
    await page.evaluate((p) => {
      const mount = document.getElementById("view");
      mount.innerHTML = "";
      GRE.quiz.create(mount, [p], { mode: "practice", title: "T" });
    }, PROBLEM);
    await page.click(".choice:nth-child(1) input"); // select A (wrong), then skip
    await page.click("button:has-text('Skip')");

    const verdict = (await page.textContent(".q-feedback .verdict")).trim();
    const chose = await page.textContent(".q-feedback .fb-line.muted");
    const logged = await page.evaluate(() => GRE.store.get().errorLog[0].yourAnswer);
    assert.match(verdict, /Skipped/);
    assert.match(chose, /\(skipped\)/);
    assert.strictEqual(logged, "(skipped)");
  } finally {
    await browser.close();
  }
});

test("Submit still grades the selected choice", { skip: !chromium && "playwright not installed" }, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(APP);
    await page.evaluate((p) => {
      const mount = document.getElementById("view");
      mount.innerHTML = "";
      GRE.quiz.create(mount, [p], { mode: "practice", title: "T" });
    }, PROBLEM);
    await page.click(".choice:nth-child(3) input"); // C is correct
    await page.click("button:has-text('Submit')");
    assert.match(await page.textContent(".q-feedback .verdict"), /Correct/);
  } finally {
    await browser.close();
  }
});
