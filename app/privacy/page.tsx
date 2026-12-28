import type { Metadata } from "next";
import Link from "next/link";
import { OPERATOR } from "@/lib/operator";
import { LegalShell, Contact } from "../LegalShell";

export const metadata: Metadata = { title: `プライバシーポリシー ｜ ${OPERATOR.name}` };

export default function Privacy() {
  return (
    <LegalShell title="プライバシーポリシー"
      enSummary="We collect your survey answers (no real name, no address beyond prefecture, no phone number). Only the operators can see them. Companies only receive anonymous totals, never anything that identifies you. We keep data for up to 2 years after your last update and delete it immediately if you ask or if the service ends. We use Supabase, Vercel and similar services to store and run the service. Contact us any time to see, correct or delete your data.">
      <p>{OPERATOR.name}（以下「運営者」）は、協力メンバー登録で預かる個人情報を、次のとおり取り扱います。</p>

      <h2>1. 取得する情報</h2>
      <ul>
        <li><b>フォームの回答</b>：ニックネーム、性別、都道府県（市区町村以下は取得しません）、大学名、学年、文系／理系、学部・専攻、留学生かどうか、国籍・出身、就活・進路、最近の行動、暮らし・お金（範囲のみ）、スマホ・SNS、タグ、インタビューへの参加方法・時間帯、招待者</li>
        <li><b>任意で書かれた内容</b>：「特に注目してほしい特徴」。健康や障害などに関する内容（要配慮個人情報）が書かれた場合も、本人の同意のもとで取得し、下の目的にだけ使います。</li>
        <li><b>連絡のための情報</b>：会員番号・受取コードをDMで送っていただいたときの、LINEの表示名・InstagramのID</li>
        <li><b>不正防止のための情報</b>：端末ごとのランダムなID、回線（IPアドレス）を元に戻せない形に変換した値、回答にかかった時間</li>
        <li><b>インタビューの記録</b>：案件に参加した場合の会話の要点（参加する前に、記録することをお伝えします）</li>
      </ul>
      <p>本名、住所（都道府県より細かいもの）、電話番号、メールアドレス、口座番号は、このフォームでは取得しません。</p>

      <h2>2. 利用目的</h2>
      <ol>
        <li>あなたに合う案件を選び、ご案内するため</li>
        <li>「この属性の学生が何人いるか」といった、個人が特定できない形の集計を作るため</li>
        <li>登録のお礼・謝礼をお送りするため</li>
        <li>二重登録などの不正を防ぐため</li>
        <li>本サービスを改善するため</li>
      </ol>
      <p>これ以外の目的で使う場合は、あらかじめご本人の同意をいただきます。</p>

      <h2>3. 企業など第三者への提供</h2>
      <ol>
        <li>企業にお渡しするのは、個人が特定できない形の集計だけです。ニックネーム、連絡先、会員番号など、あなたが誰か分かる情報を企業に渡すことはありません。</li>
        <li>案件のために、あなたの回答の一部を企業に伝える必要がある場合は、その都度、内容と相手先をお伝えし、同意をいただいてからにします。</li>
        <li>法令にもとづいて求められた場合を除き、ご本人の同意なく第三者に提供することはありません。個人情報を販売することもありません。</li>
      </ol>

      <h2>4. 外部サービスの利用</h2>
      <p>本サービスの運営のため、次のサービスにデータの保管や処理を任せています。これらのサービスのサーバーは海外にある場合があります。</p>
      <ul>
        <li>Supabase（データベース・ファイルの保管）</li>
        <li>Vercel（ウェブサイトの公開）</li>
        <li>Resend（運営者への新規登録のお知らせメール。ニックネームのみ）</li>
        <li>Google Gemini（インタビューの記録の整理。運営者が使う場合のみ）</li>
      </ul>

      <h2>5. 安全管理</h2>
      <ul>
        <li>登録情報を見られるのは運営メンバーだけです。管理画面はパスワードで保護しています。</li>
        <li>データベースは、ウェブサイトのサーバーからしか読み書きできない設定にしています。</li>
        <li>通信は暗号化（HTTPS）しています。</li>
        <li>運営者から連絡するのは、<Link href="/about">運営者情報</Link>に載せたLINE・Instagram・メールからだけです。運営者が、お金・パスワード・口座番号・住所・本名を求めることはありません。</li>
      </ul>

      <h2>6. 保存期間と削除</h2>
      <ol>
        <li>登録情報は、{OPERATOR.retention}保存し、その後削除します。</li>
        <li>退会・削除のご依頼を受けたときは、{OPERATOR.responseDays}日以内に削除します。</li>
        <li>本サービスを終了するときは、すべての登録情報を削除します。事業を引き継ぐ場合は、事前にお知らせし、同意いただいた方の情報だけを引き継ぎます。</li>
        <li>お礼の送付記録（日付・枚数）など、会計上必要な最小限の記録は、回答内容と切り離して保管することがあります。</li>
      </ol>

      <h2>7. 開示・訂正・削除・利用停止のご依頼</h2>
      <p>ご自身の登録情報の確認・訂正・削除・利用停止は、いつでも下のお問い合わせ先にご依頼ください。なりすましを防ぐため、会員番号と受取コードで本人確認をしたうえで、{OPERATOR.responseDays}日以内に対応します。</p>

      <h2>8. 端末に保存する情報</h2>
      <p>このフォームは、あなたのスマホやパソコンのブラウザに、会員番号・受取コード・表示言語・端末ごとのランダムなIDを保存します。会員番号の再表示や二重登録の防止に使います。広告やアクセス解析のためのCookieは使っていません。</p>

      <h2>9. このポリシーの変更</h2>
      <p>このポリシーを変更するときは、このページで新しい内容をお知らせします。利用目的を広げるなど重要な変更をするときは、事前に運営者のLINE・Instagramでもお知らせし、必要な場合は改めて同意をいただきます。</p>

      <h2>10. お問い合わせ窓口</h2>
      <p>{OPERATOR.name}　{OPERATOR.representative ? `代表 ${OPERATOR.representative}` : ""}</p>
      <Contact />

      <p className="note legal-date">制定：{OPERATOR.enacted}　／　最終改定：{OPERATOR.updated}</p>
    </LegalShell>
  );
}
