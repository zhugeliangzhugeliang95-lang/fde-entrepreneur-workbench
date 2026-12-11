"use client";
import { useEffect,useRef,useState } from "react";
import { ArrowDownToLine,Check,Copy,GitFork,LockKeyhole,MapPin,ScanLine,Calculator,BookOpen } from "lucide-react";
import type {Go} from "@/lib/navigate";
import {departments,industries,money,type Case} from "@/lib/model";
import {modules,calculate,type QuoteInput} from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { authedFetch,type Connection } from "./data";
import { useEntries } from "@/atlas/catalog";
import { Chips,Heading,Knowledge } from "./library";
import { CaseRow,Md,NavLink } from "./shared";
import { ToolCards } from "./home";
const headers:Record<string,string>={diagnosis:"企业 AI 诊断器",quote:"项目报价计算器",visit:"企业陌拜助手",github:"GitHub 开源方案"};
export function Tools({con,view,id,go}:{con:Connection;view:string;id:string;go:Go}){
 const entry=useEntries(id&&view!=="github"?[id]:[]).data?.[id];
 if(!headers[view])return <><Heading title="实战工具箱" desc="准备企业拜访，拆解改造方案，估算交付成本。"/><ToolCards go={go}/><NavLink tab="tools" view="github" go={go} cls="github-entry"><GitFork/><div><h3>GitHub 开源解决方案库</h3><p>查找开源项目、使用场景与部署说明</p></div></NavLink></>;
 if(view==="github")return <Knowledge github con={con} view="github" id={id} go={go}/>;
 return <><Heading title={headers[view]} desc={view==="quote"?"用可调整的成本假设，算出一份可解释的初步报价。":view==="visit"?"从目标企业的业务出发，列出待核实事项和走访问题。":"输入企业的实际问题，查看相近案例和可验证的试点路径。"} />
 {entry&&<div className="client-context"><MapPin size={16}/><span>当前客户</span><b>{entry.card.n}</b><a href={"/#company/"+id}>企业档案 →</a></div>}
 {view==="visit"&&<a className="fieldkit-entry" href={"/#visit-kit"+(id?"?id="+encodeURIComponent(id):"")}><BookOpen size={16}/>查看陌拜话术与现场清单 →</a>}
 <Chips items={Object.entries(headers)} active={view} onChange={v=>go("tools",v,v==="github"?"":id)}/>{view==="quote"?<Quotation con={con} go={go} leadId={entry?.card.id} company={entry?.card.n}/>:<Advisor key={view} con={con} go={go} visit={view==="visit"} leadId={id}/>}</>;
}
function useCopy(){const [copied,C]=useState(false);return {copied,copy:async(text:string)=>{try{await navigator.clipboard.writeText(text);C(true);setTimeout(()=>C(false),1600)}catch{const blob=new Blob([text],{type:"text/plain;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="工作台记录.txt";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}}}}
function Quotation({con,go,leadId,company}:{con:Connection;go:Go;leadId?:string;company?:string}){
 const [input,F]=useState<QuoteInput>({selected:["knowledge","training"],extra:2,rate:1800,months:3,difficulty:1.3}),[msg,M]=useState(""),[busy,B]=useState(false);const cp=useCopy();const rid=useRef("");
 function change(x:Partial<QuoteInput>){F({...input,...x});M("");rid.current="";}
 let value:ReturnType<typeof calculate>|undefined;try{value=calculate(input)}catch{}
 async function save(){if(!value||busy)return;if(!con.userId){go("me");return}B(true);M("");try{rid.current=rid.current||crypto.randomUUID();const r=await authedFetch(con,"/api/quotation",{...input,companyId:leadId,company,requestId:rid.current});const x=await r.json();M(r.ok?(x.saved?"已保存到我的工具记录。":"计算成功，记录暂未写入。"):x.error||"保存失败")}catch{M("保存失败，请检查登录与网络。")}finally{B(false)}}
 return <div className="twoform"><div className="panel formbox"><h2><Calculator size={20}/>报价参数</h2><fieldset><legend>开发模块</legend><div className="modulegrid">{modules.map(m=><label className={"checktile "+(input.selected.includes(m.id)?"chosen":"")} key={m.id}><input type="checkbox" checked={input.selected.includes(m.id)} onChange={()=>change({selected:input.selected.includes(m.id)?input.selected.filter(k=>k!==m.id):[...input.selected,m.id]})}/><span>{m.name}<small>{m.days} 基础人天</small></span></label>)}</div></fieldset>
 <div className="fields"><label>实施难度<select value={input.difficulty} onChange={e=>change({difficulty:+e.target.value})}><option value="1">标准 · ×1.0</option><option value="1.3">中等 · ×1.3</option><option value="1.6">复杂 · ×1.6</option></select></label>{([["extra","额外实施人天",0,365],["rate","人天单价（元）",100,50000],["months","运维周期（月）",0,36]] as const).map(([key,label,min,max])=><label key={key}>{label}<input type="number" min={min} max={max} value={Number.isNaN(input[key])?"":input[key]} onChange={e=>change({[key]:e.target.value===""?NaN:e.target.valueAsNumber})}/></label>)}</div></div>
 <aside className="panel formbox quote-result"><span className="tag warm">报价估算</span><h2>项目预算区间</h2>{value?<><strong>{money(value.low)} <em>至</em> {money(value.high)}</strong><dl>{[["预计实施",value.days+" 人天"],["开发实施费",money(value.build)],["运维支持费",money(value.maintenance)],["上限预留","20%"]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p>实施人天按难度向上取整。每月运维按实施费的 2.5% 估算，区间不含硬件、模型用量与税费。</p><div className="actions"><Button onClick={save} disabled={busy}>{con.userId?"保存报价":"登录后保存"}</Button><Button variant="outline" onClick={()=>cp.copy((company?company+" · ":"")+"项目报价估算\n"+input.selected.map(k=>modules.find(m=>m.id===k)?.name).join("、")+"\n预计："+value.days+" 人天\n实施费："+money(value.build)+"\n运维："+money(value.maintenance)+"\n预算："+money(value.low)+"–"+money(value.high))}>{cp.copied?<Check size={15}/>:<Copy size={15}/>}复制</Button></div></>:<p>请至少选择一个模块，并检查各项数值。</p>}<p role="status">{msg}</p></aside></div>;
}
function rank(c:Case,industry:string,dept:string,pain:string){const t=[c.title,c.pain,c.industry,c.department,...c.tech].join(" ");const words=pain.match(/[\u3400-\u9fff]{2,}|[a-zA-Z0-9]+/g)||[];let n=0;for(const w of words)for(let i=0;i<w.length-1;i++){if(t.includes(w.slice(i,i+2)))n++;}return n+(c.industry===industry?8:0)+(c.department===dept?4:0);}
function Advisor({con,go,visit,leadId}:{con:Connection;go:Go;visit:boolean;leadId:string}){
 const [industry,I]=useState(industries[0]),[dept,D]=useState(departments[0]),[size,Z]=useState("20–99 人"),[pain,P]=useState(""),[company,C]=useState(""),[mode,T]=useState("match"),[result,R]=useState(""),[matches,A]=useState<Case[]>([]),[busy,B]=useState(false),[msg,M]=useState("");
 const lead=useEntries(leadId?[leadId]:[]).data?.[leadId];
 useEffect(()=>{if(!lead)return;C(prev=>prev||lead.card.n);P(prev=>prev||[lead.visitBrief?.focus||lead.profile,lead.visitBrief?.question||lead.question||"请带我看最近一笔业务，哪一步需要重复录入或等人确认？"].filter(Boolean).join("\n"));if(lead.card.i&&industries.includes(lead.card.i))I(lead.card.i)},[lead]);
 const cp=useCopy(), abort=useRef<AbortController|null>(null);useEffect(()=>()=>abort.current?.abort(),[]);
 const paid=!!con.profile&&con.profile.access_level!=="free";
 async function run(e:React.FormEvent){e.preventDefault();if(busy||!pain.trim()||(visit&&!company.trim()))return;M("");R("");A([]);
  if(mode==="match"){
   const list=con.catalog.cases.map(c=>({c,v:rank(c,industry,dept,pain)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,2).map(x=>x.c);A(list);const first=list[0];
   const question=first?.question||"能带我还原最近一次遇到这个问题的完整经过吗？";
   const materials=first?.deliverable||"一份已脱敏的输入样本、一份人工确认的正确输出，以及一条异常记录";
   const header=visit?"## "+company+" · 拜访准备":"## "+(company?company+" · ":"")+dept+" · 试点草案";
   R(header+"\n\n**现场已知**　"+industry+" / "+size+" / "+dept+"。你提供的问题："+pain+"\n\n"+(visit?"### 背调与破冰\n核实目标企业的产品、客户类型和实际使用的系统。第一次见面可问：“"+question+"”\n\n### 30 分钟访谈\n1. 前 5 分钟，确认经办人和这次想解决的问题。\n2. 接下来 15 分钟，请对方用一笔最近的业务重演操作，记录交接人、等待与异常。\n3. 最后 10 分钟，确认试点边界、下次时间与负责人。":"### 技术路径\n1. 采集一批经授权的脱敏样本，标注输入字段与期望结果。\n2. 将可确定的规则交给程序；有歧义的输出交由经办人审核。\n3. 用同一批样本复跑原流程和试点，记录每单耗时、差异与人工退回原因。")+"\n\n### 本次应带回\n"+materials+(first?"\n\n**可借鉴的案例**　"+first.title+"。其结果来自参考资料，试点成效需要用本企业样本验证。":"\n\n资料库中暂无高相关案例，请先核实业务流程。"));return;
  }
  if(!paid||!con.ai)return;B(true);abort.current=new AbortController();
  try{const session=await con.db?.auth.getSession();const res=await fetch(visit?"/api/visit":"/api/diagnosis",{method:"POST",headers:{Authorization:"Bearer "+(session?.data.session?.access_token||""),"Content-Type":"application/json"},body:JSON.stringify({industry,department:dept,size,pain,company,companyId:lead?.card.n===company?leadId:undefined,requestId:crypto.randomUUID()}),signal:abort.current.signal});
   if(!res.ok){const x=await res.json();throw Error(x.error||"生成失败")}const reader=res.body!.getReader(),decoder=new TextDecoder();let buf="",done=false;
   for(;;){const p=await reader.read();if(p.done)break;buf+=decoder.decode(p.value,{stream:true});let at;while((at=buf.indexOf("\n"))>=0){const line=buf.slice(0,at);buf=buf.slice(at+1);if(!line)continue;const m=JSON.parse(line);if(m.error)throw Error(m.error);if(m.text)R(prev=>prev+m.text);if(m.done){done=true;M(m.saved?"已存入我的工具记录。":"已完成，记录尚未保存。")}}}if(!done)throw Error("连接中断，请重试");
  }catch(e){if((e as Error).name!=="AbortError")M((e as Error).message)}finally{B(false)}
 }
 return <><div className="twoform"><form className="panel formbox" onSubmit={run}><h2>{visit?<MapPin size={20}/>:<ScanLine size={20}/>}企业情况</h2>{visit&&<label>目标企业<input required maxLength={150} value={company} onChange={e=>C(e.target.value)} placeholder="企业名称或已知业务信息"/></label>}<div className="fields">{[[industry,I,industries,"所属行业"],[size,Z,["1–19 人","20–99 人","100–499 人","500–999 人","1000 人及以上"],"企业规模"],[dept,D,departments,"目标部门"]].map((item,i)=>{const [val,on,opts,label]=item as [string,(s:string)=>void,string[],string];return <label key={i}>{label}<select value={val} onChange={e=>on(e.target.value)}>{opts.map(v=><option key={v}>{v}</option>)}</select></label>})}</div>
 <label>{visit?"已知信息与拜访目标":"当前业务痛点"}<textarea value={pain} required maxLength={3000} onChange={e=>P(e.target.value)} placeholder={visit?"例如，想了解生产换版时，工位怎样确认在用图纸。":"例如，报价员每天从英文邮件复制型号和数量，遇到单位不一致就要重新核价。"}/></label>
 <fieldset><legend>分析方式</legend><Chips items={[["match","资料匹配"],["ai","AI 深度生成"]]} active={mode} onChange={v=>{T(v);R("");A([]);M("")}}/></fieldset>{mode==="ai"&&(!con.ai||!paid)&&<div className="notice"><LockKeyhole size={15}/><span>{!con.ai?"自有模型网关尚未配置，可先用资料匹配。":"AI 深度生成需要 VIP 或认证工程师权限。"}{!paid&&<NavLink tab="me" go={go}> 查看身份</NavLink>}</span></div>}
 <Button disabled={busy||(mode==="ai"&&(!paid||!con.ai))}>{busy?"正在生成…":mode==="ai"?"生成 AI 方案":visit?"生成走访提纲":"匹配试点方案"}</Button></form>
 <section className="panel formbox generated" aria-live="polite"><div className="section-head"><h2>{visit?"走访提纲":"诊断结果"}</h2>{result&&<button className="textlink" onClick={()=>cp.copy(result)}>{cp.copied?"已复制":"复制结果"}</button>}</div>{result?<><span className="tag">{mode==="ai"?"AI 生成":"本地资料匹配"}</span><Md text={result}/></>:<div className="result-placeholder"><BookOpen size={32}/><p>填写企业情况后，这里会显示{visit?"访谈问题与所需样本":"技术路径与试点建议"}。</p></div>}<p role="status">{msg}</p></section></div>
 {matches.length>0&&<section className="section"><h2>相关案例</h2><div className="casegrid">{matches.map(c=><CaseRow key={c.id} entry={c} go={go}/>)}</div></section>}</>;
}
