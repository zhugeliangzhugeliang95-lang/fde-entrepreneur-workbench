import type { Stop, Trip } from "./types";
export const MAX_STOPS = 30;
export const emptyTrip: Trip = { revision: 0, stops: [] };
export const validatePublicId = (id: unknown): id is string =>
  typeof id === "string" && /^(?:gd-|cn-\d{2}-)[a-f0-9]{16}$/.test(id);
export const validPrivateId = (id: unknown): id is string =>
  typeof id === "string" &&
  /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id);
export function checkedStops(value: unknown): Stop[] | null {
  if (!Array.isArray(value) || value.length > MAX_STOPS) return null;
  const seen = new Set<string>(),
    out: Stop[] = [];
  for (const r of value) {
    if (
      !r ||
      (!validatePublicId(r.id) && !validPrivateId(r.id)) ||
      seen.has(r.id) ||
      typeof r.done !== "boolean"
    )
      return null;
    if (
      r.point !== undefined &&
      (typeof r.point !== "string" || r.point.length > 700)
    )
      return null;
    seen.add(r.id);
    out.push({
      id: r.id,
      done: r.done,
      ...(r.point ? { point: r.point } : {}),
    });
  }
  return out;
}
