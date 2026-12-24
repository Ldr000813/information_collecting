import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";

// サーバー専用（API ルートからだけ使う）
export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY が未設定です");
  return createClient(url, key, { auth: { persistSession: false } });
}

export function isAdmin(req: NextRequest): boolean {
  const env = process.env.ADMIN_PASSWORD || "";
  const sent = req.headers.get("x-admin-password") || "";
  return env.length > 0 && sent === env;
}

export const BUCKET = "member-files";

// 募集の上限（フォームからの登録がこの人数に達したら募集を締め切る）。Vercel の環境変数 PANEL_LIMIT で変更可
export function panelLimit(): number {
  const n = parseInt(process.env.PANEL_LIMIT || "", 10);
  return Number.isFinite(n) && n > 0 ? n : 100;
}
export async function isRecruiting(): Promise<boolean> {
  const { count, error } = await db().from("members").select("id", { count: "exact", head: true }).eq("source", "form");
  if (error) throw error;
  return (count ?? 0) < panelLimit();
}
