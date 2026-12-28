import type { Metadata } from "next";
import Link from "next/link";
import { OPERATOR } from "@/lib/operator";
import { LegalShell, Contact } from "../LegalShell";

export const metadata: Metadata = { title: `利用規約 ｜ ${OPERATOR.name}` };

export default function Terms() {
  return (
    <LegalShell title="利用規約"
      enSummary="By signing up you agree to these terms. One sign-up per person. Joining any project is optional. The thank-you gift is one Monster voucher per verified member, plus one for each invited friend who signs up and is verified; duplicate or fake sign-ups are not eligible. You can delete your data at any time. If we change these terms in an important way, we will tell you in advance. If the service ends, we will delete all member data.">
      <p>この利用規約（以下「本規約」）は、{OPERATOR.name}（以下「運営者」）が提供する協力メンバー登録と、それに関連するリサーチのご案内（以下「本サービス」）の利用条件を定めるものです。登録する方（以下「メンバー」）は、本規約と <Link href="/privacy">プライバシーポリシー</Link> に同意したうえでご利用ください。</p>

      <h2>第1条（本サービスの内容）</h2>
      <ol>
        <li>運営者は、メンバーの回答内容をもとに、学生の声を聞きたい企業のリサーチ（インタビュー、アンケート、商品のモニターなど。以下「案件」）をご案内します。</li>
        <li>案件への参加は毎回任意です。断っても不利益はありません。</li>
        <li>案件ごとの内容・日時・謝礼は、ご案内の際にお知らせします。</li>
      </ol>

      <h2>第2条（登録）</h2>
      <ol>
        <li>登録は1人1回までです。</li>
        <li>回答は、ご自身について正しい内容を入力してください。</li>
        <li>ニックネームには本名を使わないでください。</li>
        <li>登録時に発行する会員番号と受取コードは、ご自身で保管してください。受取コードは他の人に教えないでください。</li>
      </ol>

      <h2>第3条（登録のお礼と友達招待）</h2>
      <ol>
        <li>登録のお礼として、メンバー1人につきモンスターの引換券（LINEギフト等のeギフト）を1枚お送りします。運営者のLINEまたはInstagramに会員番号と受取コードを送っていただき、運営者が確認したあとにお送りします。</li>
        <li>メンバーの招待リンク（会員番号）から新しく登録した方が前項の確認を終えた場合、招待したメンバーに1人につき1枚を追加でお送りします。</li>
        <li>次の場合は、お礼の対象外とし、送付済みのお礼の返還をお願いすることがあります。二重登録、自分自身の招待、虚偽の回答、他人の会員番号・受取コードの使用、その他不正と運営者が判断した場合。</li>
        <li>引換券の商品が販売終了した場合など、やむを得ないときは同程度の価値のものに変更することがあります。</li>
      </ol>

      <h2>第4条（禁止事項）</h2>
      <p>メンバーは、次の行為をしてはいけません。</p>
      <ul>
        <li>二重登録、他人へのなりすまし、虚偽の回答</li>
        <li>他人の会員番号・受取コードを使うこと</li>
        <li>案件で知った企業の非公開の情報（未発表の商品など）を、許可なく他人に伝えたりSNSに載せたりすること</li>
        <li>運営者、企業、他のメンバーへの迷惑行為、誹謗中傷</li>
        <li>本サービスを営業・勧誘・宗教・政治活動などに使うこと</li>
        <li>その他、法令や公序良俗に反する行為</li>
      </ul>
      <p>違反があった場合、運営者は登録を取り消すことがあります。</p>

      <h2>第5条（退会とデータの削除）</h2>
      <ol>
        <li>メンバーは、いつでも退会できます。下のお問い合わせ先に「退会したい」とご連絡ください。</li>
        <li>退会のご連絡を受けたら、{OPERATOR.responseDays}日以内に登録情報を削除します。ただし、お礼の送付記録（日付・枚数）など、会計上必要な最小限の記録は、回答内容と切り離して保管することがあります。</li>
      </ol>

      <h2>第6条（サービスの変更・終了）</h2>
      <ol>
        <li>運営者は、本サービスの内容を変更し、または終了することがあります。</li>
        <li>本サービスを終了するときは、原則として30日前までに、運営者のLINE・Instagram・このページでお知らせします。</li>
        <li>本サービスを終了したときは、メンバーの登録情報をすべて削除します。事業を他の者に引き継ぐ場合は、事前にお知らせし、同意いただいたメンバーの情報だけを引き継ぎます。</li>
      </ol>

      <h2>第7条（責任の範囲）</h2>
      <ol>
        <li>運営者は、案件の内容や企業とのやり取りについて、誠実に対応します。トラブルが起きたときは、下のお問い合わせ先にご連絡ください。運営者が間に入って対応します。</li>
        <li>運営者は、運営者の故意または重大な過失による場合を除き、本サービスの利用によってメンバーに生じた損害について責任を負いません。</li>
      </ol>

      <h2>第8条（規約の変更）</h2>
      <ol>
        <li>運営者は、必要に応じて本規約を変更することがあります。</li>
        <li>メンバーに不利益となる変更や重要な変更をするときは、変更の内容と時期を、事前にこのページと運営者のLINE・Instagramでお知らせします。</li>
        <li>変更後の内容に同意できない場合は、第5条により退会できます。</li>
      </ol>

      <h2>第9条（準拠法・管轄）</h2>
      <p>本規約は日本の法律に従って解釈します。本サービスに関して紛争が起きたときは、京都地方裁判所を第一審の専属的合意管轄裁判所とします。</p>

      <h2>お問い合わせ</h2>
      <Contact />

      <p className="note legal-date">制定：{OPERATOR.enacted}　／　最終改定：{OPERATOR.updated}</p>
    </LegalShell>
  );
}
