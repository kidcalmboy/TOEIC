"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="intro-canvas grid min-h-dvh place-items-center px-5">
      <section className="w-full max-w-md rounded-[2rem] border border-white/75 bg-white/95 p-8 text-center shadow-[0_25px_70px_rgba(37,55,67,0.16)]">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#fff1c2] text-xl font-black text-[#6b571f]">!</span>
        <h1 className="mt-5 text-2xl font-black tracking-[-0.04em] text-[#243139]">잠깐, 화면을 불러오지 못했어요</h1>
        <p className="mt-3 text-sm font-medium leading-6 text-[#687a84]">진행 중인 대화는 브라우저에 보존되어 있습니다.</p>
        <button className="result-primary-button mt-6 w-full" onClick={reset} type="button">다시 불러오기</button>
      </section>
    </main>
  );
}
