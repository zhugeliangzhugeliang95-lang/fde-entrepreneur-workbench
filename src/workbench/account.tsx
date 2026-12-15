"use client";
import { useEffect, useState } from "react";
import {
  Activity,
  Award,
  CheckCircle2,
  Cpu,
  Fingerprint,
  Layers3,
  LogOut,
  ShieldCheck,
  Sparkles,
  Ticket,
  TrendingUp,
  UserRound,
  XCircle,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { levelName, levels, money, type Level } from "@/lib/model";
import { ECOSYSTEM_TIERS, SOP_13_STEPS, TASTY_API_INFO } from "@/data/ecosystem-track-a";
import { CERTIFICATION_QUIZ } from "@/data/ecosystem-hub";
import type { Go } from "@/lib/navigate";
import { Heading, Chips } from "./library";
import { authedFetch, type Connection } from "./data";
import { Md, NavLink } from "./shared";

type TelemetryData = {
  aiReady: boolean;
  mode: string;
  gateway: { baseUrl: string; model: string; hasKey: boolean; maskedKey: string };
  probes: {
    id: string;
    name: string;
    clientTag: string;
    city: string;
    status: string;
    latencyMs: number;
    calls24h: number;
    interceptedAnomalies: number;
    monthlyArrCny: number;
    arsenalCode: string;
  }[];
  painCounter: Record<string, number>;
  summary: { activeNodes: number; totalArrMonthly: number; totalArrYearly: number; totalCalls24h: number; totalIntercepted: number };
};

export function Account({ con, go }: { con: Connection; go: Go }) {
  const [subTab, setSubTab] = useState<"profile" | "cert" | "telemetry" | "flywheel">("profile");
  const [mode, T] = useState<"login" | "register">("login");
  const [email, E] = useState("");
  const [password, P] = useState("");
  const [code, C] = useState("");
  const [msg, M] = useState("");
  const [busy, B] = useState(false);

  // Engineer dispatch card fields
  const [name, N] = useState("");
  const [stack, S] = useState("");
  const [city, setCity] = useState("珠海 / 东莞");
  const [dayRate, setDayRate] = useState(1800);
  const [bio, setBio] = useState("");
  const [dispatchOn, setDispatchOn] = useState(true);

  // Account history & applications
  const [history, H] = useState<
    { id: string; tool: string; created_at: string; input_payload?: { companyId?: string; company?: string }; output_payload: { text?: string; low?: number; high?: number } }[]
  >([]);
  const [apps, A] = useState<{ id: string; status: string; note: string; project_orders: { public_title: string } | null }[]>([]);
  const [openLog, O] = useState("");

  // Online L1-L3 Exam states
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [pracNote, setPracNote] = useState("");
  const [examResult, setExamResult] = useState<{
    score: number;
    total: number;
    awardedLevel: Level;
    creditScore: number;
    message: string;
    breakdown: { id: string; correct: boolean; expected: string; explanation: string }[];
  } | null>(null);

  // Telemetry & Gateway config states
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [gwUrl, setGwUrl] = useState("");
  const [gwKey, setGwKey] = useState("");
  const [gwModel, setGwModel] = useState("gpt-4.1-mini");

  // 8-Stream Flywheel Simulator states
  const [simBootcamps, setSimBootcamps] = useState(5);
  const [simProjects, setSimProjects] = useState(3);
  const [simRetainedClients, setSimRetainedClients] = useState(18);
  const [simVipNew, setSimVipNew] = useState(25);

  useEffect(() => {
    N(con.profile?.display_name || "");
    S(con.profile?.tech_stack?.join("、") || "");
    if (con.profile?.city) setCity(con.profile.city);
    if (con.profile?.day_rate_cny) setDayRate(con.profile.day_rate_cny);
    if (con.profile?.bio) setBio(con.profile.bio);
    if (typeof con.profile?.available_for_dispatch === "boolean") setDispatchOn(con.profile.available_for_dispatch);
  }, [con.profile]);

  // Load account history & applications
  useEffect(() => {
    if (!con.userId) {
      H([]);
      A([]);
      return;
    }
    let live = true;
    if (con.localToken || !con.db) {
      authedFetch(con, "/api/account", undefined, "GET")
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (live && data) {
            H(data.history || []);
            A(data.applications || []);
          }
        })
        .catch(() => {});
    } else if (con.db) {
      Promise.all([
        con.db.from("tools_usage_logs").select("id,tool,created_at,input_payload,output_payload").order("created_at", { ascending: false }).limit(30),
        con.db.from("project_applications").select("id,status,note,project_orders(public_title)").order("created_at", { ascending: false })
      ]).then(([x, y]) => {
        if (live) {
          H(x.data || []);
          A((y.data || []) as unknown as typeof apps);
        }
      });
    }
    return () => {
      live = false;
    };
  }, [con.db, con.userId, con.localToken]);

  // Load telemetry dashboard
  useEffect(() => {
    fetch("/api/telemetry", { cache: "no-store" })
      .then(r => (r.ok ? r.json() : null))
      .then((d: TelemetryData | null) => {
        if (d) {
          setTelemetry(d);
          setGwUrl(d.gateway.baseUrl || "");
          setGwModel(d.gateway.model || "gpt-4.1-mini");
        }
      })
      .catch(() => {});
  }, [subTab, con.ai]);

  useEffect(() => {
    if (!con.userId) return;
    const to = new URLSearchParams(location.search).get("returnAtlas");
    if (to && /^(directory|trip|methods|mine|write|story|guide|company|points|visit-recap)(?:$|[/?])/.test(to)) {
      location.replace("/#" + to);
    }
  }, [con.userId]);

  async function act(fn: () => Promise<string>) {
    if (busy) return;
    B(true);
    M("");
    try {
      M(await fn());
    } catch (e) {
      M((e as Error).message || "操作失败，请重试");
    } finally {
      B(false);
    }
  }

  // Flywheel math
  const revBootcamp = simBootcamps * 14800;
  const revProjects = simProjects * 38000;
  const revArrMonthly = simRetainedClients * 2200;
  const revVip = simVipNew * 599;
  const totalMonthlyGmv = revBootcamp + revProjects + revArrMonthly + revVip;
  const estMonthlyGrossProfit = Math.round(revBootcamp * 0.68 + revProjects * 0.45 + revArrMonthly * 0.78 + revVip * 0.88);
  const annualizedArr = revArrMonthly * 12;

  return (
    <>
      <Heading
        title="生态会员 · L1–L3 在线认证与 Tasty API 探针控制台"
        desc="打通「免费工具获客 → VIP 会员与实训 → L1–L3 认证工程师派单 → Tasty API 统一网关与年度顾问 ARR」双边商业飞轮。"
        action={
          <div className="actions">
            <a className="button outline" href="/#mine">
              客户跟进 CRM
            </a>
            <a className="button outline" href="/#trip">
              走访行程
            </a>
          </div>
        }
      />

      <Chips
        active={subTab}
        items={[
          ["profile", "01 · 账户与工程师接单名片"],
          ["cert", "02 · L1–L3 在线认证闯关"],
          ["telemetry", "03 · Tasty API 网关与在网探针"],
          ["flywheel", "04 · 双边飞轮营收 & 13步 SOP"]
        ]}
        onChange={v => {
          setSubTab(v as typeof subTab);
          M("");
        }}
      />

      {msg && (
        <div className="notice">
          <Sparkles size={16} />
          <span>{msg}</span>
        </div>
      )}

      {subTab === "profile" && (
        <>
          {!con.userId ? (
            <>
              <section className="panel formbox sandbox-switcher">
                <div className="section-head" style={{ marginBottom: 8 }}>
                  <h2>
                    <Zap size={19} /> 一键体验持久化角色登入（内置本地数据库即时生效）
                  </h2>
                  <span className="tag warm">当前预览视角：{levelName[con.effectiveLevel]}</span>
                </div>
                <p className="muted" style={{ marginTop: 0 }}>
                  无需配置外部云服务，点击下方任一预设角色即可真实签发持久化会话（解锁 5.6 万企业 7 天防撞单预约、接单报名存库、VIP 核销与在线认证升级）：
                </p>
                <div className="quick-login-grid">
                  <button
                    type="button"
                    className="panel quick-role-card"
                    disabled={busy}
                    onClick={() =>
                      act(async () => {
                        await con.authAction({ mode: "quick", quickRole: "l3" });
                        return "已登入「国文架构师 · 诸葛 (L3)」，已同步珠海 3 站走访行程与全权限！";
                      })
                    }
                  >
                    <span className="tag warm">L3 驻场架构师 · 信用分 98</span>
                    <b>国文架构师 · 诸葛</b>
                    <small>解锁全部 L1–L3 接单、珠海预设行程与探针管理</small>
                  </button>
                  <button
                    type="button"
                    className="panel quick-role-card"
                    disabled={busy}
                    onClick={() =>
                      act(async () => {
                        await con.authAction({ mode: "quick", quickRole: "vip" });
                        return "已登入「珠三角生态会员 · 陈工 (VIP)」！";
                      })
                    }
                  >
                    <span className="tag blue-tag">生态会员 VIP · 信用分 84</span>
                    <b>珠三角会员 · 陈工</b>
                    <small>已解锁 56 页课件与面经库，可前往闯关考取 L2/L3</small>
                  </button>
                  <button
                    type="button"
                    className="panel quick-role-card"
                    disabled={busy}
                    onClick={() =>
                      act(async () => {
                        await con.authAction({ mode: "quick", quickRole: "free" });
                        return "已登入「转型工程师 · 林工」，可实测 FDE-VIP-2026 兑换码核销或在线认证闯关！";
                      })
                    }
                  >
                    <span className="tag">免费新用户 · 信用分 70</span>
                    <b>转型工程师 · 林工</b>
                    <small>适合实测「兑换码激活 VIP」与「在线闯关直升 L3」</small>
                  </button>
                </div>
                <div className="meta-pairs" style={{ marginBottom: 0, marginTop: 12 }}>
                  <span className="muted" style={{ fontSize: 12.5 }}>
                    免登录快速预览切换：
                  </span>
                  {levels.map(l => (
                    <button
                      type="button"
                      key={l}
                      className={"tag " + (con.previewLevel === l ? "warm" : "")}
                      onClick={() => con.setPreviewLevel(l)}
                    >
                      {levelName[l]}
                    </button>
                  ))}
                </div>
              </section>

              <div className="twoform" style={{ marginTop: 16 }}>
                <div className="panel formbox">
                  <h2>
                    <Fingerprint size={20} /> {mode === "login" ? "邮箱密码登录" : "注册新 FDE 工程师账号"}
                  </h2>
                  <p className="muted">自动持久化存储于工作台双引擎数据库（配置 SUPABASE_URL 后自动无缝切换云端同步）。</p>
                  <Chips
                    items={[
                      ["login", "邮箱登录"],
                      ["register", "注册新账号"]
                    ]}
                    active={mode}
                    onChange={v => {
                      T(v as "login" | "register");
                      M("");
                    }}
                  />
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      act(async () => {
                        await con.authAction({ mode, email: email.trim(), password });
                        P("");
                        return mode === "login" ? "登录成功！" : "新工程师账户已创建并自动登录！";
                      });
                    }}
                  >
                    <label>
                      邮箱（预设账号：founder@guowen-fde.cn / 密码：guowen2026）
                      <input required type="email" autoComplete="email" value={email} onChange={e => E(e.target.value)} placeholder="name@company.com" />
                    </label>
                    <label>
                      密码
                      <input
                        required
                        type="password"
                        minLength={6}
                        maxLength={128}
                        value={password}
                        onChange={e => P(e.target.value)}
                        placeholder="至少 6 个字符"
                      />
                    </label>
                    <Button disabled={busy}>{busy ? "处理中…" : mode === "login" ? "登录工作台" : "创建并登录账户"}</Button>
                  </form>
                </div>

                <section className="panel formbox">
                  <h2>
                    <Cpu size={20} /> {TASTY_API_INFO.name}
                  </h2>
                  <div className="meta-pairs" style={{ margin: "0 0 10px" }}>
                    <span className={"tag " + (con.ai ? "mint-tag" : "warm")}>
                      {con.ai ? "● Tasty API 实时网关已连通" : "● FDE 深度合成流式底座运行中"}
                    </span>
                    <span className="tag">OpenAI 兼容协议</span>
                  </div>
                  <p className="muted">{TASTY_API_INFO.positioning}</p>
                  <ul className="compact-list">
                    {TASTY_API_INFO.highlights.map(h => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <div style={{ marginTop: 12 }}>
                    <Button variant="outline" onClick={() => setSubTab("telemetry")}>
                      打开网关与探针监控台 →
                    </Button>
                  </div>
                </section>
              </div>
            </>
          ) : (
            <>
              <div className="twoform" style={{ marginTop: 12 }}>
                <section className="panel formbox">
                  <div className="section-head" style={{ marginBottom: 8 }}>
                    <h2 style={{ margin: 0 }}>
                      <UserRound size={20} /> FDE 工程师派单名片（{con.email}）
                    </h2>
                    <button
                      type="button"
                      className="button quiet"
                      onClick={() =>
                        act(async () => {
                          await con.authAction({ mode: "logout" });
                          return "已安全退出当前账号。";
                        })
                      }
                    >
                      <LogOut size={15} /> 退出
                    </button>
                  </div>
                  <div className="meta-pairs">
                    <span className="tag warm">{con.profile ? levelName[con.profile.access_level] : "读取中"}</span>
                    <span className="tag mint-tag">接单信用分 {con.profile?.credit_score ?? 80}</span>
                    <span className="tag">{dispatchOn ? "● 可接受总部派单" : "○ 暂不接新单"}</span>
                  </div>
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      act(async () => {
                        const techArr = stack
                          .split(/[、,，/]/)
                          .map(s => s.trim())
                          .filter(Boolean);
                        if (!con.localToken && con.db) {
                          const x = await con.db
                            .from("users_profiles")
                            .update({ display_name: name.trim(), tech_stack: techArr })
                            .eq("user_id", con.userId);
                          if (x.error) throw Error(x.error.message);
                        } else {
                          const r = await authedFetch(con, "/api/account", {
                            display_name: name.trim(),
                            tech_stack: techArr,
                            city,
                            day_rate_cny: dayRate,
                            bio,
                            available_for_dispatch: dispatchOn
                          });
                          const d = await r.json();
                          if (!r.ok) throw Error(d.error || "保存失败");
                        }
                        con.refresh();
                        return "✓ 工程师派单名片已持久化更新！";
                      });
                    }}
                  >
                    <div className="fields">
                      <label>
                        展示花名 / 职称
                        <input required value={name} maxLength={80} onChange={e => N(e.target.value)} />
                      </label>
                      <label>
                        常驻与可驻场城市
                        <input value={city} maxLength={50} onChange={e => setCity(e.target.value)} placeholder="如：珠海 / 深圳 / 远程" />
                      </label>
                      <label>
                        参考结算人天单价（元/天）
                        <input type="number" min={300} max={20000} value={dayRate} onChange={e => setDayRate(+e.target.value)} />
                      </label>
                      <label>
                        当前档期状态
                        <select value={dispatchOn ? "1" : "0"} onChange={e => setDispatchOn(e.target.value === "1")}>
                          <option value="1">可接受总部拆单与驻场派单</option>
                          <option value="0">档期已满，暂缓派单</option>
                        </select>
                      </label>
                    </div>
                    <label>
                      核心技术栈与行业标签（顿号分隔）
                      <input value={stack} onChange={e => S(e.target.value)} placeholder="如 Python、OOXML标书合稿、外贸BOM核价、飞书集成" />
                    </label>
                    <label>
                      交付履历简介
                      <textarea style={{ minHeight: 72 }} value={bio} onChange={e => setBio(e.target.value)} placeholder="简述代表性交付经验…" />
                    </label>
                    <Button disabled={busy}>保存派单名片</Button>
                  </form>
                </section>

                <div className="stack">
                  <section className="panel formbox">
                    <h2>
                      <Ticket size={20} /> 一次性兑换码激活 VIP 权益
                    </h2>
                    <p>通过微信社群或小鹅通获取兑换码，秒级解锁 VIP 进阶实训实验与大厂 FDE 面经真题库。</p>
                    <div className="quick-presets" style={{ marginBottom: 10 }}>
                      <span className="muted">点击填入可用测试码：</span>
                      {["FDE-VIP-2026", "GUOWEN-888", "TASTY-PRO-2026"].map(sample => (
                        <button type="button" key={sample} className="tag" onClick={() => C(sample)}>
                          {sample}
                        </button>
                      ))}
                    </div>
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        act(async () => {
                          if (!con.localToken && con.db) {
                            const x = await con.db.rpc("redeem_vip_code", { raw_code: code.trim() });
                            if (x.error) throw Error(x.error.message);
                          } else {
                            const r = await authedFetch(con, "/api/redeem", { code: code.trim() });
                            const d = await r.json();
                            if (!r.ok) throw Error(d.error || "核销失败");
                            con.refresh();
                            C("");
                            return d.message || "VIP 生态会员权益已激活！";
                          }
                          con.refresh();
                          C("");
                          return "VIP 生态会员权益已激活！";
                        });
                      }}
                    >
                      <label>
                        输入会员兑换码
                        <input required autoComplete="off" maxLength={80} value={code} onChange={e => C(e.target.value)} placeholder="如：FDE-VIP-2026" />
                      </label>
                      <Button variant="outline" disabled={busy}>
                        立即核销激活 VIP
                      </Button>
                    </form>
                  </section>

                  <section className="panel formbox highlight-cert-cta">
                    <h2>
                      <Award size={20} /> 冲击 L1–L3 认证工程师派单资质
                    </h2>
                    <p>完成 4 道企业现场防幻觉与盲测口径实战考核，当场自动评定 L1 / L2 / L3 等级并提升信用分，解锁接单大厅高客单模块。</p>
                    <Button onClick={() => setSubTab("cert")}>进入在线实战认证闯关 →</Button>
                  </section>
                </div>
              </div>

              <div className="homecols" style={{ marginTop: 16 }}>
                <section className="panel formbox">
                  <h2>工具调用 · 诊断与 SOW 归档记录 ({history.length})</h2>
                  {history.length ? (
                    history.map(x => (
                      <div className="history" key={x.id}>
                        <button onClick={() => O(openLog === x.id ? "" : x.id)}>
                          <b>
                            {{
                              quotation: "项目报价测算",
                              sow_proposal: "盲测 SOW 项目建议书",
                              diagnosis: "企业 AI 工程诊断",
                              visit_assistant: "企业陌拜作战单"
                            }[x.tool] || x.tool}
                          </b>
                          <small>{new Date(x.created_at).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}</small>
                        </button>
                        {x.input_payload?.companyId && (
                          <a className="textlink" href={"/#company/" + encodeURIComponent(x.input_payload.companyId)}>
                            {x.input_payload.company || "查看关联企业档案"} →
                          </a>
                        )}
                        {openLog === x.id && (
                          <Md
                            text={
                              x.output_payload.text ||
                              (typeof x.output_payload.low === "number" ? money(x.output_payload.low) + " – " + money(x.output_payload.high || 0) : "已归档")
                            }
                          />
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="muted">使用流式诊断器、生成 SOW 建议书或保存报价后，记录会自动沉淀在这里。</p>
                  )}
                </section>
                <section className="panel formbox">
                  <h2>项目接单报名记录 ({apps.length})</h2>
                  {apps.length ? (
                    apps.map(x => (
                      <div className="history" key={x.id}>
                        <div className="casehead">
                          <b>{x.project_orders?.public_title || "项目申请"}</b>
                          <span className="tag warm">
                            {{ submitted: "已提交待排期", shortlisted: "已入围复核", accepted: "✓ 已派单立项", declined: "未匹配" }[x.status] || x.status}
                          </span>
                        </div>
                        <p className="muted" style={{ marginTop: 6, fontSize: 13.5 }}>
                          {x.note}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="muted">
                      你还没有提交项目申请，可前往
                      <NavLink tab="opportunities" view="orders" go={go} cls="textlink">
                        {" "}
                        项目接单交易所{" "}
                      </NavLink>
                      报名领单。
                    </p>
                  )}
                </section>
              </div>
            </>
          )}
        </>
      )}

      {subTab === "cert" && (
        <section className="panel formbox" style={{ marginTop: 12 }}>
          <div className="section-head">
            <div>
              <h2>
                <Award size={21} /> FDE 前线部署工程师（L1–L3）在线临床认证考核
              </h2>
              <p className="muted">
                对标 Turing 与 Palantir FDSE 实战考核：答对 ≥2 题授予 <b>L1</b>；答对 ≥3 题并附架构说明授予 <b>L2</b>；4 题全对且实战架构复盘详实直授 <b>L3 驻场架构师</b>！
              </p>
            </div>
            <span className="tag warm">当前等级：{levelName[con.effectiveLevel]}</span>
          </div>

          {examResult && (
            <div className="cert-result-banner panel">
              <div className="casehead">
                <strong>
                  考核得分：{examResult.score} / {examResult.total} · 评定等级：{levelName[examResult.awardedLevel]}
                </strong>
                <span className="tag mint-tag">最新信用分：{examResult.creditScore}</span>
              </div>
              <p style={{ marginTop: 6 }}>{examResult.message}</p>
            </div>
          )}

          <form
            onSubmit={e => {
              e.preventDefault();
              act(async () => {
                if (!con.userId) await con.authAction({ mode: "quick", quickRole: "free" });
                const r = await authedFetch(con, "/api/certification", {
                  answers,
                  practicalNote: pracNote
                });
                const d = await r.json();
                if (!r.ok) throw Error(d.error || "提交评分失败");
                setExamResult(d);
                con.refresh();
                return d.message;
              });
            }}
          >
            <div className="quiz-stack">
              {CERTIFICATION_QUIZ.map((q, idx) => {
                const graded = examResult?.breakdown.find(b => b.id === q.id);
                return (
                  <article className="panel quiz-card" key={q.id}>
                    <div className="casehead">
                      <b>
                        Q{idx + 1}. {q.title}
                      </b>
                      {graded && (
                        <span className={"tag " + (graded.correct ? "mint-tag" : "warm")}>
                          {graded.correct ? (
                            <>
                              <CheckCircle2 size={12} /> 回答正确
                            </>
                          ) : (
                            <>
                              <XCircle size={12} /> 标准答案：{graded.expected}
                            </>
                          )}
                        </span>
                      )}
                    </div>
                    <p className="quiz-scenario">{q.scenario}</p>
                    <div className="quiz-options">
                      {q.options.map(opt => (
                        <label
                          key={opt.key}
                          className={"checktile " + (answers[q.id] === opt.key ? "chosen" : "")}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={answers[q.id] === opt.key}
                            onChange={() => setAnswers(prev => ({ ...prev, [q.id]: opt.key }))}
                          />
                          <span>
                            <b>{opt.key}.</b> {opt.text}
                          </span>
                        </label>
                      ))}
                    </div>
                    {graded && <p className="quiz-explain">解析：{graded.explanation}</p>}
                  </article>
                );
              })}
            </div>

            <div className="panel quiz-card" style={{ marginTop: 14 }}>
              <div className="casehead" style={{ marginBottom: 8 }}>
                <b>附加架构题（冲击 L2 / L3 必填）：简述你在企业脏数据现场如何落实防幻觉与盲测回退？</b>
                <button
                  type="button"
                  className="textlink"
                  onClick={() =>
                    setPracNote(
                      "采用三层防幻觉架构：1）OCR/LLM 仅做非结构化字段抽取并强制走 Pydantic Schema 校验与页码坐标绑定；2）金额、损耗、面积恒等式 100% 由 Python 确定性公式计算，异常定位回 Sheet!Row；3）低置信度项标黄推入分屏复核台由主管 15 秒签字放行，服务端接入 Tasty API 脱敏探针并保留一键导出标准 Excel 断网回退开关。"
                    )
                  }
                >
                  一键填入 L3 满分架构范例
                </button>
              </div>
              <textarea
                value={pracNote}
                onChange={e => setPracNote(e.target.value)}
                placeholder="写出你对「检索归 RAG、算账归代码、异常裁决归人」与「封存样本净工时盲测」的工程落地方案（满 35 字且选择题全对可直评 L3）…"
              />
            </div>

            <div className="actions" style={{ marginTop: 14 }}>
              <Button disabled={busy}>{busy ? "正在批改与签发资质…" : "提交答卷并评定 L1–L3 认证等级"}</Button>
              <NavLink tab="opportunities" view="orders" go={go} cls="button outline">
                考完去接单交易所领单 →
              </NavLink>
            </div>
          </form>
        </section>
      )}

      {subTab === "telemetry" && (
        <>
          <div className="twoform" style={{ marginTop: 12 }}>
            <section className="panel formbox">
              <h2>
                <Cpu size={20} /> Tasty API 兼容网关在线热配置
              </h2>
              <p className="muted">
                在此填入任意 OpenAI 兼容网关（如 Tasty API / DeepSeek / 通义 / vLLM），全站「流式诊断器」与「陌拜助手」立即切换真实大模型推理；留空则自动由内置 FDE 工程合成引擎流式驱动。
              </p>
              <form
                onSubmit={e => {
                  e.preventDefault();
                  act(async () => {
                    const r = await fetch("/api/telemetry", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ baseUrl: gwUrl, apiKey: gwKey, model: gwModel })
                    });
                    const d = await r.json();
                    if (!r.ok) throw Error(d.error || "保存网关失败");
                    setTelemetry(d);
                    setGwKey("");
                    con.refreshConfig();
                    return d.aiReady ? "✓ Tasty API 网关已激活并实时生效！" : "已切回内置 FDE 工程合成流式引擎。";
                  });
                }}
              >
                <label>
                  API Base URL（OpenAI 兼容地址）
                  <input value={gwUrl} onChange={e => setGwUrl(e.target.value)} placeholder="https://api.openai.com/v1 或私有 Tasty API 网关" />
                </label>
                <label>
                  API Key {telemetry?.gateway.hasKey ? `（已保存密钥：${telemetry.gateway.maskedKey}，留空保持不变）` : "（仅存于本机 .fde-data，绝不回显明文）"}
                  <input type="password" value={gwKey} onChange={e => setGwKey(e.target.value)} placeholder="sk-..." />
                </label>
                <label>
                  默认推理模型名称
                  <input value={gwModel} onChange={e => setGwModel(e.target.value)} placeholder="gpt-4.1-mini / deepseek-chat" />
                </label>
                <div className="actions">
                  <Button disabled={busy}>保存并热更新网关</Button>
                  {telemetry?.gateway.hasKey && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        act(async () => {
                          const r = await fetch("/api/telemetry", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ baseUrl: "", apiKey: "", model: "gpt-4.1-mini" })
                          });
                          setTelemetry(await r.json());
                          setGwUrl("");
                          con.refreshConfig();
                          return "已清空外部密钥，恢复内置 FDE 合成流式引擎。";
                        })
                      }
                    >
                      恢复内置合成引擎
                    </Button>
                  )}
                </div>
              </form>
            </section>

            <section className="panel formbox">
              <h2>
                <Activity size={20} /> 企业高频痛点线索雷达（工具调用沉淀）
              </h2>
              <p className="muted">每次在诊断器输入痛点，后台自动脱敏聚类至高频痛点池，指导总部优先封装下一套乐高武器：</p>
              <div className="pain-radar-list">
                {Object.entries(telemetry?.painCounter || {}).map(([label, count]) => {
                  const max = Math.max(...Object.values(telemetry?.painCounter || { a: 1 }), 1);
                  return (
                    <div className="pain-radar-item" key={label}>
                      <div className="casehead">
                        <span>{label}</span>
                        <b>{count} 次诊断命中</b>
                      </div>
                      <div className="compression-rail">
                        <i style={{ width: Math.round((count / max) * 100) + "%" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <section className="section">
            <div className="section-head">
              <h2>
                <ShieldCheck size={19} style={{ display: "inline", verticalAlign: "-3px" }} /> 在网样板与沙盘节点运维遥测（WP-09 防飞单探针）
              </h2>
              {telemetry && (
                <span className="tag mint-tag">
                  在网 {telemetry.summary.activeNodes} 节点 · 月均管道费 {money(telemetry.summary.totalArrMonthly)} · 年化 ARR {money(telemetry.summary.totalArrYearly)}
                </span>
              )}
            </div>
            <div className="probe-grid">
              {(telemetry?.probes || []).map(p => (
                <article className="panel probe-card" key={p.id}>
                  <div className="casehead">
                    <span className="tag mint-tag">
                      <span className="pulse-dot" /> 探针在线 · {p.latencyMs}ms
                    </span>
                    <span className="tag warm">{p.arsenalCode}</span>
                  </div>
                  <h3>{p.name}</h3>
                  <small className="muted">
                    {p.city} · {p.clientTag}
                  </small>
                  <div className="probe-metrics">
                    <div>
                      <small>24h 规则/模型调用</small>
                      <b>{p.calls24h} 次</b>
                    </div>
                    <div>
                      <small>累计拦截异常/漏项</small>
                      <b>{p.interceptedAnomalies} 处</b>
                    </div>
                    <div>
                      <small>管道与运维月费</small>
                      <b className="amber-text">{money(p.monthlyArrCny)}/月</b>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {subTab === "flywheel" && (
        <>
          <section className="panel formbox" style={{ marginTop: 12 }}>
            <div className="section-head">
              <div>
                <h2>
                  <TrendingUp size={20} /> FDE 双边商业飞轮月度营收与连续性 ARR 模拟器
                </h2>
                <p className="muted">直观推演「72h 敲门砖引流 → 快赢项目拆单交付 → 在网企业年度顾问与 Tasty API 管道费 → ToC 会员实训」四股现金流复利：</p>
              </div>
              <span className="tag warm">8 大变现引擎联动测算</span>
            </div>
            <div className="twoform">
              <div className="pitch-sliders">
                <label>
                  <span>
                    每月成交《72h 落地诊断敲门砖》（均价 ¥14,800）：<b>{simBootcamps} 单/月</b>
                  </span>
                  <input type="range" min={0} max={25} value={simBootcamps} onChange={e => setSimBootcamps(+e.target.value)} />
                </label>
                <label>
                  <span>
                    每月转化正式单点快赢交付（均价 ¥38,000 · 派单留存 45%）：<b>{simProjects} 单/月</b>
                  </span>
                  <input type="range" min={0} max={20} value={simProjects} onChange={e => setSimProjects(+e.target.value)} />
                </label>
                <label>
                  <span>
                    累计在网托管企业数（年度顾问 + Token 管道 ¥2,200/家/月）：<b>{simRetainedClients} 家在网</b>
                  </span>
                  <input type="range" min={0} max={120} value={simRetainedClients} onChange={e => setSimRetainedClients(+e.target.value)} />
                </label>
                <label>
                  <span>
                    每月新增社群 VIP 会员 / 实战营（均价 ¥599）：<b>{simVipNew} 人/月</b>
                  </span>
                  <input type="range" min={0} max={200} step={5} value={simVipNew} onChange={e => setSimVipNew(+e.target.value)} />
                </label>
              </div>
              <div className="panel formbox flywheel-output">
                <div className="roi-big">
                  <small>预计月度综合业务流水（GMV）</small>
                  <strong>{money(totalMonthlyGmv)}<span> / 月</span></strong>
                </div>
                <div className="roi-metrics-3">
                  <div>
                    <small>总部预计月净毛利（扣派单分成）</small>
                    <b className="mint-text">{money(estMonthlyGrossProfit)}/月</b>
                  </div>
                  <div>
                    <small>在网企业连续性月管道收入</small>
                    <b>{money(revArrMonthly)}/月</b>
                  </div>
                  <div>
                    <small>年化被动管道底盘（ARR）</small>
                    <b className="amber-text">{money(annualizedArr)}/年</b>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <h2>FDE 生态成长与商业变现阶梯（ToC 聚人 × ToB 供应链交付）</h2>
            </div>
            <div className="tier-grid">
              {ECOSYSTEM_TIERS.map(t => (
                <article className={"panel formbox tier-card " + (con.effectiveLevel === t.level ? "tier-current" : "")} key={t.name}>
                  <div className="casehead">
                    <span className="tag warm">{t.stage}</span>
                    <span className="salary" style={{ fontSize: 13 }}>
                      {t.price}
                    </span>
                  </div>
                  <h3 style={{ marginTop: 8 }}>{t.name}</h3>
                  <small className="muted" style={{ display: "block", margin: "4px 0 10px" }}>
                    {t.target}
                  </small>
                  <ul className="compact-list">
                    {t.perks.map(p => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <h2>
                <Layers3 size={19} style={{ display: "inline", verticalAlign: "-3px" }} /> 总部 13 步标准化交付 SOP（牢控六大核心权 · 保障 30 家并行不翻车）
              </h2>
              <NavLink tab="opportunities" view="orders" go={go} cls="textlink">
                查看接单交易所需求 →
              </NavLink>
            </div>
            <div className="sop-grid">
              {SOP_13_STEPS.map(([step, actText, out]) => (
                <div className="panel sop-card" key={step}>
                  <span className="tag warm">{step}</span>
                  <b>{actText}</b>
                  <small className="muted">交付物：{out}</small>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
