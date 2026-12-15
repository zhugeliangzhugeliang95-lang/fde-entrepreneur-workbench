import type { Level } from "@/lib/model";

export type ServiceItem = {
  code: string;
  num: string;
  group: string;
  title: string;
  detail: string;
  deliverable: string;
  priceHint: string;
  quoteModules: string[];
};

export const SERVICE_GROUPS = [
  "全部方向",
  "诊断与智能底座",
  "办公数据与获客",
  "外贸电商与内容",
  "制造供应链与软件",
  "合规招投标与研发",
  "集成实训与驻场 FDE"
] as const;

export const SERVICE_CATALOG_26: ServiceItem[] = [
  {
    code: "S01", num: "01", group: "诊断与智能底座",
    title: "企业 AI 咨询与应用规划",
    detail: "深入业务一线跟岗访谈，排查重复录入、跨部门等待与审核瓶颈；推翻伪需求，制定分阶段 ROI 试点计划与盲测验收路径。",
    deliverable: "《企业 AI 成熟度与瓶颈诊断报告》+ 72h 试点路线图",
    priceHint: "¥9,800–29,800（可抵扣正式项目）",
    quoteModules: ["diagnosis_poc", "training"]
  },
  {
    code: "S02", num: "02", group: "诊断与智能底座",
    title: "企业专属 AI 助手与岗位智能体",
    detail: "按销售、核价、客服、采购、行政及管理层权限边界定制岗位 Agent；在预设规则内检索资料、生成草稿并触发审批。",
    deliverable: "岗位专属 Agent + 权限与人工复核拦截策略",
    priceHint: "¥18,000–45,000",
    quoteModules: ["agent", "knowledge"]
  },
  {
    code: "S03", num: "03", group: "诊断与智能底座",
    title: "企业私有 AI 知识库（带页码溯源）",
    detail: "整合产品规格书、价格规则、工艺 SOP、制度文件与历史案例；支持日常语言提问，强制返回原文出处、版本号与页码。",
    deliverable: "可溯源私有 RAG 知识库 + 文档归档更新规范",
    priceHint: "¥15,000–38,000",
    quoteModules: ["knowledge", "training"]
  },
  {
    code: "S04", num: "04", group: "诊断与智能底座",
    title: "业务流程自动化（防幻觉确定性流转）",
    detail: "自动解析邮件附件、提取订单字段、执行确定性公式计算与阈值校验、流转工单与异常告警，彻底告别跨表复制粘贴。",
    deliverable: "自动化工作流管线 + 异常人工裁决台",
    priceHint: "¥15,000–40,000",
    quoteModules: ["workflow", "integration"]
  },
  {
    code: "S05", num: "05", group: "办公数据与获客",
    title: "多源办公文档批处理与自动合稿",
    detail: "处理 Word/Excel/PDF/扫描件；基于 OOXML 与 OCR 完成百页文档样式统一合并、表格汇总、版本比对与源表异常行定位。",
    deliverable: "OOXML/Excel 批处理工具 + 校验日志",
    priceHint: "¥12,000–30,000",
    quoteModules: ["doc_ocr", "workflow"]
  },
  {
    code: "S06", num: "06", group: "办公数据与获客",
    title: "进销存数据清洗 ETL 与经营看板",
    detail: "批处理数万行多源销售、库存、采购明细；自动完成字段标准化、量价结构归因、高库低毛利异常单品预警与可视化周报。",
    deliverable: "自动化 ETL 脚本 + 经营归因分析看板",
    priceHint: "¥16,000–36,000",
    quoteModules: ["data", "workflow"]
  },
  {
    code: "S07", num: "07", group: "办公数据与获客",
    title: "市场研究与 B2B 潜在客户开发",
    detail: "多渠道采集清洗国内外潜在客户与经销商名录；主体去重、业务相关性三维评分，自动生成客户背调档案与分层触达话术。",
    deliverable: "去重分级 B2B 线索库 + 分层外联策略包",
    priceHint: "¥15,000–32,000",
    quoteModules: ["data", "multilingual_trade"]
  },
  {
    code: "S08", num: "08", group: "办公数据与获客",
    title: "销售赋能与 CRM 跟进协同",
    detail: "从沟通纪要自动提取客户需求、下次联系日期与承诺事项；辅助产品选型匹配、方案草稿生成、跟进提醒与 CRM 状态回写。",
    deliverable: "销售跟进助手 + 访后复盘自动入库流",
    priceHint: "¥16,000–35,000",
    quoteModules: ["agent", "workflow"]
  },
  {
    code: "S09", num: "09", group: "办公数据与获客",
    title: "智能客服与售后工单闭环",
    detail: "搭建官网、独立站或企微/飞书问答客服；覆盖常见产品咨询、参数查询、故障排查、工单自动分类及高风险问题人工转接。",
    deliverable: "多端智能客服 + 售后工单转接看板",
    priceHint: "¥15,000–35,000",
    quoteModules: ["agent", "knowledge"]
  },
  {
    code: "S10", num: "10", group: "外贸电商与内容",
    title: "外贸业务多语种询盘与核价系统",
    detail: "多语种（英/西/法/阿等）询盘意图提取、规格参数匹配、BOM 成本核价草稿、开发信回复、外贸单证整理与海外买家背调。",
    deliverable: "外贸询盘核价工作台 + 多语种规格词库",
    priceHint: "¥18,000–45,000",
    quoteModules: ["multilingual_trade", "knowledge", "workflow"]
  },
  {
    code: "S11", num: "11", group: "外贸电商与内容",
    title: "电商与多店铺自动化运营",
    detail: "批量生成与本地化商品标题、卖点及上架资料；多平台评价与退货原因聚类分析；每日销售对账与活动复盘报告自动生成。",
    deliverable: "商品内容流水线 + 差评退货归因周报",
    priceHint: "¥14,000–32,000",
    quoteModules: ["workflow", "data"]
  },
  {
    code: "S12", num: "12", group: "外贸电商与内容",
    title: "品牌营销与全渠道内容矩阵",
    detail: "结合企业真实案例与产品技术亮点，批量策划公众号、小红书、LinkedIn 与短视频选题脚本，保持专业口径一致。",
    deliverable: "品牌内容工作流 + 行业选题与脚本库",
    priceHint: "¥12,000–28,000",
    quoteModules: ["agent", "workflow"]
  },
  {
    code: "S13", num: "13", group: "外贸电商与内容",
    title: "AI 产品视觉与商业演示设计",
    detail: "制作产品交互画册、商品场景图、多语种推介 Deck（如海外批发商双语交互演示）及多尺寸营销视觉素材。",
    deliverable: "双语产品交互演示站 / 标准化视觉工作流",
    priceHint: "¥12,000–30,000",
    quoteModules: ["multilingual_trade"]
  },
  {
    code: "S14", num: "14", group: "外贸电商与内容",
    title: "AI 多语种视频与授权数字人",
    detail: "围绕工厂实拍、产品讲解与企业培训，完成脚本分镜、多语种母语级配音、字幕对齐及经正式授权的企业宣传视频制作。",
    deliverable: "多语种工厂/产品宣传片生产管线",
    priceHint: "¥10,000–28,000",
    quoteModules: ["workflow"]
  },
  {
    code: "S15", num: "15", group: "外贸电商与内容",
    title: "现场语音转写、时间戳切分与纪要",
    detail: "针对外业踏勘录音、销售拜访与技术评审会，实现 ASR 时间戳切分、行业专业术语/物种词库对照检索与人工回听确认。",
    deliverable: "带时间戳溯源的语音整理管线 + 术语库",
    priceHint: "¥15,000–35,000",
    quoteModules: ["doc_ocr", "knowledge"]
  },
  {
    code: "S16", num: "16", group: "制造供应链与软件",
    title: "多语种独立站、小程序与业务后台定制",
    detail: "开发高转化外贸官网（含阿语 RTL 适配）、选材询价小程序、客户门户与轻量管理后台，原生内嵌 AI 检索与自动化。",
    deliverable: "响应式 Web / PWA / 微信小程序 + 管理后台",
    priceHint: "¥20,000–60,000",
    quoteModules: ["multilingual_trade", "integration"]
  },
  {
    code: "S17", num: "17", group: "制造供应链与软件",
    title: "采购比价、供应商台账与出入库核对",
    detail: "建立供应商阶梯底价、质检、交期四维评估台账；自动比对采购单、送货箱标、发票物料编码与分批到货余额。",
    deliverable: "采购四维比价看板 + 送货发票防串号核对工具",
    priceHint: "¥16,000–38,000",
    quoteModules: ["data", "doc_ocr"]
  },
  {
    code: "S18", num: "18", group: "制造供应链与软件",
    title: "生产报工、图纸换版与排产辅助",
    detail: "围绕单条试点产线梳理订单同步、BOM 用料折算、工程图纸变更工位签收核对、生产日报异常汇总与交期预警。",
    deliverable: "产线换版/报工核对工作流 + 异常交接看板",
    priceHint: "¥20,000–55,000",
    quoteModules: ["workflow", "integration"]
  },
  {
    code: "S19", num: "19", group: "制造供应链与软件",
    title: "视觉质检与 COA 质检报告结构化",
    detail: "针对外观缺陷、标签包装核对及化工/电子 COA 检测报告，构建图像抽检辅助判定与 PDF 质检指标批次比对报告。",
    deliverable: "质检报告自动抽取比对系统 / 视觉试点原型",
    priceHint: "¥25,000–80,000",
    quoteModules: ["doc_ocr", "data", "integration"]
  },
  {
    code: "S20", num: "20", group: "制造供应链与软件",
    title: "设备维修知识库与巡检能耗分析",
    detail: "将设备说明书与历史维修单转为一线班组可查的故障排查助手；衔接移动巡检异常工单与分时用电/能耗波动分析。",
    deliverable: "设备故障问答库 + 巡检工单闭环看板",
    priceHint: "¥18,000–45,000",
    quoteModules: ["knowledge", "workflow"]
  },
  {
    code: "S21", num: "21", group: "合规招投标与研发",
    title: "财务票据核对、报销初审与人事行政",
    detail: "发票/回单字段提取、跨月分批对账差异归因、报销合规初审；简历筛选结构化、入职培训包与行政通知自动流转。",
    deliverable: "财税对账差异定位表 + 报销/人事自动化流",
    priceHint: "¥14,000–32,000",
    quoteModules: ["doc_ocr", "workflow"]
  },
  {
    code: "S22", num: "22", group: "合规招投标与研发",
    title: "合同审查、智能招投标与废标排查",
    detail: "拆解百页招标文件评分项与资格废标红线；自动匹配历史业绩/资质材料，完成多人编写章节的统一样式合稿与交叉校验。",
    deliverable: "废标条款排查清单 + 历史标书库与自动合稿台",
    priceHint: "¥22,000–50,000",
    quoteModules: ["doc_ocr", "knowledge", "workflow"]
  },
  {
    code: "S23", num: "23", group: "合规招投标与研发",
    title: "研发技术检索与业务数学建模开发",
    detail: "技术文献与专利检索整理、实验记录结构化；针对排程、库存、定价或工程核算开发确定性 Python 计算与优化模型。",
    deliverable: "确定性业务计算引擎 + 参数灵敏度测算工具",
    priceHint: "¥20,000–60,000",
    quoteModules: ["data", "integration"]
  },
  {
    code: "S24", num: "24", group: "集成实训与驻场 FDE",
    title: "企微/飞书/ERP 系统集成与私有化部署",
    detail: "对接企业微信、飞书、钉钉、金蝶/用友 ERP 与局域网文件库；接入统一 API 网关、权限隔离、运行监控探针与本地化部署。",
    deliverable: "跨系统数据连接器 + 总部级运维监控探针",
    priceHint: "¥25,000–75,000",
    quoteModules: ["integration", "knowledge"]
  },
  {
    code: "S25", num: "25", group: "集成实训与驻场 FDE",
    title: "企业 AI 现场实训与岗位操作手册",
    detail: "基于 56 页成熟离线交互课件与 11 项防幻觉实训实验，按管理层与业务岗分层实操辅导，交付企业专属提示词模板与验收规范。",
    deliverable: "56 页定制实训课件 + 11 项岗位实验 + 操作 SOP",
    priceHint: "¥6,800–19,800 / 期",
    quoteModules: ["training"]
  },
  {
    code: "S26", num: "26", group: "集成实训与驻场 FDE",
    title: "长期技术支持与年度外部 AI 部门（FDE）",
    detail: "按月/年度担任企业的“外部 AI 工程部”：持续驻场或远程跟进新业务卡点、维护知识库与 Agent、监控模型成本并迭代新工具。",
    deliverable: "年度 AI 顾问服务 + 月度运维健康报告 + 持续迭代",
    priceHint: "¥2,000–5,000 / 月（或 ¥24,000–50,000 / 年）",
    quoteModules: ["diagnosis_poc", "workflow", "training"]
  }
];

