"use client";
import {useEffect,useRef,useState} from "react";
import {ArrowLeft,ArrowUpRight,Building2,Check,Clipboard,FileDown,Mic,Square,Search,NotebookPen} from "lucide-react";
import {codes,useEntries,useIndex} from "@/atlas/catalog";
import meta from "@/lib/atlas/meta.json";
import {chinaToday,copyText} from "@/lib/atlas/helpers";
import {validatePublicId,validPrivateId} from "@/lib/atlas/itinerary";
import {loginHref} from "@/lib/atlas/client";
import {blankDraft,customerMessage,labels,organize,privateSummary,practiceVisits,type Draft,type Field} from "@/lib/visit-recap";
import type {Connection} from "../data";
import {useDictation} from "./use-dictation";

const fields=Object.keys(labels) as Field[];
type Context={name:string;due:string;available:boolean};
const recapHref=(id:string)=>"/#visit-recap?id="+encodeURIComponent(id);
function ChooseCompany({demo}:{demo:(scenario:number)=>void}){
  const [scenario,setScenario]=useState(0);
  const [query,setQuery]=useState("");
  const term=query.trim().toLowerCase();
  const index=useIndex(term.length>=2?codes(meta):"");
  const matches=term.length>=2?index.rows.filter(c=>[c.n,...(c.aliases||[])].some(n=>n.toLowerCase().includes(term))).slice(0,8):[];
  return <div className="recap-choose"><section className="recap-card"><h2><Building2/>这次拜访了哪家企业？</h2>
    <label className="recap-find"><Search size={18}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="搜索本次拜访的企业" placeholder="输入至少两个字，如「格力」"/></label>
    {term.length>=2&&<div className="recap-results" aria-live="polite">{index.error?<button onClick={index.retry}>名录读取失败，重试</button>:!index.data?<p>正在搜索企业名录…</p>:matches.length?matches.map(c=><a key={c.id} href={recapHref(c.id)}><span><b>{c.n}</b><small>{[c.v,c.c,c.i].filter(Boolean).join(" · ")}</small></span><ArrowUpRight size={16}/></a>):<p>没有匹配的企业。已自行添加的客户可从下方打开。</p>}</div>}
    <a className="fieldkit-entry" href="/#mine">从我的客户档案进入 <ArrowUpRight size={15}/></a></section>
    <section className="recap-example"><img src="/fielddesk/workorder.webp" alt="工程师在现场查看工单的走访情景示意"/><div><h2>用一次模拟走访练习</h2><label className="kit-select">练习场景<select value={scenario} onChange={e=>setScenario(Number(e.target.value))}>{practiceVisits.map((v,i)=><option key={v.title} value={i}>{v.title}</option>)}</select></label><p>{practiceVisits[scenario].focus}</p><button onClick={()=>demo(scenario)}>打开练习示例</button></div></section></div>;
}
type Stored={raw:string;day:string;draft:Draft;prepared:boolean;basis:string;request:string};
function recover(key:string){
  try {
    const v=JSON.parse(sessionStorage.getItem(key)||"null");
    if(v&&typeof v.raw==="string"&&typeof v.day==="string"&&typeof v.prepared==="boolean"&&typeof v.basis==="string"&&typeof v.request==="string"&&[...fields,"due"].every(k=>typeof v.draft?.[k]==="string"))return v as Stored;
  }catch{}
  return null;
}
function RecapEditor({id,con,practice,exitPractice}:{id:string;con:Connection;practice:number|null;exitPractice:()=>void}){
  const sample=practice===null?null:practiceVisits[practice];
  const example=!!sample;
  const publicCompany=validatePublicId(id);
  const archives=useEntries(publicCompany?[id]:[]);
  const [context,setContext]=useState<Context|null>(null),[loading,setLoading]=useState(false),[contextError,setContextError]=useState(""),[attempt,retry]=useState(0);
  const [raw,setRaw]=useState(sample?.transcript||""),[day,setDay]=useState(chinaToday),[draft,setDraft]=useState<Draft>(blankDraft);
  const [prepared,setPrepared]=useState(false),[basis,setBasis]=useState(""),[notice,setNotice]=useState(""),[saved,setSaved]=useState(false),[busy,setBusy]=useState(false),[restored,setRestored]=useState(false);
  const [offerImport,setOfferImport]=useState(false);
  const [request,setRequest]=useState(""),[confirmRefresh,askRefresh]=useState(false);
  const locked=useRef(false),review=useRef<HTMLElement>(null);
  const stash="fde.recap.tab.v1."+(con.userId||"guest")+"."+id;
  const guestStash="fde.recap.tab.v1.guest."+id;
  const handoff="fde.recap.handoff."+id;
  const voice=useDictation(t=>setRaw(x=>x+(x&&!/[\s。！？]$/.test(x)?" ":"")+t));
  useEffect(()=>{
    if(!example){
      const old=recover(stash);
      if(old){setRaw(old.raw);setDay(old.day);setDraft(old.draft);setPrepared(old.prepared);setBasis(old.basis);setRequest(old.request)}
    }
    if(!example&&con.userId){try{setOfferImport(sessionStorage.getItem(handoff)==="1"&&!!recover(guestStash)&&!recover(stash))}catch{}}
    setRestored(true);
  },[stash,example,con.userId,handoff,guestStash]);
  useEffect(()=>{
    if(!restored||example||saved)return;
    try{if(raw||prepared)sessionStorage.setItem(stash,JSON.stringify({raw,day,draft,prepared,basis,request}));else sessionStorage.removeItem(stash)}catch{}
  },[stash,raw,day,draft,prepared,basis,request,restored,example,saved]);
  useEffect(()=>{
    const db=con.db;if(!db||!con.userId||example)return;
    let active=true;setLoading(true);setContextError("");
    (async()=>{try{
      const {data,error}=await db.rpc("fde_visit_recap_context",{p_company:id});
      if(!active)return;
      if(error)throw error;
      setContext(data);if(!data)setContextError("未找到这家客户，或当前账户无权访问。");
    }catch{if(active)setContextError("暂时读不到客户档案。")}finally{if(active)setLoading(false)}})();
    return ()=>{active=false};
  },[con.db,con.userId,id,example,attempt]);
  const name=sample?sample.title+" · 练习示例":context?.name||archives.data?.[id]?.card.n||(publicCompany?"名录企业":"私人客户");
  const back=publicCompany?"/#company/"+id+"/history":"/#mine/client/"+id;
  const source=day+"\n"+raw.trim(),stale=prepared&&source!==basis;
  const body=privateSummary(draft),short=customerMessage(draft);
  const hasText=fields.some(k=>draft[k].trim());
  const valid=hasText&&Array.from(body).length<=1600&&!!day&&day<=chinaToday()&&(!draft.due||draft.due>=day);
  const needsLogin=!example&&!con.userId;
  function resolveImport(accept:boolean){
    const old=accept?recover(guestStash):null;
    if(old){setRaw(old.raw);setDay(old.day);setDraft(old.draft);setPrepared(old.prepared);setBasis(old.basis);setRequest(crypto.randomUUID());setNotice("已载入登录前的草稿，请核对后保存。")}
    try{sessionStorage.removeItem(handoff);if(old)sessionStorage.removeItem(guestStash)}catch{}
    setOfferImport(false);
  }
  function prepare(){
    setDraft(organize(raw,day));setPrepared(true);setBasis(source);setRequest(crypto.randomUUID());askRefresh(false);setNotice("");
    requestAnimationFrame(()=>review.current?.focus());
  }
  function change(field:keyof Draft,val:string){
    setDraft(d=>({...d,[field]:val}));setRequest(crypto.randomUUID());setNotice("");
  }
  async function copy(){
    try{await copyText(short);setNotice("已复制客户短讯，可粘贴给对方核对。")}catch{setNotice("当前环境无法复制，请选中短讯文字复制。")}
  }
  function download(){
    const text=name+" · 访后复盘\n拜访日期："+day+"\n\n"+body;
    const a=document.createElement("a"),url=URL.createObjectURL(new Blob(["\uFEFF",text],{type:"text/plain;charset=utf-8"}));
    a.href=url;a.download="访后复盘-"+day+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("私人纪要已下载。");
  }
  async function save(){
    if(locked.current||saved||!context?.available||!valid||stale||voice.recording||!con.db||!con.userId||!request)return;
    locked.current=true;setBusy(true);setNotice("");
    try{
      const {data,error}=await con.db.rpc("fde_save_visit_recap",{p_company:id,p_actor:con.userId,p_request:request,p_day:day,p_body:body,p_due:draft.due||null,p_seen_due:context.due});
      if(error||!data)throw Error("暂未收到保存确认，可用同一份纪要重试。");
      if(!data.ok){if(typeof data.current_due==="string")setContext({...context,due:data.current_due});throw Error(data.error||"保存失败，请重试。")}
      setSaved(true);try{sessionStorage.removeItem(stash)}catch{}
      setNotice(draft.due?"纪要和下次跟进日期已保存。":"纪要已保存。");
    }catch(e){setNotice(e instanceof Error?e.message:"网络暂时不可用，请重试。")}
    finally{locked.current=false;setBusy(false)}
  }
  return <><div className="recap-context"><Building2 size={19}/><div><small>{example?"模拟拜访":"本次归档客户"}</small><b>{name}</b></div><a href={example?"/#visit-recap":back} onClick={example?exitPractice:undefined}>{example?"选择真实企业":"返回客户档案"} <ArrowUpRight size={15}/></a></div>
    {offerImport&&<div className="recap-confirm">登录前为这家企业留了一份草稿。<div className="recap-actions"><button onClick={()=>resolveImport(true)}>载入该草稿</button><button onClick={()=>resolveImport(false)}>从空白开始</button></div></div>}
    <div className="recap-grid"><section className="recap-card"><h2><Mic/>记录走访原话</h2>
    <label>拜访日期<input type="date" value={day} max={chinaToday()} disabled={saved||busy||voice.recording} onChange={e=>setDay(e.target.value)}/></label>
    <label>离场后记下的原话<textarea rows={7} value={raw} disabled={saved||busy} onChange={e=>setRaw(e.target.value)} placeholder="对方怎么描述这件事？谁答应提供什么？你承诺在什么时候交什么？"/></label>
    <div className="recap-actions">{voice.available&&<button disabled={saved||busy} aria-pressed={voice.recording} onClick={voice.recording?voice.stop:voice.start}>{voice.recording?<Square size={15}/>:<Mic size={15}/>} {voice.recording?"结束口述":"开始口述"}</button>}
    <button className="desk-cta" disabled={!raw.trim()||!day||day>chinaToday()||voice.recording||busy||saved} onClick={()=>prepared?askRefresh(true):prepare()}><NotebookPen size={16}/>{prepared?"重新整理":"整理成草稿"}</button></div>
    {confirmRefresh&&<div className="recap-confirm">重新整理会替换已手动修改的字段。<div className="recap-actions"><button onClick={prepare}>确认重新整理</button><button onClick={()=>askRefresh(false)}>保留修改</button></div></div>}
    <p className="desk-note">{voice.available?"口述用于离场后的个人复盘。浏览器可能通过系统语音服务转写，客户档案只收录核对后的纪要。":"可打字或使用手机键盘的语音输入。"}</p>
    <p role="status">{voice.recording?(voice.interim||"正在听，请开始口述…"):voice.message}</p>
    {!example&&!saved&&<small className="desk-note">草稿暂存在当前标签页，按客户和登录账户区分。</small>}</section>
    <section className="recap-card recap-review" ref={review} tabIndex={-1}><h2><NotebookPen/>核对纪要</h2>
    {!prepared?<p className="desk-note">整理后，在这里逐项核对原话、补上负责人。没有谈定的事项可以留空。</p>:<>
    {stale&&<p className="recap-confirm">原话或拜访日期有变化，请重新整理，或<a href="#keep" onClick={e=>{e.preventDefault();setBasis(source);setRequest(crypto.randomUUID());setNotice("")}}>采用当前已编辑的纪要</a>。</p>}
    {fields.map(k=><label key={k}>{labels[k]}<textarea rows={2} value={draft[k]} disabled={saved||busy} onChange={e=>change(k,e.target.value)} placeholder={k==="notes"?"哪些判断还缺证据？":"未谈及可留空"}/></label>)}
    <label>下次跟进日期<input type="date" min={day} value={draft.due} disabled={saved||busy} onChange={e=>change("due",e.target.value)}/></label>
    <small className="desk-note">{context?.due?"档案原定 "+context.due+"。":""}留空会保留原有跟进安排。</small>
    <p className={Array.from(body).length>1600?"recap-confirm":"desk-note"}>{Array.from(body).length} / 1600 字{draft.due&&draft.due<day?" · 跟进日期应在拜访当天或之后":""}</p>
    {contextError&&<p>{contextError} <button onClick={()=>retry(n=>n+1)}>重试</button></p>}
    {context&&!context.available&&<p>企业主体待核实，当前可下载纪要。</p>}
    {needsLogin&&<p className="desk-note">访客可下载纪要。登录后可选择载入本次草稿。<a href={loginHref("visit-recap?id="+encodeURIComponent(id))} onClick={()=>{try{sessionStorage.setItem(handoff,"1")}catch{}}}>登录并继续</a></p>}
    <div className="recap-actions">{!example&&!needsLogin&&!saved&&<button className="desk-cta" disabled={!context?.available||!valid||stale||busy||voice.recording||loading} onClick={save}><Check size={16}/>{busy?"正在保存…":"保存到跟进历史"}</button>}
    <button disabled={!valid||stale||busy||voice.recording} onClick={download}><FileDown size={15}/>下载私人纪要</button>{saved&&<a href={back}>查看客户记录 →</a>}</div>
    {example&&<small className="desk-note">练习示例可编辑和下载。要归档，请从真实客户进入。</small>}
    {short&&<div className="recap-short"><h3>给客户的确认短讯</h3><p>只列双方待办和联系日期，复制后可自行发送。</p><pre>{short}</pre><button disabled={stale||voice.recording||busy} onClick={copy}><Clipboard size={15}/>复制客户短讯</button></div>}
    </>}</section></div><p className="desk-status" role="status">{notice}</p></>;
}
export function VisitRecap({id,con}:{id:string;con:Connection}){
  const [practice,setPractice]=useState<number|null>(null);
  const validId=!!id&&(validatePublicId(id)||validPrivateId(id));
  return <div className="fielddesk"><div className="desk-lead"><div><h1>访后复盘</h1><p>把刚谈过的问题、双方答应的事和下次联系时间，记回这家客户的档案。</p></div>{(id||practice!==null)&&<a href="/#visit-recap" onClick={()=>setPractice(null)}><ArrowLeft size={15}/> 选择企业</a>}</div>
    {id&&!validId?<p>这个客户链接无效。<a href="/#visit-recap">重新选择企业</a></p>:!id&&practice===null?<ChooseCompany demo={setPractice}/>:<RecapEditor key={(con.userId||"guest")+":"+id+":"+practice} id={id} con={con} practice={id?null:practice} exitPractice={()=>setPractice(null)}/>}</div>;
}
