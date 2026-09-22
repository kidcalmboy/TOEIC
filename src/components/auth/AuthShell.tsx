import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footerLabel: string;
  footerLinkLabel: string;
  footerHref: string;
};

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footerLabel,
  footerLinkLabel,
  footerHref,
}: AuthShellProps) {
  return (
    <main className="auth-canvas min-h-dvh px-5 py-8 sm:py-12">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-6xl items-center justify-center sm:min-h-[calc(100dvh-6rem)]">
        <section className="grid min-w-0 w-full max-w-full overflow-hidden rounded-[2rem] border border-white/75 bg-white/90 shadow-[0_30px_90px_rgba(37,55,67,0.14)] backdrop-blur md:grid-cols-[1.08fr_0.92fr]">
          <div className="relative hidden min-h-[650px] overflow-hidden bg-[#b8cad5] p-12 md:flex md:flex-col md:justify-between">
            <div aria-hidden className="auth-orb auth-orb-one" />
            <div aria-hidden className="auth-orb auth-orb-two" />

            <div className="relative flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-lg bg-[#8f2228] text-xl font-black text-white">
                白
              </span>
              <div>
                <p className="text-xs font-black tracking-[0.2em] text-[#536873]">
                  INTERROGATION GAME
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#26343c]">
                  자백
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="mb-3 w-fit rounded-2xl rounded-bl-md bg-white px-4 py-3 text-sm font-semibold text-[#28353d] shadow-sm">
                밤 9시에 회사를 나왔습니다.
              </div>
              <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-[#ffda5c] px-4 py-3 text-sm font-semibold text-[#252a2d] shadow-sm">
                현장 타이어 자국이 당신 차와 같은데요?
              </div>
              <p className="mt-8 max-w-sm text-4xl font-black leading-[1.18] tracking-[-0.055em] text-[#23323a]">
                증언은 흔들려도
                <br />
                기록은 거짓말하지 않는다.
              </p>
              <p className="mt-4 text-sm font-medium leading-6 text-[#536a76]">
                정보를 연결해 진술의 빈틈을 파고드세요.
                <br />범행을 인정하는 자백을 받아내십시오.
              </p>
            </div>
          </div>

          <div className="flex min-h-[650px] min-w-0 flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
            <div className="mb-9 md:hidden">
              <span className="flex size-11 items-center justify-center rounded-lg bg-[#8f2228] text-lg font-black text-white">
                白
              </span>
            </div>

            <p className="text-xs font-black tracking-[0.18em] text-[#71838d]">
              {eyebrow}
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-[-0.055em] text-[#202a30]">
              {title}
            </h1>
            <p className="mt-3 text-sm font-medium leading-6 text-[#6a7a83]">
              {description}
            </p>

            <div className="mt-8 min-w-0">{children}</div>

            <p className="mt-8 text-center text-sm font-medium text-[#7a8991]">
              {footerLabel}{" "}
              <Link
                className="font-extrabold text-[#2f424d] underline decoration-[#adc0ca] underline-offset-4 transition hover:text-black"
                href={footerHref}
              >
                {footerLinkLabel}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
