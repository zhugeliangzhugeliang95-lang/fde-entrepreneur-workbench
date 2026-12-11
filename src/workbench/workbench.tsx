"use client";
import {useEffect,useRef,useState} from "react";
import {BookOpen,BriefcaseBusiness,ChevronRight,Command,Compass,FolderOpen,GitFork,LayoutDashboard,MapPin,Search,UserRound,Wrench,X} from "lucide-react";
import {codes,useIndex} from "@/atlas/catalog";
import meta from "@/lib/atlas/meta.json";
import Workspace from "@/atlas/workspace";
import {SectionNav} from "./sections";
import {deskHref,deskRoute,href,fieldSection,fieldUrl,navigate,type Go} from "@/lib/navigate";
import {levelName} from "@/lib/model";
import {useConnection} from "./data";
import {Mark,NavLink} from "./shared";
import {Home,toolCards} from "./home";
import {Knowledge,Opportunities} from "./library";
import {FieldResources} from "./fielddesk/resources";
import {VisitRecap} from "./fielddesk/recap";
import {VisitKit} from "./fielddesk/visit-kit";
import {formatNames,resourceText} from "@/lib/field-resources";
import {Tools} from "./tools";
import {Account} from "./account";
const nav=[{key:"home",desk:"工作台首页",mob:"首页",Icon:LayoutDashboard},{key:"opportunities",desk:"找客户",mob:"找客户",Icon:Compass},{key:"tools",desk:"实战工具",mob:"工具",Icon:Wrench},{key:"learn",desk:"学习资料库",mob:"学习",Icon:BookOpen},{key:"me",desk:"我的",mob:"我的",Icon:UserRound}];
function getRoute(){
 const p=new URLSearchParams(location.search), field=location.hash.slice(1);
 const desk=deskRoute(field);if(desk)return desk;
 const area=fieldSection(field);
 if(area)return {tab:area,view:field.split(/[/?]/)[0],id:"",field:true};
 let tab=p.get("tab")||"home";if(!nav.some(n=>n.key===tab))tab="home";
 return {tab,view:p.get("view")||"",id:p.get("id")||"",field:false};
}
export function Workbench({initialField=""}:{initialField?:string}){
 const con=useConnection(),[route,R]=useState({tab:initialField?"opportunities":"home",view:initialField,id:"",field:!!initialField}),[search,S]=useState(false),[q,Q]=useState("");
 const dialog=useRef<HTMLDialogElement>(null),searchButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  const update=()=>{
    let r=getRoute();
    if(!location.hash&&r.tab==="learn"&&(r.view==="intel"||r.view==="fieldkit")){
      const params=new URLSearchParams(location.search);params.delete("tab");params.delete("view");history.replaceState(history.state,"",deskHref(r.view,params));r=getRoute();
    } else if(location.pathname.replace(/\/$/,"")==="/yuefang"){
      history.replaceState(history.state,"",fieldUrl(fieldSection(location.hash)?location.hash:"directory"));r=getRoute();
    } else if(!r.field && ((r.tab==="opportunities"&&r.view!=="orders") || (r.tab==="learn"&&(!r.view||r.view==="visit_method")))){
      history.replaceState(history.state,"",href(r.tab,r.view,r.id));r=getRoute();
    }
    R(r);S(false);Q("");
  };
  const link=(e:MouseEvent)=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   const el=e.target instanceof Element?e.target.closest<HTMLAnchorElement>("a[href]"):null;
   if(!el||el.hasAttribute("download")||(el.target&&el.target!=="_self"&&el.target!=="_top"))return;
   const raw=el.getAttribute("href")||"",u=new URL(el.href);
   if(raw.startsWith("#")||u.origin!==location.origin||u.pathname!=="/"||(!u.search&&!u.hash&&raw!=="/"))return;
   e.preventDefault();navigate(u.pathname+u.search+u.hash);if(!u.hash||!document.querySelector("dialog[open]"))window.scrollTo(0,0);
  };
  const key=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"&&!document.querySelector(".sheet[open]")){e.preventDefault();S(v=>!v)}};
  update();for(const event of ["popstate","hashchange","workbench:navigate"])window.addEventListener(event,update);
  document.addEventListener("click",link);window.addEventListener("keydown",key);
  return()=>{for(const event of ["popstate","hashchange","workbench:navigate"])window.removeEventListener(event,update);document.removeEventListener("click",link);window.removeEventListener("keydown",key)};
 },[]);
 useEffect(()=>{if(search)dialog.current?.showModal();else if(dialog.current?.open)dialog.current.close()},[search]);
 const go:Go=(tab,view,id)=>{navigate(href(tab,view,id));window.scrollTo({top:0,behavior:"instant"})};
 const current=nav.find(n=>n.key===route.tab)||nav[0];
 useEffect(()=>{document.title=current.desk+" · FDE 创业者工作台"},[current.desk]);
 const term=q.trim().toLowerCase();
 const companies=useIndex(search&&term?codes(meta):"");
 const clients=term?companies.rows.filter(c=>[c.n,c.v,c.c,c.i,...(c.aliases||[]),...c.t].join(" ").toLowerCase().includes(term)).slice(0,12).map(c=>({label:c.n,sub:[c.v,c.c,c.i].filter(Boolean).join(" · "),tab:"opportunities",view:"clients",id:c.id})):[];
 const all=[...con.references.map(r=>({label:r.title,sub:formatNames[r.type]+" · "+r.publisher,tab:"learn",view:"intel",id:r.id,searchText:resourceText(r)})),...toolCards.map(t=>({label:t.name,sub:t.desc,tab:"tools",view:t.key,id:""})),...con.catalog.cases.map(c=>({label:c.title,sub:c.industry,tab:"opportunities",view:"cases",id:c.id})),...con.catalog.assets.map(a=>({label:a.title,sub:a.tags.join(" · "),tab:a.kind==="github"?"tools":"learn",view:a.kind,id:a.id}))];
 const found=q.trim()?[...clients,...all.filter(a=>("searchText" in a?String(a.searchText):a.label+a.sub).toLowerCase().includes(q.trim().toLowerCase()))].slice(0,30):[];
 const profile=con.profile?.display_name||con.email.split("@")[0]||"访客";
 return <div className="shell"><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus()}}>跳到内容</a><aside className="sidebar">
 <NavLink tab="home" go={go} cls="brand"><Mark/><span><b>FDE<span className="slash"> / </span>WORKBENCH</b><small>创业者工作台</small></span></NavLink>
 <div className="navcaption">工作空间</div><nav className="sidenav" aria-label="主导航">{nav.map(({key,desk,Icon})=><NavLink key={key} tab={key} go={go} cls={route.tab===key?"navitem active":"navitem"}><Icon size={19}/>{desk}</NavLink>)}</nav>
 <div className="navcaption quickcaption">快捷访问</div><div className="shortcuts"><a href="/#trip"><MapPin size={17}/>走访行程</a><a href="/#mine"><FolderOpen size={17}/>客户跟进</a><NavLink tab="opportunities" view="orders" go={go}><BriefcaseBusiness size={17}/>项目接单大厅</NavLink><NavLink tab="tools" view="github" go={go}><GitFork size={17}/>GitHub 方案库</NavLink><NavLink tab="learn" view="intel" go={go}><BookOpen size={17}/>FDE 实战资料</NavLink></div>
 <NavLink tab="me" go={go} cls="identity"><span className="avatar"><UserRound size={18}/></span><span><b>{profile}</b><small>{con.profile?levelName[con.profile.access_level]:"登录工作台"}</small></span><ChevronRight size={15}/></NavLink></aside>
 <div className="shellcontent"><header className="topbar"><div className="crumb"><FolderOpen size={16}/><span>工作空间</span><i>/</i><b>{current.desk}</b></div><span className="mobile-brand"><Mark/>{current.desk}</span><div className="top-actions"><button className="search-trigger" aria-label="全站搜索" ref={searchButton} onClick={()=>S(true)}><Search size={16}/><span>搜索工作台</span><kbd>⌘ K</kbd></button><NavLink tab="me" go={go} cls="mini-avatar"><UserRound size={17}/><span className="sr-only">我的账户</span></NavLink></div></header>
 <main id="main" className="content" tabIndex={-1}>{["opportunities","learn","me"].includes(route.tab)&&<SectionNav area={route.tab} active={route.tab==="me"?(route.field?"mine":route.view==="recap"?"recap":"account"):route.tab==="learn"?(route.field?"methods":["intel","fieldkit"].includes(route.view)?route.view:"resources"):["points","trip","orders"].includes(route.view)?route.view:"directory"}/>}
 {route.field?<div className="field-workspace"><Workspace meta={meta}/></div>:<div key={route.tab+":"+route.view+":"+route.id}>{route.tab==="home"?<Home con={con} go={go}/>:route.tab==="opportunities"?<Opportunities con={con} go={go} {...route}/>:route.tab==="tools"?<Tools con={con} go={go} {...route}/>:route.tab==="learn"&&route.view==="intel"?<FieldResources resources={con.references} id={route.id} owner={con.userId}/>:route.tab==="learn"&&route.view==="fieldkit"?<VisitKit resources={con.references} id={route.id} owner={con.userId}/>:route.tab==="learn"?<Knowledge con={con} go={go} {...route}/>:route.tab==="me"&&route.view==="recap"?<VisitRecap id={route.id} con={con}/>:<Account con={con}/>}</div>}</main></div>
 <nav className="bottomnav" aria-label="移动端导航">{nav.map(({key,mob,Icon})=><NavLink key={key} tab={key} go={go} cls={route.tab===key?"on":""}><Icon size={20}/><span>{mob}</span></NavLink>)}</nav>
 <dialog className="search-dialog" ref={dialog} onCancel={()=>S(false)} onClose={()=>{S(false);searchButton.current?.focus()}} onClick={e=>{if(e.target===dialog.current)S(false)}}><div className="dialoginner"><h2>搜索工作台</h2><div className="dialog-input"><Search size={18}/><input autoFocus placeholder="输入企业名称、地区、案例或工具" aria-label="搜索关键词" value={q} onChange={e=>Q(e.target.value)}/><button onClick={()=>S(false)} aria-label="关闭搜索"><X size={18}/></button></div>{q?<div className="found"><a className="textlink" href={"/#directory?q="+encodeURIComponent(q)}>查看全部企业匹配</a>{found.length?found.map(item=><button key={item.view+":"+item.id} onClick={()=>go(item.tab,item.view,item.id)}><b>{item.label}</b><small>{item.sub}</small></button>):<p>{!companies.data&&!companies.error?"正在检索全国企业名录…":companies.error?"企业索引暂时无法读取，可打开企业名录重试。":"没有找到匹配的内容。"}</p>}</div>:<div className="suggest"><span>快速打开</span>{[["全国企业名录","opportunities","clients"],["珠海首批走访","opportunities","zhuhai"],["项目报价计算器","tools","quote"],["企业陌拜手册","learn","fieldkit"]].map(([a,b,c])=><button key={c} onClick={()=>go(b,c)}>{a}</button>)}</div>}</div></dialog>
 </div>;
}
