import type { Metadata } from "next";
import Link from "next/link";
import { OPERATOR } from "@/lib/operator";
import { LegalShell, Contact } from "../LegalShell";

export const metadata: Metadata = { title: `運営者情報 ｜ ${OPERATOR.name}` };

export default function About() {
  const rows: [string, React.ReactNode][] = [
    ["サービス名・屋号", OPERATOR.name],
    ["事業内容", "企業が学生向けの商品・サービスを作る前に、大学生の声を聞くリサーチ（アンケート・インタビュー）の企画と、協力してくれる学生とのマッチング"],
    ["代表者", OPERATOR.representative || "お問い合わせいただければお知らせします"],
    ["運営メンバー", OPERATOR.members],
    ["事業形態", OPERATOR.businessType],
    ["所在地", OPERATOR.location],
    ["開始", OPERATOR.founded],
    ["企業向けページ", <a key="s" href={OPERATOR.businessSite} target="_blank" rel="noopener">{OPERATOR.businessSite}</a>],
  ];
  return (
    <LegalShell title="運営者情報"
      enSummary="Student Voice Research is a sole proprietorship (registered with the tax office) run by Doshisha University students in Kyoto. We connect students with companies that want to hear from them. Only the operators can see your data, we contact you only from the accounts listed below, and we never ask for money, passwords or bank details.">
      <table className="info-tbl"><tbody>
        {rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
      </tbody></table>

      <h2>お問い合わせ</h2>
      <Contact />
      <p className="note">登録内容の確認・変更・削除のご依頼も、上のどれからでも受け付けています。</p>

      <h2>安心してご利用いただくために</h2>
      <ul>
        <li>登録された情報を見られるのは、運営メンバーだけです。管理画面はパスワードで保護しています。</li>
        <li>企業にお渡しするのは「〇〇大学の3年生が何人」といった、個人が特定できない形の集計だけです。ニックネームや連絡先を企業に渡すことはありません。</li>
        <li><b>運営から連絡するのは、上に載せたLINE・Instagram・メールからだけです。</b>それ以外のアカウントから「学生の声リサーチ」を名乗る連絡が来ても、応じないでください。</li>
        <li>運営が、お金の支払い・パスワード・口座番号・住所・本名を求めることはありません。求められたら、それは運営ではありません。</li>
        <li>不審な連絡を受けたときは、上のお問い合わせ先までお知らせください。</li>
      </ul>
      <p className="note">詳しくは <Link href="/terms">利用規約</Link> と <Link href="/privacy">プライバシーポリシー</Link> をご覧ください。</p>
    </LegalShell>
  );
}
