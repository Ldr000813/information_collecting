// フォーム・管理画面・AI抽出で共通に使う選択肢

export const AGE_GROUPS = ["〜18歳", "19〜20歳", "21〜22歳", "23〜25歳", "26歳以上"];
export const GENDERS = ["女性", "男性", "その他", "回答しない"];
export const GRADES = ["学部1年", "学部2年", "学部3年", "学部4年", "修士", "博士", "その他・社会人"];
export const FIELD_TYPES = ["文系", "理系", "その他"];
export const LANGUAGES = ["日本語", "英語", "中国語", "韓国語", "ベトナム語", "その他"];
export const INTERESTS = [
  "IT・テック", "起業・ビジネス", "就活・キャリア", "語学・留学", "旅行・観光", "食・グルメ",
  "ファッション・美容", "エンタメ・ゲーム", "スポーツ・健康", "地域・社会課題", "お金・投資",
];
export const PART_TIMES = ["なし", "飲食", "塾・家庭教師", "小売・接客", "オフィス・IT", "その他"];
export const JOB_HUNTING = ["まだ考えていない", "情報収集中", "インターン参加中", "選考中", "内定あり", "進学予定"];
export const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県",
  "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
  "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県",
  "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県", "海外",
];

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
  interests: string[];
  part_time: string | null;
  job_hunting: string | null;
  apps: string | null;
  contact_line: string | null;
  contact_email: string | null;
  referral: string | null;
  note: string | null;
  consent_at: string | null;
};

// フォーム／AIから受け取ってよい項目（これ以外は保存しない）
export const MEMBER_FIELDS = [
  "nickname", "age_group", "gender", "prefecture", "university", "grade", "field_type", "faculty",
  "nationality", "languages", "is_international", "interests", "part_time", "job_hunting", "apps",
  "contact_line", "contact_email", "referral", "note",
] as const;
export type MemberField = (typeof MEMBER_FIELDS)[number];

export const LABELS: Record<MemberField, string> = {
  nickname: "ニックネーム", age_group: "年代", gender: "性別", prefecture: "都道府県",
  university: "大学", grade: "学年", field_type: "文系/理系", faculty: "学部・専攻",
  nationality: "国籍・出身", languages: "話せる言語", is_international: "留学生",
  interests: "興味", part_time: "アルバイト", job_hunting: "就活状況", apps: "よく使うアプリ",
  contact_line: "LINE ID", contact_email: "メール", referral: "紹介者", note: "メモ",
};

// 受け取った値を、許可した項目だけ・正しい型に整える
export function cleanMember(input: any): Partial<Member> {
  const out: any = {};
  const str = (v: any, max = 120) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
  const arr = (v: any) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim().slice(0, 40)).slice(0, 20) : []);
  for (const k of MEMBER_FIELDS) {
    if (!(k in (input || {}))) continue;
    const v = input[k];
    if (k === "languages" || k === "interests") out[k] = arr(v);
    else if (k === "is_international") out[k] = typeof v === "boolean" ? v : null;
    else if (k === "note") out[k] = str(v, 2000);
    else out[k] = str(v);
  }
  if (out.prefecture && !PREFECTURES.includes(out.prefecture)) out.prefecture = null; // 都道府県より細かい住所は受け取らない
  return out;
}
