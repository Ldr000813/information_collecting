"use client";
// フォームを開いた直後に出す、3枚のアニメーション紹介（スキップ可・自動で進む）
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  ja: {
    skip: "スキップ", next: "次へ", start: "回答をはじめる",
    slides: [
      { h: <>あなたの声で、<br />企業の新商品を変えよう</>, p: "学生と、学生の声を聞きたい企業をつなぐリサーチサービスです。" },
      { h: <>回答をもとに、<br />あなたに合う企業とマッチング</>, p: "企業に伝わるのは大学・学部まで。名前や連絡先は渡しません。" },
      { h: <>同志社大学の学生3人が<br />始めたサービスです</>, p: "学生の声が届く場を、学生の手でつくっています。" },
    ],
  },
  en: {
    skip: "Skip", next: "Next", start: "Start the survey",
    slides: [
      { h: <>Your voice can shape<br />companies&apos; new products</>, p: "We connect students with companies that want to hear from them." },
      { h: <>We match you with companies<br />based on your answers</>, p: "Companies only see your university and faculty — never your name or contact." },
      { h: <>Started by three<br />Doshisha University students</>, p: "A place where student voices are heard, built by students." },
    ],
  },
};

// 1枚目：学生の吹き出し → 企業 → 新しい商品
function Art1() {
  return (
    <svg viewBox="0 0 300 200" className="ia" aria-hidden="true">
      <circle cx="150" cy="100" r="88" className="ia-bg" />
      {/* 学生 */}
      <g className="ia-pop" style={{ animationDelay: ".05s" }}>
        <circle cx="62" cy="96" r="15" className="ia-skin" />
        <path d="M40 152c0-17 10-30 22-30s22 13 22 30z" className="ia-navy" />
        <path d="M49 92c2-11 24-14 27 0-6-4-20-5-27 0z" className="ia-hair" />
      </g>
      {/* 吹き出し */}
      <g className="ia-pop" style={{ animationDelay: ".35s" }}>
        <rect x="74" y="44" width="56" height="34" rx="12" className="ia-white" />
        <path d="M84 76l-6 12 16-12z" className="ia-white" />
        <circle cx="90" cy="61" r="3.6" className="ia-dot d1" />
        <circle cx="102" cy="61" r="3.6" className="ia-dot d2" />
        <circle cx="114" cy="61" r="3.6" className="ia-dot d3" />
      </g>
      {/* 声が流れる線 */}
      <path d="M134 64 C 160 52, 176 60, 196 78" className="ia-flow" />
      {/* 企業 */}
      <g className="ia-pop" style={{ animationDelay: ".6s" }}>
        <rect x="196" y="72" width="62" height="80" rx="4" className="ia-navy" />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={206 + c * 16} y={82 + r * 18} width="10" height="10" rx="1.5" className="ia-win" />))}
        <rect x="219" y="134" width="16" height="18" className="ia-gold" />
      </g>
      {/* 新しい商品（変わる） */}
      <g className="ia-product">
        <rect x="150" y="122" width="34" height="30" rx="4" className="ia-emerald" />
        <path d="M150 132h34" className="ia-line-w" />
        <path d="M167 116l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" className="ia-spark" />
      </g>
      <path d="M30 152h240" className="ia-ground" />
    </svg>
  );
}

// 2枚目：フォーム → マッチ → 企業。鍵マーク（学部まで）
function Art2() {
  return (
    <svg viewBox="0 0 300 200" className="ia" aria-hidden="true">
      <circle cx="150" cy="100" r="88" className="ia-bg" />
      {/* スマホのフォーム */}
      <g className="ia-pop" style={{ animationDelay: ".05s" }}>
        <rect x="40" y="38" width="70" height="124" rx="12" className="ia-navy" />
        <rect x="46" y="50" width="58" height="100" rx="5" className="ia-white" />
        <rect x="52" y="60" width="30" height="5" rx="2.5" className="ia-ink fill1" />
        <rect x="52" y="74" width="44" height="5" rx="2.5" className="ia-ink fill2" />
        <rect x="52" y="88" width="36" height="5" rx="2.5" className="ia-ink fill3" />
        <rect x="52" y="102" width="40" height="5" rx="2.5" className="ia-ink fill4" />
        <rect x="52" y="124" width="46" height="14" rx="7" className="ia-emerald" />
      </g>
      {/* マッチの線とチェック */}
      <path d="M114 100 H 186" className="ia-flow" />
      <g className="ia-pop" style={{ animationDelay: "1.1s" }}>
        <circle cx="150" cy="100" r="15" className="ia-gold" />
        <path d="M143 100l5 5 9-10" className="ia-check" />
      </g>
      {/* 企業カード */}
      <g className="ia-pop" style={{ animationDelay: ".45s" }}>
        <rect x="190" y="62" width="74" height="76" rx="10" className="ia-white ia-stroke" />
        <rect x="200" y="74" width="22" height="22" rx="5" className="ia-navy" />
        <rect x="228" y="76" width="28" height="5" rx="2.5" className="ia-ink" />
        <rect x="228" y="87" width="20" height="5" rx="2.5" className="ia-ink light" />
        <rect x="200" y="106" width="56" height="6" rx="3" className="ia-ink light" />
        <rect x="200" y="118" width="40" height="6" rx="3" className="ia-ink light" />
      </g>
      {/* 鍵：学部まで */}
      <g className="ia-lock">
        <rect x="128" y="138" width="44" height="34" rx="7" className="ia-navy" />
        <path d="M138 138v-8a12 12 0 0 1 24 0v8" className="ia-shackle" />
        <circle cx="150" cy="153" r="4" className="ia-gold" />
        <rect x="148.5" y="155" width="3" height="8" rx="1.5" className="ia-gold" />
      </g>
    </svg>
  );
}

