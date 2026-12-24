import { NextRequest, NextResponse } from "next/server";
import { db, isAdmin } from "@/lib/server";
import { cleanMember } from "@/lib/fields";

export const dynamic = "force-dynamic";

// 一覧（管理者のみ）
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { data, error } = await db().from("members").select("*").order("created_at", { ascending: false }).limit(5000);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// 管理者が手動で追加（会話から作るときなど）
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const m = cleanMember(body);
  const { data, error } = await db().from("members")
    .insert({ ...m, source: body?.source === "talk" ? "talk" : "form", consent_at: body?.consent ? new Date().toISOString() : null })
    .select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
