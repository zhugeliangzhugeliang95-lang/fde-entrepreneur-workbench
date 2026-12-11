"use client";
import { useCallback, useEffect, useState } from "react";
import { validatePublicId } from "@/lib/atlas/itinerary";
import { readJson, provinceCode } from "@/lib/atlas/helpers";
import type { Company, Point, Summary, Archive } from "@/lib/atlas/types";

const assets = new Map<string, Promise<unknown>>();
function asset<T>(file: string): Promise<T> {
  let pending = assets.get(file);
  if (!pending) {
    pending = readJson<T>("/atlas/national/" + file + ".json?v=20261210").catch(
      (e) => {
        assets.delete(file);
        throw e;
      },
    );
    assets.set(file, pending);
  }
  return pending as Promise<T>;
}
function useFiles<T>(key: string, fetchData: (key: string) => Promise<T>) {
  const [result, setResult] = useState<{
      key: string;
      data?: T;
      error?: boolean;
    }>({ key: "" }),
    [attempt, again] = useState(0);
  useEffect(() => {
    if (!key) return;
    let active = true;
    fetchData(key)
      .then((data) => {
        if (active) setResult({ key, data });
      })
      .catch(() => {
        if (active) setResult({ key, error: true });
      });
    return () => {
      active = false;
    };
  }, [key, fetchData, attempt]);
  const retry = useCallback(() => {
    setResult({ key: "" });
    again((v) => v + 1);
  }, []);
  return {
    data: key && result.key === key ? result.data : undefined,
    error: !!key && result.key === key && !!result.error,
    retry,
  };
}
const fetchIndex = async (key: string) => {
  if (key === "featured") return asset<Company[]>("featured");
  const parts = await Promise.all(
    key.split(",").map((c) => asset<Company[]>("index-" + c)),
  );
  if (parts.length === 1) return parts[0];
  const result = new Map<string, Company>();
  for (const rows of parts)
    for (const r of rows) if (!r.h || !result.has(r.id)) result.set(r.id, r);
  return [...result.values()];
};
const fetchPoints = async (key: string) => {
  const result: Record<string, Point[]> = {};
  const parts = await Promise.all(
    key.split(",").map((c) => asset<Record<string, Point[]>>("points-" + c)),
  );
  for (const part of parts)
    for (const [id, ps] of Object.entries(part))
      result[id] = result[id] ? [...result[id], ...ps] : ps;
  return result;
};
export function codes(meta: Summary, province = "", zone = "") {
  return meta.provinceOrder
    .filter((p) =>
      province ? p === province : !zone || meta.provinces[p].zone === zone,
    )
    .map((p) => meta.provinces[p].code)
    .join(",");
}
const empty: Company[] = [];
export function useIndex(key: string) {
  const res = useFiles(key, fetchIndex);
  return { ...res, rows: res.data || empty };
}
export function usePoints(key: string) {
  return useFiles(key, fetchPoints);
}
const fetchEntries = async (key: string) => {
  const ids = key.split(","),
    files = new Map<string, string[]>(),
    result: Record<string, Archive> = {};
  for (const id of ids) {
    if (!validatePublicId(id)) continue;
    const file = "detail-" + provinceCode(id) + "-" + id.split("-").at(-1)![0];
    const list = files.get(file) || [];
    list.push(id);
    files.set(file, list);
  }
  await Promise.all(
    [...files].map(async ([file, subset]) => {
      const data = await asset<Record<string, Archive>>(file);
      for (const id of subset) if (data[id]) result[id] = data[id];
    }),
  );
  return result;
};
export function useEntries(ids: string[]) {
  const key = [...new Set(ids.filter(validatePublicId))].sort().join(",");
  return useFiles(key, fetchEntries);
}
