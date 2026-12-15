export type BenchmarkCompany = {
  id: string;
  name: string;
  category: "FDE 与 AI 交付" | "全球 AI 基础设施" | "AI 应用与自动化" | "国际管理咨询" | "中国企业服务";
  region: string;
  priorityTop8?: boolean;
  positioning: string;
  fdePlaybook: string;
  stealableHook: string;
  url: string;
};

export const BENCHMARK_CATEGORIES = [
  "全部阵营",
  "FDE 与 AI 交付",
  "全球 AI 基础设施",
  "AI 应用与自动化",
  "国际管理咨询",
  "中国企业服务"
] as const;

export const BENCHMARK_40_COMPANIES: BenchmarkCompany[] = [
  // 1. FDE 与 AI 交付 (8)
  {
    id: "bm-palantir",
    name: "Palantir Technologies",
    category: "FDE 与 AI 交付",
    region: "美国 · 全球标杆",
    priorityTop8: true,
    positioning: "全球 FDE 模式鼻祖 · Ontology 数据本体与战情室级企业决策操作系统",
    fdePlaybook: "通过 5 天 AIP Bootcamp 让客户拿真实业务数据当场跑出 1–3 个可用原型，前端派驻 FDSE（前线部署软件工程师）与 Echo（业务架构师）双人组，后端靠高复用底层组件锁死高毛利。",
    stealableHook: "官网极简暗黑战情室视觉 + 把漫长售前改成《72 小时落地诊断 + 原型盲测》标准敲门砖。",
    url: "https://www.palantir.com/platforms/aip/bootcamp"
  },
  {
    id: "bm-distyl",
    name: "Distyl AI",
    category: "FDE 与 AI 交付",
    region: "美国（Palantir 校友创立）",
    priorityTop8: true,
    positioning: "Architecting the AI-Native Enterprise · 面向核心业务指标负责的企业 AI 工程伙伴",
    fdePlaybook: "与 OpenAI 深度战略合作，不卖泛泛咨询 PPT，直接派驻资深 AI 工程师进驻世界 500 强核心运营链路（理赔、供应链、客服），以真金白银的财务 ROI 定价。",
    stealableHook: "「Engineering the AI-Native Enterprise」品牌叙事 + 每张案例卡只讲硬核业务指标变化，彻底甩掉廉价外包感。",
    url: "https://www.distyl.ai/case-studies"
  },
  {
    id: "bm-tribe",
    name: "Tribe AI",
    category: "FDE 与 AI 交付",
    region: "美国",
    priorityTop8: true,
    positioning: "顶尖 AI 工程师网络与定制企业交付平台（最贴近我们的双边供应链模型）",
    fdePlaybook: "汇聚来自顶尖科技公司的实战 AI 专家池，由总部负责客户需求诊断、架构把控与项目管理，按项目模块灵活组建精锐小分队交付（代表案例 Galley 单据自动录入 10分钟→<1分钟）。",
    stealableHook: "「总部控架构与验收 + 认证专家池按模块拆单交付」的人才供应链组织方式与标准案例卡结构。",
    url: "https://www.tribe.ai/case-studies"
  },
  {
    id: "bm-turing",
    name: "Turing",
    category: "FDE 与 AI 交付",
    region: "美国",
    priorityTop8: true,
    positioning: "全球 AI 开发者筛选认证、模型训练与企业级 AI 部署供应链平台",
    fdePlaybook: "用自动化技术测评 + 实战考核把全球分散开发者分级认证，既做企业定制 AI 应用部署，又提供按人月计费的资深工程师驻场租赁（Staff Augmentation）。",
    stealableHook: "L1–L3 自动化能力认证闯关 + 信用分派单 + 垂直猎头与驻场租赁双重变现。",
    url: "https://www.turing.com/enterprise-ai"
  },
  {
    id: "bm-tenex",
    name: "Tenex",
    category: "FDE 与 AI 交付",
    region: "美国",
    positioning: "AI-First 软件工程与企业自动化突击交付服务商",
    fdePlaybook: "配备内部自研 AI 开发脚手架，按周迭代交付可运行生产系统并采用灵活订阅/成果导向收费。",
    stealableHook: "用内部脚手架把 1 个月开发周期压到 5 天，按价值而非工时死磕报价。",
    url: "https://www.tenex.co/"
  },
  {
    id: "bm-dplyz",
    name: "Dplyz / FWD Deployment 生态",
    category: "FDE 与 AI 交付",
    region: "欧美",
    positioning: "专注前线部署工程师（FDE）团队组建、驻场实施与服务商目录",
    fdePlaybook: "聚焦传统行业最后一公里系统打通与驻场落地支持。",
    stealableHook: "垂直 FDE 赛道心智卡位与行业服务目录分类。",
    url: "https://fwddeployment.com/"
  },
  {
    id: "bm-micro1",
    name: "micro1",
    category: "FDE 与 AI 交付",
    region: "美国",
    positioning: "AI 驱动的全球工程师自动化面试认证与按需派驻网络",
    fdePlaybook: "用标准化实战考核快速筛选认证全球工程师，解决企业用人信任成本。",
    stealableHook: "个人接单信用主页 + 标准化技能勋章展示。",
    url: "https://www.micro1.ai/"
  },
  {
    id: "bm-ode",
    name: "Ode Partners",
    category: "FDE 与 AI 交付",
    region: "美国",
    positioning: "精品数据工程与企业实战派驻交付联盟",
    fdePlaybook: "小而精的架构师带队配合弹性专家网络，深度绑定客户长期运维顾问合约。",
    stealableHook: "交付转「年度外部 AI 顾问会员」锁定连续性现金流。",
    url: "https://fwddeployment.com/"
  },

  // 2. 全球 AI 基础设施 (8)
  {
    id: "bm-openai",
    name: "OpenAI Enterprise",
    category: "全球 AI 基础设施",
    region: "美国 · 全球标杆",
    priorityTop8: true,
    positioning: "前沿大模型底座 + 自建 FDE 团队与头部企业共建 Evals 评测闭环",
    fdePlaybook: "派驻 FDE 进驻摩根士丹利、Crete 财税等客户现场，把专家每次手工修改建议值的记录转化为自动化回归评测集（Evals-driven development）。",
    stealableHook: "客户故事分类叙事 +「保留原建议值 vs 人工修改值」构建零幻觉评估飞轮。",
    url: "https://openai.com/business/customer-stories/"
  },
  {
    id: "bm-anthropic",
    name: "Anthropic Enterprise",
    category: "全球 AI 基础设施",
    region: "美国",
    positioning: "高安全可控企业级 Claude 模型、MCP 协议与复杂文档/代码工程",
    fdePlaybook: "强调低幻觉引用溯源、工具调用可靠性与长文档审阅合规。",
    stealableHook: "工单与文档助手必须去底层业务记录核验真实写入结果的验收准则。",
    url: "https://claude.com/customers"
  },
  {
    id: "bm-scale",
    name: "Scale AI",
    category: "全球 AI 基础设施",
    region: "美国",
    positioning: "企业数据引擎与行业专属 GenAI 平台（Enterprise Data & Evals）",
    fdePlaybook: "以高质量业务黄金测试集与专家标注复核（RLHF/Human-in-the-loop）构筑企业护城河。",
    stealableHook: "把「隔离调试集 + 业务主管封存盲测集」写进标准交付 SOP。",
    url: "https://scale.com/enterprise"
  },
  {
    id: "bm-databricks",
    name: "Databricks",
    category: "全球 AI 基础设施",
    region: "美国",
    positioning: "湖仓一体数据智能底座与企业复合 AI 系统（Compound AI Systems）",
    fdePlaybook: "倡导企业级 AI 不是单靠裸调大模型，而是「检索 + 确定性规则代码 + 权限治理 + 评测监控」的复合工程。",
    stealableHook: "检索归 RAG、算账归确定性代码、异常裁决归人的复合工程架构图。",
    url: "https://www.databricks.com/customers"
  },
  {
    id: "bm-snowflake",
    name: "Snowflake Cortex",
    category: "全球 AI 基础设施",
    region: "美国",
    positioning: "云端企业数据仓原生内嵌 AI 分析与自然语言查数",
    fdePlaybook: "数据不出受控边界，直接在干净结构化底表上跑智能分析与异常预警。",
    stealableHook: "先用 ETL 洗干净进销存底表，再接经营归因看板与问答。",
    url: "https://www.snowflake.com/en/customers/"
  },
  {
    id: "bm-google-cloud",
    name: "Google Cloud Vertex AI",
    category: "全球 AI 基础设施",
    region: "美国",
    positioning: "全栈企业级多模态模型、文档理解与搜索接地（Grounding）平台",
    fdePlaybook: "强调事实接地（Grounding）与多模态扫描件/音视频时间戳高速解析。",
    stealableHook: "外业长录音/视频时间戳切分与原件坐标高亮溯源。",
    url: "https://cloud.google.com/ai"
  },
  {
    id: "bm-microsoft",
    name: "Microsoft Copilot Studio",
    category: "全球 AI 基础设施",
    region: "美国",
    positioning: "深度嵌入 Office / Excel / Word / ERP 日常办公流的智能副驾驶",
    fdePlaybook: "寄生在财务与文员每天打开的表格、邮件和审批流中（如 Asurion 采购发票过账前防串号核对）。",
    stealableHook: "绝不逼一线员工记新后台密码，直接产出标准 Word/Excel 或嵌进企微飞书。",
    url: "https://www.microsoft.com/en/customers/"
  },
  {
    id: "bm-aws",
    name: "AWS Bedrock & GenAI Loft",
    category: "全球 AI 基础设施",
    region: "美国",
    positioning: "多模型统一路由网关、企业安全隔离与联合创新实验室",
    fdePlaybook: "通过统一 API 路由支持多模型热切换与成本治理。",
    stealableHook: "Tasty API 统一网关多模型路由 + 按客户/部门独立统计 Token 管道账单。",
    url: "https://aws.amazon.com/bedrock/"
  },

  // 3. AI 应用与自动化 (8)
  {
    id: "bm-uipath",
    name: "UiPath",
    category: "AI 应用与自动化",
    region: "美国/全球",
    positioning: "全球 RPA + Agentic Automation 领军者（无 API 老旧系统连接器）",
    fdePlaybook: "用屏幕自动化连接没有开放接口的传统 ERP、网银与海关报关系统，叠加 AI 文档理解（IDP）。",
    stealableHook: "老旧金蝶/用友/电商后台免开昂贵接口，RPA 导表 + Python 秒级勾稽。",
    url: "https://www.uipath.com/resources/automation-case-studies"
  },
  {
    id: "bm-glean",
    name: "Glean",
    category: "AI 应用与自动化",
    region: "美国",
    positioning: "企业级跨系统权限感知 AI 搜索与知识助手独角兽",
    fdePlaybook: "严格继承员工原有文档访问权限，跨网盘、IM、工单系统统一检索并强制引用出处。",
    stealableHook: "按岗位隔离知识库可见范围（销售看价表、财务看底价、车间看工艺卡）。",
    url: "https://www.glean.com/"
  },
  {
    id: "bm-sierra",
    name: "Sierra AI",
    category: "AI 应用与自动化",
    region: "美国",
    positioning: "面向结果计费（Outcome-based Pricing）的企业级客户服务 Agent",
    fdePlaybook: "不仅回答问题，还能在安全护栏内查单、改地址、办退换，并首创按成功解决工单结果收费。",
    stealableHook: "优质大客户可推「基础部署费 + 提效/增量分润」模式降低首次决策阻力。",
    url: "https://sierra.ai/"
  },
  {
    id: "bm-harvey",
    name: "Harvey AI",
    category: "AI 应用与自动化",
    region: "美国",
    positioning: "律所与合规招投标领域高严谨度文档审查 AI 标杆",
    fdePlaybook: "将百页合同与尽调文件拆解为逐条核查矩阵，每一句风险提示都绑定原文条款跳转。",
    stealableHook: "百页招标书星号废标红线核查矩阵 + 合同履约风险逐条对比。",
    url: "https://www.harvey.ai/"
  },
  {
    id: "bm-servicenow",
    name: "ServiceNow",
    category: "AI 应用与自动化",
    region: "美国",
    positioning: "企业内部 IT、HR、设备巡检与跨部门工单流转引擎",
    fdePlaybook: "把口头求助变成可追踪认领人、SLA 超时升级和结案归档的标准工单闭环。",
    stealableHook: "车间/售后异常语音拍照 30 秒建单 + 超时自动升级车间主任。",
    url: "https://www.servicenow.com/"
  },
  {
    id: "bm-salesforce",
    name: "Salesforce Agentforce",
    category: "AI 应用与自动化",
    region: "美国",
    positioning: "全球 CRM 霸主 · 销售线索评分、询盘跟进与商机复盘自动化",
    fdePlaybook: "围绕客户全生命周期沉淀每一次沟通纪要、异议处理与报价版本。",
    stealableHook: "离场 1 分钟口述访后复盘，自动提取客户承诺样本与下次跟进日并生成微信确认短讯。",
    url: "https://www.salesforce.com/"
  },
  {
    id: "bm-c3ai",
    name: "C3.ai",
    category: "AI 应用与自动化",
    region: "美国",
    positioning: "面向能源、制造、国防的行业预置企业 AI 应用套件",
    fdePlaybook: "按垂直行业打包现成预测性维护、库存优化与供应链预警套件，以高单价软件+服务签约。",
    stealableHook: "对外展示 24 大行业完整解决方案矩阵，树立国际化科技品牌牌面。",
    url: "https://c3.ai/"
  },
  {
    id: "bm-workato",
    name: "Workato",
    category: "AI 应用与自动化",
    region: "美国",
    positioning: "企业级 iPaaS 系统集成与跨应用自动化编排中枢",
    fdePlaybook: "预置上千个 SaaS 与数据库触发器，把定制集成功夫标准化为可复用 Recipe（配方）。",
    stealableHook: "每交付一单强制把通用连接器沉淀进总部组件武器库，越做毛利越高。",
    url: "https://www.workato.com/"
  },

  // 4. 国际管理咨询 (8)
  {
    id: "bm-accenture",
    name: "Accenture（埃森哲）",
    category: "国际管理咨询",
    region: "全球标杆",
    priorityTop8: true,
    positioning: "全球最大数字化与企业 AI 转型咨询与规模化交付巨头",
    fdePlaybook: "一套标准化服务目录（Service Catalog）+ 行业成熟度评估模型 + 分阶段里程碑（一期试点、二期推广、三期托管运维）掌控超高客单价与长期续约。",
    stealableHook: "学习其 26 项标准化服务目录包装法、13 步交付 SOP 与分期里程碑商务控盘。",
    url: "https://www.accenture.com/"
  },
  {
    id: "bm-deloitte",
    name: "Deloitte FDE Practice（德勤前沿部署）",
    category: "国际管理咨询",
    region: "全球",
    positioning: "将传统管理咨询与驻场 FDE 快速工程原型结合的混合交付先锋",
    fdePlaybook: "派驻工程师与设计师直接坐进客户一线发现真正阻碍切换的迁移痛点（如旧数字资产自动映射试迁）。",
    stealableHook: "咨询诊断不停留在纸面，当周直接交出带人工复核入口的可运行迁移工具。",
    url: "https://www.deloitte.com/"
  },
  {
    id: "bm-bcgx",
    name: "BCG X",
    category: "国际管理咨询",
    region: "全球",
    positioning: "波士顿咨询旗下科技构建与 AI 产品孵化部门（从项目孵化行业产品）",
    fdePlaybook: "在服务头部客户定制项目的同时，提炼行业共性痛点联合孵化标准化垂直软件产品。",
    stealableHook: "把前 20 家外贸/工厂定制交付当成「需求实验室」，提炼孵化《外贸 AI 操作系统》SaaS。",
    url: "https://www.bcg.com/x"
  },
  {
    id: "bm-quantumblack",
    name: "QuantumBlack（麦肯锡 AI）",
    category: "国际管理咨询",
    region: "全球",
    positioning: "麦肯锡旗下高管级数据科学、运筹优化与生成式 AI 交付机构",
    fdePlaybook: "用开源工程规范（如 Kedro 数据管线标准）统一全球数百名驻场工程师的代码交付质量。",
    stealableHook: "规定所有接单 FDE 必须基于总部统一脚手架开发，保证可维护可交接。",
    url: "https://www.mckinsey.com/capabilities/quantumblack"
  },
  {
    id: "bm-ibm-consulting",
    name: "IBM Consulting",
    category: "国际管理咨询",
    region: "全球",
    positioning: "大型传统企业混合云、私有化部署与高合规数据治理专家",
    fdePlaybook: "主打局域网/私有化安全边界与遗留核心系统稳态集成。",
    stealableHook: "针对担心图纸和标书泄密的制造/工程老板，提供本地处理优先与严格权限隔离承诺。",
    url: "https://www.ibm.com/consulting"
  },
  {
    id: "bm-capgemini",
    name: "Capgemini（凯捷）",
    category: "国际管理咨询",
    region: "欧洲/全球",
    positioning: "工业制造、汽车与零售供应链数字化工程实施龙头",
    fdePlaybook: "深耕车间制造工程变更、供应链协同与跨区域交付中心调度。",
    stealableHook: "总部高阶架构师驻场定方案 + 远程认证工程师分模块高性价比开发。",
    url: "https://www.capgemini.com/"
  },
  {
    id: "bm-cognizant",
    name: "Cognizant",
    category: "国际管理咨询",
    region: "美国/全球",
    positioning: "大规模业务流程托管运营（BPO + AI）与系统持续运维服务商",
    fdePlaybook: "项目上线只是开始，长期代管知识库更新、模型调优与日常异常处理赚稳定月费。",
    stealableHook: "交付后顺势签下每月 ¥2,000–5,000 的系统托管与知识库更新运维合约。",
    url: "https://www.cognizant.com/"
  },
  {
    id: "bm-pwc",
    name: "PwC AI & Tax Tech",
    category: "国际管理咨询",
    region: "全球",
    positioning: "财税审计合规与企业内控数字化领军机构",
    fdePlaybook: "依托深厚财税合规信任切入企业核心账务、票据核查与风险预警。",
    stealableHook: "联合本地财税代账所与审计渠道开展「白牌 AI 赋能」，直接借用财税对老板的天然信任。",
    url: "https://www.pwc.com/"
  },

  // 5. 中国企业服务 (8)
  {
    id: "bm-feishu",
    name: "飞书（Feishu）",
    category: "中国企业服务",
    region: "中国 · 本土标杆",
    priorityTop8: true,
    positioning: "中国先进制造、出海消费与连锁企业的一线业务协同与 AI 落地标杆",
    fdePlaybook: "用「业务效率顾问 + 多维表格/飞书 AI 轻量搭建」切入海底捞、安克创新、科沃斯、中国飞鹤一线班组，讲透「一线工人真能用起来」的中国本土故事。",
    stealableHook: "全面拆解飞书公开案例库，改写为珠三角中小企业 2 周可落地的轻量化同款方案。",
    url: "https://www.feishu.cn/customers?tag=AI"
  },
  {
    id: "bm-yingdao",
    name: "影刀 RPA",
    category: "中国企业服务",
    region: "中国 · 本土标杆",
    priorityTop8: true,
    positioning: "最懂中国中小电商、外贸、鞋服与制造业财务自动化的实战派标杆",
    fdePlaybook: "服务百丽、九牧、特步及数万家中小电商工厂，直击抖店/拼多多/1688/金蝶无接口手工搬数据痛点，兼顾工具订阅与现场培训赋能。",
    stealableHook: "用影刀验证过的高频付费场景（多店对账、订单录入、差评分析）作为珠三角首单快赢切口。",
    url: "https://www.yingdao.com/case/list"
  },
  {
    id: "bm-volcengine",
    name: "火山引擎（字节跳动）",
    category: "中国企业服务",
    region: "中国",
    positioning: "高性价比豆包大模型底座、HiAgent 企业平台与大规模 FDE 招聘先行者",
    fdePlaybook: "在国内率先大规模扩招前线部署工程师（FDE），以极低推理成本+驻场场景共建打透汽车、终端与消费赛道。",
    stealableHook: "跟踪其国内 FDE 岗位技能要求与实战打法，反哺我们的招聘库与认证考核营。",
    url: "https://www.volcengine.com/"
  },
  {
    id: "bm-tencent-cloud",
    name: "腾讯云（企微生态 + 知识引擎）",
    category: "中国企业服务",
    region: "中国华南",
    positioning: "连接微信/企业微信私域获客与内部知识问答的华南本土主力生态",
    fdePlaybook: "围绕珠三角外贸、零售与制造老板每天离不开的微信/企业微信打通客服、导购与内部审批。",
    stealableHook: "所有交付给中小老板的通知、日报、审批与知识问答优先接进企业微信。",
    url: "https://cloud.tencent.com/"
  },
  {
    id: "bm-aliyun",
    name: "阿里云百炼",
    category: "中国企业服务",
    region: "中国",
    positioning: "通义千问开源生态与政企/制造业云端+一体机私有化交付主力",
    fdePlaybook: "兼顾公有云 API 敏捷验证与本地显卡私有化开源模型部署。",
    stealableHook: "涉密图纸与工程标书客户可采用本地开源模型 + 局域网部署消除顾虑。",
    url: "https://www.aliyun.com/"
  },
  {
    id: "bm-huawei-cloud",
    name: "华为云工业智能",
    category: "中国企业服务",
    region: "中国（东莞/深圳大本营）",
    positioning: "深耕珠三角工业质检、排产优化与制造业数字化转型城市试点",
    fdePlaybook: "深度绑定各地工信局中小企业数字化转型试点政策与园区产业集群。",
    stealableHook: "在广州、东莞、珠海售前话术中融入当地工信局数字化改造补贴协同评估。",
    url: "https://www.huaweicloud.com/"
  },
  {
    id: "bm-baidu-cloud",
    name: "百度智能云千帆",
    category: "中国企业服务",
    region: "中国",
    positioning: "物流、金融、公共事业知识中台与在线智能客服规模化落地代表",
    fdePlaybook: "围绕德邦快递、浦发银行等构建知识中台与客服工单分流标准架构。",
    stealableHook: "高风险业务问题自动拒答转人工坐席的安全护栏设计。",
    url: "https://cloud.baidu.com/case/index.html"
  },
  {
    id: "bm-shizai",
    name: "实在智能",
    category: "中国企业服务",
    region: "中国",
    positioning: "IPA / Agent 数字员工与财税、政务、制造业跨屏幕操作自动化",
    fdePlaybook: "大力发展全国各地软件代理商与财税渠道伙伴分销标准数字员工包。",
    stealableHook: "给珠三角财税公司、金蝶用友代理商提供 3:7 分润白牌弹药包快速裂变获客。",
    url: "https://www.ai-indeed.com/"
  }
];

