"use client";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BadgeCheck,
  BookOpen,
  Boxes,
  BriefcaseBusiness,
  ChevronRight,
  Compass,
  FolderOpen,
  Globe2,
  Layers3,
  LayoutDashboard,
  MapPin,
  Presentation,
  Search,
  Sparkles,
  UserRound,
  Wrench,
  X
} from "lucide-react";
import { codes, useIndex } from "@/atlas/catalog";
import meta from "@/lib/atlas/meta.json";
import Workspace from "@/atlas/workspace";
import { SectionNav } from "./sections";
import { deskHref, deskRoute, href, fieldSection, fieldUrl, navigate, workbenchOpportunityViews, type Go } from "@/lib/navigate";
import { jobKindName, levelName, salary } from "@/lib/model";
import { PUBLIC_PROJECT_ORDERS, SERVICE_CATALOG_26 } from "@/data/ecosystem-track-a";
import { ARSENAL_COMPONENTS, BENCHMARK_40_COMPANIES } from "@/data/ecosystem-hub";
import { useConnection } from "./data";
import { Mark, NavLink } from "./shared";
import { Home, toolCards } from "./home";
import { Knowledge, Opportunities } from "./library";
import { FieldResources } from "./fielddesk/resources";
import { VisitRecap } from "./fielddesk/recap";
import { VisitKit } from "./fielddesk/visit-kit";
import { formatNames, resourceText } from "@/lib/field-resources";
import { Tools } from "./tools";
import { Account } from "./account";
import { PitchDeck } from "./pitch-deck";

const nav = [
  { key: "home", desk: "指挥中心", mob: "首页", Icon: LayoutDashboard },
  { key: "opportunities", desk: "机会与客户", mob: "机会", Icon: Compass },
  { key: "tools", desk: "实战武器箱", mob: "工具", Icon: Wrench },
  { key: "learn", desk: "学习与面经", mob: "学习", Icon: BookOpen },
  { key: "me", desk: "生态与底座", mob: "我的", Icon: UserRound }
];

function getRoute() {
  const p = new URLSearchParams(location.search);
  const field = location.hash.slice(1);
  const desk = deskRoute(field);
  if (desk) return desk;
  const area = fieldSection(field);
  if (area) return { tab: area, view: field.split(/[/?]/)[0], id: "", field: true };
  let tab = p.get("tab") || "home";
  if (!nav.some(n => n.key === tab)) tab = "home";
  return { tab, view: p.get("view") || "", id: p.get("id") || "", field: false };
}

