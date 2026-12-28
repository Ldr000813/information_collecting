// フォーム・管理画面・AI抽出で共通に使う選択肢

// ── 基本 ──
export const AGE_GROUPS = ["〜18歳", "19〜20歳", "21〜22歳", "23〜25歳", "26歳以上"];
export const GENDERS = ["女性", "男性", "その他", "回答しない"];
export const GRADES = ["学部1年", "学部2年", "学部3年", "学部4年", "修士", "博士", "その他・社会人"];
export const FIELD_TYPES = ["文系", "理系", "その他"];
export const LANGUAGES = ["日本語", "英語", "中国語", "韓国語", "ベトナム語", "その他"];
export const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県",
  "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
  "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県",
  "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県", "海外",
];

// ── A. 就活・進路（必須） ──
export const GRAD_YEARS = ["26卒", "27卒", "28卒", "29卒", "30卒以降", "既卒・その他"];
export const CAREER_PLANS = ["就職", "大学院進学", "起業", "留学", "未定"];
export const INDUSTRIES = [
  "IT・Web", "メーカー", "商社", "金融", "コンサル", "広告・マスコミ", "人材・教育",
  "不動産・建設", "小売・サービス", "旅行・観光", "公務員", "外資系", "まだ決めていない",
];
export const INTERN_COUNTS = ["0社", "1社", "2〜5社", "6社以上"];
export const JOB_SOURCES = [
  "マイナビ", "リクナビ", "OfferBox", "ワンキャリア", "外資就活", "企業の採用HP", "大学のキャリアセンター",
  "先輩・OB訪問", "友人", "TikTok", "YouTube", "Instagram", "X", "まだ集めていない",
];

// ── D. 直近3か月にしたこと（必須） ──
export const RECENT_ACTIONS = [
  "インターンに参加した", "アプリやゲームに課金した", "新しくサブスクを始めた", "引っ越し・部屋探しをした",
  "資格・語学の勉強を始めた", "海外に行った", "起業・副業を始めた", "新しいバイトを始めた",
  "ネットで1万円以上の買い物をした", "当てはまるものはない",
];

// ── B. 暮らしとお金（任意） ──
export const HOUSING = ["一人暮らし", "実家", "寮", "シェアハウス", "その他"];
export const BUDGETS = ["1万円未満", "1〜3万円", "3〜5万円", "5万円以上", "答えたくない"];
export const PT_FREQS = ["していない", "週1〜2日", "週3〜4日", "週5日以上"];
export const PAYMENTS = ["現金", "PayPay", "クレジットカード", "交通系IC", "楽天ペイ", "d払い", "Apple Pay", "その他"];
export const SUBSCRIPTIONS = ["Spotify", "Apple Music", "Netflix", "Amazonプライム", "YouTube Premium", "Disney+", "ChatGPTなどAI", "学習系アプリ", "なし"];

// ── C. スマホとSNS（任意） ──
export const PHONES = ["iPhone", "Android"];
// あなたを表すタグ（5つ以上で謝礼の対象、10個まで）
export const TAG_GROUPS: { name: string; tags: string[] }[] = [
  { name: "食べもの", tags: ["ラーメンファン", "カフェ巡り", "自炊派", "甘党", "お酒好き", "辛いもの好き", "焼肉好き", "食べ歩き", "コンビニ新作チェック", "健康志向"] },
  { name: "体・おでかけ", tags: ["筋肉まん", "ランナー", "サウナー", "アウトドア・キャンプ", "旅行好き", "一人旅派", "球技好き", "ダンス", "体育会", "朝型"] },
  { name: "趣味・エンタメ", tags: ["アニメ好き", "ゲーマー", "漫画好き", "推し活中", "音楽フェス好き", "カラオケ好き", "映画・ドラマ好き", "読書家", "K-POP・韓国好き", "写真好き"] },
  { name: "おしゃれ・暮らし", tags: ["古着好き", "コスメ好き", "ファッション好き", "ガジェット好き", "インテリア好き", "ペット好き", "夜型", "節約上手", "ポイ活", "ネットショッピング派"] },
  { name: "学び・キャリア", tags: ["英語学習者", "留学経験あり", "海外で働きたい", "資格勉強中", "プログラミング", "AI活用派", "起業に興味", "投資・NISA", "副業・フリーランス", "SNSで発信している"] },
];
export const TAGS = TAG_GROUPS.flatMap((g) => g.tags);

