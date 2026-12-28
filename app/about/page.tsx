import type { Metadata } from "next";
import { OPERATOR } from "@/lib/operator";
import { LegalShell, Contact } from "../LegalShell";

export const metadata: Metadata = { title: `運営者情報 ｜ ${OPERATOR.name}` };

function Table({ rows }: { rows: [string, React.ReactNode][] }) {
  return <table className="info-tbl"><tbody>{rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>;
}
const Site = () => <a href={OPERATOR.businessSite} target="_blank" rel="noopener">{OPERATOR.businessSite}</a>;

const Ja = (
  <>
    <Table rows={[
      ["サービス名・屋号", OPERATOR.name],
      ["事業内容", "企業が学生向けの商品・サービスを作る前に、大学生の声を聞くリサーチ（アンケート・インタビュー）の企画と、協力してくれる学生とのマッチング"],
      ["代表者", OPERATOR.representative || "お問い合わせいただければお知らせします"],
      ["運営メンバー", OPERATOR.members],
      ["事業形態", OPERATOR.businessType],
      ["所在地", OPERATOR.location],
      ["開始", OPERATOR.founded],
      ["企業向けページ", <Site key="s" />],
    ]} />
    <h2>お問い合わせ</h2>
    <Contact lang="ja" />
    <p className="note">登録内容の確認・変更・削除のご依頼も、上のどれからでも受け付けています。</p>
    <h2>安心してご利用いただくために</h2>
    <ul>
      <li>登録された情報を見られるのは、運営メンバーだけです。管理画面はパスワードで保護しています。</li>
      <li>企業にお渡しするのは「〇〇大学の3年生が何人」といった、個人が特定できない形の集計だけです。ニックネームや連絡先を企業に渡すことはありません。</li>
      <li><b>運営から連絡するのは、上に載せたLINE・Instagram・メールからだけです。</b>それ以外のアカウントから「学生の声リサーチ」を名乗る連絡が来ても、応じないでください。</li>
      <li>運営が、お金の支払い・パスワード・口座番号・住所・本名を求めることはありません。求められたら、それは運営ではありません。</li>
      <li>不審な連絡を受けたときは、上のお問い合わせ先までお知らせください。</li>
    </ul>
  </>
);

const En = (
  <>
    <Table rows={[
      ["Service name", "Student Voice Research (学生の声リサーチ)"],
      ["What we do", "We plan research (surveys and interviews) for companies that want to hear from university students before building products for them, and match them with students who want to take part."],
      ["Representative", OPERATOR.representative || "Available on request"],
      ["Team", "3 members (Doshisha University students)"],
      ["Business type", "Sole proprietorship (registered with the tax office)"],
      ["Location", "Kyoto, Japan"],
      ["Started", "December 2026"],
      ["Page for companies", <Site key="s" />],
    ]} />
    <h2>Contact</h2>
    <Contact lang="en" />
    <p className="note">You can also ask us to check, change or delete your data through any of these.</p>
    <h2>Your safety</h2>
    <ul>
      <li>Only our team members can see your data. The admin screen is password-protected.</li>
      <li>Companies only receive anonymous totals, such as "how many 3rd-year students at X university". We never give them your nickname or contact details.</li>
      <li><b>We only contact you from the LINE, Instagram and email accounts listed above.</b> If any other account claims to be Student Voice Research, please don't respond.</li>
      <li>We will never ask you for money, passwords, bank account numbers, your address or your real name. Anyone who does is not us.</li>
      <li>If you receive a suspicious message, please let us know using the contacts above.</li>
    </ul>
  </>
);

export default function About() {
  return (
    <LegalShell title={{ ja: "運営者情報", en: "About us" }} ja={Ja} en={En}
      enSummary="Student Voice Research is a sole proprietorship (registered with the tax office) run by Doshisha University students in Kyoto. Only our team can see your data, we contact you only from the accounts listed below, and we never ask for money, passwords or bank details." />
  );
}
