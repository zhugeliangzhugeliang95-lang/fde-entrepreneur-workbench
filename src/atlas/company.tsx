"use client";
import {caseCompanies} from "@/lib/atlas/case-companies";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarPlus,
  Check,
  Clipboard,
  LocateFixed,
  MapPin,
  BookOpen,
  RefreshCw,
} from "lucide-react";
import type {
  Company,
  Archive,
  Origin,
  Field,
  Point,
  Summary,
} from "@/lib/atlas/types";
import {
  readJson,
  copyText,
  date,
  externalMaps,
  usableAddress,
  campusOrigin,
  currentOrigin,
  km,
  distance,
  companyLink,
  mutate,
} from "@/lib/atlas/helpers";
import { area } from "@/lib/atlas/helpers";
import { FollowupEditor } from "./followups";
import { Dialog, Login } from "./common";
import { TripButton, type TripTools } from "./itinerary";
import { ContactHistory } from "./history";
import { CompanyFacts, industryQuestion } from "./facts";
export default function CompanyPanel({
  c,
  meta,
  signed,
  points,
  nearest,
  archive: info,
  preferredPoint,
  infoError,
  retryInfo,
  origin,
  setOrigin,
  tools,
  close,
  updated,
  notify,
  write,
  focus,
}: {
  c: Company;
  meta: Summary;
  signed: boolean;
  points: Point[];
  archive?: Archive;
  preferredPoint: string;
  infoError: boolean;
  retryInfo: () => void;
  origin: Origin | null;
  setOrigin: (o: Origin) => void;
  tools: TripTools;
  nearest?: { index: number; dist: number };
  close: () => void;
  updated: () => void;
  notify: (s: string) => void;
  write: () => void;
  focus: string;
}) {
  const [field, setField] = useState<Field | null>(null),
    [error, setError] = useState(""),
    [finding, Locating] = useState(false);
  const [manualChoice, setChoice] = useState<number | null>(null),
    [form, setForm] = useState<"reserve" | "report" | null>(null),
    [stage, setStage] = useState("已拜访"),
    [byline, setByline] = useState(""),
    [share, setShare] = useState(false),
    [ack, setAck] = useState(false),
    [busy, setBusy] = useState(false),
    [confirm, setConfirm] = useState("");
  const targetIndex = points.findIndex((p) => p.url === preferredPoint);
  const choice =
    manualChoice ?? (targetIndex >= 0 ? targetIndex : (nearest?.index ?? 0));
  const selected = points[choice] || points[0],
    blocked = !info || info.quality === "主体与门牌待核";
  const refresh = useCallback(async () => {
    const f = await readJson<Field>("/api/field?view=company&id=" + c.id);
    setField(f);
    setError("");
  }, [c.id]);
  useEffect(() => {
    let active = true;
    if (c.a === "主体与门牌待核") return;
    refresh().catch(() => {
      if (active) setError("走访状态暂时无法读取。");
    });
    return () => {
      active = false;
    };
  }, [refresh, c.a]);
  async function device() {
    Locating(true);
    try {
      setOrigin(await currentOrigin());
    } catch (e) {
      notify((e as Error).message);
    } finally {
      Locating(false);
    }
  }
  useEffect(() => {
    if (["record", "followup", "history"].includes(focus) && info)
      document
        .getElementById(
          focus === "history"
            ? "contact-history"
            : focus === "followup"
              ? "private-followup"
              : "collab-info",
        )
        ?.scrollIntoView({ block: "start" });
  }, [focus, info]);
  const validStreet = usableAddress(info);
  const links = externalMaps(c, selected, validStreet, origin);
  const copy = (s: string) =>
    copyText(s)
      .then(() => notify("已复制"))
      .catch((e) => notify(e.message));
  const kind = c.t.every((v) => v === "地图企业点位")
    ? "地图标注企业 · 登记名称待核"
    : "公开企业线索";
  const otherPlan = field?.plan && !field.plan.mine;
  const hasPrevious = !!field && field.total > (field.myVisit ? 1 : 0);
  function start(action: "report" | "reserve") {
    setForm(action);
    setStage(field?.myVisit?.stage || "已拜访");
    const name =
      field?.myVisit?.byline ||
      (field?.plan?.mine ? field.plan.byline : "") ||
      "";
    setByline(name);
    setShare(!!name);
    setAck(false);
    setError("");
    setConfirm("");
  }
  async function save(action: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await mutate({
        action,
        company: c.id,
        stage,
        byline,
        showName: share,
        acknowledged: ack,
      });
      setForm(null);
      setConfirm("");
      await refresh();
      updated();
      notify(
        action === "reserve"
          ? "走访计划已登记"
          : action === "report"
            ? "走访记录已保存"
            : "已撤回",
      );
    } catch (e) {
      let message = (e as Error).message;
      try {
        await refresh();
        updated();
      } catch {}
      setError(message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title={c.n} caption={area(c) + " / " + kind} close={close}>
      <div className="detailBody">
        <div className="chips">
          {c.t.map((t) => (
            <span key={t}>{t}</span>
          ))}
          {(c.addrKind || info?.quality) && (
            <span>{c.addrKind || info?.quality}</span>
          )}
        </div>
        {infoError && (
          <button className="textBtn" onClick={retryInfo}>
            资料读取失败，点击重试
          </button>
        )}
        <nav className="detailJump" aria-label="企业档案章节">
          {[
            ["visit-place", "地点"],
            ["visit-angle", "首访切入点"],
            ["collab-info", "走访协作"],
            ...(signed && !blocked ? [["contact-history", "联系记录"]] : []),
          ].map(([id, label]) => (
            <button
              type="button"
              key={id}
              onClick={() =>
                document.getElementById(id)?.scrollIntoView({ block: "start" })
              }
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="field-actionbar" aria-label="企业实战工具"><a className="btn primary" href={"/#visit-kit?id="+encodeURIComponent(c.id)}><Clipboard size={15}/>本次拜访清单</a><a className="btn soft" href={"/#visit-recap?id="+encodeURIComponent(c.id)}>写访后复盘<ArrowUpRight size={14}/></a>{[["visit","准备拜访"],["diagnosis","企业诊断"],["quote","项目报价"]].map(([view,label])=><a className="btn soft" key={view} href={"/?tab=tools&view="+view+"&id="+encodeURIComponent(c.id)}>{label}<ArrowUpRight size={14}/></a>)}</div>
        {caseCompanies.filter(x=>x.company===c.id).map(x=><p key={x.guide}><a className="textBtn" href={"/#guide/"+x.guide}><BookOpen size={16}/>本企业案例 · {x.title}</a></p>)}
        {info?.visitBrief && <section className="visit-brief"><h3>拜访准备</h3>
          {([["公开资料",info.visitBrief.focus],["建议接洽",info.visitBrief.who],["首访切口",info.visitBrief.angle],["现场提问",info.visitBrief.question],["建议带回",info.visitBrief.sample],["原名单地址",info.visitBrief.originalAddress],["地址核验",info.visitBrief.addressQuality]] as const).map(([label,value])=>value?<p key={label}><strong>{label}　</strong>{value}</p>:null)}
          {info.visitBrief.sourceUrls?.filter(u=>/^https?:/.test(u)).map((url,i)=><a className="textBtn" key={url} href={url} target="_blank" rel="noopener noreferrer">{info.visitBrief?.sourceLabels?.[i]||"核对原始资料"} <ArrowUpRight size={14}/></a>)}
        </section>}
        {info?.facts && <CompanyFacts info={info} />}
        <section id="visit-place">
          <h3>
            <MapPin size={18} />
            地点与核验
          </h3>
          <p className="address">
            {selected?.address ||
              (info?.addresses?.length
                ? area(c)
                : validStreet || info?.address || area(c))}
          </p>
          {!!c.also?.length && (
            <p className="sub">
              档案关联地区　
              {c.also
                .map((a) => a.v + " · " + a.c + "（" + a.label + "）")
                .join("、")}
            </p>
          )}
          {validStreet ? (
            <p className="sub">出发前请向企业确认来访时间、厂区与接待入口。</p>
          ) : info?.addresses?.length ? (
            <p className="sub">来源所列地址各有用途，接待门牌请向企业确认。</p>
          ) : info?.addressNote ? (
            <p className="sub">{info.addressNote}</p>
          ) : (
            <p className="sub">
              {selected
                ? "点位按来源标注。出发前请向企业确认接待入口。"
                : c.c
                  ? "已有地市或片区记录，具体门牌和接待入口待核实。"
                  : "目前仅有省级记录，地市、门牌和接待入口待核实。"}
            </p>
          )}
          {!!info?.addresses?.length && (
            <div className="addressEvidence">
              {info.addresses.map((a, i) => (
                <div key={i}>
                  <div>
                    <b>{a.type}</b>
                    <span>{a.value}</span>
                    {selected && (
                      <details className="addressLookup">
                        <summary>在地图中查这个地址</summary>
                        <div className="actions">
                          <a
                            className="textBtn"
                            href={externalMaps(c, undefined, a.value).gaode}
                            target="_blank"
                            rel="noreferrer"
                          >
                            用高德查地址 ↗
                          </a>
                          <a
                            className="textBtn"
                            href={externalMaps(c, undefined, a.value).baidu}
                            target="_blank"
                            rel="noreferrer"
                          >
                            用百度查地址 ↗
                          </a>
                        </div>
                      </details>
                    )}
                    <small>
                      {a.date}{" "}
                      <a href={a.url} target="_blank" rel="noreferrer">
                        核对原文 ↗
                      </a>
                    </small>
                  </div>
                  <button
                    type="button"
                    className="textBtn"
                    aria-label={"复制" + a.type}
                    onClick={() => copy(a.value)}
                  >
                    复制
                  </button>
                </div>
              ))}
            </div>
          )}
          {info?.facts?.notes?.map((note) => (
            <p key={note} className="sub">
              {note}
            </p>
          ))}
          {selected && (
            <div className="pointInfo">
              <LocateFixed size={16} />
              <div>
                {!!info?.addresses?.length && <b>下方导航使用此地图点位</b>}
                {points.length > 1 && (
                  <select
                    aria-label="选择企业地点"
                    value={choice}
                    onChange={(e) => setChoice(Number(e.target.value))}
                  >
                    {points.map((p, i) => (
                      <option value={i} key={i}>
                        {p.address || p.label} · 点位 {i + 1}
                      </option>
                    ))}
                  </select>
                )}
                <span>
                  {c.also?.length
                    ? [selected.v, selected.city, selected.label]
                        .filter(Boolean)
                        .join(" · ")
                    : selected.label}
                </span>
                {selected.address && (
                  <span>地图地点地址　{selected.address}</span>
                )}
                {origin && (
                  <b>
                    距{origin.name} {km(distance(origin.coords, selected))} ·
                    直线
                  </b>
                )}
                {selected.basis && <small>{selected.basis}</small>}
                {selected.date && <small>地图记录日期　{selected.date}</small>}
                {selected.official && (
                  <a href={selected.official} target="_blank" rel="noreferrer">
                    企业公开资料
                  </a>
                )}
                <a href={selected.url} target="_blank" rel="noreferrer">
                  核对点位来源 <ArrowUpRight size={12} />
                </a>
              </div>
            </div>
          )}
          {selected && (
            <div className="routeOrigin">
              <span>
                导航起点 <b>{origin?.name || "由地图应用定位"}</b>
              </span>
              <div>
                <button
                  type="button"
                  className="textBtn"
                  onClick={() => setOrigin(campusOrigin(meta.campus))}
                >
                  从学校出发
                </button>
                <button
                  type="button"
                  className="textBtn"
                  disabled={finding}
                  onClick={device}
                >
                  {finding ? "定位中…" : "使用我的位置"}
                </button>
              </div>
            </div>
          )}
          <div className="actions">
            <a
              className="btn soft"
              href={links.gaode}
              target="_blank"
              rel="noreferrer"
            >
              高德{selected ? "导航" : "查找"}
              <ArrowUpRight size={15} />
            </a>
            <a
              className="btn soft"
              href={links.baidu}
              target="_blank"
              rel="noreferrer"
            >
              百度{links.baiduRoute ? "路线" : selected ? "看点位" : "查找"}
              <ArrowUpRight size={15} />
            </a>
            <button
              className="btn"
              onClick={() =>
                copy(
                  [
                    c.n,
                    area(c),
                    selected &&
                      [
                        "选定地图点位",
                        selected.label,
                        selected.address,
                        [selected.x, selected.y].join(","),
                      ]
                        .filter(Boolean)
                        .join(" · "),
                    ...(info?.addresses || []).map(
                      (a) => a.type + "　" + a.value,
                    ),
                    !info?.addresses?.length &&
                      info?.address &&
                      (info.quality || "来源地址") + "　" + info.address,
                    !info?.addresses?.length &&
                      !info?.address &&
                      !selected &&
                      "具体门牌待核",
                    info?.facts?.website?.value,
                  ]
                    .filter(Boolean)
                    .join("\n"),
                )
              }
            >
              <Clipboard size={15} />
              复制企业信息
            </button>
            {!blocked && (
              <TripButton tools={tools} id={c.id} point={selected?.url} />
            )}
            {(selected?.address || validStreet || info?.address) &&
              !info?.addresses?.length && (
                <button
                  type="button"
                  className="textBtn"
                  onClick={() =>
                    copy((selected?.address || validStreet || info?.address)!)
                  }
                >
                  复制地址
                </button>
              )}
            <button
              className="textBtn"
              onClick={() =>
                copy(
                  new URL(
                    "/" +
                      companyLink(
                        c.id,
                        points.length > 1 ? selected?.url : undefined,
                      ),
                    window.location.origin,
                  ).href,
                )
              }
            >
              复制档案链接
            </button>
          </div>
        </section>
        {!blocked && (
          <FollowupEditor
            company={c}
            signed={signed}
            ready={!!field}
            saved={field?.followup || null}
            done={async () => {
              await refresh();
              updated();
            }}
            notify={notify}
          />
        )}
        {signed && !blocked && (
          <section id="contact-history">
            <ContactHistory id={c.id} saved={updated} />
          </section>
        )}
        <section id="collab-info">
          <div className="sectionTitle">
            <h3>
              <CalendarPlus size={18} />
              走访协作
            </h3>
            {!blocked && (
              <button
                className="iconBtn"
                aria-label="刷新走访状态"
                onClick={() =>
                  refresh().catch(() => setError("暂时无法刷新。"))
                }
              >
                <RefreshCw size={15} />
              </button>
            )}
          </div>
          {blocked ? (
            <p>
              {info
                ? "企业主体仍有歧义，待确认名称与门牌后开放登记。"
                : "正在核对企业档案…"}
            </p>
          ) : (
            <>
              {field ? (
                <>
                  <p className="sub">
                    {field.plan
                      ? (field.plan.mine
                          ? "你已登记计划"
                          : (field.plan.byline || "一位未署名成员") +
                            "已登记计划") +
                        "，有效至 " +
                        date(field.plan.expires) +
                        "。"
                      : "目前没有有效走访计划。"}{" "}
                    {field.total
                      ? "已有 " + field.total + " 位成员登记实际走访。"
                      : "尚无成员登记实际走访。"}
                  </p>
                  {field.visits.length > 0 && (
                    <ul className="reports">
                      {field.visits.map((v, i) => (
                        <li key={i}>
                          <strong>
                            {v.byline || "未署名成员"}
                            {v.mine ? "（我）" : ""}
                          </strong>
                          <span>{v.stage}</span>
                          <time>{date(v.updated)}</time>
                        </li>
                      ))}
                    </ul>
                  )}
                  {!signed ? (
                    <Login where={"#company/" + c.id} label="登录后登记走访" />
                  ) : (
                    !form && (
                      <div className="actions">
                        {!otherPlan && !field.plan?.mine && (
                          <button
                            className="btn primary"
                            onClick={() => start("reserve")}
                          >
                            登记走访计划
                          </button>
                        )}
                        {!otherPlan && (
                          <button
                            className="btn"
                            onClick={() => start("report")}
                          >
                            {field.myVisit ? "更新我的进度" : "记录实际走访"}
                          </button>
                        )}
                        {!!field.plan?.mine && (
                          <button
                            className="btn"
                            onClick={() => setConfirm("release")}
                          >
                            释放我的计划
                          </button>
                        )}
                        {!!field.myVisit && (
                          <button
                            className="textBtn"
                            onClick={() => setConfirm("withdraw")}
                          >
                            撤回我的记录
                          </button>
                        )}
                      </div>
                    )
                  )}
                </>
              ) : (
                !error && <p className="sub">正在读取最新登记…</p>
              )}
              {confirm && (
                <div className="inlineConfirm">
                  <span>
                    确认
                    {confirm === "release"
                      ? "释放这个计划"
                      : "撤回你的公开走访记录"}
                    ？
                  </span>
                  <button
                    className="btn"
                    disabled={busy}
                    onClick={() => save(confirm)}
                  >
                    确认
                  </button>
                  <button className="textBtn" onClick={() => setConfirm("")}>
                    取消
                  </button>
                </div>
              )}
              {form && (
                <form
                  className="fieldForm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    save(form);
                  }}
                >
                  <h4>
                    {form === "reserve"
                      ? "登记未来 7 天的计划"
                      : "记录已经发生的走访"}
                  </h4>
                  {form === "reserve" ? (
                    <p className="sub">
                      同一家企业同时只保留一个计划。行程变动时可提前释放。
                    </p>
                  ) : (
                    <label>
                      实际进度
                      <select
                        value={stage}
                        onChange={(e) => setStage(e.target.value)}
                      >
                        {[
                          "已拜访",
                          "跟进中",
                          "试点中",
                          "已交付项目",
                          ...(stage === "已完成" ? ["已完成"] : []),
                        ].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  {form === "report" && (
                    <p className="sub">
                      请填写自己实际参与的阶段。试点和项目交付将标为成员自行登记。
                    </p>
                  )}
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={share}
                      onChange={(e) => setShare(e.target.checked)}
                    />
                    公开我的团队名或昵称
                  </label>
                  {share && (
                    <label>
                      公开署名
                      <input
                        maxLength={32}
                        value={byline}
                        onChange={(e) => setByline(e.target.value)}
                        required
                        placeholder="填写你有权公开的署名"
                      />
                    </label>
                  )}
                  {hasPrevious && (
                    <label className="check">
                      <input
                        type="checkbox"
                        required
                        checked={ack}
                        onChange={(e) => setAck(e.target.checked)}
                      />
                      我已查看已有走访，确认需要这次接洽
                    </label>
                  )}
                  <div className="actions">
                    <button
                      className="btn primary"
                      disabled={busy}
                      type="submit"
                    >
                      <Check size={16} />
                      {busy ? "正在保存" : "保存登记"}
                    </button>
                    <button
                      className="textBtn"
                      onClick={() => setForm(null)}
                      type="button"
                    >
                      取消
                    </button>
                  </div>
                </form>
              )}
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
            </>
          )}
        </section>
        <section id="visit-angle">
          <h3>
            <BookOpen size={18} />
            首访切入点
          </h3>
          {c.i && <p>来源所列行业　{c.i}</p>}
          {!!info?.projects?.length && (
            <ul className="projectList">
              {info.projects.map((p, i) => (
                <li key={i}>
                  <span>
                    {p.source.includes("technology-centers")
                      ? "名单所载中心"
                      : "名单所载项目"}
                  </span>{" "}
                  {p.name}
                  {p.city && " · " + p.city}
                </li>
              ))}
            </ul>
          )}
          {info?.profile && !info.facts?.profile && <p>{info.profile}</p>}
          <p>
            {info?.angle && <strong>{info.angle}。 </strong>}
            {industryQuestion(c, info) ||
              info?.question ||
              (c.t.includes("5G工厂")
                ? "可从名单所列项目入手，请生产和信息化负责人挑一个班次，梳理设备告警从上报到处理的用时，确认哪一步仍要重复登记。"
                : c.t.includes("企业技术中心")
                  ? "可以向企业技术中心询问近一次试制的资料交接流程。实验记录、版本和验收结论由谁归档？先挑一个重复检索步骤验证能节省多少时间。"
                  : c.t.includes("绿色工厂")
                    ? "可向能源或生产负责人了解最近一次能耗报表。哪些读数还靠手抄？计量口径由谁复核？可先选一条产线试做自动汇总。"
                    : "可先请经手人拿一份已脱敏的工单或询价，找出重复录入、交接等待和人工复核的步骤，再判断是否适合做 FDE 试点。")}
          </p>
          <small className="sub">访谈建议，企业的实际需求有待沟通。</small>
          <div className="actions">
            <button className="textBtn" onClick={write}>
              查看免费走访方法 <ArrowUpRight size={14} />
            </button>
            <a className="textBtn" href={"#write/" + c.id}>
              分享这家企业的走访经验
            </a>

          </div>
        </section>
        <section>
          <h3>工商核验与出处</h3>
          {!!c.aliases?.length && <p>名单关联名称　{c.aliases.join("、")}</p>}
          {info?.changes?.map((e, i) => (
            <p className="sub" key={i}>
              {e.year} 年度动态调整
              {e.kind === "removed"
                ? "将该企业移出当批绿色工厂名单。"
                : "记载「" + e.old + "」更名为「" + e.new + "」。"}
            </p>
          ))}
          {info?.credit && <p>统一社会信用代码　{info.credit}</p>}
          <div className="actions">
            <a
              className="btn"
              target="_blank"
              rel="noreferrer"
              href={links.qcc}
            >
              企查查搜全称 <ArrowUpRight size={15} />
            </a>
            <button className="textBtn" onClick={() => copy(c.n)}>
              复制全称
            </button>
          </div>
          <ul className="sourcesList">
            {(info?.rows || []).map(([id, no], i) => {
              const s = meta.sources.find((v) => v.id === id);
              return (
                s && (
                  <li key={i}>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.title} <ArrowUpRight size={12} />
                      </a>
                    ) : (
                      s.title
                    )}
                    {no && <small>原记录 {no}</small>}
                  </li>
                )
              );
            })}
            {info?.refs?.map((s, i) => (
              <li key={"r" + i}>
                <a href={s.url} rel="noreferrer" target="_blank">
                  {s.label} <ArrowUpRight size={12} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Dialog>
  );
}
