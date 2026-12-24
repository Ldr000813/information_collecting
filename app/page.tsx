"use client";
import { useEffect, useState } from "react";
import {
  GENDERS, REWARD_METHODS, PREFECTURES, GRADES, FIELD_TYPES,
  GRAD_YEARS, CAREER_PLANS, INDUSTRIES, INTERN_COUNTS, JOB_SOURCES, RECENT_ACTIONS,
  HOUSING, BUDGETS, PT_FREQS, PAYMENTS, SUBSCRIPTIONS, PHONES, SNS_LIST, PARTICIPATION, TIME_SLOTS,
  missingRequired, looksLikeRealName, REAL_NAME_MSG, TAG_GROUPS, TAGS_MIN, TAGS_MAX, REWARDS, REFERRAL_BONUS, REWARD_MAX, REQUIRED_REWARD, HIGHLIGHTS_MIN, HIGHLIGHTS_MAX, splitKeywords, calcReward, isAnswered,
} from "@/lib/fields";
import { Lang, MISS_EN, optLabel, yen } from "@/lib/i18n";

type F = Record<string, any>;
const INIT: F = {
  nickname: "", age_group: "", gender: "", prefecture: "", university: "", grade: "", field_type: "", faculty: "",
  nationality: "", languages: [], is_international: null,
  grad_year: "", career_plan: "", target_industries: [], intern_count: "", job_info_sources: [], recent_actions: [],
  housing: "", monthly_budget: "", part_time_freq: "", payment_methods: [], subscriptions: [],
  phone_os: "", main_sns: "", participation: [], time_slots: [], tags: [], highlights: [], reward_method: "",
  referral: "", website: "",
};

// 選ぶと他の選択が外れる「なし」系の選択肢
const EXCLUSIVE = ["当てはまるものはない", "なし", "まだ集めていない", "まだ決めていない"];

// 個人情報エリア（1. 基本・2. 学校）の項目
const PI_KEYS = ["nickname", "gender", "prefecture", "university", "grade", "field_type", "faculty", "is_international", "nationality"];
const PI_TOTAL = PI_KEYS.reduce((a, k) => a + (REWARDS[k] || 0), 0);

const LINE_URL = "https://line.me/ti/p/~ldr987654321";
const IG_URL = "https://www.instagram.com/li1024billion/";
const MAIL = "liderun26@gmail.com";

