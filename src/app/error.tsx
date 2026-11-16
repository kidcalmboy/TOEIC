"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="secondary">
      <h1>검의 기록을 불러오지 못했습니다.</h1>
      <p>저장된 게임을 다시 불러오세요.</p>
      <button className="primary" onClick={reset}>
        다시 불러오기
      </button>
    </main>
  );
}
