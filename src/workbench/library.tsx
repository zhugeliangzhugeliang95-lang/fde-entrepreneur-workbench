"use client";
import { useEffect,useState,type ReactNode } from "react";
import { BookOpen,ChevronLeft,ExternalLink,LockKeyhole,Filter } from "lucide-react";
import {assetName,levelName,levels,salary,sourceName,money,type Asset,type Level} from "@/lib/model";
import type {Go} from "@/lib/navigate";
import type {Connection} from "./data";
import {AssetRow,CaseRow,Empty,Md,FilterSearch,NavLink} from "./shared";
import {Button} from "@/components/ui/button";
export function Heading({title,desc}:{title:string;desc?:string}){return <header className="pagehead"><h1>{title}</h1>{desc&&<p>{desc}</p>}</header>}
export function Chips({items,active,onChange}:{items:[string,string][];active:string;onChange:(v:string)=>void}){return <div className="chips">{items.map(([k,v])=><button type="button" key={k} className={active===k?"on":""} onClick={()=>onChange(k)} aria-pressed={active===k}>{v}</button>)}</div>}
function Select({value,on,options,label}:{value:string;on:(v:string)=>void;options:string[];label:string}){return <select value={value} onChange={e=>on(e.target.value)} aria-label={label}><option value="">{label}</option>{options.map(x=><option key={x}>{x}</option>)}</select>}
const distinct=(v:string[])=>[...new Set(v.filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh-CN"));
const cites=(urls:string[])=>urls.filter(u=>/^https?:\/\//.test(u)).map((url,i)=><a key={url} href={url} target="_blank" rel="noopener noreferrer" className="ref">{i+1}. {new URL(url).hostname}<ExternalLink size={14}/></a>);
function Detail({back,title,badge,children}:{back:()=>void;title:string;badge:string;children:ReactNode}){return <article className="detail"><button className="back" onClick={back}><ChevronLeft size={16}/>返回列表</button><div className="detail-head"><span className="tag warm">{badge}</span><h1>{title}</h1></div>{children}</article>}
function Block({title,body}:{title:string;body?:string}){return body?<section className="detailblock"><h2>{title}</h2><Md text={body}/></section>:null}
function More({all,n,set}:{all:number;n:number;set:(n:number)=>void}){return <div className="result-foot"><small>显示 {Math.min(all,n)} / {all} 条</small>{all>n&&<Button variant="outline" onClick={()=>set(n+24)}>加载更多</Button>}</div>}
type Props={con:Connection;go:Go;view:string;id:string};
export function Opportunities({con,go,view,id}:Props){
 return <><Heading title="项目接单大厅" desc="查看企业发布的脱敏需求、预算与交付周期。"/><Orders con={con} go={go}/></>;
}

type Order={id:string;public_title:string;anonymized_brief:string;budget_min_cny:number;budget_max_cny:number;required_skills:string[];duration_days:number;status:string;min_certification:number;is_demo:boolean};
function Orders({con,go}:{con:Connection;go:Go}){
 const [rows,R]=useState<Order[]>([]),[applied,A]=useState<string[]>([]),[selected,S]=useState(""),[note,N]=useState(""),[msg,M]=useState(""),[busy,B]=useState(false);
 const cert=con.profile?.access_level.startsWith("certified");
 useEffect(()=>{if(!cert||!con.db)return;let active=true;Promise.all([con.db.from("project_orders").select("*").order("published_at",{ascending:false}),con.db.from("project_applications").select("order_id")]).then(([x,y])=>{if(active){R(x.data||[]);A((y.data||[]).map(a=>a.order_id));if(x.error)M("项目读取失败，请刷新重试。")}});return()=>{active=false}},[con.db,cert,con.userId]);
 if(!cert)return <div className="gate"><LockKeyhole/><h2>认证工程师接单大厅</h2><p>通过 L1 或更高等级认证后，可以查看脱敏需求、预算和交付周期，并提交项目申请。</p><Button onClick={()=>go("me")}>{con.userId?"查看我的认证":"登录查看身份"}</Button></div>;
 return <div className="stack">{rows.map(o=><article className="panel order" key={o.id}><span className="tag">{o.is_demo?"演练项目":"企业需求"} · L{o.min_certification}</span><h3>{o.public_title}</h3><p>{o.anonymized_brief}</p><p className="salary">{money(o.budget_min_cny)} – {money(o.budget_max_cny)} · {o.duration_days} 天</p><p>{o.required_skills.join(" / ")}</p>{selected===o.id?<form onSubmit={async e=>{e.preventDefault();if(!con.db||busy)return;B(true);const x=await con.db.rpc("apply_to_order",{target_order:o.id,application_note:note});B(false);M(x.error?.message||"报名已提交，可在「我的」查看。");if(!x.error){A([...applied,o.id]);S("");N("")}}}><label>报名说明<textarea required maxLength={2000} value={note} onChange={e=>N(e.target.value)} placeholder="说明相关经验和可投入时间"/></label><Button disabled={busy}>提交报名</Button></form>:<Button disabled={applied.includes(o.id)||o.status!=="open"} onClick={()=>S(o.id)}>{applied.includes(o.id)?"已报名":o.status==="open"?"报名项目":"已结束"}</Button>}</article>)}{!rows.length&&<Empty title="当前没有符合等级的项目"/>}<p role="status">{msg}</p></div>;
}
export function Knowledge({con,view,id,go,github=false}:Props&{github?:boolean}){
 const [q,Q]=useState(""),[n,N]=useState(24);const active=github?"github":view||"all";
 const list=con.catalog.assets.filter(a=>(github?a.kind==="github":(a.kind!=="github"&&a.kind!=="visit_method"))&&(active==="all"||a.kind===active)&&[a.title,a.summary,...a.tags].join(" ").toLowerCase().includes(q.toLowerCase()));
 if(id)return <AssetDetail key={id+con.userId} a={con.catalog.assets.find(x=>x.id===id)} con={con} back={()=>go(github?"tools":"learn",active)} go={go}/>;
 return <><Heading title={github?"GitHub 开源方案":"课程与实训"} desc={github?"按业务场景查找可复用的代码、原始仓库和部署说明。":"按主题查找企业 AI 培训课件、岗位实训和实盘记录。"} />
 {github&&<a className="fieldkit-entry" href="/#field-library?format=github">查看完整 GitHub 索引 · 含 FDE 专题与试点工具 →</a>}
 {!github&&<Chips active={active} items={[["all","全部"],...Object.entries(assetName).filter(([k])=>k!=="github"&&k!=="visit_method")]} onChange={v=>go("learn",v)}/>}
 <div className="filterbar"><FilterSearch label="搜索标题、主题或关键词" value={q} onChange={Q}/></div><div className="result-count"><BookOpen size={15}/>{list.length} 份资料</div><div className="panel">{list.slice(0,n).map(x=><AssetRow a={x} key={x.id} go={go}/>)}</div>{!list.length&&<Empty title="没有匹配的资料"/>}<More all={list.length} n={n} set={N}/></>;
}
function AssetDetail({a,con,back,go}:{a?:Asset;con:Connection;back:()=>void;go:Go}){
 const allowed=!!a&&levels.indexOf(con.profile?.access_level||"free")>=levels.indexOf(a.level as Level);
 const [loaded,L]=useState<Asset|null>(null),[err,E]=useState("");
 useEffect(()=>{let active=true;L(null);E("");if(a&&con.db&&allowed)con.db.from("knowledge_assets").select("body_md,original_urls,repository_url,deployment_md").eq("source_key",a.id).maybeSingle().then(({data,error})=>{if(active){if(data)L({...a,body:data.body_md,urls:data.original_urls,repo:data.repository_url,deploy:data.deployment_md});else if(error||!data)E("暂时无法从数据库读取该资料。")}});return()=>{active=false}},[a,con.db,allowed]);
 if(!a)return <Empty title="未找到这份资料"><button onClick={back}>返回列表</button></Empty>;
 const item=loaded||a;
 return <Detail back={back} title={a.title} badge={assetName[a.kind]}><p className="lede">{a.summary}</p>{!allowed?<div className="gate"><LockKeyhole/><h2>{levelName[a.level as Level]}专享</h2><p>当前身份可以浏览摘要，达到所需等级可阅读完整资料。</p><Button onClick={()=>go("me")}>查看我的身份</Button></div>:<>
 <Md text={(item.level==="free"||loaded)?item.body||err||"正在载入正文…":"正在载入正文…"}/>{item.deploy&&<Block title="部署指南" body={item.deploy}/>}
 {item.repo&&<a className="button outline" href={item.repo} target="_blank" rel="noopener noreferrer">打开 GitHub 仓库 <ExternalLink size={15}/></a>}{item.urls?.length>0&&<section className="detailblock"><h2>原始资料</h2>{cites(item.urls)}</section>}{err&&!item.body&&<p role="alert">{err}</p>}</>}</Detail>;
}