// 特に注目してほしい特徴（自由入力のキーワード。3つ以上で謝礼の対象）
export const HIGHLIGHTS_MIN = 3;
export const HIGHLIGHTS_MAX = 10;
export function splitKeywords(text: string): string[] {
  const out: string[] = [];
  for (const w of (text || "").split(/[、,，;；\n\r\s　]+/)) {
    const t = w.trim().slice(0, 30);
    if (t && !out.includes(t)) out.push(t);
  }
  return out.slice(0, HIGHLIGHTS_MAX);
}
export const TAGS_MIN = 5;
export const TAGS_MAX = 10;

// 会員番号の表示（例：12 → SV0012）。招待コードにもこれを使う
export const memberCode = (no: number | null | undefined) => (no == null ? "" : `SV${String(no).padStart(4, "0")}`);
// 招待コード・ニックネームの入力から、誰が招待したかを探す（大文字小文字・空白・@は無視）
const norm = (s: string | null | undefined) => (s || "").toLowerCase().replace(/[\s@　]/g, "");
// "code"＝会員番号（または旧コード）で招待された／"nickname"＝ニックネームで書かれた（同名がいるかもしれないので要確認）
export function inviteMatch(m: { referral: string | null }, inviter: { id: string; member_no: number | null; nickname: string | null }): "code" | "nickname" | null {
  const r = norm(m.referral);
  if (!r) return null;
  if (r === norm(memberCode(inviter.member_no)) || r === norm(refCode(inviter.id))) return "code";
  if (inviter.nickname && r === norm(inviter.nickname)) return "nickname";
  return null;
}
export const invitedBy = (m: { referral: string | null }, inviter: { id: string; member_no: number | null; nickname: string | null }) => inviteMatch(m, inviter) === "code";
// 送るべきモンスター引換券の枚数＝回答のお礼1枚（フォーム登録で、DM確認済みの人だけ）＋招待して「DM確認済み」になった人数
export const giftsOwed = (m: { source: string; verified_at?: string | null }, verifiedInvites: number) => (m.source === "form" && m.verified_at ? 1 : 0) + verifiedInvites;

// 日付を日本時間で表示（例：2026-12-28）
export const jstDate = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" }) : "—");

// 友達紹介：紹介者に1人につき支払う金額と、紹介コード（会員IDの先頭8文字）
export const REFERRAL_BONUS = 100;
export const refCode = (id: string) => (id || "").replace(/-/g, "").slice(0, 8);
// 回答時間の表示（秒 → 「4分12秒」）
export const fmtDuration = (s: number | null | undefined) => (s == null ? "—" : s < 60 ? `${s}秒` : `${Math.floor(s / 60)}分${String(s % 60).padStart(2, "0")}秒`);
export const REWARD_METHODS = ["PayPay", "現金（手渡し）"];
export const SNS_LIST = ["Instagram", "TikTok", "X", "YouTube", "LINE", "BeReal", "その他"];

// ── E. 参加のしかた（任意） ──
// お金と買い物・困りごと（2026-12-28 追加）
export const PLANS_TO_BUY = ["パソコン", "スマホ", "イヤホン・タブレットなどのガジェット", "旅行", "引っ越し", "資格・語学の講座", "ジム・フィットネス", "新しいサブスク", "就活サービス", "服・ファッション", "コスメ・美容", "運転免許", "特になし"];
export const SPENDING = ["食事・カフェ", "お酒・飲み会", "ファッション", "コスメ・美容", "推し活", "旅行", "自己投資（勉強・資格）", "ゲーム・アプリ課金", "趣味（スポーツ・音楽など）", "交際費・デート", "ガジェット", "貯金"];
export const SPENDING_MAX = 3;
export const PAINS = ["就活", "授業・課題", "研究", "バイト", "お金の管理", "住まい", "移動・通学", "人間関係", "健康・睡眠", "時間の使い方", "語学", "情報が多すぎて選べない", "特になし"];
export const BUY_INFO_SOURCES = ["TikTok", "Instagram", "YouTube", "X", "LINE", "友達・家族", "Google検索", "比較サイト・口コミサイト", "Amazon・楽天のレビュー", "AI（ChatGPTなど）", "店頭で見る", "特に調べない"];
export const PARTICIPATION = ["対面", "オンライン"];
export const TIME_SLOTS = ["平日の昼", "平日の夜", "土日"];

