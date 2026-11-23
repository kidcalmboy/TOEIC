import Phaser from "phaser";
import "./fonts.css";
import "./styles.css";
import "./title.css";
import {
  opening,
  reports,
  additional,
  confrontation,
  suspects,
  names,
  type Place,
} from "./data/case";
import {
  fresh,
  load,
  save,
  observe,
  interrogate,
  judge,
  rememberScene,
  previousScene,
  progress,
  recordTeamReport,
  type State,
} from "./game/state";
import { environment, Character } from "./game/visuals";
import { CinematicDirector } from "./game/cinematic";
import { ExplorationCamera } from "./game/camera";
import { subtitlePages } from "./game/subtitles";
import { startup } from "./game/startup";
import { brandMarkup } from "./game/brand";
import { AudioDirector } from "./game/audio";
import {
  speakerKind,
  performance,
  type CharacterKind,
  type Lighting,
} from "./game/direction";

const overlay = document.querySelector<HTMLDivElement>("#overlay")!;
export const audio = new AudioDirector();
let state: State = fresh(),
  scene: FilmScene,
  started = false,
  confirming = false,
  notice = "",
  lastPlace: Place | undefined,
  lastPerson = "";
let pauseOpen = false,
  currentMessage: string | undefined,
  cancelDialog: (() => void) | undefined;
let advanceCaption: (() => boolean) | undefined;
let displayedCaptionIndex = 0;
let available: State | null = null;
let bootFinished = false,
  sceneReady = false;
