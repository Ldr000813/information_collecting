"use client";
import { useEffect, useState } from "react";
import { useAdmin } from "@/lib/admin-client";
import { AdminNav, Login } from "../../AdminShell";
import { AttrList, ReportView } from "../../Report";
import {
  Member, MEMBER_FIELDS, AGE_GROUPS, GENDERS, PREFECTURES, GRADES, FIELD_TYPES, LANGUAGES,
  GRAD_YEARS, CAREER_PLANS, INDUSTRIES, INTERN_COUNTS, JOB_SOURCES, RECENT_ACTIONS,
  HOUSING, BUDGETS, PT_FREQS, PAYMENTS, SUBSCRIPTIONS, PHONES, SNS_LIST, PARTICIPATION, TIME_SLOTS, TAGS, PLANS_TO_BUY, SPENDING, PAINS, BUY_INFO_SOURCES, fmtDuration, memberCode, giftsOwed, jstDate,
} from "@/lib/fields";

// 削除の前に、ランダムな文字列を打ってもらう（押し間違い防止）
function confirmByCode(message: string): boolean {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 見間違えやすい 0/O・1/I は使わない
  const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  const input = prompt(`${message}\n\n確認のため、次の文字を入力してください：\n\n${code}`);
  if (input === null) return false;
  if (input.trim().toUpperCase() !== code) { alert("文字が一致しなかったので、削除しませんでした。"); return false; }
  return true;
}

type Note = { id: string; created_at: string; body: string | null; file_path: string | null; file_name: string | null };

function Chips({ list, value, multi, onChange }: { list: string[]; value: any; multi?: boolean; onChange: (v: any) => void }) {
  return (
    <div className="chips">
      {list.map((x) => {
        const on = multi ? (value || []).includes(x) : value === x;
        return (
          <button type="button" key={x} className={"chip" + (on ? " on" : "")}
            onClick={() => onChange(multi ? (on ? value.filter((v: string) => v !== x) : [...(value || []), x]) : on ? null : x)}>{x}</button>
        );
      })}
    </div>
  );
}

