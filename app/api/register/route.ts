import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server";
import { cleanMember } from "@/lib/fields";

export const dynamic = "force-dynamic";

// 公開フォームからの登録
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?.website) return NextResponse.json({ ok: true }); // ボット対策（見えない項目に入力があれば無視）
    if (body?.consent !== true) return NextResponse.json({ error: "同意が必要です" }, { status: 400 });
    const m = cleanMember(body);
    delete (m as any).note; // メモは管理者だけが書く
    if (!m.nickname) return NextResponse.json({ error: "ニックネームを入力してください" }, { status: 400 });
    if (!m.contact_line && !m.contact_email) return NextResponse.json({ error: "LINE ID かメールのどちらかを入力してください" }, { status: 400 });
    const { error } = await db().from("members").insert({ ...m, source: "form", consent_at: new Date().toISOString() });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "登録に失敗しました" }, { status: 500 });
  }
}