export type Member = {
  id: string;
  created_at: string;
  source: string;
  nickname: string | null;
  age_group: string | null;
  gender: string | null;
  prefecture: string | null;
  university: string | null;
  grade: string | null;
  field_type: string | null;
  faculty: string | null;
  nationality: string | null;
  languages: string[];
  is_international: boolean | null;
  grad_year: string | null;
  career_plan: string | null;
  target_industries: string[];
  intern_count: string | null;
  job_info_sources: string[];
  recent_actions: string[];
  housing: string | null;
  monthly_budget: string | null;
  part_time_freq: string | null;
  payment_methods: string[];
  subscriptions: string[];
  phone_os: string | null;
  main_sns: string | null;
  participation: string[];
  time_slots: string[];
  plans_to_buy: string[] | null;      // 今後3か月で買う・始める予定のもの
  spending_top: string[] | null;      // お金の使い道トップ3
  pain_points: string[] | null;       // 最近「不便・不満」を感じたジャンル
  buy_info_sources: string[] | null;  // 買う前に情報を集める場所
  tags: string[] | null;
  highlights: string[] | null;
  reward_method: string | null;
  open_answer: string | null;
  interests: string[];       // 旧項目（以前の登録のために残す）
  part_time: string | null;  // 旧項目
  job_hunting: string | null;// 旧項目
  apps: string | null;       // 旧項目
  contact_line: string | null;       // LINEの表示名
  contact_instagram: string | null;  // InstagramのユーザーID（@なし）
  contact_email: string | null;
  member_no: number | null;          // 会員番号（自動の連番）
  gifts_sent: number;                // 送ったモンスター引換券の枚数
  claim_pin: string | null;          // 受取コード（本人にだけ見せる4桁）
  verified_at: string | null;        // DMで会員番号と受取コードを確認した日時
  device_id: string | null;          // 端末ごとのランダムなID（重複の発見用）
  ip_hash: string | null;            // 回線のハッシュ（連続登録の制限・重複の参考）
  referral: string | null;
  answer_seconds: number | null;
  note: string | null;
  consent_at: string | null;
  reward: number | null;
  reward_paid: boolean;
  reward_paid_at: string | null;
};

// フォーム／AIから受け取ってよい項目（これ以外は保存しない）
export const MEMBER_FIELDS = [
  "nickname", "age_group", "gender", "prefecture", "university", "grade", "field_type", "faculty",
  "nationality", "languages", "is_international",
  "grad_year", "career_plan", "target_industries", "intern_count", "job_info_sources", "recent_actions",
  "housing", "monthly_budget", "part_time_freq", "payment_methods", "subscriptions",
  "phone_os", "main_sns", "participation", "time_slots", "plans_to_buy", "spending_top", "pain_points", "buy_info_sources", "open_answer", "tags", "highlights", "reward_method",
  "interests", "part_time", "job_hunting", "apps",
  "contact_line", "contact_instagram", "contact_email", "referral", "note", "answer_seconds",
] as const;
export type MemberField = (typeof MEMBER_FIELDS)[number];

const ARRAY_FIELDS = new Set<string>([
  "languages", "target_industries", "job_info_sources", "recent_actions", "payment_methods",
  "subscriptions", "participation", "time_slots", "plans_to_buy", "spending_top", "pain_points", "buy_info_sources", "tags", "highlights", "interests",
]);

export const LABELS: Record<MemberField, string> = {
  nickname: "ニックネーム", age_group: "年代", gender: "性別", prefecture: "都道府県",
  university: "大学", grade: "学年", field_type: "文系/理系", faculty: "学部・専攻",
  nationality: "国籍・出身", languages: "話せる言語", is_international: "留学生",
  grad_year: "卒業予定", career_plan: "卒業後の予定", target_industries: "志望業界", intern_count: "インターン参加社数",
  job_info_sources: "就活の情報源", recent_actions: "直近3か月にしたこと",
  housing: "住まい", monthly_budget: "自由に使えるお金（月）", part_time_freq: "バイトの頻度",
  payment_methods: "よく使う支払い", subscriptions: "払っているサブスク",
  phone_os: "スマホ", main_sns: "一番使うSNS", participation: "参加方法", time_slots: "参加しやすい時間",
  plans_to_buy: "3か月以内に買う・始める予定", spending_top: "お金の使い道トップ3", pain_points: "最近の不便・不満", buy_info_sources: "買う前の情報源",
  open_answer: "最近払ってよかったもの", tags: "あなたを表すタグ", highlights: "注目してほしい特徴", reward_method: "謝礼の受け取り方法",
  interests: "興味（旧）", part_time: "アルバイト（旧）", job_hunting: "就活状況（旧）", apps: "よく使うアプリ（旧）",
  contact_line: "LINEの表示名", contact_instagram: "InstagramのID", contact_email: "メール", referral: "招待者", note: "メモ", answer_seconds: "回答時間（秒）",
};

