import { levels, type Level } from "../lib/model";
import { PUBLIC_PROJECT_ORDERS, type PublicOrder } from "../data/ecosystem-track-a";
import { CERTIFICATION_QUIZ } from "../data/ecosystem-hub";

export type LocalUser = {
  id: string;
  email: string;
  passwordHash: string;
  display_name: string;
  access_level: Level;
  tech_stack: string[];
  credit_score: number;
  city: string;
  day_rate_cny: number;
  bio: string;
  available_for_dispatch: boolean;
  created_at: string;
};

export type LocalSession = {
  token: string;
  userId: string;
  createdAt: number;
};

export type UsageRecord = {
  id: string;
  request_key: string;
  user_id: string;
  tool: string;
  created_at: string;
  input_payload: Record<string, unknown>;
  output_payload: Record<string, unknown>;
};

export type OrderApplication = {
  id: string;
  order_id: string;
  public_title: string;
  user_id: string;
  applicant_name: string;
  note: string;
  status: "submitted" | "shortlisted" | "accepted" | "declined";
  created_at: string;
};

export type TelemetryProbe = {
  id: string;
  name: string;
  clientTag: string;
  city: string;
  status: "healthy" | "degraded";
  latencyMs: number;
  calls24h: number;
  interceptedAnomalies: number;
  monthlyArrCny: number;
  arsenalCode: string;
  lastHeartbeat: string;
};

export type TastyGatewayConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
  updatedAt: string;
};

export type CertAttempt = {
  id: string;
  user_id: string;
  score: number;
  total: number;
  awarded_level: Level;
  practical_note: string;
  created_at: string;
};

type AtlasPlan = { company: string; owner: string; byline: string; expires: number };
type AtlasVisit = { company: string; owner: string; byline: string; stage: "已拜访" | "跟进中" | "试点中" | "已交付项目" | "已完成"; updated: number };
type AtlasFollowup = { owner: string; company: string; priority: "一般" | "重点"; due: string; note: string; updated: number };
type AtlasClient = { owner: string; id: string; name: string; normalized: string; province: string; city: string; address: string; priority: "一般" | "重点"; due: string; note: string; updated: number };
type AtlasTouch = { owner: string; id: string; company: string; day: string; channel: "到访" | "电话" | "线上" | "其他"; body: string; created: number };
type AtlasItinerary = { owner: string; revision: number; stops: { id: string; point: string; done: boolean }[] };
type AtlasStory = { id: string; owner: string; byline: string; company: string | null; title: string; body: string; created: number };

export type WorkbenchDb = {
  version: number;
  users: LocalUser[];
  sessions: LocalSession[];
  vipCodes: { code: string; usedBy: string | null; usedAt: string | null; label: string }[];
  customOrders: PublicOrder[];
  applications: OrderApplication[];
  usageLogs: UsageRecord[];
  certAttempts: CertAttempt[];
  gateway: TastyGatewayConfig;
  probes: TelemetryProbe[];
  painCounter: Record<string, number>;
  atlas: {
    plans: AtlasPlan[];
    visits: AtlasVisit[];
    followups: AtlasFollowup[];
    clients: AtlasClient[];
    touches: AtlasTouch[];
    itineraries: AtlasItinerary[];
    stories: AtlasStory[];
  };
};

function simpleHash(raw: string): string {
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "h_" + (h >>> 0).toString(16);
}

