-- FDE 创业者工作台 | V1.0 | Apply once through the migration runner.
begin;
create schema fde_private;
revoke all on schema fde_private from public, anon, authenticated;
grant usage on schema fde_private to authenticated;
grant usage on schema public to anon, authenticated, service_role;

create type public.fde_access as enum ('free','vip','certified_l1','certified_l2','certified_l3');
create type public.fde_member as enum ('free','vip');
create type public.fde_job_kind as enum ('formal_fde','related_delivery');
create type public.fde_case_source as enum ('own_delivery','third_party','concept_demo');
create type public.fde_asset_kind as enum ('course','lab','interview','github','visit_method','field_update');
create type public.fde_tool as enum ('diagnosis','quotation','visit_assistant');
create type public.fde_order_state as enum ('draft','open','in_progress','closed','cancelled');

-- Stable codes shared by both frontends. These dictionaries are production reference data.
create table public.fde_industries (
  code text primary key, label text not null unique, sort_order smallint not null unique
);
create table public.fde_departments (like public.fde_industries including all);
insert into public.fde_industries values
 ('manufacturing','通用制造',1),('electronics','电子与半导体',2),('automotive','汽车与零部件',3),
 ('appliances','家用电器',4),('apparel','纺织服装与鞋业',5),('food','食品饮料',6),
 ('trade','外贸与跨境电商',7),('retail','批发零售',8),('logistics','交通仓储与物流',9),
 ('construction','建筑工程与装修',10),('property','房地产与物业',11),('agriculture','农林牧渔',12),
 ('environment','生态与环保',13),('energy','能源与公用事业',14),('materials','化工与新材料',15),
 ('health','医疗健康',16),('finance','金融与保险',17),('education','教育培训',18),
 ('software','软件与信息服务',19),('professional','专业与企业服务',20),('hospitality','文旅与酒店',21),
 ('media','文化传媒',22),('local_services','居民与生活服务',23),('public_services','公共服务',24);
insert into public.fde_departments values
 ('management','经营管理',1),('sales','销售与商务',2),('marketing','市场营销',3),
 ('service','客户服务',4),('rd','研发与设计',5),('production','生产制造',6),
 ('quality','质量管理',7),('procurement','采购',8),('supply','供应链与仓储',9),
 ('finance','财务',10),('hr','人力资源',11),('admin','行政',12),('it','信息技术',13),
 ('legal','法务与合规',14),('delivery','项目交付',15),('operations','运营',16);

create table public.users_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'FDE 用户' check (length(trim(display_name)) between 1 and 80),
  member_tier public.fde_member not null default 'free',
  certification_level smallint not null default 0 check (certification_level between 0 and 3),
  access_level public.fde_access generated always as (
    case certification_level when 3 then 'certified_l3'::public.fde_access
      when 2 then 'certified_l2'::public.fde_access when 1 then 'certified_l1'::public.fde_access
      else case member_tier when 'vip' then 'vip'::public.fde_access else 'free'::public.fde_access end end
  ) stored,
  tech_stack text[] not null default '{}' check (cardinality(tech_stack) <= 50),
  credit_score smallint not null default 0 check (credit_score between 0 and 100),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.fde_jobs (
  id uuid primary key default gen_random_uuid(), source_key text not null unique,
  title text not null, company text not null, city text not null, job_type public.fde_job_kind not null,
  salary_min_cny integer, salary_max_cny integer, salary_months smallint not null default 12,
  skills text[] not null default '{}', description_md text not null default '',
  original_url text not null check (original_url ~ '^https?://[^[:space:]]+$'),
  published_at timestamptz, closes_at timestamptz, is_demo boolean not null default false,
  updated_at timestamptz not null default now(),
  check ((salary_min_cny is null) = (salary_max_cny is null)),
  check (salary_min_cny >= 0 and salary_max_cny >= salary_min_cny),
  check (salary_months between 1 and 24), check (closes_at > published_at)
);
comment on column public.fde_jobs.salary_min_cny is '税前人民币/月。区间两端同时为空表示面议或未披露。';

-- A record may cite several original documents. Link order is preserved.
create function fde_private.valid_links(urls text[]) returns boolean
language sql immutable strict set search_path = '' as $$
  select not exists (select 1 from unnest(urls) u where u is null or u !~ '^https?://[^[:space:]]+$')
$$;

create table public.ai_cases (
  id uuid primary key default gen_random_uuid(), source_key text not null unique,
  title text not null, industry_code text not null references public.fde_industries(code),
  department_code text not null references public.fde_departments(code), source_type public.fde_case_source not null,
  publisher text not null, original_urls text[] not null default '{}' check (fde_private.valid_links(original_urls)),
  fde_participation_confirmed boolean not null default false,
  pain_point text not null, solution_md text not null, outcome_summary text not null, migration_scenario text not null,
  -- Only record a numeric result when its meaning and source can be explained.
  outcome_value numeric, outcome_unit text, measurement_note text, tech_stack text[] not null default '{}',
  field_question text, field_deliverable text, published_at timestamptz, is_demo boolean not null default false,
  updated_at timestamptz not null default now(),
  check (source_type <> 'third_party' or cardinality(original_urls) > 0),
  check (not fde_participation_confirmed or cardinality(original_urls) > 0),
  check ((outcome_value is null and outcome_unit is null) or
         (outcome_value is not null and nullif(trim(outcome_unit),'') is not null and nullif(trim(measurement_note),'') is not null))
);

