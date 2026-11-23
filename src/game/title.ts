import { brandMarkup } from "./brand";
export function titleScreen(
  host: HTMLElement,
  options: {
    hasSave: boolean;
    start: () => void;
    resume: () => void;
    notice?: string;
  },
) {
  host.replaceChildren();
  host.className = "menu first-screen";
  const frame = document.createElement("div");
  frame.className = "first-screen-content";
  frame.innerHTML = `<h1 aria-label="THE MENTALIST">${brandMarkup()}</h1><p class="ident-definition"><strong>men·tal·ist</strong><span>관찰로 마음의 빈틈을 읽는 사람.</span></p>`;
  const actions = document.createElement("nav");
  actions.className = "first-screen-actions";
  actions.setAttribute("aria-label", "사건 시작 메뉴");
  const start = document.createElement("button");
  start.className = "primary";
  start.textContent = "사건 시작하기";
  start.onclick = options.start;
  const resume = document.createElement("button");
  resume.className = "continue";
  resume.textContent = "수사 이어하기";
  resume.disabled = !options.hasSave;
  resume.onclick = options.resume;
  if (!options.hasSave) resume.title = "저장된 수사가 없습니다";
  actions.append(start, resume);
  frame.append(actions);
  if (options.notice) {
    const status = document.createElement("p");
    status.className = "first-screen-notice";
    status.role = "status";
    status.textContent = options.notice;
    frame.append(status);
  }
  host.append(frame);
}
