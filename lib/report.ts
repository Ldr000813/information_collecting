// 企業向けレポートの集計（匿名の合計だけ。個人が分かる項目は使わない）
// ・人数が少ない項目（MIN_SHOW 人未満）は数を出さず「少数」と表示する
// ・ニックネーム・注目してほしい特徴（自由記述）・招待者・連絡先・メモは読まない
// ・国籍、都道府県、大学は細かく出さず、大きな区分にまとめる

export const MIN_SHOW = 3;

export type ReportRow = {
  member_no?: number | null;
  gender?: string | null; prefecture?: string | null; university?: string | null; grade?: string | null;
  field_type?: string | null; nationality?: string | null; is_international?: boolean | null;
  grad_year?: string | null; career_plan?: string | null; target_industries?: string[] | null; intern_count?: string | null;
  job_info_sources?: string[] | null; recent_actions?: string[] | null; housing?: string | null; monthly_budget?: string | null;
  subscriptions?: string[] | null; main_sns?: string | null; participation?: string[] | null; time_slots?: string[] | null;
  spending_top?: string[] | null; pain_points?: string[] | null; tags?: string[] | null;
};
// DB から読む列（この一覧にない列は読まない）
export const REPORT_COLUMNS = "member_no,gender,prefecture,university,grade,field_type,nationality,is_international,grad_year,career_plan,target_industries,intern_count,job_info_sources,recent_actions,housing,monthly_budget,subscriptions,main_sns,participation,time_slots,spending_top,pain_points,tags";

export type Bar = { label: string; count: number; pct: number; few: boolean };
export type Segment = { label: string; hint: string; count: number; few: boolean };

const NOT_ANSWER = ["答えたくない", "当てはまるものはない", "なし", "まだ集めていない", "まだ決めていない", "特になし", "その他", ""];

function normUniv(u?: string | null) {
  const s = (u || "").trim();
  if (!s) return "";
  if (/同志社|d[oō]shisha/i.test(s)) return "同志社大学";
  return "その他の大学";
}
const isJapan = (r: ReportRow) => !r.is_international && (!r.nationality || /日本|japan/i.test(r.nationality));

function count(rows: ReportRow[], pick: (r: ReportRow) => string | string[] | null | undefined, opts: { order?: string[]; keepNone?: boolean; denom?: number } = {}): Bar[] {
  const c = new Map<string, number>();
  let answered = 0;
  for (const r of rows) {
    const v = pick(r);
    const list = (Array.isArray(v) ? v : [v]).map((x) => (x || "").trim()).filter(Boolean);
    if (!list.length) continue;
    answered++;
    for (const x of new Set(list)) c.set(x, (c.get(x) || 0) + 1);
  }
  const denom = opts.denom ?? answered;
  let items = [...c.entries()].filter(([k]) => opts.keepNone || !NOT_ANSWER.includes(k));
  if (opts.order) items.sort((a, b) => idx(opts.order!, a[0]) - idx(opts.order!, b[0]));
  else items.sort((a, b) => b[1] - a[1]);
  return items.map(([label, n]) => ({ label, count: n, pct: denom ? Math.round((n / denom) * 100) : 0, few: n < MIN_SHOW }));
}
function idx(order: string[], k: string) { const i = order.indexOf(k); return i < 0 ? 999 : i; }

// 人数の少ない項目はまとめて「その他（少数）」にする（並びを保つ必要のない一覧用）
function foldFew(bars: Bar[], max = 99): Bar[] {
  const keep = bars.filter((b) => !b.few).slice(0, max);
  const rest = bars.filter((b) => !keep.includes(b));
  if (!rest.length) return keep;
  return [...keep, { label: "その他", count: 0, pct: 0, few: true }];
}

const has = (arr: string[] | null | undefined, ...xs: string[]) => !!arr?.some((v) => xs.includes(v));

