import { NextRequest, NextResponse } from "next/server";
import { db, isAdmin } from "@/lib/server";

export const dynamic = "force-dynamic";

// 会話セッションの保存
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const b = await req.json();
  if (typeof b?.transcript !== "string" || !b.transcript.trim()) return NextResponse.json({ error: "書き起こしがありません" }, { status: 400 });
  const { data, error } = await db().from("sessions").insert({
    member_id: typeof b.member_id === "string" && b.member_id ? b.member_id : null,
    lang: typeof b.lang === "string" ? b.lang.slice(0, 10) : null,
    transcript: b.transcript.slice(0, 50000),
    attributes: b.attributes ?? null,
    report: b.report ?? null,
  }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
