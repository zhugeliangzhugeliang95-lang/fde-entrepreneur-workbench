begin;
create table public.fde_prospects (
  id text primary key check (id ~ '^(gd-|cn-[0-9]{2}-)[a-f0-9]{16}$'),
  name text not null, province text not null, city text not null default '', district text not null default '',
  industry text not null default '', tags text[] not null default '{}', has_point boolean not null default false,
  listed_sources text[] not null default '{}', needs_review boolean not null default false
);
create index fde_prospects_region on public.fde_prospects(province,city);
create index fde_prospects_names on public.fde_prospects(province,lower(regexp_replace(normalize(name,NFKC),'[[:space:]]+','','g')));
alter table public.fde_prospects enable row level security;
revoke all on public.fde_prospects from public,anon,authenticated;
grant select on public.fde_prospects to anon,authenticated;
create policy prospect_read on public.fde_prospects for select to anon,authenticated using(true);

create schema if not exists fde_atlas;
revoke all on schema fde_atlas from public,anon,authenticated;
grant usage on schema fde_atlas to anon,authenticated;

create table fde_atlas.plans(company text primary key references public.fde_prospects(id),owner uuid not null references auth.users(id) on delete cascade,byline text not null,expires bigint not null);
create table fde_atlas.visits(company text references public.fde_prospects(id),owner uuid references auth.users(id) on delete cascade,byline text not null, stage text not null check(stage in ('已拜访','跟进中','试点中','已交付项目','已完成')),updated bigint not null,primary key(company,owner));
create table fde_atlas.followups(owner uuid references auth.users(id) on delete cascade,company text references public.fde_prospects(id),priority text not null check(priority in ('一般','重点')),due text not null,note text not null check(length(note)<=1200),updated bigint not null,primary key(owner,company));
create table fde_atlas.my_clients(owner uuid references auth.users(id) on delete cascade,id uuid,name text not null,normalized text not null,province text not null,city text not null,address text not null,priority text not null check(priority in ('一般','重点')),due text not null,note text not null,updated bigint not null,primary key(owner,id),unique(owner,province,normalized));
create table fde_atlas.contact_log(owner uuid references auth.users(id) on delete cascade,id uuid,company text not null,day text not null,channel text not null,body text not null,created bigint not null,primary key(owner,id));
create table fde_atlas.itineraries(owner uuid primary key references auth.users(id) on delete cascade,revision integer not null,stops jsonb not null);
create table fde_atlas.stories(id uuid primary key,owner uuid not null references auth.users(id) on delete cascade,byline text not null,company text references public.fde_prospects(id),title text not null,body text not null,created bigint not null);
create index atlas_plans_owner on fde_atlas.plans(owner,expires);
create index atlas_visits_owner on fde_atlas.visits(owner,updated);
create index atlas_stories_recent on fde_atlas.stories(created desc,id);
create index atlas_stories_owner on fde_atlas.stories(owner,created);
create index atlas_history_company on fde_atlas.contact_log(owner,company,day);
do $$ declare t text; begin
 foreach t in array array['plans','visits','followups','my_clients','contact_log','itineraries','stories'] loop
  execute format('alter table fde_atlas.%I enable row level security',t);
  execute format('revoke all on fde_atlas.%I from public,anon,authenticated',t);
 end loop;
end $$;

-- The API publishes only consented visit status and bylines. Private columns are scoped to auth.uid().
create function fde_atlas.read_field(p jsonb) returns jsonb
language plpgsql stable security definer set search_path=pg_catalog,fde_atlas as $$
declare
 u uuid:=auth.uid(); mode text:=p->>'view'; cid text:=coalesce(p->>'id','');
 nowms bigint:=(extract(epoch from statement_timestamp())*1000)::bigint;
 skip integer:=least(1000000,greatest(0,coalesce(nullif(p->>'offset','')::integer,0)));
 rows jsonb;
