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

test("a quick placement logs exactly one session", { skip: !chromium && "playwright not installed" }, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.on("dialog", (d) => d.accept()); // "Finish and score this section?"
    await page.goto(APP);
    await page.evaluate((p) => {
      GRE.store.hasKey = () => true;                 // no API key or network needed
      GRE.api.problems = async () => [p];            // mock the generator
      GRE.app.go("diagnostic", "placement");
    }, PROBLEM);
    await page.click(".choice:nth-child(3) input");
    await page.click("button:has-text('Finish')");
    await page.waitForFunction(() => GRE.store.get().sessions.length > 0);

    const sessions = await page.evaluate(() => GRE.store.get().sessions.map((s) => s.mode));
    assert.deepStrictEqual(sessions, ["placement"]);
  } finally {
    await browser.close();
  }
});
