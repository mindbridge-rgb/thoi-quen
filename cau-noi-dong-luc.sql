create table quote_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

create table quotes (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references quote_groups(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

-- App không đăng nhập nên phải mở quyền cho anon
alter table quote_groups enable row level security;
alter table quotes enable row level security;
create policy "anon all" on quote_groups for all to anon using (true) with check (true);
create policy "anon all" on quotes for all to anon using (true) with check (true);
grant select, insert, update, delete on quote_groups, quotes to anon;

-- Trả về chữ thuần để Phím tắt hiển thị thẳng
create domain "text/plain" as text;

create or replace function random_quote(p_group text default null)
returns "text/plain" language sql as $$
  select coalesce((
    select q.content from quotes q
    join quote_groups g on g.id = q.group_id
    where p_group is null or g.name = p_group
    order by random() limit 1
  ), 'Hãy thêm câu động lực đầu tiên của bạn')::"text/plain";
$$;

grant execute on function random_quote(text) to anon;
