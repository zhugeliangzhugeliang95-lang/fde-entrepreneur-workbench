"use client";
import {browserConnection} from "@/lib/browser-db";
import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect,useState } from "react";
import {resources,existingReferences,type Resource} from "@/lib/field-resources";
import local from "@/data/public-catalog.json";
import type { Catalog,Profile,Job,Case,Asset } from "@/lib/model";
export const initial=local as Catalog;
export type Connection=ReturnType<typeof useConnection>;
export function useConnection(){
 const [db,setDb]=useState<SupabaseClient|null>(null),[catalog,setCatalog]=useState<Catalog>(initial);
 const [references,setReferences]=useState<Resource[]>(resources);
 const [profile,setProfile]=useState<Profile|null>(null),[email,setEmail]=useState(""),[userId,setUserId]=useState(""),[ai,setAi]=useState(false),[ready,setReady]=useState(false),[revision,setRevision]=useState(0);
 useEffect(()=>{let active=true;const timer=setTimeout(()=>{if(active)setReady(true)},9000);(async()=>{
  try{const c=await browserConnection();if(active){setAi(c.ai);setDb(c.db)}}
  catch{} finally{clearTimeout(timer);if(active)setReady(true);}
 })();return()=>{active=false;clearTimeout(timer)};},[]);
 useEffect(()=>{if(!db)return;const sub=db.auth.onAuthStateChange((_event,s)=>{setUserId(s?.user.id||"");setEmail(s?.user.email||"");setProfile(null);setRevision(n=>n+1)});return()=>sub.data.subscription.unsubscribe();},[db]);
 useEffect(()=>{let active=true;if(db&&userId)db.from("users_profiles").select("display_name,access_level,tech_stack,credit_score").eq("user_id",userId).single().then(({data})=>{if(active)setProfile(data as Profile|null)});return()=>{active=false}},[db,userId,revision]);
 useEffect(()=>{
  if(!db)return;
  let active=true;
  db.from("fde_reference_materials").select("id,type,title,publisher,url,language,topic,takeaway,access,keyword,originalUrl:wechat_url").order("display_order").then(({data,error})=>{
    if(active&&!error&&data)setReferences([...(data as Resource[]),...existingReferences]);
  });
  return ()=>{active=false};
 },[db]);
 useEffect(()=>{if(!db)return;let active=true;async function load(){
  const client=db!;
  const [c,a,ind,dep]=await Promise.all([client.from("ai_cases").select("*").eq("is_demo",false),client.rpc("fde_asset_headers"),client.from("fde_industries").select("code,label"),client.from("fde_departments").select("code,label")]);
  if(!active||c.error||a.error)return;
  const labs=(rows:{code:string;label:string}[]|null)=>Object.fromEntries((rows||[]).map(v=>[v.code,v.label]));
  const il=labs(ind.data),dl=labs(dep.data);
  const jobs:Job[]=[];
  const cases:Case[]=(c.data||[]).map(x=>({...initial.cases.find(s=>s.id===x.source_key),id:x.source_key,title:x.title,industry:il[x.industry_code]||x.industry_code,department:dl[x.department_code]||x.department_code,source:x.source_type,publisher:x.publisher,urls:x.original_urls,pain:x.pain_point,solution:x.solution_md,outcome:x.outcome_summary,transfer:x.migration_scenario,tech:x.tech_stack,question:x.field_question,deliverable:x.field_deliverable,documentedFde:x.fde_participation_confirmed}));
  const assets:Asset[]=(a.data||[]).map((x:Asset)=>({...initial.assets.find(s=>s.id===x.id),...x,urls:initial.assets.find(s=>s.id===x.id)?.urls||[]}));
  setCatalog({jobs,cases,assets});
 }load().catch(()=>{});return()=>{active=false}},[db]);
 return {db,catalog,references,profile,userId,email,ai,ready,refresh:()=>setRevision(n=>n+1)};
}
export async function authedFetch(con:Connection,path:string,body:unknown){const s=await con.db?.auth.getSession();const token=s?.data.session?.access_token;if(!token)throw Error("请先登录");return fetch(path,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(body)});}
