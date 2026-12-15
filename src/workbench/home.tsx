"use client";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Boxes,
  BriefcaseBusiness,
  Building2,
  Calculator,
  CalendarDays,
  ChevronRight,
  Globe2,
  Layers3,
  MapPin,
  NotebookPen,
  Presentation,
  Route,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Zap
} from "lucide-react";
import type { Connection } from "./data";
import { AssetRow, CaseRow, JobRow, NavLink, Section } from "./shared";
import { href, navigate, type Go } from "@/lib/navigate";
import { inferTrack, money } from "@/lib/model";
import { DOOR_OPENER_72H, PUBLIC_PROJECT_ORDERS, SERVICE_CATALOG_26 } from "@/data/ecosystem-track-a";
import { ARSENAL_COMPONENTS, BENCHMARK_40_COMPANIES } from "@/data/ecosystem-hub";
import { useTrip } from "@/atlas/itinerary";
import { useEntries } from "@/atlas/catalog";
import overview from "@/data/visit-overview.json";

export const toolCards = [
  { key: "diagnosis", name: "流式企业 AI 诊断器", desc: "24 行业 × 16 部门实时流式输出防幻觉架构与试点路径。", Icon: ScanLine, theme: "amber" },
  { key: "quote", name: "报价 & 盲测 SOW 生成", desc: "测算 72h 敲门砖与正式单，一键生成可打印 SOW 协议。", Icon: Calculator, theme: "blue" },
  { key: "visit", name: "企业陌拜作战助手", desc: "生成 30 分钟跟岗提纲、8 大老板追问与白牌破冰话术。", Icon: MapPin, theme: "mint" },
  { key: "services", name: "26 项服务 & 72h 敲门砖", desc: "标准化交付边界、3:7 渠道白牌包与珠三角补贴协同。", Icon: Sparkles, theme: "amber" },
  { key: "arsenal", name: "组件武器库 (WP-01~09)", desc: "9 套半成品乐高模块，将 15 天定制周期压缩至 3 天。", Icon: Boxes, theme: "blue" }
];

export function ToolCards({ go }: { go: Go }) {
  return (
    <div className="toolgrid toolgrid-5">
      {toolCards.map(({ key, name, desc, Icon, theme }) => (
        <NavLink key={key} tab="tools" view={key} go={go} cls={"toolcard " + theme}>
          <span className="toolIcon">
            <Icon size={22} strokeWidth={1.75} />
          </span>
          <div>
            <h3>{name}</h3>
            <p>{desc}</p>
          </div>
        </NavLink>
      ))}
    </div>
  );
}

const atlas = "/#";
const directory = atlas + "directory";
const quiet = () => {};

function UpcomingTrip({ con }: { con: Connection }) {
  const trip = useTrip(con.userId, con.ready, quiet);
  const pending = trip.trip?.stops.filter(s => !s.done) || [];
  const cards = useEntries(pending.slice(0, 3).map(s => s.id));
  return (
    <Section title="我的现场走访行程" action={<a className="textlink" href="/#trip">路线编排 →</a>}>
      <div className="panel home-trip">
        {trip.error ? (
          <p role="status">
            行程暂未载入。<button className="textlink" onClick={trip.reload}>重试</button>
          </p>
        ) : !trip.ready ? (
          <p>正在同步走访行程…</p>
        ) : pending.length ? (
          <>
            <div className="trip-summary">
              <Route size={18} />
              <b>{pending.length} 家目标企业待进场跟岗</b>
            </div>
            {pending.slice(0, 3).map((s, i) => (
              <a className="listrow" key={s.id} href={cards.data?.[s.id] ? atlas + "company/" + s.id : atlas + "trip"}>
                <span className="stop-number">0{i + 1}</span>
                <span className="rowbody">
                  <b>{cards.data?.[s.id]?.card.n || "查看行程站点"}</b>
                  {s.point && <small>{s.point}</small>}
                </span>
                <ChevronRight size={15} />
              </a>
            ))}
          </>
        ) : (
          <div className="trip-empty">
            <Route size={24} />
            <h3>{trip.trip?.stops.length ? "本轮走访已全部打卡" : "规划下一趟进厂拜访"}</h3>
            <p>从 5.6 万家企业名录勾选站点（或一键登入架构师账号载入珠海示范行程）。</p>
            <a className="textlink" href={directory}>从企业名录选点 →</a>
          </div>
        )}
        <a className="listrow" href="/#mine">
          <NotebookPen size={17} />
          <span className="rowbody">
            <b>7 天防撞单预约 · 客户 CRM 与口述复盘</b>
            <small>管理联系时间线、跟进优先级与现场语音复盘归档</small>
          </span>
          <ChevronRight size={15} />
        </a>
      </div>
    </Section>
  );
}

