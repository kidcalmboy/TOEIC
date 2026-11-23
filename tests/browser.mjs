import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const channel = process.env.BROWSER_CHANNEL || "msedge";
const browser = await chromium.launch({ channel, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const check = (v, msg) => {
  if (!v) throw Error(msg);
};
await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173");
await page
  .getByRole("button", { name: "사건 시작하기", exact: true })
  .waitFor();
mkdirSync("../outputs", { recursive: true });
await page.screenshot({ path: "../outputs/mentalist-title.png" });
await page.getByRole("button", { name: "사건 시작하기", exact: true }).click();
async function continueUntil(label) {
  let n = 0;
  while (
    !(await page.getByRole("textbox", { name: label, exact: true }).count())
  ) {
    await page.getByRole("button", { name: "계속  →", exact: true }).click();
    if (++n > 100) throw Error("Story loop");
  }
}
await page.keyboard.press("Escape");
check(
  await page
    .getByRole("button", { name: "이전 장면으로", exact: true })
    .isDisabled(),
  "First scene should not rewind",
);
await page.keyboard.press("Escape");
await continueUntil("관찰 행동");
await page.getByRole("textbox", { name: "관찰 행동", exact: true }).waitFor();
for (let i = 0; i < 12; i++) {
  await page
    .getByRole("textbox", { name: "관찰 행동", exact: true })
    .fill(i % 2 ? "창문을 살펴본다" : "시계를 본다");
  await page.getByRole("button", { name: "말하기 ↵", exact: true }).click();
}
check(
  await page
    .getByRole("textbox", { name: "관찰 행동", exact: true })
    .isVisible(),
  "Observation ended automatically",
);
const draft = page.getByRole("textbox", { name: "관찰 행동", exact: true });
await draft.fill("작성 중인 질문");
await page.keyboard.press("Escape");
await page
  .getByRole("dialog", { name: "일시정지 · 사건 정보", exact: true })
  .waitFor();
check(
  (await page
    .getByRole("progressbar", { name: "이야기 진행률", exact: true })
    .getAttribute("value")) === "15",
  "Story progress incorrect",
);
await page.screenshot({ path: "../outputs/mentalist-pause.png" });
await page.keyboard.press("Escape");
check((await draft.inputValue()) === "작성 중인 질문", "Draft lost on ESC");
await page.keyboard.press("Escape");
await page
  .getByRole("button", { name: "처음부터 다시하기", exact: true })
  .click();
await page.keyboard.press("Escape");
await page.getByRole("button", { name: "이전 장면으로", exact: true }).click();
await page.getByRole("button", { name: "확인하고 진행", exact: true }).click();
await continueUntil("관찰 행동");
check(
  (await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("mentalist.save.v1")).observations.length,
  )) === 0,
  "Future facts leaked into rewind",
);
await page
  .getByRole("textbox", { name: "관찰 행동", exact: true })
  .fill("자동차를 확인한다");
await page.getByRole("button", { name: "말하기 ↵", exact: true }).click();
check(
  (await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("mentalist.save.v1")).observations.length,
  )) === 0,
  "Car was mistaken for tea",
);
await page
  .getByRole("textbox", { name: "관찰 행동", exact: true })
  .fill("시계와 창문을 살펴본다");
await page.getByRole("button", { name: "말하기 ↵", exact: true }).click();
check(
  (await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("mentalist.save.v1")).observations.length,
  )) === 2,
  "Compound observation failed",
);
await page.screenshot({ path: "../outputs/mentalist-study-v05.png" });
const canvas = page.locator("canvas");
const base = await canvas.screenshot();
await page.mouse.move(650, 240);
const readCamera = () =>
  page.evaluate(() => {
    const c = window.mentalistDebug.scene.getScene("film").cameras.main;
    const point = c.getWorldPoint(
      (650 / 1440) * 1920,
      ((240 - 45) / 810) * 1080,
    );
    return {
      zoom: c.zoom,
      x: c.scrollX,
      y: c.scrollY,
      point: { x: point.x, y: point.y },
    };
  });
