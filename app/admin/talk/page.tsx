"use client";
import { useEffect, useRef, useState } from "react";
import { useAdmin } from "@/lib/admin-client";
import { AdminNav, Login } from "../AdminShell";
import { AttrList, ReportView, Rep } from "../Report";
import { Member } from "@/lib/fields";

const LANGS = [["ja-JP", "日本語"], ["en-US", "English"], ["zh-CN", "中文"]];

export default function Talk() {
  const { authed, login, api } = useAdmin();
  const [members, setMembers] = useState<Member[]>([]);
  const [memberId, setMemberId] = useState("");
  const [lang, setLang] = useState("ja-JP");
  const [consent, setConsent] = useState(false);
  const [rec, setRec] = useState(false);
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [supported, setSupported] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [attrs, setAttrs] = useState<Record<string, any> | null>(null);
  const [report, setReport] = useState<Rep | null>(null);
  const [flags, setFlags] = useState<string[]>([]);
  const [usedModel, setUsedModel] = useState("");
  const [newConsent, setNewConsent] = useState(false);
  const [fillEmpty, setFillEmpty] = useState(true);
  const recRef = useRef<any>(null);
  const wantRef = useRef(false);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) setSupported(false);
    const m = new URLSearchParams(location.search).get("member");
    if (m) setMemberId(m);
  }, []);
  useEffect(() => { if (authed) api("/api/admin/members").then((r) => r.json()).then((d) => Array.isArray(d) && setMembers(d)); }, [authed]); // eslint-disable-line

  function start() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.lang = lang; r.continuous = true; r.interimResults = true;
    r.onresult = (e: any) => {
      let fin = "", mid = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) fin += t; else mid += t;
      }
      if (fin) setText((p) => (p ? p + (lang === "en-US" ? " " : "") : "") + fin + (lang === "en-US" ? "" : "。"));
      setInterim(mid);
    };
    r.onerror = (e: any) => { if (e.error === "not-allowed") { setErr("マイクの使用が許可されていません"); wantRef.current = false; setRec(false); } };
    r.onend = () => { setInterim(""); if (wantRef.current) { try { r.start(); } catch {} } else setRec(false); }; // 無音で止まったら自動で再開
    recRef.current = r; wantRef.current = true;
    try { r.start(); setRec(true); setErr(""); } catch {}
  }
  function stop() { wantRef.current = false; try { recRef.current?.stop(); } catch {} setRec(false); }

  async function analyze() {
    setErr(""); setMsg(""); setBusy(true);
    const r = await api("/api/admin/extract", { method: "POST", body: JSON.stringify({ transcript: text }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(d.error || "分析に失敗しました");
    setAttrs(d.attributes); setReport(d.report); setFlags(d.sensitive_flags || []); setUsedModel(d.model || "");
  }

  async function save() {
    setErr(""); setMsg(""); setBusy(true);
    try {
      let id = memberId;
      if (!id && attrs && newConsent) {
        const r = await api("/api/admin/members", { method: "POST", body: JSON.stringify({ ...attrs, source: "talk", consent: true }) });
        if (!r.ok) throw new Error("メンバーの登録に失敗しました");
        id = (await r.json()).id;
      } else if (id && attrs && fillEmpty) {
        const cur = members.find((m) => m.id === id) as any;
        const patch: Record<string, any> = {};
        Object.entries(attrs).forEach(([k, v]) => {
          const empty = cur?.[k] == null || cur?.[k] === "" || (Array.isArray(cur?.[k]) && cur[k].length === 0);
          const has = v != null && v !== "" && !(Array.isArray(v) && v.length === 0);
          if (empty && has) patch[k] = v;
        });
        if (Object.keys(patch).length) await api(`/api/admin/members/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      }
      const s = await api("/api/admin/sessions", { method: "POST", body: JSON.stringify({ member_id: id || null, lang, transcript: text, attributes: attrs, report }) });
      if (!s.ok) throw new Error("会話の保存に失敗しました");
      setMsg("保存しました");
      if (id) setTimeout(() => (location.href = `/admin/m/${id}`), 700);
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  if (authed === null) return <div className="wrap" style={{ paddingTop: 60 }}>読み込み中…</div>;
  if (!authed) return <Login onLogin={login} />;

  return (
    <>
      <AdminNav active="talk" />
      <div className="wrap" style={{ paddingBottom: 60 }}>
        <div className="card">
          <h2>1. 準備</h2>
          <label className="fld"><span>誰との会話ですか？</span>
            <select className="in" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              <option value="">新しい人（まだ登録していない）</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.nickname || "（未入力）"}{m.university ? `｜${m.university}` : ""}</option>)}
            </select></label>
          <div className="row">
            <label className="fld"><span>話す言語</span>
              <select className="in" value={lang} onChange={(e) => setLang(e.target.value)} disabled={rec}>
                {LANGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select></label>
          </div>
          <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />相手に「会話を文字にして記録する」ことを伝え、同意をもらった</label>
        </div>

        <div className="card" style={{ textAlign: "center" }}>
          <h2 style={{ textAlign: "left" }}>2. 会話を記録</h2>
          {!supported && <p className="warn" style={{ textAlign: "left" }}>このブラウザは音声入力に対応していません。Chrome（Android / PC）か Safari（iPhone）で開いてください。下の欄に直接入力・貼り付けもできます。</p>}
          <button className={"mic" + (rec ? "" : " off")} disabled={!supported || !consent} onClick={rec ? stop : start}>{rec ? "停止" : "録る"}</button>
          <p className="note" style={{ marginTop: 8 }}>{rec ? "● 記録中…（無音で止まっても自動で再開します）" : consent ? "ボタンを押すと書き起こしが始まります" : "先に同意のチェックを入れてください"}</p>
          <textarea className="in" rows={10} style={{ marginTop: 12, textAlign: "left" }} value={text} onChange={(e) => setText(e.target.value)} placeholder="ここに書き起こしが入ります。誤変換は手で直せます。" />
          {interim && <p className="note live" style={{ textAlign: "left" }}>{interim}</p>}
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn dark" disabled={busy || rec || text.trim().length < 20} onClick={analyze}>{busy && !report ? "AIが分析中…" : "3. AIで属性を抜き出す"}</button>
          </div>
          {err && <p className="err" style={{ textAlign: "left" }}>{err}</p>}
        </div>

        {attrs && report && (
          <div className="card">
            <h2>AIの分析結果 {usedModel && <span className="tag">{usedModel}</span>}</h2>
            {flags.length > 0 && <div className="warn">センシティブな話題が含まれていました（{flags.join("、")}）。属性・レポートには入れていません。書き起こしに残したくなければ、保存前に上の欄から消してください。</div>}
            <h3 style={{ fontSize: 13, color: "var(--accent)", margin: "12px 0 6px" }}>抜き出した属性</h3>
            <AttrList a={attrs} />
            <ReportView r={report} />
            <div style={{ borderTop: "1px solid var(--line)", marginTop: 16, paddingTop: 12 }}>
              {memberId ? (
                <label className="check"><input type="checkbox" checked={fillEmpty} onChange={(e) => setFillEmpty(e.target.checked)} />登録済みの情報のうち、空欄の項目だけをこの属性で埋める</label>
              ) : (
                <label className="check"><input type="checkbox" checked={newConsent} onChange={(e) => setNewConsent(e.target.checked)} />この人をメンバーとして新しく登録する（本人から登録の同意をもらった）</label>
              )}
              <button className="btn full" style={{ marginTop: 12 }} disabled={busy} onClick={save}>{busy ? "保存中…" : "会話とレポートを保存"}</button>
              {msg && <p className="ok" style={{ marginTop: 8 }}>{msg}</p>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
