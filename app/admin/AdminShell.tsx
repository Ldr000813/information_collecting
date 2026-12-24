"use client";
import { useState } from "react";

export function AdminNav({ active }: { active: "list" | "talk" }) {
  return (
    <div className="anav"><div className="wrap wide">
      <b>母集団 管理</b>
      <a href="/admin" className={active === "list" ? "on" : ""}>メンバー一覧</a>
      <a href="/admin/talk" className={active === "talk" ? "on" : ""}>会話を記録</a>
      <a href="/" target="_blank" style={{ marginLeft: "auto" }}>登録フォーム ↗</a>
    </div></div>
  );
}

export function Login({ onLogin }: { onLogin: (p: string) => Promise<boolean> }) {
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  return (
    <div className="wrap" style={{ maxWidth: 380, paddingTop: 80 }}>
      <div className="card">
        <h2>管理ログイン</h2>
        <form onSubmit={async (e) => { e.preventDefault(); setErr(""); if (!(await onLogin(p))) setErr("パスワードが違います"); }}>
          <input className="in" type="password" placeholder="パスワード" value={p} onChange={(e) => setP(e.target.value)} />
          <button className="btn full" style={{ marginTop: 10 }}>ログイン</button>
        </form>
        {err && <p className="err">{err}</p>}
      </div>
    </div>
  );
}
