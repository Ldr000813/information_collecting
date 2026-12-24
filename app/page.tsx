"use client";
import { useEffect, useState } from "react";
import {
  GENDERS, REWARD_METHODS, PREFECTURES, GRADES, FIELD_TYPES,
  GRAD_YEARS, CAREER_PLANS, INDUSTRIES, INTERN_COUNTS, JOB_SOURCES, RECENT_ACTIONS,
  HOUSING, BUDGETS, PT_FREQS, PAYMENTS, SUBSCRIPTIONS, PHONES, SNS_LIST, PARTICIPATION, TIME_SLOTS,
  missingRequired, looksLikeRealName, REAL_NAME_MSG, TAG_GROUPS, TAGS_MIN, TAGS_MAX, REWARDS, REFERRAL_BONUS, REWARD_MAX, REQUIRED_REWARD, HIGHLIGHTS_MIN, HIGHLIGHTS_MAX, splitKeywords, calcReward, isAnswered,
} from "@/lib/fields";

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
const PI_KEYS = ["nickname", "gender", "prefecture", "university", "grade", "field_type", "faculty", "is_international"];
const PI_TOTAL = PI_KEYS.reduce((a, k) => a + (REWARDS[k] || 0), 0);

// このアンケートの目的と、今後の流れ（登録前・登録後の両方で表示）
function About({ compact }: { compact?: boolean }) {
  return (
    <div className="card about">
      {!compact && (
        <>
          <h2>このアンケートについて</h2>
          <p className="about-lead">回答をもとに、<b>あなたの声を必要としている企業</b>をご紹介します。企業との<b>30分のオンラインインタビュー</b>に参加すると、<b>謝礼2,000円以上</b>をお支払いします。</p>
          <div className="about-ex">
            <div className="ex-h">たとえば、こんな案件</div>
            <ul>
              <li><span>スポーツ好き</span>スポーツメーカーから「練習で困っていること」のインタビュー／新しく開発した商品のモニター</li>
              <li><span>コスメ好き</span>化粧品ブランドの新商品を試して感想を話す</li>
              <li><span>就活中</span>就活サービスの使いにくいところを聞かせてほしい</li>
            </ul>
          </div>
        </>
      )}
      <div className="ex-h" style={{ marginTop: compact ? 0 : 14 }}>今後の流れ</div>
      <ol className="flow">
        <li><b>このアンケートに回答</b><small>約5分・謝礼 最大{REWARD_MAX.toLocaleString()}円</small></li>
        <li><b>あなたに合う案件をLINE・Instagramでご案内</b><small>回答内容に合う企業の案件だけをお送りします</small></li>
        <li><b>30分のオンラインインタビュー</b><small>謝礼 2,000円以上／案件ごとに金額をお知らせします</small></li>
      </ol>
      <p className="note" style={{ marginTop: 8 }}>案件への参加は毎回自由です。興味のあるものだけ参加してください。</p>
    </div>
  );
}

function Chips({ list, value, multi, max, onChange }: { list: string[]; value: any; multi?: boolean; max?: number; onChange: (v: any) => void }) {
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
            {x}
          </button>
        );
      })}
    </div>
  );
}

const Req = () => <em>必須</em>;

