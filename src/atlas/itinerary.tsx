"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Route,
  MapPin,
  LocateFixed,
  Check,
  ArrowUp,
  ArrowDown,
  Trash2,
  Clipboard,
} from "lucide-react";
import type {
  Archive,
  Company,
  Mine,
  Origin,
  Point,
  PrivateClient,
  Status,
  Stop,
  Summary,
  Trip,
} from "@/lib/atlas/types";
import {
  campusOrigin,
  companyLink,
  copyText,
  currentOrigin,
  distance,
  externalMaps,
  km,
  readJson,
  usableAddress,
} from "@/lib/atlas/helpers";
import {
  checkedStops,
  emptyTrip,
  MAX_STOPS,
  validPrivateId,
} from "@/lib/atlas/itinerary";
import {fieldFetch} from "@/lib/atlas/client";
import { useEntries } from "./catalog";
import { Tag } from "./common";

const guestKey = "yuefang.guest.itinerary.v1";
function guestTrip(): Trip {
  const text = localStorage.getItem(guestKey);
  if (!text) return emptyTrip;
  const parsed = JSON.parse(text),
    stops = checkedStops(parsed.stops);
  if (!stops || !Number.isSafeInteger(parsed.revision))
    throw new Error("本机行程暂时无法读取。");
  return { revision: parsed.revision, stops };
}
export function useTrip(
  account: string,
  ready: boolean,
  notify: (text: string) => void,
) {
  const [result, Result] = useState<{ account: string; trip: Trip } | null>(
      null,
    ),
    [busy, Busy] = useState(false),
    [error, ErrorText] = useState(""),
    [guestCount, GuestCount] = useState(0);
  const writing = useRef(false),
    owner = useRef(account),
    ticket = useRef(0);
  owner.current = account;
  const reload = useCallback(async () => {
    if (!ready) return;
    const serial = ++ticket.current;
    try {
      const trip = account
        ? await readJson<Trip>("/api/field?view=trip")
        : guestTrip();
      if (owner.current !== account || serial !== ticket.current) return;
      Result({ account, trip });
      ErrorText("");
      try {
        GuestCount(account ? guestTrip().stops.length : 0);
      } catch {
        GuestCount(0);
      }
    } catch {
      if (serial === ticket.current) ErrorText("无法读取行程，请重试。");
    }
  }, [account, ready]);
  useEffect(() => {
    reload();
    const focus = () => {
      if (!writing.current) reload();
    };
    const storage = (e: StorageEvent) => {
      if (e.key === guestKey) focus();
    };
    window.addEventListener("storage", storage);
    window.addEventListener("focus", focus);
    return () => {
      ticket.current++;
      window.removeEventListener("storage", storage);
      window.removeEventListener("focus", focus);
    };
  }, [reload]);
  const trip = result?.account === account ? result.trip : null;
  const run = async (change: (stops: Stop[]) => Stop[], message?: string) => {
    if (!ready || !trip || writing.current) return false;
    writing.current = true;
    Busy(true);
    ErrorText("");
    ticket.current++;
    try {
      let saved: Trip;
      if (account) {
        const stops = change(trip.stops);
        if (stops.length > MAX_STOPS)
          throw new Error("每份行程可安排最多 " + MAX_STOPS + " 站。");
        const res = await fieldFetch("/api/field", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "saveTrip",
            revision: trip.revision,
            stops,
          }),
        });
        const body = (await res.json()) as Trip & { error?: string };
        if (!res.ok) {
          if (res.status === 409) await reload();
          throw new Error(body.error || "行程未保存，请重试。");
        }
        saved = body;
      } else {
        const persist = () => {
          const current = guestTrip(),
            stops = change(current.stops);
          if (stops.length > MAX_STOPS)
            throw new Error("每份行程可安排最多 " + MAX_STOPS + " 站。");
          const next = { revision: current.revision + 1, stops };
          localStorage.setItem(guestKey, JSON.stringify(next));
          return next;
        };
        saved = navigator.locks
          ? await navigator.locks.request(guestKey, persist)
          : persist();
      }
      if (owner.current === account) {
        Result({ account, trip: saved });
        if (message) notify(message);
      }
      return true;
    } catch (e) {
      const msg = (e as Error).message || "保存失败，请重试。";
      if (owner.current === account) {
        ErrorText(msg);
        notify(msg);
      }
      return false;
    } finally {
      writing.current = false;
      Busy(false);
    }
  };
  const add = (id: string, point?: string) =>
    run((list) => {
      const found = list.find((s) => s.id === id);
      if (found)
        return list.map((s) =>
          s.id === id ? { ...s, point: point || s.point } : s,
        );
      return [...list, { id, done: false, ...(point ? { point } : {}) }];
    }, "已加入走访行程");
  async function merge() {
    try {
      const device = guestTrip();
      if (
        await run(
          (list) => [
            ...list,
            ...device.stops.filter((s) => !list.some((a) => a.id === s.id)),
          ],
          "本机站点已合入账号行程",
        )
      ) {
        if (guestTrip().revision === device.revision)
          localStorage.removeItem(guestKey);
        GuestCount(guestTrip().stops.length);
      }
    } catch {
      ErrorText("暂时无法读取本机行程。");
    }
  }
  return {
    trip,
    account,
    busy,
    error,
    guestCount,
    ready: !!trip && ready && !busy,
    reload,
    run,
    add,
    merge,
  };
}
export type TripTools = ReturnType<typeof useTrip>;
export function TripButton({
  tools,
  id,
  point,
}: {
  tools: TripTools;
  id: string;
  point?: string;
}) {
  const stop = tools.trip?.stops.find((s) => s.id === id);
  if (stop && (!point || stop.point === point))
    return (
      <a className="btn soft" href="#trip">
        <Route size={16} />
        查看行程
      </a>
    );
  return (
    <button
      type="button"
      className="btn soft"
      disabled={!tools.ready}
      onClick={() => tools.add(id, point)}
    >
      <Route size={16} />
      {stop ? "改用此点位" : "加入行程"}
    </button>
  );
}
type Place = {
  stop: Stop;
  company: Pick<Company, "n" | "v" | "c">;
  point?: Point;
  address?: string;
  quality?: string;
  pending?: boolean;
  missing?: boolean;
};
function ordered(list: Place[], start: Origin) {
  const located = list.filter((r) => !r.stop.done && r.point),
    result: Stop[] = [];
  let here = start.coords;
  while (located.length) {
    let best = 0;
    for (let i = 1; i < located.length; i++)
      if (
        distance(here, located[i].point!) < distance(here, located[best].point!)
      )
        best = i;
    const next = located.splice(best, 1)[0];
    result.push(next.stop);
    here = [next.point!.x, next.point!.y];
  }
  return [
    ...result,
    ...list.filter((r) => !r.stop.done && !r.point).map((r) => r.stop),
    ...list.filter((r) => r.stop.done).map((r) => r.stop),
  ];
}
function place(
  stop: Stop,
  record?: Archive,
  custom?: PrivateClient,
  loading = false,
): Place {
  if (custom)
    return {
      stop,
      company: { n: custom.name, c: custom.city, v: custom.province },
      address: custom.address,
      quality: "自填地址 · 出发前确认",
    };
  if (!record)
    return {
      stop,
      company: { n: loading ? "正在读取企业…" : "档案暂未找到", v: "", c: "" },
      pending: loading,
      missing: !loading,
    };
  const point = stop.point
    ? record.locations?.find((p) => p.url === stop.point)
    : record.locations?.[0];
  return {
    stop,
    company: record.card,
    point,
    address: point
      ? point.address
      : usableAddress(record) || record.addresses?.[0]?.value || record.address,
    quality: point
      ? point.label
      : stop.point
        ? "原选点位待重新核对"
        : record.addresses?.[0]?.type || record.quality || "门牌待核",
  };
}
export function TripPage({
  tools,
  meta,
  origin,
  setOrigin,
  notify,
  statuses,
  statusReady,
}: {
  tools: TripTools;
  meta: Summary;
  origin: Origin | null;
  setOrigin: (o: Origin) => void;
  notify: (s: string) => void;
  statuses: Map<string, Status>;
  statusReady: boolean;
}) {
  const stops = tools.trip?.stops || [];
  const entries = useEntries(stops.map((s) => s.id));
  const [my, My] = useState<{ owner: string; clients: PrivateClient[] } | null>(
      null,
    ),
    [mineError, MineError] = useState(""),
    [attempt, Retry] = useState(0),
    [finding, Finding] = useState(false),
    [locError, LocError] = useState(""),
    [removing, Remove] = useState("");
  const needsPrivate = stops.some((s) => validPrivateId(s.id));
  useEffect(() => {
    let active = true;
    if (needsPrivate && tools.account)
      readJson<Mine>("/api/field?view=mine")
        .then((v) => {
          if (active) {
            My({ owner: tools.account, clients: v.clients });
            MineError("");
          }
        })
        .catch(() => {
          if (active) MineError("私人客户资料暂未读取。");
        });
    return () => {
      active = false;
    };
  }, [needsPrivate, tools.account, attempt]);
  const positions = useMemo(
    () =>
      stops.map((s) =>
        place(
          s,
          entries.data?.[s.id],
          my?.owner === tools.account
            ? my.clients.find((r) => r.id === s.id)
            : undefined,
          validPrivateId(s.id) ? my?.owner !== tools.account : !entries.data,
        ),
      ),
    [stops, entries.data, my, tools.account],
  );
  const done = stops.filter((s) => s.done).length;
  function move(id: string, change: number) {
    tools.run((list) => {
      const i = list.findIndex((s) => s.id === id),
        dest = i + change;
      if (i < 0 || dest < 0 || dest >= list.length) return list;
      const n = list.slice();
      [n[dest], n[i]] = [n[i], n[dest]];
      return n;
    });
  }
  async function device() {
    Finding(true);
    LocError("");
    try {
      setOrigin(await currentOrigin());
    } catch (e) {
      LocError((e as Error).message);
    } finally {
      Finding(false);
    }
  }
  async function copy() {
    const lines = [
      "走访行程",
      ...(origin ? ["出发点　" + origin.name] : []),
      ...positions.map(
        (r, i) =>
          i +
          1 +
          ". " +
          r.company.n +
          (r.stop.done ? "（已完成）" : "") +
          "\n" +
          (r.address ||
            [r.company.v, r.company.c].filter(Boolean).join(" · ") ||
            "地址待核") +
          " · " +
          (r.quality || "待核"),
      ),
    ];
    try {
      await copyText(lines.join("\n"));
      notify("行程已复制");
    } catch (e) {
      notify((e as Error).message);
    }
  }
  return (
    <div className="altPage tripPage">
      <header className="altTitle">
        <div>
          <div className="overline">
            <Route size={16} />
            {tools.account ? "账号私有行程" : "本机行程"}
          </div>
          <h1>走访行程</h1>
          <p>
            {tools.account
              ? "同一账号可在手机和电脑接着用。"
              : "加入同一天想去的企业，行程保存在这个浏览器。"}
          </p>
        </div>
        {stops.length > 0 && (
          <span className="tripMetric">
            <b>{stops.length - done}</b> 待走访{" "}
            <span> / {stops.length} 站</span>
          </span>
        )}
      </header>
      {!!tools.guestCount && (
        <p className="locationNote">
          这个浏览器另有 {tools.guestCount} 个未登录时保存的站点。{" "}
          <button
            className="textBtn"
            disabled={!tools.ready}
            onClick={tools.merge}
          >
            合入我的行程
          </button>
        </p>
      )}
      {tools.error && (
        <p role="alert" className="error">
          {tools.error}{" "}
          <button className="textBtn" onClick={tools.reload}>
            重试
          </button>
        </p>
      )}
      {!tools.trip ? (
        <p className="sub">正在读取行程…</p>
      ) : !stops.length ? (
        <section className="welcome">
          <Route size={28} />
          <h2>今天想去哪些企业？</h2>
          <p>
            打开企业档案，点「加入行程」。可以先选几家，再排顺序、逐站导航。
          </p>
          <a href="#directory" className="btn primary">
            去选企业
          </a>
        </section>
      ) : (
        <>
          <section className="tripOrigin">
            <div>
              <small>出发点</small>
              <h2>{origin?.name || "选择出发点"}</h2>
            </div>
            <div className="actions">
              <button className="btn" disabled={finding} onClick={device}>
                <LocateFixed size={15} />
                {finding ? "定位中…" : "我的位置"}
              </button>
              <button
                className="btn"
                onClick={() => {
                  setOrigin(campusOrigin(meta.campus));
                  LocError("");
                }}
              >
                北师香港浸会大学一期
              </button>
            </div>
          </section>
          {locError && (
            <p className="error" role="alert">
              {locError}
            </p>
          )}
          <div className="tripToolbar">
            <button
              className="btn soft"
              disabled={
                !origin ||
                !tools.ready ||
                !entries.data ||
                positions.filter((p) => p.point && !p.stop.done).length < 2
              }
              onClick={() =>
                origin &&
                tools.run((latest) => {
                  if (JSON.stringify(latest) !== JSON.stringify(stops))
                    throw new Error("行程刚刚更新，请刷新后重新排站。");
                  return ordered(positions, origin);
                }, "已按已知点位排站，待核站点保留在后面")
              }
            >
              近点优先排站
            </button>
            <button
              className="btn"
              disabled={positions.some((p) => p.pending || p.missing)}
              onClick={copy}
            >
              <Clipboard size={15} />
              复制行程
            </button>
            <a className="textBtn" href="#directory">
              继续选企业
            </a>
          </div>
          <p className="sub">
            排站采用逐站直线距离。每段实际车程请在地图中查看。
          </p>
          {(entries.error || mineError) && (
            <p className="error">
              站点资料暂未全部载入。
              <button
                className="textBtn"
                onClick={() => {
                  entries.retry();
                  Retry((v) => v + 1);
                }}
              >
                重新载入
              </button>
            </p>
          )}
          <ol className="tripStops">
            {positions.map((r, i) => {
              const prev = positions[i - 1],
                start: Origin | null =
                  i === 0
                    ? origin
                    : prev?.point
                      ? {
                          coords: [prev.point.x, prev.point.y],
                          city: prev.point.city || prev.company.c,
                          name: prev.company.n,
                        }
                      : null;
              const links = externalMaps(r.company, r.point, r.address, start),
                id = r.stop.id;
              return (
                <li key={id} className={r.stop.done ? "isDone" : ""}>
                  <span className="stopNum">
                    {r.stop.done ? <Check size={16} /> : i + 1}
                  </span>
                  <div className="stopCard">
                    <div className="sectionTitle">
                      <a
                        href={
                          validPrivateId(id)
                            ? "#mine/client/" + id
                            : companyLink(id, r.stop.point)
                        }
                      >
                        <h3>{r.company.n}</h3>
                      </a>
                      {!validPrivateId(id) && !r.pending && !r.missing && (
                        <Tag status={statuses.get(id)} ready={statusReady} />
                      )}
                    </div>
                    <p>
                      <MapPin size={14} />
                      {[r.point?.city || r.company.c || r.company.v, r.quality]
                        .filter(Boolean)
                        .join(" · ")}
                      {r.address && "　" + r.address}
                    </p>
                    {r.point && start && (
                      <small>
                        从{start.name}出发 · 直线{" "}
                        {km(distance(start.coords, r.point))}
                      </small>
                    )}
                    {!r.pending && !r.missing && (
                      <div className="actions">
                        <a
                          className="btn soft"
                          target="_blank"
                          rel="noreferrer"
                          href={links.gaode}
                        >
                          {r.point ? "高德导航" : "高德查找"}
                        </a>
                        <a
                          className="btn"
                          target="_blank"
                          rel="noreferrer"
                          href={links.baidu}
                        >
                          {links.baiduRoute
                            ? "百度路线"
                            : r.point
                              ? "百度看点位"
                              : "百度查找"}
                        </a>
                      </div>
                    )}
                    <div className="stopActions">
                      <button
                        className="textBtn"
                        disabled={!tools.ready}
                        onClick={() =>
                          tools.run((list) =>
                            list.map((s) =>
                              s.id === id ? { ...s, done: !s.done } : s,
                            ),
                          )
                        }
                      >
                        {r.stop.done ? "恢复待走访" : "标记本站完成"}
                      </button>
                      <button
                        type="button"
                        aria-label={"上移第" + (i + 1) + "站"}
                        disabled={!tools.ready || !i}
                        onClick={() => move(id, -1)}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        aria-label={"下移第" + (i + 1) + "站"}
                        disabled={!tools.ready || i === stops.length - 1}
                        onClick={() => move(id, 1)}
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        aria-label={"移除第" + (i + 1) + "站"}
                        onClick={() => Remove(id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    {removing === id && (
                      <div className="confirmLine">
                        从本次行程移除？
                        <button
                          className="textBtn"
                          disabled={!tools.ready}
                          onClick={async () => {
                            if (
                              await tools.run((list) =>
                                list.filter((s) => s.id !== id),
                              )
                            )
                              Remove("");
                          }}
                        >
                          确认移除
                        </button>
                        <button className="textBtn" onClick={() => Remove("")}>
                          保留
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}
