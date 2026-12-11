import { ArrowUpRight, ChevronLeft } from "lucide-react";
import type { Summary } from "@/lib/atlas/types";
import { fmt } from "@/lib/atlas/helpers";
export const zones = ["华北", "东北", "华东", "华中", "华南", "西南", "西北","地区待核实"];
export function RegionIndex({
  meta,
  zone,
  province,
  selectZone,
  selectProvince,
  selectCity,
}: {
  meta: Summary;
  zone: string;
  province: string;
  selectZone: (v: string) => void;
  selectProvince: (v: string) => void;
  selectCity: (v: string) => void;
}) {
  const sub = province ? meta.provinces[province] : null;
  const topCities = sub
    ? Object.entries(sub.cities)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
    : [];
  const entries = province
    ? topCities
    : zone
      ? Object.entries(meta.provinces)
          .filter(([, v]) => v.zone === zone)
          .map(([p, v]) => [p, v.count] as const)
      : zones.map(
          (z) =>
            [
              z,
              Object.values(meta.provinces)
                .filter((p) => p.zone === z)
                .reduce((s, v) => s + v.count, 0),
            ] as const,
        );
  return (
    <div className="regionIndex">
      <div className="regionHead">
        <strong>
          {province
            ? province + " · 地市线索"
            : zone
              ? zone + " · 选择省份"
              : "从地区开始"}
        </strong>
        {zone || province ? (
          <button
            onClick={() => (province ? selectProvince("") : selectZone(""))}
          >
            <ChevronLeft size={13} />
            {province ? "返回地区" : "全国"}
          </button>
        ) : (
          <span>内地 {meta.provinceOrder.filter(name=>name!=="地区待核实").length} 个省级地区</span>
        )}
      </div>
      <div className="regionKeys">
        {entries.map(([label, count]) => (
          <button
            key={label}
            onClick={() =>
              province
                ? selectCity(String(label))
                : zone
                  ? selectProvince(String(label))
                  : label==="地区待核实" ? selectProvince(String(label)) : selectZone(String(label))
            }
          >
            <strong>{label}</strong>
            <small>{fmt(Number(count))}</small>
          </button>
        ))}
      </div>
      <a className="regionMapLink" href="#points">
        <span>
          <i />
          查看企业实际点位
        </span>
        <ArrowUpRight size={15} />
      </a>
    </div>
  );
}
