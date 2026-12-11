import {href,fieldUrl} from "@/lib/navigate";
import {Library,ClipboardList,BookOpen,Building2,MapPinned,Route,Users,UserRound,NotebookPen,BriefcaseBusiness} from "lucide-react";

export function SectionNav({area,active}:{area:string;active:string}){
 const groups = {
  opportunities:[
   ["directory","企业名录",fieldUrl("directory"),Building2],["points","点位地图",fieldUrl("points"),MapPinned],
   ["trip","走访行程",fieldUrl("trip"),Route],["orders","项目接单",href("opportunities","orders"),BriefcaseBusiness]],
  learn:[["intel","实战资料",href("learn","intel"),Library],["fieldkit","陌拜手册",href("learn","fieldkit"),ClipboardList],["methods","案例与方法",fieldUrl("methods"),BookOpen],["resources","课程与实训",href("learn","all"),NotebookPen]],
  me:[["mine","客户跟进",fieldUrl("mine"),Users],["recap","访后复盘",href("me","recap"),NotebookPen],["account","账户与会员",href("me"),UserRound]]
 } as const;
 const links=groups[area as keyof typeof groups];
 if(!links)return null;
 return <nav className="section-nav" aria-label="栏目导航">{links.map(([key,label,url,Icon])=><a key={key} href={url} aria-current={active===key?"page":undefined}><Icon size={16}/>{label}</a>)}</nav>;
}
