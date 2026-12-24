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