begin
 case mode
 when 'summary' then
  return jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(s)) from
   (select company,max(reserved) as reserved,sum(visits) as visits,sum(pilots) as pilots,sum(deliveries) as deliveries,max(latest) as latest from
     (select company,expires as reserved,0 as visits,0 as pilots,0 as deliveries,0::bigint as latest from plans where expires>nowms
      union all select company,0,1,(stage='试点中')::integer,(stage='已交付项目')::integer,updated from visits) v group by company)s),'[]'));
 when 'stories' then
  if cid<>'' then
   select (to_jsonb(s)-'owner')||jsonb_build_object('mine',coalesce(s.owner=u,false)) into rows from stories s where s.id::text=cid;
   return coalesce(rows,'{"error":"这篇分享已撤下。","status":404}');
  end if;
  return jsonb_build_object('more',exists(select 1 from stories offset skip+12 limit 1),'rows',coalesce((select jsonb_agg(to_jsonb(s)) from
    (select id,title,left(body,95) as body,byline,company,created,coalesce(owner=u,false) as mine from stories order by created desc,id desc limit 12 offset skip)s),'[]'));
 when 'company' then
  return jsonb_build_object(
   'plan',(select jsonb_build_object('byline',byline,'expires',expires,'mine',coalesce(owner=u,false)) from plans where company=cid and expires>nowms),
   'total',(select count(*) from visits where company=cid),
   'visits',coalesce((select jsonb_agg(to_jsonb(x)) from (select byline,stage,updated,coalesce(owner=u,false) as mine from visits where company=cid order by updated desc limit 100)x),'[]'),
   'myVisit',(select jsonb_build_object('byline',byline,'stage',stage,'updated',updated,'mine',true) from visits where company=cid and owner=u),
   'followup',(select to_jsonb(f)-'owner' from followups f where company=cid and owner=u));
 else
  if u is null then return '{"error":"请先登录工作台。","status":401}'; end if;
  if mode='trip' then return coalesce((select to_jsonb(t)-'owner' from itineraries t where owner=u),'{"revision":0,"stops":[]}'); end if;
  if mode='history' then return jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(t)-'owner' order by day desc,created desc,id) from contact_log t where owner=u and company=cid),'[]')); end if;
  if mode='mine' then return jsonb_build_object(
   'plans',coalesce((select jsonb_agg(to_jsonb(t)-'owner'-'byline' order by expires) from plans t where owner=u and expires>nowms),'[]'),
   'visits',coalesce((select jsonb_agg(to_jsonb(t)-'owner'-'byline' order by updated desc) from visits t where owner=u),'[]'),
   'stories',coalesce((select jsonb_agg((to_jsonb(t)-'owner'-'body')||jsonb_build_object('body',left(t.body,95),'mine',true) order by created desc) from stories t where owner=u),'[]'),
   'followups',coalesce((select jsonb_agg(to_jsonb(t)-'owner' order by due='',due,updated desc) from followups t where owner=u),'[]'),
   'clients',coalesce((select jsonb_agg(to_jsonb(t)-'owner'-'normalized' order by updated desc) from my_clients t where owner=u),'[]'),
   'history',coalesce((select jsonb_agg(to_jsonb(t)-'owner' order by day desc,created desc,id) from contact_log t where owner=u),'[]'));end if;
 end case;
 return '{"error":"没有这个栏目。","status":404}';
exception when invalid_text_representation or numeric_value_out_of_range then return '{"error":"查询参数无效。","status":400}';
end $$;

create function fde_atlas.write_field(p jsonb) returns jsonb
language plpgsql volatile security definer set search_path=pg_catalog,fde_atlas as $$
declare
 u uuid:=auth.uid(); a text:=coalesce(p->>'action',''); cid text:=nullif(trim(p->>'company'),''); rid uuid;
 ms bigint:=(extract(epoch from clock_timestamp())*1000)::bigint; stamped bigint;
 by_name text:=case when p->'showName'='true' then trim(coalesce(p->>'byline','')) else '' end;
 allowed boolean; important text:=coalesce(p->>'priority',''); due_day text:=trim(coalesce(p->>'due',''));
 memo text:=trim(coalesce(p->>'note','')); client_name text:=trim(coalesce(p->>'name',''));
 norm_name text; pv text:=trim(coalesce(p->>'province','')); title_value text:=trim(coalesce(p->>'title',''));
 body_value text:=trim(coalesce(p->>'body','')); new_stage text:=coalesce(p->>'stage','');
 revision_value integer; n integer; lockid text;
