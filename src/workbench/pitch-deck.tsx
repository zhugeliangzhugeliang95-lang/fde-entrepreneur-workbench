"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Cpu,
  Layers3,
  Presentation,
  ScanLine,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  Zap
} from "lucide-react";
import { DOOR_OPENER_72H, SERVICE_GROUPS, SERVICE_CATALOG_26 } from "@/data/ecosystem-track-a";
import { ARSENAL_COMPONENTS } from "@/data/ecosystem-hub";
import { money } from "@/lib/model";
import type { Go } from "@/lib/navigate";

const TRACK_B_DOWNSIZE = [
  {
    id: "galley",
    giant: "Galley × Tribe AI（餐饮供应链单据自动化）",
    giantCost: "大厂自建多模态管线 · 百万级美元投入",
     giantEffect: "单据人工录入从 10 分钟压至 1 分钟内",
    smeClone: "国文 WP-04 左右分屏 PDF 高亮复核台 + 金蝶/用友标准导入模板",
    smeBudget: "¥19,800 – ¥38,000（7–12 天上线）",
    smeRule: "左侧原 PDF 坐标框高亮，右侧四元组防串号物料对齐，文员 15 秒审完一单。"
  },
  {
    id: "haidilao",
    giant: "海底捞 / 中国飞鹤（连锁门店与产线 SOP 助手）",
    giantCost: "企业级私有知识中台 · 数十万至百万预算",
    giantEffect: "一线班组秒查现行制度，大幅降低新人培训与违规损耗",
    smeClone: "国文 WP-07 寄生企微/飞书群的受控版本页码溯源问答 Bot",
    smeBudget: "¥19,800 – ¥35,000（5–10 天上线）",
    smeRule: "严禁检索作废草稿，每条回答强制附《制度名 + 页码 + 生效日》，超纲自动艾特班长。"
  },
  {
    id: "morgan",
    giant: "摩根士丹利 / Crete 财税 × OpenAI FDE（Evals 评测飞轮）",
    giantCost: "驻场前沿部署团队 + 专属评测集工程",
    giantEffect: "高合规财税底稿与投研检索零静默编造",
    smeClone: "国文 WP-02 Excel 台账确定性复算 + 人工修改差异回流评测集",
    smeBudget: "¥25,000 – ¥48,000（10–15 天上线）",
    smeRule: "大模型零心算！加总恒等式与税率差额 100% 走 Python 校验，报错精确定位回 Sheet!Row。"
  },
  {
    id: "midea",
    giant: "美的 / 三一重工（售后排障与外贸技术规格核价）",
    giantCost: "跨国多语种 PLM/CRM 深度改造",
    giantEffect: "全球经销商非标询盘与售后排障响应提速数倍",
    smeClone: "国文 WP-03 多语种（含阿语 RTL）规格抽取 + BOM 确定性阶梯核价台",
    smeBudget: "¥26,800 – ¥52,000（10–14 天上线）",
    smeRule: "粘贴 WhatsApp/邮件外语询盘自动对齐厂内 SKU，未知非标工艺强制标黄交核价主管拍板。"
  }
];

const SLIDE_TITLES = [
  "01 · FDE 防幻觉范式",
  "02 · 轨道 A 本土战果",
  "03 · 大厂工程轻量化迁移",
  "04 · 72h 盲测敲门砖",
  "05 · 现场 ROI 回本沙盘",
  "06 · 26 项服务与锁单闭环"
];

