"use client";
// 利用規約・プライバシーポリシー・運営者情報で共通の枠（日本語／英語の切り替えつき）
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { OPERATOR } from "@/lib/operator";
import LangSwitch from "./LangSwitch";

const LINKS = {
  ja: { form: "登録フォームに戻る", about: "運営者情報", terms: "利用規約", privacy: "プライバシーポリシー", enacted: "制定", updated: "最終改定", note: "" },
  en: { form: "Back to the sign-up form", about: "About us", terms: "Terms of Service", privacy: "Privacy Policy", enacted: "Established", updated: "Last updated",
    note: "This English version is provided for convenience. If it differs from the Japanese version, the Japanese version applies." },
};

export function LegalShell({ title, ja, en, enSummary, dated }: {
  title: { ja: string; en: string }; ja: React.ReactNode; en: React.ReactNode; enSummary?: string; dated?: boolean;
}) {
  const [lang, setLangState] = useState<Lang>("ja");
  useEffect(() => {
    // ?lang=en → フォームで選んだ言語 → ブラウザの言語
    const q = new URLSearchParams(location.search).get("lang");
    let saved: string | null = null;
    try { saved = localStorage.getItem("panel_lang"); } catch {}
    const l = q === "en" || q === "ja" ? q : saved === "en" || saved === "ja" ? saved : (navigator.language || "ja").toLowerCase().startsWith("ja") ? "ja" : "en";
    setLangState(l as Lang); document.documentElement.lang = l;
  }, []);
  function setLang(l: Lang) {
    setLangState(l); document.documentElement.lang = l;
    try { localStorage.setItem("panel_lang", l); } catch {}
    const u = new URL(location.href); u.searchParams.set("lang", l); history.replaceState(null, "", u.toString());
  }
  const L = LINKS[lang];
  const q = `?lang=${lang}`;
  return (
    <>
      <div className="top"><LangSwitch lang={lang} setLang={setLang} /><div className="wrap">
        <div className="eyebrow">STUDENT VOICE RESEARCH</div>
        <h1>{title[lang]}</h1>
        <p>{lang === "en" ? "Student Voice Research" : OPERATOR.name}</p>
      </div></div>
      <main className="wrap legal" style={{ paddingBottom: 48 }}>
        <a className="back-form" href={`/${q}`}>← {L.form}</a>
        {lang === "ja" && enSummary && <div className="card en-sum"><b>English summary</b><p>{enSummary}</p><button type="button" className="linkish" onClick={() => setLang("en")}>Read the full English version →</button></div>}
        {lang === "en" && L.note && <p className="note" style={{ margin: "0 0 10px" }}>{L.note}</p>}
        <div className="card">
          {lang === "en" ? en : ja}
          {dated && <p className="note legal-date">{L.enacted}：{OPERATOR.enacted}　／　{L.updated}：{OPERATOR.updated}</p>}
        </div>
        <nav className="legal-links">
          <a href={`/${q}`}>{L.form}</a>
          <a href={`/about${q}`}>{L.about}</a>
          <a href={`/terms${q}`}>{L.terms}</a>
          <a href={`/privacy${q}`}>{L.privacy}</a>
        </nav>
      </main>
    </>
  );
}

export function Contact({ lang = "ja" }: { lang?: Lang }) {
  const en = lang === "en";
  return (
    <ul>
      <li>{en ? "Email" : "メール"}：<a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a></li>
      <li>LINE：<a href={OPERATOR.lineUrl} target="_blank" rel="noopener">{en ? "Our LINE account (add as a friend)" : "運営のLINE（友だち追加）"}</a></li>
      <li>Instagram：<a href={`https://www.instagram.com/${OPERATOR.instagram}/`} target="_blank" rel="noopener">@{OPERATOR.instagram}</a></li>
    </ul>
  );
}
