import { AGE_GROUPS, GENDERS, GRADES, FIELD_TYPES, LANGUAGES, INTERESTS, PART_TIMES, JOB_HUNTING } from "./fields";

export type Extraction = {
  attributes: Record<string, any>;
  report: {
    summary: string;
    values: string[];
    pain_points: string[];
    needs: string[];
    quotes: string[];
    research_fit: string[];
    followups: string[];
  };
  sensitive_flags: string[];
};

export async function extractFromTranscript(transcript: string): Promise<Extraction> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY が未設定です");
  const model = (process.env.GEMINI_MODEL || "gemini-2.5-flash").replace(/["'\s]/g, "");

  const prompt = `あなたは大学生インタビューの記録係です。以下は、調査者（李）と大学生の会話を音声入力で書き起こしたものです（誤変換を含むことがあります）。
会話から、相手（大学生）の属性を抜き出し、短いレポートを作ってください。

# ルール
- 会話の中で相手がはっきり言ったことだけを使う。推測で埋めない。分からない項目は null（配列は []）。
- 住所は都道府県まで。市区町村・番地・最寄り駅などは出力しない。
- 本名、電話番号、メールアドレス、LINE ID、SNSのアカウントは出力しない。
- 健康・病気、宗教、政治的な考え、家族の事情、お金の詳しい事情などセンシティブな話が出ても、属性やレポートには書かない。代わりに sensitive_flags に「どんな種類の話が出たか」だけを短く書く（中身は書かない）。
- 選択肢がある項目は、次の中から最も近いものを選ぶ（当てはまらなければ null）：
  age_group: ${AGE_GROUPS.join(" / ")}
  gender: ${GENDERS.join(" / ")}（本人が言った場合のみ）
  grade: ${GRADES.join(" / ")}
  field_type: ${FIELD_TYPES.join(" / ")}
  languages（複数可）: ${LANGUAGES.join(" / ")}
  interests（複数可）: ${INTERESTS.join(" / ")}
  part_time: ${PART_TIMES.join(" / ")}
  job_hunting: ${JOB_HUNTING.join(" / ")}
- prefecture は「京都府」のように都道府県名で。海外なら「海外」。
- レポートは日本語。quotes は相手の発言をそのまま短く（1つ40字以内、最大5つ）。

# 出力（JSONのみ）
{
  "attributes": {
    "nickname": string|null, "age_group": string|null, "gender": string|null, "prefecture": string|null,
    "university": string|null, "grade": string|null, "field_type": string|null, "faculty": string|null,
    "nationality": string|null, "languages": string[], "is_international": boolean|null,
    "interests": string[], "part_time": string|null, "job_hunting": string|null, "apps": string|null
  },
  "report": {
    "summary": "3〜4文の要約",
    "values": ["大事にしていること・価値観"],
    "pain_points": ["困っていること・不満"],
    "needs": ["欲しいもの・してほしいこと"],
    "quotes": ["印象的な発言"],
    "research_fit": ["この人に向いている調査テーマ（例：学生向け家計アプリ、留学生の住まい探し）"],
    "followups": ["次に聞くとよい質問"]
  },
  "sensitive_flags": []
}

# 書き起こし
${transcript.slice(0, 30000)}`;

  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 55000);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal,
    });
    if (!r.ok) throw new Error(`Gemini HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const data = await r.json();
    const text: string = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") || "";
    const parsed = safeJson(text);
    if (!parsed || !parsed.attributes || !parsed.report) throw new Error("AIの出力を読み取れませんでした");
    const rep = parsed.report;
    const arr = (v: any) => (Array.isArray(v) ? v.map(String).slice(0, 10) : []);
    return {
      attributes: parsed.attributes,
      report: {
        summary: String(rep.summary || ""),
        values: arr(rep.values), pain_points: arr(rep.pain_points), needs: arr(rep.needs),
        quotes: arr(rep.quotes), research_fit: arr(rep.research_fit), followups: arr(rep.followups),
      },
      sensitive_flags: arr(parsed.sensitive_flags),
    };
  } finally {
    clearTimeout(timer);
  }
}

function safeJson(t: string): any {
  try { return JSON.parse(t); } catch {}
  const m = t.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch {} }
  return null;
}
