export const modules=[
  {id:"diagnosis_poc",name:"72h 现场流程诊断与脱敏样本盲测",days:3,serviceCode:"S01"},
  {id:"doc_ocr",name:"标书/单据解析与 OOXML 自动合稿",days:4,serviceCode:"S05/S22"},
  {id:"multilingual_trade",name:"外贸多语种规格库与询盘核价助手",days:5,serviceCode:"S10"},
  {id:"knowledge",name:"企业私有 RAG 知识库（带出处溯源）",days:5,serviceCode:"S03"},
  {id:"workflow",name:"业务流程自动化与确定性阈值校验",days:4,serviceCode:"S04"},
  {id:"agent",name:"岗位专属 AI 助手（企微/飞书接入）",days:5,serviceCode:"S02/S09"},
  {id:"data",name:"进销存/经营数据清洗 ETL 与看板",days:4,serviceCode:"S06"},
  {id:"integration",name:"ERP / CRM 接口与统一 API 网关探针",days:6,serviceCode:"S24"},
  {id:"training",name:"现场岗位实训（56页课件）与盲测验收",days:2,serviceCode:"S25"}
];

export type QuotePreset = {
  id: string;
  name: string;
  badge: string;
  desc: string;
  fixedRange?: string;
  input: QuoteInput;
};

export type QuoteInput={selected:string[];extra:number;rate:number;months:number;difficulty:number};

export const quotePresets: QuotePreset[] = [
  {
    id: "door_72h",
    name: "72 小时 AI 诊断 + 原型 Demo",
    badge: "敲门砖 · 首单破冰",
    desc: "进场跟岗拆解 1 个高价值卡点，用客户 10–20 份脱敏样本搭出可交互原型并盲测耗时（签约正式项目可全额抵扣）。",
    fixedRange: "¥9,800 – ¥29,800",
    input: { selected: ["diagnosis_poc", "training"], extra: 1, rate: 1800, months: 0, difficulty: 1 }
  },
  {
    id: "sme_pilot",
    name: "轨道 A · 中小企业单场景快赢",
    badge: "2–3 周回本",
    desc: "聚焦珠三角外贸询盘核价、百页标书合稿或单据自动入账，确定性代码算账 + 人工异常复核，快速见效。",
    input: { selected: ["diagnosis_poc", "doc_ocr", "workflow", "training"], extra: 1, rate: 1800, months: 3, difficulty: 1 }
  },
  {
    id: "trade_os",
    name: "外贸工厂多语种获客与核价闭环",
    badge: "珠三角高频刚需",
    desc: "覆盖多语种规格知识库、海外询盘参数提取、BOM 成本估算草稿与企微/邮箱协同。",
    input: { selected: ["multilingual_trade", "knowledge", "workflow", "training"], extra: 2, rate: 2000, months: 6, difficulty: 1.3 }
  },
  {
    id: "full_enterprise",
    name: "多模块正式工程 + 年度外部 AI 顾问",
    badge: "高毛利 + 持续 ARR",
    desc: "含私有知识库、多部门工作流、ERP/飞书集成、统一 API 网关运维探针及 12 个月托管顾问服务。",
    input: { selected: ["diagnosis_poc", "knowledge", "workflow", "agent", "integration", "training"], extra: 4, rate: 2200, months: 12, difficulty: 1.3 }
  }
];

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