// 3枚目：同志社大学の学生3人
function Art3() {
  return (
    <svg viewBox="0 0 300 200" className="ia" aria-hidden="true">
      <circle cx="150" cy="100" r="88" className="ia-bg" />
      {/* 大学の建物 */}
      <g className="ia-pop" style={{ animationDelay: ".05s" }}>
        <path d="M150 34 L214 64 H86 Z" className="ia-navy" />
        <rect x="92" y="64" width="116" height="8" className="ia-navy" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={102 + i * 28} y="74" width="12" height="44" className="ia-pillar" />)}
        <rect x="86" y="118" width="128" height="8" className="ia-navy" />
        <circle cx="150" cy="52" r="5" className="ia-gold" />
      </g>
      {/* 学生3（真ん中・少し後ろ） */}
      <g className="ia-pop" style={{ animationDelay: ".5s" }}>
        <circle cx="150" cy="124" r="12" className="ia-skin" />
        <path d="M138 121c1-11 22-12 24 0-5-5-17-5-24 0z" className="ia-hair" />
        <path d="M132 176c0-15 8-25 18-25s18 10 18 25z" className="ia-gold" />
      </g>
      {/* 学生1 */}
      <g className="ia-pop" style={{ animationDelay: ".4s" }}>
        <circle cx="118" cy="128" r="13" className="ia-skin" />
        <path d="M106 124c1-10 22-12 25 0-6-4-18-5-25 0z" className="ia-hair" />
        <path d="M98 176c0-16 9-27 20-27s20 11 20 27z" className="ia-emerald" />
        <path d="M100 156 L88 136" className="ia-arm wave" />
      </g>
      {/* 学生2 */}
      <g className="ia-pop" style={{ animationDelay: ".6s" }}>
        <circle cx="182" cy="128" r="13" className="ia-skin" />
        <path d="M169 126c0-14 26-14 26 0-3-6-10-8-13-8s-10 2-13 8z" className="ia-hair" />
        <path d="M162 176c0-16 9-27 20-27s20 11 20 27z" className="ia-navy2" />
        <path d="M200 156 L212 136" className="ia-arm wave2" />
      </g>
      {/* 星 */}
      <path d="M150 92l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" className="ia-spark" />
      <path d="M40 176h220" className="ia-ground" />
    </svg>
  );
}

const ARTS = [Art1, Art2, Art3];
const STEP_MS = 3600;

export default function Intro({ lang, onDone }: { lang: Lang; onDone: () => void }) {
  const t = TEXT[lang];
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const last = i === t.slides.length - 1;

  const close = () => { setLeaving(true); setTimeout(onDone, 350); };
  useEffect(() => {
    if (last) return; // 最後の1枚は自動では閉じない
    const id = setTimeout(() => setI((x) => x + 1), STEP_MS);
    return () => clearTimeout(id);
  }, [i, last]);

  const Art = ARTS[i];
  return (
    <div className={"intro" + (leaving ? " out" : "")} role="dialog" aria-label="introduction">
      <button type="button" className="intro-skip" onClick={close}>{t.skip}</button>
      <div className="intro-body" key={i} onClick={() => !last && setI(i + 1)}>
        <div className="intro-art"><Art /></div>
        <h2 className="intro-h">{t.slides[i].h}</h2>
        <p className="intro-p">{t.slides[i].p}</p>
      </div>
      <div className="intro-foot">
        <div className="intro-dots">
          {t.slides.map((_, k) => (
            <button type="button" key={k} aria-label={`${k + 1}`} className={k === i ? "on" : k < i ? "done" : ""} onClick={() => setI(k)}>
              {k === i && (last ? <i className="full" /> : <i style={{ animationDuration: `${STEP_MS}ms` }} />)}
            </button>
          ))}
        </div>
        <button type="button" className="btn full intro-btn" onClick={() => (last ? close() : setI(i + 1))}>{last ? t.start : t.next}</button>
      </div>
    </div>
  );
}
