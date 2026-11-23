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
const read = () => page.evaluate(() => window.mentalistAudio.diagnostics());
await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173");
await page
  .getByRole("button", { name: "사건 시작하기", exact: true })
  .waitFor();
assert(
  (await read()).context === "uninitialized",
  "Audio initialized before a gesture",
);
await page.getByRole("button", { name: "사건 시작하기", exact: true }).click();
await page.locator(".speaker").waitFor();
await page.waitForTimeout(600);
assert((await read()).context === "running", "Audio did not unlock");
await page.evaluate(() => {
  const a = window.mentalistAudio,
    analyser = a.context.createAnalyser(),
    silent = a.context.createGain();
  analyser.fftSize = 2048;
  silent.gain.value = 0;
  a.master.connect(analyser);
  analyser.connect(silent).connect(a.context.destination);
  window.audioMeter = analyser;
});
const rms = () =>
  page.evaluate(() => {
    const a = window.audioMeter,
      d = new Float32Array(a.fftSize);
    a.getFloatTimeDomainData(d);
    return Math.sqrt(d.reduce((sum, v) => sum + v * v, 0) / d.length);
  });
await page.waitForTimeout(150);
const audible = await rms();
assert(audible > 1e-6, "Generated ambience is silent");
let steps = 0;
while (
  !(await page.getByRole("textbox", { name: "관찰 행동", exact: true }).count())
) {
  await page.getByRole("button", { name: "계속  →", exact: true }).click();
  if (++steps > 100) throw Error("Story loop");
}
const normalLevel = (await read()).level;
await page
  .getByRole("textbox", { name: "관찰 행동", exact: true })
  .fill("시계를 살펴본다");
assert(
  (await read()).typing && (await read()).level < normalLevel,
  "Typing did not duck ambience",
);
await page.keyboard.press("Escape");
assert((await read()).level === 0, "Pause gate failed");
await page.waitForTimeout(650);
assert((await rms()) < audible * 0.03, "Pause did not silence output");
const slider = page.getByRole("slider", { name: "게임 음량", exact: true });
await slider.fill("18");
const toggle = page.getByRole("switch", { name: "게임 소리", exact: true });
await toggle.click();
assert(
  (await toggle.getAttribute("aria-checked")) === "false",
  "Switch did not mute",
);
assert((await read()).settings.volume === 0.18, "Volume setting failed");
mkdirSync("../outputs", { recursive: true });
await page.screenshot({ path: "../outputs/mentalist-sound-settings.png" });
await page.keyboard.press("Escape");
assert((await read()).level === 0, "Mute did not persist when resuming");
await page.reload();
await page.getByRole("button", { name: "수사 이어하기", exact: true }).click();
await page.locator(".speaker").waitFor();
assert(
  (await read()).settings.enabled === false &&
    (await read()).settings.volume === 0.18,
  "Settings lost after reload",
);
assert(
  (await read()).context === "uninitialized",
  "Muted save initialized audio",
);
await page.keyboard.press("Escape");
await page.getByRole("switch", { name: "게임 소리", exact: true }).click();
await page.keyboard.press("Escape");
await page.waitForTimeout(250);
assert((await read()).level > 0, "Re-enable did not restore audio");
await page.evaluate(() => window.mentalistAudio.setHidden(true));
assert(
  (await read()).context === "suspended" && (await read()).level === 0,
  "Hidden gate failed",
);
await page.evaluate(() => window.mentalistAudio.setHidden(false));
assert(
  (await read()).context === "running",
  "Audio failed to resume from visibility gate",
);
await page.setViewportSize({ width: 390, height: 844 });
await page.keyboard.press("Escape");
await page.screenshot({ path: "../outputs/mentalist-sound-mobile.png" });
await page.getByRole("slider", { name: "게임 음량", exact: true }).focus();
await page.keyboard.press("ArrowRight");
assert((await read()).settings.volume === 0.19, "Keyboard volume failed");
assert(errors.length === 0, errors.join("\n"));
console.log(
  JSON.stringify({
    channel: process.env.BROWSER_CHANNEL || "msedge",
    audio: "PASS",
    actualRms: audible,
    gesture: true,
    pause: true,
    mute: true,
    persistence: true,
    visibilityGate: true,
    keyboard: true,
    errors,
  }),
);
await browser.close();
