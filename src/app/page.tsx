"use client";
import { useEffect, useRef, useState } from "react";
import Sword from "../components/Sword";
import {
  fresh,
  load,
  forge,
  hunt,
  settle,
  shop,
  needsSupport,
  NAMES,
  RULES,
  SALES,
  MONSTERS,
  State,
  Pending,
} from "../lib/forge";
const KEY = "ultimate-weapon-sword.v1";
const fmt = (n: number) => n.toLocaleString("ko-KR");
const objectName = (name: string) => {
  const last = name.charCodeAt(name.length - 1) - 0xac00;
  return `${name}${last >= 0 && last <= 11171 && last % 28 !== 0 ? "을" : "를"}`;
};
export default function Home() {
  const [s, setS] = useState<State>(fresh),
    ref = useRef(s),
    [ready, setReady] = useState(false),
    [tab, setTab] = useState(0),
    [panel, setPanel] = useState<"도감" | "설정" | null>(null),
    [notice, setNotice] = useState(
      "고철에서 전설까지. 첫 두 번의 강화는 반드시 성공합니다.",
    ),
    [line, setLine] = useState(0),
    [reveal, setReveal] = useState<Pending | null>(null),
    [storageError, setStorageError] = useState(false),
    [restoring, setRestoring] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const panelRef = useRef<HTMLDialogElement>(null),
    endingRef = useRef<HTMLDialogElement>(null),
    confirmRef = useRef<HTMLDialogElement>(null);
  const [confirmation, setConfirmation] = useState<{
    text: string;
    run: () => void;
  } | null>(null);
  function ask(text: string, run: () => void) {
    setConfirmation({ text, run });
  }
  useEffect(() => {
    if (panel) panelRef.current?.showModal();
  }, [panel]);
  useEffect(() => {
    if (confirmation) confirmRef.current?.showModal();
  }, [confirmation]);
  useEffect(() => {
    if (s.ending && !s.endingSeen && !s.pending) endingRef.current?.showModal();
  }, [s.ending, s.endingSeen, s.pending]);
  function commit(n: State) {
    try {
      localStorage.setItem(KEY, JSON.stringify(n));
      ref.current = n;
      setS(n);
      return true;
    } catch {
      setStorageError(true);
      return false;
    }
  }
  useEffect(() => {
    let next;
    try {
      next = load(localStorage.getItem(KEY));
    } catch {
      next = fresh();
      setStorageError(true);
    }
    ref.current = next;
    setS(next);
    if (next.stats.attempts > 0 || next.mine) {
      setNotice(
        next.level === null
          ? "파괴 기록은 남아 있습니다. 복구권이 없으면 폐광의 대여검으로 다시 모으세요."
          : next.level === 20
            ? "전설의 검과 함께, 이야기는 계속됩니다."
            : next.mine
              ? "폐광은 계속 열려 있습니다. 사냥으로 심연석을 모으세요."
              : "자금이 부족할 때 검을 팔아 다음 도전을 준비하세요.",
      );
    }
    if (next.pending?.kind === "hunt") setTab(1);
    setReady(true);
    const listener = (e: StorageEvent) => {
      if (e.key === KEY) {
        const n = load(e.newValue);
        ref.current = n;
        setS(n);
      }
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  function sound(success: boolean) {
    if (ref.current.settings.mute) return;
    try {
      const ctx = audio.current ?? new AudioContext();
      audio.current = ctx;
      void ctx.resume();
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.type = "sine";
      o.frequency.setValueAtTime(success ? 660 : 160, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(
        success ? 990 : 80,
        ctx.currentTime + 0.18,
      );
      g.gain.setValueAtTime(0.045, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      o.start();
      o.stop(ctx.currentTime + 0.31);
    } catch {}
  }
  useEffect(() => {
    if (!ready || !s.pending) return;
    const p = s.pending;
    const fast =
      s.settings.fast || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration =
      p.kind === "hunt"
        ? 2800
        : p.from < 5
          ? 350
          : p.from < 15
            ? 700
            : p.from < 18
              ? 1100
              : 1700;
    setLine(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (p.kind === "hunt")
      for (let i = 1; i < 5; i++)
        timers.push(
          setTimeout(() => setLine(i), fast ? i * 20 : (i * duration) / 5),
        );
    timers.push(
      setTimeout(
        () => {
          const current = ref.current;
          if (!current.pending) return;
          if (commit(settle(current))) {
            setReveal(p);
            if (p.kind === "forge") {
              sound(p.outcome === "성공");
              setNotice(
                p.outcome === "성공"
                  ? `+${p.from} → +${p.to} · ${NAMES[p.to!]}${p.first ? " 첫 발견" : ""}`
                  : p.outcome === "파괴"
                    ? "손잡이는 잘 붙어 있네요."
                    : p.outcome === "하락"
                      ? `하락 · +${p.from} → +${p.to} ${NAMES[p.to!]}`
                      : `유지 · +${p.from} ${NAMES[p.from]}`,
              );
            } else
              setNotice(
                `심연석 ${p.stones}개 · ${MONSTERS[p.monster].item} ${p.kills}개 획득${!current.gift && settle(current).gift ? " · 첫 복구권 지급!" : ""}`,
              );
          }
        },
        fast ? 120 : duration,
      ),
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, s.pending, s.settings.fast]);
  const busy = !!s.pending,
    shown = s.pending?.kind === "forge" ? s.pending.from : s.level,
    rule = shown !== null && shown < 20 ? RULES[shown] : null;
  const mineVisible =
    s.mine &&
    !(s.pending?.kind === "forge" && s.pending.first && s.pending.to === 15);
  function enhance() {
    const n = ref.current;
    if (n.pending) return;
    const run = () => {
      setReveal(null);
      setNotice("빛이 검의 중심으로 모입니다.");
      commit(forge(ref.current));
    };
    if (n.broken && n.level !== null && n.level >= 18) {
      ask(
        "다시 파괴되면 최근 파괴 기록이 새 검으로 교체됩니다. 도전할까요?",
        run,
      );
      return;
    }
    run();
  }
  function action(a: Parameters<typeof shop>[1], confirmed = false) {
    const n = ref.current;
    if (n.pending) return;
    let message = "";
    if (a === "sell") {
      if (n.level === null) return;
      if (!confirmed) {
        ask(
          `+${n.level} ${objectName(NAMES[n.level])} ${fmt(SALES[n.level])}골드에 판매할까요? +0 나르르실부터 다시 시작합니다.`,
          () => action(a, true),
        );
        return;
      }
      message = "검을 판매했습니다. 다시, 처음의 가능성으로.";
    }
    if (a === "restore") {
      if (!n.broken || !n.tickets) return;
      if (n.level !== null && !confirmed) {
        ask(
          `현재 +${n.level} ${NAMES[n.level]}을 교체하고 +${n.broken.level - 1} ${NAMES[n.broken.level - 1]}을 복구할까요?`,
          () => action(a, true),
        );
        return;
      }
      message = `+${n.broken.level - 1} ${NAMES[n.broken.level - 1]} 복구 · 내구도 보존`;
    }
    if (a === "support" && !confirmed) {
      ask(
        "현재 검을 +0으로 바꾸고 골드를 500으로 맞춥니다. 다른 기록은 보존됩니다.",
        () => action(a, true),
      );
      return;
    }
    const next = shop(n, a);
    if (commit(next)) {
      if (a === "restore") {
        setTab(0);
        setRestoring(true);
        setTimeout(() => setRestoring(false), 850);
      }
      setReveal(null);
      setNotice(
        message ||
          ({
            sell: "검을 판매했습니다.",
            restore: "검을 복구했습니다.",
            loot: "잡템을 골드로 바꾸었습니다.",
            repair: "검을 전부 수리했습니다.",
            ticket: "복구권 1장을 구매했습니다.",
            starter: "+0 나르르실을 받았습니다.",
            support: "500골드로 다시 시작합니다.",
          }[a] ??
            ""),
      );
    }
  }
  const p =
    s.pending?.kind === "hunt"
      ? s.pending
      : reveal?.kind === "hunt"
        ? reveal
        : null;
  const huntLines = p
    ? [
        `${objectName(p.weapon)} 들고 폐광으로 향했다.`,
        `${MONSTERS[p.monster].name} ${p.pack}마리와 마주쳤다!`,
        `${MONSTERS[p.monster].name} ${p.kills}마리를 쓰러뜨렸다.`,
        `심연석 ${p.stones}개 · ${MONSTERS[p.monster].item} ${p.kills}개 획득`,
        p.loan
          ? "대여검을 반납했다. 주력 검의 내구도는 그대로다."
          : `내구도 ${p.before}/10 → ${p.before - 1}/10`,
      ]
    : [];
  // The last point is consumed at departure; keep showing that expedition's
  // actual weapon until settlement, then label the weapon for the next trip.
  const loan =
    s.pending?.kind === "hunt"
      ? s.pending.loan
      : s.level === null || s.level < 15 || s.durability === 0;
  return (
    <main className="app">
      <header>
        <a className="brand" href="/" aria-label="최종병기검 대장간">
          <span className="brand-mark">†</span>
          <span>
            최종병기검<small>THE LAST BLADE</small>
          </span>
        </a>
        <div className="wallet">
          <span>
            <i className="coin" aria-label="골드">
              G
            </i>
            {fmt(s.gold)}
          </span>
          <span>
            <i className="stone" aria-label="심연석">
              ◆
            </i>
            {fmt(s.stones)}
          </span>
        </div>
      </header>
      <div className="utility">
        <span className="chapter">
          {["01 / THE FORGE", "02 / THE ABYSS", "03 / THE EXCHANGE"][tab]}
        </span>
        <div>
          <button disabled={busy} onClick={() => setPanel("도감")}>
            도감{" "}
            <span>
              {s.known.length -
                (s.pending?.kind === "forge" && s.pending.first ? 1 : 0)}
              /21
            </span>
          </button>
          <button
            disabled={busy}
            onClick={() => setPanel("설정")}
            aria-label="설정"
          >
            설정 ⚙
          </button>
        </div>
      </div>
      <section className="stage">
        {tab === 0 && (
          <>
            <div className="stage-heading">
              <span className="eyebrow">한 자루의 검, 스물한 번의 발견</span>
              <h1>대장간</h1>
            </div>
            <div
              className={`weapon ${busy ? "gather" : ""} ${reveal?.kind === "forge" ? `result-${reveal.outcome} ${reveal.first ? "first" : ""}` : ""} ${restoring ? "restoring" : ""} tier-${shown}`}
              key={`${shown}-${s.stats.attempts}-${restoring}`}
            >
              <span className="orbit" />
              <Sword level={shown} />
              <div className="sparks" aria-hidden="true">
                ✧<span>✧</span>·<span>✧</span>
              </div>
            </div>
            <div className="identity">
              <span className="level">
                {shown === null ? "BROKEN" : `강화 +${shown}`}
              </span>
              <h2>{shown === null ? "검이 파괴되었습니다" : NAMES[shown]}</h2>
              <p>
                {shown === null
                  ? "최근 파괴 기록을 복구하거나, 새 검을 받으세요."
                  : `내구도 ${s.durability} / 10`}
              </p>
            </div>
            <div className="forge-controls">
              <p className="notice" role="status" tabIndex={0}>
                {busy ? "빛이 검의 중심으로 모입니다." : notice}
              </p>
              {rule && (
                <>
                  <div className="probability" aria-hidden="true">
                    {rule.slice(1).map((v, i) => (
                      <span
                        key={i}
                        className={`chance c${i}`}
                        style={{ width: `${v}%` }}
                      />
                    ))}
                  </div>
                  <div className="prob-labels">
                    {["성공", "유지", "하락", "파괴"].map((name, i) => (
                      <span key={name}>
                        <i className={`c${i}`} />
                        {name} <b>{rule[i + 1]}%</b>
                      </span>
                    ))}
                  </div>
                  <button
                    className="primary"
                    disabled={
                      !ready ||
                      busy ||
                      storageError ||
                      (shown! < 15 ? s.gold : s.stones) < rule[0]
                    }
                    onClick={enhance}
                  >
                    {busy ? "강화 중…" : `+${shown! + 1} 도전`}
                    <span
                      aria-label={`${shown! < 15 ? "골드" : "심연석"} ${fmt(rule[0])}`}
                    >
                      {shown! < 15 ? "G" : "◆"} {fmt(rule[0])}
                    </span>
                  </button>
                  {!busy && (shown! < 15 ? s.gold : s.stones) < rule[0] && (
                    <p className="hint">
                      {shown! < 15
                        ? "검을 팔아 다음 도전의 자금을 마련하세요."
                        : "폐광에서 심연석을 모아 오세요."}
                    </p>
                  )}
                </>
              )}
              {shown === null && (
                <div className="broken-actions">
                  <button
                    className="primary"
                    disabled={busy || !s.tickets || !s.broken}
                    onClick={() => action("restore")}
                  >
                    최근 파괴 검 복구 <span>복구권 {s.tickets}장</span>
                  </button>
                  {!s.tickets && s.broken && (
                    <>
                      <p className="hint">
                        {!s.gift
                          ? `폐광 사냥 ${Math.max(0, 3 - s.sinceBreak)}회 후 첫 복구권을 받습니다.`
                          : "폐광에서 심연석 12개를 모아 고물상에서 복구권을 구매하세요."}
                      </p>
                      <button
                        className="subtle"
                        disabled={busy}
                        onClick={() => setTab(1)}
                      >
                        대여검으로 사냥하기
                      </button>
                    </>
                  )}
                  <button
                    className="subtle"
                    disabled={busy}
                    onClick={() => action("starter")}
                  >
                    +0 검 받기
                  </button>
                </div>
              )}
              {shown === 20 && (
                <p className="completed">
                  전설의 끝에 도착했습니다. 당신의 검은 계속됩니다.
                </p>
              )}
              {needsSupport(s) && (
                <button className="subtle" onClick={() => action("support")}>
                  재시작 지원 · 500골드로 시작
                </button>
              )}
            </div>
          </>
        )}
        {tab === 1 && (
          <div className="secondary">
            <span className="eyebrow">더 깊은 곳에, 다음 가능성이</span>
            <h1>폐광</h1>
            {!mineVisible ? (
              <div className="locked">
                <span>◇</span>
                <h2>아직 닿지 않은 어둠</h2>
                <p>+15를 최초 달성하면 폐광이 열립니다.</p>
                <small>
                  대장간에서 검을 강화하고, 판매하며 자금을 모으세요.
                </small>
              </div>
            ) : (
              <>
                <div className="hunt-weapon">
                  <Sword level={loan ? 4 : s.level} small />
                  <div>
                    <span className="eyebrow">
                      {p && !busy ? "다음 출정 검" : "출정하는 검"}
                    </span>
                    <h2>{loan ? "폐광 전용 대여검" : NAMES[s.level!]}</h2>
                    <p>
                      {loan
                        ? "자동 대여 · 주력 검 내구도 소모 없음"
                        : `내구도 ${s.durability} / 10 · 출정당 1 소모`}
                    </p>
                  </div>
                </div>
                <div className="dialogue" role="status">
                  {p ? (
                    huntLines
                      .slice(0, busy ? line + 1 : 5)
                      .map((text, i) => <p key={i}>{text}</p>)
                  ) : (
                    <>
                      <p>서늘한 바람이 폐광 입구를 스친다.</p>
                      <p className="muted">검을 쥐고, 한 걸음 더.</p>
                    </>
                  )}
                </div>
                <button
                  className="primary"
                  disabled={busy || storageError}
                  onClick={() => {
                    setReveal(null);
                    commit(hunt(ref.current));
                  }}
                >
                  {busy ? "출정 중…" : "사냥하기"}
                  <span>{loan ? "대여검 사용" : "내구도 −1"}</span>
                </button>
                <p className="hint">
                  심연석은 처치한 몬스터마다 추첨합니다. 0개도 정상입니다.
                </p>
                {p && !busy && (
                  <p className="notice hunt-reward" role="status">
                    {notice}
                  </p>
                )}
                {s.stats.breaks > 0 && !s.gift && (
                  <p className="hint">
                    첫 파괴 지원: 사냥 {s.sinceBreak}/3회 · 완료 시 복구권 1장
                  </p>
                )}
              </>
            )}
          </div>
        )}
        {tab === 2 && (
          <div className="secondary shop">
            <span className="eyebrow">버려진 것에도, 다음이 있다</span>
            <h1>고물상</h1>
            <div className="shop-row">
              <div>
                <h2>현재 검 판매</h2>
                <p>
                  {s.level === null
                    ? "판매할 검이 없습니다."
                    : `+${s.level} ${NAMES[s.level]} · +0부터 다시 시작`}
                </p>
              </div>
              <button
                disabled={busy || s.level === null}
                onClick={() => action("sell")}
              >
                {fmt(s.level === null ? 0 : SALES[s.level])} G <span>판매</span>
              </button>
            </div>
            <div className="shop-row">
              <div>
                <h2>잡템 일괄 판매</h2>
                <p>
                  {MONSTERS.map((m, i) => `${m.item} ${s.items[i]}`).join(
                    " · ",
                  )}
                </p>
                <small>심연석은 판매하지 않습니다.</small>
              </div>
              <button
                disabled={busy || !s.items.some(Boolean)}
                onClick={() => action("loot")}
              >
                {fmt(s.items.reduce((a, v, i) => a + v * MONSTERS[i].price, 0))}{" "}
                G <span>판매</span>
              </button>
            </div>
            <div className="shop-row">
              <div>
                <h2>전부 수리</h2>
                <p>내구도 {s.durability}/10 · 1당 30골드</p>
                {s.gold < (10 - s.durability) * 30 && (
                  <small>
                    골드가 부족합니다. 대여검으로 사냥 후 잡템을 파세요.
                  </small>
                )}
              </div>
              <button
                disabled={
                  busy ||
                  s.level === null ||
                  s.durability === 10 ||
                  s.gold < (10 - s.durability) * 30
                }
                onClick={() => action("repair")}
              >
                {(10 - s.durability) * 30} G <span>수리</span>
              </button>
            </div>
            <div className="shop-row">
              <div>
                <h2>복구권 구매</h2>
                <p>최근 파괴 검을 한 단계 아래로 복구 · 보유 {s.tickets}장</p>
              </div>
              <button
                disabled={busy || s.stones < 12}
                onClick={() => action("ticket")}
              >
                12 ◆ <span>구매</span>
              </button>
            </div>
            <div className="shop-row">
              <div>
                <h2>최근 파괴 검 복구</h2>
                <p>
                  {s.broken
                    ? `+${s.broken.level} ${NAMES[s.broken.level]} → +${s.broken.level - 1} ${NAMES[s.broken.level - 1]}`
                    : "아직 파괴 기록이 없습니다."}
                </p>
                <small>내구도 보존 · 사용한 복구 대상은 사라집니다.</small>
              </div>
              <button
                disabled={busy || !s.broken || !s.tickets}
                onClick={() => action("restore")}
              >
                1장 <span>복구</span>
              </button>
            </div>
            <p className="notice" role="status">
              {notice}
            </p>
            {needsSupport(s) && (
              <button className="subtle" onClick={() => action("support")}>
                재시작 지원
              </button>
            )}
          </div>
        )}
      </section>
      <nav aria-label="게임 화면">
        {["대장간", "사냥터", "고물상"].map((name, i) => (
          <button
            key={name}
            aria-current={tab === i ? "page" : undefined}
            disabled={busy}
            onClick={() => {
              setTab(i);
              setReveal(null);
            }}
          >
            <span aria-hidden="true">{["⚒", "◇", "⚖"][i]}</span>
            {name}
            {i === 1 && !mineVisible && <small>잠김</small>}
          </button>
        ))}
      </nav>
      <footer>
        <span>고철을 팔고, 폐광을 털고, 처음 보는 검을 +20까지.</span>
        <span>
          {storageError
            ? "저장 공간을 사용할 수 없습니다. 브라우저 설정을 확인하세요."
            : "기록은 이 브라우저에 자동 저장됩니다."}
        </span>
      </footer>
      {panel && (
        <dialog
          ref={panelRef}
          onCancel={() => setPanel(null)}
          aria-labelledby="panel-title"
          onKeyDown={(e) => {
            if (e.key === "Escape") setPanel(null);
          }}
        >
          <div className="modal-head">
            <h2 id="panel-title">{panel}</h2>
            <button autoFocus onClick={() => setPanel(null)} aria-label="닫기">
              ×
            </button>
          </div>
          {panel === "도감" ? (
            <>
              <p className="muted">
                발견한 검만 이곳에 남습니다. {s.known.length} / 21
              </p>
              <div className="collection">
                {NAMES.map((name, i) => (
                  <div key={name}>
                    {s.known.includes(i) ? (
                      <>
                        <Sword level={i} small />
                        <small>+{i}</small>
                        <p>{name}</p>
                      </>
                    ) : (
                      <>
                        <div className="unknown">?</div>
                        <small>+{i}</small>
                        <p>미발견</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="settings">
              <label>
                <input
                  type="checkbox"
                  checked={s.settings.fast}
                  onChange={(e) =>
                    commit({
                      ...ref.current,
                      settings: {
                        ...ref.current.settings,
                        fast: e.target.checked,
                      },
                    })
                  }
                />{" "}
                빠른 연출
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={s.settings.mute}
                  onChange={(e) =>
                    commit({
                      ...ref.current,
                      settings: {
                        ...ref.current.settings,
                        mute: e.target.checked,
                      },
                    })
                  }
                />{" "}
                소리 끄기
              </label>
              <p>시스템의 모션 감소 설정을 자동으로 따릅니다.</p>
              <p>
                강화 {s.stats.attempts}회 · 출정 {s.stats.hunts}회 · 파괴{" "}
                {s.stats.breaks}회
              </p>
              <button
                className="danger"
                disabled={busy}
                onClick={() => {
                  ask(
                    "이 브라우저의 모든 게임 기록을 삭제하고 새 게임을 시작할까요?",
                    () => {
                      commit(fresh());
                      setPanel(null);
                      setTab(0);
                      setReveal(null);
                      setNotice("새로운 검, 새로운 시작.");
                    },
                  );
                }}
              >
                새 게임
              </button>
            </div>
          )}
        </dialog>
      )}
      {s.ending && !s.endingSeen && !busy && (
        <dialog
          ref={endingRef}
          onCancel={() => commit({ ...ref.current, endingSeen: true })}
          className="ending"
          aria-labelledby="ending-title"
        >
          <span className="eyebrow">THE LAST BLADE</span>
          <Sword level={20} />
          <h2 id="ending-title">최종병기검</h2>
          <p>고철이었던 검이, 마침내 전설이 되었다.</p>
          <div className="ending-stats">
            <span>
              플레이 시간
              <b>{Math.floor((Date.now() - s.stats.started) / 60000)}분</b>
            </span>
            <span>
              강화<b>{s.stats.attempts}회</b>
            </span>
            <span>
              출정<b>{s.stats.hunts}회</b>
            </span>
            <span>
              파괴<b>{s.stats.breaks}회</b>
            </span>
          </div>
          <button
            autoFocus
            className="primary"
            onClick={() => commit({ ...ref.current, endingSeen: true })}
          >
            계속하기 · 연출 건너뛰기
          </button>
        </dialog>
      )}
      {confirmation && (
        <dialog
          ref={confirmRef}
          onCancel={() => setConfirmation(null)}
          aria-labelledby="confirm-title"
        >
          <h2 id="confirm-title">잠깐, 결정하기 전에</h2>
          <p className="confirm-copy">{confirmation.text}</p>
          <div className="confirm-actions">
            <button
              autoFocus
              className="subtle"
              onClick={() => setConfirmation(null)}
            >
              취소
            </button>
            <button
              className="primary"
              onClick={() => {
                const run = confirmation.run;
                setConfirmation(null);
                run();
              }}
            >
              확인
            </button>
          </div>
        </dialog>
      )}
    </main>
  );
}
