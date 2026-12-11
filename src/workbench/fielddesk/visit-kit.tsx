"use client";
import {useState} from "react";
import {ArrowDownToLine,ArrowUpRight,Bookmark,BookOpen,Check,Clipboard,ClipboardList,MapPin} from "lucide-react";
import {useEntries} from "@/atlas/catalog";
import {validatePublicId} from "@/lib/atlas/itinerary";
import {copyText} from "@/lib/atlas/helpers";
import type {Resource} from "@/lib/field-resources";
import {deskHref,fieldUrl} from "@/lib/navigate";
import {methodSources,scenarios,stages} from "./playbook";
import {shelfKey,useFieldList} from "./local-list";
const allMoves=stages.flatMap(stage=>stage.moves);
export function VisitKit({owner,id,resources}:{owner:string;id:string;resources:Resource[]}){
  const companyId=validatePublicId(id)?id:"";
  const readingUrl=deskHref("intel",new URLSearchParams(companyId?{client:companyId}:undefined));
  const archive=useEntries(companyId?[companyId]:[]);
  const entry=archive.data?.[companyId];
  const shelf=useFieldList(shelfKey(owner));
  const kit=useFieldList("fde.visit-kit.v1."+(owner||"guest")+"."+(companyId||"general"));
  const [section,setSection]=useState(stages[0].id);
  const [notice,setNotice]=useState("");
  const stage=stages.find(x=>x.id===section)||stages[0];
  const scenario=scenarios.find(s=>kit.values.includes("scenario:"+s.id));
  const questions=allMoves.filter(m=>kit.values.includes(m.id));
  const attached=resources.filter(r=>kit.values.includes("ref:"+r.id));
  const available=resources.filter(r=>shelf.values.includes(r.id)||kit.values.includes("ref:"+r.id));
  const [showRefs,setShowRefs]=useState(false);
  const readyToExport=!!(questions.length||attached.length||scenario)&&(!companyId||!!entry);
  const name=entry?.card.n || "通用拜访";
  function saved(ok:boolean){setNotice(ok?"已保存在本机。":"当前浏览器无法保存，请检查存储权限。")}
  function buildBrief(){
    const lines=[name+" · 拜访清单"];
    if(entry)lines.push([entry.card.v,entry.card.c,entry.card.i].filter(Boolean).join(" · "));
    if(entry?.visitBrief?.focus)lines.push("档案里的业务线索："+entry.visitBrief.focus);
    if(entry?.visitBrief?.question)lines.push("档案里的建议提问："+entry.visitBrief.question);
    if(scenario)lines.push("","场景："+scenario.name,scenario.ask,"准备样本："+scenario.sample,"建议观察："+scenario.metric);
    for(const step of stages){
      const chosen=step.moves.filter(m=>kit.values.includes(m.id));
      if(chosen.length)lines.push("",step.name,...chosen.map(m=>"□ "+m.title+"\n  可以这样问："+m.say+"\n  建议带回："+m.bring));
    }
    if(attached.length)lines.push("","参考资料",...attached.map(r=>"• "+r.title+"（"+r.publisher+"）\n  "+r.url));
    lines.push("","访后填写","已确认的事实：","待验证的假设：","双方同意的下一步、负责人和日期：");
    return lines.join("\n");
  }
  async function copy(){
    try{await copyText(buildBrief());setNotice("拜访清单已复制。")}
    catch{setNotice("当前环境无法复制，可下载文本。")}
  }
  function download(){
    const link=document.createElement("a"),url=URL.createObjectURL(new Blob(["\uFEFF",buildBrief()],{type:"text/plain;charset=utf-8"}));
    link.href=url;link.download=name.replace(/[\\/:*?"<>|]/g,"")+"-拜访清单.txt";
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("拜访清单已导出。");
  }
  return <div className="fielddesk"><div className="desk-lead"><div><h1>企业陌拜手册</h1><p>从接待台到试点验收，选出这次拜访要问的问题和要带回的材料。</p></div><a className="desk-cta" href={readingUrl}><BookOpen size={16}/>查参考资料</a></div>
    {companyId&&<div className="kit-client"><MapPin size={17}/><div><small>本次拜访</small><b>{entry?.card.n||(archive.error?"企业资料暂时无法读取":"正在读取企业档案…")}</b>
    {entry?.visitBrief?.question&&<p>{entry.visitBrief.question}</p>}</div>{archive.error&&<button type="button" onClick={archive.retry}>重试</button>}<a href={fieldUrl("company/"+companyId)}>企业档案 →</a></div>}
    <button className="kit-jump" type="button" onClick={()=>document.getElementById("visit-packet")?.scrollIntoView({block:"start"})}>查看本次清单 · {questions.length} 个问题 ↓</button>
    <div className="kit-grid"><section className="kit-lessons" aria-label="按拜访阶段阅读">
      <div className="kit-stages">{stages.map(s=><button type="button" key={s.id} aria-pressed={stage.id===s.id} onClick={()=>setSection(s.id)}>{s.name}</button>)}</div>
      <figure><img src={"/fielddesk/"+stage.image+".webp"} alt={stage.alt}/><figcaption>AI 生成的走访情景示意</figcaption></figure>
      <h2>{stage.heading}</h2>
      {stage.moves.map(m=><article className="move" key={m.id}><div className="move-heading"><h3>{m.title}</h3><button type="button" aria-pressed={kit.values.includes(m.id)} onClick={()=>saved(kit.toggle(m.id))}>{kit.values.includes(m.id)?<Check size={15}/>:<ClipboardList size={15}/>}{kit.values.includes(m.id)?"已加入":"加到清单"}</button></div><p>{m.action}</p><blockquote>{m.say}</blockquote><p className="bring"><strong>带回</strong>{m.bring}</p></article>)}
      <div className="stage-sources"><h3>本节方法来源</h3><p>上述话术按国内企业拜访场景编写。可展开原文对照访谈与试点方法。</p>{stage.sources.map(key=><a key={key} href={methodSources[key].url} target="_blank" rel="noreferrer">{methodSources[key].name}<ArrowUpRight size={14}/></a>)}</div>
    </section>
    <aside className="kit-page" id="visit-packet"><header><ClipboardList size={20}/><h2>本次拜访清单</h2></header>
      <label className="kit-select">客户场景<select value={scenario?.id||""} onChange={e=>{const next=e.target.value;saved(kit.update(items=>[...items.filter(i=>!i.startsWith("scenario:")),...(next?["scenario:"+next]:[])]))}}><option value="">选择场景</option>{scenarios.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      {scenario&&<div className="scenario-sample"><strong>现场第一问</strong><p>{scenario.ask}</p><strong>准备样本</strong><p>{scenario.sample}</p><strong>观察指标</strong><p>{scenario.metric}</p></div>}
      <h3>已选问题 <small>{questions.length}</small></h3>
      {questions.length?<ul>{questions.map(m=><li key={m.id}><span>{m.title}</span><button type="button" aria-label={"移除 "+m.title} onClick={()=>saved(kit.toggle(m.id))}>移除</button></li>)}</ul>:<p className="desk-note">从三个阶段选择问题，它们会按走访顺序排列。</p>}
      <button className="ref-picker" type="button" aria-expanded={showRefs} onClick={()=>setShowRefs(!showRefs)}><Bookmark size={16}/>从收藏附上资料 <small>{attached.length}</small></button>
      {showRefs&&<div className="kit-references">{available.length?available.map(r=><label key={r.id}><input type="checkbox" checked={kit.values.includes("ref:"+r.id)} onChange={()=>saved(kit.toggle("ref:"+r.id))}/><span>{r.title}</span></label>):<p className="desk-note">在资料库点书签后，回到这里即可选择。</p>}<a href={readingUrl}>打开资料库 →</a></div>}
      {readyToExport&&<details className="brief-preview"><summary>预览完整清单</summary><pre>{buildBrief()}</pre></details>}
      <a className="fieldkit-entry" href={deskHref("recap",new URLSearchParams(companyId?{id:companyId}:undefined))}>拜访结束，记下这次复盘 <ArrowUpRight size={15}/></a>
      <div className="kit-export"><button type="button" className="desk-cta" disabled={!readyToExport} onClick={copy}><Clipboard size={16}/>复制清单</button><button type="button" disabled={!readyToExport} onClick={download}><ArrowDownToLine size={16}/>下载文本</button></div>
      <p className="desk-note">{companyId?"这份清单按企业保存在当前浏览器。":"当前为通用清单。从企业档案进入，可为每家企业单独准备。"}</p><p className="desk-status" role="status">{notice}</p>
    </aside></div></div>;
}
