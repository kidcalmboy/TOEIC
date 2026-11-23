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
const field = (name) => page.getByRole("textbox", { name, exact: true });
const button = (name) => page.getByRole("button", { name, exact: true });
async function until(name) {
  let n = 0;
  while (!(await field(name).count())) {
    await button("계속  →").click();
    if (++n > 100) throw Error("Story loop " + name);
  }
}
async function say(name, value, submit = "말하기 ↵") {
  await field(name).fill(value);
  await button(submit).click();
}
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("mentalist.save.v2")));
await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173");
await button("사건 시작하기").click();
await page.locator(".speaker").waitFor();
mkdirSync("../outputs", { recursive: true });
await page.waitForTimeout(650);
await page.screenshot({ path: "../outputs/mentalist-story-arrival.png" });
let medical = false;
for (let n = 0; !(await field("관찰 행동").count()); n++) {
  if ((await page.locator(".speaker").textContent()) === "법의관")
    medical = true;
  assert(n < 100, "Opening loop");
  await button("계속  →").click();
}
assert(medical, "No forensic briefing before exploration");
for (let i = 0; i < 12; i++)
  await say(
    "관찰 행동",
    i % 2 ? "시계와 장식물을 본다" : "창문 유리와 찻잔을 본다",
  );
assert((await saved()).phase === "observe", "Observation forced transition");
await page.waitForTimeout(600);
await page.screenshot({ path: "../outputs/mentalist-realistic-study.png" });
await say("관찰 행동", "테라스로 나가 본다");
assert(
  (await saved()).observationPlace === "exterior",
  "House exploration failed",
);
await say("관찰 행동", "서재로 돌아간다");
await button("현장 조사 마치기").click();
await button("계속 머무르기").click();
assert(await field("관찰 행동").isVisible(), "Observation cancel");
await button("현장 조사 마치기").click();
await button("확인하고 진행").click();
await until("진술 대조");
assert(
  (await saved()).history.length === 0,
  "Jane interrogated before Lisbon report",
);
await say("진술 대조", "마커스", "용의자 좁히기");
assert(await field("진술 대조").isVisible(), "Name-only suspect accepted");
await say(
  "진술 대조",
  "마커스의 침입 진술과 바깥 유리가 맞지 않는다",
  "용의자 좁히기",
);
assert(await field("심문 질문").isVisible(), "No suspect interrogation");
for (let i = 0; i < 12; i++)
  await say(
    "심문 질문",
    i % 2 ? "그때를 자세히 말해 주세요" : "회계와 알리바이",
  );
await page.waitForTimeout(700);
await page.screenshot({ path: "../outputs/mentalist-realistic-interview.png" });
await button("심문 마치기").click();
await button("확인하고 진행").click();
await until("추리와 가설");
const conclusion =
  "마커스가 회계 비리를 감추려고 황동 장식물로 피해자를 죽였다";
await say("추리와 가설", conclusion, "가설 정리");
assert(await field("작전 설계").isVisible(), "No separate planning stage");
assert(!(await saved()).ending, "Suspicion caused ending");
await say("작전 설계", "미공개 시계 시간으로 반응을 확인한다", "작전 검토");
let n = 0;
while (!(await button("작전 실행").count())) {
  await button("계속  →").click();
  assert(++n < 30, "Rehearsal loop");
}
assert((await saved()).proof.length === 0, "Rehearsal fabricated evidence");
await button("작전 실행").click();
await button("확인하고 진행").click();
await until("증거 연결");
await say("증거 연결", conclusion, "증거 대조");
assert(
  await field("증거 연결").isVisible(),
  "Reaction substituted for evidence",
);
assert(
  !(await saved()).proof.includes("bloodmatch"),
  "Clock produced a blood result",
);
await button("작전 보완하기").click();
await say(
  "작전 설계",
  "장부 원본을 찾으러 가는 행동을 관찰하고 조가 물건을 확보한다",
  "작전 검토",
);
while (!(await button("작전 실행").count())) await button("계속  →").click();
await button("작전 실행").click();
await button("확인하고 진행").click();
await until("증거 연결");
assert(
  (await saved()).proof.includes("custody") &&
    (await saved()).proof.includes("bloodmatch"),
  "No physical evidence",
);
await say("증거 연결", conclusion, "증거 대조");
while (await button("계속  →").count()) await button("계속  →").click();
assert((await saved()).ending === "solved", "Case not resolved");
await page.reload();
await button("수사 이어하기").click();
await button("수사를 다시 검토").waitFor();
assert((await saved()).proof.includes("bloodmatch"), "Evidence lost on reload");
await page.keyboard.press("Escape");
await page.screenshot({ path: "../outputs/mentalist-story-menu.png" });
assert(errors.length === 0, errors.join("\n"));
console.log(
  JSON.stringify({
    channel: process.env.BROWSER_CHANNEL || "msedge",
    story: "PASS",
    medicalBeforeObservation: true,
    LisbonFirst: true,
    comparison: true,
    interrogation: true,
    rehearsalNoProof: true,
    clockInsufficient: true,
    physicalProof: true,
    resume: true,
    errors,
  }),
);
await browser.close();
