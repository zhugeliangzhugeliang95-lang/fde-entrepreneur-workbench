"use client";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Calculator,
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  Globe2,
  Layers3,
  LockKeyhole,
  MapPin,
  Plus,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Star
} from "lucide-react";
import {
  assetName,
  industries,
  inferTrack,
  jobKindName,
  levelName,
  levels,
  money,
  salary,
  sourceName,
  trackName,
  type Asset,
  type Case,
  type Level
} from "@/lib/model";
import { PUBLIC_PROJECT_ORDERS, type PublicOrder } from "@/data/ecosystem-track-a";
import { BENCHMARK_40_COMPANIES, BENCHMARK_CATEGORIES } from "@/data/ecosystem-hub";
import type { Go } from "@/lib/navigate";
import { authedFetch, type Connection } from "./data";
import { AssetRow, CaseRow, Empty, FilterSearch, JobRow, Md, NavLink } from "./shared";
import { Button } from "@/components/ui/button";

export function Heading({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <header className="pagehead pagehead-flex">
      <div>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      {action}
    </header>
  );
}

export function Chips({ items, active, onChange }: { items: [string, string][]; active: string; onChange: (v: string) => void }) {
  return (
    <div className="chips">
      {items.map(([k, v]) => (
        <button type="button" key={k} className={active === k ? "on" : ""} onClick={() => onChange(k)} aria-pressed={active === k}>
          {v}
        </button>
      ))}
    </div>
  );
}

function Select({ value, on, options, label }: { value: string; on: (v: string) => void; options: [string, string][]; label: string }) {
  return (
    <select value={value} onChange={e => on(e.target.value)} aria-label={label}>
      <option value="">{label}</option>
      {options.map(([k, v]) => (
        <option key={k} value={k}>
          {v}
        </option>
      ))}
    </select>
  );
}

