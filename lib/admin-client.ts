"use client";
import { useEffect, useState } from "react";

const KEY = "panel_admin_pw";

export function useAdmin() {
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState<boolean | null>(null);
  useEffect(() => {
    let s: string | null = null;
    try { s = sessionStorage.getItem(KEY); } catch {}
    if (s) { setPw(s); check(s).then(setAuthed); } else setAuthed(false);
  }, []);
  async function check(p: string) {
    const r = await fetch("/api/admin/members", { headers: { "x-admin-password": p }, cache: "no-store" });
    return r.ok;
  }
  async function login(p: string) {
    const ok = await check(p);
    if (ok) { setPw(p); try { sessionStorage.setItem(KEY, p); } catch {} }
    setAuthed(ok);
    return ok;
  }
  function api(path: string, init: RequestInit = {}) {
    const isForm = typeof FormData !== "undefined" && init.body instanceof FormData; // ファイル送信はブラウザに任せる
    const base: Record<string, string> = isForm ? { "x-admin-password": pw } : { "Content-Type": "application/json", "x-admin-password": pw };
    return fetch(path, { ...init, cache: "no-store", headers: { ...base, ...((init.headers as any) || {}) } });
  }
  return { pw, authed, login, api };
}
