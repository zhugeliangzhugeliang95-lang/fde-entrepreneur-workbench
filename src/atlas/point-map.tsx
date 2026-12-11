"use client";
import { useMemo, useRef, useState } from "react";
import { Crosshair, Minus, Plus, RotateCcw, ChevronRight } from "lucide-react";
import type { Company, Point, Summary } from "@/lib/atlas/types";
import { fmt, companyLink } from "@/lib/atlas/helpers";

type Box = { x: number; y: number; w: number; h: number };
type Marker = {
  id: string;
  n: string;
  city: string;
  x: number;
  y: number;
  p: Point;
};
const size = 2048;
const proj = (lon: number, lat: number) => [
  ((lon + 180) / 360) * size,
  ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * size,
];
const world: Box = { x: 1423, y: 636, w: 405, h: (405 * 530) / 714 };
function visibleTiles(box: Box) {
  const z = Math.max(
      1,
      Math.min(18, Math.round(Math.log2((size * 700) / (256 * box.w)))),
    ),
    span = size / 2 ** z;
  const tiles: { key: string; x: number; y: number; span: number }[] = [];
  for (
    let col = Math.floor(box.x / span);
    col <= Math.floor((box.x + box.w) / span);
    col++
  )
    for (
      let row = Math.floor(box.y / span);
      row <= Math.floor((box.y + box.h) / span);
      row++
    )
      tiles.push({
        key: [z, col, row].join("/"),
        x: col * span,
        y: row * span,
        span,
      });
  return tiles;
}
function scaleBox(
  b: Box,
  scale: number,
  cx = b.x + b.w / 2,
  cy = b.y + b.h / 2,
): Box {
  const w = Math.max(0.026, Math.min(world.w, b.w * scale)),
    h = (w * world.h) / world.w;
  return {
    x: Math.max(world.x, Math.min(world.x + world.w - w, cx - w / 2)),
    y: Math.max(world.y, Math.min(world.y + world.h - h, cy - h / 2)),
    w,
    h,
  };
}
export default function PointMap({
  suspended = false,
  meta,
  companies,
  points,
  province,
  selectProvince,
  initialCity,
  center,
  error,
  retry,
}: {
  suspended?: boolean;
  meta: Summary;
  companies: Map<string, Company>;
  points: Record<string, Point[]> | null;
  province: string;
  selectProvince: (value: string) => void;
  initialCity: string;
  center: [number, number] | null;
  error: string;
  retry: () => void;
}) {
  const [city, S] = useState(initialCity),
    [streets, Streets] = useState(false),
    [tileError, TileError] = useState(false),
    [camera, C] = useState<Box | null>(null),
    [picked, P] = useState<Marker[]>([]);
  const svg = useRef<SVGSVGElement>(null),
    drag = useRef<{ x: number; y: number; c: Box; moving: boolean } | null>(
      null,
    ),
    ignore = useRef(false);
  const markers = useMemo(() => {
    const rr: Marker[] = [];
    for (const [id, ps] of Object.entries(points || {})) {
      const company = companies.get(id);
      if (!ps.length || (province && (ps[0].v || company?.v) !== province))
        continue;
      for (const p of ps) {
        const area = p.city || company?.c || "";
        if (city && area !== city) continue;
        const [x, y] = proj(p.x, p.y);
        rr.push({
          id,
          n: p.n || company?.n || id,
          city: area || p.v || "",
          x,
          y,
          p,
        });
      }
    }
    return rr;
  }, [points, companies, city, province]);
  const fit = useMemo(() => {
    if ((!city && !province) || !markers.length) return world;
    let x = Infinity,
      X = -Infinity,
      y = Infinity,
      Y = -Infinity;
    for (const m of markers) {
      x = Math.min(x, m.x);
      X = Math.max(X, m.x);
      y = Math.min(y, m.y);
      Y = Math.max(Y, m.y);
    }
    const w = Math.max(0.12, X - x, ((Y - y) * world.w) / world.h) * 1.24;
    return scaleBox(world, w / world.w, (x + X) / 2, (y + Y) / 2);
  }, [city, province, markers]);
  const box = camera || fit,
    step = box.w / 20;
  const clusters = useMemo(() => {
    const groups = new Map<string, { x: number; y: number; pts: Marker[] }>();
    for (const m of markers) {
      if (
        m.x < box.x ||
        m.y < box.y ||
        m.x > box.x + box.w ||
        m.y > box.y + box.h
      )
        continue;
      const key = Math.floor(m.x / step) + "," + Math.floor(m.y / step);
      const g = groups.get(key) || { x: 0, y: 0, pts: [] };
      g.x += m.x;
      g.y += m.y;
      g.pts.push(m);
      groups.set(key, g);
    }
    return [...groups.values()].map((g) => ({
      x: g.x / g.pts.length,
      y: g.y / g.pts.length,
      pts: g.pts,
    }));
  }, [markers, box, step]);
  const home = () => {
    C(null);
    P([]);
  };
  const zoom = (scale: number) => {
    C(scaleBox(box, scale));
    P([]);
  };
  function open(g: { x: number; y: number; pts: Marker[] }) {
    if (ignore.current) return;
    if (g.pts.length === 1) {
      location.hash = companyLink(g.pts[0].id, g.pts[0].p.url);
      return;
    }
    P(g.pts);
    C(scaleBox(box, 0.58, g.x, g.y));
  }
  const r = box.w / 65,
    origin = center ? proj(...center) : null;
  const tiles = useMemo(
    () => (streets ? visibleTiles(box) : []),
    [streets, box],
  );
  const labels = useMemo(() => {
    const cities = new Map<string, Marker>();
    for (const m of markers)
      if (
        m.city &&
        m.x > box.x &&
        m.x < box.x + box.w &&
        m.y > box.y &&
        m.y < box.y + box.h &&
        !cities.has(m.city)
      )
        cities.set(m.city, m);
    const used = new Set<string>();
    return [...cities.values()]
      .filter((m) => {
        const key =
          Math.floor((m.x - box.x) / (box.w / 5)) +
          ":" +
          Math.floor((m.y - box.y) / (box.h / 4));
        if (used.has(key)) return false;
        used.add(key);
        return true;
      })
      .slice(0, 15);
  }, [markers, box]);
  if (suspended) return null;
  return (
    <section className="embedded-map"><header className="pagehead"><h1>企业点位地图</h1><p>按省市定位目标企业，点选地图标记打开档案。</p></header>
      <div className="atlasBody">
        <div className="atlasTools">
          <select
            aria-label="地图省份"
            value={province}
            onChange={(e) => {
              selectProvince(e.target.value);
              S("");
              home();
            }}
          >
            <option value="">全国</option>
            {Object.entries(meta.provinces).map(([n, p]) => (
              <option key={n} value={n}>
                {n} · {fmt(p.located)} 家有点位
              </option>
            ))}
          </select>
          <select
            disabled={!province}
            aria-label="地图地市"
            value={city}
            onChange={(e) => {
              S(e.target.value);
              home();
            }}
          >
            <option value="">{province ? "全部地市" : "先选省份"}</option>
            {Object.keys(meta.provinces[province]?.cities || {}).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <span>{fmt(markers.length)} 个点位</span>
          <button
            aria-label="放大点位地图"
            className="iconBtn"
            onClick={() => zoom(0.55)}
          >
            <Plus size={17} />
          </button>
          <button
            aria-label="缩小点位地图"
            className="iconBtn"
            onClick={() => zoom(1.7)}
          >
            <Minus size={17} />
          </button>
          <button aria-label="恢复地图视野" className="iconBtn" onClick={home}>
            <RotateCcw size={15} />
          </button>
        </div>
        {error && (
          <p className="error">
            {error}{" "}
            <button className="textBtn" onClick={retry}>
              重试
            </button>
          </p>
        )}
        {!points && !error && <p>正在读取企业点位…</p>}
        {points && !markers.length && (
          <p className="locationNote">
            所选地区暂未收录可定位的企业，可返回名录查看省市级线索。
          </p>
        )}
        <div className="tileChoice">
          <label>
            <input
              type="checkbox"
              checked={streets}
              onChange={(e) => {
                Streets(e.target.checked);
                TileError(false);
              }}
            />{" "}
            显示街道底图
          </label>
          {streets && (
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              © OpenStreetMap 贡献者
            </a>
          )}
        </div>
        {tileError && streets && (
          <p className="sub">部分街道图块暂未载入，企业点位仍可查看。</p>
        )}
        <svg
          className="atlasSvg"
          ref={svg}
          viewBox={[box.x, box.y, box.w, box.h].join(" ")}
          aria-label="企业位置，可拖动或使用缩放按钮"
          onPointerDown={(e) => {
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              c: box,
              moving: false,
            };
            ignore.current = false;
          }}
          onPointerMove={(e) => {
            const d = drag.current,
              el = svg.current;
            if (!d || !el) return;
            const dx = e.clientX - d.x,
              dy = e.clientY - d.y;
            if (!d.moving && Math.hypot(dx, dy) < 5) return;
            d.moving = true;
            ignore.current = true;
            el.setPointerCapture(e.pointerId);
            const scale = Math.min(
              el.clientWidth / d.c.w,
              el.clientHeight / d.c.h,
            );
            C(
              scaleBox(
                d.c,
                1,
                d.c.x + d.c.w / 2 - dx / scale,
                d.c.y + d.c.h / 2 - dy / scale,
              ),
            );
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <defs>
            <pattern
              id="geo-grid"
              width={box.w / 10}
              height={box.w / 10}
              patternUnits="userSpaceOnUse"
            >
              <path
                d={`M ${box.w / 10} 0 H0 V${box.w / 10}`}
                fill="none"
                stroke="#c9d9d0"
                strokeWidth={box.w / 1700}
              />
            </pattern>
          </defs>
          <rect
            x={box.x}
            y={box.y}
            width={box.w}
            height={box.h}
            fill="url(#geo-grid)"
          />
          {tiles.map((t) => (
            <image
              key={t.key}
              href={"https://tile.openstreetmap.org/" + t.key + ".png"}
              x={t.x}
              y={t.y}
              width={t.span}
              height={t.span}
              pointerEvents="none"
              onError={() => TileError(true)}
            />
          ))}
          {(!streets || tileError) &&
            labels.map((m) => (
              <text
                key={m.city}
                x={m.x}
                y={m.y - r * 1.45}
                fontSize={box.w / 54}
                fill="#466757"
                stroke="#f3f7ee"
                strokeWidth={box.w / 320}
                paintOrder="stroke"
                textAnchor="middle"
                pointerEvents="none"
              >
                {m.city}
              </text>
            ))}
          {clusters.map((g, i) => (
            <g
              className="geoMarker"
              key={i}
              tabIndex={0}
              role="button"
              aria-label={
                g.pts.length === 1
                  ? g.pts[0].n
                  : "此范围 " + g.pts.length + " 个企业点位"
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  ignore.current = false;
                  open(g);
                }
              }}
              onClick={() => open(g)}
            >
              <circle
                cx={g.x}
                cy={g.y}
                r={r * (g.pts.length === 1 ? 0.6 : 1.07)}
                fill={g.pts.length === 1 ? "#ae6526" : "#245f47"}
                stroke="#f9fcf3"
                strokeWidth={r * 0.14}
              />
              {g.pts.length > 1 && (
                <text
                  x={g.x}
                  y={g.y + r * 0.3}
                  fontSize={r * 0.88}
                  textAnchor="middle"
                  fill="white"
                >
                  {g.pts.length}
                </text>
              )}
            </g>
          ))}
          {origin &&
            origin[0] >= box.x &&
            origin[0] <= box.x + box.w &&
            origin[1] >= box.y &&
            origin[1] <= box.y + box.h && (
              <circle
                cx={origin[0]}
                cy={origin[1]}
                r={r * 0.52}
                fill="#357eab"
                stroke="#fff"
                strokeWidth={r * 0.2}
              >
                <title>当前参考位置</title>
              </circle>
            )}
        </svg>
        <p className="sub">
          <Crosshair size={14} />{" "}
          单点可打开企业，数字可展开同一区域的点位。厂区和办公点的接待入口以企业确认为准。
        </p>
        {picked.length > 0 && (
          <section className="clusterList">
            <h3>选中范围 · {picked.length} 个点位</h3>
            {picked.slice(0, 100).map((m, i) => (
              <a key={m.id + i} href={companyLink(m.id, m.p.url)}>
                <div>
                  <strong>{m.n}</strong>
                  <small>
                    {m.city} · {m.p.label}
                  </small>
                </div>
                <ChevronRight size={15} />
              </a>
            ))}
            {picked.length > 100 && (
              <small>当前列出前 100 个点位，放大可缩小选择范围。</small>
            )}
          </section>
        )}
        <small className="sub">
          © OpenStreetMap 贡献者 · ODbL　<a href="#sources">数据来源</a>
        </small>
      </div>
    </section>
  );
}