// 選択式の項目と、その選択肢
const CHOICES: Record<string, string[]> = {
  age_group: AGE_GROUPS, gender: GENDERS, grade: GRADES, field_type: FIELD_TYPES, languages: LANGUAGES,
  grad_year: GRAD_YEARS, career_plan: CAREER_PLANS, target_industries: INDUSTRIES, intern_count: INTERN_COUNTS,
  job_info_sources: JOB_SOURCES, recent_actions: RECENT_ACTIONS, housing: HOUSING, monthly_budget: BUDGETS,
  part_time_freq: PT_FREQS, payment_methods: PAYMENTS, subscriptions: SUBSCRIPTIONS, phone_os: PHONES,
  main_sns: SNS_LIST, participation: PARTICIPATION, time_slots: TIME_SLOTS,
  plans_to_buy: PLANS_TO_BUY, spending_top: SPENDING, pain_points: PAINS, buy_info_sources: BUY_INFO_SOURCES,
};

// CSV を Excel で開いたときに数式として動かないようにする
export function csvSafe(s: string): string {
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

// 受け取った値を、許可した項目だけ・正しい型に整える
export function cleanMember(input: any): Partial<Member> {
  const out: any = {};
  const str = (v: any, max = 120) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
  const arr = (v: any) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim().slice(0, 40)).slice(0, 20) : []);
  for (const k of MEMBER_FIELDS) {
    if (!(k in (input || {}))) continue;
    const v = input[k];
    if (ARRAY_FIELDS.has(k)) out[k] = arr(v);
    else if (k === "is_international") out[k] = typeof v === "boolean" ? v : null;
    else if (k === "note") out[k] = str(v, 2000);
    else if (k === "open_answer") out[k] = str(v, 1000);
    else if (k === "answer_seconds") { const n = Math.round(Number(v)); out[k] = Number.isFinite(n) && n > 0 ? Math.min(n, 86400) : null; }
    else out[k] = str(v);
  }
  if (out.prefecture && !PREFECTURES.includes(out.prefecture)) out.prefecture = null; // 都道府県より細かい住所は受け取らない
  // 選択肢の項目は、決められた選択肢以外を受け取らない（画面を通さない送信対策）
  for (const [k, list] of Object.entries(CHOICES)) {
    if (!(k in out) || out[k] == null) continue;
    if (Array.isArray(out[k])) out[k] = out[k].filter((v: string) => list.includes(v));
    else if (!list.includes(out[k])) out[k] = null;
  }
  if (out.target_industries) out.target_industries = out.target_industries.slice(0, 3);
  if (out.spending_top) out.spending_top = out.spending_top.slice(0, SPENDING_MAX);
  if (out.reward_method && !REWARD_METHODS.includes(out.reward_method)) out.reward_method = null;
  if (out.contact_instagram) out.contact_instagram = out.contact_instagram.replace(/^@+/, "").replace(/\s/g, "").slice(0, 40) || null;
  if (out.contact_line) out.contact_line = out.contact_line.slice(0, 40);
  if (out.referral) out.referral = out.referral.slice(0, 40);
  if (out.highlights) out.highlights = out.highlights.map((t: string) => t.slice(0, 30)).slice(0, HIGHLIGHTS_MAX);
  if (out.tags) out.tags = out.tags.filter((t: string) => TAGS.includes(t)).slice(0, TAGS_MAX);
  return out;
}

// 本名っぽいニックネームを弾く（例：山田 太郎／山田太郎／Taro Yamada）
export function looksLikeRealName(name: string): boolean {
  const n = (name || "").trim();
  const jp = "[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ー]";
  if (new RegExp(`^${jp}{1,5}[\\s　・]+${jp}{1,6}$`, "u").test(n)) return true; // 姓 名（スペース区切り）
  if (/^\p{Script=Han}{3,5}$/u.test(n)) return true;                                 // 漢字3〜5文字のフルネーム
  if (/^[A-Z][a-z]+[\s.]+[A-Z][a-z]+$/.test(n)) return true;                        // Taro Yamada
  return false;
}
export const REAL_NAME_MSG = "ニックネームに本名は使えません（例：たろう、Taro、ラーメン好き）";