const before = await readCamera();
await page.mouse.wheel(0, -400);
await page.waitForTimeout(150);
const after = await readCamera();
check(after.zoom > 1 && after.zoom <= 3.5, "Zoom range");
check(
  Math.abs(before.point.x - after.point.x) < 2 &&
    Math.abs(before.point.y - after.point.y) < 2,
  "Cursor-centered zoom drift",
);
const zoomed = await canvas.screenshot();
check(!base.equals(zoomed), "Wheel zoom had no effect");
await page.mouse.move(650, 240);
await page.mouse.down();
await page.mouse.move(800, 320, { steps: 8 });
await page.mouse.up();
await page.waitForTimeout(150);
const panned = await canvas.screenshot();
check(!zoomed.equals(panned), "Drag pan had no effect");
mkdirSync("../outputs", { recursive: true });
await page.screenshot({ path: "../outputs/mentalist-investigation.png" });
await page
  .getByRole("button", { name: "현장 조사 마치기", exact: true })
  .click();
await page.getByRole("button", { name: "계속 머무르기", exact: true }).click();
check(
  await page
    .getByRole("textbox", { name: "관찰 행동", exact: true })
    .isVisible(),
  "Cancel failed",
);
await page
  .getByRole("button", { name: "현장 조사 마치기", exact: true })
  .click();
await page.getByRole("button", { name: "확인하고 진행", exact: true }).click();
await continueUntil("심문 질문");
for (const name of ["로라 웨스트", "세라 벨", "마커스 리드"]) {
  check(
    (await page.locator(".speaker").textContent()) === name,
    "Wrong suspect",
  );
  for (let i = 0; i < 12; i++) {
    await page
      .getByRole("textbox", { name: "심문 질문", exact: true })
      .fill(i % 2 ? "그때를 자세히 말해 주세요" : "어젯밤 어디 있었나요?");
    await page.getByRole("button", { name: "말하기 ↵", exact: true }).click();
  }
  await page.getByRole("button", { name: "심문 마치기", exact: true }).click();
  await page
    .getByRole("button", { name: "확인하고 진행", exact: true })
    .click();
}
await continueUntil("추리와 가설");
for (const unsupported of [
  "마커스 황동 회계",
  "마커스는 회계 비리 때문에 황동으로 죽이지 않았다",
]) {
  await page
    .getByRole("textbox", { name: "추리와 가설", exact: true })
    .fill(unsupported);
  await page.getByRole("button", { name: "가설 제시", exact: true }).click();
  check(
    await page
      .getByRole("textbox", { name: "추리와 가설", exact: true })
      .isVisible(),
    "Unclear input triggered ending",
  );
}
await page
  .getByRole("textbox", { name: "추리와 가설", exact: true })
  .fill("마커스가 회계 비리를 숨기려고 황동 장식물로 에런을 죽였다");
await page.getByRole("button", { name: "가설 제시", exact: true }).click();
let guard = 0;
while (
  await page.getByRole("button", { name: "계속  →", exact: true }).count()
) {
  await page.getByRole("button", { name: "계속  →", exact: true }).click();
  if (++guard > 100) throw Error("Ending loop");
}
check(
  (await page.locator(".dialogue").textContent()).includes("회계 비리"),
  "Missing ending",
);
await page.reload();
await page.getByRole("button", { name: "수사 이어하기", exact: true }).click();
check(
  (await page.locator(".dialogue").textContent()).includes("회계 비리"),
  "Resume failed",
);
await page.screenshot({ path: "../outputs/mentalist-ending.png" });
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: "../outputs/mentalist-mobile.png" });
check(
  await page
    .getByRole("button", { name: "수사를 다시 검토", exact: true })
    .isVisible(),
  "Mobile controls missing",
);
await page.keyboard.press("Escape");
await page.screenshot({ path: "../outputs/mentalist-pause-mobile.png" });
await page
  .getByRole("button", { name: "처음부터 다시하기", exact: true })
  .click();
await page.getByRole("button", { name: "확인하고 진행", exact: true }).click();
check(
  (await page.evaluate(
    () => JSON.parse(localStorage.getItem("mentalist.save.v1")).history.length,
  )) === 0,
  "Restart retained dialogue memory",
);
console.log(
  JSON.stringify(
    {
      channel,
      result: "PASS",
      observations: 12,
      questions: 36,
      zoom: true,
      pan: true,
      endingLines: guard,
      errors,
    },
    null,
    2,
  ),
);
check(errors.length === 0, "Browser errors");
await browser.close();