create table public.tools_usage_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users_profiles on delete cascade,
  tool public.fde_tool not null, input_payload jsonb not null check (jsonb_typeof(input_payload)='object'),
  output_payload jsonb not null check (jsonb_typeof(output_payload)='object'),
  -- Supply the same UUID on server retries to deduplicate the operation.
  request_id uuid not null default gen_random_uuid(), created_at timestamptz not null default now(),
  unique (user_id, request_id)
);
create table public.knowledge_assets (
  id uuid primary key default gen_random_uuid(), source_key text not null unique,
  kind public.fde_asset_kind not null, title text not null, summary text not null, body_md text not null,
  required_access public.fde_access not null default 'free', tags text[] not null default '{}',
  original_urls text[] not null default '{}' check (fde_private.valid_links(original_urls)),
  repository_url text check (repository_url ~ '^https://github[.]com/[^[:space:]]+$'),
  deployment_md text, storage_path text, published_at timestamptz, is_demo boolean not null default false,
  updated_at timestamptz not null default now(),
  check (kind <> 'github' or (repository_url is not null and nullif(trim(deployment_md),'') is not null))
);
comment on column public.knowledge_assets.storage_path is '私有资源路径。后续按当前用户权限签发短期下载链接。';

create table public.project_orders (
  id uuid primary key default gen_random_uuid(), source_key text not null unique,
  public_title text not null, anonymized_brief text not null,
  industry_code text not null references public.fde_industries(code),
  budget_min_cny integer not null check (budget_min_cny >= 0),
  budget_max_cny integer not null check (budget_max_cny >= budget_min_cny),
  required_skills text[] not null default '{}', duration_days integer not null check (duration_days > 0),
  min_certification smallint not null default 1 check (min_certification between 1 and 3),
  status public.fde_order_state not null default 'draft', published_at timestamptz, apply_until timestamptz,
  is_demo boolean not null default false, updated_at timestamptz not null default now(),
  check (apply_until > published_at), check (status='draft' or published_at is not null)
);
comment on table public.project_orders is '工程师侧可见的脱敏摘要。原始企业需求、客户联系人和报价底稿留在企业侧私域。';

