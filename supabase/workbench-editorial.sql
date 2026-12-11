insert into public.knowledge_assets(source_key,kind,title,summary,body_md,required_access,tags,published_at)
values
('editor:onsite-interview','interview','FDE 面试练习 · 怎样定义可验收的试点','一道现场交付情境题，附追问、答题结构和复盘标准。',E'## 情境\n业务负责人希望用 AI 加快报价。第一次访谈只有半小时，系统和历史数据的质量都未知。\n\n## 三个追问\n1. 能否看最近一次报价的脱敏输入、输出和退回记录？\n2. 从收到询盘到首次回复，最长的等待发生在哪一步？\n3. 哪些价格或交付条件只允许负责人确认？\n\n## 回答结构\n先画清流程并测量当前耗时，再选一种标准 SKU 生成草稿。保留价格审批和异常复核，用同一批样本对照人工结果。\n\n## 自评\n能否说明验收指标、样本口径与回退条件？本题由工作台编写，用于面试演练。','vip',array['面试练习','岗位诊断'],now()),
('editor:handover','lab','试点验收清单 · 从现场样本到交接','练习写一份可以签字的验收记录。',E'## 输入材料\n准备 10 条已脱敏的现场样本；业务负责人确认允许出错与必须拦截的字段。\n\n## 操作\n逐条记录期望值、实际输出、异常原因和人工裁决。\n\n## 交付\n附上版本、样本范围、通过率、负责人和回滚步骤，再由双方签字。','certified_l1',array['验收','交接'],now()),
('editor:launch-methods','field_update','粤访公开案例与走访方法已整理','从公开案例进入工厂，把一个可验证的问题带到现场。',E'## 本次整理\n粤访经验与方法库展示 27 个企业案例、24 种走访方法和 55 份原文。\n\n## 怎么开始\n先选一个行业案例，看「现场问题」；再去走访方法中挑一份提纲。\n\n[打开粤访](https://guangdong-fde-atlas.fairmint1.chatgpt.site)','free',array['资料更新','粤访'],now())
on conflict(source_key) do nothing;
insert into public.project_orders(source_key,public_title,anonymized_brief,industry_code,budget_min_cny,budget_max_cny,required_skills,duration_days,min_certification,status,published_at,is_demo)
values ('practice:quote','演练项目 · 询盘报价试点','模拟外贸企业的询盘预处理项目，材料为脱敏样本，用于练习申请流程。','trade',12000,25000,array['TypeScript','需求访谈'],21,1,'open',now(),true)
on conflict(source_key) do nothing;
