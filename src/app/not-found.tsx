import Link from "next/link";
export default function NotFound() {
  return (
    <main className="secondary">
      <h1>길을 잃으셨나요?</h1>
      <Link href="/">대장간으로 돌아가기</Link>
    </main>
  );
}
