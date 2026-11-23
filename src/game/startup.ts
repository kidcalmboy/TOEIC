import { gsap } from "gsap";

/** Original M ident. No external video, logo, audio or network requests. */
export function startup(host: HTMLElement, onComplete: () => void) {
  host.className = "startup";
  const root = document.createElement("div");
  root.className = "startup-stage";
  root.setAttribute("aria-label", "멘탈리스트 시작 화면");
  root.innerHTML = `<div class="startup-glow" aria-hidden="true"></div><div class="startup-rays" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="--ray:${i};--hue:${i < 12 ? 0 : 24}"></i>`).join("")}</div><div class="startup-emblem" aria-hidden="true"><svg viewBox="0 0 240 300"><defs><linearGradient id="ident-red" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff3043"/><stop offset=".5" stop-color="#d50922"/><stop offset="1" stop-color="#80000e"/></linearGradient><linearGradient id="ident-fold"><stop stop-color="#72000a"/><stop offset=".5" stop-color="#ff2942"/><stop offset="1" stop-color="#ad0019"/></linearGradient></defs><path class="ident-stroke" d="M18 276V24H62V276Z" fill="url(#ident-red)"/><path class="ident-stroke" d="M178 276V24H222V276Z" fill="url(#ident-red)"/><path class="ident-stroke" d="M18 24H64L142 174L120 220Z" fill="url(#ident-fold)"/><path class="ident-stroke" d="M178 24H222L120 220L98 174Z" fill="url(#ident-red)"/></svg></div><div class="startup-wordmark"><span>THE</span><strong>MENTALIST</strong></div>`;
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
      root.querySelector(".startup-emblem"),
      { opacity: 0, scale: 0.92 },
      { opacity: 1, scale: 1, duration: 0.85, ease: "power2.out" },
      0.15,
    )
    .fromTo(
      root.querySelectorAll(".ident-stroke"),
      { scaleY: 0, transformOrigin: "50% 100%" },
      { scaleY: 1, duration: 0.72, stagger: 0.09, ease: "power3.inOut" },
      0.18,
    )
    .fromTo(
      root.querySelector(".startup-glow"),
      { opacity: 0 },
      { opacity: 0.7, duration: 1.2 },
      0.3,
    )
    .fromTo(
      root.querySelectorAll(".startup-rays i"),
      { opacity: 0, scaleY: 0.02 },
      {
        opacity: 0.75,
        scaleY: 1,
        duration: 0.7,
        stagger: { amount: 0.55, from: "center" },
        ease: "power2.in",
      },
      1.35,
    )
    .to(
      root.querySelector(".startup-emblem"),
      { scale: 1.8, opacity: 0, duration: 0.85, ease: "power2.in" },
      1.85,
    )
    .to(
      root.querySelector(".startup-rays"),
      { scaleX: 2.8, opacity: 0, duration: 0.9, ease: "power2.in" },
      2.15,
    )
    .to(root.querySelector(".startup-glow"), { opacity: 0, duration: 1 }, 2.2)
    .fromTo(
      root.querySelector(".startup-wordmark"),
      { opacity: 0, scale: 0.97 },
      { opacity: 1, scale: 1, duration: 0.65, ease: "power2.out" },
      2.65,
    )
    .to(
      root.querySelector(".startup-wordmark"),
      { opacity: 0, duration: 0.45 },
      4.05,
    );
  return finish;
}
