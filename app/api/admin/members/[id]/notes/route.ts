import { NextRequest, NextResponse } from "next/server";
import { db, isAdmin, BUCKET } from "@/lib/server";

export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel の送信上限（約4.5MB）に収める

// メモを追加（本文＋任意でPDF）
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const form = await req.formData();
    const body = String(form.get("body") || "").trim().slice(0, 5000);
    const file = form.get("file") as File | null;
    if (!body && !file) return NextResponse.json({ error: "メモかPDFのどちらかを入れてください" }, { status: 400 });

    const s = db();
    let file_path: string | null = null;
    let file_name: string | null = null;
    if (file && file.size > 0) {
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) return NextResponse.json({ error: "添付できるのはPDFだけです" }, { status: 400 });
      if (file.size > MAX_BYTES) return NextResponse.json({ error: "PDFは4MBまでです" }, { status: 400 });
      file_name = file.name.slice(0, 120);
      file_path = `${params.id}/${Date.now()}.pdf`;
      const up = await s.storage.from(BUCKET).upload(file_path, Buffer.from(await file.arrayBuffer()), { contentType: "application/pdf", upsert: false });
      if (up.error) throw up.error;
    }
    const { data, error } = await s.from("notes").insert({ member_id: params.id, body: body || null, file_path, file_name }).select().single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "保存に失敗しました" }, { status: 500 });
  }
}
