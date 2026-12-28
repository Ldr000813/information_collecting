"use client";
import { useEffect, useRef, useState } from "react";
import {
  GENDERS, PREFECTURES, GRADES, FIELD_TYPES,
  GRAD_YEARS, CAREER_PLANS, INDUSTRIES, INTERN_COUNTS, JOB_SOURCES, RECENT_ACTIONS,
  HOUSING, BUDGETS, PT_FREQS, PAYMENTS, SUBSCRIPTIONS, PHONES, SNS_LIST, PARTICIPATION, TIME_SLOTS,
  PLANS_TO_BUY, SPENDING, SPENDING_MAX, PAINS, BUY_INFO_SOURCES,
  missingRequired, looksLikeRealName, REAL_NAME_MSG, TAG_GROUPS, TAGS_MIN, TAGS_MAX, HIGHLIGHTS_MIN, HIGHLIGHTS_MAX, splitKeywords,
} from "@/lib/fields";
import { Lang, MISS_EN, optLabel } from "@/lib/i18n";
import Intro from "./Intro";
import LangSwitch from "./LangSwitch";

type F = Record<string, any>;
const INIT: F = {
  nickname: "", age_group: "", gender: "", prefecture: "", university: "", grade: "", field_type: "", faculty: "",
  nationality: "", languages: [], is_international: null,
  grad_year: "", career_plan: "", target_industries: [], intern_count: "", job_info_sources: [], recent_actions: [],
  housing: "", monthly_budget: "", part_time_freq: "", payment_methods: [], subscriptions: [],
  phone_os: "", main_sns: "", participation: [], time_slots: [], plans_to_buy: [], spending_top: [], pain_points: [], buy_info_sources: [], tags: [], highlights: [],
  referral: "", website: "",
};

// 選ぶと他の選択が外れる「なし」系の選択肢
const EXCLUSIVE = ["当てはまるものはない", "なし", "まだ集めていない", "まだ決めていない", "特になし", "特に調べない"];

