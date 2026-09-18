"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  createGuestSession,
  createLocalAccountSession,
  readAuthSession,
  saveAuthSession,
} from "@/lib/auth/auth";

export function LoginForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (readAuthSession()) router.replace("/intro");
  }, [router]);

  function finishLogin(session: ReturnType<typeof createGuestSession>) {
    saveAuthSession(session);
    router.push("/intro");
  }

  function handleAccountLogin(formData: FormData) {
    setError(null);
    setIsSubmitting(true);

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    if (!email.includes("@") || password.length < 6) {
      setError("이메일과 6자 이상의 비밀번호를 확인해주세요.");
      setIsSubmitting(false);
      return;
    }

    finishLogin(createLocalAccountSession({ email, password }));
  }

  function handleGuestLogin() {
    setError(null);
    setIsSubmitting(true);
    finishLogin(createGuestSession());
  }

  return (
    <div>
      <form action={handleAccountLogin} className="space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-[#33434c]">
            이메일
          </span>
          <input
            autoComplete="email"
            className="auth-input"
            disabled={isSubmitting}
            name="email"
            placeholder="name@example.com"
            required
            type="email"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-[#33434c]">
            비밀번호
          </span>
          <input
            autoComplete="current-password"
            className="auth-input"
            disabled={isSubmitting}
            minLength={6}
            name="password"
            placeholder="6자 이상 입력"
            required
            type="password"
          />
        </label>

        {error ? (
          <p className="rounded-xl bg-[#fff0ed] px-3 py-2 text-sm font-semibold text-[#b44938]" role="alert">
            {error}
          </p>
        ) : null}

        <button className="auth-primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? "입장 중..." : "로그인"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs font-bold text-[#96a3aa]">
        <span className="h-px flex-1 bg-[#e1e7ea]" />
        또는
        <span className="h-px flex-1 bg-[#e1e7ea]" />
      </div>

      <button
        className="auth-secondary-button"
        disabled={isSubmitting}
        onClick={handleGuestLogin}
        type="button"
      >
        <span aria-hidden className="text-lg">⚡</span>
        Guest Login
      </button>
      <p className="mt-3 text-center text-xs font-medium text-[#89979e]">
        가입 없이 바로 시작해요. 기록은 브라우저를 닫으면 사라집니다.
      </p>
    </div>
  );
}
