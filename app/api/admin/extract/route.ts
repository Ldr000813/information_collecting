import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/server";
import { extractFromTranscript } from "@/lib/gemini";
import { cleanMember } from "@/lib/fields";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 書き起こし → 属性とレポート（保存はしない）
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { transcript } = await req.json();
  if (typeof transcript !== "string" || transcript.trim().length < 20)
    return NextResponse.json({ error: "書き起こしが短すぎます" }, { status: 400 });
  try {
    const r = await extractFromTranscript(transcript);
    const attributes = cleanMember(r.attributes); // 許可した項目だけに絞る
    delete (attributes as any).contact_line; delete (attributes as any).contact_instagram; delete (attributes as any).contact_email; delete (attributes as any).note; delete (attributes as any).referral;
    return NextResponse.json({ attributes, report: r.report, sensitive_flags: r.sensitive_flags, model: r.model });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "分析に失敗しました" }, { status: 502 });
  }
}
