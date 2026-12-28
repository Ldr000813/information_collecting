import { NextRequest, NextResponse } from "next/server";
import { createHash, randomInt } from "crypto";
import { db, isRecruiting } from "@/lib/server";
import { notifyNewMember } from "@/lib/notify";
import { cleanMember, missingRequired, memberCode, looksLikeRealName, REAL_NAME_MSG } from "@/lib/fields";

export const dynamic = "force-dynamic";
const CLOSED_MSG = "申し訳ありません。現在、協力メンバーの募集を締め切っています。";
const ALREADY_MSG = "この端末からはすでに登録されています。1人1回までです。";
const TOO_MANY_MSG = "短い時間に登録が集中しています。少し時間をおいてからもう一度お試しください。";
const FAIL_MSG = "登録に失敗しました。時間をおいてもう一度お試しください。";

// 同じ回線から、この時間内にこの件数を超える登録は受け付けない（大学のWi-Fiで友達と一緒に登録できる程度の余裕をもたせる）
const RATE_WINDOW_MIN = 10;
const RATE_MAX = 8;

// 回線（IPアドレス）はそのまま保存せず、ハッシュにして保存する
function ipHash(req: NextRequest): string | null {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  if (!ip) return null;
  const salt = process.env.IP_SALT || process.env.ADMIN_PASSWORD || "student-panel";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

// 公開フォームからの登録
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?.website) return NextResponse.json({ ok: true, code: "", pin: "" }); // ボット対策（見えない項目に入力があれば保存しない）
    if (!(await isRecruiting())) return NextResponse.json({ error: CLOSED_MSG, closed: true }, { status: 409 });
    if (body?.consent !== true) return NextResponse.json({ error: "同意が必要です" }, { status: 400 });

    const m = cleanMember(body);
    delete (m as any).note; // メモは管理者だけが書く
    const miss = missingRequired(m);
    if (miss) return NextResponse.json({ error: `「${miss}」を入力してください` }, { status: 400 });
    if (looksLikeRealName(m.nickname || "")) return NextResponse.json({ error: REAL_NAME_MSG }, { status: 400 });
    delete (m as any).contact_line; delete (m as any).contact_instagram; delete (m as any).contact_email; delete (m as any).reward_method; // フォームでは名前・連絡先を受け取らない（連絡先は運営が管理画面で記録）
    delete (m as any).interests; delete (m as any).part_time; delete (m as any).job_hunting; delete (m as any).apps; // 旧項目

    const s = db();
    const device_id = typeof body?.device_id === "string" && /^[a-zA-Z0-9-]{8,64}$/.test(body.device_id) ? body.device_id : null;
    const ip_hash = ipHash(req);

    // 同じ端末からの2回目は受け付けない
    if (device_id) {
      const { count } = await s.from("members").select("id", { count: "exact", head: true }).eq("device_id", device_id);
      if ((count ?? 0) > 0) return NextResponse.json({ error: ALREADY_MSG, already: true }, { status: 409 });
    }
    // 同じ回線からの連続登録を制限（ボットの大量登録対策）
    if (ip_hash) {
      const since = new Date(Date.now() - RATE_WINDOW_MIN * 60 * 1000).toISOString();
      const { count } = await s.from("members").select("id", { count: "exact", head: true }).eq("ip_hash", ip_hash).gte("created_at", since);
      if ((count ?? 0) >= RATE_MAX) return NextResponse.json({ error: TOO_MANY_MSG }, { status: 429 });
    }

    const claim_pin = String(randomInt(0, 10000)).padStart(4, "0"); // 受取コード（本人にだけ見せる）
    const { data, error } = await s.from("members")
      .insert({ ...m, source: "form", consent_at: new Date().toISOString(), device_id, ip_hash, claim_pin })
      .select("id, member_no").single();
    if (error) throw error;
    await notifyNewMember(m.nickname || "（ニックネームなし）"); // 運営にメールで通知（ニックネームのみ）
    return NextResponse.json({ ok: true, code: memberCode(data.member_no), pin: claim_pin });
  } catch (e: any) {
    console.error("登録エラー:", e?.message || e); // 詳しい内容はサーバーのログにだけ残す
    return NextResponse.json({ error: FAIL_MSG }, { status: 500 });
  }
}