function createInitialDb(): WorkbenchDb {
  const now = Date.now();
  const iso = new Date(now).toISOString();
  return {
    version: 2,
    users: [
      {
        id: "11111111-1111-4111-8111-111111111111",
        email: "founder@guowen-fde.cn",
        passwordHash: simpleHash("guowen2026"),
        display_name: "国文架构师 · 诸葛 (L3)",
        access_level: "certified_l3",
        tech_stack: ["OOXML 标书合稿", "外贸多语种 BOM 核价", "Python 确定性校验", "RAG 页码溯源", "Tasty API 运维探针"],
        credit_score: 98,
        city: "珠海 / 东莞 / 广州",
        day_rate_cny: 2600,
        bio: "主导草木蕃百页标书合稿与林分源表行号校验、YUNNIAN 五语种外贸站及 5,200 条欧美经销商去重管线。",
        available_for_dispatch: true,
        created_at: iso
      },
      {
        id: "22222222-2222-4222-8222-222222222222",
        email: "vip@guowen-fde.cn",
        passwordHash: simpleHash("guowen2026"),
        display_name: "珠三角生态会员 · 陈工",
        access_level: "vip",
        tech_stack: ["飞书/企微集成", "跨境电商进销存 ETL", "PDF 分屏高亮复核"],
        credit_score: 84,
        city: "深圳 / 珠海",
        day_rate_cny: 1600,
        bio: "专注珠三角外贸工厂与跨境电商进销存自动化交付，准备冲击 L2 模块认证。",
        available_for_dispatch: true,
        created_at: iso
      },
      {
        id: "33333333-3333-4333-8333-333333333333",
        email: "starter@guowen-fde.cn",
        passwordHash: simpleHash("guowen2026"),
        display_name: "转型工程师 · 林工",
        access_level: "free",
        tech_stack: ["Python", "FastAPI", "React"],
        credit_score: 70,
        city: "广州",
        day_rate_cny: 1200,
        bio: "3 年全栈开发经验，正在通过 56 页课件与 L1 演练单转型企业现场 FDE。",
        available_for_dispatch: true,
        created_at: iso
      }
    ],
    sessions: [
      {
        token: "local_demo_founder_l3",
        userId: "11111111-1111-4111-8111-111111111111",
        createdAt: now
      }
    ],
    vipCodes: [
      { code: "FDE-VIP-2026", usedBy: null, usedAt: null, label: "2026 创业者社群首发体验码" },
      { code: "GUOWEN-888", usedBy: null, usedAt: null, label: "国文信息合作伙伴专属兑换码" },
      { code: "TASTY-PRO-2026", usedBy: null, usedAt: null, label: "Tasty API 开发者生态联名码" },
      { code: "ZHUHAI-72H", usedBy: null, usedAt: null, label: "珠海线下走访实训营兑换码" }
    ],
    customOrders: [],
    applications: [
      {
        id: "app-seed-01",
        order_id: "ord-ooxml-bid-check",
        public_title: "工程技术服务企业 · 百页投标书废标红线核查与多人合稿模块",
        user_id: "11111111-1111-4111-8111-111111111111",
        applicant_name: "国文架构师 · 诸葛 (L3)",
        note: "已沉淀 WP-01 OOXML 样式树合并引擎与星号红线矩阵，3 天可完成客户封存标书盲测。",
        status: "accepted",
        created_at: iso
      }
    ],
    usageLogs: [
      {
        id: "log-seed-01",
        request_key: "00000000-0000-4000-8000-000000000001",
        user_id: "11111111-1111-4111-8111-111111111111",
        tool: "diagnosis",
        created_at: iso,
        input_payload: {
          industry: "化工与新材料",
          department: "质量管理",
          size: "100–499 人",
          company: "珠海高栏港某新材料厂",
          companyId: "gd-ca030a56ca32358f",
          pain: "每日几十份原料供应商 COA 质检单靠人工肉眼核对纯度水分阈值并录入 ERP，耗时且易串批号。"
        },
        output_payload: {
          text: "### 防幻觉诊断结论\n采用 **WP-04 左右分屏高亮复核台 + 确定性上下限规则校验**：OCR 仅提取检测指标与批号坐标框，纯度/水分阈值对比 100% 走 Python 规则，超标项标红拦截，72 小时内拿 15 份历史 COA 盲测。"
        }
      }
    ],
    certAttempts: [],
    gateway: {
      baseUrl: "",
      apiKey: "",
      model: "gpt-4.1-mini",
      updatedAt: iso
    },
    probes: [
      {
        id: "probe-cmf-ooxml",
        name: "草木蕃 · OOXML 标书合稿与林分源表核查节点",
        clientTag: "轨道 A 自主试点样板",
        city: "广州",
        status: "healthy",
        latencyMs: 620,
        calls24h: 186,
        interceptedAnomalies: 47,
        monthlyArrCny: 1800,
        arsenalCode: "WP-01 / WP-02",
        lastHeartbeat: iso
      },
      {
        id: "probe-yunnian-rtl",
        name: "YUNNIAN · 五语种（含阿语 RTL）询盘规格提取网关",
        clientTag: "轨道 A 自主交付样板",
        city: "珠三角外贸",
        status: "healthy",
        latencyMs: 780,
        calls24h: 418,
        interceptedAnomalies: 93,
        monthlyArrCny: 2600,
        arsenalCode: "WP-03 / WP-09",
        lastHeartbeat: iso
      },
      {
        id: "probe-zhuhai-coa",
        name: "高栏港新材料 · 来料 COA 质检单分屏复核探针",
        clientTag: "72h 敲门砖沙盘节点",
        city: "珠海",
        status: "healthy",
        latencyMs: 510,
        calls24h: 279,
        interceptedAnomalies: 19,
        monthlyArrCny: 2200,
        arsenalCode: "WP-04 / WP-09",
        lastHeartbeat: iso
      },
      {
        id: "probe-sonar-b2b",
        name: "便携声呐 · 欧美五国 5,200 条经销商去重分级管线",
        clientTag: "轨道 A 自主数据工程",
        city: "深圳",
        status: "healthy",
        latencyMs: 460,
        calls24h: 635,
        interceptedAnomalies: 1840,
        monthlyArrCny: 1500,
        arsenalCode: "WP-06",
        lastHeartbeat: iso
      }
    ],
    painCounter: {
      "外贸多语种询盘与 BOM 核价": 42,
      "百页标书废标核查与多人合稿": 31,
      "来料 COA 质检单与送货单录入": 27,
      "多渠道进销存与财务自动对账": 35,
      "企微/飞书受控 SOP 页码问答": 19
    },
    atlas: {
      plans: [
        {
          company: "gd-27c53bbd5e92b559",
          owner: "11111111-1111-4111-8111-111111111111",
          byline: "国文架构师 · 诸葛",
          expires: now + 5 * 86400000
        }
      ],
      visits: [
        {
          company: "gd-ca030a56ca32358f",
          owner: "11111111-1111-4111-8111-111111111111",
          byline: "国文架构师 · 诸葛",
          stage: "试点中",
          updated: now - 86400000
        },
        {
          company: "gd-c08454dab8175142",
          owner: "22222222-2222-4222-8222-222222222222",
          byline: "陈工 · 珠三角 FDE",
          stage: "跟进中",
          updated: now - 2 * 86400000
        }
      ],
      followups: [
        {
          owner: "11111111-1111-4111-8111-111111111111",
          company: "gd-ca030a56ca32358f",
          priority: "重点",
          due: new Date(now + 3 * 86400000).toISOString().slice(0, 10),
          note: "已约质量主管拿 15 份脱敏历史 COA 质检单做 72h 左右分屏复核盲测。",
          updated: now - 3600000
        }
      ],
      clients: [],
      touches: [
        {
          owner: "11111111-1111-4111-8111-111111111111",
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          company: "gd-ca030a56ca32358f",
          day: new Date(now - 86400000).toISOString().slice(0, 10),
          channel: "到访",
          body: "现场跟岗 25 分钟观察原料入库 COA 核对流程：质检员需对照 3 张企标阈值表逐行手敲批号，确认可切入 ¥19,800 进阶版 72h 原型盲测。",
          created: now - 86400000
        }
      ],
      itineraries: [
        {
          owner: "11111111-1111-4111-8111-111111111111",
          revision: 1,
          stops: [
            { id: "gd-ca030a56ca32358f", point: "核对 COA 质检报告与 MSDS 合规文档双屏复核试点样本", done: true },
            { id: "gd-27c53bbd5e92b559", point: "珠澳跨境工业区温控设备出口英文/葡语技术规格书与 BOM 核价切入", done: false },
            { id: "gd-c08454dab8175142", point: "注塑件客户图纸公差提取与模具报价历史相似度检索沟通", done: false }
          ]
        }
      ],
      stories: [
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
          owner: "11111111-1111-4111-8111-111111111111",
          byline: "国文架构师 · 诸葛",
          company: "gd-ca030a56ca32358f",
          title: "珠海化工新材料进厂实录：别跟厂长聊大模型参数，盯着一张 COA 质检单走到底",
          body: "很多工程师第一次去制造业陌拜容易犯一个致命错误：一坐下就打开 PPT 讲 Agent 编排和向量数据库，厂长听五分钟就开始看手机。这次在珠海高栏港走访，我们只问了一句话：「能不能带我看一份昨天刚入库、最怕录错批号的原料质检单（COA）？」跟岗 15 分钟真相立刻浮出水面：每天三十多份不同版式的供应商 PDF 扫描件，文员要翻企标 Excel 核对水分与纯度上限，再敲进 ERP。我们当场拍板不改 ERP 数据库，用 WP-04 左右分屏高亮复核台做 72 小时盲测——原件坐标框在左、确定性阈值红绿灯在右，当场锁定 15 份脱敏样本。",
          created: now - 2 * 86400000
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
          owner: "22222222-2222-4222-8222-222222222222",
          byline: "陈工 · 珠三角 FDE",
          company: "gd-27c53bbd5e92b559",
          title: "跨境工业区外贸厂破冰复盘：为什么「算账归代码」一句话就能消除老板最大的顾虑",
          body: "珠澳跨境区的外贸负责人其实大多试过直接把客户英文询盘丢给通用网页版 AI，但很快就不敢用了——因为通用模型偶尔会把阶梯损耗率算错小数点，报低一单亏掉半年利润。当我现场打开工作台展示「LLM 只提取尺寸材质规格，FOB 美金总价 100% 走确定性 Python BOM 公式，遇到未见过的表面处理工艺强制标黄交主管拍板」时，业务总监当场点头愿意拿上个月已成交的 20 封历史询盘做封存盲测，并确认若净工时节省超过 65% 直接转正式单抵扣。",
          created: now - 4 * 86400000
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
          owner: "11111111-1111-4111-8111-111111111111",
          byline: "国文架构师 · 诸葛",
          company: "gd-c08454dab8175142",
          title: "从草木蕃百页标书合稿到珠三角制造：中小企业快赢试点的「三不做」铁律",
          body: "复盘近期跑通的几单中小企业快赢项目，能控制住交付成本不翻车的核心在于坚守三不做：第一，不碰需要半年清洗全厂历史烂账的大中台，只切高频单据闭环；第二，绝不承诺 100% 无人值守全自动，保留经办人最后一步 15 秒签字复核权，既防幻觉又不触发基层员工抵触；第三，验收绝不用主观打分表，一律把调试样本与业务主管封存盲测集物理隔离，把工具运行、人工核对与返工耗时全部算进「净工时节省率」。",
          created: now - 6 * 86400000
        }
      ]
    }
  };
}