export function buildReport(all: ReportRow[], exclude: number[] = []) {
  const rows = all.filter((r) => !(r.member_no != null && exclude.includes(r.member_no)));
  const n = rows.length;
  const pct = (k: number) => (n ? Math.round((k / n) * 100) : 0);
  const k = (f: (r: ReportRow) => boolean) => rows.filter(f).length;

  const rikei = k((r) => r.field_type === "理系");
  const bunkei = k((r) => r.field_type === "文系");
  const intl = k((r) => !isJapan(r));
  const online = k((r) => has(r.participation, "オンライン"));
  const doshisha = k((r) => normUniv(r.university) === "同志社大学");
  const job27 = k((r) => r.grad_year === "27卒");

  const kpis = [
    { label: "登録している学生", value: `${n}名`, sub: doshisha === n ? "全員が同志社大学" : `同志社大学 ${doshisha}名` },
    { label: "理系 ／ 文系", value: `${rikei} ／ ${bunkei}`, sub: "理系・文系のどちらにも聞けます" },
    { label: "留学生・海外出身", value: intl < MIN_SHOW && intl > 0 ? "少数" : `${intl}名`, sub: intl < MIN_SHOW ? "" : `全体の${pct(intl)}%` },
    { label: "オンライン参加OK", value: `${pct(online)}%`, sub: "Zoom等で15〜30分のインタビュー" },
  ];

  const GRADE_ORDER = ["学部1年", "学部2年", "学部3年", "学部4年", "修士", "博士", "その他・社会人"];
  const GRAD_ORDER = ["26卒", "27卒", "28卒", "29卒", "30卒以降", "既卒・その他"];
  const BUDGET_ORDER = ["1万円未満", "1〜3万円", "3〜5万円", "5万円以上"];
  const INTERN_ORDER = ["0社", "1社", "2〜5社", "6社以上"];

  const sections = [
    {
      id: "who", title: "どんな学生が登録しているか", lead: "学年・卒業年・進路。就活生にも、大学院に進む理系学生にも話が聞けます。",
      charts: [
        { title: "学年", bars: count(rows, (r) => r.grade, { order: GRADE_ORDER }) },
        { title: "卒業予定", bars: count(rows, (r) => r.grad_year, { order: GRAD_ORDER }) },
        { title: "卒業後の予定", bars: count(rows, (r) => r.career_plan) },
        { title: "住まい", bars: count(rows, (r) => r.housing) },
        { title: "性別", bars: count(rows, (r) => r.gender) },
        { title: "出身", bars: count(rows, (r) => (isJapan(r) ? "日本" : "海外（留学生など）")) },
      ],
    },
    {
      id: "job", title: "就活・キャリア", lead: "志望業界やインターン経験、情報をどこから得ているか。",
      charts: [
        { title: "志望業界（複数回答）", bars: foldFew(count(rows, (r) => r.target_industries), 8), multi: true },
        { title: "インターンに参加した社数", bars: count(rows, (r) => r.intern_count, { order: INTERN_ORDER }) },
        { title: "就活の情報源（複数回答）", bars: foldFew(count(rows, (r) => r.job_info_sources), 8), multi: true },
        { title: "この3か月でしたこと（複数回答）", bars: foldFew(count(rows, (r) => r.recent_actions), 8), multi: true },
      ],
    },
    {
      id: "life", title: "お金と暮らし", lead: "自由に使えるお金や、日常でお金を払っているサービス。商品・サービスの検証に。",
      charts: [
        { title: "月に自由に使えるお金", bars: count(rows, (r) => r.monthly_budget, { order: BUDGET_ORDER }) },
        { title: "払っているサブスク（複数回答）", bars: foldFew(count(rows, (r) => r.subscriptions), 8), multi: true },
        { title: "一番長く使うSNS", bars: foldFew(count(rows, (r) => r.main_sns)) },
        { title: "お金の使い道トップ3（複数回答）", bars: foldFew(count(rows, (r) => r.spending_top), 8), multi: true, newQ: true },
        { title: "最近「不便・不満」を感じたこと（複数回答）", bars: foldFew(count(rows, (r) => r.pain_points), 8), multi: true, newQ: true },
      ],
    },
  ];
  // 新しく追加した質問は、答えた人が少ないうちは「集計中」にする
  const answeredOf = (key: keyof ReportRow) => rows.filter((r) => Array.isArray(r[key]) && (r[key] as string[]).length > 0).length;
  const newQAnswered = { spending: answeredOf("spending_top"), pains: answeredOf("pain_points") };

  const tags = count(rows, (r) => r.tags).filter((b) => !b.few).slice(0, 24);

  const T = (r: ReportRow, ...xs: string[]) => has(r.tags, ...xs);
  const segDefs: { label: string; hint: string; f: (r: ReportRow) => boolean }[] = [
    { label: "27卒の就活生", hint: "卒業後は就職予定", f: (r) => r.grad_year === "27卒" && r.career_plan === "就職" },
    { label: "大学院に進む理系学生", hint: "研究・開発の現場に近い層", f: (r) => r.field_type === "理系" && r.career_plan === "大学院進学" },
    { label: "メーカー志望", hint: "志望業界にメーカー", f: (r) => has(r.target_industries, "メーカー") },
    { label: "IT・Web志望", hint: "志望業界にIT・Web", f: (r) => has(r.target_industries, "IT・Web") },
    { label: "インターン未経験", hint: "これから就活を始める層", f: (r) => r.intern_count === "0社" },
    { label: "インターン2社以上", hint: "就活に積極的な層", f: (r) => r.intern_count === "2〜5社" || r.intern_count === "6社以上" },
    { label: "一人暮らし", hint: "家計を自分で回している", f: (r) => r.housing === "一人暮らし" },
    { label: "月5万円以上を自由に使える", hint: "購買力の高い層", f: (r) => r.monthly_budget === "5万円以上" },
    { label: "生成AIを使っている", hint: "AIのサブスク契約 or AI活用派", f: (r) => has(r.subscriptions, "ChatGPTなどAI") || T(r, "AI活用派") },
    { label: "英語学習・留学経験あり", hint: "英語学習者・留学経験・海外志向", f: (r) => T(r, "英語学習者", "留学経験あり", "海外で働きたい") },
    { label: "留学生・海外出身", hint: "日本の生活・就活を外から見る視点", f: (r) => !isJapan(r) },
    { label: "グルメ・カフェ好き", hint: "ラーメン・カフェ巡り・食べ歩き など", f: (r) => T(r, "ラーメンファン", "カフェ巡り", "食べ歩き", "焼肉好き", "辛いもの好き", "甘党") },
    { label: "旅行・アウトドア好き", hint: "旅行・一人旅・キャンプ", f: (r) => T(r, "旅行好き", "一人旅派", "アウトドア・キャンプ") },
    { label: "アニメ・漫画・ゲーム好き", hint: "エンタメ・サブカル", f: (r) => T(r, "アニメ好き", "漫画好き", "ゲーマー") },
  ];
  const segments: Segment[] = segDefs
    .map((s) => { const c = k(s.f); return { label: s.label, hint: s.hint, count: c, few: c < MIN_SHOW }; })
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);

  const slots = count(rows, (r) => r.time_slots, { order: ["平日の昼", "平日の夜", "土日"] });

  return { n, kpis, sections, tags, segments, slots, online: pct(online), job27, newQAnswered };
}
export type Report = ReturnType<typeof buildReport>;

// 外に出す形：人数の少ない項目は数そのものを消す（ブラウザに届く JSON にも残さない）
export function publicReport(r: Report) {
  const bar = (b: Bar) => (b.few ? { label: b.label, count: null, pct: null, few: true } : b);
  return {
    n: r.n,
    kpis: r.kpis,
    sections: r.sections.map((s) => ({
      ...s,
      charts: s.charts.map((c: any) => {
        const pending = c.newQ && (c.title.startsWith("お金") ? r.newQAnswered.spending : r.newQAnswered.pains) < MIN_SHOW * 2;
        return { title: c.title, multi: !!c.multi, pending, bars: pending ? [] : c.bars.map(bar) };
      }),
    })),
    tags: r.tags.map((t) => ({ label: t.label, count: t.count })),
    segments: r.segments.map((s) => (s.few ? { label: s.label, hint: s.hint, count: null, few: true } : s)),
    slots: r.slots.map(bar),
    online: r.online,
    minShow: MIN_SHOW,
  };
}
export type PublicReport = ReturnType<typeof publicReport>;
