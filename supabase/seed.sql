-- 本地开发专用。demo: 命名空间、示例机构和模拟指标不计入正式站内容。
-- 可重复执行；用稳定 source_key 去重，也保留开发者已编辑过的样例。
begin;
insert into public.fde_jobs
 (source_key,title,company,city,job_type,salary_min_cny,salary_max_cny,salary_months,skills,description_md,original_url,published_at,is_demo) values
 ('demo:job:zhuhai','前沿部署工程师（演示）','制造实验室 A（虚构）','珠海','formal_fde',25000,40000,13,
  array['Python','SQL','现场交付'],'与生产和质量团队一起验证工单流程。','https://example.invalid/jobs/zhuhai',now(),true),
 ('demo:job:shanghai','Forward Deployed Engineer（演示）','数据实验室 B（虚构）','上海','formal_fde',35000,55000,14,
  array['TypeScript','PostgreSQL'],'深入客户现场，完成数据接入与应用部署。','https://example.invalid/jobs/shanghai',now(),true),
 ('demo:job:shenzhen','AI 解决方案交付工程师（演示）','供应链服务商 C（虚构）','深圳','related_delivery',18000,30000,12,
  array['RAG','需求访谈'],'交付企业知识检索项目，带客户完成操作培训。','https://example.invalid/jobs/shenzhen',now(),true),
 ('demo:job:beijing','企业 AI 实施顾问（演示）','企业服务商 D（虚构）','北京','related_delivery',null,null,12,
  array['数据治理'],'薪资未披露，用于测试面议筛选。','https://example.invalid/jobs/beijing',now(),true)
on conflict(source_key) do nothing;

insert into public.ai_cases
 (source_key,title,industry_code,department_code,source_type,publisher,original_urls,pain_point,solution_md,outcome_summary,
  outcome_value,outcome_unit,measurement_note,migration_scenario,tech_stack,field_question,field_deliverable,published_at,is_demo) values
 ('demo:case:revision','演示 · 工艺图纸换版追踪','appliances','quality','third_party','模拟公开资料出处',
  array['https://example.invalid/cases/revision','https://example.invalid/cases/revision-annex'],
  '晚班检验员需要核实当前图纸版本。','以图号和工单关联版本变更，在检验前核对生效时间。',
  '示例资料未披露量化成效。',null,null,null,'适合存在设计、工艺、质量多部门交接的中小工厂。',
  array['PostgreSQL','条码'],'最近一次换版后，第一件产品按哪个版本检验？','一张工单的版本流转记录',now(),true),
 ('demo:case:quotation','演示 · 询盘报价草稿','trade','sales','concept_demo','模拟工作台',
  '{}'::text[],'业务员反复从邮件中抽取型号和数量。','把询盘转为结构化字段，根据批准价表生成待审核草稿。',
  '模拟样本的单封处理时间减少 8 分钟。',8,'分钟/封','模拟 10 封邮件，中位耗时由 12 分钟降至 4 分钟。',
  '可迁移到有标准 SKU 和价格审批流程的外贸企业。',array['TypeScript','AI SDK'],'报价中哪些项目必须由人确认？','一份签批字段清单',now(),true),
 ('demo:case:orders','模拟自主交付 · 订单对账','manufacturing','finance','own_delivery','虚构实施团队',
  '{}'::text[],'订单和收款表靠人工逐行核对。','按订单号和币种对账，由财务人员复核差异。',
  '模拟验收中正确标出 18 笔差异。',18,'笔','开发夹具中预置 18 笔差异；并非真实客户业绩。',
  '适用于使用 Excel 台账的零部件企业。',array['SQL','Excel'],'能否给一组脱敏的订单和收款记录？','人工确认的差异表',now(),true)
on conflict(source_key) do nothing;

insert into public.knowledge_assets
 (source_key,kind,title,summary,body_md,required_access,tags,original_urls,repository_url,deployment_md,published_at,is_demo) values
 ('demo:asset:course','course','企业 AI 入门课（样例）','从一个有输入、有输出的岗位任务开始。',
  E'## 画出流程\n写下任务的输入、责任人、输出及最后的审核人。','free',array['培训'],'{}',null,null,now(),true),
 ('demo:asset:visit','visit_method','走访提纲（样例）','还原最近一次返工。',E'## 现场问题\n最近一次需要重新确认版本，发生在哪张工单？\n\n## 带回材料\n一张脱敏工单和一条变更记录。',
  'free',array['现场访谈','质检'],'{}',null,null,now(),true),
 ('demo:asset:lab','lab','询盘报价实验（样例）','用 5 封脱敏询盘练习抽取。',E'## 任务\n逐封提取型号、数量和币种。\n\n## 验收\n缺字段时进入人工复核。','vip',array['实验'],'{}',null,null,now(),true),
 ('demo:asset:interview','interview','交付面试练习（模拟题）','练习说明如何定义验收标准。',E'## 题目\n客户称准确率要高，你会如何确定样本和阈值？','certified_l1',array['模拟面试'],'{}',null,null,now(),true),
 ('demo:asset:github','github','Supabase 本地开发示例','用于 Postgres、Auth 与 RLS 的项目基础设施。',
  E'## 场景\n用隔离项目验证行级权限。','free',array['Postgres','开源'],array['https://github.com/supabase/supabase'],
  'https://github.com/supabase/supabase',E'1. 安装 Docker 并启动。\n2. 在工作台目录执行 npm ci。\n3. 执行 npx supabase start。\n4. 用 npx supabase status 查看本机服务地址。',now(),true),
 ('demo:asset:ops','lab','跨部门验收设计（样例）','拆解两部门共同验收的项目。',E'## 实验\n为采购、财务各定义一个可复核的通过条件。','certified_l2',array['验收'],'{}',null,null,now(),true),
 ('demo:asset:review','course','企业方案复盘（样例）','复核范围、权限与验收边界。',E'## 讨论\n整理三项需要客户签字的假设。','certified_l3',array['复盘'],'{}',null,null,now(),true),
 ('demo:asset:update','field_update','走访实盘动态（模拟）','在模拟客户现场对齐了第一项试点任务。',E'## 当天记录\n下一步由模拟业务负责人提供脱敏输入。','free',array['实盘动态'],'{}',null,null,now(),true)
on conflict(source_key) do nothing;

insert into public.project_orders
 (source_key,public_title,anonymized_brief,industry_code,budget_min_cny,budget_max_cny,required_skills,duration_days,min_certification,status,published_at,is_demo) values
 ('demo:order:inquiry','模拟 · 外贸询盘预处理','华南某外贸企业，希望从脱敏邮件生成结构化需求单，须保留人工确认。',
  'trade',12000,25000,array['TypeScript','LLM'],21,1,'open',now(),true),
 ('demo:order:quality','模拟 · 质量数据试点','华东某制造企业，希望关联脱敏工单与质检记录。','manufacturing',
  40000,65000,array['SQL','数据清洗'],35,2,'open',now(),true),
 ('demo:order:draft','模拟 · 尚未发布的项目','权限验证用草稿。','software',10000,20000,array['SQL'],14,1,'draft',null,true)
on conflict(source_key) do nothing;

commit;
