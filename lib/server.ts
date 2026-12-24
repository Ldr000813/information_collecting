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
