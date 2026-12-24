import { NextRequest, NextResponse } from "next/server";
import { db, isAdmin, BUCKET } from "@/lib/server";

export const dynamic = "force-dynamic";

// 添付PDFを開くための一時URL（5分だけ有効）
export async function GET(req: NextRequest, { params }: { params: { noteId: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = db();
  const { data: note } = await s.from("notes").select("file_path").eq("id", params.noteId).single();
  if (!note?.file_path) return NextResponse.json({ error: "PDFがありません" }, { status: 404 });
  const { data, error } = await s.storage.from(BUCKET).createSignedUrl(note.file_path, 300);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ url: data.signedUrl });
}

// メモを削除（添付PDFも消す）
export async function DELETE(req: NextRequest, { params }: { params: { noteId: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = db();
  const { data: note } = await s.from("notes").select("file_path").eq("id", params.noteId).single();
  if (note?.file_path) await s.storage.from(BUCKET).remove([note.file_path]);
  const { error } = await s.from("notes").delete().eq("id", params.noteId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