export function Workbench({ initialField = "" }: { initialField?: string }) {
  const con = useConnection();
  const [route, R] = useState({ tab: initialField ? "opportunities" : "home", view: initialField, id: "", field: !!initialField });
  const [search, S] = useState(false);
  const [pitchOpen, setPitchOpen] = useState(false);
  const [q, Q] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => {
      let r = getRoute();
      if (!location.hash && r.tab === "learn" && (r.view === "intel" || r.view === "fieldkit")) {
        const params = new URLSearchParams(location.search);
        params.delete("tab");
        params.delete("view");
        history.replaceState(history.state, "", deskHref(r.view, params));
        r = getRoute();
      } else if (location.pathname.replace(/\/$/, "") === "/yuefang") {
        history.replaceState(history.state, "", fieldUrl(fieldSection(location.hash) ? location.hash : "directory"));
        r = getRoute();
      } else if (
        !r.field &&
        ((r.tab === "opportunities" && !workbenchOpportunityViews.includes(r.view)) ||
          (r.tab === "learn" && (!r.view || r.view === "visit_method")))
      ) {
        history.replaceState(history.state, "", href(r.tab, r.view, r.id));
        r = getRoute();
      }
      R(r);
      S(false);
      Q("");
    };
    const link = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const el = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!el || el.hasAttribute("download") || (el.target && el.target !== "_self" && el.target !== "_top")) return;
      const raw = el.getAttribute("href") || "";
      const u = new URL(el.href);
      if (raw.startsWith("#") || u.origin !== location.origin || u.pathname !== "/" || (!u.search && !u.hash && raw !== "/")) return;
      e.preventDefault();
      navigate(u.pathname + u.search + u.hash);
      if (!u.hash || !document.querySelector("dialog[open]")) window.scrollTo(0, 0);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !document.querySelector(".sheet[open]")) {
        e.preventDefault();
        S(v => !v);
      }
    };
    update();
    for (const event of ["popstate", "hashchange", "workbench:navigate"]) window.addEventListener(event, update);
    document.addEventListener("click", link);
    window.addEventListener("keydown", key);
    return () => {
      for (const event of ["popstate", "hashchange", "workbench:navigate"]) window.removeEventListener(event, update);
      document.removeEventListener("click", link);
      window.removeEventListener("keydown", key);
    };
  }, []);

  useEffect(() => {
    if (search) dialog.current?.showModal();
    else if (dialog.current?.open) dialog.current.close();
  }, [search]);

  const go: Go = (tab, view, id) => {
    navigate(href(tab, view, id));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const current = nav.find(n => n.key === route.tab) || nav[0];
  useEffect(() => {
    document.title = current.desk + " · FDE 创业者生态工作台";
  }, [current.desk]);

  const term = q.trim().toLowerCase();
  const companies = useIndex(search && term ? codes(meta) : "");
  const clients = term
    ? companies.rows
        .filter(c => [c.n, c.v, c.c, c.i, ...(c.aliases || []), ...c.t].join(" ").toLowerCase().includes(term))
        .slice(0, 10)
        .map(c => ({
          cat: "企业名录",
          label: c.n,
          sub: [c.v, c.c, c.i].filter(Boolean).join(" · "),
          tab: "opportunities",
          view: "clients",
          id: c.id
        }))
    : [];

  const all = [
    ...con.catalog.cases.map(c => ({
      cat: c.track === "track_a" ? "轨道 A 样板" : "轨道 B 迁移",
      label: c.title,
      sub: c.industry + " · " + c.department + (c.budgetBand ? " · " + c.budgetBand : ""),
      tab: "opportunities",
      view: "cases",
      id: c.id,
      searchText: [c.title, c.pain, c.solution, c.industry, c.department, ...c.tech].join(" ")
    })),
    ...ARSENAL_COMPONENTS.map(a => ({
      cat: "组件武器库",
      label: `${a.code}｜${a.name}`,
      sub: `工期 ${a.fromZeroDays}天 → ${a.withArsenalDays}天 · ${a.category}`,
      tab: "tools",
      view: "arsenal",
      id: a.id,
      searchText: [a.code, a.name, a.summary, a.architecture, ...a.stack].join(" ")
    })),
    ...SERVICE_CATALOG_26.map(s => ({
      cat: "26项服务",
      label: s.num + "｜" + s.title,
      sub: s.group + " · " + s.priceHint,
      tab: "tools",
      view: "services",
      id: s.code,
      searchText: [s.code, s.title, s.detail, s.deliverable, s.group].join(" ")
    })),
    ...con.catalog.jobs.map(j => ({
      cat: "FDE 招聘",
      label: j.title + " · " + j.company,
      sub: (jobKindName[j.kind] || j.kind) + " · " + j.city + " · " + salary(j),
      tab: "opportunities",
      view: "jobs",
      id: j.id,
      searchText: [j.title, j.company, j.city, ...(j.cities || []), ...j.skills].join(" ")
    })),
    ...PUBLIC_PROJECT_ORDERS.map(o => ({
      cat: "接单大厅",
      label: o.public_title,
      sub: "L" + o.min_certification + " 认证 · " + o.city,
      tab: "opportunities",
      view: "orders",
      id: o.id,
      searchText: [o.public_title, o.anonymized_brief, o.industry, ...o.required_skills].join(" ")
    })),
    ...BENCHMARK_40_COMPANIES.map(b => ({
      cat: "全球标杆",
      label: b.name + "（" + b.category + "）",
      sub: b.positioning,
      tab: "opportunities",
      view: "benchmarks",
      id: b.id,
      searchText: [b.name, b.category, b.positioning, b.fdePlaybook, b.stealableHook].join(" ")
    })),
    ...toolCards.map(t => ({ cat: "实战工具", label: t.name, sub: t.desc, tab: "tools", view: t.key, id: "" })),
    ...con.catalog.assets.map(a => ({
      cat: "课件/实验",
      label: a.title,
      sub: a.tags.join(" · "),
      tab: a.kind === "github" ? "tools" : "learn",
      view: a.kind,
      id: a.id,
      searchText: [a.title, a.summary, ...a.tags].join(" ")
    })),
    ...con.references.map(r => ({
      cat: "118条情报",
      label: r.title,
      sub: formatNames[r.type] + " · " + r.publisher,
      tab: "learn",
      view: "intel",
      id: r.id,
      searchText: resourceText(r)
    }))
  ];

  const found = q.trim()
    ? [...all.filter(a => ("searchText" in a ? String(a.searchText) : a.label + a.sub).toLowerCase().includes(term)), ...clients].slice(0, 34)
    : [];

  const profileName = con.profile?.display_name || con.email.split("@")[0] || "体验架构师视角";
  const profileSub = con.userId
    ? (con.profile ? levelName[con.profile.access_level] : "已登录") + " · 持久化在线"
    : levelName[con.effectiveLevel] + "（点击一键登入）";

  const activeSectionKey =
    route.tab === "me"
      ? route.field
        ? "mine"
        : route.view === "recap"
          ? "recap"
          : "account"
      : route.tab === "learn"
        ? route.field
          ? "methods"
          : ["intel", "fieldkit"].includes(route.view)
            ? route.view
            : "resources"
        : ["points", "trip", "orders", "jobs", "cases", "benchmarks"].includes(route.view)
          ? route.view
          : "directory";

  return (
    <div className="shell">
      <a
        className="skip"
        href="#main"
        onClick={e => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        跳到内容
      </a>
      <aside className="sidebar">
        <NavLink tab="home" go={go} cls="brand">
          <Mark />
          <span>
            <b>
              FDE<span className="slash"> / </span>OS
            </b>
            <small>国文前线部署工作台</small>
          </span>
        </NavLink>

        <div className="navcaption">作战空间</div>
        <nav className="sidenav" aria-label="主导航">
          {nav.map(({ key, desk, Icon }) => (
            <NavLink key={key} tab={key} go={go} cls={route.tab === key ? "navitem active" : "navitem"}>
              <Icon size={18} />
              {desk}
            </NavLink>
          ))}
        </nav>

        <div className="navcaption quickcaption">高频武器直达</div>
        <div className="shortcuts">
          <button type="button" className="shortcut-deck-btn" onClick={() => setPitchOpen(true)}>
            <Presentation size={16} /> 现场谈单路演 Deck
          </button>
          <NavLink tab="opportunities" view="cases" go={go}>
            <Layers3 size={16} /> 双轨实战案例 (38)
          </NavLink>
          <NavLink tab="tools" view="arsenal" go={go}>
            <Boxes size={16} /> 组件武器库 (WP-09)
          </NavLink>
          <NavLink tab="tools" view="services" go={go}>
            <Sparkles size={16} /> 26项服务 & 敲门砖
          </NavLink>
          <NavLink tab="opportunities" view="orders" go={go}>
            <BriefcaseBusiness size={16} /> 项目接单交易所
          </NavLink>
          <NavLink tab="opportunities" view="benchmarks" go={go}>
            <Globe2 size={16} /> 全球 40 标杆对标
          </NavLink>
          <NavLink tab="opportunities" view="jobs" go={go}>
            <BadgeCheck size={16} /> 全国 FDE 招聘库
          </NavLink>
          <a href="/#trip">
            <MapPin size={16} /> 现场走访行程
          </a>
        </div>

        <NavLink tab="me" go={go} cls="identity">
          <span className="avatar">
            <UserRound size={17} />
          </span>
          <span>
            <b>{profileName}</b>
            <small>{profileSub}</small>
          </span>
          <ChevronRight size={15} />
        </NavLink>
      </aside>

      <div className="shellcontent">
        <header className="topbar">
          <div className="crumb">
            <FolderOpen size={15} />
            <span>FDE 生态指挥台</span>
            <i>/</i>
            <b>{current.desk}</b>
          </div>
          <span className="mobile-brand">
            <Mark />
            <span>{current.desk}</span>
          </span>
          <div className="top-actions">
            <NavLink tab="me" go={go} cls="live-pill" >
              <span className="pulse-dot" />
              <Activity size={13} />
              <span>{con.ai ? "Tasty API 网关在线" : "双引擎流式底座就绪"}</span>
            </NavLink>
            <button type="button" className="deck-trigger" onClick={() => setPitchOpen(true)}>
              <Presentation size={15} />
              <span>现场路演 Deck</span>
            </button>
            <button className="search-trigger" aria-label="全站搜索" ref={searchButton} onClick={() => S(true)}>
              <Search size={15} />
              <span>全局检索案例 / 武器 / 企业</span>
              <kbd>⌘ K</kbd>
            </button>
            <NavLink tab="me" go={go} cls="mini-avatar">
              <UserRound size={16} />
              <span className="sr-only">我的账户</span>
            </NavLink>
          </div>
        </header>

        <main id="main" className="content" tabIndex={-1}>
          {["opportunities", "learn", "me"].includes(route.tab) && <SectionNav area={route.tab} active={activeSectionKey} />}
          {route.field ? (
            <div className="field-workspace">
              <Workspace meta={meta} />
            </div>
          ) : (
            <div className="view-stage" key={route.tab + ":" + route.view + ":" + route.id}>
              {route.tab === "home" ? (
                <Home con={con} go={go} onOpenPitch={() => setPitchOpen(true)} />
              ) : route.tab === "opportunities" ? (
                <Opportunities con={con} go={go} {...route} />
              ) : route.tab === "tools" ? (
                <Tools con={con} go={go} {...route} onOpenPitch={() => setPitchOpen(true)} />
              ) : route.tab === "learn" && route.view === "intel" ? (
                <FieldResources resources={con.references} id={route.id} owner={con.userId} />
              ) : route.tab === "learn" && route.view === "fieldkit" ? (
                <VisitKit resources={con.references} id={route.id} owner={con.userId} />
              ) : route.tab === "learn" ? (
                <Knowledge con={con} go={go} {...route} />
              ) : route.tab === "me" && route.view === "recap" ? (
                <VisitRecap id={route.id} con={con} />
              ) : (
                <Account con={con} go={go} />
              )}
            </div>
          )}
        </main>
      </div>

      <nav className="bottomnav" aria-label="移动端导航">
        {nav.map(({ key, mob, Icon }) => (
          <NavLink key={key} tab={key} go={go} cls={route.tab === key ? "on" : ""}>
            <Icon size={19} />
            <span>{mob}</span>
          </NavLink>
        ))}
      </nav>

      <PitchDeck open={pitchOpen} onClose={() => setPitchOpen(false)} go={go} />

      <dialog
        className="search-dialog"
        ref={dialog}
        onCancel={() => S(false)}
        onClose={() => {
          S(false);
          searchButton.current?.focus();
        }}
        onClick={e => {
          if (e.target === dialog.current) S(false);
        }}
      >
        <div className="dialoginner">
          <div className="dialog-top">
            <h2>FDE 全局指令与生态检索</h2>
            <span className="tag">5.6W 企业 · 38 案例 · 26 服务 · 9 武器 · 40 标杆</span>
          </div>
          <div className="dialog-input">
            <Search size={18} />
            <input
              autoFocus
              placeholder="输入痛点（标书/询盘/COA/对账）、武器编号（WP-01）、标杆（Palantir）或企业名…"
              aria-label="搜索关键词"
              value={q}
              onChange={e => Q(e.target.value)}
            />
            <button onClick={() => S(false)} aria-label="关闭搜索">
              <X size={18} />
            </button>
          </div>
          {q ? (
            <div className="found">
              <a className="textlink" href={"/#directory?q=" + encodeURIComponent(q)}>
                在全国 56,139 家企业名录中深搜「{q}」→
              </a>
              {found.length ? (
                found.map(item => (
                  <button
                    key={item.tab + ":" + item.view + ":" + item.id + ":" + item.label}
                    onClick={() => go(item.tab, item.view, item.id)}
                  >
                    <div className="found-row-head">
                      <b>{item.label}</b>
                      <span className="tag">{item.cat}</span>
                    </div>
                    <small>{item.sub}</small>
                  </button>
                ))
              ) : (
                <p>
                  {!companies.data && !companies.error
                    ? "正在检索全国企业名录…"
                    : companies.error
                      ? "企业索引暂时无法读取，可打开企业名录重试。"
                      : "没有找到匹配项，试试输入「外贸」「标书」「Palantir」或「珠海」。"}
                </p>
              )}
            </div>
          ) : (
            <div className="suggest">
              <span>一键作战指令</span>
              <button
                type="button"
                className="suggest-highlight"
                onClick={() => {
                  S(false);
                  setPitchOpen(true);
                }}
              >
                ✦ 启动客户现场全屏路演 Deck（含 ROI 回本沙盘）
              </button>
              {[
                ["轨道 A 中小企业实战样板", "opportunities", "cases"],
                ["总部 9 套乐高组件武器库", "tools", "arsenal"],
                ["26 项标准服务 & 72h 敲门砖", "tools", "services"],
                ["流式企业 AI 诊断器", "tools", "diagnosis"],
                ["报价测算 & 盲测 SOW 协议打印", "tools", "quote"],
                ["项目接单大厅（发布/报名）", "opportunities", "orders"],
                ["全球 40 家标杆企业拆解", "opportunities", "benchmarks"],
                ["L1–L3 在线认证闯关 & 探针监控", "me", ""]
              ].map(([a, b, c]) => (
                <button key={a} onClick={() => go(b, c)}>
                  {a}
                </button>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
