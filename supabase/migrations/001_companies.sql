-- Companies and members, isolated with Row Level Security.
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 200),
  gstin text check (gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  state_code text not null check (state_code ~ '^[0-9]{2}$'),
  address text not null default '' check (length(address) <= 500),
  created_at timestamptz not null default now()
);

create table public.company_members (
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','accountant','staff')),
  primary key (company_id, user_id)
);

alter table public.companies enable row level security;
alter table public.company_members enable row level security;

create function public.has_company_role(cid uuid, roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.company_members m
    where m.company_id = cid and m.user_id = auth.uid() and m.role = any(roles));
$$;

create policy companies_read on public.companies for select to authenticated
  using (public.has_company_role(id, array['owner','admin','accountant','staff']));
create policy companies_edit on public.companies for update to authenticated
  using (public.has_company_role(id, array['owner','admin']))
  with check (public.has_company_role(id, array['owner','admin']));
create policy members_read_own on public.company_members for select to authenticated
  using (user_id = auth.uid());

-- Creating a company and its owner happens together, only through this function.
create function public.create_company(p_name text, p_state_code text, p_gstin text default null, p_address text default '')
returns uuid language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  insert into public.companies (name, state_code, gstin, address)
    values (btrim(p_name), p_state_code, nullif(upper(btrim(p_gstin)), ''), coalesce(p_address, ''))
    returning id into cid;
  insert into public.company_members values (cid, auth.uid(), 'owner');
  return cid;
end $$;

revoke all on public.companies, public.company_members from anon, authenticated;
grant select on public.companies, public.company_members to authenticated;
grant update (name, gstin, state_code, address) on public.companies to authenticated;
revoke all on function public.create_company(text,text,text,text), public.has_company_role(uuid,text[]) from public, anon;
grant execute on function public.create_company(text,text,text,text), public.has_company_role(uuid,text[]) to authenticated;
