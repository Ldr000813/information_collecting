import {
  AGE_GROUPS, GENDERS, GRADES, FIELD_TYPES, LANGUAGES, GRAD_YEARS, CAREER_PLANS, INDUSTRIES, INTERN_COUNTS, JOB_SOURCES,
  RECENT_ACTIONS, HOUSING, BUDGETS, PT_FREQS, PAYMENTS, SUBSCRIPTIONS, PHONES, SNS_LIST, PARTICIPATION, TIME_SLOTS, TAGS, PLANS_TO_BUY, SPENDING, PAINS, BUY_INFO_SOURCES,
} from "./fields";

// 有料プラン想定。上から順に使い、失敗したら下のモデルに切り替える
const DEFAULT_MODELS = ["gemini-3.8-flash", "gemini-flash-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
const PER_MODEL_MS = 18000; // 1モデルあたりの待ち時間（全体で60秒以内に収める）
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type Extraction = {
  model: string;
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
  // 先頭から順に試す（失敗したら次のモデルへ＝バージョンダウン）。GEMINI_MODELS で上書き可。
  const clean = (m: string) => m.replace(/["'\s]/g, "");
  const envList = (process.env.GEMINI_MODELS || process.env.GEMINI_MODEL || "").split(",").map(clean).filter(Boolean);
  const chain = (envList.length ? envList : DEFAULT_MODELS).filter((m, i, a) => a.indexOf(m) === i);

  const prompt = `あなたは大学生インタビューの記録係です。以下は、調査者（李）と大学生の会話を音声入力で書き起こしたものです（誤変換を含むことがあります）。
会話から、相手（大学生）の属性を抜き出し、短いレポートを作ってください。

# ルール
- 会話の中で相手がはっきり言ったことだけを使う。推測で埋めない。分からない項目は null（配列は []）。
- 住所は都道府県まで。市区町村・番地・最寄り駅などは出力しない。
- 本名、電話番号、メールアドレス、LINE ID、SNSのアカウントは出力しない。
- monthly_budget（月に自由に使えるお金）は、本人が言った場合に下の範囲から選ぶだけ。それ以外のお金の詳しい事情（借金・仕送り額・家計の苦しさなど）は書かない。
- 健康・病気、宗教、政治的な考え、家族の事情、お金の詳しい事情などセンシティブな話が出ても、属性やレポートには書かない。代わりに sensitive_flags に「どんな種類の話が出たか」だけを短く書く（中身は書かない）。
- 選択肢がある項目は、次の中から最も近いものを選ぶ（当てはまらなければ null）：
  age_group: ${AGE_GROUPS.join(" / ")}
  gender: ${GENDERS.join(" / ")}（本人が言った場合のみ）
  grade: ${GRADES.join(" / ")}
  field_type: ${FIELD_TYPES.join(" / ")}
  languages（複数可）: ${LANGUAGES.join(" / ")}
  grad_year: ${GRAD_YEARS.join(" / ")}
  career_plan: ${CAREER_PLANS.join(" / ")}
  target_industries（最大3つ）: ${INDUSTRIES.join(" / ")}
  intern_count（これまでのインターン参加社数）: ${INTERN_COUNTS.join(" / ")}
  job_info_sources（就活の情報源・複数可）: ${JOB_SOURCES.join(" / ")}
  recent_actions（直近3か月にしたこと・複数可）: ${RECENT_ACTIONS.join(" / ")}
  housing: ${HOUSING.join(" / ")}
  monthly_budget: ${BUDGETS.join(" / ")}
  part_time_freq: ${PT_FREQS.join(" / ")}
  payment_methods（複数可）: ${PAYMENTS.join(" / ")}
  subscriptions（複数可）: ${SUBSCRIPTIONS.join(" / ")}
  phone_os: ${PHONES.join(" / ")}
  main_sns: ${SNS_LIST.join(" / ")}
  participation（複数可）: ${PARTICIPATION.join(" / ")}
  time_slots（複数可）: ${TIME_SLOTS.join(" / ")}
  tags（複数可・会話ではっきり出たものだけ・10個まで）: ${TAGS.join(" / ")}
  plans_to_buy（複数可・3か月以内に買う・始める予定）: ${PLANS_TO_BUY.join(" / ")}
  spending_top（3つまで・お金の使い道）: ${SPENDING.join(" / ")}
  pain_points（複数可・最近の不便・不満）: ${PAINS.join(" / ")}
  buy_info_sources（複数可・買う前の情報源）: ${BUY_INFO_SOURCES.join(" / ")}
- prefecture は「京都府」のように都道府県名で。海外なら「海外」。
- レポートは日本語。quotes は相手の発言をそのまま短く（1つ40字以内、最大5つ）。

# 出力（JSONのみ）
{
  "attributes": {
    "nickname": string|null, "age_group": string|null, "gender": string|null, "prefecture": string|null,
    "university": string|null, "grade": string|null, "field_type": string|null, "faculty": string|null,
    "nationality": string|null, "languages": string[], "is_international": boolean|null,
    "grad_year": string|null, "career_plan": string|null, "target_industries": string[], "intern_count": string|null,
    "job_info_sources": string[], "recent_actions": string[], "housing": string|null, "monthly_budget": string|null,
    "part_time_freq": string|null, "payment_methods": string[], "subscriptions": string[], "phone_os": string|null,
    "main_sns": string|null, "participation": string[], "time_slots": string[], "tags": string[],
    "plans_to_buy": string[], "spending_top": string[], "pain_points": string[], "buy_info_sources": string[],
    "open_answer": "最近お金を払ってよかったものとその理由（会話に出た場合のみ・1〜2文）" | null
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
  const errors: string[] = [];
  for (const model of chain) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), PER_MODEL_MS);
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal,
        });
        if (!r.ok) {
          errors.push(`${model}: HTTP ${r.status}`);
          if (r.status === 429 && attempt === 0) { await sleep(3000); continue; } // レート制限 → 少し待って同じモデルでもう一度
          break; // 次のモデルへ
        }
        const data = await r.json();
        const text: string = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") || "";
        const parsed = safeJson(text);
        if (!parsed || !parsed.attributes || !parsed.report) { errors.push(`${model}: 出力を読み取れず`); break; }
        const rep = parsed.report;
        const arr = (v: any) => (Array.isArray(v) ? v.map(String).slice(0, 10) : []);
        return {
          model,
          attributes: parsed.attributes,
          report: {
            summary: String(rep.summary || ""),
            values: arr(rep.values), pain_points: arr(rep.pain_points), needs: arr(rep.needs),
            quotes: arr(rep.quotes), research_fit: arr(rep.research_fit), followups: arr(rep.followups),
          },
          sensitive_flags: arr(parsed.sensitive_flags),
        };
      } catch (e: any) {
        errors.push(`${model}: ${e?.name === "AbortError" ? "タイムアウト" : "通信エラー"}`);
        break;
      } finally {
        clearTimeout(timer);
      }
    }
  }
  throw new Error("すべてのモデルで失敗しました（" + errors.join(" ／ ") + "）");
}

function safeJson(t: string): any {
  try { return JSON.parse(t); } catch {}
  const m = t.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch {} }
  return null;
}
