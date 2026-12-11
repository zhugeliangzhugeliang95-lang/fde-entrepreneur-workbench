"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Database,
  LocateFixed,
  MapPin,
  NotebookPen,
  PanelTop,
  Search,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";
import type { Company, Point, Status, Summary } from "@/lib/atlas/types";
import {
  fmt,
  distance,
  km,
  norm,
  readJson,
  copyText,
} from "@/lib/atlas/helpers";
import { Dialog, Empty, ProvinceMap, Tag } from "./common";
import CompanyPanel from "./company";
import PointMap from "./point-map";
import { useFieldNotes } from "./field-reading";
import { RegionIndex, zones } from "./regions";
import { codes, useIndex, usePoints, useEntries } from "./catalog";
import { TripPage, useTrip } from "./itinerary";
import { Route as RouteIcon } from "lucide-react";
import {
  area,
  provinceCode,
  campusOrigin,
  currentOrigin,
  siteAddressType,
} from "@/lib/atlas/helpers";
import { createPortal } from "react-dom";
import {
  GuidePanel,
  Library,
  MinePage,
  StoryPanel,
  WritePanel,
} from "./library";

const tabs = [
  { id: "directory", text: "企业名录", icon: Compass },
  { id: "trip", text: "走访行程", icon: RouteIcon },
  { id: "methods", text: "经验与方法", icon: BookOpen },
  { id: "mine", text: "我的走访", icon: NotebookPen },
];
const pageSize = 16;
type Center = import("@/lib/atlas/types").Origin;
type Points = Record<string, Point[]>;
const formatNumber = (a: number) => new Intl.NumberFormat("zh-CN").format(a);
const categories = (c: Company) =>
  c.t.filter((t) => t !== "地图企业点位").join(" / ") || "地图企业线索";