// 招待リンクは常に本番URLで作る（デプロイごとに変わるURLで開いた人のリンクが古くならないように）
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://information-collecting.vercel.app";
const SAVED_KEY = "panel_registered";
const DRAFT_KEY = "panel_draft"; // 入力途中の下書き // この端末で登録した会員番号・受取コード
// 端末ごとのランダムなID（同じ端末からの二重登録を防ぐ）
function deviceId(): string {
  try {
    let id = localStorage.getItem("panel_device");
    if (!id) { id = (crypto as any).randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`; localStorage.setItem("panel_device", id); }
    return id;
  } catch { return ""; }
}
const LINE_URL = "https://line.me/ti/p/MqfN3_vWWK"; // QRコードの友だち追加URL（年齢確認なしで誰でも追加できる）
const IG_URL = "https://www.instagram.com/li1024billion/";
const IG_DM_URL = "https://ig.me/m/li1024billion"; // InstagramのDM画面を直接開く
const MAIL = "liderun26@gmail.com";

// ───────── 画面の文言（日本語／英語） ─────────
const T = {
  ja: {
    title: <>学生の声リサーチ<br />協力メンバー登録</>,
    lead: "企業が学生向けのサービスや商品を作る前に、大学生の本音を聞くリサーチを行っています。",
    time: "回答時間", min: "5分", rewardWord: "お礼", gift: "モンスター1本", giftSub: "LINEギフトの引換券",
    hero: <>回答すると<b>モンスターの引換券（LINEギフト）を1枚</b>。招待した友達が回答してくれたら、<b>1人につきもう1枚</b>。</>,
    loading: "読み込み中…",
    closedH: "現在、募集を締め切っています",
    closedP: "申し訳ありません。協力メンバーの登録が予定の人数に達したため、ただいま募集を締め切っています。",
    closedN: "募集を再開するときは、あらためてお知らせします。ご関心をお寄せいただき、ありがとうございました。",
    aboutH: "このアンケートについて",
    aboutLead: <>回答をもとに、<b>あなたの声を必要としている企業</b>をご紹介します。企業との<b>30分のオンラインインタビュー</b>に参加すると、<b>謝礼2,000円以上</b>をお支払いします。</>,
    exH: "たとえば、こんな案件",
    ex: [["スポーツ好き", "スポーツメーカーから「練習で困っていること」のインタビュー／新しく開発した商品のモニター"], ["コスメ好き", "化粧品ブランドの新商品を試して感想を話す"], ["就活中", "就活サービスの使いにくいところを聞かせてほしい"]],
    flowH: "今後の流れ",
    flow: [["このアンケートに回答", "約5分・お礼にモンスター引換券1枚"], ["あなたに合う案件をLINE・Instagramでご案内", "回答内容に合う企業の案件だけをお送りします"], ["30分のオンラインインタビュー", "謝礼 2,000円以上／案件ごとに金額をお知らせします"]],
    flowNote: "案件への参加は毎回自由です。興味のあるものだけ参加してください。",
    req: "必須", opt: "任意", multi: "複数OK",
    piTitle: "個人情報エリア",
    piNote: "ここはあなた個人に関わる情報です。企業に渡すことはなく、「〇〇大学の3年生が何人」といった集計にだけ使います。性別は「回答しない」も選べます。",
    s1: "1. 基本", nickname: "ニックネーム", nickHint: "本名は入力しないでください", nickPh: "例：たろう、Taro、ラーメン好き",
    nickNote: "本名・フルネームはNGです。", realName: REAL_NAME_MSG,
    gender: "性別", pref: "住んでいる都道府県", prefHint: "市区町村より細かい住所は聞きません", select: "選択してください",
    s2: "2. 学校", univ: "大学名", univPh: "例：同志社大学", grade: "学年", field: "文系／理系", faculty: "学部・専攻", facultyPh: "例：理工学部 情報系",
    intl: "留学生ですか？", yes: "はい", no: "いいえ", nat: "国籍・出身", natPh: "例：日本、中国、ベトナム",
    s3: "3. 就活・進路", gradYear: "卒業予定", plan: "卒業後の予定", industries: "志望業界", upTo3: "3つまで",
    intern: "これまでにインターンに参加した社数", sources: "就活の情報をどこで集めていますか",
    s4: "4. この3か月でしたこと", allThat: "当てはまるものをすべて",
    s5: "5. あなたを表すタグ", tagNote: (min: number, max: number) => <>当てはまるものを<b>{min}つ以上</b>選んでください（{max}個まで）。好きなことが近い調査をご案内しやすくなります。</>,
    tagCount: (n: number, left: number, full: boolean) => `${n}個 選択中${left > 0 ? `　あと${left}個` : full ? "（上限です）" : ""}`,
    s6: "6. インタビューへの参加のしかた",
    s6Note: <>企業との<b>30分インタビュー（謝礼2,000円以上）</b>をご案内するときに、あなたが参加しやすい方法と時間帯の案件を選ぶために使います。ここで選んでも、参加が決まるわけではありません。</>,
    how: "インタビューに参加できる方法", when: "インタビューに参加しやすい時間帯",
    s7: "7. 暮らしとスマホ", s7Note: "あなたに合う調査をお声がけするために使います。金額は範囲だけで、細かくは聞きません。答えたくない場合は「答えたくない」を選べます。",
    life: "暮らしとお金", housing: "住まい", budget: "月に自由に使えるお金", pt: "アルバイトの頻度", pay: "よく使う支払い方法", subs: "毎月お金を払っているサブスク",
    phoneSns: "スマホとSNS", phone: "スマホ", sns: "一番長く使うSNS",
    s8m: "8. お金と買い物・困りごと", s8mNote: "企業が「どんな学生に話を聞くか」を決めるときに一番使う情報です。直感で選んでOKです。",
    plans: "3か月以内に買う・始める予定のもの", spend: "お金の使い道トップ3", upToN: (n: number) => `${n}つまで`,
    pains: "最近「不便・不満」を感じたこと", buyInfo: "何かを買う前に、情報を集める場所",
    s8: "9. 特に注目してほしいあなたの特徴",
    s8Note: (min: number, max: number) => <>今後の調査で優先してお声がけできるよう、あなたならではの特徴をキーワードで<b>{min}つ以上</b>書いてください（「、」で区切る・{max}個まで）。</>,
    keywords: "キーワード", hlPh: "例：オーストラリア留学1年、ラグビー全国優勝、車いすユーザー、学生起業、YouTube登録者1万人",
    hlCount: (n: number) => `${n}個`,
    hlSafe: "健康や障害など、書きたくないことは書かなくて大丈夫です。書いた内容は調査のご案内のためだけに使い、あなたの同意なく企業に伝えることはありません。",

    invH: "招待してくれた人（任意）",
    invNote: "友達から招待されて回答した人は、招待してくれた人の会員番号（SVから始まる番号）かニックネームを入力してください。招待リンクから開いた場合は自動で入ります。",
    invPh: "例：SV0012／たろう",
    invShare: "登録後に、あなた専用の招待リンクが表示されます。リンクをシェアして友達が回答してくれたら、1人につきモンスター引換券をもう1枚お送りします。",
    privacy: "情報の取り扱い", useOnly: "いただいた情報は、次のことにだけ使います。",
    uses: ["条件に合う調査があるときに、あなたに合うかを判断するため", "「この属性の学生が何人いるか」といった人数の集計（個人が分からない形）", "「特に注目してほしい特徴」に書いた内容（健康・障害などを含む場合も）を、調査のご案内に使うこと"],
    privacyMore: `このフォームでは名前や連絡先を聞きません。ニックネームなど、あなたが誰か分かる情報を企業に渡すことはありません。調査への参加は毎回自由で、断っても問題ありません。登録内容の変更・削除は、いつでも運営（LINE・Instagram または ${MAIL}）にご連絡ください。`,
    agree: <>利用規約とプライバシーポリシーを確認し、同意して登録します</>,
    legalLead: "登録する前に、必ずお読みください。", terms: "利用規約", privacyPolicy: "プライバシーポリシー", about: "運営者情報", newTab: "（入力した内容は消えません）",
    sending: "送信中…", submit: "登録してモンスター引換券を受け取る",
    errMissing: (k: string) => `「${k}」を入力してください`, errConsent: "内容を確認して、同意にチェックしてください",
    errFail: "登録に失敗しました。時間をおいてもう一度お試しください。",
    // 登録後
    thanks: "登録ありがとうございます！", thanksSub: "条件に合う調査があったときに、運営のLINEまたはInstagramからご案内します。",
    already: "登録済みです", alreadySub: "この端末からはすでに登録されています。お礼の受け取りは下の方法でどうぞ。",
    yourCode: "あなたの会員番号", yourPin: "受取コード", codeNote: "お礼の受け取りや、今後のやり取りで使います。スクリーンショットで保存しておいてください。",
    pinNote: "受取コードは、お礼を受け取るときの合言葉です。他の人には教えないでください（招待リンクに入るのは会員番号だけです）。",
    errAlready: "この端末からはすでに登録されています。1人1回までです。",
    rule: "登録は1人1回までです。同じ人の2回目以降の登録や、自分で自分を招待した登録には、お礼をお送りできません。",
    yourReward: "お礼", giftName: "モンスター引換券（LINEギフト）1枚",
    howLine: "LINEで受け取る", howIg: "Instagramで受け取る",
    lineSteps: ["① 運営のLINEを友だち追加", "② 会員番号と受取コード入りのメッセージを、運営あてに送信（①を先にしないと、送り先に運営が出てきません）"], igSteps: ["会員番号と受取コードをコピーして、運営のInstagramにDMで貼り付けて送信"],
    afterSend: "届いたら、運営からモンスター引換券をお送りします（セブン-イレブンで受け取れます）。", copiedCode: "コピーしました",
    lineAdd: "① LINEで友だち追加", lineSendCode: (c: string) => `② LINEで「${c}」を送る`, igBtn: "コピーしてInstagramでDM", codeMsg: (c: string, p: string) => `学生の声リサーチ 会員番号 ${c} 受取コード ${p}`,
    contactNote: <>Instagram：@li1024billion<br />登録内容の変更・削除も、いつでもLINE・Instagram または {MAIL} までご連絡ください。</>,
    refH: <>友達が回答してくれたら、1人につき <span>もう1本</span></>,
    refNote: "下のリンクから友達が回答すると、招待したあなたにモンスター引換券をもう1枚お送りします（人数に上限はありません）。",
    refMsg: (link: string) => `大学生向けのアンケートに答えたよ。5分でモンスターの引換券がもらえる！ ${link}`,
    copy: "リンクをコピー", copied: "コピーしました", lineSend: "LINEで送る",
    refFine: "※ 友達の回答が確認できたら、運営からLINEかInstagramでお送りします。同じ人の重複登録は対象外です。",
    nextH: "次は、30分のオンラインインタビュー（謝礼2,000円以上）",
    nextP: "あなたの回答に合う企業の案件が出たら、LINEまたはInstagramのDMでご案内します。友だち追加・フォローをお忘れなく。",
  },
  en: {
    title: <>Student Voice Research<br />Member Sign-up</>,
    lead: "We help companies hear honest opinions from university students before they build products and services for them.",
    time: "Takes", min: "5 min", rewardWord: "Thank-you", gift: "1 Monster", giftSub: "LINE Gift voucher",
    hero: <>Answer and get <b>a Monster energy drink voucher (LINE Gift)</b>. For each friend you invite who answers, <b>you get another one</b>.</>,
    loading: "Loading…",
    closedH: "Sign-up is currently closed",
    closedP: "Sorry — we have reached the planned number of members, so sign-up is closed for now.",
    closedN: "We will let you know when we open again. Thank you for your interest.",
    aboutH: "About this survey",
    aboutLead: <>Based on your answers, we introduce you to <b>companies that want to hear from students like you</b>. If you join a <b>30-minute online interview</b> with a company, you receive <b>¥2,000 or more</b>.</>,
    exH: "Example projects",
    ex: [["Sports fans", "A sports brand asks what frustrates you about training, or asks you to try a new product"], ["Cosmetics fans", "Try a cosmetics brand's new product and share your impressions"], ["Job hunters", "Tell a job-hunting service what is hard to use"]],
    flowH: "What happens next",
    flow: [["Answer this survey", "About 5 minutes · a Monster voucher as thanks"], ["We send matching projects via LINE or Instagram", "Only projects that fit your answers"], ["30-minute online interview", "¥2,000 or more · the amount is shown for each project"]],
    flowNote: "Joining a project is always your choice. Only join the ones you like.",
    req: "Required", opt: "Optional", multi: "Choose any",
    piTitle: "Personal information",
    piNote: "This is information about you. We never give it to companies; we only use it for counts like \"how many 3rd-year students at X university\". For gender you can choose \"Prefer not to say\".",
    s1: "1. Basics", nickname: "Nickname", nickHint: "Please do not use your real name", nickPh: "e.g. Taro, Mimi, RamenLover",
    nickNote: "Real names / full names are not allowed.",
    realName: "You can't use your real name as a nickname (e.g. Taro, Mimi, RamenLover)",
    gender: "Gender", pref: "Prefecture you live in", prefHint: "We don't ask for anything more detailed", select: "Please choose",
    s2: "2. School", univ: "University", univPh: "e.g. Doshisha University", grade: "Year", field: "Field of study", faculty: "Faculty / major", facultyPh: "e.g. Science & Engineering, CS",
    intl: "Are you an international student?", yes: "Yes", no: "No", nat: "Nationality / home country", natPh: "e.g. Japan, China, Vietnam",
    s3: "3. Career", gradYear: "Graduation year", plan: "Plan after graduation", industries: "Industries you're interested in", upTo3: "up to 3",
    intern: "Internships you've done so far", sources: "Where do you get job-hunting information?",
    s4: "4. In the last 3 months", allThat: "Choose everything that applies",
    s5: "5. Tags that describe you", tagNote: (min: number, max: number) => <>Choose <b>at least {min}</b> (up to {max}). This helps us invite you to projects that match your interests.</>,
    tagCount: (n: number, left: number, full: boolean) => `${n} selected${left > 0 ? ` · ${left} more to go` : full ? " (maximum)" : ""}`,
    s6: "6. How you can join interviews",
    s6Note: <>We use this to pick <b>30-minute interviews (¥2,000 or more)</b> that fit your preferred format and time. Choosing here does not sign you up for anything.</>,
    how: "How you can join", when: "When you can join",
    s7: "7. Lifestyle & phone", s7Note: "We use these to invite you to projects that fit you. We only ask for ranges, never exact amounts. You can choose \"Prefer not to say\" for money.",
    life: "Living & money", housing: "Housing", budget: "Spending money per month", pt: "Part-time job", pay: "Payment methods you use", subs: "Paid subscriptions",
    phoneSns: "Phone & social media", phone: "Phone", sns: "Social media you use most",
    s8m: "8. Money, shopping & frustrations", s8mNote: "Companies use this most when deciding who to talk to. Go with your gut.",
    plans: "What you plan to buy or start in the next 3 months", spend: "Where your money goes (top 3)", upToN: (n: number) => `up to ${n}`,
    pains: "Things that have frustrated you lately", buyInfo: "Where you research before buying something",
    s8: "9. What makes you stand out",
    s8Note: (min: number, max: number) => <>So we can invite you first to the right projects, write <b>at least {min}</b> keywords about what makes you unique (separate with commas, up to {max}).</>,
    keywords: "Keywords", hlPh: "e.g. 1 year in Australia, national rugby champion, wheelchair user, student founder, 10k YouTube subscribers",
    hlCount: (n: number) => `${n}`,
    hlSafe: "You don't have to write anything you'd rather not share, such as health or disability. What you write is only used to invite you to projects and is never shared with companies without your consent.",

    invH: "Who invited you? (optional)",
    invNote: "If a friend invited you, enter their member number (starts with SV) or nickname. It's filled in automatically if you opened an invite link.",
    invPh: "e.g. SV0012 / Taro",
    invShare: "After signing up you'll get your own invite link. For each friend who answers through it, you get another Monster voucher.",
    privacy: "How we use your information", useOnly: "We only use your information to:",
    uses: ["decide whether a project fits you", "count how many students have certain attributes (never identifying you)", "invite you to projects based on what you wrote in \"What makes you stand out\" (including health or disability if you wrote it)"],
    privacyMore: `This form doesn't ask for your name or contact details. We never give companies anything that identifies you, such as your nickname. Joining a project is always optional. To change or delete your data at any time, contact us via LINE, Instagram or ${MAIL}.`,
    agree: <>I have read and agree to the Terms of Service and Privacy Policy</>,
    legalLead: "Please read these before signing up.", terms: "Terms of Service", privacyPolicy: "Privacy Policy", about: "About us", newTab: "(your answers will be kept)",
    sending: "Sending…", submit: "Sign up and get your Monster voucher",
    errMissing: (k: string) => `Please answer "${MISS_EN[k.replace(/（.*）$/, "")] || k}"`, errConsent: "Please read the terms and tick the box to agree",
    errFail: "Sign-up failed. Please try again later.",
    thanks: "Thank you for signing up!", thanksSub: "When a project matches you, we'll contact you via LINE or Instagram.",
    already: "You're already registered", alreadySub: "This device has already signed up. Get your gift using the steps below.",
    yourCode: "Your member number", yourPin: "Claim code", codeNote: "You'll use it to get your gift and in future messages. Save a screenshot.",
    pinNote: "Your claim code is the password for getting your gift. Don't share it (invite links only contain your member number).",
    errAlready: "This device has already signed up. One sign-up per person.",
    rule: "One sign-up per person. We can't send gifts for second sign-ups or for inviting yourself.",
    yourReward: "Thank-you gift", giftName: "1 Monster voucher (LINE Gift)",
    howLine: "Get it via LINE", howIg: "Get it via Instagram",
    lineSteps: ["1. Add us as a LINE friend", "2. Send us the message with your member number and claim code (do step 1 first, or we won't appear in your friend list)"], igSteps: ["Copy your number and claim code, then paste them in a DM to us on Instagram"],
    afterSend: "Once we get it, we'll send your Monster voucher (redeem at 7-Eleven).", copiedCode: "Number copied",
    lineAdd: "1. Add us on LINE", lineSendCode: (c: string) => `2. Send "${c}" on LINE`, igBtn: "Copy & DM on Instagram", codeMsg: (c: string, p: string) => `Student Voice Research member number ${c} claim code ${p}`,
    contactNote: <>Instagram: @li1024billion<br />To change or delete your data, contact us via LINE, Instagram or {MAIL}.</>,
    refH: <>Invite friends: <span>+1 Monster</span> each</>,
    refNote: "For each friend who answers through your link, you get another Monster voucher (no limit).",
    refMsg: (link: string) => `I answered a 5-minute student survey and got a free Monster voucher. Check it out! ${link}`,
    copy: "Copy link", copied: "Copied", lineSend: "Send on LINE",
    refFine: "* Once we confirm your friend's answer, we'll send it via LINE or Instagram. Duplicate sign-ups don't count.",
    nextH: "Next: 30-minute online interviews (¥2,000 or more)",
    nextP: "When a company project matches your answers, we'll send it via LINE or Instagram DM. Don't forget to add or follow us.",
  },
};

function About({ lang, compact }: { lang: Lang; compact?: boolean }) {
  const t = T[lang];
  return (
    <div className="card about">
      {!compact && (
        <>
          <h2>{t.aboutH}</h2>
          <p className="about-lead">{t.aboutLead}</p>
          <div className="about-ex">
            <div className="ex-h">{t.exH}</div>
            <ul>{t.ex.map(([a, b]) => <li key={a}><span>{a}</span>{b}</li>)}</ul>
          </div>
        </>
      )}
      <div className="ex-h" style={{ marginTop: compact ? 0 : 14 }}>{t.flowH}</div>
      <ol className="flow">{t.flow.map(([a, b]) => <li key={a}><b>{a}</b><small>{b}</small></li>)}</ol>
      <p className="note" style={{ marginTop: 8 }}>{t.flowNote}</p>
    </div>
  );
}

function Chips({ list, value, multi, max, onChange, lang }: { list: string[]; value: any; multi?: boolean; max?: number; onChange: (v: any) => void; lang: Lang }) {
  return (
    <div className="chips">
      {list.map((x) => {
        const on = multi ? (value as string[]).includes(x) : value === x;
        return (
          <button type="button" key={x} className={"chip" + (on ? " on" : "")}
            onClick={() => {
              if (!multi) return onChange(on ? "" : x);
              if (on) return onChange(value.filter((v: string) => v !== x));
              if (EXCLUSIVE.includes(x)) return onChange([x]);
              const next = [...value.filter((v: string) => !EXCLUSIVE.includes(v)), x];
              if (max != null && next.length > max) return; // 上限を超えたら追加しない
              onChange(next);
            }}>
            {optLabel(lang, x)}
          </button>
        );
      })}
    </div>
  );
}

export default function Register() {
  const [lang, setLangState] = useState<Lang>("ja");
  const t = T[lang];
  const [f, setF] = useState<F>(INIT);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const restored = useRef(false); // 下書きの復元が終わるまで保存しない
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [closed, setClosed] = useState(false); // 募集終了ならサーバーの確認後に true
  const set = (k: string, v: any) => { setStartedAt((s) => s ?? Date.now()); setF((p) => ({ ...p, [k]: v })); };
  const [myCode, setMyCode] = useState(""); // 会員番号（招待コード。公開してよい）
  const [myPin, setMyPin] = useState("");   // 受取コード（本人だけ）
  const [wasRegistered, setWasRegistered] = useState(false); // 以前この端末で登録済み
  const [intro, setIntro] = useState(false); // 開いた直後の紹介アニメーション
  const [codeCopied, setCodeCopied] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hlText, setHlText] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null); // 最初に入力した時刻（回答時間の計測用）
  const Req = () => <em>{t.req}</em>;
  const Opt = () => <i>{t.opt}</i>;
  const C = (p: { list: string[]; value: any; multi?: boolean; max?: number; onChange: (v: any) => void }) => <Chips {...p} lang={lang} />;

  function setLang(l: Lang) {
    setLangState(l); setErr("");
    try { localStorage.setItem("panel_lang", l); } catch {}
    document.documentElement.lang = l;
  }

  useEffect(() => {
    // 言語：?lang=en → 前回の選択 → ブラウザの言語（日本語以外なら英語）
    const q = new URLSearchParams(location.search).get("lang");
    let saved: string | null = null;
    try { saved = localStorage.getItem("panel_lang"); } catch {}
    const l = q === "en" || q === "ja" ? q : saved === "en" || saved === "ja" ? saved : (navigator.language || "ja").toLowerCase().startsWith("ja") ? "ja" : "en";
    if (l !== "ja") setLang(l as Lang);
    // 紹介アニメーション：招待リンクから来た人には必ず表示。それ以外は、このタブで初めて開いたときだけ表示
    const invited = !!new URLSearchParams(location.search).get("ref");
    try { if (invited || !sessionStorage.getItem("panel_intro_seen")) setIntro(true); } catch { setIntro(true); }
    fetch("/api/status", { cache: "no-store" }).then((r) => r.json()).then((d) => setClosed(d?.open === false)).catch(() => setClosed(false));
    const ref = new URLSearchParams(location.search).get("ref");
    // 入力の途中で規約などのページに移動しても、戻ってきたら続きから入力できるようにする（24時間以内の下書き）
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (d?.f && Date.now() - (d.savedAt || 0) < 24 * 60 * 60 * 1000) {
        setF({ ...INIT, ...d.f, website: "" });
        setConsent(!!d.consent); setHlText(d.hlText || ""); if (d.startedAt) setStartedAt(d.startedAt);
        if (d.f.nickname || d.f.university) setIntro(false); // 入力の途中なら紹介アニメーションは飛ばす
      }
    } catch {}
    if (ref) setF((p) => ({ ...p, referral: ref.slice(0, 60) }));
    restored.current = true;
    // この端末で登録済みなら、会員番号と受取コードをもう一度表示する（番号をなくして再登録するのを防ぐ）
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || "null");
      if (saved?.code) { setMyCode(saved.code); setMyPin(saved.pin || ""); setWasRegistered(true); setDone(true); setIntro(false); }
    } catch {}
  }, []); // eslint-disable-line

  // 入力のたびに下書きを保存（見えないボット対策の項目は保存しない）
  useEffect(() => {
    if (!restored.current || done) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ f: { ...f, website: "" }, consent, hlText, startedAt, savedAt: Date.now() })); } catch {}
  }, [f, consent, hlText, startedAt, done]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const miss = missingRequired({ ...f, nickname: f.nickname.trim(), university: f.university.trim() });
    if (miss) return setErr(t.errMissing(miss));
    if (looksLikeRealName(f.nickname)) return setErr(t.realName);
    if (!consent) return setErr(t.errConsent);
    if (sending.current) return; // 連打・Enterの二重送信を防ぐ
    sending.current = true; setBusy(true);
    try {
      const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, consent: true, device_id: deviceId(), answer_seconds: startedAt ? Math.round((Date.now() - startedAt) / 1000) : null }) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 409 && d.already) { setErr(t.errAlready); return; }
      if (r.status === 409) { setClosed(true); scrollTo(0, 0); return; }
      if (r.ok && d.code) {
        setMyCode(d.code); setMyPin(d.pin || "");
        try { localStorage.setItem(SAVED_KEY, JSON.stringify({ code: d.code, pin: d.pin || "" })); localStorage.removeItem(DRAFT_KEY); } catch {}
        setDone(true); scrollTo(0, 0); return;
      }
      setErr(lang === "en" ? t.errFail : d.error || t.errFail);
    } catch { setErr(t.errFail); }
    finally { sending.current = false; setBusy(false); }
  }

  const Top = ({ children }: { children?: React.ReactNode }) => (
    <div className="top"><LangSwitch lang={lang} setLang={setLang} /><div className="wrap">
      <div className="eyebrow">STUDENT VOICE RESEARCH</div>
      {children}
    </div></div>
  );

  if (closed) {
    return (
      <>
        <Top><h1>{t.title}</h1></Top>
        <div className="wrap" style={{ paddingBottom: 40 }}>
          <div className="card closed-card">
            <h2>{t.closedH}</h2>
            <p>{t.closedP}</p>
            <p className="note" style={{ marginTop: 10 }}>{t.closedN}</p>
          </div>
        </div>
      </>
    );
  }

  if (done) {
    return (
      <>
        <Top><h1>{wasRegistered ? t.already : t.thanks}</h1><p>{wasRegistered ? t.alreadySub : t.thanksSub}</p></Top>
        <div className="wrap" style={{ paddingBottom: 40 }}>
          <div className="card reward-done">
            <div className="rd-l">{t.yourCode}</div>
            <div className="rd-code">{myCode || "—"}</div>
            {myPin && <div className="rd-pin"><small>{t.yourPin}</small><b>{myPin}</b></div>}
            <p className="note" style={{ textAlign: "center" }}>{t.codeNote}</p>
            {myPin && <p className="note pin-note">{t.pinNote}</p>}
            <div className="rd-gift"><small>{t.yourReward}</small><b>{t.giftName}</b></div>
            <div className="recv">
              <div className="recv-h">{t.howLine}</div>
              <ol className="recv-steps">{t.lineSteps.map((x) => <li key={x}>{x}</li>)}</ol>
              <a className="btn full" href={LINE_URL} target="_blank" rel="noopener" style={{ background: "#06C755" }}>{t.lineAdd}</a>
              <a className="btn full" href={`https://line.me/R/msg/text/?${encodeURIComponent(t.codeMsg(myCode, myPin))}`} target="_blank" rel="noopener" style={{ background: "#fff", color: "#06A04A", border: "2px solid #06C755", marginTop: 8 }}>{t.lineSendCode(myCode || "SV____")}</a>
            </div>
            <div className="recv">
              <div className="recv-h">{t.howIg}</div>
              <ol className="recv-steps">{t.igSteps.map((x) => <li key={x}>{x}</li>)}</ol>
              <a className="btn full ig" href={IG_DM_URL} target="_blank" rel="noopener"
                onClick={() => { try { navigator.clipboard?.writeText(t.codeMsg(myCode, myPin)).then(() => { setCodeCopied(true); setTimeout(() => setCodeCopied(false), 2500); }); } catch {} }}>
                {codeCopied ? t.copiedCode : t.igBtn}</a>
            </div>
            <p className="note" style={{ marginTop: 10, textAlign: "center" }}>{t.afterSend}</p>
            <p className="note" style={{ marginTop: 10 }}>{t.contactNote}</p>
          </div>
          {myCode && (() => {
            const link = `${SITE_URL}/?ref=${myCode}${lang === "en" ? "&lang=en" : ""}`;
            const msg = t.refMsg(link);
            return (
              <div className="card referral">
                <h2>{t.refH}</h2>
                <p className="note">{t.refNote}</p>
                <div className="ref-link">{link}</div>
                <div className="row" style={{ marginTop: 8 }}>
                  <button type="button" className="btn sm" onClick={() => { navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }}>{copied ? t.copied : t.copy}</button>
                  <a className="btn sm" style={{ background: "#06C755" }} href={`https://line.me/R/msg/text/?${encodeURIComponent(msg)}`} target="_blank" rel="noopener">{t.lineSend}</a>
                </div>
                <p className="note" style={{ marginTop: 8 }}>{t.refFine}</p>
              </div>
            );
          })()}
          <div className="card next-step">
            <h2>{t.nextH}</h2>
            <p className="note">{t.nextP}</p>
          </div>
          <About lang={lang} compact />
        </div>
      </>
    );
  }

  return (
    <>
      {intro && <Intro lang={lang} onDone={() => { setIntro(false); try { sessionStorage.setItem("panel_intro_seen", "1"); } catch {} }} />}
      <Top>
        <h1>{t.title}</h1>
        <p>{t.lead}</p>
        <div className="catch">
          <div><small>{t.time}</small><b>{t.min}</b></div>
          <i />
          <div><small>{t.rewardWord}</small><b className="gift-b">{t.gift}</b><em>{t.giftSub}</em></div>
        </div>
        <div className="reward-hero">{t.hero}</div>
      </Top>

      <form className="wrap" onSubmit={submit} style={{ paddingBottom: 48 }}>
        <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />
        <About lang={lang} />

        <section className="pi-area">
          <div className="pi-head">
            <div className="pi-title"><svg className="pi-lock" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Z"/></svg>{t.piTitle}</div>
            <p>{t.piNote}</p>
          </div>
        <div className="card">
          <h2>{t.s1}</h2>
          <label className="fld"><span>{t.nickname}<Req /><i>{t.nickHint}</i></span>
            <input className="in" value={f.nickname} onChange={(e) => set("nickname", e.target.value)} maxLength={20} placeholder={t.nickPh} />
            {looksLikeRealName(f.nickname)
              ? <small className="note" style={{ color: "#D33" }}>{t.realName}</small>
              : <small className="note">{t.nickNote}</small>}</label>
          <div className="fld"><span>{t.gender}<Req /></span><C list={GENDERS} value={f.gender} onChange={(v) => set("gender", v)} /></div>
          <label className="fld"><span>{t.pref}<Req /><i>{t.prefHint}</i></span>
            <select className="in" value={f.prefecture} onChange={(e) => set("prefecture", e.target.value)}>
              <option value="">{t.select}</option>
              {PREFECTURES.map((p) => <option key={p} value={p}>{optLabel(lang, p)}</option>)}
            </select></label>
        </div>

        <div className="card">
          <h2>{t.s2}</h2>
          <label className="fld"><span>{t.univ}<Req /></span><input className="in" value={f.university} onChange={(e) => set("university", e.target.value)} placeholder={t.univPh} maxLength={60} /></label>
          <div className="fld"><span>{t.grade}<Req /></span><C list={GRADES} value={f.grade} onChange={(v) => set("grade", v)} /></div>
          <div className="fld"><span>{t.field}<Req /></span><C list={FIELD_TYPES} value={f.field_type} onChange={(v) => set("field_type", v)} /></div>
          <label className="fld"><span>{t.faculty}<Req /></span><input className="in" value={f.faculty} onChange={(e) => set("faculty", e.target.value)} placeholder={t.facultyPh} maxLength={60} /></label>
          <div className="fld"><span>{t.intl}<Req /></span>
            <div className="chips">
              {([[t.yes, true], [t.no, false]] as [string, boolean][]).map(([l, v]) => (
                <button type="button" key={String(v)} className={"chip" + (f.is_international === v ? " on" : "")}
                  onClick={() => set("is_international", f.is_international === v ? null : v)}>{l}</button>
              ))}
            </div></div>
          <label className="fld"><span>{t.nat}<Req /></span><input className="in" value={f.nationality} onChange={(e) => set("nationality", e.target.value)} placeholder={t.natPh} maxLength={40} /></label>
        </div>
        </section>

        <div className="card">
          <h2>{t.s3}</h2>
          <div className="fld"><span>{t.gradYear}<Req /></span><C list={GRAD_YEARS} value={f.grad_year} onChange={(v) => set("grad_year", v)} /></div>
          <div className="fld"><span>{t.plan}<Req /></span><C list={CAREER_PLANS} value={f.career_plan} onChange={(v) => set("career_plan", v)} /></div>
          <div className="fld"><span>{t.industries}<Req /><i>{t.upTo3}</i></span><C list={INDUSTRIES} multi max={3} value={f.target_industries} onChange={(v) => set("target_industries", v)} /></div>
          <div className="fld"><span>{t.intern}<Req /></span><C list={INTERN_COUNTS} value={f.intern_count} onChange={(v) => set("intern_count", v)} /></div>
          <div className="fld"><span>{t.sources}<Req /><i>{t.multi}</i></span><C list={JOB_SOURCES} multi value={f.job_info_sources} onChange={(v) => set("job_info_sources", v)} /></div>
        </div>

        <div className="card">
          <h2>{t.s4}</h2>
          <div className="fld"><span>{t.allThat}<Req /></span><C list={RECENT_ACTIONS} multi value={f.recent_actions} onChange={(v) => set("recent_actions", v)} /></div>
        </div>

        <div className="card">
          <h2>{t.s5}<Req /></h2>
          <p className="note" style={{ marginBottom: 12 }}>{t.tagNote(TAGS_MIN, TAGS_MAX)}</p>
          {TAG_GROUPS.map((g) => (
            <div className="fld" key={g.name}><span>{optLabel(lang, g.name)}</span>
              <C list={g.tags} multi max={TAGS_MAX - f.tags.filter((x: string) => !g.tags.includes(x)).length}
                value={f.tags.filter((x: string) => g.tags.includes(x))}
                onChange={(v) => set("tags", [...f.tags.filter((x: string) => !g.tags.includes(x)), ...v])} />
            </div>
          ))}
          <p className={"tagcount" + (f.tags.length >= TAGS_MIN ? " ok" : "")}>
            {t.tagCount(f.tags.length, Math.max(0, TAGS_MIN - f.tags.length), f.tags.length >= TAGS_MAX)}
          </p>
        </div>

        <div className="card">
          <h2>{t.s6}</h2>
          <p className="note" style={{ marginBottom: 12 }}>{t.s6Note}</p>
          <div className="fld"><span>{t.how}<Req /><i>{t.multi}</i></span><C list={PARTICIPATION} multi value={f.participation} onChange={(v) => set("participation", v)} /></div>
          <div className="fld"><span>{t.when}<Req /><i>{t.multi}</i></span><C list={TIME_SLOTS} multi value={f.time_slots} onChange={(v) => set("time_slots", v)} /></div>
        </div>

        <div className="card">
          <h2>{t.s7}</h2>
          <p className="note" style={{ marginBottom: 12 }}>{t.s7Note}</p>

          <h3 className="sub">{t.life}</h3>
          <div className="fld"><span>{t.housing}<Req /></span><C list={HOUSING} value={f.housing} onChange={(v) => set("housing", v)} /></div>
          <div className="fld"><span>{t.budget}<Req /></span><C list={BUDGETS} value={f.monthly_budget} onChange={(v) => set("monthly_budget", v)} /></div>
          <div className="fld"><span>{t.pt}<Req /></span><C list={PT_FREQS} value={f.part_time_freq} onChange={(v) => set("part_time_freq", v)} /></div>
          <div className="fld"><span>{t.pay}<Req /><i>{t.multi}</i></span><C list={PAYMENTS} multi value={f.payment_methods} onChange={(v) => set("payment_methods", v)} /></div>
          <div className="fld"><span>{t.subs}<Req /><i>{t.multi}</i></span><C list={SUBSCRIPTIONS} multi value={f.subscriptions} onChange={(v) => set("subscriptions", v)} /></div>

          <h3 className="sub">{t.phoneSns}</h3>
          <div className="fld"><span>{t.phone}<Req /></span><C list={PHONES} value={f.phone_os} onChange={(v) => set("phone_os", v)} /></div>
          <div className="fld"><span>{t.sns}<Req /></span><C list={SNS_LIST} value={f.main_sns} onChange={(v) => set("main_sns", v)} /></div>
        </div>

        <div className="card">
          <h2>{t.s8m}</h2>
          <p className="note" style={{ marginBottom: 12 }}>{t.s8mNote}</p>
          <div className="fld"><span>{t.plans}<Req /><i>{t.multi}</i></span><C list={PLANS_TO_BUY} multi value={f.plans_to_buy} onChange={(v) => set("plans_to_buy", v)} /></div>
          <div className="fld"><span>{t.spend}<Req /><i>{t.upToN(SPENDING_MAX)}</i></span><C list={SPENDING} multi max={SPENDING_MAX} value={f.spending_top} onChange={(v) => set("spending_top", v)} /></div>
          <div className="fld"><span>{t.pains}<Req /><i>{t.multi}</i></span><C list={PAINS} multi value={f.pain_points} onChange={(v) => set("pain_points", v)} /></div>
          <div className="fld"><span>{t.buyInfo}<Req /><i>{t.multi}</i></span><C list={BUY_INFO_SOURCES} multi value={f.buy_info_sources} onChange={(v) => set("buy_info_sources", v)} /></div>
        </div>

        <div className="card opt">
          <h2>{t.s8}<span className="optbadge">{t.opt}</span></h2>
          <p className="note" style={{ marginBottom: 10 }}>{t.s8Note(HIGHLIGHTS_MIN, HIGHLIGHTS_MAX)}</p>
          <label className="fld"><span>{t.keywords}</span>
            <textarea className="in" rows={2} value={hlText} maxLength={300}
              onChange={(e) => { setHlText(e.target.value); set("highlights", splitKeywords(e.target.value)); }}
              placeholder={t.hlPh} /></label>
          {f.highlights.length > 0 && <div className="chips" style={{ marginTop: 6 }}>{f.highlights.map((x: string) => <span key={x} className="chip on" style={{ cursor: "default" }}>{x}</span>)}</div>}
          <p className={"tagcount" + (f.highlights.length >= HIGHLIGHTS_MIN ? " ok" : "")}>
            {t.hlCount(f.highlights.length)}
          </p>
          <p className="note">{t.hlSafe}</p>
        </div>

        <div className="card opt">
          <h2>{t.invH}</h2>
          <p className="note" style={{ marginBottom: 8 }}>{t.invNote}</p>
          <input className="in" value={f.referral} onChange={(e) => set("referral", e.target.value)} placeholder={t.invPh} maxLength={40} />
          <p className="note" style={{ marginTop: 8 }}>{t.invShare}</p>
        </div>

        <div className="card">
          <h2>{t.privacy}</h2>
          <div className="consent">
            {t.useOnly}
            <ul>{t.uses.map((u) => <li key={u}>{u}</li>)}</ul>
            <div style={{ marginTop: 8 }}>{t.privacyMore}</div>
          </div>
          <p className="note rule">{t.rule}</p>
          <div className="legal-box">
            <p>{t.legalLead}<small>{t.newTab}</small></p>
            <div className="legal-btns">
              <a href={`/terms?lang=${lang}`} target="_blank" rel="noopener">{t.terms}</a>
              <a href={`/privacy?lang=${lang}`} target="_blank" rel="noopener">{t.privacyPolicy}</a>
              <a href={`/about?lang=${lang}`} target="_blank" rel="noopener">{t.about}</a>
            </div>
          </div>
          <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />{t.agree}</label>
          {err && <p className="err">{err}</p>}
          <button className="btn full" style={{ marginTop: 14 }} disabled={busy}>{busy ? t.sending : t.submit}</button>
        </div>
      </form>
      <nav className="legal-links" style={{ paddingBottom: 30 }}>
        <a href={`/about?lang=${lang}`} target="_blank" rel="noopener">{t.about}</a><a href={`/terms?lang=${lang}`} target="_blank" rel="noopener">{t.terms}</a><a href={`/privacy?lang=${lang}`} target="_blank" rel="noopener">{t.privacyPolicy}</a>
      </nav>
    </>
  );
}
