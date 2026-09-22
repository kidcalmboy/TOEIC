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
        <section className="auth-panel grid min-w-0 w-full max-w-full overflow-hidden md:grid-cols-[1.08fr_0.92fr]">
          <div className="auth-scene relative hidden min-h-[650px] overflow-hidden p-12 md:flex md:flex-col md:justify-between">
            <div aria-hidden className="auth-scanline" />

            <div className="relative flex items-center gap-3">
              <span className="auth-case-mark flex size-12 items-center justify-center text-sm font-black text-white">
                01
              </span>
              <div>
                <p className="text-xs font-black tracking-[0.24em] text-white/45">
                  BEHAVIORAL UNIT
                </p>
                <p className="mt-0.5 text-sm font-bold text-white/85">
                  INTERROGATION ARCHIVE
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="auth-transcript mb-3 w-fit px-4 py-3 text-sm font-semibold">
                “제시카의 실종과 저는 무관합니다.”
              </div>
              <div className="auth-transcript auth-transcript-player ml-auto w-fit px-4 py-3 text-sm font-semibold">
                “그런데 현장 타이어 무늬는 일치합니다.”
              </div>
              <p className="mt-9 max-w-md text-4xl font-black leading-[1.18] tracking-[-0.055em] text-white">
                사람은 침묵해도
                <br />
                행동은 대답한다.
              </p>
              <p className="mt-4 text-sm font-medium leading-6 text-white/52">
                진술의 틈과 행동의 변화를 읽으세요.
                <br />당신의 질문이 사건의 결말을 결정합니다.
              </p>
            </div>
          </div>

          <div className="auth-form-panel flex min-h-[650px] min-w-0 flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
            <div className="mb-9 md:hidden">
              <span className="auth-case-mark flex size-11 items-center justify-center text-xs font-black text-white">
                01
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
              className="font-extrabold text-[#7d282d] underline decoration-[#b78b7d] underline-offset-4 transition hover:text-black"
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