const g = globalThis as unknown as { __FDE_MEM_DB__?: WorkbenchDb; __FDE_LOADED__?: boolean };

async function getFsPath(): Promise<{ fs: typeof import("node:fs/promises"); file: string; dir: string } | null> {
  try {
    if (typeof process === "undefined" || !process.cwd) return null;
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const dir = path.join(process.cwd(), ".fde-data");
    const file = path.join(dir, "workbench-db.json");
    return { fs, file, dir };
  } catch {
    return null;
  }
}

export async function loadDb(): Promise<WorkbenchDb> {
  if (g.__FDE_MEM_DB__ && g.__FDE_LOADED__) return g.__FDE_MEM_DB__;
  const io = await getFsPath();
  if (io) {
    try {
      const raw = await io.fs.readFile(/*turbopackIgnore: true*/ io.file, "utf8");
      const parsed = JSON.parse(raw) as WorkbenchDb;
      if (parsed && parsed.version >= 2 && Array.isArray(parsed.users)) {
        g.__FDE_MEM_DB__ = parsed;
        g.__FDE_LOADED__ = true;
        return parsed;
      }
    } catch {
      // initialize fresh DB
    }
  }
  const fresh = createInitialDb();
  g.__FDE_MEM_DB__ = fresh;
  g.__FDE_LOADED__ = true;
  await saveDb(fresh);
  return fresh;
}

export async function saveDb(db: WorkbenchDb): Promise<void> {
  g.__FDE_MEM_DB__ = db;
  const io = await getFsPath();
  if (!io) return;
  try {
    await io.fs.mkdir(/*turbopackIgnore: true*/ io.dir, { recursive: true });
    await io.fs.writeFile(/*turbopackIgnore: true*/ io.file, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // ignore read-only fs in edge/worker runtime
  }
}

export async function resolveLocalUser(token: string): Promise<LocalUser | null> {
  if (!token || !token.startsWith("local_")) return null;
  const db = await loadDb();
  const sess = db.sessions.find(s => s.token === token);
  if (!sess) return null;
  return db.users.find(u => u.id === sess.userId) || null;
}

export async function localAuth(action: {
  mode: "login" | "register" | "quick" | "logout";
  email?: string;
  password?: string;
  quickRole?: "l3" | "vip" | "free";
  token?: string;
}): Promise<{ token?: string; user?: Omit<LocalUser, "passwordHash">; error?: string }> {
  const db = await loadDb();
  if (action.mode === "logout") {
    if (action.token) {
      db.sessions = db.sessions.filter(s => s.token !== action.token);
      await saveDb(db);
    }
    return {};
  }
  if (action.mode === "quick") {
    const targetEmail =
      action.quickRole === "l3"
        ? "founder@guowen-fde.cn"
        : action.quickRole === "vip"
          ? "vip@guowen-fde.cn"
          : "starter@guowen-fde.cn";
    const user = db.users.find(u => u.email === targetEmail) || db.users[0];
    const token = "local_" + crypto.randomUUID().replace(/-/g, "");
    db.sessions.push({ token, userId: user.id, createdAt: Date.now() });
    if (db.sessions.length > 80) db.sessions = db.sessions.slice(-80);
    await saveDb(db);
    const { passwordHash: _, ...clean } = user;
    return { token, user: clean };
  }
  const email = (action.email || "").trim().toLowerCase();
  const password = action.password || "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "请输入有效的邮箱地址。" };
  if (password.length < 6) return { error: "密码长度至少需要 6 个字符。" };

  if (action.mode === "login") {
    const user = db.users.find(u => u.email.toLowerCase() === email);
    if (!user || user.passwordHash !== simpleHash(password)) {
      return { error: "邮箱或密码不正确（也可使用下方一键体验账号秒级登入）。" };
    }
    const token = "local_" + crypto.randomUUID().replace(/-/g, "");
    db.sessions.push({ token, userId: user.id, createdAt: Date.now() });
    await saveDb(db);
    const { passwordHash: _, ...clean } = user;
    return { token, user: clean };
  }

  if (db.users.some(u => u.email.toLowerCase() === email)) {
    return { error: "该邮箱已注册，请直接切换到登录。" };
  }
  const newUser: LocalUser = {
    id: crypto.randomUUID(),
    email,
    passwordHash: simpleHash(password),
    display_name: email.split("@")[0] + " · FDE",
    access_level: "free",
    tech_stack: ["Python", "RAG 检索", "企业现场交付"],
    credit_score: 72,
    city: "珠三角",
    day_rate_cny: 1500,
    bio: "FDE 创业者生态新注册工程师。",
    available_for_dispatch: true,
    created_at: new Date().toISOString()
  };
  db.users.push(newUser);
  const token = "local_" + crypto.randomUUID().replace(/-/g, "");
  db.sessions.push({ token, userId: newUser.id, createdAt: Date.now() });
  await saveDb(db);
  const { passwordHash: _, ...clean } = newUser;
  return { token, user: clean };
}

export async function updateLocalProfile(
  userId: string,
  patch: Partial<Pick<LocalUser, "display_name" | "tech_stack" | "city" | "day_rate_cny" | "bio" | "available_for_dispatch">>
): Promise<Omit<LocalUser, "passwordHash"> | null> {
  const db = await loadDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) return null;
  if (typeof patch.display_name === "string" && patch.display_name.trim()) user.display_name = patch.display_name.trim().slice(0, 80);
  if (Array.isArray(patch.tech_stack)) user.tech_stack = patch.tech_stack.map(s => String(s).trim()).filter(Boolean).slice(0, 12);
  if (typeof patch.city === "string") user.city = patch.city.trim().slice(0, 50);
  if (typeof patch.day_rate_cny === "number" && Number.isFinite(patch.day_rate_cny)) {
    user.day_rate_cny = Math.min(20000, Math.max(300, Math.round(patch.day_rate_cny)));
  }
  if (typeof patch.bio === "string") user.bio = patch.bio.trim().slice(0, 400);
  if (typeof patch.available_for_dispatch === "boolean") user.available_for_dispatch = patch.available_for_dispatch;
  await saveDb(db);
  const { passwordHash: _, ...clean } = user;
  return clean;
}

