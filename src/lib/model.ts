export type Level = "free" | "vip" | "certified_l1" | "certified_l2" | "certified_l3";
export const levels: Level[] = ["free","vip","certified_l1","certified_l2","certified_l3"];
export const levelName: Record<Level, string> = {
  free:"免费用户",
  vip:"生态会员 VIP",
  certified_l1:"认证工程师 L1",
  certified_l2:"认证工程师 L2",
  certified_l3:"认证驻场架构师 L3"
};
export type Job = {
  id:string;
  title:string;
  company:string;
  city:string;
  cities?:string[];
  kind:"formal_fde"|"related_delivery"|string;
  min:number|null;
  max:number|null;
  months?:number;
  skills:string[];
  url:string;
  description:string;
  highlight?:string;
  interviewFocus?:string;
};
export type Case = {
  id:string;
  title:string;
  industry:string;
  department:string;
  source:"own_delivery"|"third_party"|"concept_demo"|string;
  publisher:string;
  urls:string[];
  pain:string;
  solution:string;
  outcome:string;
  transfer:string;
  tech:string[];
  question?:string;
  deliverable?:string;
  documentedFde?:boolean;
  track?:"track_a"|"track_b";
  beforeMetric?:string;
  afterMetric?:string;
  budgetBand?:string;
  cycleDays?:string;
  scaleFit?:string;
  serviceCodes?:string[];
};
export type Asset = {
  id:string;
  title:string;
  kind:string;
  summary:string;
  body?:string;
  level:string;
  urls:string[];
  repo?:string;
  deploy?:string;
  tags:string[];
};
export type Catalog = {jobs:Job[];cases:Case[];assets:Asset[]};
export type Profile = {
  display_name:string;
  access_level:Level;
  tech_stack:string[];
  credit_score:number;
  city?:string;
  day_rate_cny?:number;
  bio?:string;
  available_for_dispatch?:boolean;
};
export const assetName:Record<string,string>={
  course:"56页培训课件",
  lab:"11项实训实验",
  interview:"大厂FDE面经",
  github:"开源方案",
  visit_method:"走访方法",
  field_update:"实盘动态"
};
export const sourceName:Record<string,string>={
  own_delivery:"自主/试点实战样板",
  third_party:"第三方公开标杆拆解",
  concept_demo:"72h 敲门砖原型 Demo"
};
export const jobKindName:Record<string,string>={
  formal_fde:"正式 FDE 岗",
  related_delivery:"AI 解决方案 / 交付岗"
};
export const trackName:Record<string,string>={
  track_a:"轨道 A · 中小企业实战样板",
  track_b:"轨道 B · 外部大工程轻量化迁移"
};
export const industries=["通用制造","电子与半导体","汽车与零部件","家用电器","纺织服装与鞋业","食品饮料","外贸与跨境电商","批发零售","交通仓储与物流","建筑工程与装修","房地产与物业","农林牧渔","生态与环保","能源与公用事业","化工与新材料","医疗健康","金融与保险","教育培训","软件与信息服务","专业与企业服务","文旅与酒店","文化传媒","居民与生活服务","公共服务"];
export const departments=["经营管理","销售与商务","市场营销","客户服务","研发与设计","生产制造","质量管理","采购","供应链与仓储","财务","人力资源","行政","信息技术","法务与合规","项目交付","运营"];
export const money=(v:number)=>"¥"+v.toLocaleString("zh-CN");
export const salary=(j:Job)=>j.min!==null && j.max!==null ? (j.min/1000)+"–"+(j.max/1000)+"K / 月"+(j.months&&j.months>12?" · "+j.months+"薪":"") : "薪资面议";
export const inferTrack=(c:Case):"track_a"|"track_b"=>c.track||(c.source==="third_party"?"track_b":"track_a");
