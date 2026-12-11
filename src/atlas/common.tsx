"use client";
import { useEffect, useId, useRef } from "react";
import { X, ChevronRight, MapPin, SearchX } from "lucide-react";
import type { Status, Summary } from "@/lib/atlas/types";
import { fmt } from "@/lib/atlas/helpers";

export function Dialog({
  title,
  caption,
  close,
  children,
}: {
  title: string;
  caption?: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      d.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="sheetInner">
        <header className="sheetHead">
          <div>
            {caption && <small>{caption}</small>}
            <h2 id={titleId}>{title}</h2>
          </div>
          <button
            type="button"
            className="iconBtn close"
            aria-label="关闭"
            onClick={close}
          >
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <SearchX size={24} />
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Tag({ status, ready }: { status?: Status; ready: boolean }) {
  const text = !ready
    ? "待加载"
    : (status?.reserved || 0) > Date.now()
      ? "有人计划"
      : status?.deliveries
        ? "已报交付"
        : status?.pilots
          ? "试点中"
          : status?.visits
            ? "已有走访"
            : "暂无登记";
  return (
    <span
      className={
        "stateTag " +
        (text === "有人计划"
          ? "planned"
          : ["已有走访", "试点中", "已报交付"].includes(text)
            ? "visited"
            : "neutral")
      }
    >
      <i />
      {text}
    </span>
  );
}
import {loginHref} from "@/lib/atlas/client";
export function Login({
  where,
  label = "登录后登记",
}: {
  where: string;
  label?: string;
}) {
  return (
    <a
      className="btn primary"
      target="_top"
      href={loginHref(where)}
    >
      {label}
      <ChevronRight size={16} />
    </a>
  );
}
export function ProvinceMap({
  meta,
  city,
  select,
}: {
  meta: Summary;
  city: string;
  select: (city: string) => void;
}) {
  const max = Math.max(...Object.values(meta.cities));
  const labels = [
    "广州",
    "深圳",
    "湛江",
    "汕头",
    "韶关",
    "梅州",
    "肇庆",
    "茂名",
    "清远",
    "河源",
  ];
  return (
    <div className="provinceMap">
      <svg
        viewBox="-7 0 686 505"
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label="点击广东地市可筛选企业"
      >
        {meta.map.map((g) => {
          const active = city === g.name;
          return (
            <path
              key={g.name}
              d={g.path}
              fill={
                active
                  ? "#c67936"
                  : "hsl(155 26% " +
                    (79 - 42 * Math.sqrt((meta.cities[g.name] || 0) / max)) +
                    "%)"
              }
              tabIndex={0}
              role="button"
              aria-label={
                g.name + "，" + (meta.cities[g.name] || 0) + " 家企业"
              }
              aria-pressed={active}
              onClick={() => select(active ? "" : g.name)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  select(active ? "" : g.name);
                }
              }}
            >
              <title>
                {g.name + " · " + fmt(meta.cities[g.name] || 0) + " 家"}
              </title>
            </path>
          );
        })}
        {meta.map
          .filter((g) => labels.includes(g.name))
          .map((g) => (
            <text key={g.name} x={g.x} y={g.y} textAnchor="middle">
              {g.name}
            </text>
          ))}
      </svg>
      <span className="mapKey">
        <i />
        线索分布
      </span>
    </div>
  );
}
export function LocIcon() {
  return <MapPin size={14} strokeWidth={1.8} />;
}
