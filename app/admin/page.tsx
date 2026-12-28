"use client";
import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/lib/admin-client";
import { AdminNav, Login } from "./AdminShell";
import {
  Member, MEMBER_FIELDS, LABELS, GRADES, FIELD_TYPES, GRAD_YEARS, CAREER_PLANS, INDUSTRIES, INTERN_COUNTS,
  JOB_SOURCES, RECENT_ACTIONS, HOUSING, BUDGETS, PHONES, SNS_LIST, TAGS, PLANS_TO_BUY, SPENDING, PAINS, BUY_INFO_SOURCES, fmtDuration, memberCode, invitedBy, giftsOwed, jstDate, csvSafe,
} from "@/lib/fields";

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

// 絞り込みの定義（multi=配列の項目）
type FDef = { key: keyof Member; label: string; options?: string[]; multi?: boolean };
const FILTERS: FDef[] = [
  { key: "university", label: "大学" },
  { key: "grade", label: "学年", options: GRADES },
  { key: "grad_year", label: "卒業予定", options: GRAD_YEARS },
  { key: "field_type", label: "文系/理系", options: FIELD_TYPES },
  { key: "career_plan", label: "卒業後", options: CAREER_PLANS },
  { key: "target_industries", label: "志望業界", options: INDUSTRIES, multi: true },
  { key: "intern_count", label: "インターン", options: INTERN_COUNTS },
  { key: "job_info_sources", label: "就活情報源", options: JOB_SOURCES, multi: true },
  { key: "recent_actions", label: "直近3か月", options: RECENT_ACTIONS, multi: true },
  { key: "housing", label: "住まい", options: HOUSING },
  { key: "monthly_budget", label: "使えるお金", options: BUDGETS },
  { key: "phone_os", label: "スマホ", options: PHONES },
  { key: "main_sns", label: "一番使うSNS", options: SNS_LIST },
  { key: "tags", label: "タグ", options: TAGS, multi: true },
  { key: "plans_to_buy", label: "3か月以内に買う予定", options: PLANS_TO_BUY, multi: true },
  { key: "spending_top", label: "お金の使い道", options: SPENDING, multi: true },
  { key: "pain_points", label: "最近の不便・不満", options: PAINS, multi: true },
  { key: "buy_info_sources", label: "買う前の情報源", options: BUY_INFO_SOURCES, multi: true },
];

