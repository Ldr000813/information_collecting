import { NextResponse } from "next/server";
import { db } from "@/lib/server";
import { buildReport, publicReport, REPORT_COLUMNS, type ReportRow } from "@/lib/report";

// 企業向けの匿名集計（営業サイトから読む）。個人が分かる列は読まない・返さない
export const revalidate = 60; // 1分ごとに最新の登録を反映

const CORS = {
  "Access-Control-Allow-Origin": "*", // 集計だけなので、どのサイトから読んでもよい
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

function excluded(): number[] {
  return (process.env.REPORT_EXCLUDE || "").split(/[,\s]+/).map((x) => parseInt(x.replace(/^SV0*/i, ""), 10)).filter((x) => Number.isFinite(x));
}

export async function GET() {
  try {
    const { data, error } = await db().from("members").select(REPORT_COLUMNS);
    if (error) throw error;
    const report = publicReport(buildReport((data || []) as ReportRow[], excluded()));
    return NextResponse.json({ updatedAt: new Date().toISOString(), ...report }, { headers: CORS });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: { ...CORS, "Cache-Control": "no-store" } });
  }
}
export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}
