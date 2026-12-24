"use client";
import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/lib/admin-client";
import { AdminNav, Login } from "./AdminShell";
import { Member, MEMBER_FIELDS, LABELS, GRADES, INTERESTS } from "@/lib/fields";

function count(list: (string | null | undefined)[]) {
  const m = new Map<string, number>();
  list.forEach((v) => { if (v) m.set(v, (m.get(v) || 0) + 1); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function Bars({ title, data }: { title: string; data: [string, number][] }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return (
    <div className="stat bars">
      <div className="l">{title}</div>
      {data.length === 0 && <div style={{ color: "var(--mute)" }}>まだありません</div>}
      {data.slice(0, 6).map(([k, n]) => (
        <div key={k}><span title={k}>{k}</span><i style={{ width: `${(n / max) * 100}%`, maxWidth: 120 }} /><span>{n}</span></div>
      ))}
    </div>
  );
}

export default function AdminList() {
  const { authed, login, api } = useAdmin();
  const [rows, setRows] = useState<Member[]>([]);
  const [q, setQ] = useState("");
  const [fUni, setFUni] = useState("");
  const [fGrade, setFGrade] = useState("");
  const [fIntl, setFIntl] = useState("");
  const [fInterest, setFInterest] = useState("");

  useEffect(() => { if (authed) api("/api/admin/members").then((r) => r.json()).then((d) => Array.isArray(d) && setRows(d)); }, [authed]); // eslint-disable-line

  const view = useMemo(() => rows.filter((m) => {
    if (fUni && m.university !== fUni) return false;
    if (fGrade && m.grade !== fGrade) return false;
    if (fIntl === "yes" && m.is_international !== true) return false;
    if (fIntl === "no" && m.is_international !== false) return false;
    if (fInterest && !(m.interests || []).includes(fInterest)) return false;
    if (q) {
      const hay = JSON.stringify(m).toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  }), [rows, q, fUni, fGrade, fIntl, fInterest]);

  const unis = useMemo(() => count(rows.map((r) => r.university)).map((x) => x[0]), [rows]);

  function csv() {
    const cols = ["created_at", "source", ...MEMBER_FIELDS];
    const esc = (v: any) => { const s = Array.isArray(v) ? v.join(" / ") : v == null ? "" : String(v); return `"${s.replace(/"/g, '""')}"`; };
    const head = cols.map((c) => esc((LABELS as any)[c] || c)).join(",");
    const body = view.map((m) => cols.map((c) => esc((m as any)[c])).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + head + "\n" + body], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `members_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  }

  if (authed === null) return <div className="wrap" style={{ paddingTop: 60 }}>読み込み中…</div>;
  if (!authed) return <Login onLogin={login} />;

  const intl = view.filter((m) => m.is_international).length;
  return (
    <>
      <AdminNav active="list" />
      <div className="wrap wide" style={{ paddingBottom: 60 }}>
        <div className="stats">
          <div className="stat"><div className="n">{view.length}<small style={{ fontSize: 13, color: "var(--mute)" }}> / {rows.length}</small></div><div className="l">登録メンバー（絞り込み後 / 全体）</div></div>
          <div className="stat"><div className="n">{intl}</div><div className="l">うち留学生</div></div>
          <div className="stat"><div className="n">{view.filter((m) => m.source === "talk").length}</div><div className="l">会話から登録</div></div>
          <Bars title="大学" data={count(view.map((m) => m.university))} />
          <Bars title="学年" data={count(view.map((m) => m.grade))} />
          <Bars title="興味" data={count(view.flatMap((m) => m.interests || []))} />
        </div>

        <div className="card">
          <div className="row">
            <input className="in" placeholder="キーワード検索" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="in" value={fUni} onChange={(e) => setFUni(e.target.value)}><option value="">大学：すべて</option>{unis.map((u) => <option key={u}>{u}</option>)}</select>
            <select className="in" value={fGrade} onChange={(e) => setFGrade(e.target.value)}><option value="">学年：すべて</option>{GRADES.map((g) => <option key={g}>{g}</option>)}</select>
            <select className="in" value={fIntl} onChange={(e) => setFIntl(e.target.value)}><option value="">留学生：すべて</option><option value="yes">留学生のみ</option><option value="no">留学生以外</option></select>
            <select className="in" value={fInterest} onChange={(e) => setFInterest(e.target.value)}><option value="">興味：すべて</option>{INTERESTS.map((g) => <option key={g}>{g}</option>)}</select>
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <p className="note" style={{ flex: "3 1 300px" }}>営業では「この条件の学生が今 {view.length} 人います」と、この数字をそのまま使えます。</p>
            <button className="btn sm ghost" style={{ flex: "0 0 auto" }} onClick={csv}>CSVで書き出す</button>
          </div>
          <div className="scroll">
            <table className="tbl">
              <thead><tr><th>登録日</th><th>ニックネーム</th><th>大学・学年</th><th>都道府県</th><th>留学生</th><th>興味</th><th>就活</th><th>経路</th></tr></thead>
              <tbody>
                {view.map((m) => (
                  <tr key={m.id} style={{ cursor: "pointer" }} onClick={() => (location.href = `/admin/m/${m.id}`)}>
                    <td>{m.created_at.slice(0, 10)}</td>
                    <td><a href={`/admin/m/${m.id}`}>{m.nickname || "（未入力）"}</a></td>
                    <td>{[m.university, m.grade].filter(Boolean).join(" ")}</td>
                    <td>{m.prefecture}</td>
                    <td>{m.is_international == null ? "" : m.is_international ? "はい" : "いいえ"}</td>
                    <td>{(m.interests || []).map((i) => <span className="tag" key={i}>{i}</span>)}</td>
                    <td>{m.job_hunting}</td>
                    <td><span className={"tag" + (m.source === "talk" ? " talk" : "")}>{m.source === "talk" ? "会話" : "フォーム"}</span></td>
                  </tr>
                ))}
                {view.length === 0 && <tr><td colSpan={8} style={{ color: "var(--mute)" }}>まだ登録がありません</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
