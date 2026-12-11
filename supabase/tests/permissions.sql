-- Run in a disposable seeded database as postgres. All fixtures roll back.
begin;
insert into auth.users(id,email,aud,role) values
 ('fdec0000-0000-4000-8000-000000000001','free@fde.example.invalid','authenticated','authenticated'),
 ('fdec0000-0000-4000-8000-000000000002','l2@fde.example.invalid','authenticated','authenticated');
update public.users_profiles set certification_level=2 where user_id='fdec0000-0000-4000-8000-000000000002';
insert into public.tools_usage_logs(user_id,tool,input_payload,output_payload) values
 ('fdec0000-0000-4000-8000-000000000001','quotation','{"days":4}','{"low":8000}'),
 ('fdec0000-0000-4000-8000-000000000002','diagnosis','{"area":"quality"}','{"result":"sample"}');
insert into fde_private.vip_codes(code_hash,expires_at) values
 (sha256(convert_to('TEST-VALID-ONCE-123','UTF8')),now()+interval '1 day'),
 (sha256(convert_to('TEST-EXPIRED-456','UTF8')),now()-interval '1 day');
select set_config('fde.test_order',(select id::text from public.project_orders where source_key='demo:order:inquiry'),true);

set local role anon;
do $$
begin
  if (select count(*) from public.fde_industries)<>24 or (select count(*) from public.fde_departments)<>16 then raise exception 'taxonomy'; end if;
  if not exists(select from public.fde_jobs where source_key='demo:job:zhuhai') then raise exception 'jobs'; end if;
  if exists(select from public.knowledge_assets where required_access<>'free') then raise exception 'guest paid content'; end if;
  if has_table_privilege(current_user,'public.project_orders','SELECT') or
     has_function_privilege(current_user,'public.redeem_vip_code(text)','EXECUTE') then raise exception 'guest grants'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','fdec0000-0000-4000-8000-000000000001',true);
set local role authenticated;
do $$
begin
  if (select count(*) from public.users_profiles)<>1 or (select count(*) from public.tools_usage_logs)<>1 then raise exception 'ownership'; end if;
  if exists(select from public.project_orders) or exists(select from public.knowledge_assets where required_access<>'free') then raise exception 'free visibility'; end if;
  update public.users_profiles set display_name='自由用户',tech_stack=array['SQL'] where user_id=auth.uid();
  begin
    update public.users_profiles set certification_level=3 where user_id=auth.uid();
    raise exception 'profile escalation accepted';
  exception when insufficient_privilege then null; end;
  begin
    perform public.apply_to_order(current_setting('fde.test_order')::uuid,'测试报名');
    raise exception 'uncertified applicant accepted';
  exception when insufficient_privilege then null; end;
  begin
    perform public.redeem_vip_code('TEST-EXPIRED-456');
    raise exception 'expired code accepted';
  exception when raise_exception then if sqlerrm<>'兑换码无效或已失效' then raise; end if; end;
  if public.redeem_vip_code('test-valid-once-123')<>'vip' then raise exception 'VIP redemption'; end if;
  if public.redeem_vip_code('test-valid-once-123')<>'vip' then raise exception 'retry'; end if;
  if exists(select from public.project_orders) or not exists(select from public.knowledge_assets where required_access='vip') then raise exception 'VIP visibility'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','fdec0000-0000-4000-8000-000000000002',true);
set local role authenticated;
do $$
declare first_id uuid; retry_id uuid; order_id uuid:=current_setting('fde.test_order')::uuid;
begin
  if exists(select from public.project_orders where status='draft') or not exists(select from public.project_orders where min_certification=2) then raise exception 'L2 order visibility'; end if;
  if not exists(select from public.knowledge_assets where required_access='certified_l2') or exists(select from public.knowledge_assets where required_access='certified_l3') then raise exception 'L2 knowledge'; end if;
  first_id:=public.apply_to_order(order_id,'可以安排一次样本核对');
  retry_id:=public.apply_to_order(order_id,'客户端重试');
  if first_id is null or first_id<>retry_id or (select count(*) from public.project_applications)<>1 then raise exception 'retry duplicate'; end if;
  begin
    perform public.redeem_vip_code('TEST-VALID-ONCE-123');
    raise exception 'used code accepted';
  exception when raise_exception then if sqlerrm<>'兑换码无效或已失效' then raise; end if; end;
  if public.redeem_vip_code('FDE-LOCAL-DEMO-ONLY')<>'certified_l2' then raise exception 'certification downgraded'; end if;
  if has_table_privilege(current_user,'public.tools_usage_logs','INSERT') or has_table_privilege(current_user,'public.project_applications','INSERT') then raise exception 'untrusted writes'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','fdec0000-0000-4000-8000-000000000001',true);
set local role authenticated;
do $$ begin if exists(select from public.project_applications) then raise exception 'another user saw application'; end if; end $$;
reset role;
rollback;