export const DOOR_OPENER_72H = {
  title: "《72 小时企业 AI 落地诊断 + 专属原型 Demo》",
  subtitle: "对标 Palantir AIP Bootcamp 的珠三角中小企业破冰敲门砖 —— 不讲空洞概念，3 天拿客户自己的脱敏样本跑出真实效率账",
  tiers: [
    {
      name: "轻量单点破冰版",
      price: "¥9,800",
      target: "20–100 人外贸 / 制造 / 服务企业",
      scope: "锁定 1 个最高频重复卡点（如询盘核价、标书合稿、单据入账），采集 10 份脱敏样本搭出可跑 Demo 并完成前后工时盲测。"
    },
    {
      name: "标准跨岗试点版",
      price: "¥19,800",
      target: "50–300 人制造工厂 / 工程与供应链企业",
      scope: "覆盖 2–3 个关联岗位跟岗访谈，输出完整《企业业务流程图 + AI 成熟度评估》+ 1 套连好私有知识库/校验脚本的交互原型 + 岗位实训。"
    },
    {
      name: "全厂规划旗舰版",
      price: "¥29,800",
      target: "拟申报数字化补贴或分三期建设的骨干企业",
      scope: "全套部门级调研（对标草木蕃 10 系统三期蓝图）+ 2 个高价值 POC 原型盲测 + 分阶段预算/里程碑验收书 + 补贴政策申报协同清单。"
    }
  ],
  timeline: [
    {
      day: "Day 1（0–24h）",
      title: "一线跟岗拆流程 · 锁定真卡点与封存样本",
      points: [
        "不听泛泛汇报，直接让经办人带看最近一笔真实业务（如一封英文询盘从收图到核价审批、一份百页标书从分工到合稿）。",
        "推翻已有工具能解决的伪需求，切出「输入明确、算账可校验、异常有人审」的首个最小闭环。",
        "采集 15–20 份经授权脱敏样本：10 份作开发调试集，5–10 份由业务负责人封存作 Day 3 盲测验收集。"
      ]
    },
    {
      day: "Day 2（24–48h）",
      title: "防幻觉架构拼装 · 检索归 RAG、算账归代码",
      points: [
        "调用总部内部武器库（OOXML 文档引擎、Excel 阈值校验并回溯源表行号、多语种规格 RAG、Tasty API 统一网关）快速拼装专属原型。",
        "严格区分「模型负责非结构化提取/拟稿」与「确定性 Python 代码负责金额、面积、BOM 成本计算」，杜绝大模型瞎编数字。",
        "内置人工复核高亮台：凡置信度不足或触发业务红线的字段自动标黄定位回原件页码/行号。"
      ]
    },
    {
      day: "Day 3（48–72h）",
      title: "封存样本盲测验收 · 算清净工时节省率与二期报价",
      points: [
        "当场用业务负责人手里的封存测试集实跑，按「净工时节省率」（工具运行 + 人工复核 + 纠错返工总耗时 vs 原纯人工耗时）出验收单。",
        "交付可继续试用的原型入口、1 页《三期建设路线图与里程碑报价单》。",
        "若 30 天内签约正式工程项目，72 小时诊断费可 100% 全额抵扣首期开发款！"
      ]
    }
  ],
  channelKit: {
    title: "白牌分销（借船出海）弹药包 · 3:7 / 4:6 渠道分润",
    desc: "面向珠三角手握几百个老板微信的财税代账公司、金蝶/用友 ERP 代理商、跨境物流货代、产业园区招商部：渠道商无需养 AI 团队，直接用我们的白牌诊断器与双轨案例库约见老板，总部兜底现场诊断与工程交付，成交按 3:7 或 4:6 透明分润。"
  },
  subsidyTip: {
    title: "珠三角数字化转型 / 技改补贴杠杆提示",
    desc: "广州、东莞、珠海、佛山、深圳等地针对规上工业及专精特新中小企业设有数字化转型城市试点或技改扶持政策（符合条件项目通常可获软件与实施额 30%–50% 事后奖补，具体以当年市/区工信局申报指南核验为准），售前同步评估可显著降低老板现金决策门槛。"
  }
};

