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
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#ffda5c] text-xl font-black text-[#252a2d]">
                동
              </span>
              <div>
                <p className="text-xs font-black tracking-[0.2em] text-[#536873]">
                  SIBLING BATTLE
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#26343c]">
                  동생참교육
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="mb-3 w-fit rounded-2xl rounded-bl-md bg-white px-4 py-3 text-sm font-semibold text-[#28353d] shadow-sm">
                또 게임함? 공부한다며 ㅋㅋ
              </div>
              <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-[#ffda5c] px-4 py-3 text-sm font-semibold text-[#252a2d] shadow-sm">
                너는 공부 안 하는데 게임도 못하잖아
              </div>
              <p className="mt-8 max-w-sm text-4xl font-black leading-[1.18] tracking-[-0.055em] text-[#23323a]">
                오늘도 동생이
                <br />
                먼저 시비를 걸었다.
              </p>
              <p className="mt-4 text-sm font-medium leading-6 text-[#536a76]">
                정해진 답은 없습니다.
                <br />끝까지 센스 있게 받아치세요.
              </p>
            </div>
          </div>

          <div className="flex min-h-[650px] min-w-0 flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
            <div className="mb-9 md:hidden">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-[#ffda5c] text-lg font-black text-[#252a2d]">
                동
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
