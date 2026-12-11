"use client";
import { useState } from "react";
import { Bookmark, CalendarDays, ChevronRight, Download } from "lucide-react";
import type { Company, Followup, Mine } from "@/lib/atlas/types";
import { area, chinaToday, date, mutate } from "@/lib/atlas/helpers";
import { Login } from "./common";

export function FollowupEditor({
  company,
  signed,
  saved,
  ready,
  done,
  notify,
}: {
  company: Company;
  signed: boolean;
  saved: Followup | null;
  ready: boolean;
  done: () => Promise<void>;
  notify: (value: string) => void;
}) {
  const [editing, edit] = useState(false),
    [priority, setPriority] = useState("一般"),
    [due, setDue] = useState(""),
    [note, setNote] = useState("");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [confirm, setConfirm] = useState(false);
  function start() {
    setPriority(saved?.priority || "一般");
    setDue(saved?.due || "");
    setNote(saved?.note || "");
    setError("");
    setConfirm(false);
    edit(true);
  }
  async function save(remove = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await mutate({
        action: remove ? "removeFollowup" : "saveFollowup",
        company: company.id,
        priority,
        due,
        note,
      });
      await done();
      edit(false);
      setConfirm(false);
      notify(remove ? "已移出我的清单" : "已保存到我的清单");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="privateFollow" id="private-followup">
      <div className="sectionTitle">
        <h3>
          <Bookmark size={18} />
          我的跟进清单
        </h3>
        <span className="privacyLabel">仅自己可见</span>
      </div>
      {!signed ? (
        <div className="privatePrompt">
          <p className="sub">收藏企业，为下次联系记下日期和要问的事。</p>
          <Login
            where={"#company/" + company.id + "/followup"}
            label="登录后收藏"
          />
        </div>
      ) : editing ? (
        <form
          className="fieldForm"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div className="followGrid">
            <label>
              优先级
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option>一般</option>
                <option>重点</option>
              </select>
            </label>
            <label>
              下次跟进日期
              <input
                type="date"
                value={due}
                onChange={(e) => setDue(e.target.value)}
              />
            </label>
          </div>
          <label>
            跟进备忘
            <textarea
              rows={3}
              maxLength={1200}
              placeholder="例如，周三向生产负责人确认是否方便看一份脱敏工单。"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <div className="actions">
            <button className="btn primary" disabled={busy}>
              {busy ? "保存中…" : "保存到我的清单"}
            </button>
            <button
              className="textBtn"
              type="button"
              onClick={() => edit(false)}
              disabled={busy}
            >
              取消
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="sub">
            {saved
              ? [saved.priority + "线索", saved.due && "下次跟进 " + saved.due]
                  .filter(Boolean)
                  .join(" · ")
              : "收藏后可以设置优先级、跟进日期和备忘。"}
          </p>
          {saved?.note && <p className="privateNote">{saved.note}</p>}
          <div className="actions">
            <button className="btn soft" onClick={start} disabled={!ready}>
              <Bookmark size={15} />
              {saved ? "编辑跟进" : "收藏并设置跟进"}
            </button>
            {saved && (
              <>
                <a className="textBtn" href="#mine">
                  查看清单
                </a>
                <button className="textBtn" onClick={() => setConfirm(true)}>
                  移出清单
                </button>
              </>
            )}
          </div>
          {confirm && (
            <div className="confirmLine">
              从我的清单移除这条备忘和跟进日期？
              <button
                className="textBtn"
                disabled={busy}
                onClick={() => save(true)}
              >
                确认移出
              </button>
              <button className="textBtn" onClick={() => setConfirm(false)}>
                保留
              </button>
            </div>
          )}
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

function download(name: string, data: string, type: string) {
  const link = document.createElement("a"),
    url = URL.createObjectURL(new Blob([data], { type }));
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
const csvCell = (value: string) =>
  '"' +
  (/^[\s]*[=+\-@\t\r]/.test(value) ? "'" : "") +
  value.replaceAll('"', '""') +
  '"';
const icsValue = (s: string) =>
  s
    .replaceAll("\\", "\\\\")
    .replace(/\r\n?|\n/g, "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
// Fold on UTF-8 octet boundaries for calendar clients.
function fold(line: string) {
  const encoder = new TextEncoder();
  let out = "",
    size = 0;
  for (const ch of line) {
    const bytes = encoder.encode(ch).length;
    if (size + bytes > 73) {
      out += "\r\n ";
      size = 1;
    }
    out += ch;
    size += bytes;
  }
  return out;
}
export function PersonalBoard({
  data,
  names,
}: {
  data: Mine;
  names: Map<string, Company>;
}) {
  const [filter, setFilter] = useState("all");
  const clients = new Map((data.clients || []).map((c) => [c.id, c]));
  const companyName = (id: string) =>
    names.get(id)?.n || clients.get(id)?.name || id;
  const href = (id: string) =>
    clients.has(id) ? "#mine/client/" + id : "#company/" + id + "/followup";
  const notes = [
      ...(data.followups || []),
      ...Array.from(clients.values(), (c) => ({ ...c, company: c.id })),
    ].sort(
      (a, b) =>
        (a.due || "9999").localeCompare(b.due || "9999") ||
        Number(b.priority === "重点") - Number(a.priority === "重点") ||
        b.updated - a.updated,
    ),
    today = chinaToday();
  const due = (r: Followup) => !!r.due && r.due <= today;
  const groups = [
    ["all", "全部", notes.length],
    ["due", "到期跟进", notes.filter(due).length],
    ["focus", "重点", notes.filter((r) => r.priority === "重点").length],
  ];
  const rows = notes.filter(
    (r) =>
      filter === "all" || (filter === "due" ? due(r) : r.priority === "重点"),
  );
  const ids = Array.from(
    new Set([...notes, ...data.plans, ...data.visits].map((r) => r.company)),
  );
  const ready = ids.every((id) => names.has(id) || clients.has(id));
  const records = new Map(data.visits.map((v) => [v.company, v])),
    plans = new Map(data.plans.map((v) => [v.company, v])),
    memos = new Map(notes.map((r) => [r.company, r]));
  function exportCsv() {
    const grid = [
      [
        "企业名称",
        "地区",
        "自建地址",
        "优先级",
        "下次跟进",
        "私人备忘",
        "公开走访状态",
        "计划到期",
        "企业链接",
      ],
      ...ids.map((id) => {
        const c = names.get(id),
          client = clients.get(id),
          r = memos.get(id),
          p = plans.get(id);
        return [
          companyName(id),
          c
            ? area(c)
            : [client?.province, client?.city].filter(Boolean).join(" · "),
          client?.address || "",
          r?.priority || "",
          r?.due || "",
          r?.note || "",
          records.get(id)?.stage || "",
          p ? date(p.expires) : "",
          location.origin + "/" + href(id),
        ];
      }),
    ];
    download(
      "粤访-我的走访-" + today + ".csv",
      "\uFEFF" + grid.map((r) => r.map(csvCell).join(",")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }
  function exportCalendar() {
    const stamp = new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
    const out = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Yuefang//Field Followups//ZH-CN",
      "CALSCALE:GREGORIAN",
    ];
    for (const r of notes.filter((r) => r.due)) {
      const c = names.get(r.company),
        extra = new Date(r.due + "T12:00:00Z");
      extra.setUTCDate(extra.getUTCDate() + 1);
      out.push(
        "BEGIN:VEVENT",
        "UID:" + r.company + "@" + location.hostname,
        "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + r.due.replaceAll("-", ""),
        "DTEND;VALUE=DATE:" +
          extra.toISOString().slice(0, 10).replaceAll("-", ""),
        "SUMMARY:" + icsValue("跟进 · " + companyName(r.company)),
        "DESCRIPTION:" + icsValue(r.note),
        "URL:" + location.origin + "/" + href(r.company),
        "END:VEVENT",
      );
    }
    out.push("END:VCALENDAR");
    download(
      "粤访-跟进日历.ics",
      out.map(fold).join("\r\n") + "\r\n",
      "text/calendar;charset=utf-8",
    );
  }
  return (
    <section className="mineBlock personalBoard">
      <div className="sectionTitle">
        <h2>
          我的跟进清单 <small>{notes.length}</small>
        </h2>
        <span className="privacyLabel">仅自己可见</span>
      </div>
      <div className="actions">
        <a href="#mine/new" className="btn soft">
          添加客户
        </a>
      </div>
      <div className="boardTabs" aria-label="跟进清单筛选">
        {groups.map(([key, label, count]) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => setFilter(String(key))}
          >
            {label} <b>{count}</b>
          </button>
        ))}
      </div>
      {rows.map((r) => (
        <a className="followRow" key={r.company} href={href(r.company)}>
          <div>
            <strong>{companyName(r.company)}</strong>
            <small>
              {[r.priority === "重点" ? "重点" : null, r.note || null]
                .filter(Boolean)
                .join(" · ") || "打开企业档案"}
            </small>
          </div>
          <span className={due(r) ? "dueDate" : ""}>
            {r.due
              ? (r.due < today
                  ? "已到期 · "
                  : r.due === today
                    ? "今天 · "
                    : "") + r.due
              : "未定日期"}
          </span>
          <ChevronRight size={14} />
        </a>
      ))}
      {!rows.length && (
        <p className="sub">
          {notes.length
            ? "这个条件下暂时没有企业。"
            : "在企业档案点「收藏并设置跟进」，即可把它放到这里。"}
        </p>
      )}
      {!!ids.length && (
        <div className="actions">
          <button className="btn" disabled={!ready} onClick={exportCsv}>
            <Download size={15} />
            导出走访表
          </button>
          {notes.some((n) => n.due) && (
            <button className="btn" disabled={!ready} onClick={exportCalendar}>
              <CalendarDays size={15} />
              导出跟进日历
            </button>
          )}
        </div>
      )}
    </section>
  );
}
