import type { Metadata } from "next";
import { db } from "@/lib/server";
import { buildReport, REPORT_COLUMNS, MIN_SHOW, type Bar, type ReportRow } from "@/lib/report";
import { OPERATOR } from "@/lib/operator";

// 企業向け：いま登録している学生の概要（匿名の合計だけ）
export const revalidate = 600; // 10分ごとに最新の登録を反映
export const metadata: Metadata = {
  title: "登録学生の概要 ｜ 学生の声リサーチ",
  description: "学生の声リサーチに登録している大学生の属性・就活・暮らしの概要（匿名の集計）",
  robots: { index: false, follow: false },
};

async function load(): Promise<ReportRow[] | null> {
  try {
    const { data, error } = await db().from("members").select(REPORT_COLUMNS);
    if (error) throw error;
    return (data || []) as ReportRow[];
  } catch {
    return null;
  }
}
// 集計から外す会員番号（テスト登録など）。Vercel の環境変数 REPORT_EXCLUDE に「3,4,9」のように書く
function excluded(): number[] {
  return (process.env.REPORT_EXCLUDE || "").split(/[,\s]+/).map((x) => parseInt(x.replace(/^SV0*/i, ""), 10)).filter((x) => Number.isFinite(x));
}

function Bars({ bars, multi }: { bars: Bar[]; multi?: boolean }) {
  const max = Math.max(1, ...bars.map((b) => b.count));
  return (
    <ul className="rp-bars">
      {bars.map((b) => (
        <li key={b.label} className={b.few ? "few" : ""}>
          <span className="rp-bl">{b.label}</span>
          <span className="rp-track"><i style={{ width: b.few ? "6%" : `${Math.max(4, (b.count / max) * 100)}%` }} /></span>
          <span className="rp-bv">{b.few ? (b.count ? "少数" : "少数") : <><b>{b.count}</b>名<small>{b.pct}%</small></>}</span>
        </li>
      ))}
      {multi && <li className="rp-foot">※複数回答。%は回答者に占める割合</li>}
    </ul>
  );
}

export default async function ReportPage() {
  const rows = await load();
  const updated = new Date().toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo", year: "numeric", month: "long", day: "numeric" });
  if (!rows) {
    return <main className="rp"><div className="rp-wrap"><h1>ただいま表示できません</h1><p>時間をおいてもう一度お試しください。</p></div></main>;
  }
  const r = buildReport(rows, excluded());

  return (
    <main className="rp">
      <header className="rp-hero">
        <div className="rp-wrap">
          <div className="rp-eyebrow">STUDENT VOICE RESEARCH ｜ 企業・起業家の方へ</div>
          <h1>いま、こんな学生に<br />話を聞けます</h1>
          <p className="rp-lead">「学生の声リサーチ」に登録している大学生の概要です。条件に合う学生に、15〜30分のインタビューとアンケートをお願いできます。</p>
          <div className="rp-asof">{updated} 時点 ・ 登録 {r.n}名（随時増えています）</div>
        </div>
      </header>

      <div className="rp-wrap">
        <section className="rp-kpis" id="kpis">
          {r.kpis.map((k) => (
            <div key={k.label} className="rp-kpi"><small>{k.label}</small><b>{k.value}</b><em>{k.sub}</em></div>
          ))}
        </section>

        <section className="rp-sec" id="segments">
          <h2>こんな条件の学生を集められます</h2>
          <p className="rp-sub">よくあるご依頼の条件と、いま該当する人数です。条件は組み合わせられます（例：27卒 × メーカー志望 × 一人暮らし）。</p>
          <div className="rp-segs">
            {r.segments.map((s) => (
              <div key={s.label} className={"rp-seg" + (s.few ? " few" : "")}>
                <div className="rp-seg-n">{s.few ? <span>募集中</span> : <><b>{s.count}</b>名</>}</div>
                <div className="rp-seg-t"><b>{s.label}</b><small>{s.hint}</small></div>
              </div>
            ))}
          </div>
        </section>

        {r.sections.map((sec) => (
          <section key={sec.id} className="rp-sec" id={sec.id}>
            <h2>{sec.title}</h2>
            <p className="rp-sub">{sec.lead}</p>
            <div className="rp-grid">
              {sec.charts.map((c: any) => {
                const fewAnswers = c.newQ && (c.title.startsWith("お金") ? r.newQAnswered.spending : r.newQAnswered.pains) < MIN_SHOW * 2;
                return (
                  <div key={c.title} className="rp-card">
                    <h3>{c.title}</h3>
                    {fewAnswers ? <p className="rp-empty">新しく追加した質問です。回答が集まりしだい表示します。</p> : <Bars bars={c.bars} multi={c.multi} />}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <section className="rp-sec" id="tags">
          <h2>趣味・ライフスタイル</h2>
          <p className="rp-sub">学生が「自分に当てはまる」と選んだタグ（1人5〜10個）。好きなことが近い学生に、商品やサービスの感想を聞けます。</p>
          <div className="rp-tags">
            {r.tags.map((t) => <span key={t.label} className="rp-tag">{t.label}<b>{t.count}</b></span>)}
          </div>
        </section>

        <section className="rp-sec" id="interview">
          <h2>インタビューの受けやすさ</h2>
          <div className="rp-grid">
            <div className="rp-card"><h3>参加しやすい時間帯（複数回答）</h3><Bars bars={r.slots} multi /></div>
            <div className="rp-card rp-note">
              <h3>オンラインで参加できる学生</h3>
              <div className="rp-big">{r.online}<small>%</small></div>
              <p>Zoom・Google Meet などで15〜30分。対面を希望する学生もいます。</p>
            </div>
          </div>
        </section>

        <section className="rp-sec rp-flow" id="flow">
          <h2>ご依頼の流れ</h2>
          <ol>
            <li><b>聞きたいことと条件を相談</b><span>テーマと「どんな学生に聞きたいか」を伺います。</span></li>
            <li><b>条件に合う学生に声かけ</b><span>上の登録者から、条件に合う学生へ個別にご案内します。</span></li>
            <li><b>インタビュー ＋ アンケート</b><span>アンケートを作成し、15分ほどのインタビューのあと同じ学生に回答してもらいます。</span></li>
            <li><b>匿名でまとめてお渡し</b><span>生の声とアンケート結果を、個人が分からない形でお届けします。</span></li>
          </ol>
          <div className="rp-cta">
            <a className="btn" href={OPERATOR.businessSite} target="_blank" rel="noopener">サービス内容・料金を見る</a>
            <a className="btn ghost" href={`mailto:${OPERATOR.email}?subject=${encodeURIComponent("学生の声リサーチへの相談")}`}>メールで相談する</a>
          </div>
        </section>

        <section className="rp-privacy" id="privacy">
          <h3>個人情報の取り扱いについて</h3>
          <ul>
            <li>このページは匿名の集計だけです。名前・連絡先など、個人が分かる情報は企業にお渡ししません。</li>
            <li>人数が{MIN_SHOW}名に満たない項目は、個人が推測されないよう数を出さず「少数」「募集中」と表示しています。</li>
            <li>学生は利用規約とプライバシーポリシーに同意して登録しています。インタビュー後に企業から学生へ直接の勧誘はお控えください。</li>
          </ul>
          <p className="rp-src">集計元：学生の声リサーチ 登録フォームの回答（{r.n}名、{updated}時点）。登録が増えると自動で更新されます。</p>
        </section>
        <footer className="rp-footer">{OPERATOR.name} ・ <a href={`/about`}>運営者情報</a> ・ <a href={`/privacy`}>プライバシーポリシー</a></footer>
      </div>
    </main>
  );
}
