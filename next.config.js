/** @type {import('next').NextConfig} */
module.exports = {
  // 企業向けの営業ページ（public/biz/index.html）を /biz で開けるようにする
  async rewrites() {
    return [{ source: "/biz", destination: "/biz/index.html" }];
  },
};
