"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createLocalAccountSession,
  saveAuthSession,
} from "@/lib/auth/auth";

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSignup(formData: FormData) {
    setError(null);
    setIsSubmitting(true);

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

    if (!email.includes("@") || password.length < 6) {
      setError("이메일과 6자 이상의 비밀번호를 확인해주세요.");
      setIsSubmitting(false);
      return;
    }

    if (password !== passwordConfirm) {
      setError("비밀번호가 서로 다릅니다.");
      setIsSubmitting(false);
      return;
    }

    saveAuthSession(createLocalAccountSession({ email, password }));
    router.push("/intro");
  }

  return (
    <form action={handleSignup} className="space-y-4">
      <label className="block">
        <span className="mb-2 block text-sm font-bold text-[#33434c]">이메일</span>
        <input autoComplete="email" className="auth-input" disabled={isSubmitting} name="email" placeholder="name@example.com" required type="email" />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-bold text-[#33434c]">비밀번호</span>
        <input autoComplete="new-password" className="auth-input" disabled={isSubmitting} minLength={6} name="password" placeholder="6자 이상 입력" required type="password" />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-bold text-[#33434c]">비밀번호 확인</span>
        <input autoComplete="new-password" className="auth-input" disabled={isSubmitting} minLength={6} name="passwordConfirm" placeholder="한 번 더 입력" required type="password" />
      </label>

      {error ? (
        <p className="rounded-xl bg-[#fff0ed] px-3 py-2 text-sm font-semibold text-[#b44938]" role="alert">
          {error}
        </p>
      ) : null}

      <button className="auth-primary-button" disabled={isSubmitting} type="submit">
        {isSubmitting ? "계정 만드는 중..." : "회원가입"}
      </button>
      <p className="text-center text-xs font-medium leading-5 text-[#89979e]">
        MVP에서는 계정 정보가 현재 브라우저 세션에만 저장됩니다.
      </p>
    </form>
  );
}
