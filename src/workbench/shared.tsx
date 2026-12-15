"use client";
import Markdown from "react-markdown";
import { ArrowRight,BadgeCheck,BookOpen,BriefcaseBusiness,DatabaseZap,FileText,Flame,GitFork,Layers3,LockKeyhole,MapPin,Search,SlidersHorizontal,Star,Unlock,Workflow } from "lucide-react";
import type { ReactNode } from "react";
import {assetName,inferTrack,jobKindName,levelName,levels,salary,sourceName,type Job,type Case,type Asset,type Level} from "@/lib/model";
import {href,type Go} from "@/lib/navigate";

export function Mark(){return <span className="brandmark" aria-hidden="true"><i/><i/><i/></span>}
export function Md({text}:{text:string}){return <div className="prose"><Markdown components={{a:({children,href})=><a href={href} target="_blank" rel="noopener noreferrer">{children}</a>}}>{text}</Markdown></div>}
export function Section({title,action,children}:{title:string;action?:ReactNode;children:ReactNode}){return <section className="section"><div className="section-head"><h2>{title}</h2>{action}</div>{children}</section>}
export function NavLink({tab,view,id,go,children,cls}:{tab:string;view?:string;id?:string;go:Go;children:ReactNode;cls?:string}){return <a className={cls} href={href(tab,view,id)} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();go(tab,view,id)}}}>{children}</a>}

export function CaseRow({entry,go}:{entry:Case;go:Go}){
 const track=inferTrack(entry);
 return <NavLink tab="opportunities" view="cases" id={entry.id} go={go} cls={"casecard "+(track==="track_a"?"casecard-track-a":"")}>
  <span className="casehead">
   <span className={"tag "+(track==="track_a"?"warm":"blue-tag")}>{track==="track_a"?"轨道 A · 中小实战":"轨道 B · 大厂迁移"}</span>
   <span className="tag">{sourceName[entry.source]||entry.source}</span>
  </span>
  <h3>{entry.title}</h3>
  {(entry.beforeMetric&&entry.afterMetric)&&<div className="metric-bar"><span className="metric-before">{entry.beforeMetric}</span><ArrowRight size={13}/><span className="metric-after">{entry.afterMetric}</span></div>}
  <p>{entry.pain}</p>
  <div className="casefoot">
   <small>{entry.industry} · {entry.department}</small>
   {entry.budgetBand&&<small className="case-budget">{entry.budgetBand}</small>}
  </div>
 </NavLink>;
}

export function JobRow({job,go}:{job:Job;go:Go}){
 const formal=job.kind==="formal_fde";
 return <NavLink tab="opportunities" view="jobs" id={job.id} go={go} cls="listrow jobrow">
  <span className={"tileicon "+(formal?"tile-amber":"tile-blue")}><BadgeCheck size={19}/></span>
  <span className="rowbody">
   <b>{job.title}</b>
   <small>{job.company} · {(job.cities||[job.city]).join("/")} · {job.skills.slice(0,3).join(" / ")}</small>
  </span>
  <span className="job-right">
   <span className="salary">{salary(job)}</span>
   <span className={"tag "+(formal?"warm":"blue-tag")}>{jobKindName[job.kind]||job.kind}</span>
  </span>
 </NavLink>;
}

export function AssetRow({a,go,viewerLevel="free"}:{a:Asset;go:Go;viewerLevel?:Level}){
 const I=a.kind==="github"?GitFork:a.kind==="lab"?Workflow:a.kind==="course"?BookOpen:a.kind==="field_update"?Flame:a.kind==="visit_method"?MapPin:FileText;
 const dest=a.kind==="github"?"tools":"learn";
 const unlocked=levels.indexOf(viewerLevel)>=levels.indexOf(a.level as Level);
 return <NavLink tab={dest} view={a.kind==="github"?"github":a.kind} id={a.id} go={go} cls="listrow assetrow">
  <span className="tileicon"><I size={20}/></span>
  <span className="rowbody"><b>{a.title}</b><small>{a.summary}</small></span>
  <span className={"tag "+(a.level!=="free"?(unlocked?"mint-tag":"warm"):"")}>
   {a.level==="free"?assetName[a.kind]:unlocked?<><Unlock size={12}/>已解锁 · {levelName[a.level as Level]}</>:<><LockKeyhole size={12}/>{levelName[a.level as Level]}</>}
  </span>
 </NavLink>;
}

export function FilterSearch({value,onChange,label="搜索当前列表"}:{value:string;onChange:(v:string)=>void;label?:string}){return <label className="filter-search"><Search size={17}/><input aria-label={label} placeholder={label} value={value} onChange={e=>onChange(e.target.value)}/></label>}
export function Empty({title,children}:{title:string;children?:ReactNode}){return <div className="empty"><SlidersHorizontal size={23}/><h3>{title}</h3>{children&&<p>{children}</p>}</div>}
export function HeroIcon({which}:{which:string}){const I=which==="diagnosis"?DatabaseZap:which==="quote"?BriefcaseBusiness:which==="visit"?MapPin:Star;return <I size={24} strokeWidth={1.65}/>}
