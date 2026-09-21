import Link from "next/link";

export default function NotFound() {
  return (
    <main className="intro-canvas grid min-h-dvh place-items-center px-5">
      <section className="w-full max-w-md rounded-[2rem] border border-white/75 bg-white/95 p-8 text-center shadow-[0_25px_70px_rgba(37,55,67,0.16)]">
        <p className="text-xs font-black tracking-[0.2em] text-[#87969d]">404</p>
        <h1 className="mt-3 text-2xl font-black tracking-[-0.04em] text-[#243139]">해당 법정 기록을 찾을 수 없습니다</h1>
        <p className="mt-3 text-sm font-medium leading-6 text-[#687a84]">찾는 화면이 없거나 주소가 바뀌었습니다.</p>
        <Link className="result-primary-button mt-6 w-full" href="/">처음으로</Link>
      </section>
    </main>
  );
}
