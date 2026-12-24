import { NextResponse } from "next/server";
import { isRecruiting } from "@/lib/server";

export const dynamic = "force-dynamic";

// フォームを開いたときに、いま募集中かどうかだけを返す（人数は返さない）
export async function GET() {
  try {
    return NextResponse.json({ open: await isRecruiting() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ open: true }); // 確認できないときはフォームを出す（登録時にもう一度確認する）
  }
}