function Editor({ m, onCancel, onSave }: { m: Member; onCancel: () => void; onSave: (patch: Partial<Member>) => Promise<void> }) {
  const [f, setF] = useState<any>({ ...m });
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  const T = (k: string, label: string, ph = "") => (
    <label className="fld"><span>{label}</span><input className="in" value={f[k] || ""} placeholder={ph} onChange={(e) => set(k, e.target.value)} /></label>
  );
  return (
    <div>
      {T("nickname", "ニックネーム")}
      <div className="fld"><span>年代</span><Chips list={AGE_GROUPS} value={f.age_group} onChange={(v) => set("age_group", v)} /></div>
      <div className="fld"><span>性別</span><Chips list={GENDERS} value={f.gender} onChange={(v) => set("gender", v)} /></div>
      <label className="fld"><span>都道府県</span>
        <select className="in" value={f.prefecture || ""} onChange={(e) => set("prefecture", e.target.value || null)}>
          <option value="">未設定</option>{PREFECTURES.map((p) => <option key={p}>{p}</option>)}
        </select></label>
      {T("university", "大学")}
      <div className="fld"><span>学年</span><Chips list={GRADES} value={f.grade} onChange={(v) => set("grade", v)} /></div>
      <div className="fld"><span>文系／理系</span><Chips list={FIELD_TYPES} value={f.field_type} onChange={(v) => set("field_type", v)} /></div>
      {T("faculty", "学部・専攻")}
      <div className="fld"><span>留学生</span>
        <div className="chips">{[["はい", true], ["いいえ", false]].map(([l, v]) => (
          <button type="button" key={String(l)} className={"chip" + (f.is_international === v ? " on" : "")} onClick={() => set("is_international", f.is_international === v ? null : v)}>{l as string}</button>
        ))}</div></div>
      {T("nationality", "国籍・出身")}
      <div className="fld"><span>話せる言語</span><Chips list={LANGUAGES} multi value={f.languages} onChange={(v) => set("languages", v)} /></div>
      <h3 className="sub">就活・進路</h3>
      <div className="fld"><span>卒業予定</span><Chips list={GRAD_YEARS} value={f.grad_year} onChange={(v) => set("grad_year", v)} /></div>
      <div className="fld"><span>卒業後の予定</span><Chips list={CAREER_PLANS} value={f.career_plan} onChange={(v) => set("career_plan", v)} /></div>
      <div className="fld"><span>志望業界（3つまで）</span><Chips list={INDUSTRIES} multi value={f.target_industries} onChange={(v) => set("target_industries", v.slice(-3))} /></div>
      <div className="fld"><span>インターン参加社数</span><Chips list={INTERN_COUNTS} value={f.intern_count} onChange={(v) => set("intern_count", v)} /></div>
      <div className="fld"><span>就活の情報源</span><Chips list={JOB_SOURCES} multi value={f.job_info_sources} onChange={(v) => set("job_info_sources", v)} /></div>
      <div className="fld"><span>直近3か月にしたこと</span><Chips list={RECENT_ACTIONS} multi value={f.recent_actions} onChange={(v) => set("recent_actions", v)} /></div>
      <h3 className="sub">暮らし・スマホ・参加</h3>
      <div className="fld"><span>住まい</span><Chips list={HOUSING} value={f.housing} onChange={(v) => set("housing", v)} /></div>
      <div className="fld"><span>自由に使えるお金（月）</span><Chips list={BUDGETS} value={f.monthly_budget} onChange={(v) => set("monthly_budget", v)} /></div>
      <div className="fld"><span>バイトの頻度</span><Chips list={PT_FREQS} value={f.part_time_freq} onChange={(v) => set("part_time_freq", v)} /></div>
      <div className="fld"><span>よく使う支払い</span><Chips list={PAYMENTS} multi value={f.payment_methods} onChange={(v) => set("payment_methods", v)} /></div>
      <div className="fld"><span>払っているサブスク</span><Chips list={SUBSCRIPTIONS} multi value={f.subscriptions} onChange={(v) => set("subscriptions", v)} /></div>
      <div className="fld"><span>スマホ</span><Chips list={PHONES} value={f.phone_os} onChange={(v) => set("phone_os", v)} /></div>
      <div className="fld"><span>一番使うSNS</span><Chips list={SNS_LIST} value={f.main_sns} onChange={(v) => set("main_sns", v)} /></div>
      <div className="fld"><span>参加方法</span><Chips list={PARTICIPATION} multi value={f.participation} onChange={(v) => set("participation", v)} /></div>
      <div className="fld"><span>参加しやすい時間</span><Chips list={TIME_SLOTS} multi value={f.time_slots} onChange={(v) => set("time_slots", v)} /></div>
      <h3 className="sub">お金と買い物・困りごと</h3>
      <div className="fld"><span>3か月以内に買う・始める予定</span><Chips list={PLANS_TO_BUY} multi value={f.plans_to_buy || []} onChange={(v) => set("plans_to_buy", v)} /></div>
      <div className="fld"><span>お金の使い道トップ3</span><Chips list={SPENDING} multi value={f.spending_top || []} onChange={(v) => set("spending_top", v.slice(0, 3))} /></div>
      <div className="fld"><span>最近の不便・不満</span><Chips list={PAINS} multi value={f.pain_points || []} onChange={(v) => set("pain_points", v)} /></div>
      <div className="fld"><span>買う前の情報源</span><Chips list={BUY_INFO_SOURCES} multi value={f.buy_info_sources || []} onChange={(v) => set("buy_info_sources", v)} /></div>
      <label className="fld"><span>注目してほしい特徴（「、」区切り）</span><input className="in" defaultValue={(f.highlights || []).join("、")} onChange={(e) => set("highlights", e.target.value.split(/[、,，]+/).map((x) => x.trim()).filter(Boolean))} /></label>
      <div className="fld"><span>あなたを表すタグ</span><Chips list={TAGS} multi value={f.tags || []} onChange={(v) => set("tags", v)} /></div>
      <label className="fld"><span>最近払ってよかったもの</span><textarea className="in" rows={3} value={f.open_answer || ""} onChange={(e) => set("open_answer", e.target.value)} /></label>
      <h3 className="sub">連絡・その他</h3>
      {T("contact_line", "LINEの表示名")}
      {T("contact_instagram", "InstagramのID（@なし）")}
      {T("contact_email", "メール")}
      {T("referral", "招待者（会員番号かニックネーム）")}
      <div className="row" style={{ marginTop: 6 }}>
        <button className="btn" disabled={busy} onClick={async () => {
          setBusy(true);
          const patch: any = {};
          MEMBER_FIELDS.forEach((k) => { if (k !== "note") patch[k] = typeof f[k] === "string" ? f[k] : f[k]; });
          await onSave(patch); setBusy(false);
        }}>{busy ? "保存中…" : "保存する"}</button>
        <button className="btn ghost" onClick={onCancel}>キャンセル</button>
      </div>
    </div>
  );
}