const distinct = (v: string[]) => [...new Set(v.filter(Boolean))].sort((a, b) => a.localeCompare(b, "zh-CN"));
const cites = (urls: string[]) =>
  urls
    .filter(u => /^https?:\/\//.test(u))
    .map((url, i) => (
      <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="ref">
        {i + 1}. {new URL(url).hostname}
        <ExternalLink size={14} />
      </a>
    ));

function Detail({ back, title, badge, subBadge, children }: { back: () => void; title: string; badge: string; subBadge?: string; children: ReactNode }) {
  return (
    <article className="detail">
      <button className="back" onClick={back}>
        <ChevronLeft size={16} />
        返回列表
      </button>
      <div className="detail-head">
        <div className="meta-pairs">
          <span className="tag warm">{badge}</span>
          {subBadge && <span className="tag">{subBadge}</span>}
        </div>
        <h1>{title}</h1>
      </div>
      {children}
    </article>
  );
}

function Block({ title, body }: { title: string; body?: string }) {
  return body ? (
    <section className="detailblock">
      <h2>{title}</h2>
      <Md text={body} />
    </section>
  ) : null;
}

function More({ all, n, set }: { all: number; n: number; set: (n: number) => void }) {
  return (
    <div className="result-foot">
      <small>
        显示 {Math.min(all, n)} / {all} 条
      </small>
      {all > n && (
        <Button variant="outline" onClick={() => set(n + 24)}>
          加载更多
        </Button>
      )}
    </div>
  );
}

type Props = { con: Connection; go: Go; view: string; id: string };

export function Opportunities({ con, go, view, id }: Props) {
  if (view === "jobs") return <JobsView con={con} go={go} id={id} />;
  if (view === "orders") return <OrdersView con={con} go={go} focusId={id} />;
  if (view === "benchmarks") return <BenchmarksView focusId={id} go={go} />;
  return <CasesView con={con} go={go} id={id} />;
}

function BenchmarksView({ focusId, go }: { focusId: string; go: Go }) {
  const [cat, setCat] = useState<string>("top8");
  const [q, setQ] = useState("");

  useEffect(() => {
    if (focusId) setCat("全部阵营");
  }, [focusId]);

  const list = BENCHMARK_40_COMPANIES.filter(b => {
    if (cat === "top8" && !b.priorityTop8) return false;
    if (cat !== "top8" && cat !== "全部阵营" && b.category !== cat) return false;
    if (
      q.trim() &&
      ![b.name, b.category, b.region, b.positioning, b.fdePlaybook, b.stealableHook].join(" ").toLowerCase().includes(q.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <>
      <Heading
        title="全球 40 家企业 AI 与 FDE 标杆对标情报矩阵"
        desc="横跨「FDE 交付鼻祖、AI 基础设施、自动化应用、国际咨询巨头、中国本土企服」五大阵营，提炼每一家的商业打法与国文可直接复用的实战钩子。"
        action={
          <NavLink tab="opportunities" view="cases" go={go} cls="button outline">
            <Layers3 size={15} /> 查看 38 个双轨案例库
          </NavLink>
        }
      />
      <Chips
        active={cat}
        items={[
          ["top8", "★ Top 8 核心必抄标杆 (8)"],
          ...BENCHMARK_CATEGORIES.map(
            c =>
              [
                c,
                c === "全部阵营"
                  ? `全部 40 家标杆 (${BENCHMARK_40_COMPANIES.length})`
                  : `${c} (${BENCHMARK_40_COMPANIES.filter(x => x.category === c).length})`
              ] as [string, string]
          )
        ]}
        onChange={setCat}
      />
      <div className="filterbar">
        <FilterSearch label="搜公司名（如 Palantir、Distyl、Tribe、Turing、飞书、影刀、金蝶）、打法或可借鉴点…" value={q} onChange={setQ} />
      </div>
      <div className="result-count">
        <Globe2 size={15} /> 当前展示 {list.length} 家标杆企业拆解档案
      </div>
      <div className="benchmark-grid">
        {list.map(b => (
          <article key={b.id} className={"panel benchmark-card " + (b.priorityTop8 || focusId === b.id ? "benchmark-top" : "")}>
            <div className="casehead">
              <div className="meta-pairs" style={{ margin: 0, gap: 6 }}>
                {b.priorityTop8 && (
                  <span className="tag warm">
                    <Star size={11} /> Top 8 重点拆解
                  </span>
                )}
                <span className="tag blue-tag">{b.category}</span>
              </div>
              <small className="muted">{b.region}</small>
            </div>
            <h3>{b.name}</h3>
            <p className="bm-pos">{b.positioning}</p>
            <div className="bm-block">
              <small>FDE / 商业落地打法</small>
              <p>{b.fdePlaybook}</p>
            </div>
            <div className="bm-block bm-hook">
              <small>✦ 我们直接复用的实战钩子</small>
              <p>{b.stealableHook}</p>
            </div>
            <div className="casefoot">
              <a className="textlink" href={b.url} target="_blank" rel="noopener noreferrer">
                访问官方案例 / Bootcamp <ExternalLink size={13} style={{ display: "inline", verticalAlign: "-2px" }} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function CasesView({ con, go, id }: { con: Connection; go: Go; id: string }) {
  const [track, setTrack] = useState<"" | "track_a" | "track_b">("");
  const [industry, setInd] = useState("");
  const [dept, setDept] = useState("");
  const [src, setSrc] = useState("");
  const [q, Q] = useState("");
  const [n, N] = useState(24);
  const [copied, setCopied] = useState(false);

  if (id) {
    const item = con.catalog.cases.find(x => x.id === id);
    if (!item)
      return (
        <Empty title="未找到该案例">
          <Button variant="outline" onClick={() => go("opportunities", "cases")}>
            返回双轨案例库
          </Button>
        </Empty>
      );
    const tr = inferTrack(item);
    const copyCard = async () => {
      const text = [
        `【${trackName[tr]}｜${sourceName[item.source] || item.source}】${item.title}`,
        `行业/部门：${item.industry} · ${item.department}` + (item.scaleFit ? `（适用：${item.scaleFit}）` : ""),
        item.beforeMetric && item.afterMetric ? `量化对比：${item.beforeMetric} → ${item.afterMetric}` : "",
        item.budgetBand ? `参考预算与周期：${item.budgetBand}` + (item.cycleDays ? `（${item.cycleDays}）` : "") : "",
        `核心痛点：${item.pain}`,
        `工程方案：${item.solution}`,
        `成效与口径：${item.outcome}`,
        `中国中小企业落地路径：\n${item.transfer}`
      ]
        .filter(Boolean)
        .join("\n\n");
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    };
    const sendToDiagnosis = () => {
      try {
        sessionStorage.setItem("fde_tool_seed", JSON.stringify({ industry: item.industry, department: item.department, pain: item.pain }));
      } catch {}
      go("tools", "diagnosis");
    };
    const sendToQuote = () => {
      try {
        sessionStorage.setItem(
          "fde_quote_seed",
          JSON.stringify({ caseTitle: item.title, serviceCodes: item.serviceCodes || [], industry: item.industry, department: item.department, pain: item.pain })
        );
      } catch {}
      go("tools", "quote");
    };

    return (
      <Detail back={() => go("opportunities", "cases")} title={item.title} badge={trackName[tr]} subBadge={sourceName[item.source] || item.source}>
        {(item.beforeMetric || item.budgetBand || item.scaleFit) && (
          <div className="case-hero-metrics panel">
            {item.beforeMetric && item.afterMetric && (
              <div>
                <small>前后效率 / 指标对比</small>
                <strong className="metric-highlight">
                  {item.beforeMetric} <ArrowRight size={16} /> {item.afterMetric}
                </strong>
              </div>
            )}
            {item.budgetBand && (
              <div>
                <small>参考预算区间</small>
                <b>{item.budgetBand}</b>
              </div>
            )}
            {item.cycleDays && (
              <div>
                <small>实施周期</small>
                <b>{item.cycleDays}</b>
              </div>
            )}
            {item.scaleFit && (
              <div>
                <small>适用企业画像</small>
                <b>{item.scaleFit}</b>
              </div>
            )}
          </div>
        )}
        <div className="meta-pairs">
          <span>
            行业：<b>{item.industry}</b>
          </span>
          <span>
            职能部门：<b>{item.department}</b>
          </span>
          <span>发布/归属：{item.publisher}</span>
        </div>
        <div className="actions" style={{ marginBottom: 16 }}>
          <Button onClick={sendToDiagnosis}>
            <ScanLine size={15} /> 带入流式 AI 诊断器
          </Button>
          <Button variant="outline" onClick={sendToQuote}>
            <Calculator size={15} /> 按此样板生成报价 & SOW
          </Button>
          <Button variant="outline" onClick={copyCard}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "已复制案例卡" : "复制谈单案例卡"}
          </Button>
        </div>
        <Block title="业务痛点与卡点（The Challenge）" body={item.pain} />
        <Block title="前沿部署工程方案（The Deployment）" body={item.solution} />
        <Block title="成效与核验口径（The Impact）" body={item.outcome} />
        <Block title="中国中小企业轻量化迁移路径" body={item.transfer} />
        {item.question && (
          <section className="detailblock">
            <h2>现场破冰一针见血追问</h2>
            <p className="quote-callout">“{item.question}”</p>
            {item.deliverable && (
              <p className="muted" style={{ marginTop: 8 }}>
                建议当场带回样本：{item.deliverable}
              </p>
            )}
          </section>
        )}
        <section className="detailblock">
          <h2>关联技术栈与标签</h2>
          <div className="chips meta">
            {item.tech.map(t => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </section>
        {item.urls?.length > 0 && (
          <section className="detailblock">
            <h2>来源与参考链接</h2>
            {cites(item.urls)}
            <p className="muted" style={{ marginTop: 8 }}>
              合规声明：严格区分自主/试点交付样板、72h 原型演示与第三方公开标杆改写；具体企业落地收益均以双方封存样本盲测为准。
            </p>
          </section>
        )}
      </Detail>
    );
  }

  const allCases = con.catalog.cases;
  const countA = allCases.filter(c => inferTrack(c) === "track_a").length;
  const countB = allCases.filter(c => inferTrack(c) === "track_b").length;
  const list = allCases.filter(c => {
    const tr = inferTrack(c);
    if (track && tr !== track) return false;
    if (industry && c.industry !== industry) return false;
    if (dept && c.department !== dept) return false;
    if (src && c.source !== src) return false;
    if (
      q.trim() &&
      ![c.title, c.pain, c.solution, c.outcome, c.transfer, c.industry, c.department, c.publisher, ...c.tech]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <>
      <Heading
        title="双轨实战案例库"
        desc="轨道 A 用本土中小企业快赢样板证明「能进场省钱跑通」；轨道 B 拆解国内外头部大工程并给出「中小企业低成本同款迁移方案」。"
        action={
          <div className="actions">
            <NavLink tab="opportunities" view="benchmarks" go={go} cls="button outline">
              <Globe2 size={15} /> 40 家标杆对标
            </NavLink>
            <NavLink tab="tools" view="services" go={go} cls="button outline">
              <Sparkles size={15} /> 72h 诊断敲门砖
            </NavLink>
          </div>
        }
      />
      <Chips
        active={track}
        items={[
          ["", `全部案例 (${allCases.length})`],
          ["track_a", `轨道 A · 中小企业实战样板 (${countA})`],
          ["track_b", `轨道 B · 外部大工程轻量化迁移 (${countB})`]
        ]}
        onChange={v => {
          setTrack(v as "" | "track_a" | "track_b");
          N(24);
        }}
      />
      <div className="filterbar">
        <FilterSearch label="搜行业、痛点（如标书、询盘、核价、对账、质检）或公司" value={q} onChange={Q} />
        <Select value={industry} on={setInd} label="全部行业" options={distinct(allCases.map(c => c.industry)).map(x => [x, x])} />
        <Select value={dept} on={setDept} label="全部部门" options={distinct(allCases.map(c => c.department)).map(x => [x, x])} />
        <Select value={src} on={setSrc} label="全部来源标签" options={Object.entries(sourceName)} />
      </div>
      <div className="result-count">
        <Layers3 size={15} /> 共 {list.length} 个实战与迁移案例（全部明确标注来源口径）
      </div>
      <div className="casegrid">
        {list.slice(0, n).map(c => (
          <CaseRow key={c.id} entry={c} go={go} />
        ))}
      </div>
      {!list.length && (
        <Empty title="没有匹配的案例">
          <Button
            variant="outline"
            onClick={() => {
              setTrack("");
              setInd("");
              setDept("");
              setSrc("");
              Q("");
            }}
          >
            重置筛选条件
          </Button>
        </Empty>
      )}
      <More all={list.length} n={n} set={N} />
    </>
  );
}

function JobsView({ con, go, id }: { con: Connection; go: Go; id: string }) {
  const [kind, setKind] = useState("");
  const [city, setCity] = useState("");
  const [q, Q] = useState("");
  const jobs = con.catalog.jobs;

  if (id) {
    const job = jobs.find(j => j.id === id);
    if (!job)
      return (
        <Empty title="未找到该岗位">
          <Button variant="outline" onClick={() => go("opportunities", "jobs")}>
            返回招聘库
          </Button>
        </Empty>
      );
    return (
      <Detail back={() => go("opportunities", "jobs")} title={job.title} badge={jobKindName[job.kind] || job.kind} subBadge={job.company}>
        <div className="case-hero-metrics panel">
          <div>
            <small>招聘企业</small>
            <b>{job.company}</b>
          </div>
          <div>
            <small>参考月薪区间</small>
            <strong className="metric-highlight">{salary(job)}</strong>
          </div>
          <div>
            <small>工作城市</small>
            <b>{(job.cities || [job.city]).join(" / ")}</b>
          </div>
          <div>
            <small>岗位分类</small>
            <b>{jobKindName[job.kind] || job.kind}</b>
          </div>
        </div>
        {job.highlight && <p className="lede">{job.highlight}</p>}
        <section className="detailblock">
          <h2>核心技能要求</h2>
          <div className="chips meta">
            {job.skills.map(s => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </section>
        <Block title="岗位职责与现场要求" body={job.description} />
        {job.interviewFocus && (
          <section className="detailblock">
            <h2>大厂 / 现场面试考察重点</h2>
            <div className="notice">
              <Sparkles size={16} />
              <span>{job.interviewFocus}</span>
            </div>
            <NavLink tab="learn" view="interview" go={go} cls="textlink">
              前往「大厂 FDE 面经库」刷配套拆解题 →
            </NavLink>
          </section>
        )}
        <section className="detailblock">
          <h2>投递与生态猎头内推</h2>
          <div className="actions">
            <a className="button primary" href={job.url} target="_blank" rel="noopener noreferrer">
              前往企业官方招聘入口 <ExternalLink size={15} />
            </a>
            <NavLink tab="me" go={go} cls="button outline">
              在线考取 L2/L3 认证进入猎头直推池
            </NavLink>
          </div>
        </section>
      </Detail>
    );
  }

  const formalCount = jobs.filter(j => j.kind === "formal_fde").length;
  const relatedCount = jobs.filter(j => j.kind === "related_delivery").length;
  const allCities = distinct(jobs.flatMap(j => j.cities || [j.city]));
  const list = jobs.filter(j => {
    if (kind && j.kind !== kind) return false;
    if (city && !(j.cities || [j.city]).includes(city)) return false;
    if (
      q.trim() &&
      ![j.title, j.company, j.city, ...(j.cities || []), ...j.skills, j.highlight || ""].join(" ").toLowerCase().includes(q.trim().toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <>
      <Heading
        title="全国 FDE 与企业 AI 交付招聘数据库"
        desc="明确区分「正式 FDE（前线部署工程师）」与「AI 解决方案 / 现场交付相关岗」，同步配套面试真题拆解与认证人才猎头直推。"
        action={
          <NavLink tab="learn" view="interview" go={go} cls="button outline">
            <BookOpen size={15} /> 查看大厂 FDE 面经库
          </NavLink>
        }
      />
      <Chips
        active={kind}
        items={[
          ["", `全部岗位 (${jobs.length})`],
          ["formal_fde", `正式 FDE 岗 (${formalCount})`],
          ["related_delivery", `AI 解决方案 / 交付相关岗 (${relatedCount})`]
        ]}
        onChange={setKind}
      />
      <div className="filterbar">
        <FilterSearch label="搜公司（如字节、飞书、智谱、影刀、Palantir）、城市或技能" value={q} onChange={Q} />
        <Select value={city} on={setCity} label="全部城市" options={allCities.map(c => [c, c])} />
      </div>
      <div className="result-count">
        <BadgeCheck size={15} /> 共 {list.length} 个在招与标杆参考岗位
      </div>
      <div className="panel">
        {list.map(j => (
          <JobRow key={j.id} job={j} go={go} />
        ))}
      </div>
      {!list.length && (
        <Empty title="没有匹配的招聘岗位">
          <Button
            variant="outline"
            onClick={() => {
              setKind("");
              setCity("");
              Q("");
            }}
          >
            清空筛选
          </Button>
        </Empty>
      )}
    </>
  );
}

function OrdersView({ con, go, focusId }: { con: Connection; go: Go; focusId: string }) {
  const [orders, setOrders] = useState<PublicOrder[]>(PUBLIC_PROJECT_ORDERS);
  const [applied, setApplied] = useState<string[]>([]);
  const [selected, setSelected] = useState(focusId || "");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [tierFilter, setTierFilter] = useState("");
  const [pubOpen, setPubOpen] = useState(false);

  // Bounty publishing states
  const [pubTitle, setPubTitle] = useState("");
  const [pubIndustry, setPubIndustry] = useState("外贸与跨境电商");
  const [pubCity, setPubCity] = useState("珠海 / 东莞");
  const [pubMin, setPubMin] = useState(12000);
  const [pubMax, setPubMax] = useState(28000);
  const [pubDays, setPubDays] = useState(10);
  const [pubCert, setPubCert] = useState<1 | 2 | 3>(2);
  const [pubSkills, setPubSkills] = useState("Python 确定性校验、PDF 解析、人机复核台");
  const [pubBrief, setPubBrief] = useState("");
  const [pubDeliv, setPubDeliv] = useState("通过 15 份封存历史样本盲测（净工时节省率 ≥ 65%）并交付岗位操作 SOP");

  const eff = con.effectiveLevel;
  const userCertLevel = eff === "certified_l3" ? 3 : eff === "certified_l2" ? 2 : eff === "certified_l1" ? 1 : 0;

  useEffect(() => {
    let active = true;
    authedFetch(con, "/api/orders", undefined, "GET")
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data) {
          if (Array.isArray(data.orders) && data.orders.length) setOrders(data.orders);
          if (Array.isArray(data.appliedOrderIds)) setApplied(data.appliedOrderIds);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [con.userId, con.localToken]);

  const filtered = orders.filter(o => {
    if (tierFilter === "demo") return o.is_demo;
    if (tierFilter === "1") return o.min_certification === 1;
    if (tierFilter === "2") return o.min_certification === 2;
    if (tierFilter === "3") return o.min_certification === 3;
    return true;
  });

  async function ensureLoggedInForAction() {
    if (con.userId) return;
    await con.authAction({ mode: "quick", quickRole: "l3" });
  }

  async function submitApplication(o: PublicOrder, e: React.FormEvent) {
    e.preventDefault();
    if (busy || !note.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      await ensureLoggedInForAction();
      const res = await authedFetch(con, "/api/orders", {
        action: "apply",
        orderId: o.id,
        note: note.trim()
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error || "报名提交失败");
      setApplied(prev => [...new Set([...prev, o.id])]);
      setSelected("");
      setNote("");
      setMsg("报名已持久化写入总部派单库！可在「生态与底座 -> 项目接单报名记录」实时查看审核状态。");
    } catch (err) {
      setMsg((err as Error).message || "提交失败，请重试");
    } finally {
      setBusy(false);
    }
  }

  async function submitPublishOrder(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      await ensureLoggedInForAction();
      const res = await authedFetch(con, "/api/orders", {
        action: "publish",
        public_title: pubTitle,
        industry: pubIndustry,
        city: pubCity,
        budget_min_cny: pubMin,
        budget_max_cny: pubMax,
        duration_days: pubDays,
        min_certification: pubCert,
        required_skills: pubSkills,
        anonymized_brief: pubBrief,
        deliverables: pubDeliv
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error || "发布失败");
      if (data.order) {
        setOrders(prev => [data.order, ...prev]);
        setPubOpen(false);
        setPubTitle("");
        setPubBrief("");
        setMsg(`已成功发布脱敏需求《${data.order.public_title}》至交易所大厅！`);
      }
    } catch (err) {
      setMsg((err as Error).message || "发布失败，请重试");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Heading
        title="FDE 项目接单交易所（企业真实需求拆单与悬赏）"
        desc="总部负责前端诊断获客、模块拆解、4-4-2 里程碑托管与盲测验收兜底；企业/渠道可在线发布脱敏痛点，L1–L3 认证 FDE 工程师领单交付。"
        action={
          <div className="actions">
            <Button onClick={() => setPubOpen(v => !v)}>
              <Plus size={15} /> {pubOpen ? "收起发单台" : "发布企业痛点悬赏单"}
            </Button>
            <NavLink tab="me" go={go} cls="button outline">
              <ShieldCheck size={15} /> 当前身份：{levelName[eff]}
            </NavLink>
          </div>
        }
      />

      {pubOpen && (
        <form className="panel formbox bounty-form" onSubmit={submitPublishOrder}>
          <div className="section-head" style={{ marginBottom: 10 }}>
            <h2>
              <Sparkles size={19} /> 发布脱敏企业痛点需求 / 财税 ERP 渠道转介单
            </h2>
            <span className="tag warm">自动脱敏保护企业实名 · 总部架构师复核拆单</span>
          </div>
          <div className="fields">
            <label>
              脱敏需求标题
              <input
                required
                minLength={6}
                maxLength={100}
                value={pubTitle}
                onChange={e => setPubTitle(e.target.value)}
                placeholder="如：珠海某医疗耗材出口厂 · 欧盟 CE 技术文档一致性核查台"
              />
            </label>
            <label>
              所属行业
              <select value={pubIndustry} onChange={e => setPubIndustry(e.target.value)}>
                {industries.map(ind => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </label>
            <label>
              交付/驻场城市
              <input value={pubCity} onChange={e => setPubCity(e.target.value)} placeholder="如：珠海 / 远程协同" />
            </label>
            <label>
              最低认证等级要求
              <select value={pubCert} onChange={e => setPubCert(+e.target.value as 1 | 2 | 3)}>
                <option value={1}>L1 认证助理部署工程师</option>
                <option value={2}>L2 独立模块交付工程师</option>
                <option value={3}>L3 驻场业务架构师</option>
              </select>
            </label>
            <label>
              模块预算下限（元）
              <input type="number" min={0} max={500000} value={pubMin} onChange={e => setPubMin(+e.target.value)} />
            </label>
            <label>
              模块预算上限（元）
              <input type="number" min={0} max={800000} value={pubMax} onChange={e => setPubMax(+e.target.value)} />
            </label>
            <label>
              预计交付周期（天）
              <input type="number" min={2} max={90} value={pubDays} onChange={e => setPubDays(+e.target.value)} />
            </label>
            <label>
              所需技术栈标签（顿号分隔）
              <input value={pubSkills} onChange={e => setPubSkills(e.target.value)} />
            </label>
          </div>
          <label>
            脱敏业务痛点与输入输出描述
            <textarea
              required
              minLength={15}
              value={pubBrief}
              onChange={e => setPubBrief(e.target.value)}
              placeholder="描述目前人工怎么干、耗时多久、容易出什么错（无需填写真实公司全称）…"
            />
          </label>
          <label>
            标准交付物与盲测验收口径
            <input value={pubDeliv} onChange={e => setPubDeliv(e.target.value)} />
          </label>
          <div className="actions">
            <Button disabled={busy}>{busy ? "正在发布入库…" : "立即发布至接单大厅"}</Button>
            <Button type="button" variant="outline" onClick={() => setPubOpen(false)}>
              取消
            </Button>
          </div>
        </form>
      )}

      <div className="guard-strip panel">
        <div>
          <ShieldCheck size={18} />
          <b>三重防飞单与结算保障</b>
          <span>① 统一接入 Tasty API 网关与 WP-09 交付探针；② 东莞国文信息签专票兜底合同 + 合规结算；③ 4-4-2 里程碑款项托管与信用分红池。</span>
        </div>
      </div>

      <Chips
        active={tierFilter}
        items={[
          ["", `全部需求 (${orders.length})`],
          ["demo", "L1 免费考核演练单"],
          ["1", "L1 助理部署可接"],
          ["2", "L2 独立模块交付"],
          ["3", "L3 驻场架构师"]
        ]}
        onChange={setTierFilter}
      />

      {msg && (
        <div className="notice">
          <Sparkles size={16} />
          <span>{msg}</span>
        </div>
      )}

      <div className="stack">
        {filtered.map(o => {
          const canApply = userCertLevel >= o.min_certification;
          const isApplied = applied.includes(o.id);
          return (
            <article className={"panel order " + (o.is_demo ? "order-demo" : "")} key={o.id}>
              <div className="order-top">
                <div className="meta-pairs" style={{ margin: 0 }}>
                  <span className={"tag " + (o.is_demo ? "mint-tag" : "warm")}>{o.tag}</span>
                  <span className="tag">要求 L{o.min_certification}+ 认证</span>
                  <span className="tag">{o.industry}</span>
                  <span className="muted">
                    <MapPin size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> {o.city}
                  </span>
                </div>
                <span className="salary">
                  {money(o.budget_min_cny)} – {money(o.budget_max_cny)} · {o.duration_days} 天
                </span>
              </div>
              <h3>{o.public_title}</h3>
              <p>{o.anonymized_brief}</p>
              <p className="order-deliv">
                <b>标准交付物：</b>
                {o.deliverables}
              </p>
              <div className="order-foot">
                <div className="chips meta" style={{ margin: 0 }}>
                  {o.required_skills.map(s => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                {isApplied ? (
                  <Button disabled>✓ 已报名入库</Button>
                ) : canApply ? (
                  <Button onClick={() => setSelected(selected === o.id ? "" : o.id)}>{selected === o.id ? "收起表单" : "立即报名领单"}</Button>
                ) : (
                  <Button variant="outline" onClick={() => go("me")}>
                    <LockKeyhole size={14} /> 需 L{o.min_certification} 认证（去在线闯关升级）
                  </Button>
                )}
              </div>
              {selected === o.id && canApply && (
                <form className="order-apply-form" onSubmit={e => submitApplication(o, e)}>
                  <label>
                    接单技术路径与可投入排期说明
                    <textarea
                      required
                      maxLength={2000}
                      value={note}
                      onChange={e => setNote(e.target.value)}
                      placeholder="简述拟复用的武器库模块（如 WP-01 OOXML 合稿、WP-03 BOM 核价）、每周可投入小时数及最快进场时间…"
                    />
                  </label>
                  <div className="actions">
                    <Button disabled={busy}>{busy ? "提交中…" : "确认提交接单申请（持久化存库）"}</Button>
                    <Button type="button" variant="outline" onClick={() => setSelected("")}>
                      取消
                    </Button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}

export function Knowledge({ con, view, id, go, github = false }: Props & { github?: boolean }) {
  const [q, Q] = useState("");
  const [lvl, setLvl] = useState("");
  const [n, N] = useState(24);
  const active = github ? "github" : view || "all";
  const baseList = con.catalog.assets.filter(a => (github ? a.kind === "github" : a.kind !== "github" && a.kind !== "visit_method"));
  const list = baseList.filter(
    a => (active === "all" || a.kind === active) && (!lvl || a.level === lvl) && [a.title, a.summary, ...a.tags].join(" ").toLowerCase().includes(q.toLowerCase())
  );

  if (id)
    return (
      <AssetDetail
        key={id + con.userId + con.effectiveLevel}
        a={con.catalog.assets.find(x => x.id === id)}
        con={con}
        back={() => go(github ? "tools" : "learn", active)}
        go={go}
      />
    );

  const countByKind = (k: string) => baseList.filter(a => a.kind === k).length;

  return (
    <>
      <Heading
        title={github ? "GitHub 开源解决方案库" : "FDE 学习与实战武器库"}
        desc={
          github
            ? "按业务场景查找可商用的开源代码、原始仓库与首单验证部署指南。"
            : "完整承载 56 页企业 AI 现场培训课件、11 项防幻觉实训实验、大厂 FDE 面经真题与个人 IP 一线实盘复盘。"
        }
        action={
          !github && (
            <NavLink tab="me" go={go} cls="button outline">
              当前权限：{levelName[con.effectiveLevel]}
            </NavLink>
          )
        }
      />
      {github && (
        <a className="fieldkit-entry" href="/#field-library?format=github">
          查看完整 118 条实战情报索引（公众号 · 深度访谈 · 视频 · GitHub）→
        </a>
      )}
      {!github && (
        <Chips
          active={active}
          items={[
            ["all", `全部 (${baseList.length})`],
            ["course", `56页培训课件 (${countByKind("course")})`],
            ["lab", `11项实训实验 (${countByKind("lab")})`],
            ["interview", `大厂FDE面经 (${countByKind("interview")})`],
            ["field_update", `实盘动态 (${countByKind("field_update")})`]
          ]}
          onChange={v => go("learn", v)}
        />
      )}
      <div className="filterbar">
        <FilterSearch label="搜索标题、主题（如标书合稿、防幻觉、Palantir、询盘核价、盲测验收）" value={q} onChange={Q} />
        {!github && (
          <Select
            value={lvl}
            on={setLvl}
            label="全部权限等级"
            options={[
              ["free", "免费公开"],
              ["vip", "生态会员 VIP 专享"],
              ["certified_l1", "L1 认证交付武器库"]
            ]}
          />
        )}
      </div>
      <div className="result-count">
        <BookOpen size={15} /> 共 {list.length} 份实战资料
      </div>
      <div className="panel">
        {list.slice(0, n).map(x => (
          <AssetRow a={x} key={x.id} go={go} viewerLevel={con.effectiveLevel} />
        ))}
      </div>
      {!list.length && <Empty title="没有匹配的资料" />}
      <More all={list.length} n={n} set={N} />
    </>
  );
}

function AssetDetail({ a, con, back, go }: { a?: Asset; con: Connection; back: () => void; go: Go }) {
  const allowed = !!a && levels.indexOf(con.effectiveLevel) >= levels.indexOf(a.level as Level);
  const [loaded, L] = useState<Asset | null>(null);
  const [err, E] = useState("");
  useEffect(() => {
    let active = true;
    L(null);
    E("");
    if (a && con.db && allowed && con.userId && !con.localToken) {
      con.db
        .from("knowledge_assets")
        .select("body_md,original_urls,repository_url,deployment_md")
        .eq("source_key", a.id)
        .maybeSingle()
        .then(({ data, error }) => {
          if (active) {
            if (data) L({ ...a, body: data.body_md, urls: data.original_urls, repo: data.repository_url, deploy: data.deployment_md });
            else if (error && !a.body) E("暂时无法从数据库读取该资料。");
          }
        });
    }
    return () => {
      active = false;
    };
  }, [a, con.db, allowed, con.userId, con.localToken]);

  if (!a)
    return (
      <Empty title="未找到这份资料">
        <button onClick={back}>返回列表</button>
      </Empty>
    );
  const item = loaded || a;
  return (
    <Detail back={back} title={a.title} badge={assetName[a.kind] || a.kind} subBadge={levelName[a.level as Level]}>
      <p className="lede">{a.summary}</p>
      {!allowed ? (
        <div className="gate">
          <LockKeyhole />
          <h2>{levelName[a.level as Level]}专享内容</h2>
          <p>输入社群体验兑换码（如 FDE-VIP-2026）或完成在线认证闯关即可永久解锁完整实操手册。</p>
          <Button onClick={() => go("me")}>前往「生态与底座」激活解锁</Button>
        </div>
      ) : (
        <>
          <Md text={item.body || err || "正在载入正文…"} />
          {item.deploy && <Block title="部署与首单验证指南" body={item.deploy} />}
          {item.repo && (
            <a className="button outline" href={item.repo} target="_blank" rel="noopener noreferrer">
              打开 GitHub 仓库 <ExternalLink size={15} />
            </a>
          )}
          {item.urls?.length > 0 && (
            <section className="detailblock">
              <h2>参考资料出处</h2>
              {cites(item.urls)}
            </section>
          )}
          {err && !item.body && <p role="alert">{err}</p>}
        </>
      )}
    </Detail>
  );
}