export default function Register() {
  const [f, setF] = useState<F>(INIT);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [closed, setClosed] = useState<boolean | null>(null); // null = 確認中
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));
  const [reward, setReward] = useState(0);
  const [myRef, setMyRef] = useState("");
  const [copied, setCopied] = useState(false);
  const [hlText, setHlText] = useState("");
  const now = calcReward(f);
  const piNow = PI_KEYS.reduce((a, k) => a + (isAnswered(k, f[k]) ? REWARDS[k] : 0), 0);
  const Y = ({ k }: { k: string }) => <b className={"yen" + (isAnswered(k, f[k]) ? " got" : "")}>+{REWARDS[k]}円</b>;

  useEffect(() => {
    fetch("/api/status", { cache: "no-store" }).then((r) => r.json()).then((d) => setClosed(d?.open === false)).catch(() => setClosed(false));
  }, []);

  useEffect(() => {
    const ref = new URLSearchParams(location.search).get("ref");
    if (ref) set("referral", ref.slice(0, 60));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const miss = missingRequired({ ...f, nickname: f.nickname.trim(), university: f.university.trim() });
    if (miss) return setErr(`「${miss}」を入力してください`);
    if (looksLikeRealName(f.nickname)) return setErr(REAL_NAME_MSG);
    if (!consent) return setErr("内容を確認して、同意にチェックしてください");
    setBusy(true);
    const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, consent: true }) });
    setBusy(false);
    if (r.status === 409) { setClosed(true); scrollTo(0, 0); return; }
    if (r.ok) { const d = await r.json().catch(() => ({})); setReward(typeof d.reward === "number" ? d.reward : now); if (typeof d.ref === "string") setMyRef(d.ref); setDone(true); scrollTo(0, 0); }
    else setErr((await r.json().catch(() => ({}))).error || "登録に失敗しました。時間をおいてもう一度お試しください。");
  }

  if (closed === null) {
    return <div className="top" style={{ minHeight: "100vh" }}><div className="wrap"><div className="eyebrow">STUDENT VOICE RESEARCH</div><h1>学生の声リサーチ</h1><p>読み込み中…</p></div></div>;
  }
  if (closed) {
    return (
      <>
        <div className="top"><div className="wrap"><div className="eyebrow">STUDENT VOICE RESEARCH</div><h1>学生の声リサーチ<br />協力メンバー登録</h1></div></div>
        <div className="wrap" style={{ paddingBottom: 40 }}>
          <div className="card closed-card">
            <h2>現在、募集を締め切っています</h2>
            <p>申し訳ありません。協力メンバーの登録が予定の人数に達したため、ただいま募集を締め切っています。</p>
            <p className="note" style={{ marginTop: 10 }}>募集を再開するときは、あらためてお知らせします。ご関心をお寄せいただき、ありがとうございました。</p>
          </div>
        </div>
      </>
    );
  }

  if (done) {
    return (
      <>
        <div className="top"><div className="wrap"><h1>登録ありがとうございます！</h1><p>条件に合う調査があったときに、運営のLINEまたはInstagramからご案内します。</p></div></div>
        <div className="wrap" style={{ paddingBottom: 40 }}>
          <div className="card reward-done">
            <div className="rd-l">今回の謝礼</div>
            <div className="rd-n">{reward.toLocaleString()}<small>円</small></div>
            <ol className="rd-steps">
              <li>下のボタンから、運営のLINEを友だち追加、またはInstagramをフォロー（どちらか一方でOK）</li>
              <li>LINEまたはInstagramのDMで「登録しました。ニックネーム：<b>{f.nickname || "（ニックネーム）"}</b>」と送る</li>
              <li>{f.reward_method === "PayPay" ? "PayPayで送金します（受け取り用のPayPay IDをDMで教えてください）" : "手渡しの日時・場所をDMでご相談します"}</li>
            </ol>
            <a className="btn full" href="https://line.me/ti/p/~ldr987654321" target="_blank" rel="noopener" style={{ background: "#06C755" }}>LINEを追加して謝礼を受け取る</a>
            <a className="btn full ig" href="https://www.instagram.com/li1024billion/" target="_blank" rel="noopener" style={{ marginTop: 8 }}>Instagramで受け取る（@li1024billion）</a>
            <p className="note" style={{ marginTop: 10 }}>LINE ID：ldr987654321　／　Instagram：@li1024billion<br />登録内容の変更・削除も、いつでもLINE・Instagram または liderun26@gmail.com までご連絡ください。</p>
          </div>
          {myRef && (() => {
            const link = `${location.origin}/?ref=${myRef}`;
            const msg = `大学生向けのアンケート（5分・謝礼最大${REWARD_MAX}円）に登録したよ。よかったらどうぞ！ ${link}`;
            return (
              <div className="card referral">
                <h2>友達を紹介すると、1人につき <span>+{REFERRAL_BONUS}円</span></h2>
                <p className="note">下のリンクから友達が登録すると、紹介したあなたに1人につき{REFERRAL_BONUS}円をお支払いします（受け取り方法は今回と同じです）。</p>
                <div className="ref-link">{link}</div>
                <div className="row" style={{ marginTop: 8 }}>
                  <button type="button" className="btn sm" onClick={() => { navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }}>{copied ? "コピーしました" : "リンクをコピー"}</button>
                  <a className="btn sm" style={{ background: "#06C755" }} href={`https://line.me/R/msg/text/?${encodeURIComponent(msg)}`} target="_blank" rel="noopener">LINEで送る</a>
                </div>
                <p className="note" style={{ marginTop: 8 }}>※ 紹介された友達の登録が確認できたら、まとめてお支払いします。同じ人の重複登録は対象外です。</p>
              </div>
            );
          })()}
          <div className="card next-step">
            <h2>次は、30分のオンラインインタビュー（謝礼2,000円以上）</h2>
            <p className="note">あなたの回答に合う企業の案件が出たら、LINEまたはInstagramのDMでご案内します。友だち追加・フォローをお忘れなく。</p>
          </div>
          <About compact />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="top"><div className="wrap">
        <div className="eyebrow">STUDENT VOICE RESEARCH</div>
        <h1>学生の声リサーチ<br />協力メンバー登録</h1>
        <p>企業が学生向けのサービスや商品を作る前に、大学生の本音を聞くリサーチを行っています。</p>
        <div className="catch">
          <div><small>回答時間</small><b>5分</b></div>
          <i />
          <div><small>謝礼</small><b>{REWARD_MAX.toLocaleString()}円</b><em>ゲット</em></div>
        </div>
        <div className="reward-hero">回答した分だけ謝礼をお支払いします：<b>必須だけで{REQUIRED_REWARD}円</b>、すべて答えると<b>最大{REWARD_MAX.toLocaleString()}円</b></div>
      </div></div>

      <form className="wrap" onSubmit={submit} style={{ paddingBottom: 48 }}>
        <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />
        <About />

        <section className="pi-area">
          <div className="pi-head">
            <div className="pi-title"><svg className="pi-lock" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Z"/></svg>個人情報エリア<b className="pi-sum">このエリア合計 {piNow}円 ／ {PI_TOTAL}円</b></div>
            <p>ここはあなた個人に関わる情報です。企業に渡すことはなく、「〇〇大学の3年生が何人」といった集計にだけ使います。任意の項目は答えられる範囲でOKです。</p>
          </div>
        <div className="card">
          <h2>1. 基本</h2>
          <label className="fld"><span>ニックネーム<Req /><i>本名は入力しないでください</i><Y k="nickname" /></span>
            <input className="in" value={f.nickname} onChange={(e) => set("nickname", e.target.value)} maxLength={20} placeholder="例：たろう、Taro、ラーメン好き" />
            {looksLikeRealName(f.nickname)
              ? <small className="note" style={{ color: "#D33" }}>{REAL_NAME_MSG}</small>
              : <small className="note">LINE・Instagramで謝礼を受け取るときに使います。本名・フルネームはNGです。</small>}</label>
          <div className="fld"><span>性別<i>任意</i><Y k="gender" /></span><Chips list={GENDERS} value={f.gender} onChange={(v) => set("gender", v)} /></div>
          <label className="fld"><span>住んでいる都道府県<Req /><i>市区町村より細かい住所は聞きません</i><Y k="prefecture" /></span>
            <select className="in" value={f.prefecture} onChange={(e) => set("prefecture", e.target.value)}>
              <option value="">選択してください</option>
              {PREFECTURES.map((p) => <option key={p}>{p}</option>)}
            </select></label>
        </div>

        <div className="card">
          <h2>2. 学校</h2>
          <label className="fld"><span>大学名<Req /><Y k="university" /></span><input className="in" value={f.university} onChange={(e) => set("university", e.target.value)} placeholder="例：同志社大学" maxLength={60} /></label>
          <div className="fld"><span>学年<Req /><Y k="grade" /></span><Chips list={GRADES} value={f.grade} onChange={(v) => set("grade", v)} /></div>
          <div className="fld"><span>文系／理系<Req /><Y k="field_type" /></span><Chips list={FIELD_TYPES} value={f.field_type} onChange={(v) => set("field_type", v)} /></div>
          <label className="fld"><span>学部・専攻<i>任意</i><Y k="faculty" /></span><input className="in" value={f.faculty} onChange={(e) => set("faculty", e.target.value)} placeholder="例：理工学部 情報系" maxLength={60} /></label>
          <div className="fld"><span>留学生ですか？<Req /><Y k="is_international" /></span>
            <div className="chips">
              {[["はい", true], ["いいえ", false]].map(([l, v]) => (
                <button type="button" key={String(l)} className={"chip" + (f.is_international === v ? " on" : "")}
                  onClick={() => set("is_international", f.is_international === v ? null : v)}>{l as string}</button>
              ))}
            </div></div>
        </div>
        </section>

        <div className="card">
          <h2>3. 就活・進路</h2>
          <div className="fld"><span>卒業予定<Req /><Y k="grad_year" /></span><Chips list={GRAD_YEARS} value={f.grad_year} onChange={(v) => set("grad_year", v)} /></div>
          <div className="fld"><span>卒業後の予定<Req /><Y k="career_plan" /></span><Chips list={CAREER_PLANS} value={f.career_plan} onChange={(v) => set("career_plan", v)} /></div>
          <div className="fld"><span>志望業界<Req /><i>3つまで</i><Y k="target_industries" /></span><Chips list={INDUSTRIES} multi max={3} value={f.target_industries} onChange={(v) => set("target_industries", v)} /></div>
          <div className="fld"><span>これまでにインターンに参加した社数<Req /><Y k="intern_count" /></span><Chips list={INTERN_COUNTS} value={f.intern_count} onChange={(v) => set("intern_count", v)} /></div>
          <div className="fld"><span>就活の情報をどこで集めていますか<Req /><i>複数OK</i><Y k="job_info_sources" /></span><Chips list={JOB_SOURCES} multi value={f.job_info_sources} onChange={(v) => set("job_info_sources", v)} /></div>
        </div>

        <div className="card">
          <h2>4. この3か月でしたこと</h2>
          <div className="fld"><span>当てはまるものをすべて<Req /><Y k="recent_actions" /></span><Chips list={RECENT_ACTIONS} multi value={f.recent_actions} onChange={(v) => set("recent_actions", v)} /></div>
        </div>

        <div className="card">
          <h2>5. あなたを表すタグ<Req /><Y k="tags" /></h2>
          <p className="note" style={{ marginBottom: 12 }}>当てはまるものを<b>{TAGS_MIN}つ以上</b>選んでください（{TAGS_MAX}個まで）。好きなことが近い調査をご案内しやすくなります。</p>
          {TAG_GROUPS.map((g) => (
            <div className="fld" key={g.name}><span>{g.name}</span>
              <Chips list={g.tags} multi max={TAGS_MAX - f.tags.filter((t: string) => !g.tags.includes(t)).length}
                value={f.tags.filter((t: string) => g.tags.includes(t))}
                onChange={(v) => set("tags", [...f.tags.filter((t: string) => !g.tags.includes(t)), ...v])} />
            </div>
          ))}
          <p className={"tagcount" + (f.tags.length >= TAGS_MIN ? " ok" : "")}>
            {f.tags.length}個 選択中{f.tags.length < TAGS_MIN ? `　あと${TAGS_MIN - f.tags.length}個で +${REWARDS.tags}円` : f.tags.length >= TAGS_MAX ? "（上限です）" : ""}
          </p>
        </div>

        <div className="card">
          <h2>6. インタビューへの参加のしかた</h2>
          <p className="note" style={{ marginBottom: 12 }}>企業との<b>30分インタビュー（謝礼2,000円以上）</b>をご案内するときに、あなたが参加しやすい方法と時間帯の案件を選ぶために使います。ここで選んでも、参加が決まるわけではありません。</p>
          <div className="fld"><span>インタビューに参加できる方法<Req /><i>複数OK</i><Y k="participation" /></span><Chips list={PARTICIPATION} multi value={f.participation} onChange={(v) => set("participation", v)} /></div>
          <div className="fld"><span>インタビューに参加しやすい時間帯<Req /><i>複数OK</i><Y k="time_slots" /></span><Chips list={TIME_SLOTS} multi value={f.time_slots} onChange={(v) => set("time_slots", v)} /></div>
        </div>

        <div className="card opt">
          <h2>7. 答えられる人だけ<span className="optbadge">任意</span></h2>
          <p className="note" style={{ marginBottom: 12 }}>答えてもらえると、あなたに合う調査をお声がけしやすくなります。金額は範囲だけで、細かくは聞きません。</p>

          <h3 className="sub">暮らしとお金</h3>
          <div className="fld"><span>住まい<Y k="housing" /></span><Chips list={HOUSING} value={f.housing} onChange={(v) => set("housing", v)} /></div>
          <div className="fld"><span>月に自由に使えるお金<Y k="monthly_budget" /></span><Chips list={BUDGETS} value={f.monthly_budget} onChange={(v) => set("monthly_budget", v)} /></div>
          <div className="fld"><span>アルバイトの頻度<Y k="part_time_freq" /></span><Chips list={PT_FREQS} value={f.part_time_freq} onChange={(v) => set("part_time_freq", v)} /></div>
          <div className="fld"><span>よく使う支払い方法<i>複数OK</i><Y k="payment_methods" /></span><Chips list={PAYMENTS} multi value={f.payment_methods} onChange={(v) => set("payment_methods", v)} /></div>
          <div className="fld"><span>毎月お金を払っているサブスク<i>複数OK</i><Y k="subscriptions" /></span><Chips list={SUBSCRIPTIONS} multi value={f.subscriptions} onChange={(v) => set("subscriptions", v)} /></div>

          <h3 className="sub">スマホとSNS</h3>
          <div className="fld"><span>スマホ<Y k="phone_os" /></span><Chips list={PHONES} value={f.phone_os} onChange={(v) => set("phone_os", v)} /></div>
          <div className="fld"><span>一番長く使うSNS<Y k="main_sns" /></span><Chips list={SNS_LIST} value={f.main_sns} onChange={(v) => set("main_sns", v)} /></div>

        </div>

        <div className="card opt">
          <h2>8. 特に注目してほしいあなたの特徴<span className="optbadge">任意</span><Y k="highlights" /></h2>
          <p className="note" style={{ marginBottom: 10 }}>今後の調査で優先してお声がけできるよう、あなたならではの特徴をキーワードで<b>{HIGHLIGHTS_MIN}つ以上</b>書いてください（「、」で区切る・{HIGHLIGHTS_MAX}個まで）。</p>
          <label className="fld"><span>キーワード</span>
            <textarea className="in" rows={2} value={hlText} maxLength={300}
              onChange={(e) => { setHlText(e.target.value); set("highlights", splitKeywords(e.target.value)); }}
              placeholder="例：オーストラリア留学1年、ラグビー全国優勝、車いすユーザー、学生起業、YouTube登録者1万人" /></label>
          {f.highlights.length > 0 && <div className="chips" style={{ marginTop: 6 }}>{f.highlights.map((t: string) => <span key={t} className="chip on" style={{ cursor: "default" }}>{t}</span>)}</div>}
          <p className={"tagcount" + (f.highlights.length >= HIGHLIGHTS_MIN ? " ok" : "")}>
            {f.highlights.length}個{f.highlights.length < HIGHLIGHTS_MIN ? `　あと${HIGHLIGHTS_MIN - f.highlights.length}個で +${REWARDS.highlights}円` : ""}
          </p>
          <p className="note">健康や障害など、書きたくないことは書かなくて大丈夫です。書いた内容は調査のご案内のためだけに使い、あなたの同意なく企業に伝えることはありません。</p>
        </div>

        <div className="card">
          <h2>9. 謝礼の受け取り方法<Req /></h2>
          <p className="note" style={{ marginBottom: 10 }}>このアンケートの謝礼と、今後のインタビュー謝礼の受け取り方法です。</p>
          <Chips list={REWARD_METHODS} value={f.reward_method} onChange={(v) => set("reward_method", v)} />
          <p className="note" style={{ marginTop: 8 }}>
            {f.reward_method === "PayPay" ? "登録後、LINEかInstagramのDMで受け取り用のPayPay IDを教えてください。"
              : f.reward_method === "現金（手渡し）" ? "登録後、LINEかInstagramのDMで受け渡しの日時・場所を相談します（京都府内が中心です）。" : ""}
          </p>
        </div>

        <div className="card">
          <h2>情報の取り扱い</h2>
          <div className="consent">
            いただいた情報は、次のことにだけ使います。
            <ul>
              <li>条件に合う調査があるときに、あなたに合うかを判断するため</li>
              <li>「この属性の学生が何人いるか」といった人数の集計（個人が分からない形）</li>
              <li>「特に注目してほしい特徴」に書いた内容（健康・障害などを含む場合も）を、調査のご案内に使うこと</li>
            </ul>
            <div style={{ marginTop: 8 }}>
              このフォームでは連絡先を聞きません。ニックネームなど、あなたが誰か分かる情報を企業に渡すことはありません。調査への参加は毎回自由で、断っても問題ありません。登録内容の変更・削除は、いつでも運営（LINE・Instagram または liderun26@gmail.com）にご連絡ください。
            </div>
          </div>
          <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />上の内容を確認し、同意して登録します</label>
          {err && <p className="err">{err}</p>}
          <button className="btn full" style={{ marginTop: 14 }} disabled={busy}>{busy ? "送信中…" : `登録して謝礼 ${now.toLocaleString()}円 を受け取る`}</button>
        </div>
      </form>
      <div className="reward-bar">
        <div className="rb-t"><span>いまの謝礼</span><b>{now.toLocaleString()}円</b><small>／ 最大{REWARD_MAX.toLocaleString()}円</small></div>
        <div className="rb-track"><i style={{ width: `${(now / REWARD_MAX) * 100}%` }} /></div>
      </div>
    </>
  );
}
