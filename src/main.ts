import "./fonts.css";
import "./styles.css";
import "./title.css";
import { fresh, load, type State } from "./game/state";
import { titleScreen } from "./game/title";
import { audio } from "./game/audio-instance";
const overlay = document.querySelector<HTMLDivElement>("#overlay")!;
let saved: State | null = null,
  notice = "";
try {
  saved = load();
} catch {
  notice = "저장 데이터를 읽지 못했습니다. 새 사건을 시작할 수 있습니다.";
}
if ((import.meta as ImportMeta & { env: { DEV: boolean } }).env.DEV)
  (window as Window & { mentalistAudio?: typeof audio }).mentalistAudio = audio;
let loading = false;
async function launch(state: State) {
  if (loading) return;
  loading = true;
  void audio.unlock();
  overlay
    .querySelectorAll<HTMLButtonElement>("button")
    .forEach((b) => (b.disabled = true));
  const status = document.createElement("p");
  status.className = "first-screen-notice";
  status.role = "status";
  status.textContent = "사건을 불러오는 중";
  overlay.querySelector(".first-screen-content")?.append(status);
  try {
    const runtime = await import("./runtime");
    await runtime.launch(state);
  } catch {
    status.textContent =
      "게임을 불러오지 못했습니다. 새로고침해 다시 시도해 주세요.";
    const retry = document.createElement("button");
    retry.textContent = "새로고침";
    retry.onclick = () => location.reload();
    status.after(retry);
  }
}
titleScreen(overlay, {
  hasSave: !!saved,
  notice,
  start: () => {
    if (!saved) {
      void launch(fresh());
      return;
    }
    const dialog = document.createElement("dialog");
    dialog.className = "title-confirm";
    dialog.setAttribute("aria-label", "새 사건 시작 확인");
    dialog.innerHTML = "<p>새 사건을 시작하면 기존 수사 기록을 덮어씁니다.</p>";
    const cancel = document.createElement("button");
    cancel.textContent = "취소";
    cancel.onclick = () => dialog.close();
    const confirm = document.createElement("button");
    confirm.textContent = "새 사건 시작";
    confirm.className = "primary";
    confirm.onclick = () => {
      dialog.close();
      void launch(fresh());
    };
    dialog.append(cancel, confirm);
    document.body.append(dialog);
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    dialog.showModal();
    cancel.focus();
  },
  resume: () => {
    if (saved) void launch(saved);
  },
});
