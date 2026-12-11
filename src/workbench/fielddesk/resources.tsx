"use client";
import {useEffect,useState} from "react";
import {ArrowUpRight,Bookmark,BookOpen,ChevronRight,FileText,GitFork,ListChecks,MessagesSquare,Play,Search,SlidersHorizontal} from "lucide-react";
import {formatNames,resourceText,topics,type Format,type Resource} from "@/lib/field-resources";
import {deskHref,href} from "@/lib/navigate";
import {validatePublicId} from "@/lib/atlas/itinerary";
import {shelfKey,useFieldList} from "./local-list";
const icons = {wechat:MessagesSquare,article:FileText,video:Play,github:GitFork};
const pageSize = 12;
type Filters={format:string;topic:string;q:string;saved:boolean};
const clean:Filters={format:"",topic:"",q:"",saved:false};
function readFilters():Filters {
  const url=new URLSearchParams(location.hash.split("?")[1]);
  const format=url.get("format")||"", topic=url.get("topic")||"";
  return {format:Object.hasOwn(formatNames,format)?format:"",topic:topics.includes(topic)?topic:"",q:(url.get("q")||"").slice(0,180),saved:url.get("saved")==="1"};
}
function cardSource(row:Resource) {
  if(row.type==="wechat")return row.id==="we-frontline"?"查看关注入口":"查看代表作";
  return {video:"观看视频",github:"打开 GitHub",article:"阅读原文"}[row.type];
}
export function FieldResources({owner,id,resources}:{owner:string;id:string;resources:Resource[]}){
  const [client,setClient]=useState(""),[focusId,setFocusId]=useState(id);
  const shelf=useFieldList(shelfKey(owner));
  const [filter,setFilter]=useState<Filters>(clean);
  const [n,show]=useState(pageSize),[message,announce]=useState("");
  useEffect(()=>{
    const sync=()=>{const params=new URLSearchParams(location.hash.split("?")[1]),clientId=params.get("client");setClient(validatePublicId(clientId)?clientId:"");setFocusId(params.get("id")||"");setFilter(readFilters());show(pageSize)};
    sync();window.addEventListener("hashchange",sync);window.addEventListener("popstate",sync);window.addEventListener("workbench:navigate",sync);
    return ()=>{window.removeEventListener("hashchange",sync);window.removeEventListener("popstate",sync);window.removeEventListener("workbench:navigate",sync)};
  },[]);
  function change(changes:Partial<Filters>){
    const next={...filter,...changes};
    setFilter(next);setFocusId("");show(pageSize);
    const params=new URLSearchParams(location.hash.split("?")[1]);
    for(const [key,v] of Object.entries(next)){
      if(v)params.set(key,v===true?"1":String(v));else params.delete(key);
    }
    params.delete("id");
    history.replaceState(history.state,"",deskHref("intel",params));
  }
  const pinned=resources.find(r=>r.id===focusId);
  const words=filter.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list=resources.filter(r=>(!filter.format||r.type===filter.format)&&(!filter.topic||r.topic===filter.topic)&&(!filter.saved||shelf.values.includes(r.id))&&words.every(w=>resourceText(r).includes(w)));
  function card(row:Resource){
    const Icon=icons[row.type], saved=shelf.values.includes(row.id);
    return <article className="source-row" key={row.id} id={"reading-"+row.id}>
      <span className={"format-icon "+row.type}><Icon size={19}/></span>
      <div className="source-copy"><div className="source-meta"><span>{formatNames[row.type]}</span><span>{row.publisher}</span><span>{row.language}</span></div>
        <h3><a href={row.url} target="_blank" rel="noreferrer">{row.title}</a></h3>
        <p>{row.takeaway}</p>
        {row.keyword&&<p className="wx-search">微信内搜 · {row.keyword}</p>}
        <div className="source-links"><small>{row.topic} · {row.access}</small><a href={row.url} target="_blank" rel="noreferrer">{cardSource(row)}<ArrowUpRight size={14}/></a>
          {row.originalUrl&&row.originalUrl!==row.url&&<a href={row.originalUrl} target="_blank" rel="noreferrer">微信原文<ArrowUpRight size={14}/></a>}
          {row.guideId&&<a href={href("tools","github",row.guideId)}>站内部署指南<ChevronRight size={14}/></a>}</div>
      </div><button type="button" className="bookmark-action" aria-label={(saved?"取消收藏":"收藏")+" "+row.title} aria-pressed={saved} onClick={()=>{if(!shelf.toggle(row.id))announce("浏览器暂时无法保存收藏。")}}><Bookmark size={18} fill={saved?"currentColor":"none"}/></button>
    </article>;
  }
  const formats=Object.entries(formatNames) as [Format,string][];
  return <div className="fielddesk">
    <div className="desk-lead"><div><h1>FDE 实战资料库</h1><p>读一线工程师的记录，找能用在下一次拜访和试点里的做法。</p></div><a className="desk-cta" href={href("learn","fieldkit",client)}><ListChecks size={16}/>{client?"返回企业拜访清单":"打开陌拜手册"}</a></div>
    <div className="desk-feature"><img src="/fielddesk/workorder.webp" alt="AI 情景配图：工程师与经办人一起核对工单"/><div><BookOpen size={20}/><h2>去现场，先看一笔真实业务</h2><p>请经办人还原最近一次返工，把输入、交接人和异常带回试点。</p><a href={href("learn","fieldkit",client)}>选取现场问题 <ChevronRight size={15}/></a></div></div>
    {pinned&&!filter.q&&!filter.format&&!filter.topic&&!filter.saved&&<section aria-label="搜索定位到的资料"><h2 className="group-title">搜索定位</h2>{card(pinned)}</section>}
    <div className="source-controls"><label className="desk-search"><Search size={18}/><input aria-label="检索实战资料" type="search" maxLength={180} value={filter.q} placeholder="搜公众号、作者、视频、仓库或业务问题" onChange={e=>change({q:e.target.value})}/></label>
      <label className="topic-filter"><SlidersHorizontal size={15}/><select aria-label="按实战主题筛选" value={filter.topic} onChange={e=>change({topic:e.target.value})}><option value="">全部主题</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label>
    </div>
    <div className="source-tabs" aria-label="资料形式"><button aria-pressed={!filter.format} onClick={()=>change({format:""})}>全部</button>{formats.map(([type,name])=><button key={type} aria-pressed={filter.format===type} onClick={()=>change({format:type})}>{name}<small>{resources.filter(r=>r.type===type).length}</small></button>)}<button className="saved-filter" aria-pressed={filter.saved} onClick={()=>change({saved:!filter.saved})}><Bookmark size={14}/>我的收藏</button></div>
    <div className="desk-results"><span role="status">{list.length} 条{filter.saved?"本机收藏":"资料"}</span>{(filter.q||filter.topic||filter.format||filter.saved)&&<button onClick={()=>change(clean)}>重置筛选</button>}</div>
    <div className="source-list">{list.slice(0,n).filter(r=>r!==pinned||!!(filter.q||filter.format||filter.topic||filter.saved)).map(card)}</div>
    {!list.length&&<div className="desk-empty"><p>{filter.saved?"点资料右侧的书签，即可在此处找回，再带入拜访清单。":"没有匹配资料，可换个词或清除筛选条件。"}</p><button onClick={()=>change(clean)}>浏览全部资料</button></div>}
    {n<list.length&&<button className="desk-more" onClick={()=>show(n+pageSize)}>再看 {Math.min(pageSize,list.length-n)} 条</button>}
    <p className="desk-foot">收藏保存在当前浏览器。公众号卡片列出代表作、可访问出处及微信内检索词。</p><span role="status">{message}</span>
  </div>;
}