export async function redeemLocalVipCode(userId: string, rawCode: string): Promise<{ ok?: boolean; level?: Level; message?: string; error?: string }> {
  const db = await loadDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: "用户不存在，请重新登录。" };
  const normalized = rawCode.trim().toUpperCase();
  const entry = db.vipCodes.find(c => c.code.toUpperCase() === normalized);
  if (!entry) return { error: "兑换码无效，可尝试社群首发体验码：FDE-VIP-2026 或 GUOWEN-888。" };
  if (entry.usedBy && entry.usedBy !== userId) return { error: "该一次性兑换码已被其他账号核销，请更换如 GUOWEN-888 或 TASTY-PRO-2026。" };

  entry.usedBy = userId;
  entry.usedAt = new Date().toISOString();
  if (levels.indexOf(user.access_level) < levels.indexOf("vip")) {
    user.access_level = "vip";
  }
  user.credit_score = Math.max(user.credit_score, 82);
  await saveDb(db);
  return { ok: true, level: user.access_level, message: `已成功核销「${entry.label}」，VIP 生态会员权益与进阶资料已永久解锁！` };
}

export async function gradeCertification(
  userId: string,
  answers: Record<string, string>,
  practicalNote: string
): Promise<{
  score: number;
  total: number;
  awardedLevel: Level;
  effectiveLevel: Level;
  creditScore: number;
  breakdown: { id: string; correct: boolean; expected: string; explanation: string }[];
  message: string;
}> {
  const db = await loadDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) throw Error("请先登录账户再提交认证考核。");

  let score = 0;
  const breakdown = CERTIFICATION_QUIZ.map(q => {
    const picked = (answers[q.id] || "").trim().toUpperCase();
    const ok = picked === q.correct;
    if (ok) score += 1;
    return { id: q.id, correct: ok, expected: q.correct, explanation: q.explanation };
  });

  const noteLen = practicalNote.trim().length;
  let awarded: Level = "free";
  if (score === 4 && noteLen >= 35) awarded = "certified_l3";
  else if (score >= 3 && noteLen >= 12) awarded = "certified_l2";
  else if (score >= 2) awarded = "certified_l1";

  if (levels.indexOf(awarded) > levels.indexOf(user.access_level)) {
    user.access_level = awarded;
  }
  const targetCredit = awarded === "certified_l3" ? 96 : awarded === "certified_l2" ? 89 : awarded === "certified_l1" ? 80 : user.credit_score;
  user.credit_score = Math.max(user.credit_score, targetCredit);

  db.certAttempts.unshift({
    id: crypto.randomUUID(),
    user_id: userId,
    score,
    total: CERTIFICATION_QUIZ.length,
    awarded_level: awarded,
    practical_note: practicalNote.trim().slice(0, 1000),
    created_at: new Date().toISOString()
  });
  await saveDb(db);

  const msg =
    awarded === "certified_l3"
      ? `满分通过（${score}/${CERTIFICATION_QUIZ.length}）且实战复盘详实！已授予「认证驻场架构师 L3」勋章（信用分 ${user.credit_score}），解锁大厅全部高客单驻场需求。`
      : awarded === "certified_l2"
        ? `考核优秀（${score}/${CERTIFICATION_QUIZ.length}）！已授予「认证工程师 L2」资质（信用分 ${user.credit_score}），可独立承接企业拆单模块。`
        : awarded === "certified_l1"
          ? `考核达标（${score}/${CERTIFICATION_QUIZ.length}）！已授予「认证工程师 L1」资质（信用分 ${user.credit_score}），可报名大厅 L1 任务；全对并补充 35 字以上实战架构说明可直冲 L3。`
          : `本次答对 ${score}/${CERTIFICATION_QUIZ.length} 题，尚未达到 L1 认证线（需至少答对 2 题）。请对照下方解析复盘防幻觉铁律后重新挑战！`;

  return {
    score,
    total: CERTIFICATION_QUIZ.length,
    awardedLevel: awarded,
    effectiveLevel: user.access_level,
    creditScore: user.credit_score,
    breakdown,
    message: msg
  };
}

export async function listMergedOrders(userId?: string): Promise<{ orders: PublicOrder[]; appliedOrderIds: string[] }> {
  const db = await loadDb();
  const orders = [...db.customOrders, ...PUBLIC_PROJECT_ORDERS];
  const appliedOrderIds = userId ? db.applications.filter(a => a.user_id === userId).map(a => a.order_id) : [];
  return { orders, appliedOrderIds };
}

