"use client";
import { useEffect, useState } from "react";
import { useAdmin } from "@/lib/admin-client";
import { AdminNav, Login } from "../../AdminShell";
import { AttrList, ReportView } from "../../Report";
import { Member, MEMBER_FIELDS } from "@/lib/fields";

export default function MemberDetail({ params }: { params: { id: string } }) {
  const { authed, login, api } = useAdmin();
  const [m, setM] = useState<Member | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const r = await api(`/api/admin/members/${params.id}`);
    if (!r.ok) return setMsg("見つかりませんでした");
    const d = await r.json(); setM(d.member); setSessions(d.sessions); setNote(d.member.note || "");
  }
  useEffect(() => { if (authed) load(); }, [authed]); // eslint-disable-line

  async function saveNote() {
    const r = await api(`/api/admin/members/${params.id}`, { method: "PATCH", body: JSON.stringify({ note }) });
    setMsg(r.ok ? "メモを保存しました" : "保存に失敗しました");
  }
  async function del() {
    if (!confirm("このメンバーと会話記録をすべて削除します。元に戻せません。よろしいですか？")) return;
    const r = await api(`/api/admin/members/${params.id}`, { method: "DELETE" });
    if (r.ok) location.href = "/admin"; else setMsg("削除に失敗しました");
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
        {m && (
          <>
            <div className="card">
              <h2>{m.nickname || "（未入力）"} <span className={"tag" + (m.source === "talk" ? " talk" : "")}>{m.source === "talk" ? "会話から登録" : "フォーム"}</span></h2>
              <AttrList a={attrs} />
              <p className="note" style={{ marginTop: 10 }}>登録日：{m.created_at.slice(0, 10)}　同意：{m.consent_at ? m.consent_at.slice(0, 10) : "未確認"}</p>
            </div>
            <div className="card">
              <h2>自分用メモ</h2>
              <textarea className="in" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="row" style={{ marginTop: 8 }}>
                <button className="btn sm" style={{ flex: "0 0 auto" }} onClick={saveNote}>メモを保存</button>
                <a className="btn sm ghost" style={{ flex: "0 0 auto" }} href={`/admin/talk?member=${m.id}`}>この人との会話を記録</a>
              </div>
            </div>
            <div className="card">
              <h2>会話の記録（{sessions.length}件）</h2>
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
            <div className="card">
              <h2>削除</h2>
              <p className="note">本人から削除の依頼があったときに使います。</p>
              <button className="btn sm red" style={{ marginTop: 8 }} onClick={del}>このメンバーを削除</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
