import Phaser from "phaser";
import "./styles.css";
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
  type State,
} from "./game/state";
import { environment, Character } from "./game/visuals";
import { CinematicDirector } from "./game/cinematic";
import { ExplorationCamera } from "./game/camera";

const overlay = document.querySelector<HTMLDivElement>("#overlay")!;
let state: State = fresh(),
  scene: FilmScene,
  started = false,
  confirming = false,
  notice = "",
  lastPlace: Place | undefined,
  lastPerson = "";
let available: State | null = null;
try {
  available = load();
} catch {
  notice = "저장 데이터를 읽지 못했습니다. 새 사건을 시작할 수 있습니다.";
}
class FilmScene extends Phaser.Scene {
  cast: Character[] = [];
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
    menu();
  }
  show(place: Place) {
    if (
      place === lastPlace &&
      (place !== "interview" || lastPerson === state.suspect)
    )
      return;
    lastPlace = place;
    lastPerson = state.suspect;
    this.director.stop();
    this.children.removeAll(true);
    this.cast = [];
    environment(this, place);
    if (this.textures.exists(place))
      this.add.image(960, 540, place).setDisplaySize(1920, 1080);
    if (place === "office") {
      this.cast = [
        new Character(this, 740, 730, "jane", 1.5),
        new Character(this, 1250, 730, "lisbon", 1.4),
      ];
    }
    if (place === "interview") {
      this.cast = [
        new Character(this, 1130, 725, state.suspect, 2),
        new Character(this, 370, 1070, "jane", 2.1),
      ];
    }
    this.explore.reset();
    this.cameras.main.fadeIn(600, 13, 20, 23);
  }
  update(_t: number, delta: number) {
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
if ((import.meta as ImportMeta & { env: { DEV: boolean } }).env.DEV)
  (window as Window & { mentalistDebug?: Phaser.Game }).mentalistDebug = game;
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
  b.onclick = action;
  return b;
}
function menu() {
  overlay.replaceChildren();
  overlay.className = "menu";
  const wrap = document.createElement("div");
  wrap.className = "title-card";
  wrap.innerHTML =
    '<div class="eyebrow">A CINEMATIC INVESTIGATION</div><h1>THE<br><strong>MENTALIST</strong></h1><div class="rule"></div><p class="episode">EPISODE 01 <span>마지막 초대</span></p><p class="intro">사람은 거짓말을 한다.<br>그들이 남긴 풍경은, 그렇지 않다.</p>';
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
  const place = shot?.place ?? (phase === "observe" ? "study" : "interview");
  scene.show(place);
  scene.cast.forEach((c) => {
    c.speaking = !!message || !!shot;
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
      scene.cast.forEach((c) => (c.paused = true));
    };
    input.onblur = () => {
      scene.cast.forEach((c) => (c.paused = false));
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
        judge(state, value);
        persist();
        render();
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
  persist();
  if (notice) toast();
}
function next() {
  if (confirming) return;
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
  scene.director.stop();
  scene.cast.forEach((c) => (c.paused = true));
  scene.explore.enabled = false;
  showConfirm(
    "진행은 자동 저장됩니다. 수사를 계속하거나 타이틀로 돌아갈 수 있습니다.",
    () => {
      available = state;
      started = false;
      menu();
    },
    () => render(),
  );
  const buttons = overlay.querySelectorAll(".modal button");
  buttons[0].textContent = "수사 계속";
  buttons[1].textContent = "타이틀로";
}
document.addEventListener("keydown", (e) => {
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
