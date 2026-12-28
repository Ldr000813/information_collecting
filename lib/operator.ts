// 運営者情報・規約で使う値。ここを書き換えると、運営者情報・利用規約・プライバシーポリシーの表示がすべて変わります。
export const OPERATOR = {
  name: "学生の声リサーチ",                       // サービス名（開業届の屋号は空欄。屋号を登録したら businessType も書き換える）
  representative: "",                             // 代表者名（空なら「お問い合わせいただければお知らせします」と表示）
  businessType: "個人事業（開業届 提出済み）",
  members: "3名（同志社大学の学生）",
  location: "京都府",                              // 所在地（番地までは載せない）
  founded: "2026年12月",
  email: "liderun26@gmail.com",
  lineUrl: "https://line.me/ti/p/MqfN3_vWWK",
  instagram: "li1024billion",
  businessSite: "https://information-collecting.vercel.app/biz", // 事業ページ（企業向け・このアプリの /biz）
  retention: "最後に登録・更新した日から2年",       // データの保存期間
  responseDays: 14,                                 // 削除などの依頼に対応する日数
  enacted: "2026年12月28日",                       // 制定日
  updated: "2026年12月28日",                       // 最終改定日
};