export type PublicOrder = {
  id: string;
  public_title: string;
  industry: string;
  tag: string;
  anonymized_brief: string;
  deliverables: string;
  budget_min_cny: number;
  budget_max_cny: number;
  duration_days: number;
  required_skills: string[];
  min_certification: 1 | 2 | 3;
  status: "open" | "in_progress";
  is_demo: boolean;
  city: string;
};

export const PUBLIC_PROJECT_ORDERS: PublicOrder[] = [
  {
    id: "ord-prd-ppf-quote",
    public_title: "珠三角汽车膜外贸工厂 · 五语种规格检索与英文/阿语询盘自动核价台",
    industry: "外贸与跨境电商",
    tag: "真实样板拆单 · 急招",
    city: "广州 / 佛山（支持远程+1天驻场）",
    anonymized_brief: "客户主营 TPU 漆面保护膜与改色膜出口，拥有 400+ 色卡与多档基材参数。需将现有 PDF/Excel 规格表清洗入库，实现业务员粘贴海外 WhatsApp/邮件询盘即可匹配系列参数、按 MOQ 与幅宽用确定性脚本算出 FOB 报价区间草稿，并生成双语回复。",
    deliverables: "多语种规格知识库 + 询盘解析与确定性核价页面 + 20 份历史询盘盲测报告",
    budget_min_cny: 18000,
    budget_max_cny: 32000,
    duration_days: 18,
    required_skills: ["Next.js", "Python", "RAG", "确定性核价校验", "多语种外贸"],
    min_certification: 2,
    status: "open",
    is_demo: false
  },
  {
    id: "ord-eco-tender-merge",
    public_title: "华南生态环境咨询企业 · 历史标书业绩清洗入库与百页 Word 自动合稿工具",
    industry: "生态与环保",
    tag: "总部拆解模块",
    city: "广州 / 珠海",
    anonymized_brief: "客户市场经营部与生产部每次投标需跨部门拼接上百页技术标与资格商务标。需开发招标文件废标红线提取清单、近三年项目合同/人员证书检索台，以及基于 python-docx (OOXML) 的多章节统一样式自动合稿与页眉目录校验工具。",
    deliverables: "废标条款核查模块 + OOXML 自动合稿可执行工具 + 现场操作培训手册",
    budget_min_cny: 24000,
    budget_max_cny: 45000,
    duration_days: 21,
    required_skills: ["Python", "python-docx / OOXML", "Pydantic", "RAG 溯源"],
    min_certification: 2,
    status: "open",
    is_demo: false
  },
  {
    id: "ord-zhuhai-coa-check",
    public_title: "珠海高栏港新材料企业 · 供应商来料 COA 质检单提取与批次阈值告警",
    industry: "化工与新材料",
    tag: "珠三角制造",
    city: "珠海高栏港",
    anonymized_brief: "质检与采购部门每日接收多家化工原料供应商不同版式的 PDF/扫描版 COA 检测单。需自动提取纯度、水分、粘度等关键指标，与内部受控标准表逐项比对，超阈值或单位不符时自动标红并定位回原 PDF 区域交质检员复核。",
    deliverables: "COA 单据解析校验服务 + 异常行溯源复核界面 + Excel 导出台账",
    budget_min_cny: 20000,
    budget_max_cny: 36000,
    duration_days: 15,
    required_skills: ["OCR / PDF解析", "Python", "openpyxl", "质量异常处理"],
    min_certification: 2,
    status: "open",
    is_demo: false
  },
  {
    id: "ord-crossborder-b2b-leads",
    public_title: "深圳便携户外电子工厂 · 欧美五国 B2B 经销商线索清洗与相关性分级管线",
    industry: "电子与半导体",
    tag: "数据工程模块",
    city: "深圳 / 远程交付",
    anonymized_brief: "针对北美与西欧户外/船用电子垂直渠道，构建合规公开名录清洗、域名与公司主体去重、主营品类三维相关性打分脚本，输出可直接导入 CRM 的分级客户库与首封定制开发信草稿模板。",
    deliverables: "自动化数据清洗评分脚本 + 3,000+ 条去重分级样表 + CRM 导入模板",
    budget_min_cny: 15000,
    budget_max_cny: 26000,
    duration_days: 12,
    required_skills: ["Python", "Pandas / DuckDB", "数据去重清洗", "B2B 外贸获客"],
    min_certification: 1,
    status: "open",
    is_demo: false
  },
  {
    id: "ord-retail-etl-dashboard",
    public_title: "区域酒水快消品牌 · 经销商五万行进销存自动化 ETL 与滞销异常单品看板",
    industry: "食品饮料",
    tag: "经营分析工程",
    city: "远程交付",
    anonymized_brief: "整合各省区渠道每周上报的多格式进销存 Excel 底表，自动完成 SKU 编码对齐、异常负库存拦截、区域×渠道×价格带营收量价归因，并自动标出高费用投入低周转单品。",
    deliverables: "Python 批处理 ETL 管线 + 经营归因 Web 看板 + 周报一键导出",
    budget_min_cny: 16000,
    budget_max_cny: 30000,
    duration_days: 14,
    required_skills: ["Python", "Pandas / NumPy", "财务量价归因", "可视化看板"],
    min_certification: 1,
    status: "open",
    is_demo: false
  },
  {
    id: "ord-dongguan-erp-feishu",
    public_title: "东莞五金模具厂 · 工程图纸换版飞书工位签收闭环与金蝶采购对账助手",
    industry: "通用制造",
    tag: "驻场架构级",
    city: "东莞长安（需每周 2 天驻场）",
    anonymized_brief: "解决客户图纸临时改版后车间晚班误用旧版返工，以及月底供应商送货单与金蝶采购入库单串号核对慢两大痛点。需驻场跟岗梳理工艺签收链路并打通飞书消息卡片与 ERP 对账表。",
    deliverables: "飞书换版签收追踪应用 + 采购送货防串号对账模块 + 车间班组长实训",
    budget_min_cny: 38000,
    budget_max_cny: 68000,
    duration_days: 28,
    required_skills: ["飞书开放平台", "金蝶 ERP 接口", "现场跟岗访谈", "TypeScript / Python"],
    min_certification: 3,
    status: "open",
    is_demo: false
  },
  {
    id: "practice-l1-quote",
    public_title: "【L1 认证考核演练单】外贸五金工厂多 SKU 英文询盘解析与阶梯核价试点",
    industry: "外贸与跨境电商",
    tag: "L1 考核演练 · 免费练手",
    city: "线上沙盒考核",
    anonymized_brief: "使用工作台提供的 10 封脱敏海外买家询盘与标准 BOM 价表，独立完成「非结构化参数提取 + 单位换算确定性核价 + 缺失条件标黄追问」，并提交净工时节省率自测记录即可申请 L1 认证评级。",
    deliverables: "可运行原型仓库 + 10 份样本盲测对比表 + 1 页客户验收单",
    budget_min_cny: 12000,
    budget_max_cny: 25000,
    duration_days: 7,
    required_skills: ["Python / TypeScript", "结构化输出校验", "试点验收设计"],
    min_certification: 1,
    status: "open",
    is_demo: true
  }
];