export type ArsenalComponent = {
  id: string;
  code: string;
  name: string;
  category: "文档与标书工程" | "外贸与获客引擎" | "业财与数据核对" | "中台脚手架与探针";
  fromZeroDays: number;
  withArsenalDays: number;
  summary: string;
  architecture: string;
  stack: string[];
  quoteModuleIds: string[];
  access: "free" | "vip" | "certified_l1";
  snippet: string;
};

export const ARSENAL_COMPONENTS: ArsenalComponent[] = [
  {
    id: "ars-ooxml-merger",
    code: "WP-01",
    name: "OOXML 多源 Word 标书自动合稿与废标红线核查器",
    category: "文档与标书工程",
    fromZeroDays: 15,
    withArsenalDays: 3,
    summary: "源自草木蕃试点实战：将多人分头编写的技术标、资格商务标统一刷入受控母版样式树，自动排查断链目录与星号废标漏项。",
    architecture: "招标 PDF 评分表提取 → 废标红线逐项核查矩阵 → python-docx 底层样式树归一化合并 → 页眉版本与目录自检清单",
    stack: ["Python 3.11+", "python-docx (OOXML)", "Pydantic", "RAG 页码溯源"],
    quoteModuleIds: ["doc_ocr", "knowledge", "workflow"],
    access: "free",
    snippet: `# WP-01 OOXML 合稿核心契约\ninput: master_template.docx + chapters/*.docx + redlines.json\npipeline:\n  1. normalize_styles(heading_1..3, table_grid, caption_seq)\n  2. verify_redline_clauses(tender_stars, evidence_pages)\n  3. emit merged_bid_v1.docx + audit_checklist.xlsx`
  },
  {
    id: "ars-excel-row-tracer",
    code: "WP-02",
    name: "Excel 台账确定性复算与源表异常行号定位引擎",
    category: "业财与数据核对",
    fromZeroDays: 10,
    withArsenalDays: 2,
    summary: "严禁大模型做加减乘除！针对林分小班统计表、车间日报、财务对账表执行恒等式与上下限校验，报错精确到 Sheet 与单元格行号。",
    architecture: "多源 .xlsx 读取 (openpyxl) → 单位换算与加总恒等确定性校验 → 输出带源表坐标 (Sheet!Row) 的红黄绿复核单",
    stack: ["Python", "openpyxl", "Pandas", "确定性规则引擎"],
    quoteModuleIds: ["doc_ocr", "data"],
    access: "free",
    snippet: `# WP-02 确定性校验输出格式\n{\n  "file": "外业小班统计表_03.xlsx",\n  "cell": "小班明细!G142",\n  "rule": "分项面积之和 !== 总面积 (差额 +1.85 亩)",\n  "action": "REQUIRED_HUMAN_CHECK"\n}`
  },
  {
    id: "ars-multilingual-bom-quote",
    code: "WP-03",
    name: "外贸多语种（含阿语 RTL）规格检索与 BOM 阶梯核价台",
    category: "外贸与获客引擎",
    fromZeroDays: 18,
    withArsenalDays: 4,
    summary: "源自 YUNNIAN 与珠三角制造样板：粘贴海外 WhatsApp/邮件非标询盘，自动匹配厂内 SKU 参数并走确定性公式计算 FOB 阶梯价草稿。",
    architecture: "多语种询盘解析 → 规格字典对齐（缺失参数自动生成补问话术）→ 原料×损耗×汇率×阶梯毛利确定性算价 → 主管审批导出双语报价单",
    stack: ["Next.js", "TypeScript", "Python BOM Engine", "Tasty API 网关"],
    quoteModuleIds: ["multilingual_trade", "knowledge", "workflow"],
    access: "free",
    snippet: `# WP-03 防幻觉外贸核价铁律\nllm_role: "extract_specs_only" # 仅提取厚度/幅宽/数量/目的港\npricing_role: "deterministic_code" # fob = ((raw_cost * loss_factor + process_fee) / fx_rate) / (1 - target_margin)\nunknown_craft_policy: "FLAG_YELLOW_FOR_SUPERVISOR"`
  },
  {
    id: "ars-split-screen-ocr",
    code: "WP-04",
    name: "COA 质检单 / 送货单 / 发票左右分屏高亮复核工作台",
    category: "文档与标书工程",
    fromZeroDays: 16,
    withArsenalDays: 3,
    summary: "复刻 Galley × Tribe AI 与高栏港化工样板：左侧原 PDF 坐标框高亮，右侧提取表格 + ERP 物料编码匹配，文员 15 秒审完一单直接导金蝶。",
    architecture: "多版式 PDF/扫描件解析 → 四元组防串号物料对齐 → 左右分屏差异标红 → 一键导出金蝶/用友标准入库模板",
    stack: ["React 分屏标注", "OCR 坐标框", "ERP 主数据映射", "openpyxl"],
    quoteModuleIds: ["doc_ocr", "integration"],
    access: "vip",
    snippet: `# WP-04 采购防串号四元组匹配键\nmatch_key = (supplier_tax_id, vendor_part_no, po_line_no, uom_ratio)\nif confidence < 0.92 or price_delta > tolerance:\n    route_to("split_screen_human_review")`
  },
  {
    id: "ars-50k-etl-attribution",
    code: "WP-05",
    name: "50,000 行多渠道进销存自动化 ETL 与高库低毛利归因包",
    category: "业财与数据核对",
    fromZeroDays: 12,
    withArsenalDays: 2,
    summary: "无需渠道改表格格式，自动完成异构列名映射、负库存拦截、区域×渠道×价格带量价结构归因，自动圈出吃利润的滞销异常单品。",
    architecture: "多省经销商原始 Excel 投递 → SKU 别名归一化字典 → 量价结构三因子分解 → 异常四象限周报自动推送",
    stack: ["Python", "Pandas / NumPy / DuckDB", "可视化归因看板"],
    quoteModuleIds: ["data", "workflow"],
    access: "vip",
    snippet: `# WP-05 异常单品自动圈选条件\nanomalies = df[\n  (df["promo_spend_pct"] > p75_spend) &\n  (df["inventory_turnover_days"] > 60) &\n  (df["gross_margin_pct"] < target_margin - 0.08)\n]`
  },
  {
    id: "ars-crossborder-b2b-cleaner",
    code: "WP-06",
    name: "欧美五国 B2B 经销商自动化去重与三维相关性分级管线",
    category: "外贸与获客引擎",
    fromZeroDays: 10,
    withArsenalDays: 2,
    summary: "源自便携声呐 5,200 条线索工程：域名与企业主体归一化去重、剔除纯 C 端商超死链，按专营度输出 A/B/C 优先级与定制破冰信。",
    architecture: "多源名录导入 → 主域名/电话/公司名指纹去重 → 垂直品类三维打分 → CRM 导入包与角色差异化开发信",
    stack: ["Python", "DuckDB", "域名指纹清洗", "B2B 分层外联"],
    quoteModuleIds: ["data", "multilingual_trade"],
    access: "vip",
    snippet: `# WP-06 三维渠道角色打分\nroles = ["specialty_retailer", "regional_distributor", "install_retrofit_shop"]\nscore = 0.5 * category_fit + 0.3 * b2b_signal + 0.2 * contact_completeness`
  },
  {
    id: "ars-wecom-feishu-rag-bot",
    code: "WP-07",
    name: "企微 / 飞书带页码溯源与版本控制的车间/售后知识问答 Bot",
    category: "中台脚手架与探针",
    fromZeroDays: 14,
    withArsenalDays: 3,
    summary: "海底捞/飞鹤轻量化同款：寄生在员工现成企微/飞书群，仅检索受控现行生效 SOP，回答强制附制度页码与生效日，超纲自动转人工班长。",
    architecture: "受控文档生效版本库 → 混合检索 (BM25 + Vector) → 强制页码引用校验 → 企微/飞书消息卡片 + 未命中周更池",
    stack: ["企微/飞书 Webhook", "混合 RAG", "版本状态锁", "人工转接兜底"],
    quoteModuleIds: ["knowledge", "agent", "integration"],
    access: "certified_l1",
    snippet: `# WP-07 受控文档准入过滤\nSELECT chunk, page_no, doc_version FROM kb_chunks\nWHERE status = 'ACTIVE_APPROVED' AND dept_scope @> ARRAY[$user_dept]\n-- 严禁检索 ARCHIVED 或 DRAFT 状态文档`
  },
  {
    id: "ars-asr-timestamp-lexicon",
    code: "WP-08",
    name: "外业踏勘 / 车间巡检长录音时间戳切分与专业词库对照管线",
    category: "文档与标书工程",
    fromZeroDays: 12,
    withArsenalDays: 3,
    summary: "解决方言口音与生僻物种/物料牌号转写同音错字：按静音切分毫秒级时间戳，结合专业词库候选提示，点击即可回听原录音切片确认。",
    architecture: "音频静音分段 → ASR 转写带时间戳 → 行业术语/物种词库近音检索 → 低置信度橙色标记一键回听核准",
    stack: ["ASR 时间戳切分", "专业术语词库", "音频切片回听", "人工签字入库"],
    quoteModuleIds: ["doc_ocr", "knowledge"],
    access: "certified_l1",
    snippet: `# WP-08 音频切片溯源记录\n{ "segment": "04:12.4 - 04:26.8", "raw_asr": "...", "lexicon_candidates": ["红树林秋茄", "..."], "verified_by": "外业组长" }`
  },
  {
    id: "ars-tasty-gateway-probe",
    code: "WP-09",
    name: "Tasty API 统一计费网关 SDK + 总部实时运维防飞单探针",
    category: "中台脚手架与探针",
    fromZeroDays: 14,
    withArsenalDays: 1,
    summary: "所有派单给合作 FDE 工程师的必接底座：统一路由模型调用赚持续 Token 管道费（ARR），脱敏上报健康心跳，报错总部比客户先知晓。",
    architecture: "客户系统服务端 → Tasty API 项目专属路由 Key → 脱敏耗时/拦截计数探针上报 → 断网自动降级本地规则开关",
    stack: ["OpenAI 兼容网关", "Telemetry 心跳探针", "License 授权校验", "平滑降级开关"],
    quoteModuleIds: ["integration"],
    access: "certified_l1",
    snippet: `// WP-09 总部标准交付脚手架接入\nconst gateway = createTastyGateway({\n  baseURL: process.env.OPENAI_API_BASE_URL,\n  projectKey: process.env.FDE_PROJECT_LICENSE,\n  telemetry: { reportLatency: true, stripPII: true, fallbackMode: "local_rules" }\n});`
  }
];

