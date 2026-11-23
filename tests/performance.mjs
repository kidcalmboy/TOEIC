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
await page.getByRole("button", { name: "사건 시작하기", exact: true }).click();
const read = () =>
  page.evaluate(() => {
    const s = window.mentalistDebug.scene.getScene("film");
    return {
      shade: s.shade.alpha,
      warmth: s.warmth.alpha,
      zoom: s.cameras.main.zoom,
      cast: s.cast.map((c) => ({
        kind: c.kind,
        speaking: c.speaking,
        time: c.time,
        emotion: c.emotion,
        mouth: c.mouth.scaleY,
        paused: c.paused,
      })),
    };
  });
assert((await read()).shade > 0.5, "Night scene not graded");
mkdirSync("../outputs", { recursive: true });
await page.waitForTimeout(650);
await page.screenshot({ path: "../outputs/mentalist-night.png" });
let n = 0;
while ((await page.locator(".speaker").textContent()) !== "제인") {
  await page.getByRole("button", { name: "계속  →", exact: true }).click();
  if (++n > 30) throw Error("Office loop");
}
let r = await read();
assert(r.cast.find((c) => c.kind === "jane")?.speaking, "Jane is not speaking");
assert(
  r.cast.every((c) => c.kind === "jane" || !c.speaking),
  "Listener lip sync active",
);
await page.waitForTimeout(650);
await page.screenshot({ path: "../outputs/mentalist-office-v04.png" });
while (
  !(await page.getByRole("textbox", { name: "관찰 행동", exact: true }).count())
)
  await page.getByRole("button", { name: "계속  →", exact: true }).click();
assert((await read()).shade === 0, "Observation is obscured");
await page
  .getByRole("button", { name: "현장 조사 마치기", exact: true })
  .click();
await page.getByRole("button", { name: "확인하고 진행", exact: true }).click();
while (
  !(await page.getByRole("textbox", { name: "심문 질문", exact: true }).count())
)
  await page.getByRole("button", { name: "계속  →", exact: true }).click();
const field = page.getByRole("textbox", { name: "심문 질문", exact: true });
await field.fill("돈 문제로 다퉜나요?");
await page.getByRole("button", { name: "말하기 ↵", exact: true }).click();
await page.waitForTimeout(750);
r = await read();
assert(r.zoom > 1.2, "No response closeup");
assert(
  r.cast.find((c) => c.kind === "laura")?.emotion === "angry",
  "Missing innocent reaction",
);
assert(
  r.cast.filter((c) => c.speaking).every((c) => c.kind === "laura"),
  "Incorrect speaker",
);
await page.screenshot({ path: "../outputs/mentalist-interview-v04.png" });
await field.fill("질문을 작성 중");
const frozen = await read();
await page.waitForTimeout(350);
const later = await read();
assert(
  frozen.cast.every((c, i) => c.time === later.cast[i].time),
  "Animation did not pause for typing",
);
await page.keyboard.press("Escape");
const paused = await read();
await page.waitForTimeout(250);
const pausedLater = await read();
assert(
  paused.cast.every((c, i) => c.time === pausedLater.cast[i].time),
  "Pause menu did not freeze actors",
);
await page.keyboard.press("Escape");
await field.blur();
await page.waitForTimeout(5100);
r = await read();
assert(
  r.cast.every((c) => !c.speaking && c.mouth === 1),
  "Speech failed to settle",
);
assert(errors.length === 0, errors.join("\n"));
console.log(
  JSON.stringify({
    channel: process.env.BROWSER_CHANNEL || "msedge",
    performance: "PASS",
    speakerOnly: true,
    grading: true,
    closeup: true,
    typingPause: true,
    menuPause: true,
    speechSettles: true,
    errors,
  }),
);
await browser.close();