const MISSION_STEPS = [
  {
    step: "01",
    title: "寻客户 · 找高薪机会",
    desc: "5.6 万家企业线索防撞单锁定，或直通 14 个高薪 FDE 岗与 40 家全球标杆。",
    cta: "查企业名录",
    url: "/#directory?province=广东&city=珠海",
    altLabel: "40 标杆拆解",
    altTab: "opportunities",
    altView: "benchmarks"
  },
  {
    step: "02",
    title: "样板破冰 · 流式诊断",
    desc: "先亮草木蕃/YUNNIAN 本土工时压缩实绩，现场流式生成防幻觉改造方案。",
    cta: "流式 AI 诊断",
    tab: "tools",
    view: "diagnosis",
    altLabel: "38 双轨案例",
    altTab: "opportunities",
    altView: "cases"
  },
  {
    step: "03",
    title: "72h 盲测 · SOW 锁单",
    desc: "¥9,800 敲门砖切入（签约 100% 抵扣），一键打印含净工时公式的 SOW 协议。",
    cta: "生成 SOW 报价",
    tab: "tools",
    view: "quote",
    altLabel: "26 项标准服务",
    altTab: "tools",
    altView: "services"
  },
  {
    step: "04",
    title: "武器拼装 · 管道 ARR",
    desc: "调用 WP-01~09 乐高底座拆单派给 L1–L3 认证工程师，统一接入 Tasty API 探针。",
    cta: "接单交易所",
    tab: "opportunities",
    view: "orders",
    altLabel: "认证与探针",
    altTab: "me",
    altView: ""
  }
];