create table public.project_applications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.project_orders on delete cascade,
  applicant_id uuid not null references public.users_profiles on delete cascade,
  note text not null check(length(trim(note)) between 1 and 2000),
  status text not null default 'submitted' check(status in ('submitted','shortlisted','accepted','declined')),
  created_at timestamptz not null default now(), unique(order_id,applicant_id)
);
create table fde_private.vip_codes (
  code_hash bytea primary key check(octet_length(code_hash)=32), expires_at timestamptz not null,
  redeemed_by uuid references auth.users on delete set null, redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

create index fde_jobs_filter on public.fde_jobs(city,job_type,salary_max_cny) where published_at is not null;
create index fde_jobs_newest on public.fde_jobs(published_at desc);
create index ai_cases_filter on public.ai_cases(industry_code,department_code,published_at desc);
create index ai_cases_department on public.ai_cases(department_code);
create index fde_logs_history on public.tools_usage_logs(user_id,created_at desc);
create index knowledge_feed on public.knowledge_assets(kind, required_access, published_at desc);
create index orders_feed on public.project_orders(status,min_certification,published_at desc);
create index orders_industry on public.project_orders(industry_code);
create index applications_history on public.project_applications(applicant_id,created_at desc);
create index redeemed_by_index on fde_private.vip_codes(redeemed_by) where redeemed_by is not null;

create function fde_private.touch_updated() returns trigger
language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
do $$
declare t text;
begin
  foreach t in array array['users_profiles','fde_jobs','ai_cases','knowledge_assets','project_orders'] loop
    execute format('create trigger touch_updated before update on public.%I for each row execute function fde_private.touch_updated()',t);
  end loop;
end $$;

-- Auth users may already exist if the future enterprise site is using the same project.
create function fde_private.create_profile() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.users_profiles(user_id) values(new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;
create trigger fde_on_auth_user_created after insert on auth.users
for each row execute function fde_private.create_profile();
insert into public.users_profiles(user_id) select id from auth.users on conflict (user_id) do nothing;

-- Explicitly override any Supabase default grants on these new objects only.
do $$
declare t text;
begin
  foreach t in array array['users_profiles','fde_jobs','ai_cases','tools_usage_logs','knowledge_assets',
                           'project_orders','project_applications','fde_industries','fde_departments'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from public,anon,authenticated,service_role',t);
    execute format('grant select,insert,update,delete on table public.%I to service_role',t);
  end loop;
end $$;
alter table fde_private.vip_codes enable row level security;
revoke all on fde_private.vip_codes from public,anon,authenticated,service_role;

grant select on public.fde_industries, public.fde_departments, public.fde_jobs,
  public.ai_cases,public.knowledge_assets to anon,authenticated;
grant select on public.users_profiles,public.tools_usage_logs,public.project_orders,
  public.project_applications to authenticated;
grant update(display_name,tech_stack) on public.users_profiles to authenticated;
create policy industries_read on public.fde_industries for select to anon,authenticated using(true);
create policy departments_read on public.fde_departments for select to anon,authenticated using(true);
create policy jobs_read on public.fde_jobs for select to anon,authenticated
  using(published_at<=now() and (closes_at is null or closes_at>now()));
create policy cases_read on public.ai_cases for select to anon,authenticated using(published_at<=now());
create policy own_profile on public.users_profiles for select to authenticated using(user_id=(select auth.uid()));
create policy own_profile_edit on public.users_profiles for update to authenticated
  using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy own_history on public.tools_usage_logs for select to authenticated using(user_id=(select auth.uid()));
create policy guest_knowledge on public.knowledge_assets for select to anon
  using(published_at<=now() and required_access='free');
create policy member_knowledge on public.knowledge_assets for select to authenticated
  using(published_at<=now() and required_access<=coalesce(
    (select p.access_level from public.users_profiles p where p.user_id=(select auth.uid())),'free'::public.fde_access));
create policy certified_orders on public.project_orders for select to authenticated
  using(status<>'draft' and published_at<=now() and min_certification<=
    (select p.certification_level from public.users_profiles p where p.user_id=(select auth.uid())));
create policy own_applications on public.project_applications for select to authenticated
  using(applicant_id=(select auth.uid()));

-- Private privileged operations. Each derives identity from the JWT rather than a caller-supplied UUID.
create function fde_private.redeem_vip(raw_code text) returns public.fde_access
language plpgsql security definer set search_path='' as $$
declare who uuid:=auth.uid(); profile public.users_profiles; normalized text:=upper(btrim(raw_code));
begin
  if who is null then raise exception '请先登录' using errcode='42501'; end if;
  if normalized is null or normalized !~ '^[A-Z0-9-]{12,80}$' then raise exception '兑换码无效或已失效'; end if;
  select * into strict profile from public.users_profiles where user_id=who for update;
  if profile.member_tier='vip' then return profile.access_level; end if;
  update fde_private.vip_codes set redeemed_by=who,redeemed_at=clock_timestamp()
    where code_hash=sha256(convert_to(normalized,'UTF8')) and redeemed_at is null and expires_at>clock_timestamp();
  if not found then raise exception '兑换码无效或已失效'; end if;
  update public.users_profiles set member_tier='vip' where user_id=who returning * into profile;
  return profile.access_level;
end $$;
create function public.redeem_vip_code(raw_code text) returns public.fde_access
language sql security invoker set search_path='' as $$ select fde_private.redeem_vip(raw_code) $$;

create function fde_private.apply_order(target_order uuid, application_note text) returns uuid
language plpgsql security definer set search_path='' as $$
declare who uuid:=auth.uid(); grade smallint; opportunity public.project_orders; application uuid;
begin
  if who is null then raise exception '请先登录' using errcode='42501'; end if;
  select certification_level into grade from public.users_profiles where user_id=who for share;
  if coalesce(grade,0)<1 then raise exception '需要工程师认证' using errcode='42501'; end if;
  select * into opportunity from public.project_orders where id=target_order for share;
  if not found or grade<opportunity.min_certification or opportunity.status='draft'
    or opportunity.published_at>clock_timestamp() then raise exception '项目不可用'; end if;
  select id into application from public.project_applications where order_id=target_order and applicant_id=who;
  if found then return application; end if;
  if opportunity.status<>'open' or opportunity.apply_until<=clock_timestamp() then raise exception '报名已关闭'; end if;
  if nullif(trim(application_note),'') is null or length(trim(application_note))>2000 then raise exception '报名说明须为 1 至 2000 字'; end if;
  insert into public.project_applications(order_id,applicant_id,note) values(target_order,who,trim(application_note))
    on conflict(order_id,applicant_id) do nothing returning id into application;
  if application is null then
    select id into strict application from public.project_applications where order_id=target_order and applicant_id=who;
  end if;
  return application;
end $$;
create function public.apply_to_order(target_order uuid, application_note text) returns uuid
language sql security invoker set search_path='' as $$ select fde_private.apply_order(target_order,application_note) $$;

revoke all on all functions in schema fde_private from public,anon,authenticated,service_role;
revoke all on function public.redeem_vip_code(text), public.apply_to_order(uuid,text) from public,anon,authenticated,service_role;
grant execute on function fde_private.redeem_vip(text),fde_private.apply_order(uuid,text),
  public.redeem_vip_code(text),public.apply_to_order(uuid,text) to authenticated;
grant usage on schema fde_private to service_role;
grant execute on function fde_private.valid_links(text[]) to service_role;
commit;
