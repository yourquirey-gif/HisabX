\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000a';
select public.create_company('A Traders', '10') \gset
set test.uid = '00000000-0000-0000-0000-00000000000b';
select public.create_company('B Stores', '27') \gset
do $$ declare n int; begin
  select count(*) into n from public.companies; assert n = 1, 'B must see only own company';
  update public.companies set name = 'hacked' where name = 'A Traders'; get diagnostics n = row_count;
  assert n = 0, 'B must not edit A';
  select count(*) into n from public.company_members; assert n = 1, 'B must see only own membership';
  begin insert into public.company_members select id, auth.uid(), 'owner' from public.companies; raise exception 'direct insert allowed';
  exception when insufficient_privilege then null; end;
end $$;
set test.uid = '';
do $$ begin
  perform public.create_company('x', '10'); raise exception 'anonymous create allowed';
exception when others then assert sqlerrm = 'Sign in required', sqlerrm; end $$;
reset role; set role anon;
do $$ begin perform 1 from public.companies; raise exception 'anon can read';
exception when insufficient_privilege then null; end $$;
\echo ISOLATION TESTS PASSED