export function PitchDeck({ open, onClose, go }: { open: boolean; onClose: () => void; go: Go }) {
  const [slide, setSlide] = useState(0);
  const [downsizeIdx, setDownsizeIdx] = useState(0);

  // Interactive ROI Calculator states (Slide 5)
  const [weeklyDocs, setWeeklyDocs] = useState(65);
  const [minsPerDoc, setMinsPerDoc] = useState(40);
  const [monthlySalary, setMonthlySalary] = useState(9500);
  const [netSavePct, setNetSavePct] = useState(72);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === "PageDown") setSlide(s => Math.min(SLIDE_TITLES.length - 1, s + 1));
      else if (e.key === "ArrowLeft" || e.key === "PageUp") setSlide(s => Math.max(0, s - 1));
      else if (/^[1-6]$/.test(e.key)) setSlide(Number(e.key) - 1);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const hourlyCost = monthlySalary / 176;
  const weeklyHoursBefore = (weeklyDocs * minsPerDoc) / 60;
  const weeklyHoursSaved = weeklyHoursBefore * (netSavePct / 100);
  const annualHoursSaved = Math.round(weeklyHoursSaved * 50);
  const annualMoneySaved = Math.round(annualHoursSaved * hourlyCost);
  const pilotCost = 29800;
  const paybackWeeks = weeklyHoursSaved * hourlyCost > 0 ? (pilotCost / (weeklyHoursSaved * hourlyCost)).toFixed(1) : "—";

  const jump = (tab: string, view?: string) => {
    onClose();
    go(tab, view);
  };

  const activeDownsize = TRACK_B_DOWNSIZE[downsizeIdx];

  return (
    <div className="pitch-overlay" role="dialog" aria-modal="true" aria-label="FDE 客户现场交互路演模式">
      <div className="pitch-backdrop" onClick={onClose} />
      <div className="pitch-stage">
        <header className="pitch-top">
          <div className="pitch-brand">
            <span className="pitch-pill">
              <Presentation size={14} /> FDE KEYNOTE · 现场谈单路演模式
            </span>
            <span className="pitch-sub">东莞市国文信息科技 · 前线部署工程生态</span>
          </div>
          <nav className="pitch-rail" aria-label="幻灯片切换">
            {SLIDE_TITLES.map((t, idx) => (
              <button
                type="button"
                key={t}
                className={slide === idx ? "on" : ""}
                onClick={() => setSlide(idx)}
              >
                {t}
              </button>
            ))}
          </nav>
          <button type="button" className="pitch-close" onClick={onClose} aria-label="退出路演模式">
            <X size={18} />
            <span>退出 ESC</span>
          </button>
        </header>

        <div className="pitch-body" key={slide}>
          {slide === 0 && (
            <div className="pitch-slide">
              <div className="pitch-kicker">SLIDE 01 / 为什么企业买了 AI 账号依然落不了地？</div>
              <h2>不卖空洞咨询 PPT，我们派 FDE 驻场交付「零静默幻觉」生产闭环</h2>
              <p className="pitch-lead">
                对标全球企业 AI 标杆 Palantir AIP 与 Distyl AI，针对中国制造、外贸与工程企业脏数据现场，确立三大不可妥协的工程铁律：
              </p>
              <div className="pitch-triad">
                <article className="pitch-card highlight-amber">
                  <span className="pitch-num">铁律 01 · RETRIEVAL</span>
                  <h3>检索归 RAG（强制页码/行号溯源）</h3>
                  <p>只检索企业现行受控生效的制度、标书与规格表；每一条输出强制附带原件页码或 Excel 坐标，杜绝无出处瞎编。</p>
                </article>
                <article className="pitch-card highlight-blue">
                  <span className="pitch-num">铁律 02 · DETERMINISTIC CODE</span>
                  <h3>算账归确定性代码（零大模型心算）</h3>
                  <p>凡涉及 FOB 报价、原料损耗、林分面积加总、库存差额与质检纯度上限，100% 走 Python 确定性公式运算，精度零妥协。</p>
                </article>
                <article className="pitch-card highlight-mint">
                  <span className="pitch-num">铁律 03 · HUMAN-IN-THE-LOOP</span>
                  <h3>异常裁决归人（15 秒高亮复核放行）</h3>
                  <p>缺失工艺或超阈值条目自动标黄置顶，保留业务主管最后一步签字权，并内置一键导出原版 Excel/Word 断网回退开关。</p>
                </article>
              </div>
              <div className="pitch-compare-strip">
                <div>
                  <small>传统外包 / 泛 AI 培训</small>
                  <b>动辄报价 30 万+、调研半年交一堆 PPT、不敢用真实脏样本现场盲测</b>
                </div>
                <div>
                  <small>国文 FDE 前线部署模式</small>
                  <b className="amber-text">72 小时拿客户封存样本跑通原型 · 按全口径「净工时节省率」掐表签字验收</b>
                </div>
              </div>
            </div>
          )}

          {slide === 1 && (
            <div className="pitch-slide">
              <div className="pitch-kicker">SLIDE 02 / 轨道 A · 本土中小企业实战样板（真实口径 · 拒绝虚构背书）</div>
              <h2>已经在珠三角真实脏数据现场跑通的时间压缩比</h2>
              <p className="pitch-lead">不拿海外遥远神话忽悠老板——以下全部基于自主/试点交付工程实测（具体企业收益以封存样本盲测为准）：</p>
              <div className="pitch-bars">
                {[
                  {
                    name: "广州草木蕃 · 百页标书废标核查与 OOXML 多人合稿",
                    tag: "自主试点实战样板",
                    before: "原人工熬夜排版核对 1.5–2 天（12–16 小时）",
                    after: "样本实测约 20 分钟出齐合稿与核查表",
                    pctBefore: 100,
                    pctAfter: 6
                  },
                  {
                    name: "外贸工厂（YUNNIAN 同源底座）· 五语种询盘规格对齐与 BOM 核价",
                    tag: "自主交付样板",
                    before: "翻多张参数表换算汇率损耗 45–60 分钟/单",
                    after: "3 分钟生成阶梯价草稿 + 主管复核放行",
                    pctBefore: 100,
                    pctAfter: 10
                  },
                  {
                    name: "50,000 行快消多渠道进销存 · 异构 Excel 清洗与高库低毛利归因",
                    tag: "自主数据工程样板",
                    before: "运营财务每周手工凑表核对 2–3 天",
                    after: "全自动归一化归因 · 核算耗时直降 70%",
                    pctBefore: 100,
                    pctAfter: 30
                  },
                  {
                    name: "便携声呐出海 · 欧美五国 5,200 条 B2B 经销商去重与三维分级",
                    tag: "自主跨境获客工程",
                    before: "业务员逐条点开黄页筛查数周仍撞单",
                    after: "域名指纹自动去重 + A/B/C 优先级定制破冰包",
                    pctBefore: 100,
                    pctAfter: 14
                  }
                ].map(row => (
                  <div className="pitch-bar-card" key={row.name}>
                    <div className="pitch-bar-head">
                      <b>{row.name}</b>
                      <span className="tag warm">{row.tag}</span>
                    </div>
                    <div className="pitch-bar-track">
                      <div className="bar-old">
                        <span>改造前：{row.before}</span>
                      </div>
                      <div className="bar-new-row">
                        <i className="bar-new-fill" style={{ width: Math.max(row.pctAfter, 8) + "%" }} />
                        <span>FDE 交付后：{row.after}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide === 2 && (
            <div className="pitch-slide">
              <div className="pitch-kicker">SLIDE 03 / 轨道 B · 大厂百万级 AI 工程 → 中小企业 2–5 万元同款降维</div>
              <h2>把世界 500 强验证过的路径，拆成中小厂买得起的乐高模块</h2>
              <div className="pitch-tabs">
                {TRACK_B_DOWNSIZE.map((item, idx) => (
                  <button
                    type="button"
                    key={item.id}
                    className={downsizeIdx === idx ? "on" : ""}
                    onClick={() => setDownsizeIdx(idx)}
                  >
                    {item.giant.split("（")[0]}
                  </button>
                ))}
              </div>
              <div className="pitch-downsize-grid">
                <article className="pitch-card">
                  <span className="tag blue-tag">外部公开大工程原型</span>
                  <h3 style={{ marginTop: 10 }}>{activeDownsize.giant}</h3>
                  <p className="muted" style={{ marginTop: 6 }}>原版投入规模：{activeDownsize.giantCost}</p>
                  <div className="pitch-stat-callout">
                    <small>公开披露业务成效</small>
                    <b>{activeDownsize.giantEffect}</b>
                  </div>
                </article>
                <article className="pitch-card highlight-amber">
                  <span className="tag warm">国文 FDE 轻量化平替方案</span>
                  <h3 style={{ marginTop: 10 }}>{activeDownsize.smeClone}</h3>
                  <p style={{ marginTop: 6 }}>{activeDownsize.smeRule}</p>
                  <div className="pitch-stat-callout">
                    <small>中小企业落地预算与周期</small>
                    <b className="amber-text">{activeDownsize.smeBudget}</b>
                  </div>
                </article>
              </div>
              <div className="pitch-arsenal-strip">
                <span><Cpu size={15} /> 总部已封装 <b>{ARSENAL_COMPONENTS.length} 套可复用半成品武器库（WP-01 ~ WP-09）</b>，平均将定制开发工期从 14 天压缩至 <b>2.6 天</b>。</span>
              </div>
            </div>
          )}

          {slide === 3 && (
            <div className="pitch-slide">
              <div className="pitch-kicker">SLIDE 04 / 零风险破冰机制 · 对标 Palantir 5-Day Bootcamp</div>
              <h2>{DOOR_OPENER_72H.title}</h2>
              <p className="pitch-lead">{DOOR_OPENER_72H.subtitle}</p>
              <div className="pitch-triad">
                {DOOR_OPENER_72H.timeline.map((d, idx) => (
                  <article className="pitch-card" key={d.day}>
                    <span className="pitch-num">STEP 0{idx + 1} · {d.day}</span>
                    <h3>{d.title}</h3>
                    <ul className="compact-list">
                      {d.points.map(pt => <li key={pt}>{pt}</li>)}
                    </ul>
                  </article>
                ))}
              </div>
              <div className="pitch-tiers-row">
                {DOOR_OPENER_72H.tiers.map(t => (
                  <div className="pitch-tier-box" key={t.name}>
                    <strong>{t.price}</strong>
                    <b>{t.name}</b>
                    <small>{t.target} · {t.scope}</small>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide === 4 && (
            <div className="pitch-slide">
              <div className="pitch-kicker">SLIDE 05 / 现场交互式财务账本 · 拖动滑块与老板当场算清回本周期</div>
              <h2>不讲虚词，按企业真实单量实时测算投资回报（ROI）</h2>
              <div className="pitch-roi-grid">
                <div className="pitch-card pitch-sliders">
                  <label>
                    <span>每周处理单据 / 询盘 / 标书章节数：<b>{weeklyDocs} 份/周</b></span>
                    <input type="range" min={10} max={400} step={5} value={weeklyDocs} onChange={e => setWeeklyDocs(+e.target.value)} />
                  </label>
                  <label>
                    <span>原纯人工单份平均耗时：<b>{minsPerDoc} 分钟/份</b></span>
                    <input type="range" min={10} max={180} step={5} value={minsPerDoc} onChange={e => setMinsPerDoc(+e.target.value)} />
                  </label>
                  <label>
                    <span>经办与复核岗位综合月人力成本：<b>{money(monthlySalary)} / 月</b></span>
                    <input type="range" min={5500} max={25000} step={500} value={monthlySalary} onChange={e => setMonthlySalary(+e.target.value)} />
                  </label>
                  <label>
                    <span>盲测目标「净工时节省率」（含复核返工）：<b>{netSavePct}%</b></span>
                    <input type="range" min={45} max={88} step={1} value={netSavePct} onChange={e => setNetSavePct(+e.target.value)} />
                  </label>
                </div>
                <div className="pitch-card highlight-amber pitch-roi-output">
                  <div className="roi-big">
                    <small><TrendingUp size={15} /> 预计年化释放人力与返工价值</small>
                    <strong>{money(annualMoneySaved)}<span> / 年</span></strong>
                  </div>
                  <div className="roi-metrics-3">
                    <div>
                      <small>每周释放有效工时</small>
                      <b>{weeklyHoursSaved.toFixed(1)} 小时/周</b>
                    </div>
                    <div>
                      <small>全年累计节省工时</small>
                      <b>{annualHoursSaved.toLocaleString("zh-CN")} 小时</b>
                    </div>
                    <div>
                      <small>¥29,800 快赢包回本周期</small>
                      <b className="mint-text">约 {paybackWeeks} 周回本</b>
                    </div>
                  </div>
                  <p className="muted" style={{ fontSize: 13 }}>
                    注：若叠加珠三角规上/专精特新数字化改造事后奖补（常见 30%–50%），实际现金回本周期还可进一步缩短。
                  </p>
                </div>
              </div>
            </div>
          )}

          {slide === 5 && (
            <div className="pitch-slide">
              <div className="pitch-kicker">SLIDE 06 / 26 项标准服务矩阵 & 立即启动现场闭环</div>
              <h2>从 72h 敲门砖到年度外部 AI 顾问，全周期陪伴企业进化</h2>
              <div className="pitch-service-matrix">
                {SERVICE_GROUPS.filter(g => g !== "全部方向").map(grp => {
                  const items = SERVICE_CATALOG_26.filter(s => s.group === grp);
                  return (
                    <div className="pitch-card" key={grp}>
                      <span className="tag warm">{grp}（{items.length} 项）</span>
                      <ul className="compact-list" style={{ marginTop: 8 }}>
                        {items.slice(0, 4).map(i => (
                          <li key={i.code}><b>{i.num}</b> {i.title}</li>
                        ))}
                        {items.length > 4 && <li className="muted">…等共 {items.length} 项标准化交付模块</li>}
                      </ul>
                    </div>
                  );
                })}
              </div>
              <div className="pitch-cta-bar">
                <button type="button" className="button primary" onClick={() => jump("tools", "diagnosis")}>
                  <ScanLine size={16} /> 当场输入痛点生成诊断书
                </button>
                <button type="button" className="button outline" onClick={() => jump("tools", "quote")}>
                  <Calculator size={16} /> 测算报价并打印盲测 SOW 协议
                </button>
                <button type="button" className="button outline" onClick={() => jump("opportunities", "cases")}>
                  <Layers3 size={16} /> 调阅 38 个双轨实战案例卡
                </button>
              </div>
            </div>
          )}
        </div>

        <footer className="pitch-foot">
          <div className="pitch-foot-note">
            <ShieldCheck size={15} />
            <span>支持键盘 <kbd>←</kbd> <kbd>→</kbd> 或数字键 <kbd>1</kbd>–<kbd>6</kbd> 翻页 · 总部三重防飞单与 Tasty API 统一探针护航</span>
          </div>
          <div className="pitch-nav-btns">
            <button type="button" className="button outline" disabled={slide === 0} onClick={() => setSlide(s => Math.max(0, s - 1))}>
              <ArrowLeft size={15} /> 上一页
            </button>
            <span className="pitch-page-indicator">{slide + 1} / {SLIDE_TITLES.length}</span>
            {slide < SLIDE_TITLES.length - 1 ? (
              <button type="button" className="button primary" onClick={() => setSlide(s => Math.min(SLIDE_TITLES.length - 1, s + 1))}>
                下一页 <ArrowRight size={15} />
              </button>
            ) : (
              <button type="button" className="button primary" onClick={() => jump("tools", "diagnosis")}>
                <Zap size={15} /> 进入诊断与锁单
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
