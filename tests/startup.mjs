import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const url = process.env.TEST_URL || "http://127.0.0.1:5173";
const assert = (ok, message) => {
  if (!ok) throw Error(message);
};
mkdirSync("../outputs", { recursive: true });
await page.goto(url);
await page.locator(".ident-composition").waitFor();
await page.waitForTimeout(2200);
await page.screenshot({ path: "../outputs/mentalist-startup.png" });
await page
  .getByRole("button", { name: "사건 시작하기", exact: true })
  .waitFor();
await page.screenshot({ path: "../outputs/mentalist-new-title.png" });
assert(
  !(await page.locator(".startup-stage").count()),
  "Startup did not finish",
);
await page.reload();
await page
  .getByRole("button", { name: "인트로 건너뛰기", exact: true })
  .click();
await page
  .getByRole("button", { name: "사건 시작하기", exact: true })
  .waitFor();
await page.reload();
await page.locator(".startup-stage").waitFor();
await page.keyboard.press("Escape");
await page
  .getByRole("button", { name: "사건 시작하기", exact: true })
  .waitFor();
await page.emulateMedia({ reducedMotion: "reduce" });
await page.reload();
await page
  .getByRole("button", { name: "사건 시작하기", exact: true })
  .waitFor();
assert(
  !(await page.locator(".startup-stage").count()),
  "Reduced motion still animates",
);
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.setViewportSize({ width: 390, height: 844 });
await page.reload();
await page
  .getByRole("button", { name: "사건 시작하기", exact: true })
  .waitFor();
await page.screenshot({ path: "../outputs/mentalist-new-title-mobile.png" });
assert(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  "Mobile overflow",
);
assert(!errors.length, errors.join("\n"));
console.log(
  JSON.stringify({
    startup: "PASS",
    autoFinish: true,
    skip: true,
    escape: true,
    reducedMotion: true,
    mobile: true,
    errors,
  }),
);
await browser.close();
