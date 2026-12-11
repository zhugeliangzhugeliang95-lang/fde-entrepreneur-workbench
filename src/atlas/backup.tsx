"use client";
import {fieldFetch} from "@/lib/atlas/client";
import { useRef, useState } from "react";
import { Download, Upload, Archive as ArchiveIcon } from "lucide-react";
import { z } from "zod";
import type { Mine, Stop, Trip } from "@/lib/atlas/types";
import { chinaToday, readJson } from "@/lib/atlas/helpers";
import {
  checkedStops,
  validPrivateId,
  validatePublicId,
} from "@/lib/atlas/itinerary";
import type { TripTools } from "./itinerary";

const text = (limit: number) => z.string().max(limit);
const fields = {
  priority: z.enum(["一般", "重点"]),
  note: text(1200),
  due: text(10),
  updated: z.number().int().nonnegative(),
};
const privateId = z.string().refine(validPrivateId);
const archive = z.object({
  format: z.literal("yuefang-private"),
  version: z.literal(1),
  account: z.string().regex(/^[0-9a-f]{24}$/),
  clients: z.array(
    z.object({
      ...fields,
      id: privateId,
      name: text(140).min(2),
      province: text(20),
      city: text(50),
      address: text(220),
    }),
  ),
  followups: z.array(
    z.object({ ...fields, company: z.string().refine(validatePublicId) }),
  ),
  history: z.array(
    z.object({
      id: privateId,
      company: z
        .string()
        .refine((id) => validPrivateId(id) || validatePublicId(id)),
      day: text(10),
      channel: z.enum(["到访", "电话", "线上", "其他"]),
      body: text(1600).min(1),
      created: z.number().int().nonnegative(),
    }),
  ),
  stops: z
    .array(
      z.object({
        id: z.string(),
        done: z.boolean(),
        point: text(700).optional(),
      }),
    )
    .refine((v) => !!checkedStops(v)),
});
type Archive = z.infer<typeof archive>;
async function restoredId(from: string, to: string, id: string) {
  if (from === to) return id;
  const bytes = new Uint8Array(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(["yuefang-private-v1", from, to, id].join("|")),
    ),
  ).slice(0, 16);
  bytes[6] = (bytes[6] & 15) | 80;
  bytes[8] = (bytes[8] & 63) | 128;
  const h = [...bytes].map((x) => x.toString(16).padStart(2, "0")).join("");
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    h.slice(12, 16),
    h.slice(16, 20),
    h.slice(20),
  ].join("-");
}
async function restoreRow(
  action: string,
  row: object,
): Promise<"added" | "kept" | "skipped"> {
  const res = await fieldFetch("/api/field", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...row, action }),
  });
  if ([400, 404, 409].includes(res.status)) return "skipped";
  if (!res.ok)
    throw new Error(
      res.status === 401
        ? "登录已失效。登录后可重新导入同一个文件。"
        : "连接中断。已经恢复的条目会保留，可重试同一份备份。",
    );
  const v = (await res.json()) as { inserted?: boolean };
  return v.inserted ? "added" : "kept";
}
export function BackupPanel({
  tools,
  done,
}: {
  tools: TripTools;
  done: () => void;
}) {
  const input = useRef<HTMLInputElement>(null),
    lock = useRef(false);
  const [file, FileData] = useState<Archive | null>(null),
    [busy, Busy] = useState(false),
    [status, Status] = useState(""),
    [error, ErrorText] = useState("");
  async function exporting() {
    if (lock.current) return;
    lock.current = true;
    Busy(true);
    ErrorText("");
    try {
      const [me, trip] = await Promise.all([
        readJson<Mine>("/api/field?view=mine"),
        readJson<Trip>("/api/field?view=trip"),
      ]);
      const { clients, followups, history } = me;
      const blob = new Blob(
        [
          JSON.stringify(
            {
              format: "yuefang-private",
              version: 1,
              account: tools.account,
              exportedAt: new Date().toISOString(),
              clients,
              followups,
              history,
              stops: trip.stops,
            },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      );
      const url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = "粤访-私人走访备份-" + chinaToday() + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      Status("已生成私人备份。");
    } catch {
      ErrorText("暂时无法导出完整备份，请重试。");
    } finally {
      lock.current = false;
      Busy(false);
    }
  }
  async function choose(f?: File) {
    if (!f) return;
    FileData(null);
    Status("");
    ErrorText("");
    try {
      if (f.size > 32 * 1024 * 1024) throw new Error("文件超过 32 MB。");
      const d = archive.safeParse(JSON.parse(await f.text()));
      if (!d.success) throw new Error("请选择粤访导出的私人走访 JSON 备份。");
      FileData(d.data);
    } catch (e) {
      ErrorText(
        e instanceof SyntaxError
          ? "文件内容无法解析，请选择原始 JSON 备份。"
          : (e as Error).message,
      );
    }
  }
  async function importing() {
    if (!file || lock.current || !tools.ready) return;
    lock.current = true;
    Busy(true);
    ErrorText("");
    Status("正在恢复…");
    const count = { added: 0, kept: 0, skipped: 0 },
      ids = new Map<string, string>(),
      blocked = new Set<string>();
    let progress = 0,
      addedStops = 0;
    const target = (id: string) => ids.get(id) || id;
    try {
      for (const r of file.clients) {
        const id = await restoredId(file.account, tools.account, r.id);
        ids.set(r.id, id);
        const result = await restoreRow("restoreClient", { ...r, id });
        if (result === "skipped") blocked.add(r.id);
        count[result]++;
        progress++;
      }
      for (const r of file.followups) {
        count[await restoreRow("restoreFollowup", r)]++;
        progress++;
      }
      for (const r of file.history) {
        if (
          blocked.has(r.company) ||
          (validPrivateId(r.company) && !ids.has(r.company))
        )
          count.skipped++;
        else
          count[
            await restoreRow("restoreTouch", {
              ...r,
              id: await restoredId(file.account, tools.account, r.id),
              company: target(r.company),
            })
          ]++;
        progress++;
      }
      const ignored = file.stops.filter(
        (s) => blocked.has(s.id) || (validPrivateId(s.id) && !ids.has(s.id)),
      ).length;
      count.skipped += ignored;
      const incoming: Stop[] = file.stops
        .filter(
          (s) => !blocked.has(s.id) && (!validPrivateId(s.id) || ids.has(s.id)),
        )
        .map((s) => ({ ...s, id: target(s.id) }));
      if (incoming.some((s) => !tools.trip?.stops.some((t) => t.id === s.id))) {
        const ok = await tools.run((stops) => {
          const extra = incoming.filter(
            (s) => !stops.some((e) => e.id === s.id),
          );
          addedStops = extra.length;
          return [...stops, ...extra];
        });
        if (!ok)
          throw new Error(
            "私人资料已处理。行程未合入，请核对站数或最新行程，再重试这份备份。",
          );
      }
      Status(
        "恢复完成。新增 " +
          count.added +
          " 条，保留已有 " +
          count.kept +
          " 条，跳过 " +
          count.skipped +
          " 条，加入 " +
          addedStops +
          " 站。",
      );
      FileData(null);
    } catch (e) {
      ErrorText((e as Error).message);
      Status("已处理 " + progress + " 条。");
    } finally {
      lock.current = false;
      Busy(false);
      done();
    }
  }
  return (
    <details className="mineBlock backupPanel">
      <summary>
        <ArchiveIcon size={17} />
        私人数据备份
      </summary>
      <p className="sub">
        可恢复自建客户、重点与备忘、联系历史和行程。已有记录保留原值。备份文件含私人资料，请妥善保管。
      </p>
      <p className="sub">旧粤访账户的私人记录可从<a className="textBtn" href="https://guangdong-fde-atlas.fairmint1.chatgpt.site/#mine" target="_blank" rel="noreferrer">原账户导出备份</a>，再从此处导入。</p>
      <div className="actions">
        <button className="btn" disabled={busy} onClick={exporting}>
          <Download size={15} />
          导出完整备份
        </button>
        <button
          className="btn"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          <Upload size={15} />
          选择备份文件
        </button>
        <input
          type="file"
          aria-label="选择私人备份"
          hidden
          ref={input}
          accept=".json,application/json"
          onChange={(e) => {
            choose(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {file && (
        <div className="backupPreview">
          <b>恢复预览</b>
          <p>
            自建客户 {file.clients.length} 家 · 跟进备忘 {file.followups.length}{" "}
            条 · 联系历史 {file.history.length} 条 · 行程 {file.stops.length} 站
          </p>
          <div className="actions">
            <button
              className="btn primary"
              disabled={!tools.ready || busy}
              onClick={importing}
            >
              确认合并到我的账号
            </button>
            <button
              className="textBtn"
              disabled={busy}
              onClick={() => FileData(null)}
            >
              取消
            </button>
          </div>
        </div>
      )}
      {status && (
        <p role="status" className="sub">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </details>
  );
}
