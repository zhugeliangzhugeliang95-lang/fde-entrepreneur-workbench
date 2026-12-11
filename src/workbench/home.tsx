"use client";
import {useEffect,useState} from "react";
import {Building2,Layers3,BookOpen,MapPinned,MapPin,ScanLine,Calculator,CalendarDays,Route,NotebookPen,Search,ChevronRight} from "lucide-react";
import type {Connection} from "./data";
import {NavLink,Section,CaseRow} from "./shared";
import {navigate,type Go} from "@/lib/navigate";
import {useTrip} from "@/atlas/itinerary";
import {useEntries} from "@/atlas/catalog";
import overview from "@/data/visit-overview.json";

export const toolCards=[
 {key:"diagnosis",name:"企业 AI 诊断器",desc:"从客户的业务问题出发，设计试点。",Icon:ScanLine,theme:"amber"},
 {key:"quote",name:"项目报价计算器",desc:"按模块、人天与运维估算项目预算。",Icon:Calculator,theme:"blue"},
 {key:"visit",name:"企业陌拜助手",desc:"准备背调提纲、开场与现场问题。",Icon:MapPin,theme:"mint"}
];
export function ToolCards({go}:{go:Go}){return <div className="toolgrid">{toolCards.map(({key,name,desc,Icon,theme})=><NavLink key={key} tab="tools" view={key} go={go} cls={"toolcard "+theme}><span className="toolIcon"><Icon size={24} strokeWidth={1.7}/></span><div><h3>{name}</h3><p>{desc}</p></div></NavLink>)}</div>}
const atlas="/#";
const directory=atlas+"directory";
const quiet=()=>{};
function UpcomingTrip({con}:{con:Connection}){
 const trip=useTrip(con.userId,con.ready,quiet);
 const pending=trip.trip?.stops.filter(s=>!s.done)||[];
 const cards=useEntries(pending.slice(0,3).map(s=>s.id));
 return <Section title="我的走访行程" action={<a className="textlink" href="/#trip">管理行程</a>}><div className="panel home-trip">
 {trip.error?<p role="status">行程暂未载入。<button className="textlink" onClick={trip.reload}>重试</button></p>:!trip.ready?<p>正在读取行程…</p>:pending.length?<><div className="trip-summary"><Route size={18}/><b>{pending.length} 家企业待拜访</b></div>{pending.slice(0,3).map((s,i)=><a className="listrow" key={s.id} href={cards.data?.[s.id]?atlas+"company/"+s.id:atlas+"trip"}><span className="stop-number">{i+1}</span><span className="rowbody"><b>{cards.data?.[s.id]?.card.n||"查看行程站点"}</b></span><ChevronRight size={15}/></a>)}</>:<div className="trip-empty"><Route size={25}/><h3>{trip.trip?.stops.length?"本次走访已完成":"准备下一趟走访"}</h3><p>从企业档案加入行程，就能在这里看到下一站。</p><a className="textlink" href={directory}>从名录选择企业 →</a></div>}
 <a className="listrow" href="/#mine"><NotebookPen size={17}/><span className="rowbody"><b>客户跟进</b><small>查看联系记录和下次跟进日期</small></span><ChevronRight size={15}/></a></div></Section>
}
export function Home({con,go}:{con:Connection;go:Go}){
 const [today,setToday]=useState(""),[query,Q]=useState("");
 useEffect(()=>setToday(new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",month:"long",day:"numeric",weekday:"long"}).format(new Date())),[]);
 const counts=[
  {label:"企业线索",num:overview.total,url:directory,Icon:Building2},
  {label:"地图点位",num:overview.points,url:atlas+"points",Icon:MapPinned},
  {label:"珠海企业",num:overview.zhuhai,url:directory+"?province=广东&city=珠海",Icon:MapPin},
  {label:"案例与方法",num:con.catalog.cases.length+con.catalog.assets.filter(a=>a.kind==="visit_method").length,url:atlas+"methods",Icon:BookOpen}];
 const first=directory+"?province=广东&city=珠海";
 const updates=con.catalog.assets.filter(a=>a.kind==="field_update");
 return <>
 <section className="hero"><div className="hero-image"/><div className="herocopy"><div className="hero-kicker"><CalendarDays size={14}/>{today}</div><h1>找下一家要拜访的企业</h1><form className="client-search" role="search" onSubmit={e=>{e.preventDefault();navigate(directory+(query.trim()?"?q="+encodeURIComponent(query.trim()):""))}}><Search size={19}/><input value={query} onChange={e=>Q(e.target.value)} aria-label="搜索目标企业" placeholder="输入企业名称、城市或行业"/><button>找客户</button></form><div className="hero-links"><a href={first}>查看珠海企业 <ChevronRight size={13}/></a><a href={atlas+"points"}>查看点位地图 <ChevronRight size={13}/></a></div></div></section>
 <div className="stats">{counts.map(({label,num,url,Icon})=><a href={url} key={label} className="stat"><div><Icon size={16}/><span>{label}</span></div><b>{num.toLocaleString("en-US")}</b></a>)}</div>
 <div className="homecols"><Section title="珠海企业" action={<a className="textlink" href={first}>查看名录</a>}><div className="panel">{overview.first.map(c=><a key={c.id} className="listrow" href={atlas+"company/"+c.id}><span className="orgicon"><Building2 size={17}/></span><span className="rowbody"><b>{c.name}</b><small>{c.sub}</small></span></a>)}</div></Section>
 <UpcomingTrip con={con}/></div>
 <Section title="实战工具" action={<a className="textlink" href="/#visit-kit">打开陌拜手册</a>}><ToolCards go={go}/></Section>
 <a className="home-reading" href="/#field-library"><img src="/fielddesk/arrival.webp" loading="lazy" alt="AI 情景配图：工程师在厂区接待处说明来意"/><div><h2>FDE 实战资料库</h2><p>查公众号、文章、视频和 GitHub 仓库，把有用的资料带去见客户。</p></div><ChevronRight size={18}/></a>
 <Section title="精选落地案例" action={<NavLink tab="opportunities" view="cases" go={go} cls="textlink">查看全部案例</NavLink>}><div className="casegrid">{[...con.catalog.cases].sort((a,b)=>Number(b.documentedFde)-Number(a.documentedFde)).slice(0,3).map(c=><CaseRow key={c.id} entry={c} go={go}/>)}</div></Section>
 {updates.length>0&&<Section title="实盘动态" action={<NavLink tab="learn" view="field_update" go={go} cls="textlink">查看全部</NavLink>}><div className="panel">{updates.slice(0,2).map(a=><NavLink key={a.id} tab="learn" view="field_update" id={a.id} go={go} cls="listrow"><Layers3 size={16}/><span className="rowbody"><b>{a.title}</b></span></NavLink>)}</div></Section>}
 </>;
}
