// 利用規約・プライバシーポリシー・運営者情報で共通の枠
import Link from "next/link";
import { OPERATOR } from "@/lib/operator";

export function LegalShell({ title, children, enSummary }: { title: string; children: React.ReactNode; enSummary?: string }) {
  return (
    <>
      <div className="top"><div className="wrap">
        <div className="eyebrow">STUDENT VOICE RESEARCH</div>
        <h1>{title}</h1>
        <p>{OPERATOR.name}</p>
      </div></div>
      <main className="wrap legal" style={{ paddingBottom: 48 }}>
        {enSummary && <div className="card en-sum"><b>English summary</b><p>{enSummary}</p></div>}
        <div className="card">{children}</div>
        <LegalLinks />
      </main>
    </>
  );
}

export function LegalLinks() {
  return (
    <nav className="legal-links">
      <Link href="/">登録フォーム</Link>
      <Link href="/about">運営者情報</Link>
      <Link href="/terms">利用規約</Link>
      <Link href="/privacy">プライバシーポリシー</Link>
    </nav>
  );
}

export function Contact() {
  return (
    <ul>
      <li>メール：<a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a></li>
      <li>LINE：<a href={OPERATOR.lineUrl} target="_blank" rel="noopener">運営のLINE（友だち追加）</a></li>
      <li>Instagram：<a href={`https://www.instagram.com/${OPERATOR.instagram}/`} target="_blank" rel="noopener">@{OPERATOR.instagram}</a></li>
    </ul>
  );
}
