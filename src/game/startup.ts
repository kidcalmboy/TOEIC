import { gsap } from "gsap";
import { brandMarkup } from "./brand";

/** A typographic, observation-themed title sequence built without external media. */
export function startup(host: HTMLElement, onComplete: () => void) {
  host.className = "startup";
  const root = document.createElement("div");
  root.className = "startup-stage";
  root.setAttribute("aria-label", "멘탈리스트 시작 화면");
  root.innerHTML = `<div class="ident-guide ident-guide-x" aria-hidden="true"></div><div class="ident-guide ident-guide-y" aria-hidden="true"></div><div class="ident-composition">${brandMarkup()}<p class="ident-definition"><strong>men·tal·ist</strong> <span>관찰로 마음의 빈틈을 읽는 사람.</span></p></div><div class="ident-caption">OBSERVATION IS EVERYTHING.</div>`;
  const skip = document.createElement("button");
  skip.className = "startup-skip";
  skip.textContent = "인트로 건너뛰기";
  host.replaceChildren(root, skip);
  let done = false;
  let timeline: gsap.core.Timeline | undefined;
  const finish = () => {
    if (done) return;
    done = true;
    timeline?.kill();
    document.removeEventListener("keydown", key);
    host.replaceChildren();
    const status = document.createElement("p");
    status.className = "startup-loading";
    status.role = "status";
    status.textContent = "사건을 불러오는 중";
    host.append(status);
    onComplete();
  };
  const key = (e: KeyboardEvent) => {
    if (["Escape", "Enter", "Space"].includes(e.code)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      finish();
    }
  };
  document.addEventListener("keydown", key);
  skip.onclick = finish;
  root.onclick = finish;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finish();
    return finish;
  }
  timeline = gsap.timeline({ onComplete: finish });
  timeline
    .fromTo(
      root.querySelectorAll(".brand-letter"),
      {
        opacity: 0,
        x: (i) => (i % 2 ? 1 : -1) * (25 + i * 4),
        y: (i) => (i % 3 === 0 ? -28 : 20),
        rotation: (i) => (i % 2 ? 6 : -6),
      },
      {
        opacity: 1,
        x: 0,
        y: 0,
        rotation: 0,
        duration: 0.75,
        stagger: { amount: 0.7, from: "center" },
        ease: "power3.out",
      },
      0.25,
    )
    .fromTo(
      root.querySelector(".brand-the"),
      { opacity: 0, y: -12 },
      { opacity: 1, y: 0, duration: 0.35 },
      0.8,
    )
    .fromTo(
      root.querySelector(".brand-square"),
      { scale: 0, rotation: 90 },
      { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(1.4)" },
      1.35,
    )
    .fromTo(
      root.querySelector(".brand-rule"),
      { scaleX: 0 },
      { scaleX: 1, duration: 0.65, ease: "power2.inOut" },
      1.5,
    )
    .fromTo(
      root.querySelectorAll(".ident-guide"),
      { opacity: 0 },
      { opacity: 1, duration: 0.4 },
      0.15,
    )
    .to(
      root.querySelectorAll(".ident-guide"),
      { opacity: 0, duration: 0.6 },
      1.5,
    )
    .fromTo(
      root.querySelector(".ident-definition"),
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.55 },
      1.95,
    )
    .fromTo(
      root.querySelector(".ident-caption"),
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      2.2,
    )
    .to(
      root.querySelector(".ident-composition"),
      { opacity: 0, y: -5, duration: 0.45 },
      3.9,
    )
    .to(
      root.querySelector(".ident-caption"),
      { opacity: 0, duration: 0.3 },
      4.05,
    );
  return finish;
}
