-- Which cards are already on paper. Read by everyone, written only through the function.
create table if not exists public.shem_printed (
  name_no int primary key check (name_no between 1 and 72),
  printed_at timestamptz not null default now()
);
alter table public.shem_printed enable row level security;
drop policy if exists shem_printed_read on public.shem_printed;
create policy shem_printed_read on public.shem_printed for select using (true);

create or replace function public.shem_mark_printed(p_nos int[], p_on boolean default true)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_nos is null or coalesce(array_length(p_nos, 1), 0) = 0 or array_length(p_nos, 1) > 72 then raise exception 'bad list'; end if;
  if exists (select 1 from unnest(p_nos) x where x is null or x < 1 or x > 72) then raise exception 'bad name number'; end if;
  if p_on then
    insert into shem_printed(name_no) select distinct x from unnest(p_nos) x
    on conflict (name_no) do update set printed_at = now();
  else
    delete from shem_printed where name_no = any(p_nos);
  end if;
end $$;

revoke all on function public.shem_mark_printed(int[], boolean) from public;
grant execute on function public.shem_mark_printed(int[], boolean) to anon, authenticated;
grant select on public.shem_printed to anon, authenticated;
