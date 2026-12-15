"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Calculator,
  Check,
  Code2,
  Copy,
  FileCheck2,
  GitFork,
  MapPin,
  Presentation,
  Printer,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Zap
} from "lucide-react";
import type { Go } from "@/lib/navigate";
import { departments, inferTrack, industries, levelName, money, type Case } from "@/lib/model";
import { calculate, modules, quotePresets, type QuoteInput } from "@/lib/pricing";
import { COLD_VISIT_PITCHES, DOOR_OPENER_72H, SERVICE_CATALOG_26, SERVICE_GROUPS, type ServiceItem } from "@/data/ecosystem-track-a";
import { ARSENAL_COMPONENTS, type ArsenalComponent } from "@/data/ecosystem-hub";
import { Button } from "@/components/ui/button";
import { authedFetch, type Connection } from "./data";
import { useEntries } from "@/atlas/catalog";
import { Chips, Heading, Knowledge } from "./library";
import { CaseRow, FilterSearch, Md, NavLink } from "./shared";
import { ToolCards } from "./home";

const headers: Record<string, string> = {
  diagnosis: "流式企业 AI 诊断器",
  quote: "报价 & 盲测 SOW 生成",
  visit: "企业陌拜作战助手",
  services: "26 项服务 & 72h 敲门砖",
  arsenal: "组件武器库 (WP-01~09)",
  github: "GitHub 开源方案"
};

export function Tools({
  con,
  view,
  id,
  go,
  onOpenPitch
}: {
  con: Connection;
  view: string;
  id: string;
  go: Go;
  onOpenPitch?: () => void;
}) {
  const entry = useEntries(id && !["github", "services", "arsenal"].includes(view) ? [id] : []).data?.[id];
  if (!headers[view])
    return (
      <>
        <Heading
          title="FDE 实战武器箱"
          desc="围绕「进场破冰 → 流式痛点诊断 → 乐高武器选型 → 盲测 SOW 锁单」打造的六套随身作战武器。"
          action={
            onOpenPitch && (
              <Button variant="outline" onClick={onOpenPitch}>
                <Presentation size={15} /> 启动现场路演 Deck
              </Button>
            )
          }
        />
        <ToolCards go={go} />
        <NavLink tab="tools" view="github" go={go} cls="github-entry">
          <GitFork />
          <div>
            <h3>GitHub 开源解决方案库（37+ 可商用项目）</h3>
            <p>按企业痛点检索现成开源仓库、许可证与首单部署步骤</p>
          </div>
        </NavLink>
      </>
    );

  if (view === "github") return <Knowledge github con={con} view="github" id={id} go={go} />;

  if (view === "arsenal")
    return (
      <>
        <Heading
          title="总部半成品组件武器库（WP-01 ~ WP-09）"
          desc="前端展示定制化咨询形象，后端靠高复用乐高底座交付——将传统外包 15 人天的开发周期压缩至 2–4 人天，锁死交付质量与高毛利。"
        />
        <Chips items={Object.entries(headers)} active={view} onChange={v => go("tools", v)} />
        <ArsenalCatalog focusId={id} go={go} />
      </>
    );

  if (view === "services")
    return (
      <>
        <Heading
          title="26 项标准服务手册 & 72h 诊断敲门砖"
          desc="对外呈现清晰专业的服务边界；先用《72 小时落地诊断 + 原型盲测》低门槛敲门，再切入正式项目与年度顾问。"
        />
        <Chips items={Object.entries(headers)} active={view} onChange={v => go("tools", v)} />
        <ServicesCatalog focusCode={id} go={go} />
      </>
    );

  return (
    <>
      <Heading
        title={headers[view]}
        desc={
          view === "quote"
            ? "支持 72h 敲门砖、单点快赢与年度顾问套餐测算，一键生成可打印 PDF 的《企业 AI 现场部署暨盲测验收 SOW 协议》。"
            : view === "visit"
              ? "结合目标企业画像实时流式输出 30 分钟跟岗提纲、8 大老板追问与 3 套高转化破冰话术。"
              : "输入 24 行业 × 16 部门真实卡点，双引擎实时流式输出防幻觉三层架构、匹配 26 项服务、乐高武器库与 ROI 盲测路径。"
        }
      />
      {entry && (
        <div className="client-context">
          <MapPin size={16} />
          <span>当前关联企业</span>
          <b>{entry.card.n}</b>
          <a href={"/#company/" + id}>查看企业档案 →</a>
        </div>
      )}
      {view === "visit" && (
        <a className="fieldkit-entry" href={"/#visit-kit" + (id ? "?id=" + encodeURIComponent(id) : "")}>
          <BookOpen size={16} /> 打开 12 步现场陌拜动作与勾选清单 →
        </a>
      )}
      <Chips items={Object.entries(headers)} active={view} onChange={v => go("tools", v, ["github", "services", "arsenal"].includes(v) ? "" : id)} />
      {view === "quote" ? (
        <Quotation con={con} go={go} leadId={entry?.card.id} company={entry?.card.n} />
      ) : (
        <Advisor key={view} con={con} go={go} visit={view === "visit"} leadId={id} />
      )}
    </>
  );
}

