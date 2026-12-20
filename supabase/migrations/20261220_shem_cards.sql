-- שמות השם: כרטיס אחד לכל שם. קריאה פתוחה, כתיבה רק דרך פונקציה שבודקת כל שדה, מחיקה רכה.
create table if not exists public.shem_cards (
  name_no int primary key check (name_no between 1 and 72),
  segula text not null default '',
  insight text not null default '',
  action text not null default '',
  origin text not null default 'mine' check (origin in ('mine','deck','ai')),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
alter table public.shem_cards enable row level security;
drop policy if exists shem_cards_read on public.shem_cards;
create policy shem_cards_read on public.shem_cards for select using (deleted_at is null);

create or replace function public.shem_save_card(p_no int, p_segula text, p_insight text, p_action text, p_origin text)
returns public.shem_cards language plpgsql security definer set search_path = public as $$
declare r public.shem_cards;
begin
  if p_no is null or p_no < 1 or p_no > 72 then raise exception 'bad name number'; end if;
  if p_origin not in ('mine','deck','ai') then raise exception 'bad origin'; end if;
  if length(coalesce(p_segula,'')) > 120 or length(coalesce(p_insight,'')) > 1500 or length(coalesce(p_action,'')) > 1500 then raise exception 'too long'; end if;
  if (select count(*) from shem_cards where updated_at > now() - interval '1 minute') > 60 then raise exception 'rate limit'; end if;
  insert into shem_cards(name_no, segula, insight, action, origin, updated_at, deleted_at)
  values (p_no, coalesce(p_segula,''), coalesce(p_insight,''), coalesce(p_action,''), p_origin, now(), null)
  on conflict (name_no) do update set segula = excluded.segula, insight = excluded.insight, action = excluded.action,
    origin = excluded.origin, updated_at = now(), deleted_at = null
  returning * into r;
  return r;
end $$;

create or replace function public.shem_delete_card(p_no int)
returns void language sql security definer set search_path = public as $$
  update shem_cards set deleted_at = now() where name_no = p_no;
$$;

revoke all on function public.shem_save_card(int,text,text,text,text) from public;
revoke all on function public.shem_delete_card(int) from public;
grant execute on function public.shem_save_card(int,text,text,text,text) to anon, authenticated;
grant execute on function public.shem_delete_card(int) to anon, authenticated;
grant select on public.shem_cards to anon, authenticated;
