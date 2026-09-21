import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "회원가입",
  description: "AI 심문 게임의 수사관 세션을 만드세요.",
};

export default function SignupPage() {
  return (
    <AuthShell description="간단히 등록하고 첫 반대신문을 시작하세요." eyebrow="NEW COUNSEL" footerHref="/login" footerLabel="이미 계정이 있나요?" footerLinkLabel="로그인" title="변호인 등록">
      <SignupForm />
    </AuthShell>
  );
}
