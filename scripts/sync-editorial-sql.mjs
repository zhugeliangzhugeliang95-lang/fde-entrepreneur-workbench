import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const cat = JSON.parse(fs.readFileSync(path.join(root, "src/data/public-catalog.json"), "utf8"));

const indMap = {
  "通用制造": "manufacturing", "电子与半导体": "electronics", "汽车与零部件": "automotive",
  "家用电器": "appliances", "纺织服装与鞋业": "apparel", "食品饮料": "food",
  "外贸与跨境电商": "trade", "批发零售": "retail", "交通仓储与物流": "logistics",
  "建筑工程与装修": "construction", "房地产与物业": "property", "农林牧渔": "agriculture",
  "生态与环保": "environment", "能源与公用事业": "energy", "化工与新材料": "materials",
  "医疗健康": "health", "金融与保险": "finance", "教育培训": "education",
  "软件与信息服务": "software", "专业与企业服务": "professional", "文旅与酒店": "hospitality",
  "文化传媒": "media", "居民与生活服务": "local_services", "公共服务": "public_services"
};
const deptMap = {
  "经营管理": "management", "销售与商务": "sales", "市场营销": "marketing",
  "客户服务": "service", "研发与设计": "rd", "生产制造": "production",
  "质量管理": "quality", "采购": "procurement", "供应链与仓储": "supply",
  "财务": "finance", "人力资源": "hr", "行政": "admin",
  "信息技术": "it", "法务与合规": "legal", "项目交付": "delivery", "运营": "operations"
};

