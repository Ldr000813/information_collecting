-- 母集団（登録メンバー）と会話セッション
-- Supabase の SQL Editor に貼り付けて実行してください。

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null default 'form',          -- 'form' | 'talk'
  nickname text,
  age_group text,
  gender text,
  prefecture text,                               -- 住所は都道府県まで
  university text,
  grade text,
  field_type text,                               -- 文系 / 理系 / その他
  faculty text,
  nationality text,
  languages text[] not null default '{}',
  is_international boolean,
  interests text[] not null default '{}',
  part_time text,
  job_hunting text,
  apps text,
  contact_line text,
  contact_email text,
  referral text,
  note text,                                     -- 自分用メモ
  consent_at timestamptz                         -- 同意した日時
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  member_id uuid references members(id) on delete set null,
  lang text,
  transcript text not null,
  attributes jsonb,                              -- AIが抜き出した属性
  report jsonb                                   -- AIのレポート
);

create index if not exists members_created_idx on members (created_at desc);
create index if not exists sessions_member_idx on sessions (member_id);

-- 行レベルセキュリティを有効化し、ポリシーは作らない
-- ＝ ブラウザからは読み書きできず、サーバー（service role キー）経由だけで扱える
alter table members enable row level security;
alter table sessions enable row level security;

-- ===== 追加：メモ（PDF添付つき） =====
create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  member_id uuid not null references members(id) on delete cascade,
  body text,
  file_path text,          -- Storage 内のパス
  file_name text           -- 元のファイル名
);
create index if not exists notes_member_idx on notes (member_id, created_at desc);
alter table notes enable row level security;

-- PDF を置く非公開バケット
insert into storage.buckets (id, name, public)
values ('member-files', 'member-files', false)
on conflict (id) do nothing;

-- ===== 追加：質問項目の見直し（2026-12-24） =====
-- すでにテーブルがある場合は、この部分だけを実行してください
alter table members
  add column if not exists grad_year text,
  add column if not exists career_plan text,
  add column if not exists target_industries text[] not null default '{}',
  add column if not exists intern_count text,
  add column if not exists job_info_sources text[] not null default '{}',
  add column if not exists recent_actions text[] not null default '{}',
  add column if not exists housing text,
  add column if not exists monthly_budget text,
  add column if not exists part_time_freq text,
  add column if not exists payment_methods text[] not null default '{}',
  add column if not exists subscriptions text[] not null default '{}',
  add column if not exists phone_os text,
  add column if not exists main_sns text,
  add column if not exists participation text[] not null default '{}',
  add column if not exists time_slots text[] not null default '{}',
  add column if not exists open_answer text;

-- ===== 追加：謝礼（2026-12-24） =====
alter table members
  add column if not exists reward integer,
  add column if not exists reward_paid boolean not null default false,
  add column if not exists reward_paid_at timestamptz;

-- あなたを表すタグ
alter table members add column if not exists tags text[] not null default '{}';

-- 特に注目してほしい特徴（キーワード）
alter table members add column if not exists highlights text[] not null default '{}';

-- 謝礼の受け取り方法（PayPay / 現金（手渡し））
alter table members add column if not exists reward_method text;

-- アンケートの回答時間（秒。最初の入力から送信まで）
alter table members add column if not exists answer_seconds integer;

-- 会員番号（自動の連番。招待コードにも使う）、InstagramのID、送ったギフトの枚数
alter table members
  add column if not exists member_no bigserial,
  add column if not exists contact_instagram text,
  add column if not exists gifts_sent integer not null default 0;
create unique index if not exists members_member_no_key on members (member_no);

-- 受取コード・DM確認・二重登録の発見（2026-12-28）
alter table members
  add column if not exists claim_pin text,          -- 受取コード（本人にだけ見せる4桁）
  add column if not exists verified_at timestamptz, -- DMで会員番号と受取コードを確認した日時
  add column if not exists device_id text,          -- 端末ごとのランダムなID
  add column if not exists ip_hash text;            -- 回線のハッシュ（IPそのものは保存しない）
create index if not exists members_device_idx on members (device_id);
create index if not exists members_ip_idx on members (ip_hash, created_at desc);
-- すでにお礼を送った人は「DM確認済み」にしておく（招待の数え方が変わるため）
update members set verified_at = coalesce(verified_at, now()) where gifts_sent > 0;

-- お金と買い物・困りごと（2026-12-28）
alter table members
  add column if not exists plans_to_buy text[] not null default '{}',     -- 3か月以内に買う・始める予定
  add column if not exists spending_top text[] not null default '{}',     -- お金の使い道トップ3
  add column if not exists pain_points text[] not null default '{}',      -- 最近の不便・不満
  add column if not exists buy_info_sources text[] not null default '{}'; -- 買う前の情報源