export async function publishEnterpriseOrder(
  userId: string,
  payload: {
    public_title: string;
    industry: string;
    city: string;
    anonymized_brief: string;
    deliverables: string;
    budget_min_cny: number;
    budget_max_cny: number;
    duration_days: number;
    required_skills: string[];
    min_certification: 1 | 2 | 3;
  }
): Promise<{ order?: PublicOrder; error?: string }> {
  const db = await loadDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: "请先登录账户后再发布需求。" };
  if (payload.public_title.trim().length < 6) return { error: "需求标题至少 6 个字。" };
  if (payload.anonymized_brief.trim().length < 15) return { error: "请填写至少 15 字的脱敏业务痛点描述。" };
  const minB = Math.max(0, Math.round(Number(payload.budget_min_cny) || 6000));
  const maxB = Math.max(minB, Math.round(Number(payload.budget_max_cny) || minB + 6000));
  const order: PublicOrder = {
    id: "ord-custom-" + crypto.randomUUID().slice(0, 8),
    public_title: payload.public_title.trim().slice(0, 100),
    industry: (payload.industry || "通用制造").trim().slice(0, 40),
    tag: "新发布企业悬赏单",
    city: (payload.city || "珠三角").trim().slice(0, 40),
    anonymized_brief: payload.anonymized_brief.trim().slice(0, 1200),
    deliverables: (payload.deliverables || "按总部防幻觉标准与封存盲测集验收交付").trim().slice(0, 400),
    budget_min_cny: minB,
    budget_max_cny: maxB,
    duration_days: Math.min(90, Math.max(2, Math.round(Number(payload.duration_days) || 10))),
    required_skills: payload.required_skills.length ? payload.required_skills.slice(0, 6) : ["Python 确定性校验", "人机复核台"],
    min_certification: ([1, 2, 3].includes(payload.min_certification) ? payload.min_certification : 1) as 1 | 2 | 3,
    status: "open",
    is_demo: false
  };
  db.customOrders.unshift(order);
  await saveDb(db);
  return { order };
}

export async function applyToLocalOrder(
  userId: string,
  orderId: string,
  note: string
): Promise<{ application?: OrderApplication; error?: string }> {
  const db = await loadDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: "请先登录后再报名接单。" };
  const all = [...db.customOrders, ...PUBLIC_PROJECT_ORDERS];
  const order = all.find(o => o.id === orderId);
  if (!order) return { error: "未找到对应的需求单。" };
  const userCert = user.access_level === "certified_l3" ? 3 : user.access_level === "certified_l2" ? 2 : user.access_level === "certified_l1" ? 1 : 0;
  if (userCert < order.min_certification) {
    return { error: `该需求要求 L${order.min_certification}+ 认证，请先在「我的」完成在线实战认证闯关。` };
  }
  const existing = db.applications.find(a => a.user_id === userId && a.order_id === orderId);
  if (existing) {
    existing.note = note.trim().slice(0, 2000);
    await saveDb(db);
    return { application: existing };
  }
  const application: OrderApplication = {
    id: crypto.randomUUID(),
    order_id: order.id,
    public_title: order.public_title,
    user_id: userId,
    applicant_name: user.display_name,
    note: note.trim().slice(0, 2000),
    status: "submitted",
    created_at: new Date().toISOString()
  };
  db.applications.unshift(application);
  await saveDb(db);
  return { application };
}

export async function recordLocalToolUsage(
  userId: string,
  requestKey: string,
  tool: string,
  inputPayload: Record<string, unknown>,
  outputPayload: Record<string, unknown>
): Promise<boolean> {
  const db = await loadDb();
  const idx = db.usageLogs.findIndex(u => u.request_key === requestKey && u.user_id === userId);
  const nowIso = new Date().toISOString();
  const entry: UsageRecord = {
    id: idx >= 0 ? db.usageLogs[idx].id : crypto.randomUUID(),
    request_key: requestKey,
    user_id: userId,
    tool,
    created_at: nowIso,
    input_payload: inputPayload,
    output_payload: outputPayload
  };
  if (idx >= 0) db.usageLogs[idx] = entry;
  else db.usageLogs.unshift(entry);
  if (db.usageLogs.length > 150) db.usageLogs = db.usageLogs.slice(0, 150);

  // Increment live telemetry heartbeat & pain radar
  if (db.probes.length > 0) {
    const p = db.probes[0];
    p.calls24h += 1;
    p.lastHeartbeat = nowIso;
  }
  const painStr = String(inputPayload.pain || "");
  if (painStr) {
    const key = /标书|投标|合稿/.test(painStr)
      ? "百页标书废标核查与多人合稿"
      : /外贸|询盘|阿语|FOB|核价/i.test(painStr)
        ? "外贸多语种询盘与 BOM 核价"
        : /质检|COA|送货单|批次/i.test(painStr)
          ? "来料 COA 质检单与送货单录入"
          : /对账|进销存|财务|库存/.test(painStr)
            ? "多渠道进销存与财务自动对账"
            : "企微/飞书受控 SOP 页码问答";
    db.painCounter[key] = (db.painCounter[key] || 0) + 1;
  }

  await saveDb(db);
  return true;
}

export async function getAccountSnapshot(userId: string) {
  const db = await loadDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) return null;
  const { passwordHash: _, ...profile } = user;
  const history = db.usageLogs.filter(u => u.user_id === userId).slice(0, 30);
  const applications = db.applications
    .filter(a => a.user_id === userId)
    .map(a => ({ id: a.id, order_id: a.order_id, status: a.status, note: a.note, created_at: a.created_at, project_orders: { public_title: a.public_title } }));
  const certs = db.certAttempts.filter(c => c.user_id === userId).slice(0, 5);
  return { profile, history, applications, certs };
}

export async function getTelemetrySnapshot(envAiReady: boolean) {
  const db = await loadDb();
  const customReady = Boolean(db.gateway.baseUrl && db.gateway.apiKey && db.gateway.model);
  const totalArrMonthly = db.probes.reduce((acc, p) => acc + p.monthlyArrCny, 0);
  const totalCalls24h = db.probes.reduce((acc, p) => acc + p.calls24h, 0);
  const totalIntercepted = db.probes.reduce((acc, p) => acc + p.interceptedAnomalies, 0);
  return {
    aiReady: envAiReady || customReady,
    mode: envAiReady ? "env_gateway" : customReady ? "runtime_tasty_gateway" : "fde_synthesis_engine",
    gateway: {
      baseUrl: db.gateway.baseUrl,
      model: db.gateway.model || "gpt-4.1-mini",
      hasKey: Boolean(db.gateway.apiKey),
      maskedKey: db.gateway.apiKey ? db.gateway.apiKey.slice(0, 6) + "••••" + db.gateway.apiKey.slice(-3) : "",
      updatedAt: db.gateway.updatedAt
    },
    probes: db.probes,
    painCounter: db.painCounter,
    summary: {
      activeNodes: db.probes.length,
      totalArrMonthly,
      totalArrYearly: totalArrMonthly * 12,
      totalCalls24h,
      totalIntercepted
    }
  };
}