startup(overlay, () => {
  bootFinished = true;
  if (sceneReady) menu();
});
try {
  available = load();
} catch {
  notice = "저장 데이터를 읽지 못했습니다. 새 사건을 시작할 수 있습니다.";
}
class FilmScene extends Phaser.Scene {
  cast: Character[] = [];
  shade!: Phaser.GameObjects.Rectangle;
  warmth!: Phaser.GameObjects.Rectangle;
  director = new CinematicDirector();
  explore!: ExplorationCamera;
  constructor() {
    super("film");
  }
  preload() {
    for (const place of ["study", "exterior", "office", "interview"])
      this.load.svg(place, `/assets/environments/${place}.svg`, {
        width: place === "study" ? 5760 : 1920,
        height: place === "study" ? 3240 : 1080,
      });
  }
  create() {
    scene = this;
    this.input.addPointer(2);
    this.explore = new ExplorationCamera(this);
    this.show("exterior");
    sceneReady = true;
    if (bootFinished) menu();
  }
  show(place: Place, active?: CharacterKind, confront = false) {
    const personKey =
      place === "interview"
        ? state.suspect
        : confront
          ? "confront"
          : place === "office"
            ? active && active !== "jane"
              ? active
              : "lisbon"
            : "";
    if (place === lastPlace && lastPerson === personKey) return;
    const changedPlace = lastPlace !== place;
    lastPlace = place;
    lastPerson = personKey;
    this.director.stop();
    this.children.removeAll(true);
    this.cast = [];
    environment(this, place);
    if (this.textures.exists(place))
      this.add.image(960, 540, place).setDisplaySize(1920, 1080);
    if (place === "office") {
      this.cast = [
        new Character(this, 740, 730, "jane", 1.5),
        new Character(
          this,
          1250,
          730,
          active && active !== "jane" ? active : "lisbon",
          1.4,
        ),
      ];
    }
    if (place === "interview") {
      this.cast = [
        new Character(this, 1130, 725, state.suspect, 2),
        new Character(this, 370, 1070, "jane", 2.1),
      ];
    }
    if (confront) {
      this.cast = [
        new Character(this, 460, 840, "jane", 1.8),
        new Character(this, 1310, 840, "marcus", 1.8),
      ];
    }
    this.warmth = this.add
      .rectangle(960, 540, 2300, 1400, 0xf8b35e, 0)
      .setScrollFactor(0)
      .setDepth(500);
    this.shade = this.add
      .rectangle(960, 540, 2300, 1400, 0x07101b, 0)
      .setScrollFactor(0)
      .setDepth(501);
    this.explore.reset();
    this.cameras.main.fadeIn(changedPlace ? 600 : 180, 13, 20, 23);
  }
  lighting(mode: Lighting) {
    this.shade.setAlpha(
      mode === "night" ? 0.56 : mode === "evening" ? 0.13 : 0,
    );
    this.warmth.setAlpha(mode === "evening" ? 0.13 : 0);
  }
  update(_t: number, delta: number) {
    if (pauseOpen) return;
    for (const c of this.cast) c.update(delta);
  }
}
export const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 1920,
  height: 1080,
  backgroundColor: "#263337",
  scene: [FilmScene],
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  render: { antialias: true },
});
if ((import.meta as ImportMeta & { env: { DEV: boolean } }).env.DEV) {
  (
    window as Window & {
      mentalistDebug?: Phaser.Game;
      mentalistAudio?: AudioDirector;
    }
  ).mentalistDebug = game;
  (window as Window & { mentalistAudio?: AudioDirector }).mentalistAudio =
    audio;
}
function persist() {
  try {
    save(state);
  } catch {
    notice =
      "저장 공간에 기록할 수 없습니다. 이 창을 닫으면 진행이 사라질 수 있습니다.";
  }
}
function button(text: string, action: () => void, cls = "") {
  const b = document.createElement("button");
  b.textContent = text;
  b.className = cls;
  b.onclick = () => {
    audio.cue("ui");
    action();
  };
  return b;
}
function menu() {
  audio.setPaused(true);
  audio.setTyping(false);
  overlay.replaceChildren();
  overlay.className = "menu";
  const wrap = document.createElement("div");
  wrap.className = "title-card";
  wrap.innerHTML = `<div class="menu-edition">THE MENTALIST <span>AN UNOFFICIAL INTERACTIVE STORY</span></div><div class="eyebrow">관찰은, 모든 것의 시작이다.</div><h1 aria-label="THE MENTALIST">${brandMarkup()}</h1><p class="title-definition"><strong>men·tal·ist</strong> /ˈmen.təl.ɪst/ <span>관찰로 마음의 빈틈을 읽는 사람.</span></p><div class="episode"><span class="episode-number">01</span><div><small>첫 번째 사건</small><strong>마지막 초대</strong></div></div><p class="intro">사람은 거짓말을 한다.<br>그들이 남긴 풍경은, 그렇지 않다.</p><div class="observation-plate" aria-hidden="true"><svg viewBox="0 0 400 500"><g fill="none" stroke="currentColor"><ellipse cx="215" cy="225" rx="121" ry="161"/><ellipse cx="215" cy="225" rx="102" ry="144"/><path d="M214 64v322M95 225h240M134 105l165 240M309 117L125 333" stroke-dasharray="2 8"/><path d="M238 103q52 25 42 78l22 42-28 12-1 55q-22 34-65 29l-8 72m-40-190q30-22 59-6m-13 2 6 2m35 62-32 1m15 27-31 3" stroke-width="2"/><circle cx="212" cy="199" r="36"/><circle cx="212" cy="199" r="5" fill="#a82a22" stroke="none"/><path d="M67 418h265m-265 7h105"/></g><text x="67" y="450" font-family="monospace" font-size="9" letter-spacing="3" fill="currentColor">LOOK CLOSER. THINK AGAIN.</text></svg></div>`;
  wrap.append(
    button(
      "사건 시작하기",
      () => {
        if (available) {
          confirming = true;
          showConfirm(
            "새 사건을 시작하면 기존 진행을 덮어씁니다.",
            () => begin(fresh()),
            menu,
          );
        } else begin(fresh());
      },
      "primary",
    ),
  );
  if (available)
    wrap.append(button("수사 이어하기", () => begin(available!), "continue"));
  const foot = document.createElement("p");
  foot.className = "foot";
  foot.textContent = "개인용 비상업 팬게임 · 개발 중인 플레이어블 프로토타입";
  wrap.append(foot);
  overlay.append(wrap);
  if (notice) toast();
}
function begin(s: State) {
  void audio.unlock();
  state = s;
  started = true;
  confirming = false;
  render();
}
function toast() {
  const e = document.createElement("p");
  e.className = "notice";
  e.role = "status";
  e.textContent = notice;
  overlay.append(e);
}
function showConfirm(text: string, yes: () => void, no: () => void) {
  cancelDialog = () => {
    confirming = false;
    no();
  };
  confirming = true;
  const d = document.createElement("div");
  d.className = "modal";
  d.role = "dialog";
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-label", text);
  const box = document.createElement("div");
  const p = document.createElement("p");
  p.textContent = text;
  box.append(
    p,
    button("계속 머무르기", () => {
      confirming = false;
      no();
    }),
    button(
      "확인하고 진행",
      () => {
        confirming = false;
        yes();
      },
      "primary",
    ),
  );
  d.append(box);
  overlay.append(d);
  box.querySelector("button")?.focus();
}
function render(message?: string) {
  audio.setPaused(false);
  audio.setTyping(false);
  currentMessage = message;
  pauseOpen = false;
  confirming = false;
  cancelDialog = undefined;
  rememberScene(state);
  overlay.replaceChildren();
  overlay.className = "playing";
  scene.explore.enabled = state.phase === "observe";
  const phase = state.phase;
  if (phase === "observe") scene.director.stop();
  const sequence =
    phase === "opening"
      ? opening
      : phase === "reports"
        ? reports
        : phase === "additional"
          ? additional
          : phase === "confrontation"
            ? confrontation
            : null;
  const shot = sequence?.[Math.min(state.shot, sequence.length - 1)] ?? null;
  if (shot && (phase === "reports" || phase === "additional"))
    recordTeamReport(state, shot.text);
  const place = shot?.place ?? (phase === "observe" ? "study" : "interview");
  audio.setPlace(place);
  const activeSpeaker = speakerKind(
    shot?.speaker ?? (phase === "interrogate" ? names[state.suspect] : ""),
  );
  const direction = performance(state, !!message);
  scene.show(place, activeSpeaker, phase === "confrontation");
  scene.lighting(direction.lighting);
  scene.cast.forEach((c) => {
    c.perform(
      c.kind === activeSpeaker,
      c.kind === "jane" && activeSpeaker === "jane"
        ? "amused"
        : c.kind === activeSpeaker
          ? direction.emotion
          : "listening",
      (message ?? shot?.text ?? "").length,
    );
    c.paused = false;
  });
  const top = document.createElement("header");
  top.innerHTML = "<span>THE MENTALIST</span><span>01 / 마지막 초대</span>";
  top.append(button("일시정지", pause));
  overlay.append(top);
  const bottom = document.createElement("section");
  bottom.className = "subtitles";
  bottom.setAttribute("aria-label", "자막과 수사 입력");
  const label = document.createElement("div");
  label.className = "speaker";
  label.textContent =
    shot?.speaker ??
    (phase === "observe"
      ? "현장 관찰"
      : phase === "interrogate"
        ? names[state.suspect]
        : phase === "deduce"
          ? "리스본"
          : "사건 기록");
  const text = document.createElement("p");
  text.className = "dialogue";
  text.setAttribute("aria-live", "polite");
  text.textContent =
    message ??
    shot?.text ??
    (phase === "observe"
      ? "방 안을 천천히 살펴본다. 무엇을 확인할까?"
      : phase === "interrogate"
        ? "질문이 있으시면 듣겠습니다."
        : phase === "deduce"
          ? "누가, 무엇으로, 왜? 관찰과 진술을 연결해 설명해 봐."
          : "");
  bottom.append(label, text);
  overlay.append(bottom);
  if (shot) {
    scene.director.shot(scene.cameras.main, shot.zoom ?? 1);
    bottom.append(button("계속  →", next, "next"));
  }
  if (phase === "interrogate")
    scene.director.interview(scene.cameras.main, direction.framing);
  if (phase === "observe" || phase === "interrogate" || phase === "deduce") {
    if (phase === "observe") {
      const hint = document.createElement("p");
      hint.className = "hint";
      hint.textContent = "휠 / 두 손가락으로 확대 · 드래그로 이동";
      bottom.append(hint);
    }
    const form = document.createElement("form");
    const input = document.createElement("input");
    input.maxLength = 500;
    input.autocomplete = "off";
    input.setAttribute(
      "aria-label",
      phase === "observe"
        ? "관찰 행동"
        : phase === "interrogate"
          ? "심문 질문"
          : "추리와 가설",
    );
    input.placeholder =
      phase === "observe"
        ? "관찰할 대상과 행동을 입력하세요"
        : phase === "interrogate"
          ? "상대에게 질문하세요"
          : "범인, 방법, 동기를 설명하세요";
    input.onfocus = () => {
      audio.setTyping(true);
      scene.director.pause();
      scene.cast.forEach((c) => (c.paused = true));
    };
    input.onblur = () => {
      audio.setTyping(false);
      if (!confirming) scene.director.resume();
      scene.cast.forEach((c) => (c.paused = confirming));
    };
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.textContent = phase === "deduce" ? "가설 제시" : "말하기 ↵";
    form.append(input, submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      if (phase === "deduce") {
        const result = judge(state, value);
        persist();
        render(result === "incomplete" ? state.hypothesisFeedback : undefined);
      } else {
        const answer =
          phase === "observe"
            ? observe(state, value)
            : interrogate(state, value);
        persist();
        render(answer);
      }
    };
    bottom.append(form);
    const actions = document.createElement("div");
    actions.className = "actions";
    if (phase === "observe")
      actions.append(button("시야 초기화", () => scene.explore.reset()));
    if (phase === "interrogate") {
      for (const q of ["피해자와 어떤 관계였나요?", "언제 떠났나요?"])
        actions.append(
          button(q, () => {
            const a = interrogate(state, q);
            persist();
            render(a);
          }),
        );
    }
    if (phase === "deduce") {
      actions.append(
        button("시계로 반응을 확인한다", () => {
          state.strategy = "clock";
          persist();
          render(
            "리스본이 미공개 현장 정보를 누설하지 않는 대면을 승인했다. 마지막 질문은 제인이 맡는다.",
          );
        }),
        ...suspects.map((person) =>
          button(names[person] + " 재심문", () => {
            state.suspect = person;
            state.lastTopic = undefined;
            state.phase = "interrogate";
            persist();
            render();
          }),
        ),
        button("현장을 다시 살펴보기", () => {
          state.phase = "observe";
          persist();
          render();
        }),
      );
    } else
      actions.append(
        button(phase === "observe" ? "현장 조사 마치기" : "심문 마치기", () =>
          showConfirm(
            phase === "observe"
              ? "현장 조사를 마치고 팀의 보고를 듣겠습니까?"
              : "심문을 마치고 가설을 정리하겠습니까?",
            () => {
              if (phase === "observe") {
                state.phase = "reports";
              } else {
                if (!state.interviewed.includes(state.suspect))
                  state.interviewed.push(state.suspect);
                const person = suspects.find(
                  (p) => !state.interviewed.includes(p),
                );
                if (person) {
                  state.suspect = person;
                  state.lastTopic = undefined;
                } else state.phase = "additional";
              }
              state.shot = 0;
              persist();
              render();
            },
            () => render(message),
          ),
        ),
      );
    bottom.append(actions);
  }
  if (phase === "ending") {
    text.textContent =
      state.ending === "solved"
        ? "회계 비리를 감추려던 마커스는 에런과 다투다 황동 장식물로 그를 살해했다. 깨진 창문과 멈춘 시계는 침입과 사망 시간을 꾸미기 위한 연출이었다. 팀의 감식 결과와 수사 기록이 그의 진술을 무너뜨렸다."
        : "리스본은 파일을 덮지 않았다. “아직 연결되지 않은 사실이 있어. 추측만으로 체포할 수는 없어.” 사건은 열린 채로 남았다.";
    bottom.append(
      button(
        "수사를 다시 검토",
        () => {
          state.phase = "deduce";
          persist();
          render();
        },
        "primary",
      ),
      button("타이틀로", () => {
        available = state;
        started = false;
        menu();
      }),
    );
  }
  const pages = subtitlePages(
    text.textContent ?? "",
    innerWidth < 700 ? 34 : 56,
  );
  let captionIndex = 0;
  displayedCaptionIndex = 0;
  text.textContent = pages[0];
  scene.cast.forEach((c) =>
    c.perform(c.kind === activeSpeaker, c.emotion, pages[0].length),
  );
  const more = button("다음 자막", () => advanceCaption?.(), "caption-more");
  advanceCaption = () => {
    if (captionIndex >= pages.length - 1) return false;
    text.textContent = pages[++captionIndex];
    scene.cast.forEach((c) =>
      c.perform(
        c.kind === activeSpeaker,
        c.emotion,
        pages[captionIndex].length,
      ),
    );
    displayedCaptionIndex = captionIndex;
    if (captionIndex === pages.length - 1) more.remove();
    return true;
  };
  if (pages.length > 1 && !shot) text.after(more);
  persist();
  if (notice) toast();
}
function next() {
  if (confirming) return;
  if (advanceCaption?.()) return;
  const sequence =
    state.phase === "opening"
      ? opening
      : state.phase === "reports"
        ? reports
        : state.phase === "additional"
          ? additional
          : state.phase === "confrontation"
            ? confrontation
            : null;
  if (!sequence) return;
  if (state.shot < sequence.length - 1) state.shot++;
  else {
    state.phase =
      state.phase === "opening"
        ? "observe"
        : state.phase === "reports"
          ? "interrogate"
          : state.phase === "additional"
            ? "deduce"
            : "ending";
    state.shot = 0;
  }
  persist();
  render();
}
function pause() {
  if (pauseOpen) return;
  pauseOpen = true;
  audio.setPaused(true);
  confirming = true;
  const draft = overlay.querySelector("input")?.value ?? "";
  const savedCaption = displayedCaptionIndex;
  scene.director.stop();
  scene.cast.forEach((c) => (c.paused = true));
  scene.explore.enabled = false;
  overlay.querySelector(".pause-screen")?.remove();
  const resume = () => {
    render(currentMessage);
    for (let i = 0; i < savedCaption; i++) advanceCaption?.();
    const field = overlay.querySelector("input");
    if (field) {
      field.value = draft;
      field.focus();
    }
  };
  cancelDialog = resume;
  const panel = document.createElement("section");
  panel.className = "pause-screen";
  panel.role = "dialog";
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "일시정지 · 사건 정보");
  const content = document.createElement("div");
  content.className = "pause-content";
  const stages = {
    opening: "프롤로그와 브리핑",
    observe: "서재 현장 조사",
    reports: "팀의 1차 수사 보고",
    interrogate: names[state.suspect] + " 면담",
    additional: "추가 수사 보고",
    deduce: "가설과 작전",
    confrontation: "마지막 대면",
    ending: "사건 기록",
  };
  content.innerHTML = `<div class="pause-eyebrow">EPISODE 01 · 일시정지</div><h2>마지막 초대</h2><p class="pause-summary">캘리포니아, 2009년 가을.<br>투자회사 대표 에런 웨스트가 자택 서재에서 숨진 채 발견됐다.</p><div class="case-meta"><span>피해자</span><strong>에런 웨스트 · 52세</strong><span>담당</span><strong>CBI · 테레사 리스본 팀</strong><span>현재 장면</span><strong>${stages[state.phase]}</strong></div><div class="progress-heading"><span>이야기 진행률</span><strong>${progress(state)}%</strong></div><progress max="100" value="${progress(state)}" aria-label="이야기 진행률"></progress><p class="progress-note">진행한 장면 기준 · 단서 발견률과는 무관합니다.</p>`;
  const actions = document.createElement("div");
  actions.className = "pause-actions";
  const back = button("이전 장면으로", () => {
    showConfirm(
      "이전 장면 시작으로 돌아갑니다. 그 이후의 관찰과 대화 기록도 해당 시점으로 복원됩니다.",
      () => {
        const restored = previousScene(state);
        if (restored) {
          state = restored;
          scene.explore.reset();
          persist();
          render();
        }
      },
      () => {
        pauseOpen = false;
        overlay.querySelector(".modal")?.remove();
        pause();
      },
    );
  });
  back.disabled = (state.checkpoints?.length ?? 0) < 2;
  actions.append(
    button("계속 보기", resume, "primary"),
    back,
    button("처음부터 다시하기", () => {
      showConfirm(
        "현재 수사 기록을 지우고 사건을 처음부터 다시 시작할까요?",
        () => {
          available = null;
          state = fresh();
          scene.explore.reset();
          persist();
          begin(state);
        },
        () => {
          pauseOpen = false;
          overlay.querySelector(".modal")?.remove();
          pause();
        },
      );
    }),
    button("타이틀로", () => {
      pauseOpen = false;
      confirming = false;
      available = state;
      started = false;
      menu();
    }),
  );
  content.append(actions);
  const sound = document.createElement("div");
  sound.className = "sound-settings";
  const toggle = button("소리 켜짐", () => {
    audio.setSettings({ ...audio.settings, enabled: !audio.settings.enabled });
    if (audio.settings.enabled) void audio.unlock().then(updateSound);
    updateSound();
  });
  toggle.role = "switch";
  toggle.setAttribute("aria-label", "게임 소리");
  const volumeLabel = document.createElement("label");
  volumeLabel.htmlFor = "sound-volume";
  volumeLabel.textContent = "음량";
  const volume = document.createElement("input");
  volume.id = "sound-volume";
  volume.type = "range";
  volume.min = "0";
  volume.max = "100";
  volume.step = "1";
  volume.value = String(Math.round(audio.settings.volume * 100));
  volume.setAttribute("aria-label", "게임 음량");
  const amount = document.createElement("output");
  amount.setAttribute("for", volume.id);
  const status = document.createElement("p");
  status.className = "sound-status";
  status.role = "status";
  function updateSound() {
    toggle.textContent = audio.settings.enabled ? "소리 켜짐" : "소리 꺼짐";
    toggle.setAttribute("aria-checked", String(audio.settings.enabled));
    amount.value = `${Math.round(audio.settings.volume * 100)}%`;
    status.textContent = audio.persistenceError
      ? "소리 설정을 저장할 수 없습니다."
      : audio.status === "unavailable"
        ? "이 브라우저에서는 소리를 재생할 수 없습니다."
        : audio.status === "blocked"
          ? "소리 켜기를 눌러 재생을 다시 시도해 주세요."
          : "환경음과 효과음 · 메뉴에서는 소리가 일시정지됩니다.";
  }
  volume.oninput = () => {
    audio.setSettings({
      ...audio.settings,
      volume: Number(volume.value) / 100,
    });
    updateSound();
  };
  sound.append(toggle, volumeLabel, volume, amount, status);
  updateSound();
  content.append(sound);
  const help = document.createElement("p");
  help.className = "pause-help";
  help.textContent = "ESC  계속 보기 · 진행 상황 자동 저장";
  content.append(help);
  panel.append(content);
  overlay.append(panel);
  actions.querySelector("button")?.focus();
  persist();
}
document.addEventListener("keydown", (e) => {
  if (e.code === "Escape" && started) {
    e.preventDefault();
    if (confirming) cancelDialog?.();
    else pause();
    return;
  }
  if (confirming && e.code === "Tab") {
    const dialog =
      overlay.querySelector(".modal:last-child") ??
      overlay.querySelector(".pause-screen");
    const buttons = Array.from(
      dialog?.querySelectorAll<HTMLElement>(
        "button:not(:disabled),input:not(:disabled)",
      ) ?? [],
    );
    if (buttons.length) {
      const index = buttons.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      e.preventDefault();
      buttons[
        (index + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length
      ].focus();
    }
    return;
  }
  if (
    !started ||
    confirming ||
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLButtonElement
  )
    return;
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();
    next();
  }
  if (e.code === "Escape") pause();
});
document.addEventListener("visibilitychange", () => {
  void audio.setHidden(document.hidden);
});
