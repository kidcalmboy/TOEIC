import Phaser from "phaser";
import "./fonts.css";
import "./styles.css";
import "./title.css";
import { suspects, names, type Place } from "./data/case";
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
import { registerCast } from "./game/character";
import { sequenceFor, advanceBeat } from "./game/progression";
import {
  proposeLead,
  planOperation,
  executeOperation,
  verifyEvidence,
  recordProof,
} from "./game/state";
import { CinematicDirector } from "./game/cinematic";
import { ExplorationCamera } from "./game/camera";
import { subtitlePages } from "./game/subtitles";

import { titleScreen } from "./game/title";
import type { AudioDirector } from "./game/audio";
import { audio } from "./game/audio-instance";
export { audio };
import {
  speakerKind,
  performance,
  type CharacterKind,
  type Lighting,
} from "./game/direction";

const overlay = document.querySelector<HTMLDivElement>("#overlay")!;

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
let readyResolve!: () => void;
const ready = new Promise<void>((resolve) => {
  readyResolve = resolve;
});
export async function launch(s: State) {
  await ready;
  begin(s);
}
try {
  available = load();
} catch {
  notice = "저장 데이터를 읽지 못했습니다. 새 사건을 시작할 수 있습니다.";
}
class FilmScene extends Phaser.Scene {
  cast: Character[] = [];
  background?: Phaser.GameObjects.Image;
  private detailLoading = false;
  shade!: Phaser.GameObjects.Rectangle;
  warmth!: Phaser.GameObjects.Rectangle;
  director = new CinematicDirector();
  explore!: ExplorationCamera;
  constructor() {
    super("film");
  }
  preload() {
    this.load.image("film-env", "/assets/cinematic/environments-v1.png");
    this.load.image("cast-team", "/assets/cinematic/cast-team-v1.png");
    this.load.image("cast-case", "/assets/cinematic/cast-case-v1.png");
  }
  create() {
    scene = this;
    const texture = this.textures.get("film-env"),
      image = texture.getSourceImage();
    for (const [i, key] of [
      "office",
      "exterior",
      "study",
      "interview",
    ].entries()) {
      const col = i % 2,
        row = Math.floor(i / 2),
        x = Math.round((col * image.width) / 2),
        y = Math.round((row * image.height) / 2);
      texture.add(
        key,
        0,
        x,
        y,
        Math.round(((col + 1) * image.width) / 2) - x,
        Math.round(((row + 1) * image.height) / 2) - y,
      );
    }
    registerCast(this);
    this.input.addPointer(2);
    this.explore = new ExplorationCamera(this);
    this.show("exterior");
    readyResolve();
  }
  show(
    place: Place,
    active?: CharacterKind,
    confront = false,
    host: "jane" | "lisbon" = "jane",
    subject?: "laura" | "sara" | "marcus",
  ) {
    const interviewPerson = subject ?? state.suspect;
    const personKey =
      place === "interview"
        ? interviewPerson + ":" + host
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
    if (place !== "study") this.releaseDetail();
    this.cast = [];
    environment(this, place);
    if (this.textures.exists("film-env"))
      this.background = this.add
        .image(960, 540, "film-env", place)
        .setDisplaySize(1920, 1080);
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
        new Character(this, 1130, 725, interviewPerson, 2),
        new Character(this, 370, 1070, host, 2.1),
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
  ensureDetail() {
    if (this.textures.exists("study-detail")) {
      this.background?.setTexture("study-detail").setDisplaySize(1920, 1080);
      return;
    }
    if (this.detailLoading) return;
    this.detailLoading = true;
    this.load.image("study-detail", "/assets/cinematic/study-detail-v1.png");
    this.load.once("complete", () => {
      this.detailLoading = false;
      if (
        started &&
        state.phase === "observe" &&
        lastPlace === "study" &&
        this.textures.exists("study-detail")
      )
        this.background?.setTexture("study-detail").setDisplaySize(1920, 1080);
      else this.releaseDetail();
    });
    this.load.start();
  }
  releaseDetail() {
    if (
      this.background?.active &&
      this.background.texture.key === "study-detail"
    )
      this.background
        .setTexture("film-env", "study")
        .setDisplaySize(1920, 1080);
    if (this.textures.exists("study-detail"))
      this.textures.remove("study-detail");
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
  scene.director.stop();
  scene.releaseDetail();
  game.loop.sleep();
  titleScreen(overlay, {
    hasSave: !!available,
    notice,
    start: () => {
      if (available)
        showConfirm(
          "새 사건을 시작하면 기존 진행을 덮어씁니다.",
          () => begin(fresh()),
          menu,
        );
      else begin(fresh());
    },
    resume: () => {
      if (available) begin(available);
    },
  });
}

function begin(s: State) {
  game.loop.wake();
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
  const sequence = sequenceFor(state);
  const shot = sequence?.[Math.min(state.shot, sequence.length - 1)] ?? null;
  if (shot && (phase === "reports" || phase === "additional"))
    recordTeamReport(state, shot.text);
  if (shot?.proof) recordProof(state, shot.proof);
  const place =
    shot?.place ??
    (phase === "observe"
      ? state.observationPlace
      : phase === "interrogate"
        ? "interview"
        : "office");
  audio.setPlace(place);
  const activeSpeaker = speakerKind(
    shot?.speaker ?? (phase === "interrogate" ? names[state.suspect] : ""),
  );
  const direction = performance(state, !!message);
  scene.show(
    place,
    activeSpeaker,
    phase === "confrontation",
    phase === "opening" && place === "interview" ? "lisbon" : "jane",
    shot?.subject,
  );
  if (phase === "observe" && place === "study") scene.ensureDetail();
  else scene.releaseDetail();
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
  const prompts: Partial<Record<typeof phase, string>> = {
    compare:
      "리스본이 들은 진술과 제인이 직접 본 현장을 대조한다. 누구의 어떤 말에 확인할 모순이 있는가?",
    deduce:
      "의심할 사람과 범행 방법, 동기를 정리한다. 아직 체포할 물증을 확보한 것은 아니다.",
    planning:
      "의심을 검증할 작전을 설계한다. 무엇을 제시해 어떤 행동을 확인하고, 팀은 무엇을 확보할 것인가?",
    execute:
      "예행연습이 끝났다. 실제 작전은 별도 확인 뒤 시작한다. 반응이 없거나 증거를 찾지 못할 수도 있다.",
    evidence: state.proof.includes("bloodmatch")
      ? "조의 회수 기록, 장식물 혈흔 감정, 피해자의 상처와 장부 대조가 도착했다. 이 물증을 범행에 연결해 설명한다."
      : "반응만 확인했다. 아직 범행 도구와 감식 결과가 없다. 작전을 보완해 실제 물증을 확보해야 한다.",
  };
  if (!message && !shot && prompts[phase]) text.textContent = prompts[phase]!;
  if (phase === "execute")
    bottom.append(
      button(
        "작전 실행",
        () =>
          showConfirm(
            "실제 작전을 시작할까요? 예행연습에서는 증거를 얻지 않습니다.",
            () => {
              executeOperation(state);
              persist();
              render();
            },
            () => render(),
          ),
        "primary",
      ),
      button("작전 수정", () => {
        state.phase = "planning";
        persist();
        render();
      }),
    );
  bottom.append(label, text);
  overlay.append(bottom);
  if (shot) {
    scene.director.shot(scene.cameras.main, shot.zoom ?? 1);
    bottom.append(button("계속  →", next, "next"));
  }
  if (phase === "interrogate")
    scene.director.interview(scene.cameras.main, direction.framing);
  if (
    [
      "observe",
      "interrogate",
      "compare",
      "deduce",
      "planning",
      "evidence",
    ].includes(phase)
  ) {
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
    const labels: Record<string, string> = {
      observe: "관찰 행동",
      interrogate: "심문 질문",
      compare: "진술 대조",
      deduce: "추리와 가설",
      planning: "작전 설계",
      evidence: "증거 연결",
    };
    input.setAttribute("aria-label", labels[phase]);
    input.placeholder =
      phase === "observe"
        ? "확인할 대상이나 이동할 곳을 입력하세요"
        : phase === "interrogate"
          ? "상대에게 질문하세요"
          : phase === "compare"
            ? "누구의 어떤 진술이 관찰한 사실과 다른가요?"
            : phase === "planning"
              ? "무엇을 제시해 어떤 행동을 확인할까요?"
              : phase === "evidence"
                ? "확보한 증거와 범행을 연결해 설명하세요"
                : "범인으로 의심하는 사람, 방법과 동기를 설명하세요";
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
    submit.textContent =
      phase === "deduce"
        ? "가설 정리"
        : phase === "compare"
          ? "용의자 좁히기"
          : phase === "planning"
            ? "작전 검토"
            : phase === "evidence"
              ? "증거 대조"
              : "말하기 ↵";
    form.append(input, submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      let feedback: string | null | undefined;
      if (phase === "compare") feedback = proposeLead(state, value);
      else if (phase === "planning") feedback = planOperation(state, value);
      else if (phase === "evidence") feedback = verifyEvidence(state, value);
      else if (phase === "deduce") {
        const result = judge(state, value);
        feedback = result === "incomplete" ? state.hypothesisFeedback : null;
      } else
        feedback =
          phase === "observe"
            ? observe(state, value)
            : interrogate(state, value);
      persist();
      render(feedback ?? undefined);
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
    if (phase === "compare" || phase === "deduce") {
      actions.append(
        button("현장을 다시 살펴보기", () => {
          state.returnPhase = phase;
          state.phase = "observe";
          persist();
          render();
        }),
      );
      if (phase === "deduce")
        actions.append(
          button("진술 다시 대조", () => {
            state.phase = "compare";
            persist();
            render();
          }),
          button("용의자 재심문", () => {
            state.returnPhase = "deduce";
            state.phase = "interrogate";
            persist();
            render();
          }),
        );
    }
    if (phase === "planning")
      for (const plan of [
        "장부 원본을 회수하려는 행동을 관찰한다",
        "미공개 시계 시간의 출처를 확인한다",
        "사라진 황동 장식물에 접근하는지 관찰한다",
      ])
        actions.append(
          button(plan, () => {
            const feedback = planOperation(state, plan);
            persist();
            render(feedback ?? undefined);
          }),
        );
    if (phase === "evidence")
      actions.append(
        button("작전 보완하기", () => {
          state.phase = "planning";
          persist();
          render();
        }),
      );
    if (phase === "observe" || phase === "interrogate")
      actions.append(
        button(phase === "observe" ? "현장 조사 마치기" : "심문 마치기", () =>
          showConfirm(
            phase === "observe"
              ? "관찰을 마치고 리스본과 정보를 대조할까요?"
              : "심문을 마치고 팀의 추가 수사를 확인할까요?",
            () => {
              if (
                phase === "interrogate" &&
                !state.interviewed.includes(state.suspect)
              )
                state.interviewed.push(state.suspect);
              state.phase =
                state.returnPhase ??
                (phase === "observe" ? "reports" : "additional");
              delete state.returnPhase;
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
  advanceBeat(state);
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
    compare: "진술과 현장 대조",
    planning: "증거 확보 작전 설계",
    rehearsal: "작전 예행연습",
    execute: "작전 실행 확인",
    operation: "실제 증거 확보 작전",
    evidence: "물증 대조",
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