const esc = s => "'" + String(s ?? "").replace(/'/g, "''") + "'";
const arr = a => "array[" + (a || []).map(esc).join(",") + "]::text[]";

const lines = [
  "-- FDE Ecosystem Track A + Business Line A Unified Editorial Seed",
  "begin;"
];

// 1. Jobs
if (cat.jobs.length) {
  lines.push("insert into public.fde_jobs(source_key,title,company,city,job_type,salary_min_cny,salary_max_cny,salary_months,skills,description_md,original_url,published_at,is_demo) values");
  lines.push(cat.jobs.map(j =>
    `(${esc(j.id)},${esc(j.title)},${esc(j.company)},${esc(j.city)},${esc(j.kind)},${j.min ?? "null"},${j.max ?? "null"},${j.months ?? 12},${arr(j.skills)},${esc(j.description)},${esc(j.url)},now(),false)`
  ).join(",\n") + "\non conflict(source_key) do update set title=excluded.title,salary_min_cny=excluded.salary_min_cny,salary_max_cny=excluded.salary_max_cny,skills=excluded.skills,description_md=excluded.description_md;");
}

// 2. Track A & new Track B cases
const newCases = cat.cases.filter(c => c.id.startsWith("track-"));
if (newCases.length) {
  lines.push("insert into public.ai_cases(source_key,title,industry_code,department_code,source_type,publisher,original_urls,fde_participation_confirmed,pain_point,solution_md,outcome_summary,migration_scenario,tech_stack,field_question,field_deliverable,published_at,is_demo) values");
  lines.push(newCases.map(c => {
    const urls = (c.urls || []).filter(u => /^https?:\/\//.test(u));
    const confirmed = Boolean(c.documentedFde && urls.length > 0);
    return `(${esc(c.id)},${esc(c.title)},${esc(indMap[c.industry] || "manufacturing")},${esc(deptMap[c.department] || "operations")},${esc(c.source)},${esc(c.publisher)},${arr(urls)},${confirmed},${esc(c.pain)},${esc(c.solution)},${esc(c.outcome)},${esc(c.transfer)},${arr(c.tech)},${esc(c.question || "")},${esc(c.deliverable || "")},now(),false)`;
  }).join(",\n") + "\non conflict(source_key) do update set title=excluded.title,pain_point=excluded.pain_point,solution_md=excluded.solution_md,outcome_summary=excluded.outcome_summary,migration_scenario=excluded.migration_scenario;");
}

// 3. New knowledge assets (courses, labs, interviews, field_updates)
const edAssets = cat.assets.filter(a => a.kind !== "github" && a.kind !== "visit_method");
if (edAssets.length) {
  lines.push("insert into public.knowledge_assets(source_key,kind,title,summary,body_md,required_access,tags,original_urls,published_at) values");
  lines.push(edAssets.map(a =>
    `(${esc(a.id)},${esc(a.kind)},${esc(a.title)},${esc(a.summary)},${esc(a.body || a.summary)},${esc(a.level || "free")},${arr(a.tags)},${arr((a.urls || []).filter(u => /^https?:\/\//.test(u)))},now())`
  ).join(",\n") + "\non conflict(source_key) do update set title=excluded.title,summary=excluded.summary,body_md=excluded.body_md,required_access=excluded.required_access;");
}

// 4. Anonymized project orders
const orders = [
  ["ord-prd-ppf-quote", "珠三角汽车膜外贸工厂 · 五语种规格检索与英文/阿语询盘自动核价台", "将 400+ 色卡与 TPU 参数清洗入库，支持粘贴海外询盘匹配规格并用确定性脚本计算 FOB 报价草稿。", "trade", 18000, 32000, ["Next.js", "Python", "RAG", "确定性核价校验"], 18, 2, false],
  ["ord-eco-tender-merge", "华南生态环境咨询企业 · 历史标书业绩清洗入库与百页 Word 自动合稿工具", "开发招标文件废标红线提取清单、近三年合同业绩检索台及 python-docx (OOXML) 多章节自动合稿工具。", "environment", 24000, 45000, ["Python", "python-docx / OOXML", "Pydantic", "RAG 溯源"], 21, 2, false],
  ["ord-zhuhai-coa-check", "珠海高栏港新材料企业 · 供应商来料 COA 质检单提取与批次阈值告警", "自动提取不同供应商 PDF/扫描版 COA 关键指标并与内部标准比对，超阈值标红定位回原件。", "materials", 20000, 36000, ["OCR / PDF解析", "Python", "openpyxl"], 15, 2, false],
  ["ord-crossborder-b2b-leads", "深圳便携户外电子工厂 · 欧美五国 B2B 经销商线索清洗与相关性分级管线", "构建公开渠道清洗、主体去重与三维业务相关性打分脚本，输出分级客户库与外联模板。", "electronics", 15000, 26000, ["Python", "Pandas / DuckDB", "B2B 外贸获客"], 12, 1, false],
  ["ord-retail-etl-dashboard", "区域酒水快消品牌 · 经销商五万行进销存自动化 ETL 与滞销异常单品看板", "多格式进销存底表编码对齐、异常拦截与区域×渠道×价格带营收量价归因看板。", "food", 16000, 30000, ["Python", "Pandas / NumPy", "可视化看板"], 14, 1, false],
  ["ord-dongguan-erp-feishu", "东莞五金模具厂 · 工程图纸换版飞书工位签收闭环与金蝶采购对账助手", "驻场梳理工艺图纸换版签收链路并打通飞书消息卡片与金蝶采购入库防串号对账。", "manufacturing", 38000, 68000, ["飞书开放平台", "金蝶 ERP 接口", "TypeScript / Python"], 28, 3, false],
  ["practice:quote", "【L1 认证考核演练单】外贸五金工厂多 SKU 英文询盘解析与阶梯核价试点", "使用 10 封脱敏海外买家询盘与标准 BOM 价表完成参数提取与确定性核价盲测，申请 L1 认证评级。", "trade", 12000, 25000, ["Python / TypeScript", "结构化输出校验", "试点验收设计"], 7, 1, true]
];
lines.push("insert into public.project_orders(source_key,public_title,anonymized_brief,industry_code,budget_min_cny,budget_max_cny,required_skills,duration_days,min_certification,status,published_at,is_demo) values");
lines.push(orders.map(([id, title, brief, ind, min, max, skills, days, cert, demo]) =>
  `(${esc(id)},${esc(title)},${esc(brief)},${esc(ind)},${min},${max},${arr(skills)},${days},${cert},'open',now(),${demo})`
).join(",\n") + "\non conflict(source_key) do update set public_title=excluded.public_title,anonymized_brief=excluded.anonymized_brief,budget_min_cny=excluded.budget_min_cny,budget_max_cny=excluded.budget_max_cny;");

lines.push("commit;\n");
fs.writeFileSync(path.join(root, "supabase/workbench-editorial.sql"), lines.join("\n"), "utf8");
console.log("Synced supabase/workbench-editorial.sql successfully.");