begin
 if u is null then return '{"error":"请先登录工作台。","status":401}'; end if;
 if length(p::text)>60000 or jsonb_typeof(p)<>'object' then return '{"error":"提交内容无效。","status":400}'; end if;
 if p->'showName'='true' and length(by_name) not between 1 and 32 then return '{"error":"公开署名限 1 至 32 个字符。","status":400}';end if;
 if due_day<>'' and (due_day !~ '^\d{4}-\d{2}-\d{2}$' or to_char(due_day::date,'YYYY-MM-DD')<>due_day) then return '{"error":"跟进日期无效。","status":400}'; end if;
 if a in ('saveClient','restoreClient','deleteClient','logTouch','restoreTouch','deleteTouch','publish','unpublish') then rid:=(p->>'id')::uuid; if rid is null then return '{"error":"缺少记录编号。","status":400}'; end if; end if;
 -- Serialize changes to each personal workspace and to shared company reservations.
 perform pg_advisory_xact_lock(hashtextextended('atlas-user|'||u::text,0));
 if cid is not null then perform pg_advisory_xact_lock(hashtextextended('atlas-company|'||cid,0)); end if;
 if cid is not null then select not needs_review into allowed from public.fde_prospects where id=cid; end if;
 if cid is not null and allowed=false and a in ('publish','report','reserve','logTouch','restoreTouch','saveFollowup','restoreFollowup') then return '{"error":"企业主体待核实，暂缓登记。","status":409}';end if;
 stamped:=ms;
 if a in ('restoreClient','restoreFollowup','restoreTouch') then
  stamped:=least(ms,greatest(1,coalesce(nullif(coalesce(p->>'updated',p->>'created'),'')::bigint,ms)));
 end if;
 case
 when a='saveTrip' then
  if jsonb_typeof(p->'stops') is distinct from 'array' or jsonb_typeof(p->'revision') is distinct from 'number' then return '{"error":"请检查行程格式。","status":400}';end if;
  revision_value:=(p->>'revision')::integer;
  if revision_value<0 or jsonb_array_length(p->'stops')>30 or
     exists(select 1 from jsonb_array_elements(p->'stops') x where jsonb_typeof(x)<>'object' or jsonb_typeof(x->'done') is distinct from 'boolean'
     or length(coalesce(x->>'point',''))>700 or not (exists(select 1 from public.fde_prospects where id=x->>'id' and not needs_review) or exists(select 1 from my_clients where owner=u and id::text=x->>'id'))) or
     (select count(distinct x->>'id') from jsonb_array_elements(p->'stops') x)<>jsonb_array_length(p->'stops') then return '{"error":"行程中有重复、待核或无权访问的站点。","status":400}';end if;
  if revision_value=0 then insert into itineraries values(u,1,p->'stops') on conflict do nothing;
  else update itineraries set revision=revision+1,stops=p->'stops' where owner=u and revision=revision_value; end if;
  if not found then return '{"error":"行程已更新，请刷新后重试。","status":409}';end if;
  return jsonb_build_object('revision',revision_value+1,'stops',p->'stops');
 when a in ('saveClient','restoreClient') then
  norm_name:=lower(regexp_replace(normalize(client_name,NFKC),'[[:space:]]+','','g'));
  if length(norm_name)<2 or length(client_name)>140 or pv<>all(string_to_array('北京 天津 河北 山西 内蒙古 辽宁 吉林 黑龙江 上海 江苏 浙江 安徽 福建 江西 山东 河南 湖北 湖南 广东 广西 海南 重庆 四川 贵州 云南 西藏 陕西 甘肃 青海 宁夏 新疆',' ')) or length(coalesce(p->>'city',''))>50 or length(coalesce(p->>'address',''))>220 or important not in ('一般','重点') or length(memo)>1200 then return '{"error":"请检查企业名称、地区和跟进资料。","status":400}';end if;
  if exists(select 1 from public.fde_prospects where province=pv and lower(regexp_replace(normalize(name,NFKC),'[[:space:]]+','','g'))=norm_name) then return '{"error":"名录已有这家企业，请打开已有档案。","status":409}'; end if;
  insert into my_clients as c values(u,rid,client_name,norm_name,pv,trim(coalesce(p->>'city','')),trim(coalesce(p->>'address','')),important,due_day,memo,stamped)
    on conflict(owner,id) do update set name=excluded.name, normalized=excluded.normalized,province=excluded.province,city=excluded.city,address=excluded.address,priority=excluded.priority,due=excluded.due,note=excluded.note,updated=excluded.updated where a='saveClient';
  return jsonb_build_object('ok',true,'id',rid,'inserted',found);
 when a='deleteClient' then
  delete from my_clients where owner=u and id=rid;
  delete from contact_log where owner=u and company=rid::text;
  update itineraries t set stops=(select coalesce(jsonb_agg(s order by ord),'[]') from jsonb_array_elements(t.stops) with ordinality x(s,ord) where s->>'id'<>rid::text),revision=revision+1 where t.owner=u and t.stops @> jsonb_build_array(jsonb_build_object('id',rid));
 when a in ('logTouch','restoreTouch') then
  if coalesce(allowed,false)=false and not exists(select 1 from my_clients where owner=u and id::text=cid) then return '{"error":"找不到这个客户。","status":404}';end if;
  if coalesce(p->>'day','') !~ '^\d{4}-\d{2}-\d{2}$' or to_char((p->>'day')::date,'YYYY-MM-DD')<>p->>'day' or coalesce(p->>'channel','') not in ('到访','电话','线上','其他') or length(body_value) not between 1 and 1600 then return '{"error":"请检查联系日期、方式和记录。","status":400}'; end if;
  insert into contact_log values(u,rid,cid,p->>'day',p->>'channel',body_value,stamped) on conflict do nothing;
  n:=case when found then 1 else 0 end;
  if not exists(select from contact_log where owner=u and id=rid and company=cid) then return '{"error":"记录编号冲突。","status":409}'; end if;
  return jsonb_build_object('ok',true,'inserted',n=1);
 when a='deleteTouch' then delete from contact_log where owner=u and id=rid;
 when a='unpublish' then delete from stories where owner=u and id=rid;
 when a='publish' then
  if p->'consent' is distinct from 'true'::jsonb or length(title_value) not between 4 and 64 or length(body_value) not between 40 and 4000 or (cid is not null and not coalesce(allowed,false)) then return '{"error":"请检查标题、正文与公开授权。","status":400}';end if;
  if exists(select from stories where id=rid and owner=u) then return jsonb_build_object('ok',true,'id',rid);end if;
  if (select count(*) from stories where owner=u and created>ms-86400000)>=10 then return '{"error":"今日发表已达上限。","status":429}';end if;
  insert into stories values(rid,u,by_name,cid,title_value,body_value,ms);
  return jsonb_build_object('ok',true,'id',rid);
 when a in ('saveFollowup','restoreFollowup','removeFollowup','release','withdraw','reserve','report') then
  if allowed is null then return '{"error":"企业不在名录。","status":404}';end if;
  case a
  when 'removeFollowup' then delete from followups where owner=u and company=cid;
  when 'release' then delete from plans where owner=u and company=cid;
  when 'withdraw' then delete from visits where owner=u and company=cid;
  when 'reserve' then
   if exists(select from plans where owner=u and company=cid and expires>ms) then return '{"ok":true}';end if;
   if exists(select from plans where company=cid and expires>ms) then return '{"error":"已有成员预约这家企业。","status":409}';end if;
   if (select count(*) from plans where owner=u and expires>ms)>=7 then return '{"error":"已有 7 个有效计划，请先完成或释放。","status":409}';end if;
   if exists(select from visits where company=cid and owner<>u) and p->'acknowledged' is distinct from 'true'::jsonb then return '{"error":"已有成员拜访，请核对后确认。","status":409}';end if;
   insert into plans values(cid,u,by_name,ms+604800000) on conflict(company) do update set owner=u,byline=by_name,expires=excluded.expires;
  when 'report' then
   if new_stage not in ('已拜访','跟进中','试点中','已交付项目','已完成') then return '{"error":"请选择走访阶段。","status":400}';end if;
   if exists(select from plans where company=cid and owner<>u and expires>ms) or (p->'acknowledged' is distinct from 'true'::jsonb and exists(select from visits where company=cid and owner<>u) and not exists(select from visits where company=cid and owner=u)) then return '{"error":"已有其他走访记录，请刷新并核对。","status":409}';end if;
   insert into visits values(cid,u,by_name,new_stage,ms) on conflict(company,owner) do update set stage=excluded.stage,byline=excluded.byline,updated=excluded.updated;
   delete from plans where owner=u and company=cid;
  else
   if important not in ('一般','重点') or length(memo)>1200 then return '{"error":"请检查优先级与备忘长度。","status":400}';end if;
   insert into followups values(u,cid,important,due_day,memo,stamped) on conflict(owner,company) do update set priority=excluded.priority,due=excluded.due,note=excluded.note,updated=excluded.updated where a='saveFollowup';
   return jsonb_build_object('ok',true,'inserted',found);
  end case;
 else return '{"error":"未知操作。","status":400}';
 end case;
 return '{"ok":true}';
exception when unique_violation then return '{"error":"名称或编号已存在。","status":409}';
 when invalid_datetime_format or datetime_field_overflow or invalid_text_representation or numeric_value_out_of_range or not_null_violation then return '{"error":"输入的日期、编号或数值无效。","status":400}';
end $$;

revoke all on function fde_atlas.read_field(jsonb),fde_atlas.write_field(jsonb) from public,anon,authenticated;
grant execute on function fde_atlas.read_field(jsonb) to anon,authenticated;
grant execute on function fde_atlas.write_field(jsonb) to authenticated;
create function public.fde_atlas_request(writing boolean,payload jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
begin
 if writing then
  if auth.uid() is null then return '{"error":"请先登录工作台。","status":401}';end if;
  return fde_atlas.write_field(payload);
 end if;
 return fde_atlas.read_field(payload);
end $$;
revoke all on function public.fde_atlas_request(boolean,jsonb) from public;
grant execute on function public.fde_atlas_request(boolean,jsonb) to authenticated,anon;
commit;
