export const modules=[
  {id:"knowledge",name:"企业知识库",days:5},
  {id:"workflow",name:"业务流程自动化",days:4},
  {id:"agent",name:"岗位 AI 助手",days:5},
  {id:"data",name:"数据清洗与报表",days:3},
  {id:"integration",name:"ERP / CRM 对接",days:6},
  {id:"training",name:"培训与验收",days:2}
];
export type QuoteInput={selected:string[];extra:number;rate:number;months:number;difficulty:number};
export function calculate(input:QuoteInput) {
  if(!Array.isArray(input.selected)||!input.selected.length || input.selected.some(v=>!modules.some(m=>m.id===v))) throw Error("至少选择一项有效模块");
  const bounds: [number,number,number][]=[[input.extra,0,365],[input.rate,100,50000],[input.months,0,36]];
  if(bounds.some(([v,a,b])=>!Number.isInteger(v)||v<a||v>b)||![1,1.3,1.6].includes(input.difficulty))throw Error("请检查人天、单价、难度和运维周期");
  const baseDays=modules.filter(m=>input.selected.includes(m.id)).reduce((n,m)=>n+m.days,0);
  const days=Math.ceil((baseDays+input.extra)*input.difficulty);
  const build=days*input.rate;
  const maintenance=Math.round(build*0.025*input.months);
  const low=build+maintenance, high=Math.ceil(low*1.2/100)*100;
  return {baseDays,days,build,maintenance,low,high};
}
