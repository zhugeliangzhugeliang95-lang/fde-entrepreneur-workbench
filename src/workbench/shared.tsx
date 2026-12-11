"use client";
import Markdown from "react-markdown";
import { BookOpen,BriefcaseBusiness,DatabaseZap,FileText,GitFork,Layers3,LockKeyhole,MapPin,Search,SlidersHorizontal,Star,Workflow } from "lucide-react";
import type { ReactNode } from "react";
import {assetName,levelName,salary,sourceName,type Job,type Case,type Asset,type Level} from "@/lib/model";
import {href,type Go} from "@/lib/navigate";
export function Mark(){return <span className="brandmark" aria-hidden="true"><i/><i/><i/></span>}
export function Md({text}:{text:string}){return <div className="prose"><Markdown components={{a:({children,href})=><a href={href} target="_blank" rel="noopener noreferrer">{children}</a>}}>{text}</Markdown></div>}
export function Section({title,action,children}:{title:string;action?:ReactNode;children:ReactNode}){return <section className="section"><div className="section-head"><h2>{title}</h2>{action}</div>{children}</section>}
export function NavLink({tab,view,id,go,children,cls}:{tab:string;view?:string;id?:string;go:Go;children:ReactNode;cls?:string}){return <a className={cls} href={href(tab,view,id)} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();go(tab,view,id)}}}>{children}</a>}
export function CaseRow({entry,go}:{entry:Case;go:Go}){return <NavLink tab="opportunities" view="cases" id={entry.id} go={go} cls="casecard"><span className="casehead"><Layers3 size={19}/><span className="tag">{sourceName[entry.source]}</span></span><h3>{entry.title}</h3><p>{entry.pain}</p><small>{entry.industry} · {entry.department}</small></NavLink>}
export function AssetRow({a,go}:{a:Asset;go:Go}){const I=a.kind==="github"?GitFork:a.kind==="lab"?Workflow:a.kind==="course"?BookOpen:a.kind==="visit_method"?MapPin:FileText;const dest=a.kind==="github"?"tools":"learn";return <NavLink tab={dest} view={a.kind==="github"?"github":a.kind} id={a.id} go={go} cls="listrow assetrow"><span className="tileicon"><I size={20}/></span><span className="rowbody"><b>{a.title}</b><small>{a.summary}</small></span><span className="tag">{a.level==="free"?assetName[a.kind]:<><LockKeyhole size={12}/>{levelName[a.level as Level]}</>}</span></NavLink>}
export function FilterSearch({value,onChange,label="搜索当前列表"}:{value:string;onChange:(v:string)=>void;label?:string}){return <label className="filter-search"><Search size={17}/><input aria-label={label} placeholder={label} value={value} onChange={e=>onChange(e.target.value)}/></label>}
export function Empty({title,children}:{title:string;children?:ReactNode}){return <div className="empty"><SlidersHorizontal size={23}/><h3>{title}</h3>{children&&<p>{children}</p>}</div>}
export function HeroIcon({which}:{which:string}){const I=which==="diagnosis"?DatabaseZap:which==="quote"?BriefcaseBusiness:which==="visit"?MapPin:Star;return <I size={24} strokeWidth={1.65}/>}