export async function updateRuntimeGateway(cfg: { baseUrl: string; apiKey?: string; model: string }) {
  const db = await loadDb();
  db.gateway.baseUrl = cfg.baseUrl.trim().replace(/\/$/, "");
  if (typeof cfg.apiKey === "string" && cfg.apiKey.trim() && !cfg.apiKey.includes("••••")) {
    db.gateway.apiKey = cfg.apiKey.trim();
  } else if (cfg.apiKey === "") {
    db.gateway.apiKey = "";
  }
  db.gateway.model = (cfg.model || "gpt-4.1-mini").trim();
  db.gateway.updatedAt = new Date().toISOString();
  await saveDb(db);
  return getTelemetrySnapshot(false);
}

export async function getRuntimeGatewayCredentials(): Promise<{ baseUrl: string; apiKey: string; model: string } | null> {
  const db = await loadDb();
  if (db.gateway.baseUrl && db.gateway.apiKey && db.gateway.model) {
    return { baseUrl: db.gateway.baseUrl, apiKey: db.gateway.apiKey, model: db.gateway.model };
  }
  return null;
}

// ============================================================================
// Atlas Field Engine (/api/field) — 100% compatible with fde_atlas SQL RPC
// ============================================================================
const PROSPECT_ID_RE = /^(?:gd-|cn-\d{2}-)[a-f0-9]{16}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PROVINCES = new Set("北京 天津 河北 山西 内蒙古 辽宁 吉林 黑龙江 上海 江苏 浙江 安徽 福建 江西 山东 河南 湖北 湖南 广东 广西 海南 重庆 四川 贵州 云南 西藏 陕西 甘肃 青海 宁夏 新疆".split(" "));

