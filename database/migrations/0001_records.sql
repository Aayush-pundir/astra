-- Astra hosted copy. Bodies are encrypted on the device, so nothing here can be read by the server.
create table public.records (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name    text not null check (name ~ '^[0-9a-f]{40}$'),
  body    text not null check (body like 'v1.%' and length(body) <= 60000),
  updated bigint not null check (updated > 0),
  seq     bigint generated always as identity,
  primary key (user_id, name)
);
create index records_pull on public.records (user_id, seq);
alter table public.records enable row level security;
alter table public.records force row level security;

create table public.audit_events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  action text not null check (action in ('wipe', 'delete_account')),
  at timestamptz not null default now()
);
alter table public.audit_events enable row level security;
alter table public.audit_events force row level security;

revoke all on public.records, public.audit_events from anon, authenticated;
grant select on public.records, public.audit_events to authenticated;
grant insert (name, body, updated), delete on public.records to authenticated;
grant insert (action) on public.audit_events to authenticated;

create policy records_read   on public.records for select to authenticated using (user_id = (select auth.uid()));
create policy records_insert on public.records for insert to authenticated with check (user_id = (select auth.uid()));
create policy records_delete on public.records for delete to authenticated using (user_id = (select auth.uid()));
create policy audit_read     on public.audit_events for select to authenticated using (user_id = (select auth.uid()));
create policy audit_insert   on public.audit_events for insert to authenticated with check (user_id = (select auth.uid()));

-- Newest wins. A replaced row is deleted and written again, so it gets a new seq and other devices pull it.
-- One lock per user keeps seq in commit order, so a device can never skip a row that commits late.
create function public.push_records(rows jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 200 then raise exception 'send 1 to 200 rows'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  delete from public.records r using jsonb_to_recordset(rows) as x(name text, body text, updated bigint)
    where r.user_id = auth.uid() and r.name = x.name and x.updated > r.updated;
  insert into public.records (name, body, updated)
    select distinct on (x.name) x.name, x.body, x.updated from jsonb_to_recordset(rows) as x(name text, body text, updated bigint)
    order by x.name, x.updated desc
    on conflict (user_id, name) do nothing;
end $$;

create function public.wipe_records(mark jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  delete from public.records where user_id = auth.uid();
  insert into public.records (name, body, updated) values (mark->>'name', mark->>'body', (mark->>'updated')::bigint);
  insert into public.audit_events (action) values ('wipe');
end $$;

-- Removes the account itself. Every table above follows by cascade.
create function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.push_records(jsonb), public.wipe_records(jsonb), public.delete_account() from public, anon;
grant execute on function public.push_records(jsonb), public.wipe_records(jsonb), public.delete_account() to authenticated;
