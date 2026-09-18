import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "회원가입",
  description: "동생참교육 MVP 계정 세션을 만드세요.",
};

export default function SignupPage() {
  return (
    <AuthShell description="간단히 준비하고 바로 말싸움에 입장하세요." eyebrow="NEW CHALLENGER" footerHref="/login" footerLabel="이미 계정이 있나요?" footerLinkLabel="로그인" title="참전 준비">
      <SignupForm />
    </AuthShell>
  );
}
