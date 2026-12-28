import type { Metadata } from "next";
import { OPERATOR } from "@/lib/operator";
import { LegalShell, Contact } from "../LegalShell";

export const metadata: Metadata = { title: `プライバシーポリシー ｜ ${OPERATOR.name}` };

// 日本語版（こちらが正式）
const Ja = (
  <>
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
        <li>運営者から連絡するのは、<a href="/about?lang=ja">運営者情報</a>に載せたLINE・Instagram・メールからだけです。運営者が、お金・パスワード・口座番号・住所・本名を求めることはありません。</li>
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
      <p>このフォームは、あなたのスマホやパソコンのブラウザに、会員番号・受取コード・表示言語・端末ごとのランダムなID・入力途中の回答を保存します。会員番号の再表示、規約などを読んでいる間の入力内容の保持、二重登録の防止に使います。広告やアクセス解析のためのCookieは使っていません。</p>

      <h2>9. このポリシーの変更</h2>
      <p>このポリシーを変更するときは、このページで新しい内容をお知らせします。利用目的を広げるなど重要な変更をするときは、事前に運営者のLINE・Instagramでもお知らせし、必要な場合は改めて同意をいただきます。</p>

      <h2>10. お問い合わせ窓口</h2>
      <p>{OPERATOR.name}　{OPERATOR.representative ? `代表 ${OPERATOR.representative}` : ""}</p>
      <Contact lang="ja" />

      
  </>
);

// 英語版
const En = (
  <>
      <p>Student Voice Research ("we") handles the personal information you provide when signing up as follows.</p>

      <h2>1. Information we collect</h2>
      <ul>
        <li><b>Your survey answers</b>: nickname, gender, prefecture (nothing more detailed), university, year, field of study, faculty/major, whether you are an international student, nationality, career plans, recent activities, lifestyle and money (ranges only), phone and social media, tags, how and when you can join interviews, and who invited you</li>
        <li><b>Optional text</b>: "What makes you stand out". If you write about health, disability or similar sensitive matters, we collect it with your consent and use it only for the purposes below.</li>
        <li><b>Contact information</b>: your LINE display name or Instagram username when you send us your member number and claim code by DM</li>
        <li><b>Fraud prevention</b>: a random ID for your device, an irreversible conversion of your connection (IP address), and how long you took to answer</li>
        <li><b>Interview records</b>: key points of the conversation if you join a Project (we tell you before recording)</li>
      </ul>
      <p>This form does not collect your real name, address (beyond prefecture), phone number, email address or bank account number.</p>

      <h2>2. How we use it</h2>
      <ol>
        <li>To choose and invite you to suitable Projects</li>
        <li>To make anonymous totals, such as "how many students have certain attributes"</li>
        <li>To send your thank-you gift and rewards</li>
        <li>To prevent fraud such as duplicate sign-ups</li>
        <li>To improve the Service</li>
      </ol>
      <p>We will ask for your consent before using it for any other purpose.</p>

      <h2>3. Sharing with companies and other third parties</h2>
      <ol>
        <li>Companies only receive anonymous totals. We never give them your nickname, contact details, member number or anything else that identifies you.</li>
        <li>If part of your answers needs to be shared with a company for a Project, we will tell you what and with whom each time, and share it only with your consent.</li>
        <li>We never share your information with third parties without your consent, except when required by law. We never sell personal information.</li>
      </ol>

      <h2>4. Services we use</h2>
      <p>We use the following services to store and process data. Their servers may be located outside Japan.</p>
      <ul>
        <li>Supabase (database and file storage)</li>
        <li>Vercel (website hosting)</li>
        <li>Resend (emails notifying us of new sign-ups; nickname only)</li>
        <li>Google Gemini (organizing interview notes, used only by the operator)</li>
      </ul>

      <h2>5. Security</h2>
      <ul>
        <li>Only our team members can see your data. The admin screen is password-protected.</li>
        <li>The database can only be read or written through our website's server.</li>
        <li>All communication is encrypted (HTTPS).</li>
        <li>We only contact you from the LINE, Instagram and email accounts listed on <a href="/about?lang=en">About us</a>. We never ask for money, passwords, bank account numbers, your address or your real name.</li>
      </ul>

      <h2>6. How long we keep it, and deletion</h2>
      <ol>
        <li>We keep your data for 2 years after your last sign-up or update, then delete it.</li>
        <li>If you ask us to delete your data or leave, we delete it within {OPERATOR.responseDays} days.</li>
        <li>If the Service ends, we delete all member data. If the business is handed over, we will tell you in advance and transfer only the data of members who agree.</li>
        <li>We may keep minimal records needed for accounting (such as the date and number of gifts sent), separated from your answers.</li>
      </ol>

      <h2>7. Seeing, correcting, deleting or stopping use of your data</h2>
      <p>You can ask us at any time to show, correct, delete or stop using your data. To prevent impersonation, we confirm your identity with your member number and claim code, then respond within {OPERATOR.responseDays} days.</p>

      <h2>8. Information stored on your device</h2>
      <p>This form stores your member number, claim code, language setting, a random device ID and your unfinished answers in your browser. We use them to show your member number again, keep your answers while you read other pages, and prevent duplicate sign-ups. We do not use cookies for advertising or analytics.</p>

      <h2>9. Changes to this policy</h2>
      <p>If we change this policy, we will post the new version on this page. For important changes, such as using your data for new purposes, we will also tell you in advance via our LINE and Instagram, and ask for your consent again where needed.</p>

      <h2>10. Contact</h2>
      <p>Student Voice Research{OPERATOR.representative ? ` — Representative: ${OPERATOR.representative}` : ""}</p>
      <Contact lang="en" />
  </>
);

export default function Privacy() {
  return (
    <LegalShell title={{ ja: "プライバシーポリシー", en: "Privacy Policy" }} ja={Ja} en={En} dated
      enSummary="We collect your survey answers (no real name, no address beyond prefecture, no phone number). Only the operators can see them. Companies only receive anonymous totals, never anything that identifies you. We keep data for up to 2 years after your last update and delete it immediately if you ask or if the service ends. We use Supabase, Vercel and similar services to store and run the service. Contact us any time to see, correct or delete your data." />
  );
}
