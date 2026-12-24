"use client";
import { Fragment } from "react";
import { LABELS, MemberField } from "@/lib/fields";

export type Rep = { summary: string; values: string[]; pain_points: string[]; needs: string[]; quotes: string[]; research_fit: string[]; followups: string[] };

export function show(v: any) {
  if (v == null || v === "") return null;
  if (Array.isArray(v)) return v.length ? v.join("、") : null;
  if (typeof v === "boolean") return v ? "はい" : "いいえ";
  return String(v);
}

export function AttrList({ a }: { a: Record<string, any> }) {
  const keys = Object.keys(a).filter((k) => show(a[k]) != null);
  if (!keys.length) return <p className="note">会話から読み取れた属性はありません。</p>;
  return (
    <dl className="kv">
      {keys.map((k) => (<Fragment key={k}><dt>{LABELS[k as MemberField] || k}</dt><dd>{show(a[k])}</dd></Fragment>))}
    </dl>
  );
}

export function ReportView({ r }: { r: Rep }) {
  const L = (t: string, xs: string[]) => xs?.length ? (<><h3>{t}</h3><ul>{xs.map((x, i) => <li key={i}>{x}</li>)}</ul></>) : null;
  return (
    <div className="rep">
      <h3>要約</h3><p>{r.summary}</p>
      {L("大事にしていること", r.values)}
      {L("困っていること", r.pain_points)}
      {L("欲しいもの・ニーズ", r.needs)}
      {L("印象的な発言", (r.quotes || []).map((q) => `「${q}」`))}
      {L("向いている調査テーマ", r.research_fit)}
      {L("次に聞くとよいこと", r.followups)}
    </div>
  );
}