export type QuizQuestion = {
  id: string;
  title: string;
  scenario: string;
  options: { key: string; text: string }[];
  correct: string;
  explanation: string;
};

export const CERTIFICATION_QUIZ: QuizQuestion[] = [
  {
    id: "q1-anti-hallucination",
    title: "场景一｜五金外贸厂多型号询盘核价防幻觉架构",
    scenario: "一家东莞五金外贸厂希望把海外买家的 PDF/英文邮件询盘变成 FOB 报价单。以下哪种技术分工符合国文 FDE 生产交付铁律？",
    options: [
      { key: "A", text: "把历史报价单全喂给大模型，让大模型在一段 Prompt 里直接算出最终美金总价并自动发邮件给客户" },
      { key: "B", text: "LLM/OCR 仅负责提取尺寸材质参数并经 Pydantic 校验单位；原料损耗、汇率与阶梯毛利 100% 走确定性 Python 公式，未知非标工艺标黄交核价主管审批" },
      { key: "C", text: "要求工厂先花半年重构全套 SAP ERP 系统，等所有数据完美标准化后再启动 AI 试点" },
      { key: "D", text: "遇到客户邮件没写表面处理工艺时，让模型按行业常见默认值自动填上以便凑齐报价表" }
    ],
    correct: "B",
    explanation: "核心铁律：检索归 RAG、算账归确定性代码、异常溯源与裁决归人。绝不能让大模型心算金额或脑补缺失工艺。"
  },
  {
    id: "q2-blind-test-metric",
    title: "场景二｜72 小时原型盲测与「净工时节省率」验收口径",
    scenario: "草木蕃同款多源文档/表格试点验收时，原人工处理 5 份封存样本耗时 150 分钟。新工具运行耗时 3 分钟，经办人逐项核对标黄项耗时 17 分钟，修正 1 处原件模糊返工耗时 10 分钟。正确的净工时节省率口径是？",
    options: [
      { key: "A", text: "只算模型运行那 3 分钟，宣称效率提升 50 倍（节省 98%）" },
      { key: "B", text: "新流程全口径总耗时 = 运行 3 + 人工复核 17 + 返工 10 = 30 分钟，对比原流程 150 分钟，净工时节省率为 80%（节省 120 分钟）" },
      { key: "C", text: "用开发调试时喂过的那 10 份熟样本来测速，不用业务主管封存的样本" },
      { key: "D", text: "不需要掐表计时，让参与试用的员工填一张主观满意度打分表即可签字收尾款" }
    ],
    correct: "B",
    explanation: "只有把工具运行、人工复核与异常返工全部计入新流程总耗时，并用业务负责人手里的封存盲测集当场对比，老板才真正信服认账。"
  },
  {
    id: "q3-first-visit-pivot",
    title: "场景三｜30 分钟陌生企业跟岗访谈与伪需求纠偏",
    scenario: "首次进厂拜访一家工程企业，老板一上来就说「帮我做个全网自动搜招标信息的 AI」。跟岗 5 分钟发现市场部早买了成熟搜标软件，每天推送根本看不完。此时 FDE 最该怎么做？",
    options: [
      { key: "A", text: "顺着老板意思继续报价开发一套爬虫搜标系统，先签下合同再说" },
      { key: "B", text: "直接告诉老板他们不需要任何 AI，结束拜访离开" },
      { key: "C", text: "当场礼貌纠偏，请经办人拿最近一份决定要投的百页标书，顺着「排查废标红线 → 找历史业绩 → 多人 Word 合稿排版」走到封标前夜，揪出耗时 1.5 天的真堵点做 72h 试点" },
      { key: "D", text: "向老板推销一套涵盖全公司 16 个部门的大中台三年战略咨询报告" }
    ],
    correct: "C",
    explanation: "Follow one transaction（跟着一笔真实麻烦单从头走到尾），推翻已有工具能解决的伪需求，锁定高痛感、输入明确、可盲测判定的最小闭环。"
  },
  {
    id: "q4-gateway-anti-bypass",
    title: "场景四｜认证 FDE 接单交付规范与总部运维探针底座",
    scenario: "作为认证 FDE 工程师承接总部拆解的 B 端企业模块时，以下哪项符合交付脚手架与长期稳定运维要求？",
    options: [
      { key: "A", text: "把个人临时 API Key 硬编码写在前端 React 组件里交付给客户" },
      { key: "B", text: "服务端统一接入总部 Tasty API 兼容网关与脱敏运维探针（不上传客户业务敏感原文），并保留断网/配额耗尽时一键导出标准 Excel 的平滑回退开关" },
      { key: "C", text: "上线后强制关闭客户原有的 Excel 导入导出通道，断网时全厂停工等待修复" },
      { key: "D", text: "无需编写岗位操作 SOP，口头教一位文员用一次就算交付完毕" }
    ],
    correct: "B",
    explanation: "服务端统一网关路由 + PII 脱敏健康探针 + 极端故障平滑回退开关 + 岗位内训种子与操作手册，是保障 30 家企业并行交付不翻车的铁律。"
  }
];
