import { NextRequest, NextResponse } from "next/server";
import { db, isRecruiting } from "@/lib/server";
import { notifyNewMember } from "@/lib/notify";
import { cleanMember, missingRequired, memberCode, looksLikeRealName, REAL_NAME_MSG } from "@/lib/fields";

export const dynamic = "force-dynamic";
const CLOSED_MSG = "申し訳ありません。現在、協力メンバーの募集を締め切っています。";

// 公開フォームからの登録
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?.website) return NextResponse.json({ ok: true }); // ボット対策（見えない項目に入力があれば無視）
    if (!(await isRecruiting())) return NextResponse.json({ error: CLOSED_MSG, closed: true }, { status: 409 });
    if (body?.consent !== true) return NextResponse.json({ error: "同意が必要です" }, { status: 400 });
    const m = cleanMember(body);
    delete (m as any).note; // メモは管理者だけが書く
    const miss = missingRequired(m);
    if (miss) return NextResponse.json({ error: `「${miss}」を入力してください` }, { status: 400 });
    if (looksLikeRealName(m.nickname || "")) return NextResponse.json({ error: REAL_NAME_MSG }, { status: 400 });
    delete (m as any).contact_line; delete (m as any).contact_instagram; delete (m as any).contact_email; delete (m as any).reward_method; // フォームでは名前・連絡先を受け取らない（連絡先は運営が管理画面で記録）
    delete (m as any).interests; delete (m as any).part_time; delete (m as any).job_hunting; delete (m as any).apps; // 旧項目
    const { data, error } = await db().from("members").insert({ ...m, source: "form", consent_at: new Date().toISOString() }).select("id, member_no").single();
    if (error) throw error;
    await notifyNewMember(m.nickname || "（ニックネームなし）"); // 運営にメールで通知（ニックネームのみ）
    return NextResponse.json({ ok: true, code: memberCode(data.member_no) }); // 会員番号（招待コードにも使う）
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "登録に失敗しました" }, { status: 500 });
  }
}