// 必須チェック（フォームとサーバーで共通）
export function missingRequired(m: any): string | null {
  if (!m.nickname) return "ニックネーム";
  if (!m.gender) return "性別";
  if (!m.prefecture) return "都道府県";
  if (!m.university) return "大学名";
  if (!m.grade) return "学年";
  if (!m.field_type) return "文系／理系";
  if (!m.faculty) return "学部・専攻";
  if (typeof m.is_international !== "boolean") return "留学生かどうか";
  if (!m.nationality) return "国籍・出身";
  if (!m.grad_year) return "卒業予定";
  if (!m.career_plan) return "卒業後の予定";
  if (!m.target_industries?.length) return "志望業界";
  if (!m.intern_count) return "インターン参加社数";
  if (!m.job_info_sources?.length) return "就活の情報源";
  if (!m.recent_actions?.length) return "直近3か月にしたこと";
  if (!Array.isArray(m.tags) || m.tags.length < TAGS_MIN) return `あなたを表すタグ（${TAGS_MIN}つ以上）`;
  if (!m.participation?.length) return "インタビューに参加できる方法";
  if (!m.time_slots?.length) return "インタビューに参加しやすい時間帯";
  if (!m.housing) return "住まい";
  if (!m.monthly_budget) return "月に自由に使えるお金";
  if (!m.part_time_freq) return "アルバイトの頻度";
  if (!m.payment_methods?.length) return "よく使う支払い方法";
  if (!m.subscriptions?.length) return "毎月お金を払っているサブスク";
  if (!m.phone_os) return "スマホ";
  if (!m.main_sns) return "一番長く使うSNS";
  if (!m.plans_to_buy?.length) return "3か月以内に買う・始める予定のもの";
  if (!m.spending_top?.length) return "お金の使い道";
  if (!m.pain_points?.length) return "最近「不便・不満」を感じたこと";
  if (!m.buy_info_sources?.length) return "買う前に情報を集める場所";
  return null;
}

// ───────── 謝礼（回答した項目ごとに加算。必須だけで300円、全部で500円が上限） ─────────
export const REWARD_MAX = 500;
export const REQUIRED_KEYS = [
  "nickname", "prefecture", "university", "grade", "field_type", "is_international",
  "grad_year", "career_plan", "target_industries", "intern_count", "job_info_sources", "recent_actions",
  "tags", "participation", "time_slots",
];
export const REWARDS: Record<string, number> = {
  // 必須（合計300円）
  nickname: 10, prefecture: 10, university: 10, grade: 10, field_type: 10, is_international: 10,
  grad_year: 10, career_plan: 10, target_industries: 30, intern_count: 20, job_info_sources: 30,
  recent_actions: 40,
  tags: 60, // あなたを表すタグを5つ以上
  participation: 20, time_slots: 20,
  // 任意（合計200円）
  gender: 10, faculty: 10, nationality: 10,
  housing: 10, monthly_budget: 10, part_time_freq: 10, payment_methods: 10, subscriptions: 10,
  phone_os: 10, main_sns: 10,
  highlights: 100, // 注目してほしい特徴をキーワード3つ以上
};
// 必須だけ答えたときの金額（表示用。REWARDS から自動で計算）
export const REQUIRED_REWARD = REQUIRED_KEYS.reduce((a, k) => a + (REWARDS[k] || 0), 0);
export const OPEN_ANSWER_MIN = 20; // 自由記述はこの文字数以上で謝礼の対象

export function isAnswered(key: string, v: any): boolean {
  if (key === "open_answer") return typeof v === "string" && v.trim().length >= OPEN_ANSWER_MIN;
  if (key === "highlights") return Array.isArray(v) && v.length >= HIGHLIGHTS_MIN;
  if (key === "tags") return Array.isArray(v) && v.length >= TAGS_MIN;
  if (key === "is_international") return typeof v === "boolean";
  if (Array.isArray(v)) return v.length > 0;
  return typeof v === "string" ? v.trim().length > 0 : v != null;
}

export function calcReward(m: any): number {
  let sum = 0;
  for (const [k, yen] of Object.entries(REWARDS)) if (isAnswered(k, m?.[k])) sum += yen;
  return Math.min(sum, REWARD_MAX); // どんな場合も上限を超えない
}
