import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "로그인",
  description: "동생참교육에 로그인하거나 Guest로 바로 시작하세요.",
};

export default function LoginPage() {
  return (
    <AuthShell description="로그인하고 오늘의 말싸움을 시작하세요." eyebrow="WELCOME BACK" footerHref="/signup" footerLabel="처음 오셨나요?" footerLinkLabel="회원가입" title="다시 왔네?">
      <LoginForm />
    </AuthShell>
  );
}