// ───────── 画面の文言（日本語／英語） ─────────
const T = {
  ja: {
    title: <>学生の声リサーチ<br />協力メンバー登録</>,
    lead: "企業が学生向けのサービスや商品を作る前に、大学生の本音を聞くリサーチを行っています。",
    time: "回答時間", min: "5分", rewardWord: "謝礼", get: "ゲット",
    hero: (req: string, max: string) => <>回答した分だけ謝礼をお支払いします：<b>必須だけで{req}</b>、すべて答えると<b>最大{max}</b></>,
    loading: "読み込み中…",
    closedH: "現在、募集を締め切っています",
    closedP: "申し訳ありません。協力メンバーの登録が予定の人数に達したため、ただいま募集を締め切っています。",
    closedN: "募集を再開するときは、あらためてお知らせします。ご関心をお寄せいただき、ありがとうございました。",
    aboutH: "このアンケートについて",
    aboutLead: <>回答をもとに、<b>あなたの声を必要としている企業</b>をご紹介します。企業との<b>30分のオンラインインタビュー</b>に参加すると、<b>謝礼2,000円以上</b>をお支払いします。</>,
    exH: "たとえば、こんな案件",
    ex: [["スポーツ好き", "スポーツメーカーから「練習で困っていること」のインタビュー／新しく開発した商品のモニター"], ["コスメ好き", "化粧品ブランドの新商品を試して感想を話す"], ["就活中", "就活サービスの使いにくいところを聞かせてほしい"]],
    flowH: "今後の流れ",
    flow: (max: string) => [["このアンケートに回答", `約5分・謝礼 最大${max}`], ["あなたに合う案件をLINE・Instagramでご案内", "回答内容に合う企業の案件だけをお送りします"], ["30分のオンラインインタビュー", "謝礼 2,000円以上／案件ごとに金額をお知らせします"]],
    flowNote: "案件への参加は毎回自由です。興味のあるものだけ参加してください。",
    req: "必須", opt: "任意", multi: "複数OK",
    piTitle: "個人情報エリア", piSum: (a: string, b: string) => `このエリア合計 ${a} ／ ${b}`,
    piNote: "ここはあなた個人に関わる情報です。企業に渡すことはなく、「〇〇大学の3年生が何人」といった集計にだけ使います。任意の項目は答えられる範囲でOKです。",
    s1: "1. 基本", nickname: "ニックネーム", nickHint: "本名は入力しないでください", nickPh: "例：たろう、Taro、ラーメン好き",
    nickNote: "LINE・Instagramで謝礼を受け取るときに使います。本名・フルネームはNGです。", realName: REAL_NAME_MSG,
    gender: "性別", pref: "住んでいる都道府県", prefHint: "市区町村より細かい住所は聞きません", select: "選択してください",
    s2: "2. 学校", univ: "大学名", univPh: "例：同志社大学", grade: "学年", field: "文系／理系", faculty: "学部・専攻", facultyPh: "例：理工学部 情報系",
    intl: "留学生ですか？", yes: "はい", no: "いいえ", nat: "国籍・出身", natPh: "例：日本、中国、ベトナム",
    s3: "3. 就活・進路", gradYear: "卒業予定", plan: "卒業後の予定", industries: "志望業界", upTo3: "3つまで",
    intern: "これまでにインターンに参加した社数", sources: "就活の情報をどこで集めていますか",
    s4: "4. この3か月でしたこと", allThat: "当てはまるものをすべて",
    s5: "5. あなたを表すタグ", tagNote: (min: number, max: number) => <>当てはまるものを<b>{min}つ以上</b>選んでください（{max}個まで）。好きなことが近い調査をご案内しやすくなります。</>,
    tagCount: (n: number, left: number, bonus: string, full: boolean) => `${n}個 選択中${left > 0 ? `　あと${left}個で +${bonus}` : full ? "（上限です）" : ""}`,
    s6: "6. インタビューへの参加のしかた",
    s6Note: <>企業との<b>30分インタビュー（謝礼2,000円以上）</b>をご案内するときに、あなたが参加しやすい方法と時間帯の案件を選ぶために使います。ここで選んでも、参加が決まるわけではありません。</>,
    how: "インタビューに参加できる方法", when: "インタビューに参加しやすい時間帯",
    s7: "7. 答えられる人だけ", s7Note: "答えてもらえると、あなたに合う調査をお声がけしやすくなります。金額は範囲だけで、細かくは聞きません。",
    life: "暮らしとお金", housing: "住まい", budget: "月に自由に使えるお金", pt: "アルバイトの頻度", pay: "よく使う支払い方法", subs: "毎月お金を払っているサブスク",
    phoneSns: "スマホとSNS", phone: "スマホ", sns: "一番長く使うSNS",
    s8: "8. 特に注目してほしいあなたの特徴",
    s8Note: (min: number, max: number) => <>今後の調査で優先してお声がけできるよう、あなたならではの特徴をキーワードで<b>{min}つ以上</b>書いてください（「、」で区切る・{max}個まで）。</>,
    keywords: "キーワード", hlPh: "例：オーストラリア留学1年、ラグビー全国優勝、車いすユーザー、学生起業、YouTube登録者1万人",
    hlCount: (n: number, left: number, bonus: string) => `${n}個${left > 0 ? `　あと${left}個で +${bonus}` : ""}`,
    hlSafe: "健康や障害など、書きたくないことは書かなくて大丈夫です。書いた内容は調査のご案内のためだけに使い、あなたの同意なく企業に伝えることはありません。",
    s9: "9. 謝礼の受け取り方法", s9Note: "このアンケートの謝礼と、今後のインタビュー謝礼の受け取り方法です。",
    paypayNote: "登録後、LINEかInstagramのDMで受け取り用のPayPay IDを教えてください。",
    cashNote: "登録後、LINEかInstagramのDMで受け渡しの日時・場所を相談します（京都府内が中心です）。",
    invH: "招待してくれた人（任意）",
    invNote: "友達から招待されて回答した人は、招待してくれた人のニックネームか紹介コードを入力してください。ここは謝礼の対象外です。",
    invPh: "例：たろう／a1b2c3d4",
    invShare: (b: string) => `登録後に、あなた専用の招待リンクが表示されます。リンクをシェアして、友達が回答してくれたら1人につき+${b}をお支払いします。`,
    privacy: "情報の取り扱い", useOnly: "いただいた情報は、次のことにだけ使います。",
    uses: ["条件に合う調査があるときに、あなたに合うかを判断するため", "「この属性の学生が何人いるか」といった人数の集計（個人が分からない形）", "「特に注目してほしい特徴」に書いた内容（健康・障害などを含む場合も）を、調査のご案内に使うこと"],
    privacyMore: `このフォームでは連絡先を聞きません。ニックネームなど、あなたが誰か分かる情報を企業に渡すことはありません。調査への参加は毎回自由で、断っても問題ありません。登録内容の変更・削除は、いつでも運営（LINE・Instagram または ${MAIL}）にご連絡ください。`,
    agree: "上の内容を確認し、同意して登録します",
    sending: "送信中…", submit: (a: string) => `登録して謝礼 ${a} を受け取る`,
    nowReward: "いまの謝礼", maxShort: (a: string) => `／ 最大${a}`,
    errMissing: (k: string) => `「${k}」を入力してください`, errConsent: "内容を確認して、同意にチェックしてください",
    errFail: "登録に失敗しました。時間をおいてもう一度お試しください。",
    // 登録後
    thanks: "登録ありがとうございます！", thanksSub: "条件に合う調査があったときに、運営のLINEまたはInstagramからご案内します。",
    yourReward: "今回の謝礼",
    step1: "下のボタンから、運営のLINEを友だち追加、またはInstagramをフォロー（どちらか一方でOK）",
    step2: (n: string) => <>LINEまたはInstagramのDMで「登録しました。ニックネーム：<b>{n}</b>」と送る</>,
    step3pay: "PayPayで送金します（受け取り用のPayPay IDをDMで教えてください）", step3cash: "手渡しの日時・場所をDMでご相談します",
    lineBtn: "LINEを追加して謝礼を受け取る", igBtn: "Instagramで受け取る（@li1024billion）",
    contactNote: <>LINE ID：ldr987654321　／　Instagram：@li1024billion<br />登録内容の変更・削除も、いつでもLINE・Instagram または {MAIL} までご連絡ください。</>,
    refH: (b: string) => <>友達を紹介すると、1人につき <span>+{b}</span></>,
    refNote: (b: string) => `下のリンクから友達が登録すると、紹介したあなたに1人につき${b}をお支払いします（受け取り方法は今回と同じです）。`,
    refMsg: (max: string, link: string) => `大学生向けのアンケート（5分・謝礼最大${max}）に登録したよ。よかったらどうぞ！ ${link}`,
    copy: "リンクをコピー", copied: "コピーしました", lineSend: "LINEで送る",
    refFine: "※ 紹介された友達の登録が確認できたら、まとめてお支払いします。同じ人の重複登録は対象外です。",
    nextH: "次は、30分のオンラインインタビュー（謝礼2,000円以上）",
    nextP: "あなたの回答に合う企業の案件が出たら、LINEまたはInstagramのDMでご案内します。友だち追加・フォローをお忘れなく。",
  },
  en: {
    title: <>Student Voice Research<br />Member Sign-up</>,
    lead: "We help companies hear honest opinions from university students before they build products and services for them.",
    time: "Takes", min: "5 min", rewardWord: "Reward", get: "for you",
    hero: (req: string, max: string) => <>You are paid for what you answer: <b>{req} for the required questions</b>, up to <b>{max}</b> if you answer everything.</>,
    loading: "Loading…",
    closedH: "Sign-up is currently closed",
    closedP: "Sorry — we have reached the planned number of members, so sign-up is closed for now.",
    closedN: "We will let you know when we open again. Thank you for your interest.",
    aboutH: "About this survey",
    aboutLead: <>Based on your answers, we introduce you to <b>companies that want to hear from students like you</b>. If you join a <b>30-minute online interview</b> with a company, you receive <b>¥2,000 or more</b>.</>,
    exH: "Example projects",
    ex: [["Sports fans", "A sports brand asks what frustrates you about training, or asks you to try a new product"], ["Cosmetics fans", "Try a cosmetics brand's new product and share your impressions"], ["Job hunters", "Tell a job-hunting service what is hard to use"]],
    flowH: "What happens next",
    flow: (max: string) => [["Answer this survey", `About 5 minutes · up to ${max}`], ["We send matching projects via LINE or Instagram", "Only projects that fit your answers"], ["30-minute online interview", "¥2,000 or more · the amount is shown for each project"]],
    flowNote: "Joining a project is always your choice. Only join the ones you like.",
    req: "Required", opt: "Optional", multi: "Choose any",
    piTitle: "Personal information", piSum: (a: string, b: string) => `This section: ${a} / ${b}`,
    piNote: "This is information about you. We never give it to companies; we only use it for counts like \"how many 3rd-year students at X university\". Optional items are up to you.",
    s1: "1. Basics", nickname: "Nickname", nickHint: "Please do not use your real name", nickPh: "e.g. Taro, Mimi, RamenLover",
    nickNote: "Used when you receive your reward via LINE or Instagram. Real names / full names are not allowed.",
    realName: "You can't use your real name as a nickname (e.g. Taro, Mimi, RamenLover)",
    gender: "Gender", pref: "Prefecture you live in", prefHint: "We don't ask for anything more detailed", select: "Please choose",
    s2: "2. School", univ: "University", univPh: "e.g. Doshisha University", grade: "Year", field: "Field of study", faculty: "Faculty / major", facultyPh: "e.g. Science & Engineering, CS",
    intl: "Are you an international student?", yes: "Yes", no: "No", nat: "Nationality / home country", natPh: "e.g. Japan, China, Vietnam",
    s3: "3. Career", gradYear: "Graduation year", plan: "Plan after graduation", industries: "Industries you're interested in", upTo3: "up to 3",
    intern: "Internships you've done so far", sources: "Where do you get job-hunting information?",
    s4: "4. In the last 3 months", allThat: "Choose everything that applies",
    s5: "5. Tags that describe you", tagNote: (min: number, max: number) => <>Choose <b>at least {min}</b> (up to {max}). This helps us invite you to projects that match your interests.</>,
    tagCount: (n: number, left: number, bonus: string, full: boolean) => `${n} selected${left > 0 ? ` · ${left} more for +${bonus}` : full ? " (maximum)" : ""}`,
    s6: "6. How you can join interviews",
    s6Note: <>We use this to pick <b>30-minute interviews (¥2,000 or more)</b> that fit your preferred format and time. Choosing here does not sign you up for anything.</>,
    how: "How you can join", when: "When you can join",
    s7: "7. If you'd like to answer", s7Note: "These help us invite you to better-matched projects. We only ask for ranges, never exact amounts.",
    life: "Living & money", housing: "Housing", budget: "Spending money per month", pt: "Part-time job", pay: "Payment methods you use", subs: "Paid subscriptions",
    phoneSns: "Phone & social media", phone: "Phone", sns: "Social media you use most",
    s8: "8. What makes you stand out",
    s8Note: (min: number, max: number) => <>So we can invite you first to the right projects, write <b>at least {min}</b> keywords about what makes you unique (separate with commas, up to {max}).</>,
    keywords: "Keywords", hlPh: "e.g. 1 year in Australia, national rugby champion, wheelchair user, student founder, 10k YouTube subscribers",
    hlCount: (n: number, left: number, bonus: string) => `${n}${left > 0 ? ` · ${left} more for +${bonus}` : ""}`,
    hlSafe: "You don't have to write anything you'd rather not share, such as health or disability. What you write is only used to invite you to projects and is never shared with companies without your consent.",
    s9: "9. How to receive your reward", s9Note: "For this survey and for future interviews.",
    paypayNote: "After signing up, send us your PayPay ID via LINE or Instagram DM.",
    cashNote: "After signing up, we'll arrange a time and place via LINE or Instagram DM (mainly in Kyoto).",
    invH: "Who invited you? (optional)",
    invNote: "If a friend invited you, enter their nickname or invite code. This item has no reward.",
    invPh: "e.g. Taro / a1b2c3d4",
    invShare: (b: string) => `After signing up you'll get your own invite link. Share it, and you get +${b} for each friend who answers.`,
    privacy: "How we use your information", useOnly: "We only use your information to:",
    uses: ["decide whether a project fits you", "count how many students have certain attributes (never identifying you)", "invite you to projects based on what you wrote in \"What makes you stand out\" (including health or disability if you wrote it)"],
    privacyMore: `This form doesn't ask for your contact details. We never give companies anything that identifies you, such as your nickname. Joining a project is always optional. To change or delete your data at any time, contact us via LINE, Instagram or ${MAIL}.`,
    agree: "I have read the above and agree",
    sending: "Sending…", submit: (a: string) => `Sign up and get ${a}`,
    nowReward: "Your reward", maxShort: (a: string) => `/ up to ${a}`,
    errMissing: (k: string) => `Please answer "${MISS_EN[k.replace(/（.*）$/, "")] || k}"`, errConsent: "Please read the terms and tick the box to agree",
    errFail: "Sign-up failed. Please try again later.",
    thanks: "Thank you for signing up!", thanksSub: "When a project matches you, we'll contact you via LINE or Instagram.",
    yourReward: "Your reward",
    step1: "Add us on LINE or follow us on Instagram with the buttons below (either one is fine)",
    step2: (n: string) => <>Send a DM: "I signed up. Nickname: <b>{n}</b>"</>,
    step3pay: "We'll send it via PayPay (tell us your PayPay ID in the DM)", step3cash: "We'll arrange a time and place by DM",
    lineBtn: "Add us on LINE to get your reward", igBtn: "Get it via Instagram (@li1024billion)",
    contactNote: <>LINE ID: ldr987654321 / Instagram: @li1024billion<br />To change or delete your data, contact us via LINE, Instagram or {MAIL}.</>,
    refH: (b: string) => <>Invite a friend and get <span>+{b}</span> each</>,
    refNote: (b: string) => `When a friend signs up from your link, you get ${b} per friend (paid the same way as this reward).`,
    refMsg: (max: string, link: string) => `I signed up for a 5-minute student survey (up to ${max}). Check it out! ${link}`,
    copy: "Copy link", copied: "Copied", lineSend: "Send on LINE",
    refFine: "* We pay once we confirm your friend's sign-up. Duplicate sign-ups don't count.",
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
      <ol className="flow">{t.flow(yen(lang, REWARD_MAX)).map(([a, b]) => <li key={a}><b>{a}</b><small>{b}</small></li>)}</ol>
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

function LangSwitch({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="lang-switch" role="group" aria-label="Language">
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 6h-2.9a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8ZM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4ZM4.3 14a8 8 0 0 1 0-4h3.4a16 16 0 0 0 0 4H4.3Zm.8 2h2.9c.3 1.3.8 2.5 1.4 3.6A8 8 0 0 1 5.1 16ZM8 8H5.1a8 8 0 0 1 4.3-3.6C8.8 5.5 8.3 6.7 8 8Zm4 12c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4Zm2.3-6H9.7a14 14 0 0 1 0-4h4.6a14 14 0 0 1 0 4Zm.3 5.6c.6-1.1 1.1-2.3 1.4-3.6h2.9a8 8 0 0 1-4.3 3.6Zm1.7-5.6a16 16 0 0 0 0-4h3.4a8 8 0 0 1 0 4h-3.4Z"/></svg>
      <button type="button" className={lang === "ja" ? "on" : ""} onClick={() => setLang("ja")}>日本語</button>
      <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
    </div>
  );
}

export default function Register() {
  const [lang, setLangState] = useState<Lang>("ja");
  const t = T[lang];
  const [f, setF] = useState<F>(INIT);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [closed, setClosed] = useState(false); // 募集終了ならサーバーの確認後に true
  const set = (k: string, v: any) => { setStartedAt((s) => s ?? Date.now()); setF((p) => ({ ...p, [k]: v })); };
  const [reward, setReward] = useState(0);
  const [myRef, setMyRef] = useState("");
  const [copied, setCopied] = useState(false);
  const [hlText, setHlText] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null); // 最初に入力した時刻（回答時間の計測用）
  const now = calcReward(f);
  const piNow = PI_KEYS.reduce((a, k) => a + (isAnswered(k, f[k]) ? REWARDS[k] : 0), 0);
  const Y = ({ k }: { k: string }) => <b className={"yen" + (isAnswered(k, f[k]) ? " got" : "")}>+{yen(lang, REWARDS[k])}</b>;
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
    fetch("/api/status", { cache: "no-store" }).then((r) => r.json()).then((d) => setClosed(d?.open === false)).catch(() => setClosed(false));
    const ref = new URLSearchParams(location.search).get("ref");
    if (ref) setF((p) => ({ ...p, referral: ref.slice(0, 60) }));
  }, []); // eslint-disable-line

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const miss = missingRequired({ ...f, nickname: f.nickname.trim(), university: f.university.trim() });
    if (miss) return setErr(t.errMissing(miss));
    if (looksLikeRealName(f.nickname)) return setErr(t.realName);
    if (!consent) return setErr(t.errConsent);
    setBusy(true);
    const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, consent: true, answer_seconds: startedAt ? Math.round((Date.now() - startedAt) / 1000) : null }) });
    setBusy(false);
    if (r.status === 409) { setClosed(true); scrollTo(0, 0); return; }
    if (r.ok) { const d = await r.json().catch(() => ({})); setReward(typeof d.reward === "number" ? d.reward : now); if (typeof d.ref === "string") setMyRef(d.ref); setDone(true); scrollTo(0, 0); }
    else setErr(lang === "en" ? t.errFail : (await r.json().catch(() => ({}))).error || t.errFail);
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
        <Top><h1>{t.thanks}</h1><p>{t.thanksSub}</p></Top>
        <div className="wrap" style={{ paddingBottom: 40 }}>
          <div className="card reward-done">
            <div className="rd-l">{t.yourReward}</div>
            <div className="rd-n">{lang === "en" ? <>¥{reward.toLocaleString()}</> : <>{reward.toLocaleString()}<small>円</small></>}</div>
            <ol className="rd-steps">
              <li>{t.step1}</li>
              <li>{t.step2(f.nickname || "-")}</li>
              <li>{f.reward_method === "PayPay" ? t.step3pay : t.step3cash}</li>
            </ol>
            <a className="btn full" href={LINE_URL} target="_blank" rel="noopener" style={{ background: "#06C755" }}>{t.lineBtn}</a>
            <a className="btn full ig" href={IG_URL} target="_blank" rel="noopener" style={{ marginTop: 8 }}>{t.igBtn}</a>
            <p className="note" style={{ marginTop: 10 }}>{t.contactNote}</p>
          </div>
          {myRef && (() => {
            const link = `${location.origin}/?ref=${myRef}${lang === "en" ? "&lang=en" : ""}`;
            const msg = t.refMsg(yen(lang, REWARD_MAX), link);
            return (
              <div className="card referral">
                <h2>{t.refH(yen(lang, REFERRAL_BONUS))}</h2>
                <p className="note">{t.refNote(yen(lang, REFERRAL_BONUS))}</p>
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
      <Top>
        <h1>{t.title}</h1>
        <p>{t.lead}</p>
        <div className="catch">
          <div><small>{t.time}</small><b>{t.min}</b></div>
          <i />
          <div><small>{t.rewardWord}</small><b>{yen(lang, REWARD_MAX)}</b><em>{t.get}</em></div>
        </div>
        <div className="reward-hero">{t.hero(yen(lang, REQUIRED_REWARD), yen(lang, REWARD_MAX))}</div>
      </Top>

      <form className="wrap" onSubmit={submit} style={{ paddingBottom: 48 }}>
        <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />
        <About lang={lang} />

        <section className="pi-area">
          <div className="pi-head">
            <div className="pi-title"><svg className="pi-lock" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Z"/></svg>{t.piTitle}<b className="pi-sum">{t.piSum(yen(lang, piNow), yen(lang, PI_TOTAL))}</b></div>
            <p>{t.piNote}</p>
          </div>
        <div className="card">
          <h2>{t.s1}</h2>
          <label className="fld"><span>{t.nickname}<Req /><i>{t.nickHint}</i><Y k="nickname" /></span>
            <input className="in" value={f.nickname} onChange={(e) => set("nickname", e.target.value)} maxLength={20} placeholder={t.nickPh} />
            {looksLikeRealName(f.nickname)
              ? <small className="note" style={{ color: "#D33" }}>{t.realName}</small>
              : <small className="note">{t.nickNote}</small>}</label>
          <div className="fld"><span>{t.gender}<Opt /><Y k="gender" /></span><C list={GENDERS} value={f.gender} onChange={(v) => set("gender", v)} /></div>
          <label className="fld"><span>{t.pref}<Req /><i>{t.prefHint}</i><Y k="prefecture" /></span>
            <select className="in" value={f.prefecture} onChange={(e) => set("prefecture", e.target.value)}>
              <option value="">{t.select}</option>
              {PREFECTURES.map((p) => <option key={p} value={p}>{optLabel(lang, p)}</option>)}
            </select></label>
        </div>

        <div className="card">
          <h2>{t.s2}</h2>
          <label className="fld"><span>{t.univ}<Req /><Y k="university" /></span><input className="in" value={f.university} onChange={(e) => set("university", e.target.value)} placeholder={t.univPh} maxLength={60} /></label>
          <div className="fld"><span>{t.grade}<Req /><Y k="grade" /></span><C list={GRADES} value={f.grade} onChange={(v) => set("grade", v)} /></div>
          <div className="fld"><span>{t.field}<Req /><Y k="field_type" /></span><C list={FIELD_TYPES} value={f.field_type} onChange={(v) => set("field_type", v)} /></div>
          <label className="fld"><span>{t.faculty}<Opt /><Y k="faculty" /></span><input className="in" value={f.faculty} onChange={(e) => set("faculty", e.target.value)} placeholder={t.facultyPh} maxLength={60} /></label>
          <div className="fld"><span>{t.intl}<Req /><Y k="is_international" /></span>
            <div className="chips">
              {([[t.yes, true], [t.no, false]] as [string, boolean][]).map(([l, v]) => (
                <button type="button" key={String(v)} className={"chip" + (f.is_international === v ? " on" : "")}
                  onClick={() => set("is_international", f.is_international === v ? null : v)}>{l}</button>
              ))}
            </div></div>
          <label className="fld"><span>{t.nat}<Opt /><Y k="nationality" /></span><input className="in" value={f.nationality} onChange={(e) => set("nationality", e.target.value)} placeholder={t.natPh} maxLength={40} /></label>
        </div>
        </section>

        <div className="card">
          <h2>{t.s3}</h2>
          <div className="fld"><span>{t.gradYear}<Req /><Y k="grad_year" /></span><C list={GRAD_YEARS} value={f.grad_year} onChange={(v) => set("grad_year", v)} /></div>
          <div className="fld"><span>{t.plan}<Req /><Y k="career_plan" /></span><C list={CAREER_PLANS} value={f.career_plan} onChange={(v) => set("career_plan", v)} /></div>
          <div className="fld"><span>{t.industries}<Req /><i>{t.upTo3}</i><Y k="target_industries" /></span><C list={INDUSTRIES} multi max={3} value={f.target_industries} onChange={(v) => set("target_industries", v)} /></div>
          <div className="fld"><span>{t.intern}<Req /><Y k="intern_count" /></span><C list={INTERN_COUNTS} value={f.intern_count} onChange={(v) => set("intern_count", v)} /></div>
          <div className="fld"><span>{t.sources}<Req /><i>{t.multi}</i><Y k="job_info_sources" /></span><C list={JOB_SOURCES} multi value={f.job_info_sources} onChange={(v) => set("job_info_sources", v)} /></div>
        </div>

        <div className="card">
          <h2>{t.s4}</h2>
          <div className="fld"><span>{t.allThat}<Req /><Y k="recent_actions" /></span><C list={RECENT_ACTIONS} multi value={f.recent_actions} onChange={(v) => set("recent_actions", v)} /></div>
        </div>

        <div className="card">
          <h2>{t.s5}<Req /><Y k="tags" /></h2>
          <p className="note" style={{ marginBottom: 12 }}>{t.tagNote(TAGS_MIN, TAGS_MAX)}</p>
          {TAG_GROUPS.map((g) => (
            <div className="fld" key={g.name}><span>{optLabel(lang, g.name)}</span>
              <C list={g.tags} multi max={TAGS_MAX - f.tags.filter((x: string) => !g.tags.includes(x)).length}
                value={f.tags.filter((x: string) => g.tags.includes(x))}
                onChange={(v) => set("tags", [...f.tags.filter((x: string) => !g.tags.includes(x)), ...v])} />
            </div>
          ))}
          <p className={"tagcount" + (f.tags.length >= TAGS_MIN ? " ok" : "")}>
            {t.tagCount(f.tags.length, Math.max(0, TAGS_MIN - f.tags.length), yen(lang, REWARDS.tags), f.tags.length >= TAGS_MAX)}
          </p>
        </div>

        <div className="card">
          <h2>{t.s6}</h2>
          <p className="note" style={{ marginBottom: 12 }}>{t.s6Note}</p>
          <div className="fld"><span>{t.how}<Req /><i>{t.multi}</i><Y k="participation" /></span><C list={PARTICIPATION} multi value={f.participation} onChange={(v) => set("participation", v)} /></div>
          <div className="fld"><span>{t.when}<Req /><i>{t.multi}</i><Y k="time_slots" /></span><C list={TIME_SLOTS} multi value={f.time_slots} onChange={(v) => set("time_slots", v)} /></div>
        </div>

        <div className="card opt">
          <h2>{t.s7}<span className="optbadge">{t.opt}</span></h2>
          <p className="note" style={{ marginBottom: 12 }}>{t.s7Note}</p>

          <h3 className="sub">{t.life}</h3>
          <div className="fld"><span>{t.housing}<Y k="housing" /></span><C list={HOUSING} value={f.housing} onChange={(v) => set("housing", v)} /></div>
          <div className="fld"><span>{t.budget}<Y k="monthly_budget" /></span><C list={BUDGETS} value={f.monthly_budget} onChange={(v) => set("monthly_budget", v)} /></div>
          <div className="fld"><span>{t.pt}<Y k="part_time_freq" /></span><C list={PT_FREQS} value={f.part_time_freq} onChange={(v) => set("part_time_freq", v)} /></div>
          <div className="fld"><span>{t.pay}<i>{t.multi}</i><Y k="payment_methods" /></span><C list={PAYMENTS} multi value={f.payment_methods} onChange={(v) => set("payment_methods", v)} /></div>
          <div className="fld"><span>{t.subs}<i>{t.multi}</i><Y k="subscriptions" /></span><C list={SUBSCRIPTIONS} multi value={f.subscriptions} onChange={(v) => set("subscriptions", v)} /></div>

          <h3 className="sub">{t.phoneSns}</h3>
          <div className="fld"><span>{t.phone}<Y k="phone_os" /></span><C list={PHONES} value={f.phone_os} onChange={(v) => set("phone_os", v)} /></div>
          <div className="fld"><span>{t.sns}<Y k="main_sns" /></span><C list={SNS_LIST} value={f.main_sns} onChange={(v) => set("main_sns", v)} /></div>
        </div>

        <div className="card opt">
          <h2>{t.s8}<span className="optbadge">{t.opt}</span><Y k="highlights" /></h2>
          <p className="note" style={{ marginBottom: 10 }}>{t.s8Note(HIGHLIGHTS_MIN, HIGHLIGHTS_MAX)}</p>
          <label className="fld"><span>{t.keywords}</span>
            <textarea className="in" rows={2} value={hlText} maxLength={300}
              onChange={(e) => { setHlText(e.target.value); set("highlights", splitKeywords(e.target.value)); }}
              placeholder={t.hlPh} /></label>
          {f.highlights.length > 0 && <div className="chips" style={{ marginTop: 6 }}>{f.highlights.map((x: string) => <span key={x} className="chip on" style={{ cursor: "default" }}>{x}</span>)}</div>}
          <p className={"tagcount" + (f.highlights.length >= HIGHLIGHTS_MIN ? " ok" : "")}>
            {t.hlCount(f.highlights.length, Math.max(0, HIGHLIGHTS_MIN - f.highlights.length), yen(lang, REWARDS.highlights))}
          </p>
          <p className="note">{t.hlSafe}</p>
        </div>

        <div className="card">
          <h2>{t.s9}<Req /></h2>
          <p className="note" style={{ marginBottom: 10 }}>{t.s9Note}</p>
          <C list={REWARD_METHODS} value={f.reward_method} onChange={(v) => set("reward_method", v)} />
          <p className="note" style={{ marginTop: 8 }}>
            {f.reward_method === "PayPay" ? t.paypayNote : f.reward_method === "現金（手渡し）" ? t.cashNote : ""}
          </p>
        </div>

        <div className="card opt">
          <h2>{t.invH}</h2>
          <p className="note" style={{ marginBottom: 8 }}>{t.invNote}</p>
          <input className="in" value={f.referral} onChange={(e) => set("referral", e.target.value)} placeholder={t.invPh} maxLength={40} />
          <p className="note" style={{ marginTop: 8 }}>{t.invShare(yen(lang, REFERRAL_BONUS))}</p>
        </div>

        <div className="card">
          <h2>{t.privacy}</h2>
          <div className="consent">
            {t.useOnly}
            <ul>{t.uses.map((u) => <li key={u}>{u}</li>)}</ul>
            <div style={{ marginTop: 8 }}>{t.privacyMore}</div>
          </div>
          <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />{t.agree}</label>
          {err && <p className="err">{err}</p>}
          <button className="btn full" style={{ marginTop: 14 }} disabled={busy}>{busy ? t.sending : t.submit(yen(lang, now))}</button>
        </div>
      </form>
      <div className="reward-bar">
        <div className="rb-t"><span>{t.nowReward}</span><b>{yen(lang, now)}</b><small>{t.maxShort(yen(lang, REWARD_MAX))}</small></div>
        <div className="rb-track"><i style={{ width: `${(now / REWARD_MAX) * 100}%` }} /></div>
      </div>
    </>
  );
}