export function Home({ con, go, onOpenPitch }: { con: Connection; go: Go; onOpenPitch?: () => void }) {
  const [today, setToday] = useState("");
  const [query, Q] = useState("");
  const [caseTrack, setCaseTrack] = useState<"track_a" | "track_b">("track_a");
  const [pulse, setPulse] = useState<{ activeNodes: number; totalCalls24h: number; totalIntercepted: number; totalArrYearly: number } | null>(null);

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", month: "long", day: "numeric", weekday: "long" }).format(new Date())
    );
    fetch("/api/telemetry", { cache: "no-store" })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d?.summary) setPulse(d.summary);
      })
      .catch(() => {});
  }, []);

  const trackACases = con.catalog.cases.filter(c => inferTrack(c) === "track_a");
  const trackBCases = con.catalog.cases.filter(c => inferTrack(c) === "track_b");
  const shownCases = (caseTrack === "track_a" ? trackACases : trackBCases).slice(0, 3);
  const learnCount = con.catalog.assets.filter(a => ["course", "lab", "interview"].includes(a.kind)).length;
  const updates = con.catalog.assets.filter(a => a.kind === "field_update");

  const counts = [
    { label: "全国企业线索", num: overview.total.toLocaleString("en-US"), url: directory, Icon: Building2 },
    { label: "双轨实战案例", num: String(con.catalog.cases.length), url: href("opportunities", "cases"), Icon: Layers3 },
    { label: "标准服务 & 武器", num: `${SERVICE_CATALOG_26.length}+${ARSENAL_COMPONENTS.length}`, url: href("tools", "arsenal"), Icon: Boxes },
    { label: "全球标杆对标", num: BENCHMARK_40_COMPANIES.length + " 家", url: href("opportunities", "benchmarks"), Icon: Globe2 },
    { label: "全国 FDE 岗位", num: String(con.catalog.jobs.length), url: href("opportunities", "jobs"), Icon: BadgeCheck },
    { label: "课件 · 实验 · 面经", num: learnCount + " 份", url: href("learn", "all"), Icon: BookOpen }
  ];
  const first = directory + "?province=广东&city=珠海";

  return (
    <>
      <section className="hero bento-hero">
        <div className="hero-image" />
        <div className="herocopy">
          <div className="hero-kicker">
            <span className="pulse-dot" />
            <CalendarDays size={13} />
            <span>{today} · 国文 FDE 前线部署工程操作系统（ToC 人才聚拢 × ToB 供应链交付）</span>
          </div>
          <h1>
            带着<span className="hero-accent">可盲测的样板</span>进企业，72 小时用净工时说话
          </h1>
          <p className="hero-sub">
            检索归 RAG · 算账归确定性代码 · 异常裁决归人。打通 5.6 万企业寻客、轨道 A/B 38 个案例、26 项标准服务、9 套乐高武器库与认证派单全闭环。
          </p>
          <div className="hero-command-row">
            <form
              className="client-search"
              role="search"
              onSubmit={e => {
                e.preventDefault();
                navigate(directory + (query.trim() ? "?q=" + encodeURIComponent(query.trim()) : ""));
              }}
            >
              <Search size={18} />
              <input
                value={query}
                onChange={e => Q(e.target.value)}
                aria-label="搜索目标企业"
                placeholder="搜 5.6 万企业名、城市或行业（如珠海、化工、外贸）…"
              />
              <button type="submit">搜目标客户</button>
            </form>
            {onOpenPitch && (
              <button type="button" className="hero-deck-btn" onClick={onOpenPitch}>
                <Presentation size={17} />
                <span>开启现场谈单路演 Deck</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
          <div className="hero-links">
            <NavLink tab="opportunities" view="cases" go={go}>
              轨道 A 中小实战样板 ({trackACases.length}) <ChevronRight size={13} />
            </NavLink>
            <NavLink tab="tools" view="arsenal" go={go}>
              组件武器库 WP-01~09 <ChevronRight size={13} />
            </NavLink>
            <NavLink tab="tools" view="quote" go={go}>
              SOW 盲测协议打印 <ChevronRight size={13} />
            </NavLink>
            <a href={first}>
              珠海重点企业 ({overview.zhuhai.toLocaleString("en-US")}) <ChevronRight size={13} />
            </a>
          </div>
        </div>
      </section>

      <div className="stats stats-6">
        {counts.map(({ label, num, url, Icon }) => (
          <a href={url} key={label} className="stat">
            <div>
              <Icon size={15} />
              <span>{label}</span>
            </div>
            <b>{num}</b>
          </a>
        ))}
      </div>

      <Section
        title="FDE 四步标准作战流水线（从陌生拜访到持续管道 ARR）"
        action={
          <span className="muted" style={{ fontSize: 13 }}>
            对标 Palantir Bootcamp × Tribe AI 专家供应链模型
          </span>
        }
      >
        <div className="mission-grid">
          {MISSION_STEPS.map(m => (
            <article className="panel mission-card" key={m.step}>
              <div className="mission-top">
                <span className="mission-step">STAGE {m.step}</span>
                <NavLink tab={m.altTab} view={m.altView} go={go} cls="textlink">
                  {m.altLabel} →
                </NavLink>
              </div>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
              {m.url ? (
                <a className="button outline mission-btn" href={m.url}>
                  {m.cta} <ArrowRight size={14} />
                </a>
              ) : (
                <NavLink tab={m.tab!} view={m.view} go={go} cls="button outline mission-btn">
                  {m.cta} <ArrowRight size={14} />
                </NavLink>
              )}
            </article>
          ))}
        </div>
      </Section>

      <Section
        title="双轨实战案例库（先用本土快赢样板建立信任，再用大厂同款降维锁单）"
        action={
          <div className="inline-switch">
            <button type="button" className={caseTrack === "track_a" ? "on" : ""} onClick={() => setCaseTrack("track_a")}>
              轨道 A · 中小企业实战样板 ({trackACases.length})
            </button>
            <button type="button" className={caseTrack === "track_b" ? "on" : ""} onClick={() => setCaseTrack("track_b")}>
              轨道 B · 大厂工程轻量化迁移 ({trackBCases.length})
            </button>
            <NavLink tab="opportunities" view="cases" go={go} cls="textlink">
              全部 38 个案例 →
            </NavLink>
          </div>
        }
      >
        <div className="casegrid">
          {shownCases.map(c => (
            <CaseRow key={c.id} entry={c} go={go} />
          ))}
        </div>
      </Section>

      <section className="door-banner panel">
        <div className="door-copy">
          <div className="door-badges">
            <span className="tag warm">
              <Zap size={12} /> 本土 B 端破冰三板斧
            </span>
            <span className="tag">签约 100% 抵扣首期款</span>
            <span className="tag">财税/ERP 白牌渠道 3:7 分润</span>
            <span className="tag">珠三角工信补贴协同</span>
          </div>
          <h2>{DOOR_OPENER_72H.title}</h2>
          <p>{DOOR_OPENER_72H.subtitle}</p>
          <div className="door-tiers">
            {DOOR_OPENER_72H.tiers.map(t => (
              <div key={t.name} className="door-tier">
                <b>{t.price}</b>
                <span>{t.name}</span>
                <small>{t.target}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="door-actions">
          {onOpenPitch && (
            <button type="button" className="button primary" onClick={onOpenPitch}>
              <Presentation size={15} /> 现场演示 ROI 回本沙盘
            </button>
          )}
          <NavLink tab="tools" view="diagnosis" go={go} cls="button outline">
            流式生成企业诊断书
          </NavLink>
          <NavLink tab="tools" view="quote" go={go} cls="button outline">
            测算报价 & 打印 SOW
          </NavLink>
        </div>
      </section>

      {pulse && (
        <section className="pulse-strip panel">
          <div className="pulse-title">
            <span className="pulse-dot" />
            <Activity size={16} />
            <b>Tasty API 管道与在网探针实时遥测</b>
            <small>所有派单项目统一接入防飞单运维底座</small>
          </div>
          <div className="pulse-kpis">
            <div>
              <small>在网样板/沙盘节点</small>
              <b>{pulse.activeNodes} 个</b>
            </div>
            <div>
              <small>24h 网关规则调用</small>
              <b>{pulse.totalCalls24h.toLocaleString("zh-CN")} 次</b>
            </div>
            <div>
              <small>累计拦截异常/缺失项</small>
              <b>{pulse.totalIntercepted.toLocaleString("zh-CN")} 处</b>
            </div>
            <div>
              <small>示范节点年化管道 ARR</small>
              <b className="amber-text">{money(pulse.totalArrYearly)}/年</b>
            </div>
          </div>
          <NavLink tab="me" go={go} cls="textlink">
            控制台与网关配置 →
          </NavLink>
        </section>
      )}

      <Section
        title="随身实战武器箱（含 9 套可复用半成品乐高组件）"
        action={
          <a className="textlink" href="/#visit-kit">
            打开 12 步现场陌拜勾选清单 →
          </a>
        }
      >
        <ToolCards go={go} />
      </Section>

      <div className="homecols">
        <Section
          title="全国高薪 FDE 招聘精选"
          action={
            <NavLink tab="opportunities" view="jobs" go={go} cls="textlink">
              全部 {con.catalog.jobs.length} 个岗位 →
            </NavLink>
          }
        >
          <div className="panel">
            {con.catalog.jobs.slice(0, 5).map(j => (
              <JobRow key={j.id} job={j} go={go} />
            ))}
          </div>
        </Section>

        <Section
          title="FDE 项目接单交易所（支持发布悬赏 & 领单）"
          action={
            <NavLink tab="opportunities" view="orders" go={go} cls="textlink">
              进入交易所 →
            </NavLink>
          }
        >
          <div className="panel">
            {PUBLIC_PROJECT_ORDERS.slice(0, 4).map(o => (
              <NavLink key={o.id} tab="opportunities" view="orders" id={o.id} go={go} cls="listrow">
                <span className="tileicon tile-amber">
                  <BriefcaseBusiness size={17} />
                </span>
                <span className="rowbody">
                  <b>{o.public_title}</b>
                  <small>
                    {o.city} · L{o.min_certification} 认证可接 · {o.duration_days} 天
                  </small>
                </span>
                <span className="salary">
                  {money(o.budget_min_cny)}–{money(o.budget_max_cny)}
                </span>
              </NavLink>
            ))}
            <div className="panel-foot">
              <ShieldCheck size={14} />
              <span>总部兜底需求拆解、4-4-2 里程碑资金托管与统一 Tasty API 网关防飞单保护</span>
            </div>
          </div>
        </Section>
      </div>

      <div className="homecols">
        <Section
          title="珠海重点走访企业（点击可 7 天防撞单预约）"
          action={
            <a className="textlink" href={first}>
              珠海 {overview.zhuhai} 家名录 →
            </a>
          }
        >
          <div className="panel">
            {overview.first.map(c => (
              <a key={c.id} className="listrow" href={atlas + "company/" + c.id}>
                <span className="orgicon">
                  <Building2 size={17} />
                </span>
                <span className="rowbody">
                  <b>{c.name}</b>
                  <small>{c.sub} · 点击查看档案、7天预约保护、生成陌拜话术或写复盘</small>
                </span>
                <ChevronRight size={15} />
              </a>
            ))}
          </div>
        </Section>
        <UpcomingTrip con={con} />
      </div>

      <a className="home-reading" href="/#field-library">
        <img src="/fielddesk/arrival.webp" loading="lazy" alt="AI 情景配图：工程师在厂区接待处说明来意" />
        <div>
          <h2>FDE 实战情报库（118 条精选公众号 · 深度访谈 · 视频 · GitHub 仓库）</h2>
          <p>配套 56 页企业 AI 现场培训课件、11 项防幻觉实训实验与大厂 FDE 面经真题，随时带去客户现场或备战面试。</p>
        </div>
        <ChevronRight size={18} />
      </a>

      {updates.length > 0 && (
        <Section
          title="个人 IP · FDE 一线搞钱实盘复盘"
          action={
            <NavLink tab="learn" view="field_update" go={go} cls="textlink">
              全部实盘动态 ({updates.length}) →
            </NavLink>
          }
        >
          <div className="panel">
            {updates.slice(0, 4).map(a => (
              <AssetRow key={a.id} a={a} go={go} viewerLevel={con.effectiveLevel} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
