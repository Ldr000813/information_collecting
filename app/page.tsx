"use client";
import { useEffect, useState } from "react";
import { AGE_GROUPS, GENDERS, PREFECTURES, GRADES, FIELD_TYPES, LANGUAGES, INTERESTS, PART_TIMES, JOB_HUNTING } from "@/lib/fields";

type F = Record<string, any>;
const INIT: F = {
  nickname: "", age_group: "", gender: "", prefecture: "", university: "", grade: "", field_type: "", faculty: "",
  nationality: "", languages: [] as string[], is_international: null, interests: [] as string[], part_time: "",
  job_hunting: "", apps: "", contact_line: "", contact_email: "", referral: "", website: "",
};

function Chips({ list, value, multi, onChange }: { list: string[]; value: any; multi?: boolean; onChange: (v: any) => void }) {
  return (
    <div className="chips">
      {list.map((x) => {
        const on = multi ? (value as string[]).includes(x) : value === x;
        return (
          <button type="button" key={x} className={"chip" + (on ? " on" : "")}
            onClick={() => onChange(multi ? (on ? value.filter((v: string) => v !== x) : [...value, x]) : on ? "" : x)}>
            {x}
          </button>
        );
      })}
    </div>
  );
}

export default function Register() {
  const [f, setF] = useState<F>(INIT);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    const ref = new URLSearchParams(location.search).get("ref");
    if (ref) set("referral", ref.slice(0, 60));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!f.nickname.trim()) return setErr("ニックネームを入力してください");
    if (!consent) return setErr("内容を確認して、同意にチェックしてください");
    setBusy(true);
    const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, consent: true }) });
    setBusy(false);
    if (r.ok) { setDone(true); scrollTo(0, 0); }
    else setErr((await r.json().catch(() => ({}))).error || "登録に失敗しました。時間をおいてもう一度お試しください。");
  }

  if (done) {
    return (
      <>
        <div className="top"><div className="wrap"><h1>登録ありがとうございます！</h1><p>条件に合う調査があったときに、李のLINEからご案内します。まだの方は友だち追加をお願いします。</p></div></div>
        <div className="wrap" style={{ paddingBottom: 40 }}>
          <div className="card">
            <a className="btn full" href="https://line.me/ti/p/~ldr987654321" target="_blank" rel="noopener" style={{ background: "#06C755" }}>LINEで友だち追加する</a>
            <p className="note" style={{ marginTop: 10 }}>登録内容の変更・削除をしたいときは、いつでも李（LINE または liderun26@gmail.com）までご連絡ください。</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="top"><div className="wrap">
        <h1>学生の声リサーチ<br />協力メンバー登録</h1>
        <p>企業が学生向けのサービスを作る前に、大学生の本音を聞くリサーチをしています。条件に合う調査があるときだけ、お声がけします（参加は毎回自由・謝礼あり）。所要3分。</p>
      </div></div>

      <form className="wrap" onSubmit={submit} style={{ paddingBottom: 48 }}>
        <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />

        <div className="card">
          <h2>1. 基本</h2>
          <label className="fld"><span>ニックネーム<em>必須</em><i>本名でなくてOK</i></span>
            <input className="in" value={f.nickname} onChange={(e) => set("nickname", e.target.value)} maxLength={40} /></label>
          <div className="fld"><span>年代</span><Chips list={AGE_GROUPS} value={f.age_group} onChange={(v) => set("age_group", v)} /></div>
          <div className="fld"><span>性別<i>任意</i></span><Chips list={GENDERS} value={f.gender} onChange={(v) => set("gender", v)} /></div>
          <label className="fld"><span>住んでいる都道府県<i>市区町村より細かい住所は聞きません</i></span>
            <select className="in" value={f.prefecture} onChange={(e) => set("prefecture", e.target.value)}>
              <option value="">選択してください</option>
              {PREFECTURES.map((p) => <option key={p}>{p}</option>)}
            </select></label>
        </div>

        <div className="card">
          <h2>2. 学校</h2>
          <label className="fld"><span>大学名</span><input className="in" value={f.university} onChange={(e) => set("university", e.target.value)} placeholder="例：同志社大学" maxLength={60} /></label>
          <div className="fld"><span>学年</span><Chips list={GRADES} value={f.grade} onChange={(v) => set("grade", v)} /></div>
          <div className="fld"><span>文系／理系</span><Chips list={FIELD_TYPES} value={f.field_type} onChange={(v) => set("field_type", v)} /></div>
          <label className="fld"><span>学部・専攻</span><input className="in" value={f.faculty} onChange={(e) => set("faculty", e.target.value)} placeholder="例：理工学部 情報系" maxLength={60} /></label>
        </div>

        <div className="card">
          <h2>3. 国籍・言語</h2>
          <div className="fld"><span>留学生ですか？</span>
            <div className="chips">
              {[["はい", true], ["いいえ", false]].map(([l, v]) => (
                <button type="button" key={String(l)} className={"chip" + (f.is_international === v ? " on" : "")}
                  onClick={() => set("is_international", f.is_international === v ? null : v)}>{l as string}</button>
              ))}
            </div></div>
          <label className="fld"><span>国籍・出身</span><input className="in" value={f.nationality} onChange={(e) => set("nationality", e.target.value)} placeholder="例：日本、中国、ベトナム" maxLength={40} /></label>
          <div className="fld"><span>話せる言語<i>複数OK</i></span><Chips list={LANGUAGES} multi value={f.languages} onChange={(v) => set("languages", v)} /></div>
        </div>

        <div className="card">
          <h2>4. 興味・いまの状況</h2>
          <div className="fld"><span>興味があること<i>複数OK</i></span><Chips list={INTERESTS} multi value={f.interests} onChange={(v) => set("interests", v)} /></div>
          <div className="fld"><span>アルバイト</span><Chips list={PART_TIMES} value={f.part_time} onChange={(v) => set("part_time", v)} /></div>
          <div className="fld"><span>就活の状況</span><Chips list={JOB_HUNTING} value={f.job_hunting} onChange={(v) => set("job_hunting", v)} /></div>
          <label className="fld"><span>よく使うアプリ<i>任意</i></span><input className="in" value={f.apps} onChange={(e) => set("apps", e.target.value)} placeholder="例：Instagram、TikTok、PayPay" maxLength={120} /></label>
        </div>

        <div className="card">
          <h2>5. 李の連絡先</h2>
          <p className="note">調査のご案内は、李（運営者）のLINEからお送りします。よければ友だち追加してください。質問・登録内容の変更や削除もこちらへ。</p>
          <div className="contact-list">
            <a className="contact-item" href="https://line.me/ti/p/~ldr987654321" target="_blank" rel="noopener">
              <span className="ci-ic" style={{ background: "#06C755" }}>LINE</span>
              <span><b>LINEで友だち追加</b><small>ID：ldr987654321</small></span>
            </a>
            <a className="contact-item" href="mailto:liderun26@gmail.com">
              <span className="ci-ic" style={{ background: "#EA4335" }}>✉</span>
              <span><b>メール</b><small>liderun26@gmail.com</small></span>
            </a>
            <a className="contact-item" href="https://nfcprofile-six.vercel.app/" target="_blank" rel="noopener">
              <span className="ci-ic" style={{ background: "#0F2744" }}>李</span>
              <span><b>李徳潤のプロフィール</b><small>どんな人か見てみる</small></span>
            </a>
          </div>
        </div>

        <div className="card">
          <h2>情報の取り扱い</h2>
          <div className="consent">
            いただいた情報は、次のことにだけ使います。
            <ul>
              <li>条件に合う調査があるときに、あなたに合うかを判断するため</li>
              <li>「この属性の学生が何人いるか」といった人数の集計（個人が分からない形）</li>
            </ul>
            <div style={{ marginTop: 8 }}>
              このフォームでは連絡先を聞きません。ニックネームなど、あなたが誰か分かる情報を企業に渡すことはありません。調査への参加は毎回自由で、断っても問題ありません。登録内容の変更・削除は、いつでも李（LINE または liderun26@gmail.com）にご連絡ください。
            </div>
          </div>
          <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />上の内容を確認し、同意して登録します</label>
          {err && <p className="err">{err}</p>}
          <button className="btn full" style={{ marginTop: 14 }} disabled={busy}>{busy ? "送信中…" : "登録する"}</button>
        </div>
      </form>
    </>
  );
}