export default function MemberDetail({ params }: { params: { id: string } }) {
  const { authed, login, api } = useAdmin();
  const [m, setM] = useState<Member | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  type Mini = { id: string; nickname: string | null; created_at: string; member_no?: number | null; verified_at?: string | null };
  const [referred, setReferred] = useState<Mini[]>([]);
  const [byNick, setByNick] = useState<Mini[]>([]);
  const [sameDevice, setSameDevice] = useState<Mini[]>([]);
  const [sameNet, setSameNet] = useState<Mini[]>([]);
  const [edit, setEdit] = useState(false);
  const [memo, setMemo] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    const r = await api(`/api/admin/members/${params.id}`);
    if (!r.ok) return setErr("見つかりませんでした");
    const d = await r.json(); setM(d.member); setSessions(d.sessions); setNotes(d.notes || []); setReferred(d.referred || []); setByNick(d.referredByNickname || []); setSameDevice(d.sameDevice || []); setSameNet(d.sameNet || []);
  }
  useEffect(() => { if (authed) load(); }, [authed]); // eslint-disable-line
  const flash = (t: string) => { setMsg(t); setErr(""); setTimeout(() => setMsg(""), 2500); };

  async function saveEdit(patch: Partial<Member>) {
    const r = await api(`/api/admin/members/${params.id}`, { method: "PATCH", body: JSON.stringify(patch) });
    if (!r.ok) return setErr("保存に失敗しました");
    setM(await r.json()); setEdit(false); flash("情報を更新しました");
  }
  async function setVerified(v: boolean) {
    if (v && !confirm(`DMの受取コードが ${m?.claim_pin || "（なし）"} と一致しましたか？一致したときだけ「OK」を押してください。`)) return;
    const r = await api(`/api/admin/members/${params.id}`, { method: "PATCH", body: JSON.stringify({ verified: v }) });
    if (!r.ok) return setErr("更新に失敗しました");
    setM(await r.json()); flash(v ? "DM確認済みにしました" : "未確認に戻しました");
  }
  async function setGifts(n: number) {
    if (n < 0) return;
    const r = await api(`/api/admin/members/${params.id}`, { method: "PATCH", body: JSON.stringify({ gifts_sent: n }) });
    if (!r.ok) return setErr("更新に失敗しました");
    setM(await r.json()); flash(`送ったギフトを ${n}枚 にしました`);
  }
  async function addNote() {
    if (!memo.trim() && !file) return setErr("メモかPDFを入れてください");
    setBusy(true); setErr("");
    const fd = new FormData();
    fd.append("body", memo);
    if (file) fd.append("file", file);
    const r = await api(`/api/admin/members/${params.id}/notes`, { method: "POST", body: fd });
    setBusy(false);
    if (!r.ok) return setErr((await r.json().catch(() => ({}))).error || "保存に失敗しました");
    setMemo(""); setFile(null); setFileKey((k) => k + 1); flash("メモを追加しました"); load();
  }
  async function openPdf(id: string) {
    const w = window.open("", "_blank"); // ポップアップブロック対策で先に開く
    const r = await api(`/api/admin/notes/${id}`);
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.url) { if (w) w.location.href = d.url; else location.href = d.url; }
    else { w?.close(); setErr(d.error || "PDFを開けませんでした"); }
  }
  async function delNote(id: string) {
    if (!confirmByCode("このメモ（添付PDFも）を削除します。")) return;
    const r = await api(`/api/admin/notes/${id}`, { method: "DELETE" });
    if (r.ok) { flash("メモを削除しました"); load(); } else setErr("削除に失敗しました");
  }
  async function delMember() {
    if (!confirmByCode(`${m?.nickname || "このメンバー"} さんの情報・会話記録・メモ・PDFをすべて削除します。元に戻せません。`)) return;
    const r = await api(`/api/admin/members/${params.id}`, { method: "DELETE" });
    if (r.ok) location.href = "/admin"; else setErr("削除に失敗しました");
  }

  if (authed === null) return <div className="wrap" style={{ paddingTop: 60 }}>読み込み中…</div>;
  if (!authed) return <Login onLogin={login} />;
  const attrs: Record<string, any> = {};
  if (m) MEMBER_FIELDS.forEach((k) => { if (k !== "note") attrs[k] = (m as any)[k]; });

  return (
    <>
      <AdminNav active="list" />
      <div className="wrap" style={{ paddingBottom: 60 }}>
        <p style={{ marginTop: 14 }}><a href="/admin">← 一覧へ</a></p>
        {msg && <p className="ok" style={{ marginTop: 8 }}>{msg}</p>}
        {err && <p className="err">{err}</p>}
        {m && (
          <>
            {/* 1. 情報の確認・修正 */}
            <div className="card">
              <div className="row" style={{ marginBottom: 10 }}>
                <h2 style={{ margin: 0, flex: "1 1 auto" }}>{m.nickname || "（未入力）"} <span className={"tag" + (m.source === "talk" ? " talk" : "")}>{m.source === "talk" ? "会話から登録" : "フォーム"}</span></h2>
                {!edit && <button className="btn sm ghost" style={{ flex: "0 0 auto" }} onClick={() => setEdit(true)}>修正する</button>}
              </div>
              {edit ? <Editor m={m} onCancel={() => setEdit(false)} onSave={saveEdit} /> : <AttrList a={attrs} />}
              <p className="note" style={{ marginTop: 10 }}>登録日：{jstDate(m.created_at)}　同意：{m.consent_at ? jstDate(m.consent_at) : "未確認"}</p>
            </div>

            {/* 連絡先・確認・ギフト・招待 */}
            {(() => {
              const verifiedInv = referred.filter((r) => r.verified_at).length;
              const owed = giftsOwed(m, verifiedInv);
              const left = Math.max(0, owed - (m.gifts_sent || 0));
              const code = memberCode(m.member_no);
              const dm = `${m.nickname || ""}さん、学生の声リサーチへのご回答ありがとうございます！お礼のモンスター引換券（LINEギフト）をお送りします。セブン-イレブンでお受け取りください。（会員番号 ${code}）`;
              const Who = ({ list }: { list: Mini[] }) => (
                <ul style={{ margin: "4px 0 0 18px", fontSize: 14 }}>
                  {list.map((r) => <li key={r.id}><a href={`/admin/m/${r.id}`}>{memberCode(r.member_no)} {r.nickname || "（無名）"}</a>　{jstDate(r.created_at)}{"verified_at" in r ? (r.verified_at ? "　✓DM確認済み" : "　（DM未確認・まだ数えない）") : ""}</li>)}
                </ul>
              );
              return (
                <div className="card">
                  <h2>会員番号 {code || "—"}</h2>
                  <p className="note">受取コード：<b style={{ letterSpacing: ".15em" }}>{m.claim_pin || "—"}</b>　（DMで送られてきたコードと一致したときだけ確認済みにしてください）</p>
                  <div className="gift-box" style={{ marginTop: 8 }}>
                    <div><small>DMでの本人確認</small>
                      <b className={m.verified_at ? "ok" : "todo"}>{m.verified_at ? `確認済み（${jstDate(m.verified_at)}）` : "まだ確認していません"}</b></div>
                    {m.verified_at
                      ? <button className="btn sm ghost" style={{ flex: "0 0 auto" }} onClick={() => setVerified(false)}>未確認に戻す</button>
                      : <button className="btn sm verify-btn" style={{ flex: "0 0 auto" }} onClick={() => setVerified(true)}>DMを確認した</button>}
                  </div>
                  <p className="note" style={{ marginTop: 8 }}>連絡先：{m.contact_line ? <>LINE「<b>{m.contact_line}</b>」</> : null}{m.contact_line && m.contact_instagram ? "／" : null}{m.contact_instagram ? <a href={`https://www.instagram.com/${m.contact_instagram}/`} target="_blank" rel="noopener">Instagram @{m.contact_instagram}</a> : null}{!m.contact_line && !m.contact_instagram ? "未登録（DMが来たら「修正する」から記録）" : null}</p>
                  <div className="gift-box">
                    <div><small>モンスター引換券</small><b className={left > 0 ? "todo" : "ok"}>{m.gifts_sent || 0} / {owed} 枚 送付済み</b>
                      <span className="note">（回答のお礼 {m.source === "form" && m.verified_at ? 1 : 0}枚＋DM確認済みの招待 {verifiedInv}人）</span></div>
                    <div className="row" style={{ flex: "0 0 auto" }}>
                      <button className="btn sm ghost" onClick={() => setGifts((m.gifts_sent || 0) - 1)} disabled={!m.gifts_sent}>−1</button>
                      <button className="btn sm gift-btn" onClick={() => setGifts((m.gifts_sent || 0) + 1)}>1枚送った</button>
                    </div>
                  </div>
                  <button className="btn sm ghost" style={{ marginTop: 10 }} onClick={() => { navigator.clipboard?.writeText(dm); flash("お礼のメッセージをコピーしました"); }}>お礼のメッセージをコピー</button>
                  <p className="note" style={{ marginTop: 10 }}>{m.referral ? `この人を招待した人：${m.referral}　／　` : ""}回答時間：<b>{fmtDuration(m.answer_seconds)}</b></p>

                  <h3 className="sub" style={{ marginTop: 12 }}>この人が会員番号で招待した人（{referred.length}人・うちDM確認済み {verifiedInv}人）</h3>
                  {referred.length > 0 ? <Who list={referred} /> : <p className="note">まだいません</p>}
                  {byNick.length > 0 && <>
                    <h3 className="sub" style={{ marginTop: 12 }}>ニックネームで書かれた招待（要確認・自動では数えません）</h3>
                    <p className="note">同じニックネームの別人かもしれません。本人に確認できたら、その人の「招待者」を会員番号（{code}）に直すと数えられます。</p>
                    <Who list={byNick} />
                  </>}
                  {(sameDevice.length > 0 || sameNet.length > 0) && <div className="dup-box">
                    {sameDevice.length > 0 && <><b>⚠ 同じ端末から登録した人（二重登録の可能性が高い）</b><Who list={sameDevice} /></>}
                    {sameNet.length > 0 && <><b style={{ display: "block", marginTop: sameDevice.length ? 8 : 0 }}>参考：同じ回線（Wi-Fiなど）から登録した人</b><p className="note">大学のWi-Fiなら別人でも同じになります。参考程度に。</p><Who list={sameNet} /></>}
                  </div>}
                </div>
              );
            })()}

            {/* 2. メモ・資料（PDF） */}
            <div className="card">
              <h2>メモ・資料</h2>
              <textarea className="in" rows={3} placeholder="メモ（例：12/24 カフェで30分。就活の情報収集に困っている）" value={memo} onChange={(e) => setMemo(e.target.value)} />
              <label className="fld" style={{ marginTop: 10 }}><span>PDFを添付<i>任意・4MBまで（Claudeのレポートなど）</i></span>
                <input key={fileKey} type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </label>
              <button className="btn sm" disabled={busy} onClick={addNote}>{busy ? "保存中…" : "メモを追加"}</button>
              <div style={{ marginTop: 14 }}>
                {notes.length === 0 && <p className="note">まだメモはありません。</p>}
                {notes.map((n) => (
                  <div key={n.id} className="memo">
                    <div className="memo-h">
                      <span>{new Date(n.created_at).toLocaleString("ja-JP", { dateStyle: "short", timeStyle: "short" })}</span>
                      <button className="linkdel" onClick={() => delNote(n.id)}>削除</button>
                    </div>
                    {n.body && <p style={{ whiteSpace: "pre-wrap", fontSize: 14 }}>{n.body}</p>}
                    {n.file_path && <button className="pdfbtn" onClick={() => openPdf(n.id)}>📄 {n.file_name || "PDF"} を開く</button>}
                  </div>
                ))}
              </div>
              {m.note && <p className="note" style={{ marginTop: 10 }}>以前のメモ：{m.note}</p>}
            </div>

            {/* 3. 会話の記録 */}
            <div className="card">
              <div className="row" style={{ marginBottom: 6 }}>
                <h2 style={{ margin: 0, flex: "1 1 auto" }}>会話の記録（{sessions.length}件）</h2>
                <a className="btn sm ghost" style={{ flex: "0 0 auto" }} href={`/admin/talk?member=${m.id}`}>会話を記録する</a>
              </div>
              {sessions.length === 0 && <p className="note">まだありません。</p>}
              {sessions.map((s) => (
                <details key={s.id} style={{ borderTop: "1px solid var(--line)", padding: "10px 0" }}>
                  <summary style={{ cursor: "pointer", fontWeight: 700 }}>{s.created_at.slice(0, 16).replace("T", " ")}　{s.report?.summary?.slice(0, 40)}…</summary>
                  {s.report && <ReportView r={s.report} />}
                  <h3 style={{ fontSize: 13, color: "var(--slate)", margin: "12px 0 4px" }}>書き起こし</h3>
                  <p className="note" style={{ whiteSpace: "pre-wrap" }}>{s.transcript}</p>
                </details>
              ))}
            </div>

            {/* 4. 削除 */}
            <div className="card">
              <h2>削除</h2>
              <p className="note">本人から削除の依頼があったときに使います。会話記録・メモ・PDFもすべて消えます。</p>
              <button className="btn sm red" style={{ marginTop: 8 }} onClick={delMember}>このメンバーを削除</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
