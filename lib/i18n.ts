// 登録フォームの英語表示用。保存する値は日本語のまま（管理画面・集計がそのまま使える）。
export type Lang = "ja" | "en";

// 選択肢の英語表示（日本語の値 → 英語のラベル）
export const OPT_EN: Record<string, string> = {
  // 基本
  女性: "Female", 男性: "Male", その他: "Other", 回答しない: "Prefer not to say",
  学部1年: "Undergrad, 1st year", 学部2年: "Undergrad, 2nd year", 学部3年: "Undergrad, 3rd year", 学部4年: "Undergrad, 4th year",
  修士: "Master's", 博士: "PhD", "その他・社会人": "Other / working",
  文系: "Humanities / social sciences", 理系: "Science / engineering",
  // 都道府県
  北海道: "Hokkaido", 青森県: "Aomori", 岩手県: "Iwate", 宮城県: "Miyagi", 秋田県: "Akita", 山形県: "Yamagata", 福島県: "Fukushima",
  茨城県: "Ibaraki", 栃木県: "Tochigi", 群馬県: "Gunma", 埼玉県: "Saitama", 千葉県: "Chiba", 東京都: "Tokyo", 神奈川県: "Kanagawa",
  新潟県: "Niigata", 富山県: "Toyama", 石川県: "Ishikawa", 福井県: "Fukui", 山梨県: "Yamanashi", 長野県: "Nagano", 岐阜県: "Gifu",
  静岡県: "Shizuoka", 愛知県: "Aichi", 三重県: "Mie", 滋賀県: "Shiga", 京都府: "Kyoto", 大阪府: "Osaka", 兵庫県: "Hyogo",
  奈良県: "Nara", 和歌山県: "Wakayama", 鳥取県: "Tottori", 島根県: "Shimane", 岡山県: "Okayama", 広島県: "Hiroshima", 山口県: "Yamaguchi",
  徳島県: "Tokushima", 香川県: "Kagawa", 愛媛県: "Ehime", 高知県: "Kochi", 福岡県: "Fukuoka", 佐賀県: "Saga", 長崎県: "Nagasaki",
  熊本県: "Kumamoto", 大分県: "Oita", 宮崎県: "Miyazaki", 鹿児島県: "Kagoshima", 沖縄県: "Okinawa", 海外: "Outside Japan",
  // 就活・進路
  "26卒": "Graduating 2026", "27卒": "Graduating 2027", "28卒": "Graduating 2028", "29卒": "Graduating 2029",
  "30卒以降": "2030 or later", "既卒・その他": "Already graduated / other",
  就職: "Get a job", 大学院進学: "Graduate school", 起業: "Start a business", 留学: "Study abroad", 未定: "Undecided",
  "IT・Web": "IT / Web", メーカー: "Manufacturing", 商社: "Trading company", 金融: "Finance", コンサル: "Consulting",
  "広告・マスコミ": "Advertising / media", "人材・教育": "HR / education", "不動産・建設": "Real estate / construction",
  "小売・サービス": "Retail / services", "旅行・観光": "Travel / tourism", 公務員: "Public sector", 外資系: "Foreign company",
  まだ決めていない: "Not decided yet",
  "0社": "None", "1社": "1 company", "2〜5社": "2–5 companies", "6社以上": "6 or more",
  マイナビ: "Mynavi", リクナビ: "Rikunabi", ワンキャリア: "ONE CAREER", 外資就活: "Gaishishukatsu",
  企業の採用HP: "Company career sites", 大学のキャリアセンター: "University career center", "先輩・OB訪問": "Seniors / alumni",
  友人: "Friends", まだ集めていない: "Not started yet",
  // 直近3か月
  インターンに参加した: "Did an internship", アプリやゲームに課金した: "Paid for an app or game",
  新しくサブスクを始めた: "Started a new subscription", "引っ越し・部屋探しをした": "Moved / looked for a room",
  "資格・語学の勉強を始めた": "Started studying for a license or language", 海外に行った: "Went abroad",
  "起業・副業を始めた": "Started a business or side job", 新しいバイトを始めた: "Started a new part-time job",
  ネットで1万円以上の買い物をした: "Bought something over ¥10,000 online", 当てはまるものはない: "None of these",
  // 暮らし・お金
  一人暮らし: "Live alone", 実家: "With family", 寮: "Dormitory", シェアハウス: "Share house",
  "1万円未満": "Under ¥10,000", "1〜3万円": "¥10,000–30,000", "3〜5万円": "¥30,000–50,000", "5万円以上": "¥50,000 or more",
  答えたくない: "Prefer not to say",
  していない: "No part-time job", "週1〜2日": "1–2 days a week", "週3〜4日": "3–4 days a week", "週5日以上": "5+ days a week",
  現金: "Cash", クレジットカード: "Credit card", 交通系IC: "Transit IC card", 楽天ペイ: "Rakuten Pay", d払い: "d Barai",
  Amazonプライム: "Amazon Prime", ChatGPTなどAI: "AI tools (ChatGPT etc.)", 学習系アプリ: "Learning apps", なし: "None",
  // お金と買い物・困りごと
  パソコン: "Laptop / PC", スマホ: "Smartphone", "イヤホン・タブレットなどのガジェット": "Gadgets (earphones, tablet…)", 旅行: "Travel", 引っ越し: "Moving",
  "資格・語学の講座": "License / language course", "ジム・フィットネス": "Gym / fitness", 新しいサブスク: "A new subscription", 就活サービス: "Job-hunting service",
  "服・ファッション": "Clothes / fashion", "コスメ・美容": "Cosmetics / beauty", 運転免許: "Driver's license", 特になし: "Nothing in particular",
  "食事・カフェ": "Eating out / cafés", "お酒・飲み会": "Drinks / parties", ファッション: "Fashion", 推し活: "Supporting an idol (oshi)",
  "自己投資（勉強・資格）": "Self-investment (study, licenses)", "ゲーム・アプリ課金": "Games / in-app purchases", "趣味（スポーツ・音楽など）": "Hobbies (sports, music…)",
  "交際費・デート": "Socializing / dating", ガジェット: "Gadgets", 貯金: "Saving",
  就活: "Job hunting", "授業・課題": "Classes / assignments", 研究: "Research", バイト: "Part-time job", お金の管理: "Managing money", 住まい: "Housing",
  "移動・通学": "Getting around / commuting", 人間関係: "Relationships", "健康・睡眠": "Health / sleep", 時間の使い方: "Time management", 語学: "Languages",
  情報が多すぎて選べない: "Too much information to choose", "友達・家族": "Friends / family", Google検索: "Google search",
  "比較サイト・口コミサイト": "Comparison / review sites", "Amazon・楽天のレビュー": "Amazon / Rakuten reviews", "AI（ChatGPTなど）": "AI (ChatGPT etc.)",
  店頭で見る: "In stores", 特に調べない: "I don't really research",
  // 参加・謝礼
  対面: "In person", オンライン: "Online", 平日の昼: "Weekday daytime", 平日の夜: "Weekday evening", 土日: "Weekends",
  "現金（手渡し）": "Cash (in person)",
  // タグのグループ
  食べもの: "Food", "体・おでかけ": "Body & going out", "趣味・エンタメ": "Hobbies & entertainment",
  "おしゃれ・暮らし": "Style & lifestyle", "学び・キャリア": "Learning & career",
  // タグ
  ラーメンファン: "Ramen fan", カフェ巡り: "Café hopper", 自炊派: "Home cook", 甘党: "Sweet tooth", お酒好き: "Enjoys drinking",
  辛いもの好き: "Loves spicy food", 焼肉好き: "Yakiniku lover", 食べ歩き: "Food explorer", コンビニ新作チェック: "Checks new konbini items",
  健康志向: "Health-conscious",
  筋肉まん: "Gym lover", ランナー: "Runner", サウナー: "Sauna lover", "アウトドア・キャンプ": "Outdoors / camping",
  旅行好き: "Loves travel", 一人旅派: "Solo traveler", 球技好き: "Ball sports", ダンス: "Dance", 体育会: "University sports club",
  朝型: "Morning person",
  アニメ好き: "Anime fan", ゲーマー: "Gamer", 漫画好き: "Manga fan", 推し活中: "Supporting an idol / oshi",
  音楽フェス好き: "Music festivals", カラオケ好き: "Karaoke", "映画・ドラマ好き": "Movies & dramas", 読書家: "Bookworm",
  "K-POP・韓国好き": "K-pop / Korea fan", 写真好き: "Photography",
  古着好き: "Vintage clothing", コスメ好き: "Cosmetics", ファッション好き: "Fashion", ガジェット好き: "Gadgets",
  インテリア好き: "Interior design", ペット好き: "Pet lover", 夜型: "Night owl", 節約上手: "Good at saving",
  ポイ活: "Points collector", ネットショッピング派: "Online shopper",
  英語学習者: "Learning English", 留学経験あり: "Studied abroad", 海外で働きたい: "Wants to work abroad",
  資格勉強中: "Studying for a license", プログラミング: "Programming", AI活用派: "Uses AI a lot", 起業に興味: "Interested in startups",
  "投資・NISA": "Investing / NISA", "副業・フリーランス": "Side job / freelance", SNSで発信している: "Posts on social media",
};