export const COLD_VISIT_PITCHES = {
  diagnosticQuestions: [
    "能拿最近一笔卡住或返工的真实单子（询盘邮件 / 标书 / 采购对账单），带我从头走到审批签字吗？",
    "这一步每天要花掉团队多少分钟重复复制粘贴？最痛的是做得慢、容易抄错，还是出了错找不到源头？",
    "如果模型提取错了 1 个数字，下游哪个人或哪道规则能在发给客户前拦住它？",
    "你们现在已经买了哪些软件或 AI 工具？为什么一线员工最后还是退回微信传 Excel？",
    "判断两周后的小试点成不成功，业务主管认哪个硬指标（如包含人工复核在内的单笔净耗时、漏检率）？",
    "能不能切出 15 份已结案脱敏历史样本：10 份给我们调程序，5 份锁在您手里三天后当场盲测？",
    "项目上线后由班组里哪位骨干当内部管理员？他平时遇到异常怎么一键回退到原人工流程？",
    "如果第一期单场景把每天 2 小时的杂活压到 15 分钟，二期您最想扩到哪个部门？"
  ],
  scripts: [
    {
      scene: "场景 A｜直接陌拜工厂老板 / 业务总监（3 分钟破冰）",
      opening: "「X总您好，我是国文信息的朱国梁，在珠海/东莞专门帮外贸和制造企业做 AI 现场交付（FDE）。我们不推销通用大模型账号，只解决具体岗位的重复核对——比如上周刚帮一家工程企业把 1.5 天的百页标书排版和表格核对压到了 20 分钟。今天不占用您时间谈大系统，只想请教 3 分钟：咱们现在报价核对、单据入账或资料归档里，哪一步最耗熟手的时间？如果您愿意拿 10 份脱敏旧样本考我们，我们 72 小时内做出能跑的原型当场盲测。」"
    },
    {
      scene: "场景 B｜财税代账 / 金蝶用友 ERP 代理 / 园区渠道转介绍（白牌分润）",
      opening: "「李总，您手里几百个工厂和外贸老板最近肯定常问怎么上 AI，但传统外包太重、纯卖软件又落不了地。我们准备了一套白牌《企业 AI 诊断器 + 珠三角快赢案例包》，您只需以咱们渠道增值服务的名义带我们给老客户做一次 72 小时落地诊断，技术研发、现场实训和验收兜底全由我们总部团队负责，成交后按 3:7 / 4:6 透明分润，还能反哺您原有 ERP/财税续费黏性。」"
    },
    {
      scene: "场景 C｜带着《初步 AI 诊断单》回访跟进（锁下 72h 敲门砖）",
      opening: "「王经理，按昨天在咱们现场看的那笔多规格询盘流程，我整理了一页《检索归知识库、算账归确定性公式、异常归主管复核》的试点草稿。不用先签十几万的大合同，咱们先走一个 ¥9,800 的 72 小时原型诊断，周五下午直接拿您封存的 5 份旧单当场计时对比；如果正式立项，这笔诊断费 100% 全额抵扣首付款。」"
    }
  ]
};

