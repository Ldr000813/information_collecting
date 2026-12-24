// 新しい登録があったときのメール通知（Resend を使用）。
// 環境変数 RESEND_API_KEY が未設定なら何もしない。通知に失敗しても登録自体は成功させる。
export async function notifyNewMember(nickname: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const to = process.env.NOTIFY_EMAIL || "liderun26@gmail.com";
  const from = process.env.NOTIFY_FROM || "学生の声リサーチ <onboarding@resend.dev>";
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [to],
        subject: `新しい回答がありました（${nickname}）`,
        text: `新しい回答がありました。\n\nニックネーム：${nickname}\n`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) console.error("通知メールの送信に失敗:", r.status, await r.text().catch(() => ""));
  } catch (e) {
    console.error("通知メールの送信に失敗:", e);
  }
}