function normCompanyName(s: string): string {
  return s.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

export async function handleLocalAtlasField(
  writing: boolean,
  payload: Record<string, unknown>,
  userId: string | null
): Promise<{ data: unknown; status: number }> {
  const db = await loadDb();
  const now = Date.now();
  const atlas = db.atlas;

  if (!writing) {
    const mode = String(payload.view || "");
    const cid = String(payload.id || "");
    const skip = Math.min(1000000, Math.max(0, Number.parseInt(String(payload.offset || "0"), 10) || 0));

    if (mode === "session") {
      const accountKey = userId ? "local_" + userId.replace(/-/g, "").slice(0, 18) : "";
      return { data: { signedIn: Boolean(userId), accountKey }, status: 200 };
    }

    if (mode === "summary") {
      const map = new Map<string, { company: string; reserved: number; visits: number; pilots: number; deliveries: number; latest: number }>();
      for (const p of atlas.plans) {
        if (p.expires > now) {
          const cur = map.get(p.company) || { company: p.company, reserved: 0, visits: 0, pilots: 0, deliveries: 0, latest: 0 };
          cur.reserved = Math.max(cur.reserved, p.expires);
          map.set(p.company, cur);
        }
      }
      for (const v of atlas.visits) {
        const cur = map.get(v.company) || { company: v.company, reserved: 0, visits: 0, pilots: 0, deliveries: 0, latest: 0 };
        cur.visits += 1;
        if (v.stage === "试点中") cur.pilots += 1;
        if (v.stage === "已交付项目") cur.deliveries += 1;
        cur.latest = Math.max(cur.latest, v.updated);
        map.set(v.company, cur);
      }
      return { data: { rows: [...map.values()] }, status: 200 };
    }

    if (mode === "stories") {
      if (cid) {
        const st = atlas.stories.find(s => s.id === cid);
        if (!st) return { data: { error: "这篇分享已撤下。", status: 404 }, status: 404 };
        const { owner, ...rest } = st;
        return { data: { ...rest, mine: Boolean(userId && owner === userId) }, status: 200 };
      }
      const sorted = [...atlas.stories].sort((a, b) => b.created - a.created || b.id.localeCompare(a.id));
      const slice = sorted.slice(skip, skip + 12).map(s => ({
        id: s.id,
        title: s.title,
        body: s.body.slice(0, 95),
        byline: s.byline,
        company: s.company,
        created: s.created,
        mine: Boolean(userId && s.owner === userId)
      }));
      return { data: { more: sorted.length > skip + 12, rows: slice }, status: 200 };
    }

    if (mode === "company") {
      const activePlan = atlas.plans.find(p => p.company === cid && p.expires > now);
      const compVisits = atlas.visits
        .filter(v => v.company === cid)
        .sort((a, b) => b.updated - a.updated)
        .slice(0, 100);
      const myV = userId ? atlas.visits.find(v => v.company === cid && v.owner === userId) : undefined;
      const myF = userId ? atlas.followups.find(f => f.company === cid && f.owner === userId) : undefined;
      return {
        data: {
          plan: activePlan ? { byline: activePlan.byline, expires: activePlan.expires, mine: Boolean(userId && activePlan.owner === userId) } : null,
          total: atlas.visits.filter(v => v.company === cid).length,
          visits: compVisits.map(v => ({ byline: v.byline, stage: v.stage, updated: v.updated, mine: Boolean(userId && v.owner === userId) })),
          myVisit: myV ? { byline: myV.byline, stage: myV.stage, updated: myV.updated, mine: true } : null,
          followup: myF ? { company: myF.company, priority: myF.priority, due: myF.due, note: myF.note, updated: myF.updated } : null
        },
        status: 200
      };
    }

    if (!userId) return { data: { error: "请先登录工作台。", status: 401 }, status: 401 };

    if (mode === "trip") {
      const it = atlas.itineraries.find(t => t.owner === userId);
      return { data: it ? { revision: it.revision, stops: it.stops } : { revision: 0, stops: [] }, status: 200 };
    }

    if (mode === "history") {
      const rows = atlas.touches
        .filter(t => t.owner === userId && t.company === cid)
        .sort((a, b) => b.day.localeCompare(a.day) || b.created - a.created)
        .map(({ owner: _, ...rest }) => rest);
      return { data: { rows }, status: 200 };
    }

    if (mode === "mine") {
      return {
        data: {
          plans: atlas.plans
            .filter(p => p.owner === userId && p.expires > now)
            .sort((a, b) => a.expires - b.expires)
            .map(({ owner: _, byline: __, ...rest }) => rest),
          visits: atlas.visits
            .filter(v => v.owner === userId)
            .sort((a, b) => b.updated - a.updated)
            .map(({ owner: _, byline: __, ...rest }) => rest),
          stories: atlas.stories
            .filter(s => s.owner === userId)
            .sort((a, b) => b.created - a.created)
            .map(({ owner: _, body, ...rest }) => ({ ...rest, body: body.slice(0, 95), mine: true })),
          followups: atlas.followups
            .filter(f => f.owner === userId)
            .sort((a, b) => (a.due === "" ? 1 : 0) - (b.due === "" ? 1 : 0) || a.due.localeCompare(b.due) || b.updated - a.updated)
            .map(({ owner: _, ...rest }) => rest),
          clients: atlas.clients
            .filter(c => c.owner === userId)
            .sort((a, b) => b.updated - a.updated)
            .map(({ owner: _, normalized: __, ...rest }) => rest),
          history: atlas.touches
            .filter(t => t.owner === userId)
            .sort((a, b) => b.day.localeCompare(a.day) || b.created - a.created)
            .map(({ owner: _, ...rest }) => rest)
        },
        status: 200
      };
    }

    return { data: { error: "没有这个栏目。", status: 404 }, status: 404 };
  }

  // Write mode
  if (!userId) return { data: { error: "请先登录工作台。", status: 401 }, status: 401 };
  const a = String(payload.action || "");
  const cid = typeof payload.company === "string" && payload.company.trim() ? payload.company.trim() : null;
  const showName = payload.showName === true;
  const byName = showName ? String(payload.byline || "").trim() : "";
  if (showName && (byName.length < 1 || byName.length > 32)) {
    return { data: { error: "公开署名限 1 至 32 个字符。", status: 400 }, status: 400 };
  }
  const dueDay = String(payload.due || "").trim();
  if (dueDay && !/^\d{4}-\d{2}-\d{2}$/.test(dueDay)) {
    return { data: { error: "跟进日期无效。", status: 400 }, status: 400 };
  }
  const rid = typeof payload.id === "string" ? payload.id.trim() : "";
  if (["saveClient", "restoreClient", "deleteClient", "logTouch", "restoreTouch", "deleteTouch", "publish", "unpublish"].includes(a)) {
    if (!UUID_RE.test(rid)) return { data: { error: "缺少有效记录编号。", status: 400 }, status: 400 };
  }

  const isProspect = cid ? PROSPECT_ID_RE.test(cid) : false;
  const isMyClient = cid ? atlas.clients.some(c => c.owner === userId && c.id === cid) : false;
  const stamped = ["restoreClient", "restoreFollowup", "restoreTouch"].includes(a)
    ? Math.min(now, Math.max(1, Number(payload.updated ?? payload.created ?? now) || now))
    : now;

  if (a === "saveTrip") {
    const stops = payload.stops;
    const rev = Number(payload.revision);
    if (!Array.isArray(stops) || !Number.isInteger(rev) || rev < 0 || stops.length > 30) {
      return { data: { error: "请检查行程格式。", status: 400 }, status: 400 };
    }
    const cleanStops: { id: string; point: string; done: boolean }[] = [];
    const seen = new Set<string>();
    for (const raw of stops) {
      if (!raw || typeof raw !== "object") return { data: { error: "行程站点无效。", status: 400 }, status: 400 };
      const s = raw as { id?: unknown; point?: unknown; done?: unknown };
      const sid = String(s.id || "");
      const pt = String(s.point || "");
      if (typeof s.done !== "boolean" || pt.length > 700 || seen.has(sid)) {
        return { data: { error: "行程中有重复或格式异常的站点。", status: 400 }, status: 400 };
      }
      if (!PROSPECT_ID_RE.test(sid) && !atlas.clients.some(c => c.owner === userId && c.id === sid)) {
        return { data: { error: "行程中有无权访问的站点。", status: 400 }, status: 400 };
      }
      seen.add(sid);
      cleanStops.push({ id: sid, point: pt, done: s.done });
    }
    const existing = atlas.itineraries.find(t => t.owner === userId);
    if (rev === 0) {
      if (existing) return { data: { error: "行程已更新，请刷新后重试。", status: 409 }, status: 409 };
      atlas.itineraries.push({ owner: userId, revision: 1, stops: cleanStops });
      await saveDb(db);
      return { data: { revision: 1, stops: cleanStops }, status: 200 };
    }
    if (!existing || existing.revision !== rev) {
      return { data: { error: "行程已更新，请刷新后重试。", status: 409 }, status: 409 };
    }
    existing.revision = rev + 1;
    existing.stops = cleanStops;
    await saveDb(db);
    return { data: { revision: existing.revision, stops: cleanStops }, status: 200 };
  }

  if (a === "saveClient" || a === "restoreClient") {
    const clientName = String(payload.name || "").trim();
    const norm = normCompanyName(clientName);
    const pv = String(payload.province || "").trim();
    const city = String(payload.city || "").trim();
    const address = String(payload.address || "").trim();
    const priority = String(payload.priority || "") as "一般" | "重点";
    const memo = String(payload.note || "").trim();
    if (
      norm.length < 2 ||
      clientName.length > 140 ||
      !PROVINCES.has(pv) ||
      city.length > 50 ||
      address.length > 220 ||
      !["一般", "重点"].includes(priority) ||
      memo.length > 1200
    ) {
      return { data: { error: "请检查企业名称、地区和跟进资料。", status: 400 }, status: 400 };
    }
    const dup = atlas.clients.find(c => c.owner === userId && c.province === pv && c.normalized === norm && c.id !== rid);
    if (dup) return { data: { error: "你的客户列表中已有同名企业。", status: 409 }, status: 409 };
    const idx = atlas.clients.findIndex(c => c.owner === userId && c.id === rid);
    const row: AtlasClient = {
      owner: userId,
      id: rid,
      name: clientName,
      normalized: norm,
      province: pv,
      city,
      address,
      priority,
      due: dueDay,
      note: memo,
      updated: stamped
    };
    let inserted = false;
    if (idx >= 0) {
      if (a === "saveClient") {
        atlas.clients[idx] = row;
        inserted = true;
      }
    } else {
      atlas.clients.push(row);
      inserted = true;
    }
    await saveDb(db);
    return { data: { ok: true, id: rid, inserted }, status: 200 };
  }

  if (a === "deleteClient") {
    atlas.clients = atlas.clients.filter(c => !(c.owner === userId && c.id === rid));
    atlas.touches = atlas.touches.filter(t => !(t.owner === userId && t.company === rid));
    const it = atlas.itineraries.find(t => t.owner === userId);
    if (it && it.stops.some(s => s.id === rid)) {
      it.stops = it.stops.filter(s => s.id !== rid);
      it.revision += 1;
    }
    await saveDb(db);
    return { data: { ok: true }, status: 200 };
  }

  if (a === "logTouch" || a === "restoreTouch") {
    if (!cid || (!isProspect && !isMyClient)) return { data: { error: "找不到这个客户。", status: 404 }, status: 404 };
    const day = String(payload.day || "");
    const channel = String(payload.channel || "") as "到访" | "电话" | "线上" | "其他";
    const body = String(payload.body || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !["到访", "电话", "线上", "其他"].includes(channel) || body.length < 1 || body.length > 1600) {
      return { data: { error: "请检查联系日期、方式和记录。", status: 400 }, status: 400 };
    }
    const existing = atlas.touches.find(t => t.owner === userId && t.id === rid);
    if (existing) {
      if (existing.company !== cid) return { data: { error: "记录编号冲突。", status: 409 }, status: 409 };
      return { data: { ok: true, inserted: false }, status: 200 };
    }
    atlas.touches.push({ owner: userId, id: rid, company: cid, day, channel, body, created: stamped });
    await saveDb(db);
    return { data: { ok: true, inserted: true }, status: 200 };
  }

  if (a === "deleteTouch") {
    atlas.touches = atlas.touches.filter(t => !(t.owner === userId && t.id === rid));
    await saveDb(db);
    return { data: { ok: true }, status: 200 };
  }

  if (a === "unpublish") {
    atlas.stories = atlas.stories.filter(s => !(s.owner === userId && s.id === rid));
    await saveDb(db);
    return { data: { ok: true }, status: 200 };
  }

  if (a === "publish") {
    const titleVal = String(payload.title || "").trim();
    const bodyVal = String(payload.body || "").trim();
    if (payload.consent !== true || titleVal.length < 4 || titleVal.length > 64 || bodyVal.length < 40 || bodyVal.length > 4000 || (cid && !isProspect)) {
      return { data: { error: "请检查标题（4–64字）、正文（至少40字）与公开授权。", status: 400 }, status: 400 };
    }
    if (atlas.stories.some(s => s.id === rid && s.owner === userId)) {
      return { data: { ok: true, id: rid }, status: 200 };
    }
    atlas.stories.unshift({ id: rid, owner: userId, byline: byName, company: cid, title: titleVal, body: bodyVal, created: now });
    await saveDb(db);
    return { data: { ok: true, id: rid }, status: 200 };
  }

  if (["saveFollowup", "restoreFollowup", "removeFollowup", "release", "withdraw", "reserve", "report"].includes(a)) {
    if (!cid || !isProspect) return { data: { error: "企业不在名录。", status: 404 }, status: 404 };
    if (a === "removeFollowup") {
      atlas.followups = atlas.followups.filter(f => !(f.owner === userId && f.company === cid));
    } else if (a === "release") {
      atlas.plans = atlas.plans.filter(p => !(p.owner === userId && p.company === cid));
    } else if (a === "withdraw") {
      atlas.visits = atlas.visits.filter(v => !(v.owner === userId && v.company === cid));
    } else if (a === "reserve") {
      const activePlan = atlas.plans.find(p => p.company === cid && p.expires > now);
      if (activePlan && activePlan.owner === userId) return { data: { ok: true }, status: 200 };
      if (activePlan) return { data: { error: "已有成员预约这家企业（7天防撞单保护中）。", status: 409 }, status: 409 };
      if (atlas.plans.filter(p => p.owner === userId && p.expires > now).length >= 7) {
        return { data: { error: "已有 7 个有效计划，请先完成或释放。", status: 409 }, status: 409 };
      }
      if (atlas.visits.some(v => v.company === cid && v.owner !== userId) && payload.acknowledged !== true) {
        return { data: { error: "已有成员拜访，请核对后确认。", status: 409 }, status: 409 };
      }
      atlas.plans = atlas.plans.filter(p => p.company !== cid);
      atlas.plans.push({ company: cid, owner: userId, byline: byName, expires: now + 7 * 86400000 });
    } else if (a === "report") {
      const stage = String(payload.stage || "") as AtlasVisit["stage"];
      if (!["已拜访", "跟进中", "试点中", "已交付项目", "已完成"].includes(stage)) {
        return { data: { error: "请选择走访阶段。", status: 400 }, status: 400 };
      }
      const otherPlan = atlas.plans.find(p => p.company === cid && p.owner !== userId && p.expires > now);
      const otherVisit = atlas.visits.some(v => v.company === cid && v.owner !== userId);
      const myVisit = atlas.visits.find(v => v.company === cid && v.owner === userId);
      if (otherPlan || (payload.acknowledged !== true && otherVisit && !myVisit)) {
        return { data: { error: "已有其他走访记录，请刷新并核对。", status: 409 }, status: 409 };
      }
      if (myVisit) {
        myVisit.stage = stage;
        myVisit.byline = byName;
        myVisit.updated = now;
      } else {
        atlas.visits.push({ company: cid, owner: userId, byline: byName, stage, updated: now });
      }
      atlas.plans = atlas.plans.filter(p => !(p.owner === userId && p.company === cid));
    } else {
      const priority = String(payload.priority || "") as "一般" | "重点";
      const memo = String(payload.note || "").trim();
      if (!["一般", "重点"].includes(priority) || memo.length > 1200) {
        return { data: { error: "请检查优先级与备忘长度。", status: 400 }, status: 400 };
      }
      const idx = atlas.followups.findIndex(f => f.owner === userId && f.company === cid);
      let inserted = false;
      if (idx >= 0) {
        if (a === "saveFollowup") {
          atlas.followups[idx] = { owner: userId, company: cid, priority, due: dueDay, note: memo, updated: stamped };
          inserted = true;
        }
      } else {
        atlas.followups.push({ owner: userId, company: cid, priority, due: dueDay, note: memo, updated: stamped });
        inserted = true;
      }
      await saveDb(db);
      return { data: { ok: true, inserted }, status: 200 };
    }
    await saveDb(db);
    return { data: { ok: true }, status: 200 };
  }

  return { data: { error: "未知操作。", status: 400 }, status: 400 };
}