export default function AdminList() {
  const { authed, login, api } = useAdmin();
  const [rows, setRows] = useState<Member[]>([]);
  const [q, setQ] = useState("");
  const [fIntl, setFIntl] = useState("");
  const [sel, setSel] = useState<Record<string, string>>({});
  const [more, setMore] = useState(false);
  const [onlyUnsent, setOnlyUnsent] = useState(false);
  const [busyId, setBusyId] = useState("");

  useEffect(() => { if (authed) api("/api/admin/members").then((r) => r.json()).then((d) => Array.isArray(d) && setRows(d)); }, [authed]); // eslint-disable-line

  // 招待した人数と、送るべきギフトの枚数（DM確認済みの人だけ数える）
  const owed = useMemo(() => {
    const o: Record<string, { invited: number; pending: number; owed: number }> = {};
    for (const m of rows) {
      const inv = rows.filter((x) => x.id !== m.id && invitedBy(x, m));
      const ok = inv.filter((x) => x.verified_at).length;
      o[m.id] = { invited: ok, pending: inv.length - ok, owed: giftsOwed(m, ok) };
    }
    return o;
  }, [rows]);
  // 重複の可能性（同じ端末・同じLINE名・同じInstagram）
  const dups = useMemo(() => {
    const keyOf = (m: Member) => [
      m.device_id ? `d:${m.device_id}` : "",
      m.contact_line ? `l:${m.contact_line.trim().toLowerCase()}` : "",
      m.contact_instagram ? `i:${m.contact_instagram.trim().toLowerCase()}` : "",
    ].filter(Boolean);
    const groups = new Map<string, Member[]>();
    rows.forEach((m) => keyOf(m).forEach((k) => groups.set(k, [...(groups.get(k) || []), m])));
    const out: Record<string, string[]> = {};
    groups.forEach((ms) => { if (ms.length > 1) ms.forEach((m) => { out[m.id] = Array.from(new Set([...(out[m.id] || []), ...ms.filter((x) => x.id !== m.id).map((x) => memberCode(x.member_no) || x.nickname || "?")])); }); });
    return out;
  }, [rows]);

  async function verify(m: Member, e: React.MouseEvent) {
    e.stopPropagation();
    const pin = m.claim_pin ? `\n受取コード：${m.claim_pin}` : "";
    if (!confirm(`${memberCode(m.member_no)}（${m.nickname || ""}）からのDMを確認しましたか？${pin}\n\nDMの受取コードがこれと一致したときだけ「OK」を押してください。`)) return;
    setBusyId(m.id);
    const r = await api(`/api/admin/members/${m.id}`, { method: "PATCH", body: JSON.stringify({ verified: true }) });
    setBusyId("");
    if (r.ok) { const d = await r.json(); setRows((p) => p.map((x) => (x.id === m.id ? { ...x, verified_at: d.verified_at } : x))); }
    else alert("更新に失敗しました");
  }
  const unsent = (m: Member) => Math.max(0, (owed[m.id]?.owed || 0) - (m.gifts_sent || 0));

  async function giftSent(m: Member, e: React.MouseEvent) {
    e.stopPropagation();
    setBusyId(m.id);
    const r = await api(`/api/admin/members/${m.id}`, { method: "PATCH", body: JSON.stringify({ gifts_sent: (m.gifts_sent || 0) + 1 }) });
    setBusyId("");
    if (r.ok) { const d = await r.json(); setRows((p) => p.map((x) => (x.id === m.id ? { ...x, gifts_sent: d.gifts_sent } : x))); }
    else alert("更新に失敗しました");
  }
  function copyText(text: string, e: React.MouseEvent) { e.stopPropagation(); navigator.clipboard?.writeText(text); }

  const view = useMemo(() => rows.filter((m) => {
    for (const fd of FILTERS) {
      const want = sel[fd.key as string];
      if (!want) continue;
      const v = (m as any)[fd.key];
      if (fd.multi ? !(v || []).includes(want) : v !== want) return false;
    }
    if (fIntl === "yes" && m.is_international !== true) return false;
    if (fIntl === "no" && m.is_international !== false) return false;
    if (q && !(JSON.stringify(m) + memberCode(m.member_no)).toLowerCase().includes(q.toLowerCase())) return false;
    if (onlyUnsent && unsent(m) === 0) return false;
    return true;
  }), [rows, q, fIntl, sel, onlyUnsent, owed]); // eslint-disable-line

  const unis = useMemo(() => count(rows.map((r) => r.university)).map((x) => x[0]), [rows]);
  const activeLabel = [
    ...FILTERS.filter((fd) => sel[fd.key as string]).map((fd) => sel[fd.key as string]),
    fIntl === "yes" ? "留学生" : fIntl === "no" ? "留学生以外" : "",
  ].filter(Boolean).join("・");

  function csv() {
    const cols = ["member_no", "created_at", "source", ...MEMBER_FIELDS, "gifts_sent"];
    const esc = (v: any) => { const s = csvSafe(Array.isArray(v) ? v.join(" / ") : v == null ? "" : String(v)); return `"${s.replace(/"/g, '""')}"`; };
    const head = cols.map((c) => esc(c === "member_no" ? "会員番号" : c === "gifts_sent" ? "送ったギフト" : (LABELS as any)[c] || c)).join(",");
    const body = view.map((m) => cols.map((c) => esc(c === "member_no" ? memberCode(m.member_no) : (m as any)[c])).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + head + "\n" + body], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `members_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  }

  if (authed === null) return <div className="wrap" style={{ paddingTop: 60 }}>読み込み中…</div>;
  if (!authed) return <Login onLogin={login} />;

  const shown = more ? FILTERS : FILTERS.slice(0, 6);
  return (
    <>
      <AdminNav active="list" />
      <div className="wrap wide" style={{ paddingBottom: 60 }}>
        <div className="stats">
          <div className="stat"><div className="n">{view.length}<small style={{ fontSize: 13, color: "var(--mute)" }}> / {rows.length}</small></div><div className="l">登録メンバー（絞り込み後 / 全体）</div></div>
          <div className="stat"><div className="n">{view.filter((m) => m.is_international).length}</div><div className="l">うち留学生</div></div>
          <div className="stat"><div className="n">{rows.reduce((a, m) => a + unsent(m), 0)}<small style={{ fontSize: 13 }}>枚</small></div><div className="l">まだ送っていないギフト（{rows.filter((m) => unsent(m) > 0).length}人）</div></div>
          <div className="stat"><div className="n">{rows.filter((m) => m.source === "form" && !m.verified_at).length}</div><div className="l">DM未確認の人</div></div>
          {Object.keys(dups).length > 0 && <div className="stat warn"><div className="n">{Object.keys(dups).length}</div><div className="l">重複の可能性がある人</div></div>}
          {(() => { const ts = view.map((m) => m.answer_seconds).filter((x): x is number => typeof x === "number").sort((a, b) => a - b); const med = ts.length ? ts[Math.floor(ts.length / 2)] : null;
            return <div className="stat"><div className="n" style={{ fontSize: 20 }}>{fmtDuration(med)}</div><div className="l">回答時間の中央値（{ts.length}人）</div></div>; })()}
          <Bars title="卒業予定" data={count(view.map((m) => m.grad_year))} />
          <Bars title="志望業界" data={count(view.flatMap((m) => m.target_industries || []))} />
          <Bars title="直近3か月にしたこと" data={count(view.flatMap((m) => m.recent_actions || []))} />
          <Bars title="就活の情報源" data={count(view.flatMap((m) => m.job_info_sources || []))} />
        </div>

        <div className="card">
          <div className="row">
            <input className="in" placeholder="キーワード検索" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="in" value={fIntl} onChange={(e) => setFIntl(e.target.value)}><option value="">留学生：すべて</option><option value="yes">留学生のみ</option><option value="no">留学生以外</option></select>
            {shown.map((fd) => (
              <select key={fd.key as string} className="in" value={sel[fd.key as string] || ""} onChange={(e) => setSel((p) => ({ ...p, [fd.key as string]: e.target.value }))}>
                <option value="">{fd.label}：すべて</option>
                {(fd.key === "university" ? unis : fd.options || []).map((o) => <option key={o}>{o}</option>)}
              </select>
            ))}
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn sm ghost" style={{ flex: "0 0 auto" }} onClick={() => setMore((v) => !v)}>{more ? "条件をしまう" : "条件をもっと見る"}</button>
            {(activeLabel || q) && <button className="btn sm ghost" style={{ flex: "0 0 auto" }} onClick={() => { setSel({}); setFIntl(""); setQ(""); }}>条件をクリア</button>}
            <label className="check" style={{ margin: 0, flex: "0 0 auto" }}><input type="checkbox" checked={onlyUnsent} onChange={(e) => setOnlyUnsent(e.target.checked)} />ギフト未送付の人だけ</label>
            <button className="btn sm ghost" style={{ flex: "0 0 auto", marginLeft: "auto" }} onClick={csv}>CSVで書き出す（管理用）</button>
          </div>
          <div className="pitch">
            営業で使える一文：<b>「{activeLabel || "条件に合う"}の学生が、今 {view.length} 人います」</b>
          </div>
          <div className="scroll">
            <table className="tbl">
              <thead><tr><th>会員番号</th><th>ニックネーム</th><th>連絡先</th><th>ギフト</th><th>大学・学年</th><th>卒業予定</th><th>志望業界</th><th>インターン</th><th>直近3か月</th><th>招待</th><th>回答時間</th><th>登録日</th><th>経路</th></tr></thead>
              <tbody>
                {view.map((m) => (
                  <tr key={m.id} style={{ cursor: "pointer" }} onClick={() => (location.href = `/admin/m/${m.id}`)}>
                    <td style={{ whiteSpace: "nowrap", fontWeight: 700 }}>{memberCode(m.member_no) || "—"}</td>
                    <td><a href={`/admin/m/${m.id}`}>{m.nickname || "（未入力）"}</a>{m.is_international ? <span className="tag" style={{ marginLeft: 4 }}>留学生</span> : null}
                      {dups[m.id] && <span className="tag dup" title={`同じ端末・連絡先：${dups[m.id].join("、")}`}>重複？ {dups[m.id].join("、")}</span>}</td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {m.contact_line && <div><span className="tag line">LINE</span><button className="linkish" title="コピー" onClick={(e) => copyText(m.contact_line!, e)}>{m.contact_line}</button></div>}
                      {m.contact_instagram && <div><span className="tag ig">IG</span><a href={`https://www.instagram.com/${m.contact_instagram}/`} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>@{m.contact_instagram}</a></div>}
                      {!m.contact_line && !m.contact_instagram && "—"}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {m.source === "form" && !m.verified_at
                        ? <button className="btn sm verify-btn" disabled={busyId === m.id} onClick={(e) => verify(m, e)}>DM確認</button>
                        : <>
                          <span className={"gift " + (unsent(m) > 0 ? "todo" : "ok")}>{m.gifts_sent || 0}/{owed[m.id]?.owed ?? 0}</span>
                          {unsent(m) > 0 && <button className="btn sm gift-btn" disabled={busyId === m.id} onClick={(e) => giftSent(m, e)}>1枚送った</button>}
                        </>}
                    </td>
                    <td>{[m.university, m.grade].filter(Boolean).join(" ")}</td>
                    <td>{m.grad_year}</td>
                    <td>{(m.target_industries || []).map((i) => <span className="tag" key={i}>{i}</span>)}</td>
                    <td>{m.intern_count}</td>
                    <td>{(m.recent_actions || []).map((i) => <span className="tag" key={i}>{i}</span>)}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{owed[m.id]?.invited ? `${owed[m.id].invited}人` : "—"}{owed[m.id]?.pending ? <span className="note">（未確認{owed[m.id].pending}）</span> : null}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{fmtDuration(m.answer_seconds)}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{jstDate(m.created_at)}</td>
                    <td style={{ whiteSpace: "nowrap" }}><span className={"tag" + (m.source === "talk" ? " talk" : "")}>{m.source === "talk" ? "会話" : "フォーム"}</span></td>
                  </tr>
                ))}
                {view.length === 0 && <tr><td colSpan={13} style={{ color: "var(--mute)" }}>該当するメンバーがいません</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