function useCopy() {
  const [copied, C] = useState(false);
  return {
    copied,
    copy: async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        C(true);
        setTimeout(() => C(false), 1600);
      } catch {
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" }),
          u = URL.createObjectURL(blob),
          a = document.createElement("a");
        a.href = u;
        a.download = "工作台导出.txt";
        a.click();
        setTimeout(() => URL.revokeObjectURL(u), 1000);
      }
    }
  };
}

function ArsenalCatalog({ focusId, go }: { focusId: string; go: Go }) {
  const [cat, setCat] = useState("全部类别");
  const [q, setQ] = useState("");
  const [openCode, setOpenCode] = useState<string>(focusId || "ars-ooxml-merger");
  const cp = useCopy();

  const categories = ["全部类别", "文档与标书工程", "外贸与获客引擎", "业财与数据核对", "中台脚手架与探针"];
  const list = ARSENAL_COMPONENTS.filter(
    a =>
      (cat === "全部类别" || a.category === cat) &&
      (!q.trim() || [a.code, a.name, a.summary, a.architecture, ...a.stack].join(" ").toLowerCase().includes(q.trim().toLowerCase()))
  );

  const jumpToQuote = (a: ArsenalComponent) => {
    try {
      sessionStorage.setItem(
        "fde_quote_seed",
        JSON.stringify({
          modules: a.quoteModuleIds,
          serviceNames: [`${a.code}｜${a.name}`],
          pain: a.summary
        })
      );
    } catch {}
    go("tools", "quote");
  };

  return (
    <>
      <Chips active={cat} items={categories.map(c => [c, c])} onChange={setCat} />
      <div className="filterbar">
        <FilterSearch label="搜组件编号（WP-01）、OOXML 标书、BOM 核价、COA 分屏、进销存、Tasty 探针…" value={q} onChange={setQ} />
      </div>
      <div className="arsenal-grid">
        {list.map(a => {
          const savedPct = Math.round(((a.fromZeroDays - a.withArsenalDays) / a.fromZeroDays) * 100);
          const expanded = openCode === a.id;
          return (
            <article key={a.id} className={"panel arsenal-card " + (focusId === a.id ? "arsenal-focus" : "")}>
              <div className="casehead">
                <div className="meta-pairs" style={{ margin: 0, gap: 6 }}>
                  <span className="tag warm">{a.code}</span>
                  <span className="tag blue-tag">{a.category}</span>
                </div>
                <span className="tag">{levelName[a.access]}可调阅</span>
              </div>
              <h3>{a.name}</h3>
              <div className="compression-widget">
                <div className="compression-labels">
                  <span className="muted">从零开发：{a.fromZeroDays} 人天</span>
                  <b className="mint-text">调用底座：{a.withArsenalDays} 人天（提速 {savedPct}%）</b>
                </div>
                <div className="compression-rail">
                  <i style={{ width: Math.max(14, Math.round((a.withArsenalDays / a.fromZeroDays) * 100)) + "%" }} />
                </div>
              </div>
              <p>{a.summary}</p>
              <div className="bm-block">
                <small>标准流水线架构</small>
                <p>{a.architecture}</p>
              </div>
              <div className="chips meta" style={{ margin: "4px 0" }}>
                {a.stack.map(st => (
                  <span key={st}>{st}</span>
                ))}
              </div>
              {expanded && (
                <div className="code-hint" style={{ marginTop: 6 }}>
                  <div className="casehead" style={{ marginBottom: 4 }}>
                    <small style={{ margin: 0 }}>工程接口契约示例：</small>
                    <button type="button" className="textlink" onClick={() => cp.copy(a.snippet)}>
                      {cp.copied ? "✓ 已复制" : "复制契约"}
                    </button>
                  </div>
                  <code>{a.snippet}</code>
                </div>
              )}
              <div className="service-foot" style={{ marginTop: "auto" }}>
                <button type="button" className="textlink" onClick={() => setOpenCode(expanded ? "" : a.id)}>
                  <Code2 size={14} style={{ display: "inline", verticalAlign: "-2px" }} /> {expanded ? "收起代码契约" : "查看接口契约"}
                </button>
                <button type="button" className="textlink amber-text" onClick={() => jumpToQuote(a)}>
                  按此组件生成 SOW 报价 <ArrowRight size={13} style={{ display: "inline", verticalAlign: "-2px" }} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

function ServicesCatalog({ focusCode, go }: { focusCode: string; go: Go }) {
  const [group, setGroup] = useState<string>("全部方向");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>(focusCode ? [focusCode] : ["S01", "S05", "S10"]);
  const cp = useCopy(),
    pitchCp = useCopy();

  useEffect(() => {
    if (focusCode && !picked.includes(focusCode)) setPicked(p => [...p, focusCode]);
  }, [focusCode]);

  const list = SERVICE_CATALOG_26.filter(
    s =>
      (group === "全部方向" || s.group === group) &&
      (!q.trim() || [s.code, s.num, s.title, s.detail, s.deliverable, s.group].join(" ").toLowerCase().includes(q.trim().toLowerCase()))
  );
  const chosenItems = SERVICE_CATALOG_26.filter(s => picked.includes(s.code));

  const toggle = (code: string) => setPicked(prev => (prev.includes(code) ? prev.filter(x => x !== code) : [...prev, code]));
  const jumpToQuote = (items: ServiceItem[]) => {
    const mods = [...new Set(items.flatMap(i => i.quoteModules))];
    try {
      sessionStorage.setItem("fde_quote_seed", JSON.stringify({ modules: mods, serviceNames: items.map(i => i.num + "｜" + i.title) }));
    } catch {}
    go("tools", "quote");
  };

  return (
    <>
      <section className="panel door-detail">
        <div className="door-detail-head">
          <div>
            <div className="meta-pairs" style={{ margin: "0 0 8px" }}>
              <span className="tag warm">
                <Zap size={12} /> 低门槛敲门砖
              </span>
              <span className="tag">签约正式项目 100% 抵扣首付款</span>
            </div>
            <h2>{DOOR_OPENER_72H.title}</h2>
            <p className="muted">{DOOR_OPENER_72H.subtitle}</p>
          </div>
          <Button
            onClick={() => {
              const text = [
                DOOR_OPENER_72H.title,
                DOOR_OPENER_72H.subtitle,
                "\n【三档阶梯方案】",
                ...DOOR_OPENER_72H.tiers.map(t => `- ${t.name}（${t.price}｜适合：${t.target}）：${t.scope}`),
                "\n【72 小时标准推进节奏】",
                ...DOOR_OPENER_72H.timeline.map(d => `${d.day} ${d.title}\n` + d.points.map(p => "  · " + p).join("\n")),
                "\n【白牌渠道合作】" + DOOR_OPENER_72H.channelKit.desc
              ].join("\n");
              pitchCp.copy(text);
            }}
          >
            {pitchCp.copied ? <Check size={15} /> : <Copy size={15} />}
            {pitchCp.copied ? "已复制敲门砖方案" : "复制 72h 敲门砖给客户"}
          </Button>
        </div>
        <div className="door-grid-3">
          {DOOR_OPENER_72H.tiers.map(t => (
            <div className="subcard" key={t.name}>
              <span className="salary">{t.price}</span>
              <h3>{t.name}</h3>
              <small className="muted">{t.target}</small>
              <p>{t.scope}</p>
            </div>
          ))}
        </div>
        <div className="door-grid-3" style={{ marginTop: 12 }}>
          {DOOR_OPENER_72H.timeline.map(d => (
            <div className="subcard" key={d.day}>
              <span className="tag warm">{d.day}</span>
              <h3 style={{ marginTop: 8 }}>{d.title}</h3>
              <ul className="compact-list">
                {d.points.map(p => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="homecols" style={{ marginTop: 12 }}>
          <div className="subcard">
            <h3>
              <Sparkles size={15} style={{ display: "inline", verticalAlign: "-2px" }} /> {DOOR_OPENER_72H.channelKit.title}
            </h3>
            <p>{DOOR_OPENER_72H.channelKit.desc}</p>
          </div>
          <div className="subcard">
            <h3>
              <ShieldCheck size={15} style={{ display: "inline", verticalAlign: "-2px" }} /> {DOOR_OPENER_72H.subsidyTip.title}
            </h3>
            <p>{DOOR_OPENER_72H.subsidyTip.desc}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>国文信息 · 涵盖 26 项服务的标准化企业 AI 交付目录</h2>
          {chosenItems.length > 0 && (
            <div className="actions">
              <Button onClick={() => jumpToQuote(chosenItems)}>
                <Calculator size={15} /> 按已选 {chosenItems.length} 项生成报价 & SOW
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  cp.copy(
                    "【国文信息科技 · 企业 AI 建议服务清单】\n\n" +
                      chosenItems.map(s => `${s.num}｜${s.title}（${s.priceHint}）\n- 服务内容：${s.detail}\n- 标准交付物：${s.deliverable}`).join("\n\n")
                  )
                }
              >
                {cp.copied ? <Check size={15} /> : <Copy size={15} />}
                {cp.copied ? "已复制服务建议单" : "复制已选服务清单"}
              </Button>
            </div>
          )}
        </div>
        <Chips active={group} items={SERVICE_GROUPS.map(g => [g, g])} onChange={setGroup} />
        <div className="filterbar">
          <FilterSearch label="搜服务编号（如 S22）、标书、外贸、知识库、ERP、质检、实训…" value={q} onChange={setQ} />
        </div>
        <div className="service-grid">
          {list.map(s => {
            const on = picked.includes(s.code);
            return (
              <article key={s.code} className={"panel service-card " + (on ? "service-on" : "")} onClick={() => toggle(s.code)}>
                <div className="casehead">
                  <span className="tag warm">
                    {s.num}｜{s.group}
                  </span>
                  <span className="salary" style={{ fontSize: 13 }}>
                    {s.priceHint}
                  </span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.detail}</p>
                <small className="service-deliv">交付物：{s.deliverable}</small>
                <div className="service-foot">
                  <span className="tag">{on ? "✓ 已加入建议清单" : "点击勾选组合"}</span>
                  <button
                    type="button"
                    className="textlink"
                    onClick={e => {
                      e.stopPropagation();
                      jumpToQuote([s]);
                    }}
                  >
                    单独算报价 →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

function Quotation({ con, go, leadId, company: propCompany }: { con: Connection; go: Go; leadId?: string; company?: string }) {
  const [presetId, setPresetId] = useState("sme_pilot");
  const [input, F] = useState<QuoteInput>({ selected: ["diagnosis_poc", "doc_ocr", "workflow", "training"], extra: 1, rate: 1800, months: 3, difficulty: 1 });
  const [clientName, setClientName] = useState(propCompany || "");
  const [clientInd, setClientInd] = useState("外贸与跨境电商");
  const [clientDept, setClientDept] = useState("销售与商务");
  const [clientPain, setClientPain] = useState("");
  const [seedNote, setSeedNote] = useState("");
  const [msg, M] = useState("");
  const [busy, B] = useState(false);
  const [sowMd, setSowMd] = useState("");
  const [sowBusy, setSowBusy] = useState(false);
  const cp = useCopy(),
    sowCp = useCopy(),
    rid = useRef("");

  useEffect(() => {
    if (propCompany) setClientName(propCompany);
  }, [propCompany]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("fde_quote_seed");
      if (!raw) return;
      sessionStorage.removeItem("fde_quote_seed");
      const parsed = JSON.parse(raw) as {
        modules?: string[];
        serviceNames?: string[];
        caseTitle?: string;
        serviceCodes?: string[];
        company?: string;
        industry?: string;
        department?: string;
        pain?: string;
      };
      if (parsed.modules?.length) {
        const valid = parsed.modules.filter(m => modules.some(x => x.id === m));
        if (valid.length) {
          F(prev => ({ ...prev, selected: valid }));
          setPresetId("");
        }
      } else if (parsed.serviceCodes?.length) {
        const mapped = [...new Set(SERVICE_CATALOG_26.filter(s => parsed.serviceCodes!.includes(s.code)).flatMap(s => s.quoteModules))];
        if (mapped.length) {
          F(prev => ({ ...prev, selected: mapped }));
          setPresetId("");
        }
      }
      if (parsed.company) setClientName(parsed.company);
      if (parsed.industry && industries.includes(parsed.industry)) setClientInd(parsed.industry);
      if (parsed.department && departments.includes(parsed.department)) setClientDept(parsed.department);
      if (parsed.pain) setClientPain(parsed.pain);
      if (parsed.caseTitle) setSeedNote("已按样板「" + parsed.caseTitle + "」自动匹配交付模块与 SOW 参数");
      else if (parsed.serviceNames?.length) setSeedNote("已导入所选模块：" + parsed.serviceNames.join("、"));
      else if (parsed.pain) setSeedNote("已从 AI 诊断器同步客户痛点与交付参数");
    } catch {}
  }, []);

  function applyPreset(id: string) {
    const p = quotePresets.find(x => x.id === id);
    if (!p) return;
    setPresetId(id);
    F({ ...p.input });
    M("");
    setSowMd("");
    rid.current = "";
  }

  function change(x: Partial<QuoteInput>) {
    F({ ...input, ...x });
    setPresetId("");
    M("");
    setSowMd("");
    rid.current = "";
  }

  let value: ReturnType<typeof calculate> | undefined;
  try {
    value = calculate(input);
  } catch {}

  const activePreset = quotePresets.find(x => x.id === presetId);

  async function save() {
    if (!value || busy) return;
    B(true);
    M("");
    try {
      if (!con.userId) await con.authAction({ mode: "quick", quickRole: "l3" });
      rid.current = rid.current || crypto.randomUUID();
      const r = await authedFetch(con, "/api/quotation", { ...input, companyId: leadId, company: clientName, requestId: rid.current });
      const x = await r.json();
      M(r.ok ? (x.saved ? "✓ 已持久化保存到「生态与底座 -> 工具记录」。" : "计算成功。") : x.error || "保存失败");
    } catch {
      M("保存失败，请检查网络连接。");
    } finally {
      B(false);
    }
  }

  async function generateSow() {
    if (!value || sowBusy) return;
    setSowBusy(true);
    M("");
    try {
      const r = await authedFetch(con, "/api/proposal", {
        ...input,
        companyId: leadId,
        company: clientName,
        industry: clientInd,
        department: clientDept,
        pain: clientPain,
        presetName: activePreset?.name,
        fixedRange: activePreset?.fixedRange,
        requestId: crypto.randomUUID()
      });
      const x = await r.json();
      if (!r.ok) throw Error(x.error || "生成协议失败");
      setSowMd(x.markdown);
      M("✓ 已生成正式盲测 SOW 建议书，可直接复制或点击「打印 / 导出 PDF」。");
    } catch (e) {
      M((e as Error).message || "生成失败");
    } finally {
      setSowBusy(false);
    }
  }

  return (
    <>
      {seedNote && (
        <div className="notice">
          <Sparkles size={15} />
          <span>{seedNote}</span>
        </div>
      )}
      <div className="preset-grid">
        {quotePresets.map(p => (
          <button type="button" key={p.id} className={"panel preset-card " + (presetId === p.id ? "preset-on" : "")} onClick={() => applyPreset(p.id)}>
            <div className="casehead">
              <span className="tag warm">{p.badge}</span>
              {p.fixedRange && (
                <span className="salary" style={{ fontSize: 13 }}>
                  {p.fixedRange}
                </span>
              )}
            </div>
            <h3>{p.name}</h3>
            <p>{p.desc}</p>
          </button>
        ))}
      </div>
      <div className="twoform" style={{ marginTop: 16 }}>
        <div className="panel formbox">
          <h2>
            <Calculator size={20} /> 交付模块与客户抬头参数
          </h2>
          <div className="fields" style={{ marginBottom: 8 }}>
            <label>
              客户企业抬头（用于 SOW 协议）
              <input value={clientName} onChange={e => setClientName(e.target.value)} placeholder="如：珠海某新材料有限公司" />
            </label>
            <label>
              客户所属行业
              <select value={clientInd} onChange={e => setClientInd(e.target.value)}>
                {industries.map(ind => (
                  <option key={ind}>{ind}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            拟解决痛点摘要（选填，将写入 SOW 第一章）
            <input value={clientPain} onChange={e => setClientPain(e.target.value)} placeholder="如：百页标书多人合稿与星号废标核查 / 外贸多语种 BOM 核价" />
          </label>
          <fieldset>
            <legend>勾选建设模块（关联 26 项标准服务编码）</legend>
            <div className="modulegrid">
              {modules.map(m => (
                <label className={"checktile " + (input.selected.includes(m.id) ? "chosen" : "")} key={m.id}>
                  <input
                    type="checkbox"
                    checked={input.selected.includes(m.id)}
                    onChange={() =>
                      change({ selected: input.selected.includes(m.id) ? input.selected.filter(k => k !== m.id) : [...input.selected, m.id] })
                    }
                  />
                  <span>
                    {m.name}
                    <small>
                      {m.days} 基础人天 · 对应 {m.serviceCode}
                    </small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="fields">
            <label>
              现场系统复杂度
              <select value={input.difficulty} onChange={e => change({ difficulty: +e.target.value })}>
                <option value="1">标准（独立表格/文档闭环）· ×1.0</option>
                <option value="1.3">中等（多格式脏数据 + 企微/飞书）· ×1.3</option>
                <option value="1.6">复杂（私有化 + 老旧 ERP 深度对接）· ×1.6</option>
              </select>
            </label>
            {(
              [
                ["extra", "额外驻场/定制人天", 0, 365],
                ["rate", "FDE 人天单价（元）", 100, 50000],
                ["months", "托管运维/年度顾问（月）", 0, 36]
              ] as const
            ).map(([key, label, min, max]) => (
              <label key={key}>
                {label}
                <input
                  type="number"
                  min={min}
                  max={max}
                  value={Number.isNaN(input[key]) ? "" : input[key]}
                  onChange={e => change({ [key]: e.target.value === "" ? NaN : e.target.valueAsNumber })}
                />
              </label>
            ))}
          </div>
        </div>

        <aside className="panel formbox quote-result">
          <span className="tag warm">{activePreset ? activePreset.name : "定制组合测算"}</span>
          <h2>商务预算与盲测 SOW 锁单</h2>
          {value ? (
            <>
              <strong>
                {activePreset?.fixedRange || (
                  <>
                    {money(value.low)} <em>至</em> {money(value.high)}
                  </>
                )}
              </strong>
              <dl>
                {[
                  ["预计总工作量", value.days + " 标准人天"],
                  ["工程开发与实施费", money(value.build)],
                  ["托管运维/顾问费（" + input.months + "个月）", money(value.maintenance)],
                  ["里程碑结算方式", "40% 启动 · 40% 盲测上线 · 20% 尾款"],
                  ["低门槛敲门砖先导", "¥9,800（签约 30 天内 100% 抵扣）"]
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p>
                验收红线：隔离 70% 开发集与 30% 客户业务主管封存盲测集，按包含运行、人工复核及返工在内的「全口径净工时节省率」现场计时签字。
              </p>
              <div className="actions" style={{ marginTop: 14 }}>
                <Button onClick={generateSow} disabled={sowBusy}>
                  <FileCheck2 size={15} /> {sowBusy ? "正在编排协议…" : "生成盲测 SOW 项目建议书"}
                </Button>
                <Button variant="outline" onClick={save} disabled={busy}>
                  {busy ? "保存中…" : "保存报价记录"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    cp.copy(
                      [
                        (clientName ? clientName + " · " : "") + "企业 AI 前沿部署（FDE）项目初步报价单",
                        "包含模块：" + input.selected.map(k => modules.find(m => m.id === k)?.name).join("、"),
                        "预计工作量：" + value.days + " 人天（含现场访谈、确定性校验开发与岗位实训）",
                        "工程实施费：" + money(value.build) + "｜托管运维（" + input.months + "个月）：" + money(value.maintenance),
                        "综合预算区间：" + (activePreset?.fixedRange || money(value.low) + " – " + money(value.high)),
                        "破冰建议：可先启动 ¥9,800《72 小时落地诊断 + 原型盲测》，30 天内正式签约 100% 抵扣首期款。"
                      ].join("\n")
                    )
                  }
                >
                  {cp.copied ? <Check size={15} /> : <Copy size={15} />}
                  {cp.copied ? "已复制简版" : "复制简版报价"}
                </Button>
              </div>
            </>
          ) : (
            <p>请至少勾选一个模块，并核对人天与单价。</p>
          )}
          {msg && <p className="form-status" role="status">{msg}</p>}
        </aside>
      </div>

      {sowMd && (
        <section className="panel sow-sheet printable-sow">
          <div className="sow-toolbar no-print">
            <div className="meta-pairs" style={{ margin: 0 }}>
              <span className="tag warm">正式商务交付文档</span>
              <span className="muted">可直接打印给客户签字或浏览器「另存为 PDF」</span>
            </div>
            <div className="actions">
              <Button variant="outline" onClick={() => sowCp.copy(sowMd)}>
                {sowCp.copied ? <Check size={15} /> : <Copy size={15} />}
                {sowCp.copied ? "已复制协议全文" : "复制 Markdown"}
              </Button>
              <Button onClick={() => window.print()}>
                <Printer size={15} /> 打印 / 导出 PDF 协议
              </Button>
            </div>
          </div>
          <Md text={sowMd} />
        </section>
      )}
    </>
  );
}

function rankCase(c: Case, industry: string, dept: string, pain: string) {
  const t = [c.title, c.pain, c.solution, c.transfer, c.industry, c.department, ...c.tech].join(" ");
  const words = pain.match(/[\u3400-\u9fff]{2,}|[a-zA-Z0-9]+/g) || [];
  let n = 0;
  for (const w of words)
    for (let i = 0; i < w.length - 1; i++) {
      if (t.includes(w.slice(i, i + 2))) n += 2;
    }
  if (c.industry === industry) n += 10;
  if (c.department === dept) n += 6;
  if (inferTrack(c) === "track_a") n += 4;
  return n;
}

const quickPainPresets = [
  {
    label: "外贸多语种询盘 & BOM 核价",
    industry: "外贸与跨境电商",
    dept: "销售与商务",
    pain: "海外客户通过邮件和 WhatsApp 发来英/阿语多型号询盘与 PDF 规格书，业务员每天翻多个 Excel 参数表手工换算单位核价耗时近 1 小时，容易漏算损耗或抄错型号。"
  },
  {
    label: "百页标书废标核查 & 多人合稿",
    industry: "生态与环保",
    dept: "项目交付",
    pain: "每次投标需市场与技术五六个人分头写章节再拼进百页 Word，人工排查星号废标条款提心吊胆，最后合稿调目录和核对表格数字不一致要熬夜 1.5 到 2 天。"
  },
  {
    label: "多平台电商/经销商财务对账",
    industry: "批发零售",
    dept: "财务",
    pain: "财务和运营每周要手工从抖店、拼多多、1688 与金蝶 ERP 导出几万行发货单与资金流水凑表核对，遇到跨月退款和促销扣点就对不平。"
  },
  {
    label: "工厂来料 COA 质检单核对",
    industry: "化工与新材料",
    dept: "质量管理",
    pain: "每天收到不同原料供应商发来的扫描版/PDF 质检报告（COA），质检员靠肉眼逐项核对纯度水分阈值并手敲进台账，批号容易串行。"
  }
];

function Advisor({ con, go, visit, leadId }: { con: Connection; go: Go; visit: boolean; leadId: string }) {
  const [industry, I] = useState("外贸与跨境电商");
  const [dept, D] = useState("销售与商务");
  const [size, Z] = useState("100–499 人");
  const [pain, P] = useState("");
  const [company, C] = useState("");
  const [mode, T] = useState<"stream" | "match">("stream");
  const [result, R] = useState("");
  const [matches, A] = useState<Case[]>([]);
  const [busy, B] = useState(false);
  const [msg, M] = useState("");
  const lead = useEntries(leadId ? [leadId] : []).data?.[leadId];

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("fde_tool_seed");
      if (!raw) return;
      sessionStorage.removeItem("fde_tool_seed");
      const seed = JSON.parse(raw) as { industry?: string; department?: string; pain?: string };
      if (seed.industry && industries.includes(seed.industry)) I(seed.industry);
      if (seed.department && departments.includes(seed.department)) D(seed.department);
      if (seed.pain) P(seed.pain);
    } catch {}
  }, []);

  useEffect(() => {
    if (!lead) return;
    C(prev => prev || lead.card.n);
    P(prev => prev || [lead.visitBrief?.focus || lead.profile, lead.visitBrief?.question || lead.question || "请带我看最近一笔耗时最长的单据流程。"].filter(Boolean).join("\n"));
    if (lead.card.i && industries.includes(lead.card.i)) I(lead.card.i);
  }, [lead]);

  const cp = useCopy(),
    pitchCp = useCopy(),
    abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const forwardToSowQuote = () => {
    const matchedSvcs = SERVICE_CATALOG_26.filter(s => {
      const hay = (s.title + s.detail + s.deliverable).toLowerCase();
      return pain.split(/[\s,，、。]+/).some(w => w.length >= 2 && hay.includes(w.slice(0, 2).toLowerCase()));
    }).slice(0, 3);
    const mods = [...new Set(["diagnosis_poc", ...matchedSvcs.flatMap(s => s.quoteModules), "training"])];
    try {
      sessionStorage.setItem(
        "fde_quote_seed",
        JSON.stringify({
          modules: mods,
          company,
          industry,
          department: dept,
          pain
        })
      );
    } catch {}
    go("tools", "quote");
  };

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !pain.trim() || (visit && !company.trim())) return;
    M("");
    R("");
    const topCases = con.catalog.cases
      .map(c => ({ c, v: rankCase(c, industry, dept, pain) }))
      .filter(x => x.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3)
      .map(x => x.c);
    A(topCases);

    if (mode === "match") {
      const first = topCases[0];
      const matchedServices = SERVICE_CATALOG_26.filter(s => {
        const hay = (s.title + s.detail + s.deliverable).toLowerCase();
        return first?.serviceCodes?.includes(s.code) || pain.split(/[\s,，、。]+/).some(w => w.length >= 2 && hay.includes(w.slice(0, 2).toLowerCase()));
      }).slice(0, 3);
      const svcLines = (matchedServices.length ? matchedServices : SERVICE_CATALOG_26.slice(0, 2))
        .map(s => `- **${s.num}｜${s.title}**（${s.priceHint}）：交付 ${s.deliverable}`)
        .join("\n");
      const question = first?.question || COLD_VISIT_PITCHES.diagnosticQuestions[0];
      const materials = first?.deliverable || "15 份已结案脱敏历史样本（10 份调试集 + 5 份客户封存盲测集）";
      R(
        visit
          ? `## ${company} · 秒级匹配陌拜提纲\n- **破冰首问**：「${question}」\n- **目标带回样本**：${materials}\n\n### 推荐服务模块\n${svcLines}`
          : `## ${(company ? company + " · " : "") + industry}（${dept}）· 秒级匹配诊断卡\n### 推荐服务组合\n${svcLines}\n\n### 72h 敲门砖建议\n切入 **¥9,800 – ¥19,800** 盲测试点（签约 100% 抵扣），需准备：${materials}。`
      );
      return;
    }

    // Stream via backend (/api/diagnosis or /api/visit) — works out-of-the-box with live NDJSON streaming!
    B(true);
    abort.current = new AbortController();
    try {
      const headersInit: Record<string, string> = { "Content-Type": "application/json" };
      if (con.localToken) headersInit.Authorization = "Bearer " + con.localToken;
      else if (con.db) {
        const sess = await con.db.auth.getSession();
        if (sess.data.session?.access_token) headersInit.Authorization = "Bearer " + sess.data.session.access_token;
      }
      const res = await fetch(visit ? "/api/visit" : "/api/diagnosis", {
        method: "POST",
        headers: headersInit,
        body: JSON.stringify({
          industry,
          department: dept,
          size,
          pain,
          company,
          companyId: lead?.card.n === company ? leadId : undefined,
          requestId: crypto.randomUUID()
        }),
        signal: abort.current.signal
      });
      if (!res.ok) {
        const x = await res.json();
        throw Error(x.error || "生成失败");
      }
      const reader = res.body!.getReader(),
        decoder = new TextDecoder();
      let buf = "",
        done = false;
      for (;;) {
        const p = await reader.read();
        if (p.done) break;
        buf += decoder.decode(p.value, { stream: true });
        let at;
        while ((at = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, at);
          buf = buf.slice(at + 1);
          if (!line) continue;
          const m = JSON.parse(line);
          if (m.error) throw Error(m.error);
          if (m.text) R(prev => prev + m.text);
          if (m.done) {
            done = true;
            M(
              m.saved
                ? "✓ 流式生成完毕，已同步记入你的账户工具档案与探针遥测。"
                : "✓ 流式生成完毕（在「生态与底座」一键登入可自动归档每次诊断报告）。"
            );
          }
        }
      }
      if (!done) throw Error("连接中断，请重试");
    } catch (err) {
      if ((err as Error).name !== "AbortError") M((err as Error).message);
    } finally {
      B(false);
    }
  }

  return (
    <>
      {!visit && (
        <div className="quick-presets">
          <span className="muted">一键填入珠三角高频痛点实测流式推理：</span>
          {quickPainPresets.map(qp => (
            <button
              type="button"
              key={qp.label}
              className="tag"
              onClick={() => {
                I(qp.industry);
                D(qp.dept);
                P(qp.pain);
              }}
            >
              {qp.label}
            </button>
          ))}
        </div>
      )}

      <div className="twoform">
        <form className="panel formbox" onSubmit={run}>
          <h2>
            {visit ? <MapPin size={20} /> : <ScanLine size={20} />}
            {visit ? "目标客户与现场跟岗背景" : "企业痛点与规模输入"}
          </h2>
          {visit ? (
            <label>
              目标企业名称
              <input required maxLength={150} value={company} onChange={e => C(e.target.value)} placeholder="如：珠海某新材料工厂 / 东莞某五金外贸公司" />
            </label>
          ) : (
            <label>
              目标企业名称（选填，用于定制报告与后续 SOW 抬头）
              <input maxLength={150} value={company} onChange={e => C(e.target.value)} placeholder="如：珠海万耐特温控设备（可留空）" />
            </label>
          )}
          <div className="fields">
            {(
              [
                [industry, I, industries, "所属行业（24 大行业）"],
                [size, Z, ["1–19 人", "20–99 人", "100–499 人", "500–999 人", "1000 人及以上"], "企业规模"],
                [dept, D, departments, "切入部门（16 大职能）"]
              ] as const
            ).map(([val, on, opts, label], i) => (
              <label key={i}>
                {label}
                <select value={val} onChange={e => (on as (s: string) => void)(e.target.value)}>
                  {opts.map(v => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <label>
            {visit ? "已知业务线索与本次拜访目标" : "当前最耗时的具体业务卡点"}
            <textarea
              value={pain}
              required
              maxLength={3000}
              onChange={e => P(e.target.value)}
              placeholder={
                visit
                  ? "例如：主营温控设备出口，想找外贸负责人聊英/葡语询盘自动核价 72h 盲测试点。"
                  : "例如：报价员每天从外语邮件和 PDF 规格书抄参数进 BOM 表算成本，单份要 50 分钟且容易漏算损耗…"
              }
            />
          </label>
          <fieldset>
            <legend>工程推理引擎</legend>
            <Chips
              items={[
                ["stream", con.ai ? "Tasty API 深度流式推理（实时网关）" : "双引擎深度流式架构合成（含 ROI 与武器库）"],
                ["match", "双轨样板速查卡（秒出）"]
              ]}
              active={mode}
              onChange={v => {
                T(v as "stream" | "match");
                R("");
                M("");
              }}
            />
          </fieldset>
          <Button disabled={busy}>
            {busy ? "正在流式推演防幻觉架构…" : visit ? "流式生成 30 分钟陌拜作战单" : "流式生成 AI 诊断书与 72h 盲测路径"}
          </Button>
        </form>

        <section className="panel formbox generated" aria-live="polite">
          <div className="section-head">
            <h2>{visit ? "定制现场陌拜作战单" : "企业 AI 深度工程诊断书"}</h2>
            {result && (
              <div className="actions">
                <button type="button" className="textlink" onClick={() => cp.copy(result)}>
                  {cp.copied ? "✓ 已复制全文" : "复制 Markdown"}
                </button>
                <button type="button" className="textlink amber-text" onClick={forwardToSowQuote}>
                  带入报价生成 SOW 协议 →
                </button>
              </div>
            )}
          </div>
          {result ? (
            <>
              <span className="tag warm">{busy ? "● 正在流式输出…" : con.ai ? "Tasty API 网关生成" : "FDE 工程合成引擎 + 双轨样板匹配"}</span>
              <Md text={result} />
            </>
          ) : (
            <div className="result-placeholder">
              <BookOpen size={32} />
              <p>点击上方珠三角高频痛点标签（或输入客户卡点），实时流式输出防幻觉三层架构、乐高武器选型、ROI 回本测算与 72h 盲测方案。</p>
            </div>
          )}
          {msg && <p className="form-status" role="status">{msg}</p>}
        </section>
      </div>

      {matches.length > 0 && (
        <section className="section">
          <h2>联动匹配的双轨参考案例（点击可调阅谈单卡）</h2>
          <div className="casegrid">
            {matches.map(c => (
              <CaseRow key={c.id} entry={c} go={go} />
            ))}
          </div>
        </section>
      )}

      {visit && (
        <section className="section">
          <div className="section-head">
            <h2>B 端实战破冰武器：3 套高转化开场白 & 8 个一针见血老板提问</h2>
          </div>
          <div className="door-grid-3">
            {COLD_VISIT_PITCHES.scripts.map(s => (
              <article className="panel formbox" key={s.scene}>
                <span className="tag warm">{s.scene}</span>
                <p style={{ marginTop: 10, lineHeight: 1.7, color: "#e2e1de" }}>{s.opening}</p>
                <button type="button" className="textlink" style={{ marginTop: 10 }} onClick={() => pitchCp.copy(s.opening)}>
                  {pitchCp.copied ? "已复制话术" : "复制这段开场白"}
                </button>
              </article>
            ))}
          </div>
          <div className="panel formbox" style={{ marginTop: 14 }}>
            <h3>现场跟岗 8 句追问清单（专治客户只说「想上 AI」却说不清具体需求）</h3>
            <ol className="diagnostic-ol">
              {COLD_VISIT_PITCHES.diagnosticQuestions.map(q => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </>
  );
}
