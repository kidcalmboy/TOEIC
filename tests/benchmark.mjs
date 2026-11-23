import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173");
await page
  .getByRole("button", { name: "사건 시작하기", exact: true })
  .waitFor();
const memory = () =>
  page.evaluate(() => {
    const game = window.mentalistDebug;
    const textures = game
      ? game.textures
          .getTextureKeys()
          .filter((k) => !k.startsWith("__"))
          .map((key) => {
            const image = game.textures.get(key).getSourceImage();
            return {
              key,
              width: image.width || 0,
              height: image.height || 0,
              rgbaBytes: (image.width || 0) * (image.height || 0) * 4,
            };
          })
      : [];
    return {
      engineStarted: !!game,
      textures,
      textureRgbaBytes: textures.reduce((n, t) => n + t.rgbaBytes, 0),
    };
  });
const firstControls = await page.evaluate(() => performance.now());
const title = await memory();
await page.getByRole("button", { name: "사건 시작하기", exact: true }).click();
await page.locator(".speaker").waitFor();
const firstScene = await memory();
while (
  !(await page.getByRole("textbox", { name: "관찰 행동", exact: true }).count())
)
  await page.getByRole("button", { name: "계속  →", exact: true }).click();
await page.waitForTimeout(1200);
const observation = await memory();
const frames = await page.evaluate(
  () =>
    new Promise((resolve) => {
      const samples = [];
      let last = performance.now();
      function frame(now) {
        samples.push(now - last);
        last = now;
        if (samples.length < 90) requestAnimationFrame(frame);
        else {
          samples.shift();
          samples.sort((a, b) => a - b);
          resolve({
            medianMs: samples[Math.floor(samples.length / 2)],
            p95Ms: samples[Math.floor(samples.length * 0.95)],
          });
        }
      }
      requestAnimationFrame(frame);
    }),
);
await page
  .getByRole("button", { name: "현장 조사 마치기", exact: true })
  .click();
await page.getByRole("button", { name: "확인하고 진행", exact: true }).click();
while (
  !(await page.getByRole("textbox", { name: "진술 대조", exact: true }).count())
)
  await page.getByRole("button", { name: "계속  →", exact: true }).click();
await page.waitForTimeout(200);
const afterObservation = await memory();
const result = {
  firstControlsMs: firstControls,
  title,
  firstScene,
  observation,
  afterObservation,
  frames,
  context:
    "one local development-server run; texture bytes are uncompressed RGBA estimates, not total GPU or process memory",
};
writeFileSync(
  process.argv[2] || "../work/perf-current.json",
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(result));
await browser.close();