// 必須項目の名前（未入力エラー用）
export const MISS_EN: Record<string, string> = {
  ニックネーム: "Nickname", 都道府県: "Prefecture", 大学名: "University", 学年: "Year", "文系／理系": "Field of study",
  留学生かどうか: "International student", 卒業予定: "Graduation year", 卒業後の予定: "Plan after graduation",
  志望業界: "Industries you're interested in", インターン参加社数: "Internships", 就活の情報源: "Job-hunting info sources",
  直近3か月にしたこと: "What you did in the last 3 months", インタビューに参加できる方法: "How you can join interviews",
  連絡用のLINEかInstagram: "Your contact account (LINE or Instagram)",
  性別: "Gender", "学部・専攻": "Faculty / major", "国籍・出身": "Nationality / home country", 住まい: "Housing",
  月に自由に使えるお金: "Spending money per month", アルバイトの頻度: "Part-time job", よく使う支払い方法: "Payment methods you use",
  毎月お金を払っているサブスク: "Paid subscriptions", スマホ: "Phone", 一番長く使うSNS: "Social media you use most",
  "3か月以内に買う・始める予定のもの": "What you plan to buy or start in the next 3 months", お金の使い道: "Where your money goes",
  "最近「不便・不満」を感じたこと": "Recent frustrations", 買う前に情報を集める場所: "Where you research before buying",
  あなたを表すタグ: "Tags that describe you (choose at least 5)",
  インタビューに参加しやすい時間帯: "When you can join interviews", 謝礼の受け取り方法: "How to receive your reward",
};

export const optLabel = (lang: Lang, v: string) => (lang === "en" ? OPT_EN[v] || v : v);
export const yen = (lang: Lang, n: number) => (lang === "en" ? `¥${n.toLocaleString()}` : `${n.toLocaleString()}円`);