export default function Workspace({ meta }: { meta: Summary }) {
  const [route, R] = useState("directory"),
    [tab, Tab] = useState("directory");
  const [signed, Signed] = useState(false),
    [account, Account] = useState(""),
    [routeReady, RouteReady] = useState(false),
    [signedReady, AuthReady] = useState(false),
    [statusSet, Statuses] = useState<Map<string, Status>>(new Map()),
    [stateReady, StateReady] = useState(false),
    [statusError, StatusError] = useState(false),
    [revision, Rev] = useState(0);
  const [search, SearchText] = useState(""),
    [province, Province] = useState(""),
    [zone, Zone] = useState(""),
    [city, City] = useState(""),
    [industry, Industry] = useState(""),
    [radius, Radius] = useState(""),
    [kind, Kind] = useState(""),
    [stage, Stage] = useState(""),
    [sort, Sort] = useState("complete"),
    [research, Research] = useState(""),
    [hasPoint, HasPoint] = useState(false),
    [page, Pg] = useState(1),
    [filters, Filters] = useState(false),
    [mapOpen, MapOpen] = useState(false),
    [mapArea, MapArea] = useState<string | null>(null);
  const [center, setCenterState] = useState<Center | null>(null),
    [locMessage, LocMessage] = useState(""),
    [locating, Locating] = useState(false),
    [toast, Toast] = useState("");
  const centerRef = useRef<Center | null>(null);
  centerRef.current = center;
  const chooseOrigin = useCallback((o: Center) => {
    setCenterState(o);
    try {
      if (o.name === "北师香港浸会大学一期")
        localStorage.setItem("yuefang.origin.campus", "1");
      else localStorage.removeItem("yuefang.origin.campus");
    } catch {}
  }, []);
  const pendingScroll = useRef<number | null>(null);
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const listTop = useRef<HTMLDivElement>(null);
  const [view, id, focus] = route.split("?")[0].split("/");
  const reading = useFieldNotes(tab === "methods" || view === "guide");
  const geographic = sort === "near" || sort === "far";
  const plainDefault =
    !province &&
    !zone &&
    !city &&
    !search.trim() &&
    !industry &&
    !kind &&
    !hasPoint &&
    !research &&
    !stage &&
    sort === "complete" &&
    !radius;
  const preview = plainDefault && page === 1;
  const scopeCodes = codes(meta, province, zone);
  const index = useIndex(
    tab === "directory" ? (preview ? "featured" : scopeCodes) : "",
  );
  const deepId = (view === "company" || view === "write") && id ? id : "";
  const bundle = useEntries(deepId ? [deepId] : []);
  const archive = deepId ? bundle.data?.[deepId] : undefined;
  const catalog = index.rows,
    catError = index.error,
    loadCompanies = index.retry;
  const names = useMemo(
    () => new Map(catalog.map((c) => [c.id, c])),
    [catalog],
  );
  const selected = deepId ? names.get(deepId) || archive?.card : undefined;
  const fromMap =
    view === "company" &&
    typeof window !== "undefined" &&
    (history.state?.atlasBack || "").split("?")[0] === "points";
  const mapProvince = mapArea ?? province;
  const pointCodes =
    view === "points" || fromMap
      ? codes(meta, mapProvince)
      : geographic
        ? scopeCodes
        : "";
  const pointData = usePoints(pointCodes),
    pointMap = pointData.data || null,
    pointError = pointData.error ? "企业点位暂时未载入。" : "";
  const provinceInfo = province ? meta.provinces[province] : null;
  const allKinds = Object.keys(meta.tags);
  const notify = useCallback((s: string) => {
    Toast(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => Toast(""), 3000);
  }, []);
  const trip = useTrip(account, signedReady, notify);
  const refreshStatus = useCallback(async () => {
    const ticket = ++generation.current;
    try {
      const d = await readJson<{ rows: Status[] }>("/api/field?view=summary");
      if (ticket !== generation.current) return;
      Statuses(new Map(d.rows.map((x) => [x.company, x])));
      StateReady(true);
      StatusError(false);
    } catch {
      if (ticket === generation.current) {
        StatusError(true);
        StateReady(false);
      }
    }
  }, []);
  const changed = useCallback(() => {
    Rev((n) => n + 1);
    refreshStatus();
  }, [refreshStatus]);
  useEffect(() => {
    const follow = (event?: HashChangeEvent) => {
      const raw = location.hash.slice(1) || "directory",
        base = raw.split(/[/?]/)[0];
      if (event?.oldURL && !history.state?.atlasKnown) {
        const previous = new URL(event.oldURL).hash.slice(1) || "directory";
        history.replaceState(
          { ...history.state, atlasKnown: true, atlasBack: previous },
          "",
        );
      } else if (!history.state?.atlasKnown)
        history.replaceState({ ...history.state, atlasKnown: true }, "");
      if (!["directory","company","points","trip","methods","guide","story","write","mine","share","sources"].includes(base))return;
      R(raw);
      if (
        base !== "points" &&
        !(
          base === "company" &&
          (history.state?.atlasBack || "").split("?")[0] === "points"
        )
      )
        MapArea(null);
      if (base === "directory") {
        const q = new URLSearchParams(raw.split("?")[1] || ""),
          pv = q.get("province") || "",
          v = meta.provinces[pv] ? pv : "",
          z = q.get("zone") || "";
        Province(v);
        Zone(v ? meta.provinces[v].zone : zones.includes(z) ? z : "");
        City(v ? q.get("city") || "" : "");
        SearchText((q.get("q") || "").slice(0, 240));
        Kind(q.get("kind") || "");
        Industry(q.get("industry") || "");
        Stage(q.get("stage") || "");
        HasPoint(q.get("points") === "1");
        Research(
          ["address", "verified", "office"].includes(q.get("research") || "")
            ? q.get("research")!
            : "",
        );
        const order = q.get("sort") || "complete",
          school = q.get("origin") === "campus",
          local =
            q.get("origin") === "device" &&
            centerRef.current?.name === "我的位置";
        if (school) chooseOrigin(campusOrigin(meta.campus));
        const geo = (order === "near" || order === "far") && (school || local);
        Sort(
          geo
            ? order
            : ["city", "priority"].includes(order)
              ? order
              : "complete",
        );
        Radius(geo ? q.get("radius") || "" : "");
        Pg(
          Math.max(
            1,
            Math.min(
              Math.ceil(meta.count / pageSize),
              Math.trunc(Number(q.get("page"))) || 1,
            ),
          ),
        );
        if (
          q.has("research") ||
          q.has("kind") ||
          q.has("industry") ||
          q.has("stage") ||
          q.has("points")
        )
          Filters(true);
        if (!geo && q.get("origin") === "device")
          LocMessage("需要重新定位才能恢复距离排序。");
        pendingScroll.current = Number(history.state?.atlasY) || 0;
      }
      if (tabs.some((t) => t.id === base)) Tab(base);
      else if (["write", "guide", "story"].includes(base)) Tab("methods");
      else if(["points","sources","share"].includes(base))Tab("directory");
      else if(base==="company" && !history.state?.atlasBack)Tab("directory");
      RouteReady(true);
    };
    const remember = (e: MouseEvent) => {
      const a =
        e.target instanceof Element ? e.target.closest("a[href^='#']") : null;
      if (
        !a ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        e.button !== 0
      )
        return;
      history.replaceState({ ...history.state, atlasY: window.scrollY }, "");
    };
    try {
      if (localStorage.getItem("yuefang.origin.campus") === "1")
        setCenterState(campusOrigin(meta.campus));
    } catch {}
    follow();
    document.addEventListener("click", remember, true);
    window.addEventListener("hashchange", follow);
    refreshStatus();
    const session = () =>
      readJson<{ signedIn: boolean; accountKey?: string }>(
        "/api/field?view=session",
      )
        .then((d) => {
          Signed(d.signedIn);
          Account(d.accountKey || "");
          AuthReady(true);
        })
        .catch(() => AuthReady(false));
    session();
    const active = () => {
      if (!document.hidden) {
        refreshStatus();
        session();
      }
    };
    const interval = setInterval(active, 30000);
    window.addEventListener("focus", active);
    document.addEventListener("visibilitychange", active);
    return () => {
      document.removeEventListener("click", remember, true);
      window.removeEventListener("hashchange", follow);
      window.removeEventListener("focus", active);
      document.removeEventListener("visibilitychange", active);
      clearInterval(interval);
      clearTimeout(timer.current);
    };
  }, [meta, refreshStatus, chooseOrigin]);
  const directoryQuery = useMemo(() => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({
      province,
      zone: province ? "" : zone,
      city,
      q: search,
      kind,
      industry,
      stage,
      research,
      points: hasPoint ? "1" : "",
      sort: sort === "complete" ? "" : sort,
      origin: geographic
        ? center?.name === "北师香港浸会大学一期"
          ? "campus"
          : "device"
        : "",
      radius: geographic ? radius : "",
      page: page > 1 ? String(page) : "",
    }))
      if (v) q.set(k, v);
    return q.toString();
  }, [
    province,
    zone,
    city,
    search,
    kind,
    industry,
    stage,
    hasPoint,
    research,
    sort,
    geographic,
    center,
    radius,
    page,
  ]);
  useEffect(() => {
    if (
      !routeReady ||
      view !== "directory" ||
      !(location.hash === "" || /^#directory(?:\?|$)/.test(location.hash))
    )
      return;
    const hash = "#directory" + (directoryQuery ? "?" + directoryQuery : "");
    if (location.hash !== hash)
      history.replaceState({ ...history.state, atlasKnown: true }, "", hash);
  }, [routeReady, view, directoryQuery]);
  useEffect(() => {
    if (view !== "directory" || !index.data || pendingScroll.current === null)
      return;
    const y = pendingScroll.current;
    pendingScroll.current = null;
    const frame = requestAnimationFrame(() =>
      window.scrollTo({ top: y, behavior: "instant" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [view, index.data]);
  function close() {
    if (history.state?.atlasBack) {
      history.back();
      return;
    }
    const destination =
      tab === "directory"
        ? "directory" + (directoryQuery ? "?" + directoryQuery : "")
        : tab;
    history.replaceState(
      { ...history.state, atlasKnown: true, atlasBack: null },
      "",
      "#" + destination,
    );
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  function selectProvince(v: string) {
    Province(v);
    if (v) Zone(meta.provinces[v].zone);
    else Zone("");
    City("");
    Pg(1);
  }
  function selectZone(v: string) {
    Zone(v);
    Province("");
    City("");
    Pg(1);
  }
  function selectCity(v: string) {
    City(v);
    Pg(1);
  }
  function reset() {
    SearchText("");
    Province("");
    Zone("");
    Industry("");
    Radius("");
    City("");
    Kind("");
    Stage("");
    HasPoint(false);
    Research("");
    Sort("complete");
    LocMessage("");
    Pg(1);
  }
  function useNearby(c: Center, direction = "near") {
    chooseOrigin(c);
    Sort(direction);
    Pg(1);
    LocMessage("");
  }
  async function locate(direction = "near") {
    if (locating) return;
    Locating(true);
    LocMessage("");
    try {
      useNearby(await currentOrigin(), direction);
    } catch (e) {
      LocMessage((e as Error).message);
    } finally {
      Locating(false);
    }
  }
  const near = useMemo(() => {
    const d = new Map<string, { dist: number; index: number }>();
    if (!center || !pointMap) return d;
    for (const [id, pts] of Object.entries(pointMap)) {
      let best = Infinity,
        index = 0;
      pts.forEach((p, i) => {
        if (city && (city === "__unknown" ? !!p.city : p.city !== city)) return;
        const value = distance(center.coords, p);
        if (value < best) {
          best = value;
          index = i;
        }
      });
      if (best < Infinity) d.set(id, { dist: best, index });
    }
    return d;
  }, [center, pointMap, city]);
  const textIndex = useMemo(
    () =>
      new Map(
        catalog.map((c) => [
          c.id,
          norm(
            [
              c.n,
              c.short,
              c.ticker,
              ...(c.aliases || []),
              c.v,
              c.c,
              c.d,
              c.i,
              ...(c.branch || []),
              ...(c.also || []).map((a) => a.v + a.c),
              ...c.t,
            ]
              .filter(Boolean)
              .join(" "),
          ),
        ]),
      ),
    [catalog],
  );
  const filtered = useMemo(() => {
    const tokens = search
        .trim()
        .slice(0, 240)
        .split(/[\s，,、]+/u)
        .map(norm)
        .filter(Boolean),
      now = Date.now();
    const list = catalog.filter((c) => {
      if (
        (province && c.v !== province) ||
        (zone && meta.provinces[c.v]?.zone !== zone) ||
        (city &&
          (city === "__unknown"
            ? !!c.c
            : c.c !== city && !c.branch?.includes(city))) ||
        (industry && c.i !== industry) ||
        (kind && !c.t.includes(kind)) ||
        (research === "address" && !c.ad && c.a !== "门牌已核对") ||
        (research === "office" && !siteAddressType(c.addrKind)) ||
        (research === "verified" && !c.e) ||
        (hasPoint &&
          (!c.p ||
            (province && c.pointScopes && !c.pointScopes.includes(province))))
      )
        return false;
      const hay = textIndex.get(c.id) || "";
      if (
        !tokens.every(
          (t) =>
            hay.includes(t) ||
            (t === "pcb" && /印制电路|印刷电路|线路板/.test(hay)) ||
            (t.endsWith("市") && t.slice(0, -1) === c.c) ||
            (t.endsWith("省") && t.slice(0, -1) === c.v),
        )
      )
        return false;
      if (
        geographic &&
        (!near.has(c.id) || (radius && near.get(c.id)!.dist > Number(radius)))
      )
        return false;
      if (stage) {
        if (!stateReady) return false;
        const r = statusSet.get(c.id);
        if (
          (stage === "planned" && !((r?.reserved || 0) > now)) ||
          (stage === "visited" && !r?.visits) ||
          (stage === "delivered" && !r?.deliveries) ||
          (stage === "pilot" && !r?.pilots) ||
          (stage === "open" && ((r?.reserved || 0) > now || r?.visits))
        )
          return false;
      }
      return true;
    });
    if (geographic) {
      const direction = sort === "far" ? -1 : 1;
      list.sort(
        (a, b) => direction * (near.get(a.id)!.dist - near.get(b.id)!.dist),
      );
    } else if (sort === "priority") {
      list.sort(
        (a, b) =>
          (b.rank || 0) - (a.rank || 0) || a.n.localeCompare(b.n, "zh-CN"),
      );
    } else if (sort === "city") {
      list.sort(
        (a, b) =>
          a.v.localeCompare(b.v, "zh-CN") ||
          (a.c || "龥").localeCompare(b.c || "龥", "zh-CN") ||
          a.n.localeCompare(b.n, "zh-CN"),
      );
    } else if (sort === "complete" && !province && !city) {
      const groups = new Map<string, Company[]>();
      for (const r of list) {
        const group = groups.get(r.v);
        if (group) group.push(r);
        else groups.set(r.v, [r]);
      }
      let active = meta.provinceOrder
        .map((p) => groups.get(p))
        .filter((g): g is Company[] => !!g);
      const mixed: Company[] = [];
      for (let i = 0; active.length; i++) {
        const next: Company[][] = [];
        for (const group of active) {
          mixed.push(group[i]);
          if (group.length > i + 1) next.push(group);
        }
        active = next;
      }
      return mixed;
    }
    return list;
  }, [
    catalog,
    textIndex,
    search,
    city,
    kind,
    hasPoint,
    research,
    stage,
    sort,
    near,
    statusSet,
    stateReady,
    meta,
    province,
    zone,
    industry,
    geographic,
    radius,
  ]);
  const resultCount = plainDefault ? meta.count : filtered.length;
  const pages = Math.max(1, Math.ceil(resultCount / pageSize)),
    actualPage = Math.min(page, pages);
  const nextPage = (p: number) => {
    Pg(p);
    listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const activeFilter = !!(
    province ||
    zone ||
    industry ||
    radius ||
    city ||
    kind ||
    stage ||
    search ||
    hasPoint ||
    research ||
    sort !== "complete"
  );
  const top = filtered[0],
    teamCount = [...statusSet.values()].filter(
      (x) => x.visits || x.reserved > Date.now(),
    ).length;
  async function shareFilters() {
    const q = new URLSearchParams(directoryQuery);
    q.delete("page");
    if (q.get("origin") === "device") {
      q.delete("origin");
      q.delete("sort");
      q.delete("radius");
    }
    try {
      await copyText(location.origin + "/#directory" + (q.size ? "?" + q : ""));
      notify(
        geographic
          ? "已复制地区与名录条件，个人定位仅保留在本机"
          : "名录筛选链接已复制",
      );
    } catch (e) {
      notify((e as Error).message);
    }
  }
  function openFilters() {
    Filters((n) => !n);
  }
  return (
    <>
      <div className="field-surface" hidden={view==="points"||fromMap}>
        {tab === "directory" ? (
          <>
            <section className={"masthead " + (mapOpen ? "mapOn" : "")}>
              <div className="mastCopy">
                <h1>企业名录</h1>
                <p>按地区找客户，出发前看看谁去过，回来接着跟进。</p>
                <div className="metrics">
                  <div>
                    <strong>{formatNumber(meta.count)}</strong>
                    <span>家企业线索</span>
                  </div>
                  <div>
                    <strong>{meta.provinceOrder.filter(name=>name!=="地区待核实").length}</strong>
                    <span>个省级地区</span>
                  </div>
                  <div>
                    <strong>{fmt(meta.located)}</strong>
                    <span>家有地图点位</span>
                  </div>
                </div>
                <button
                  className="mobileMapBtn"
                  onClick={() => MapOpen(!mapOpen)}
                  aria-expanded={mapOpen}
                >
                  <MapPin size={14} />
                  {mapOpen ? "收起地区索引" : "按地区浏览"}
                </button>
              </div>
              <aside
                className={
                  "mapBox " + (province === "广东" ? "" : "nationalBox")
                }
              >
                {province === "广东" ? (
                  <>
                    <ProvinceMap meta={meta} city={city} select={selectCity} />
                    <div className="mapFoot">
                      <button
                        className="textBtn"
                        onClick={() => selectProvince("")}
                      >
                        返回全国
                      </button>
                      <span>
                        {city && city !== "__unknown"
                          ? city + " · " + fmt(meta.cities[city] || 0) + " 家"
                          : "广东 · 点击地市筛选"}
                      </span>
                      <a
                        href="https://www.openstreetmap.org/copyright"
                        target="_blank"
                        rel="noreferrer"
                      >
                        © OpenStreetMap
                      </a>
                    </div>
                  </>
                ) : (
                  <RegionIndex
                    meta={meta}
                    zone={zone}
                    province={province}
                    selectZone={selectZone}
                    selectProvince={selectProvince}
                    selectCity={selectCity}
                  />
                )}
              </aside>
            </section>
            <section className="directory">
              <div className="dirHeading" ref={listTop}>
                <div>
                  <Compass size={20} />
                  <h2>筛选企业</h2>
                </div>
                <div className="dirControls">
                  <a href="#points" className="btn mapBtn">
                    <MapPin size={15} />
                    点位地图
                  </a>
                  <button
                    className="btn nearbyBtn"
                    disabled={locating}
                    onClick={() => locate()}
                  >
                    <LocateFixed size={16} />
                    {locating ? "定位中…" : "离我最近"}
                  </button>
                </div>
              </div>
              <div className="searchBar">
                <div className="searchBox">
                  <Search size={18} />
                  <input
                    aria-label="搜索企业"
                    value={search}
                    onChange={(e) => {
                      SearchText(e.target.value);
                      Pg(1);
                    }}
                    maxLength={240}
                    placeholder="企业、股票代码或多个关键词"
                  />
                  {search && (
                    <button
                      className="clear"
                      onClick={() => {
                        SearchText("");
                        Pg(1);
                      }}
                      aria-label="清空搜索"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
                <select
                  aria-label="省份"
                  value={province}
                  onChange={(e) => selectProvince(e.target.value)}
                >
                  <option value="">
                    {zone ? zone + " · 全部省份" : "全国 · 全部省份"}
                  </option>
                  {zones.map((z) => (
                    <optgroup key={z} label={z}>
                      {Object.entries(meta.provinces)
                        .filter(([, p]) => p.zone === z)
                        .map(([v, p]) => (
                          <option key={v} value={v}>
                            {v} · {fmt(p.count)}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
                <select
                  aria-label="地市"
                  value={city}
                  disabled={!province}
                  onChange={(e) => selectCity(e.target.value)}
                >
                  <option value="">{province ? "全部地市" : "先选省份"}</option>
                  {Object.entries(provinceInfo?.cities || {}).map(([v, n]) => (
                    <option key={v} value={v}>
                      {v} · {fmt(n)}
                    </option>
                  ))}
                  {!!provinceInfo?.unknown && (
                    <option value="__unknown">
                      地市待核 · {fmt(provinceInfo.unknown)}
                    </option>
                  )}
                </select>
                <button
                  className={"btn filterBtn " + (filters ? "selected" : "")}
                  onClick={openFilters}
                  aria-expanded={filters}
                >
                  <SlidersHorizontal size={16} />
                  筛选
                  {kind || stage || hasPoint || industry || radius || research
                    ? " · 已选"
                    : ""}
                </button>
              </div>
              {filters && (
                <div className="filterRow">
                  <label>
                    线索来源
                    <select
                      value={kind}
                      onChange={(e) => {
                        Kind(e.target.value);
                        Pg(1);
                      }}
                    >
                      <option value="">全部来源</option>
                      {allKinds.map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    走访情况
                    <select
                      value={stage}
                      onChange={(e) => {
                        Stage(e.target.value);
                        Pg(1);
                      }}
                    >
                      <option value="">全部状态</option>
                      <option value="open">暂无登记</option>
                      <option value="planned">有人计划</option>
                      <option value="visited">已有走访</option>
                      <option value="pilot">已登记试点</option>
                      <option value="delivered">已登记项目交付</option>
                    </select>
                  </label>
                  {Object.keys(meta.industries).length > 0 && (
                    <label>
                      来源所列行业
                      <select
                        aria-label="行业"
                        value={industry}
                        onChange={(e) => {
                          Industry(e.target.value);
                          Pg(1);
                        }}
                      >
                        <option value="">全部行业</option>
                        {Object.keys(meta.industries).map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    企业资料
                    <select
                      aria-label="企业资料"
                      value={research}
                      onChange={(e) => {
                        Research(e.target.value);
                        Pg(1);
                      }}
                    >
                      <option value="">全部资料</option>
                      <option value="office">有办公、厂区或企业联系地址</option>
                      <option value="address">有披露地址或核对门牌</option>
                      <option value="verified">有补充核验资料</option>
                    </select>
                  </label>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={hasPoint}
                      onChange={(e) => {
                        HasPoint(e.target.checked);
                        Pg(1);
                      }}
                    />
                    仅看有企业点位
                  </label>
                  <button
                    className="textBtn"
                    onClick={() =>
                      useNearby({
                        coords: [meta.campus[0], meta.campus[1]],
                        name: "北师香港浸会大学一期",
                        city: "珠海",
                      })
                    }
                  >
                    从北师香港浸会大学一期出发
                  </button>
                  <button className="textBtn" onClick={shareFilters}>
                    复制筛选链接
                  </button>
                  <button className="textBtn" onClick={reset}>
                    重置筛选
                  </button>
                </div>
              )}
              {(locMessage || geographic || pointError) && (
                <div className="locationNote">
                  <LocateFixed size={17} />
                  <div>
                    {locMessage ||
                      pointError ||
                      (center &&
                        "参考位置为" +
                          center.name +
                          (center.accuracy
                            ? "，设备报告精度约 " +
                              Math.round(center.accuracy) +
                              " 米"
                            : "") +
                          "。仅比较已收录企业点位的直线距离。")}
                    {geographic && top && near.get(top.id) && (
                      <b>
                        {sort === "far" ? "当前结果最远　" : "当前结果最近　"}
                        <a href={"#company/" + top.id}>
                          {top.n} · {km(near.get(top.id)!.dist)}
                        </a>
                      </b>
                    )}
                    {geographic && (
                      <label className="radiusPicker">
                        搜索半径{" "}
                        <select
                          aria-label="搜索半径"
                          value={radius}
                          onChange={(e) => {
                            Radius(e.target.value);
                            Pg(1);
                          }}
                        >
                          <option value="">不限距离</option>
                          {[5, 20, 50, 100].map((n) => (
                            <option key={n} value={n}>
                              {n} 公里内
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <div>
                      {pointError ? (
                        <button className="textBtn" onClick={pointData.retry}>
                          重新加载点位
                        </button>
                      ) : (
                        <button
                          className="textBtn"
                          onClick={() =>
                            useNearby({
                              coords: [meta.campus[0], meta.campus[1]],
                              name: "北师香港浸会大学一期",
                              city: "珠海",
                            })
                          }
                        >
                          以北师香港浸会大学一期为参考
                        </button>
                      )}
                      {geographic && (
                        <button
                          className="textBtn"
                          onClick={() => {
                            Sort("complete");
                            Radius("");
                            Pg(1);
                          }}
                        >
                          退出距离排序
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <div className="listMeta">
                <span>
                  {catalog.length
                    ? fmt(resultCount) + " 家企业"
                    : "正在读取企业…"}
                  {activeFilter && (
                    <button className="textBtn" onClick={reset}>
                      清除条件
                    </button>
                  )}
                </span>
                <select
                  aria-label="排序"
                  value={sort}
                  onChange={(e) => {
                    if (["near", "far"].includes(e.target.value)) {
                      if (center) useNearby(center, e.target.value);
                      else locate(e.target.value);
                    } else {
                      Sort(e.target.value);
                      Radius("");
                    }
                    Pg(1);
                  }}
                >
                  <option value="complete">综合排序</option>
                  <option value="priority">走访优先级</option>
                  <option value="city">地市顺序</option>
                  <option value="near">直线距离从近到远</option>
                  <option value="far">直线距离从远到近</option>
                </select>
              </div>
              {statusError && (
                <p className="error">
                  协作状态暂时不可用。
                  <button className="textBtn" onClick={refreshStatus}>
                    重新读取
                  </button>
                </p>
              )}
              <div className="listHeader">
                <span>企业名称 / 来源</span>
                <span>所在地</span>
                <span>走访情况</span>
                <span>地点信息</span>
              </div>
              {sort === "priority" && (
                <p className="sub sortBasis">
                  按原始走访评级、公开项目信号与地址资料排列。可在「我的走访」自行标记重点。
                </p>
              )}
              {catError ? (
                <Empty title="企业名录读取失败">
                  <button className="textBtn" onClick={loadCompanies}>
                    重新加载
                  </button>
                </Empty>
              ) : !catalog.length ? (
                <div className="empty">正在加载公开名录…</div>
              ) : filtered.length === 0 ? (
                <Empty
                  title={
                    geographic && !pointMap
                      ? "正在读取企业点位"
                      : "未找到符合条件的企业"
                  }
                >
                  <button
                    className="textBtn"
                    onClick={() => {
                      if (geographic && center) {
                        reset();
                        useNearby(center);
                      } else reset();
                    }}
                  >
                    {geographic ? "查看全国附近企业" : "查看所有企业"}
                  </button>
                </Empty>
              ) : (
                filtered
                  .slice((actualPage - 1) * pageSize, actualPage * pageSize)
                  .map((c) => (
                    <a
                      key={c.id}
                      href={"#company/" + c.id}
                      className="companyRow"
                    >
                      <div className="companyIdentity">
                        <span className={"buildingIcon " + (c.p ? "has" : "")}>
                          <Building2 size={19} />
                        </span>
                        <div>
                          <h3>{c.n}</h3>
                          <small>{categories(c)}</small>
                        </div>
                      </div>
                      <span className="cityCell">
                        {[c.v, c.c !== c.v && c.c].filter(Boolean).join(" · ")}
                        <small>
                          {c.d ||
                            c.branch?.join(" / ") ||
                            (!c.c ? "地市待核" : "")}
                        </small>
                      </span>
                      <span className="statusCell">
                        <Tag ready={stateReady} status={statusSet.get(c.id)} />
                      </span>
                      <span className="pointCell">
                        {geographic && near.has(c.id) ? (
                          <>
                            <LocateFixed size={14} />
                            {km(near.get(c.id)!.dist)}
                          </>
                        ) : c.p &&
                          (!province ||
                            !c.pointScopes ||
                            c.pointScopes.includes(province)) ? (
                          <>
                            <MapPin size={14} />
                            有点位
                          </>
                        ) : c.ad ? (
                          c.addrKind
                            ?.replace("披露地址（用途待核）", "用途待核")
                            .replace("企业联系地址", "联系地址") || "有披露地址"
                        ) : c.a === "门牌已核对" ? (
                          "有核对门牌"
                        ) : c.a === "仅注册地址" ? (
                          "仅注册地址"
                        ) : c.a === "仅通信地址" ? (
                          "仅通信地址"
                        ) : (
                          "门牌待核"
                        )}
                        <ChevronRight className="arrow" size={14} />
                      </span>
                    </a>
                  ))
              )}
              {filtered.length > 0 && (
                <div className="pager">
                  <span>
                    第 {actualPage} / {fmt(pages)} 页
                  </span>
                  <button
                    className="btn"
                    aria-label="上一页"
                    disabled={actualPage <= 1}
                    onClick={() => nextPage(actualPage - 1)}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    className="btn"
                    aria-label="下一页"
                    disabled={actualPage >= pages}
                    onClick={() => nextPage(actualPage + 1)}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </section>
          </>
        ) : tab === "trip" ? (
          <TripPage
            tools={trip}
            meta={meta}
            origin={center}
            setOrigin={chooseOrigin}
            notify={notify}
            statuses={statusSet}
            statusReady={stateReady}
          />
        ) : tab === "methods" ? (
          <Library signed={signed} rev={revision} notes={reading} />
        ) : (
          <MinePage
            key={account}
            signed={signed}
            tools={trip}
            names={names}
            rev={revision}
            meta={meta}
            editor={
              view === "mine"
                ? id === "new"
                  ? "new"
                  : id === "client"
                    ? focus || ""
                    : ""
                : ""
            }
          />
        )}
      </div>
      {tab==="directory" && <div className="field-sources"><a href="#sources"><Database size={14}/>数据来源与收录口径</a><a href="#share">分享企业名录</a></div>}
      {view === "company" && selected && (
        <CompanyPanel
          key={selected.id + "|" + account}
          c={selected}
          meta={meta}
          signed={signed}
          preferredPoint={
            new URLSearchParams(route.split("?")[1] || "").get("point") || ""
          }
          archive={archive}
          infoError={bundle.error}
          retryInfo={bundle.retry}
          points={archive?.locations || []}
          origin={center}
          setOrigin={chooseOrigin}
          tools={trip}
          nearest={
            center && archive?.locations?.length
              ? archive.locations
                  .map((p, i) => ({
                    dist: distance(center.coords, p),
                    index: i,
                  }))
                  .sort((a, b) => a.dist - b.dist)[0]
              : undefined
          }
          close={close}
          updated={changed}
          notify={notify}
          write={() => {
            location.hash = "methods";
          }}
          focus={focus || ""}
        />
      )}
      {view === "company" &&
        !selected &&
        (!!bundle.data || bundle.error || !deepId || !provinceCode(deepId)) && (
          <Dialog
            title={bundle.error ? "企业档案读取失败" : "未找到这家企业"}
            close={close}
          >
            <div className="articleBody">
              {bundle.error && (
                <button className="btn" onClick={bundle.retry}>
                  重试加载
                </button>
              )}
              <a href="#directory" className="btn">
                返回名录
              </a>
            </div>
          </Dialog>
        )}
      {(view === "points" || fromMap) && (
        <PointMap
          suspended={fromMap}
          meta={meta}
          companies={names}
          points={pointMap}
          province={mapProvince}
          selectProvince={MapArea}
          initialCity={city === "__unknown" ? "" : city}
          center={center?.coords || null}
          error={pointError}
          retry={() => {
            pointData.retry();
            index.retry();
          }}
        />
      )}
      {view === "guide" && (
        <GuidePanel id={id || ""} close={close} notes={reading} />
      )}
      {view === "story" && (
        <StoryPanel key={id} id={id || ""} close={close} changed={changed} />
      )}
      {view === "write" && (
        <WritePanel
          signed={signed}
          company={selected}
          close={close}
          published={(id) => {
            changed();
            notify("经验已公开发表");
            location.hash = "story/" + id;
          }}
        />
      )}
      {view === "share" && (
        <Dialog title="分享企业名录" close={close}>
          <div className="articleBody"><p>复制当前地区与筛选条件，打开链接就能看到同一份名单。</p><button className="btn primary" onClick={shareFilters}>复制名录链接</button></div>
        </Dialog>
      )}
      {view === "sources" && (
        <Dialog title="数据来源与收录口径" caption="全国公开名录" close={close}>
          <div className="articleBody">
            <p>
              本轮为 {fmt(meta.evidence.enriched)}{" "}
              家既有档案补充公开资料，其中有 {fmt(meta.evidence.websites)}{" "}
              家列出企业网站，{fmt(meta.evidence.sourceOffices)}{" "}
              家披露办公地址。原珠海储备中有 {meta.evidence.localReserve}{" "}
              家增加可核对的资料。
            </p>
            <p>
              截至 {meta.date}，共归集 {fmt(meta.rows)} 条来源记录，整理为{" "}
              {fmt(meta.count)} 家企业线索。覆盖 内地{" "}
              {meta.provinceOrder.filter(name=>name!=="地区待核实").length}{" "}
              个省级地区，已有明确地市的覆盖 {meta.cityCount}{" "}
              个地市或直辖市。其中 {fmt(meta.located)}{" "}
              家有企业地图点位。港澳台尚未纳入本批名单。绿色工厂和 5G
              工厂等来源保留历史批次，名单所列项目城市与工商注册地址可能不同。潜在需求须由企业确认。
            </p>
            <p>
              广东原有档案沿用原编号。全国来源按统一社会信用代码及同省全称核对合并，城市存疑的条目保留所在地待核说明。经公开资料确认属于同一主体的跨省、市地点共用走访档案，可在两地检索。各地区分别计入关联企业，全国总数逐家去重。其他独立法人分别保留。地图地点沿用原图标注名，登记主体可通过企查查全称搜索核验。
            </p>
            <p>
              公开计划有效 7
              天。同一家企业同一时间只保留一个计划。协作区展示成员自行登记的情况，当前有{" "}
              {stateReady ? fmt(teamCount) : "待获取"}{" "}
              家企业留有登记。距离在本机按企业点位计算。点击导航时，所选起点和终点会交给对应的地图服务。
            </p>
            <p>
              广东地市分布图使用简化海岸线。全国点位视图支持选开街道底图。地图点和市界的
              OSM 部分由 OpenStreetMap 贡献者提供，采用 ODbL 1.0。
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
              >
                地图署名及许可
              </a>{" "}
              ·{" "}
              <a
                href="https://osmdata.openstreetmap.de/data/land-polygons.html"
                target="_blank"
                rel="noreferrer"
              >
                海岸线资料
              </a>{" "}
              ·{" "}
              <a href="/atlas/osm-data.json" download>
                下载广东开放地图数据
              </a>
            </p>
            {meta.openMapDownload && (
              <p>
                <a className="textBtn" href={meta.openMapDownload} target="_blank" rel="noreferrer">
                  查看 Geofabrik 中国开放地图数据
                </a>
              </p>
            )}
            <ul className="sourcesList">
              {meta.sources.map((s) => (
                <li key={s.id}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.title} <ArrowUpRight size={12} />
                    </a>
                  ) : (
                    s.title
                  )}
                  <small>
                    {s.date} · {fmt(s.count || 0)} 条
                    {s.attachment && (
                      <>
                        　
                        <a href={s.attachment} target="_blank" rel="noreferrer">
                          原始附件
                        </a>
                      </>
                    )}
                  </small>
                </li>
              ))}
            </ul>
          </div>
        </Dialog>
      )}
      {toast &&
        createPortal(
          <div className="toast" role="status">
            <Check size={16} />
            {toast}
          </div>,
          document.querySelector<HTMLDialogElement>("dialog[open]") ||
            document.querySelector<HTMLElement>(".field-workspace") || document.body,
        )}
    </>
  );
}
