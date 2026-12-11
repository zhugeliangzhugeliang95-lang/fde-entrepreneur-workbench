begin;
create table fde_private.server_credentials (purpose text primary key,digest bytea not null);
alter table fde_private.server_credentials enable row level security;
revoke all on fde_private.server_credentials from public,anon,authenticated,service_role;
create function fde_private.log_usage(tool_name public.fde_tool,request_key uuid,input_data jsonb,output_data jsonb,writer text)
returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
  if actor is null or writer is null or not exists(
    select 1 from fde_private.server_credentials where purpose='usage' and digest=sha256(convert_to(writer,'UTF8'))
  ) then raise insufficient_privilege; end if;
  if tool_name<>'quotation' and not exists(select from public.users_profiles where user_id=actor and access_level>'free') then raise insufficient_privilege; end if;
  insert into public.tools_usage_logs(user_id,request_id,tool,input_payload,output_payload)
   values(actor,request_key,tool_name,input_data,output_data) on conflict(user_id,request_id) do nothing;
end $$;
create function public.fde_record_usage(tool_name public.fde_tool,request_key uuid,input_data jsonb,output_data jsonb,writer text)
returns void language sql security invoker set search_path='' as $$ select fde_private.log_usage(tool_name,request_key,input_data,output_data,writer) $$;
revoke all on function fde_private.log_usage(public.fde_tool,uuid,jsonb,jsonb,text),public.fde_record_usage(public.fde_tool,uuid,jsonb,jsonb,text) from public,anon,authenticated;
grant execute on function fde_private.log_usage(public.fde_tool,uuid,jsonb,jsonb,text),public.fde_record_usage(public.fde_tool,uuid,jsonb,jsonb,text) to authenticated;

-- The catalog exposes only a short description of locked assets. Body, repository and file path remain behind row policies.
create function fde_private.asset_headers() returns table(id text,title text,kind public.fde_asset_kind,summary text,level public.fde_access,tags text[])
language sql stable security definer set search_path='' as $$
select a.source_key,a.title,a.kind,a.summary,a.required_access,a.tags from public.knowledge_assets a where a.published_at<=now() and not a.is_demo
$$;
create function public.fde_asset_headers() returns table(id text,title text,kind public.fde_asset_kind,summary text,level public.fde_access,tags text[])
language sql stable security invoker set search_path='' as $$select * from fde_private.asset_headers()$$;
grant usage on schema fde_private to anon;
revoke all on function fde_private.asset_headers(),public.fde_asset_headers() from public;
grant execute on function fde_private.asset_headers(),public.fde_asset_headers() to anon,authenticated;
commit;
