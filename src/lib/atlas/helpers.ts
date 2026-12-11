import {fieldFetch} from "./client";
import gcoord from "gcoord";
import type { Company, Point, Origin, Details } from "./types";
export async function readJson<T>(url: string): Promise<T> {
  const response = await (url.startsWith("/api/field") ? fieldFetch(url) : fetch(url));
  if (!response.ok) throw new Error("暂时读取失败，请重试。");
  return response.json();
}
export async function mutate(data: Record<string, unknown>) {
  const response = await fieldFetch("/api/field", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = (await response.json()) as {
    ok?: boolean;
    inserted?: boolean;
    id?: string;
    error?: string;
  };
  if (!response.ok) throw new Error(result.error || "保存失败，请重试。");
  return result;
}
export const date = (time: number) =>
  new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Shanghai",
  }).format(time);
export const fmt = (value: number) => value.toLocaleString("zh-CN");
export function norm(v: string) {
  return v.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}
export function distance(origin: [number, number], p: Point) {
  const rad = Math.PI / 180,
    a =
      Math.sin(((p.y - origin[1]) * rad) / 2) ** 2 +
      Math.cos(origin[1] * rad) *
        Math.cos(p.y * rad) *
        Math.sin(((p.x - origin[0]) * rad) / 2) ** 2;
  return 12742.0176 * Math.asin(Math.sqrt(Math.min(1, a)));
}
export const km = (n: number) =>
  n < 1
    ? Math.round(n * 1000) + " 米"
    : (n < 100 ? n.toFixed(1) : Math.round(n)) + " 公里";
export function siteAddressType(v?: string) {
  return (
    !!v &&
    ["办公地址", "厂区地址", "经营地址", "生产基地", "企业联系地址"].includes(v)
  );
}
export function usableAddress(info?: Details | null) {
  const disclosed = (info?.addresses || []).find((a) =>
    siteAddressType(a.type),
  );
  return (
    disclosed?.value ||
    (info?.quality === "门牌已核对" ? info.address : undefined)
  );
}
export function companyLink(id: string, point?: string) {
  return (
    "#company/" + id + (point ? "?point=" + encodeURIComponent(point) : "")
  );
}
export function externalMaps(
  c: Pick<Company, "n" | "v" | "c">,
  p?: Point,
  address?: string,
  origin?: Origin | null,
) {
  const query = address || c.n,
    src = "webapp.guowen.atlas";
  const link = (base: string, params: Record<string, string>) =>
    base + "?" + new URLSearchParams(params);
  const explicitCity = address?.match(
    /^(?:(?:.{2,5}省|内蒙古自治区|广西壮族自治区|宁夏回族自治区|新疆维吾尔自治区|西藏自治区))?([㐀-鿿]{2,8}?(?:市|自治州))/u,
  )?.[1];
  const region = p?.city || explicitCity || c.c || c.v || "全国";
  const qcc = "https://www.qcc.com/web/search?key=" + encodeURIComponent(c.n);
  if (!p)
    return {
      gaode: link("https://uri.amap.com/search", {
        keyword: query,
        city: region,
        view: "list",
        src: "yuefang-field",
      }),
      baidu: link("https://api.map.baidu.com/place/search", {
        query,
        region,
        output: "html",
        src,
      }),
      qcc,
      baiduRoute: false,
    };
  // The route service consumes GCJ-02 endpoints. Distances and all stored points use WGS84.
  const amapPoint = (x: number, y: number, name: string) => {
    const pt = gcoord.transform<[number, number]>(
      [x, y],
      gcoord.WGS84,
      gcoord.GCJ02,
    );
    return [
      pt[0].toFixed(6),
      pt[1].toFixed(6),
      name.replaceAll(",", "，"),
    ].join(",");
  };
  const gaode = link("https://uri.amap.com/navigation", {
    ...(origin ? { from: amapPoint(...origin.coords, origin.name) } : {}),
    to: amapPoint(p.x, p.y, c.n),
    mode: "car",
    coordinate: "gaode",
    src: "yuefang-field",
    callnative: "1",
  });
  const named = (x: number, y: number, name: string) =>
    "latlng:" +
    y.toFixed(6) +
    "," +
    x.toFixed(6) +
    "|name:" +
    name.replaceAll("|", "｜");
  const baidu = origin
    ? link("https://api.map.baidu.com/direction", {
        origin: named(...origin.coords, origin.name),
        destination: named(p.x, p.y, c.n),
        origin_region: origin.city || "全国",
        destination_region: region,
        mode: "driving",
        coord_type: "wgs84",
        output: "html",
        src,
      })
    : link("https://api.map.baidu.com/marker", {
        location: p.y + "," + p.x,
        title: c.n,
        content: p.label,
        coord_type: "wgs84",
        output: "html",
        src,
      });
  return { gaode, baidu, qcc, baiduRoute: !!origin };
}
export function currentOrigin(): Promise<Origin> {
  return new Promise((resolve, reject) => {
    if (!window.isSecureContext || !navigator.geolocation) {
      reject(new Error("当前浏览器没有定位功能，可选学校作为起点。"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          coords: [pos.coords.longitude, pos.coords.latitude],
          name: "我的位置",
          accuracy: pos.coords.accuracy,
        }),
      (err) =>
        reject(
          new Error(
            err.code === 1
              ? "未取得定位权限。可在浏览器开启权限，或选学校作为起点。"
              : "暂未取得当前位置。请重试，或选学校作为起点。",
          ),
        ),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  });
}
export const campusOrigin = (coords: number[]): Origin => ({
  coords: [coords[0], coords[1]],
  name: "北师香港浸会大学一期",
  city: "珠海",
});
export async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return;
  } catch {}
  const e = document.createElement("textarea");
  e.value = value;
  e.style.position = "fixed";
  e.style.opacity = "0";
  (
    document.querySelector<HTMLDialogElement>("dialog[open]") || document.body
  ).appendChild(e);
  e.select();
  const ok = document.execCommand("copy");
  e.remove();
  if (!ok) throw new Error("请长按企业名称或地址复制。");
}

export function area(c: Company) {
  return [c.v, c.c !== c.v && c.c, c.d].filter(Boolean).join(" · ");
}
export const provinceCode = (id: string) =>
  id.startsWith("gd-") ? "44" : /^cn-(\d{2})-[a-f0-9]{16}$/.exec(id)?.[1] || "";
export function detailPath(c: Company) {
  return (
    "/atlas/national/detail-" +
    provinceCode(c.id) +
    "-" +
    c.id.split("-").at(-1)![0] +
    ".json"
  );
}
export function chinaToday() {
  return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
}
