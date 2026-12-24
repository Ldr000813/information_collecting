import { NextRequest, NextResponse } from "next/server";
import { db, isAdmin } from "@/lib/server";
import { cleanMember } from "@/lib/fields";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = db();
  const { data: member, error } = await s.from("members").select("*").eq("id", params.id).single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  const { data: sessions } = await s.from("sessions").select("*").eq("member_id", params.id).order("created_at", { ascending: false });
  return NextResponse.json({ member, sessions: sessions || [] });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const m = cleanMember(await req.json());
  const { data, error } = await db().from("members").update(m).eq("id", params.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// 本人から削除の依頼があったとき用
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = db();
  await s.from("sessions").delete().eq("member_id", params.id);
  const { error } = await s.from("members").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
