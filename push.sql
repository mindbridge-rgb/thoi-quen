-- Chạy 1 lần trong Supabase > SQL Editor
create table if not exists push_subs(endpoint text primary key, subscription jsonb not null, tz text not null default 'Asia/Ho_Chi_Minh');
create table if not exists notify_log(key text primary key, sent_at timestamptz not null default now());
-- bật RLS và không tạo policy: chỉ máy chủ (service role) đọc/ghi được
alter table push_subs enable row level security;
alter table notify_log enable row level security;
grant all on push_subs, notify_log to service_role;
