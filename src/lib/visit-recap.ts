export const labels = { pain:"客户描述的问题", client:"客户答应的事", ours:"我方下一步", notes:"待核实与其他原话" } as const;
export type Field = keyof typeof labels;
export type Draft = Record<Field,string> & {due:string};
export const blankDraft = ():Draft => ({pain:"",client:"",ours:"",notes:"",due:""});
export const sampleVisit = "客户说，外贸询盘的规格要从邮件再抄到报价表，最近有一单漏了厚度。客户答应提供两封脱敏询盘。我们负责做一张报价对照表。是否能从邮箱导出附件还要核实。约好下周三回访。";

export const practiceVisits = [
  {title:"外贸询盘", focus:"报价前，怎样核对漏填的产品规格？", transcript:sampleVisit},
  {title:"工厂质检", focus:"图纸改版后，现场拿到的是哪个版本？", transcript:"客户说，上周图纸已经改版，夜班首检还按旧公差复核。客户答应提供一份脱敏的改版记录。我们负责把改版时间和首检时间排到同一张表。旧图纸是从哪里打印的还要核实。下次跟进日期未定。"},
  {title:"工程投标", focus:"从招标文件到响应清单，哪一步最容易漏？", transcript:"客户反馈，技术组和商务组各自维护表格，上次定稿前才发现同一项资质被列了两遍。对方同意发两份已公开的招标文件。我们负责整理条款、责任人和页码的对照表。客户是否允许用内部标书还要核实。约好后天回访。"}
];

function dateOf(year:number,month:number,day:number) {
  const d=new Date(Date.UTC(year,month-1,day,12));
  return d.getUTCFullYear()===year && d.getUTCMonth()===month-1 && d.getUTCDate()===day ? d.toISOString().slice(0,10):"";
}
function proposedDate(text:string,visit:string) {
  const base=new Date(visit+"T12:00:00Z");
  if(!Number.isFinite(base.valueOf())||base.toISOString().slice(0,10)!==visit)return "";
  if(/或|也许|大概|可能|考虑|未定|没定|待定|另约|再定|再说|不确定|没有约|没约|没答应|未确认|还没|没有确认|没确定|尚未|暂定|改天|未必|吗|能否|是否|暂不|取消|推迟|改期|[?？]|到时候/.test(text))return "";
  const tokens=[...text.matchAll(/(?:(\d{4})[-/.年])?(\d{1,2})[-/.月](\d{1,2})(?:日|号)?|今天|明天|后天|(?:(下|本|这)(?:周|星期)|周|星期)([一二三四五六日天])/g)];
  if(tokens.length!==1)return "";
  const [token,year,month,day,week,weekday]=tokens[0];
  if(month){
    if(!year&&!token.includes("月"))return "";
    const dayString=dateOf(Number(year||visit.slice(0,4)),Number(month),Number(day));
    return dayString>=visit?dayString:"";
  }
  let offset=({"今天":0,"明天":1,"后天":2} as Record<string,number>)[token];
  if(weekday) {
    const target="一二三四五六日".indexOf(weekday==="天"?"日":weekday),current=(base.getUTCDay()+6)%7;
    offset=target-current+(week==="下"?7:(!week&&target<current?7:0));
  }
  if(offset<0)return "";
  base.setUTCDate(base.getUTCDate()+offset);
  return base.toISOString().slice(0,10);
}
export function organize(text:string,visit:string):Draft {
  const result=blankDraft();
  const nextDates:string[]=[];
  // Keep the complete wording, including unclassified or tentative observations.
  const pieces=text.trim().split(/(?<=[。！？!?；;])|\n+|[，,](?=(?:客户(?:答应|同意|承诺)|我们(?:负责|会)|我方|下次(?:联系|跟进)|约好))/);
  for(const piece of pieces){
    const s=piece.trim();if(!s)continue;
    let field:Field="notes";
    if(/(?:下次(?:跟进|联系|回访|碰面|见面)|再联系|回访|复访|约好.{0,12}(?:再谈|见面|联系))/.test(s))nextDates.push(proposedDate(s,visit));
    if(/未确认|没(?:有)?(?:答应|同意|确认)|还要核实|待核实|待确认|是否|能否|尚未|不确定|可能|考虑|暂不|[?？]/.test(s))field="notes";
    else if(/^(?:客户|对方|采购|主管|经理).{0,8}(?:答应|同意|承诺|会提供|会发)|^客户承诺/.test(s))field="client";
    else if(/^(?:我方|我们|我负责|我来|下一步我)/.test(s))field="ours";
    else if(/^(?:客户说|对方说|客户反馈|客户痛点|痛点|业务问题|现场问题|客户描述的问题)/.test(s))field="pain";
    result[field]+=(result[field]?"\n":"")+s;
  }
  if(nextDates.length&&nextDates.every(x=>x&&x===nextDates[0]))result.due=nextDates[0];
  return result;
}
export function privateSummary(draft:Draft) {
  return [...(Object.keys(labels) as Field[]).filter(k=>draft[k].trim()).map(k=>labels[k]+"："+draft[k].trim()),...(draft.due?["下次跟进："+draft.due]:[])].join("\n");
}
export function customerMessage(draft:Draft) {
  const client=draft.client.trim().replace(/^(客户|对方)(答应|同意|承诺)(将|会)?/,"");
  const ours=draft.ours.trim().replace(/^(我们|我方)(负责|会|将)/,"");
  const lines=[client&&"请贵方协助："+client,ours&&"我方跟进："+ours,draft.due&&"下次联系日期："+draft.due].filter(Boolean);
  return lines.length?["您好，感谢抽时间交流。以下几项请您帮忙核对。",...lines,"如有理解偏差，请直接指正。"].join("\n"):"";
}