export type TierCard = {
  level: Level | "partner";
  stage: string;
  name: string;
  price: string;
  target: string;
  perks: string[];
};

export const ECOSYSTEM_TIERS: TierCard[] = [
  {
    level: "free",
    stage: "01 引流层",
    name: "免费社群成员",
    price: "免费开放",
    target: "想转型 FDE 的开发者、AI 创业者与企业访客",
    perks: [
      "查询 56,139 家全国企业名录、19,525 个地图点位与珠海首批走访库",
      "查看全国 FDE 招聘数据库、双轨精选案例与脱敏接单大厅需求预览",
      "免费使用本地资料匹配版「企业 AI 诊断器」与「项目报价计算器」",
      "免费阅读 56 页企业 AI 培训基础课件、实训入门实验与 118 条公开实战资料"
    ]
  },
  {
    level: "vip",
    stage: "02 转化层",
    name: "FDE 生态会员（VIP）",
    price: "¥199 – ¥999 / 年",
    target: "正在跑业务谈单的独立开发者与 AI 咨询顾问",
    perks: [
      "解锁自有 Tasty API 网关驱动的流式「企业 AI 深度诊断」与「陌拜话术定制」",
      "解锁大厂 FDE 面经真题库（Palantir / OpenAI / 字节 / 智谱 Case 拆解）与进阶实验",
      "解锁双轨案例底层技术栈、报价底稿、26 项标准服务 SOW 清单与白牌谈单话术",
      "支持通过微信/小鹅通获取一次性兑换码在「我的」页面秒级激活"
    ]
  },
  {
    level: "certified_l1",
    stage: "03–04 筛选与供应链层",
    name: "认证 FDE 工程师（L1 / L2 / L3）",
    price: "实战考核营 ¥999–2,999 / 期 + 接单分成",
    target: "通过盲测样本考核、进入总部后端交付供应链的实战派工程师",
    perks: [
      "L1 助理部署 → L2 独立模块交付 → L3 驻场架构师三级信用派单与分红池",
      "开放「项目接单大厅」真实商业拆单报名、里程碑托管结算与合规灵活用工发薪",
      "调用总部内部武器库（OOXML 合稿引擎、确定性核价脚手架、运维监控探针 SDK）",
      "优先获得全国 FDE 招聘库合作企业直推名额（垂直猎头与高薪驻场租赁机会）"
    ]
  },
  {
    level: "partner",
    stage: "05 渠道与合伙层",
    name: "白牌分销渠道 & 城市合伙人",
    price: "3:7 / 4:6 业绩分润",
    target: "财税代账、ERP 代理商、跨境货代、园区商会及各城市本地团队",
    perks: [
      "获得总部白牌授权《企业 AI 诊断器 + 24 行业双轨案例展示包》直接触达存量老板",
      "本地负责客情破冰与初访，总部提供架构师诊断、72h Demo 搭建与标准化交付兜底",
      "协同珠三角及各地数字化转型/技改补贴申报，共享年度 AI 顾问与 API 管道长期收益"
    ]
  }
];

