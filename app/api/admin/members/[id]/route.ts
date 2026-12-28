import { NextRequest, NextResponse } from "next/server";
import { db, isAdmin, BUCKET } from "@/lib/server";
import { cleanMember, invitedBy } from "@/lib/fields";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = db();
  const { data: member, error } = await s.from("members").select("*").eq("id", params.id).single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  const [{ data: sessions }, { data: notes }, { data: referred }] = await Promise.all([
    s.from("sessions").select("*").eq("member_id", params.id).order("created_at", { ascending: false }),
    s.from("notes").select("*").eq("member_id", params.id).order("created_at", { ascending: false }),
    s.from("members").select("id, nickname, created_at, referral, member_no").not("referral", "is", null).neq("id", member.id).order("created_at", { ascending: true }),
  ]);
  // この人が招待した人（会員番号・旧コード・ニックネームのどれかで入力された人）
  const invited = (referred || []).filter((r: any) => invitedBy(r, member));
  return NextResponse.json({ member, sessions: sessions || [], notes: notes || [], referred: invited });
}

// 情報の修正
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const m: any = cleanMember(body);
  if (Number.isInteger(body?.gifts_sent) && body.gifts_sent >= 0 && body.gifts_sent <= 999) m.gifts_sent = body.gifts_sent; // 送ったギフトの枚数
  if (typeof body?.reward_paid === "boolean") { // 謝礼の支払い済みチェック
    m.reward_paid = body.reward_paid;
    m.reward_paid_at = body.reward_paid ? new Date().toISOString() : null;
  }
  const { data, error } = await db().from("members").update(m).eq("id", params.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// 削除（会話記録・メモ・添付PDFもすべて）
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = db();
  const { data: files } = await s.from("notes").select("file_path").eq("member_id", params.id).not("file_path", "is", null);
  const paths = (files || []).map((f: any) => f.file_path).filter(Boolean);
  if (paths.length) await s.storage.from(BUCKET).remove(paths);
  await s.from("notes").delete().eq("member_id", params.id);
  await s.from("sessions").delete().eq("member_id", params.id);
  const { error } = await s.from("members").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
