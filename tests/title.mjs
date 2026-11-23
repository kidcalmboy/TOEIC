import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const assert = (v, m) => {
  if (!v) throw Error(m);
};
await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173");
const start = page.getByRole("button", { name: "사건 시작하기", exact: true }),
  resume = page.getByRole("button", { name: "수사 이어하기", exact: true });
await start.waitFor();
assert(await resume.isDisabled(), "No-save resume");
assert(
  !(await page.locator(".brand-square,.ident-guide,.eyebrow").count()),
  "Unwanted decorations",
);
assert(!(await page.evaluate(() => !!window.mentalistDebug)), "Initial engine");
assert(
  !(await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .some((r) => r.name.includes("/runtime.ts")),
  )),
  "Initial runtime download",
);
mkdirSync("../outputs", { recursive: true });
await page.screenshot({ path: "../outputs/mentalist-first-screen.png" });
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: "../outputs/mentalist-first-screen-mobile.png" });
assert(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  "Overflow",
);
await start.click();
await page.locator(".speaker").waitFor();
await page.reload();
await resume.waitFor();
assert(await resume.isEnabled(), "Save resume");
await start.click();
await page.getByRole("button", { name: "취소", exact: true }).click();
await resume.click();
await page.locator(".speaker").waitFor();
assert(!errors.length, errors.join("\n"));
console.log(
  JSON.stringify({
    title: "PASS",
    twoButtons: true,
    noInitialEngine: true,
    noRedMarks: true,
    mobile: true,
    resume: true,
    errors,
  }),
);
await browser.close();
