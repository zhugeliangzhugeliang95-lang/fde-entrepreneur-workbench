-- Read just the owner-specific fields needed by the recap editor.
create function public.fde_visit_recap_context(p_company text)
returns jsonb language sql stable security definer set search_path='' as $$
  select case when auth.uid() is null then null else coalesce(
    (select jsonb_build_object('name',c.name,'due',c.due,'available',true)
       from fde_atlas.my_clients c where c.owner=auth.uid() and c.id::text=p_company),
    (select jsonb_build_object('name',p.name,'due',coalesce(f.due,''),'available',not p.needs_review)
       from public.fde_prospects p left join fde_atlas.followups f
       on f.company=p.id and f.owner=auth.uid() where p.id=p_company)) end
$$;
revoke all on function public.fde_visit_recap_context(text) from public,anon;
grant execute on function public.fde_visit_recap_context(text) to authenticated;

create function public.fde_save_visit_recap(
  p_company text, p_actor uuid, p_request uuid, p_day date, p_body text, p_due date, p_seen_due text
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  context jsonb;
  previous fde_atlas.contact_log%rowtype;
  stamp bigint:=(extract(epoch from clock_timestamp())*1000)::bigint;
begin
  if actor is null or actor is distinct from p_actor then return jsonb_build_object('error','登录账户已变化，请重新打开客户档案。'); end if;
  if p_request is null or p_day is null or not isfinite(p_day) or p_day>(now() at time zone 'Asia/Shanghai')::date
     or (p_due is not null and (not isfinite(p_due) or p_due<p_day))
     or length(trim(coalesce(p_body,''))) not between 1 and 1600 then
    return jsonb_build_object('error','请核对拜访日期、跟进日期和纪要（最多 1600 字）。');
  end if;
  -- Use the same lock order as the existing CRM writer, including delete and restore.
  perform pg_advisory_xact_lock(hashtextextended('atlas-user|'||actor::text,0));
  perform pg_advisory_xact_lock(hashtextextended('atlas-company|'||p_company,0));
  context:=public.fde_visit_recap_context(p_company);
  if context is null or not (context->>'available')::boolean then
    return jsonb_build_object('error','客户不存在、主体待核实或无权访问。');
  end if;
  select * into previous from fde_atlas.contact_log where owner=actor and id=p_request;
  if found then
    if previous.company=p_company and previous.day=to_char(p_day,'YYYY-MM-DD') and previous.channel='到访' and previous.body=p_body then
      return jsonb_build_object('ok',true,'inserted',false);
    end if;
    return jsonb_build_object('error','保存编号已使用，请重新打开复盘。');
  end if;
  if p_due is not null and (context->>'due') is distinct from p_seen_due and (context->>'due')<>to_char(p_due,'YYYY-MM-DD') then
    return jsonb_build_object('error','跟进日期刚刚被更新。请核对页面上显示的最新日期后再保存。','current_due',context->>'due');
  end if;
  insert into fde_atlas.contact_log(owner,id,company,day,channel,body,created)
  values(actor,p_request,p_company,to_char(p_day,'YYYY-MM-DD'),'到访',p_body,stamp);
  if p_due is not null then
    update fde_atlas.my_clients set due=to_char(p_due,'YYYY-MM-DD'),updated=stamp
      where owner=actor and id::text=p_company;
    if not found then
      insert into fde_atlas.followups(owner,company,priority,due,note,updated)
      values(actor,p_company,'一般',to_char(p_due,'YYYY-MM-DD'),'',stamp)
      on conflict(owner,company) do update set due=excluded.due,updated=excluded.updated;
    end if;
  end if;
  return jsonb_build_object('ok',true,'inserted',true);
end;
$$;
revoke all on function public.fde_save_visit_recap(text,uuid,uuid,date,text,date,text) from public,anon;
grant execute on function public.fde_save_visit_recap(text,uuid,uuid,date,text,date,text) to authenticated;
