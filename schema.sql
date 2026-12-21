create table if not exists templates(id uuid primary key, name text not null, description text default '');
create table if not exists punishment_audios(id uuid primary key, title text not null, audio_url text not null, duration_seconds int default 0);
create table if not exists template_slots(id uuid primary key, template_id uuid references templates on delete cascade,
 title text not null, start_time text not null, end_time text not null, color_hex text default '#007AFF',
 youtube_url text default '', quote text default '', tasks_json jsonb default '[]', sort_order int default 0);
create table if not exists daily_slots(id uuid primary key, date date not null,
 title text not null, start_time text not null, end_time text not null, color_hex text default '#007AFF',
 youtube_url text default '', quote text default '', tasks_json jsonb default '[]',
 score_percent int, status text not null default 'pending' check(status in('pending','passed','failed')),
 punishment_audio_id uuid, is_auto_failed boolean default false);
create index if not exists daily_slots_date on daily_slots(date);
do $$ declare t text; begin
 foreach t in array array['templates','template_slots','daily_slots','punishment_audios'] loop
  execute format('alter table %I enable row level security',t);
  execute format('drop policy if exists personal on %I',t);
  execute format('create policy personal on %I for all to anon using(true) with check(true)',t);
  execute format('grant all on %I to anon',t);
 end loop; end $$;
insert into storage.buckets(id,name,public) values('audios','audios',true) on conflict do nothing;
drop policy if exists audios_all on storage.objects;
create policy audios_all on storage.objects for all to anon using(bucket_id='audios') with check(bucket_id='audios');