export const TASTY_API_INFO = {
  name: "Tasty API · 统一模型网关与防飞单管道底座",
  positioning: "连接个人开发者实战工具与 B 端企业交付系统的统一 OpenAI 兼容网关（ARR 持续管道层）",
  highlights: [
    "工作台原生绑定：驱动「企业 AI 诊断器」与「企业陌拜助手」深度流式推理，一行环境变量（OPENAI_API_BASE_URL / OPENAI_API_KEY）无缝切换。",
    "交付脚手架标配：所有派发给 L1–L3 合作工程师的 B 端项目统一接入网关与运维探针，实现按客户/项目统计 Token 消耗、报错告警与版本授权。",
    "三重防飞单护城河：① 技术与网关管道锁（持续赚取模型调用与运维 ARR）；② 公司专票与兜底合同合规锁；③ 里程碑资金托管与工程师信用分红池。"
  ]
};

export const SOP_13_STEPS = [
  ["S01 客户获取", "陌拜/白牌渠道/短视频获客", "客户建档卡"],
  ["S02 企业初访", "与老板对焦核心经营卡点", "初访记录表"],
  ["S03 跟岗调研", "逐岗位还原最近一笔麻烦单", "跟岗需求报告"],
  ["S04 流程拆解", "测算原流程人工分钟数与返工点", "业务流程图"],
  ["S05 智能评估", "划清确定性代码、RAG 与人工边界", "AI 成熟度报告"],
  ["S06 方案报价", "匹配双轨案例与分阶段里程碑", "建设方案与报价单"],
  ["S07 商务签约", "锁定范围、保密协议与验收口径", "合同与 SOW 任务书"],
  ["S08 72h 原型", "用脱敏调试集拼装可交互 POC", "可运行原型 Demo"],
  ["S09 工程开发", "总部架构管控 + 认证 FDE 模块交付", "正式业务系统"],
  ["S10 盲测验收", "封存样本实测净工时节省率与准确率", "双方签字验收单"],
  ["S11 现场实训", "56页课件+11项实验手把手带教骨干", "岗位操作 SOP"],
  ["S12 托管运维", "Tasty API 网关计费与实时探针巡检", "月度运维健康报告"],
  ["S13 资产沉淀", "客户授权脱敏入库反哺武器库与案例", "复用组件与样板卡"]
] as const;
