"use client";
import { useEffect, useState } from "react";
import { History, Plus } from "lucide-react";
import { chinaToday, mutate, readJson } from "@/lib/atlas/helpers";
import type { Touchpoint } from "@/lib/atlas/types";
export function ContactHistory({
  id,
  saved,
}: {
  id: string;
  saved?: () => void;
}) {
  const [rows, Rows] = useState<Touchpoint[] | null>(null),
    [error, ErrorText] = useState(""),
    [editing, Edit] = useState(false),
    [channel, Channel] = useState("到访"),
    [day, Day] = useState(chinaToday),
    [body, Body] = useState(""),
    [key, Key] = useState(""),
    [busy, Busy] = useState(false),
    [confirm, Confirm] = useState(""),
    [reload, Reload] = useState(0),
    [expanded, Expand] = useState(false);
  useEffect(() => {
    let active = true;
    readJson<{ rows: Touchpoint[] }>(
      "/api/field?view=history&id=" + encodeURIComponent(id),
    )
      .then((v) => {
        if (active) {
          Rows(v.rows);
          ErrorText("");
        }
      })
      .catch(() => {
        if (active) ErrorText("跟进历史暂时无法读取。");
      });
    return () => {
      active = false;
    };
  }, [id, reload]);
  async function change(remove?: string) {
    if (busy) return;
    Busy(true);
    ErrorText("");
    try {
      await mutate(
        remove
          ? { action: "deleteTouch", id: remove }
          : { action: "logTouch", company: id, id: key, channel, day, body },
      );
      Edit(false);
      Confirm("");
      Body("");
      Reload((n) => n + 1);
      saved?.();
    } catch (e) {
      ErrorText((e as Error).message);
    } finally {
      Busy(false);
    }
  }
  return (
    <div className="historyBlock">
      <div className="sectionTitle">
        <h3>
          <History size={17} />
          跟进历史 {rows?.length ? <small>{rows.length}</small> : null}
        </h3>
        <span className="privacyLabel">仅自己可见</span>
      </div>
      <a className="btn soft" href={"/#visit-recap?id="+encodeURIComponent(id)}>写访后复盘</a>
      {!editing ? (
        <button
          type="button"
          className="btn"
          onClick={() => {
            Edit(true);
            Day(chinaToday());
            Key(crypto.randomUUID());
          }}
        >
          <Plus size={15} />
          记一次联系
        </button>
      ) : (
        <div className="fieldForm">
          <label>
            联系日期
            <input
              type="date"
              value={day}
              onChange={(e) => Day(e.target.value)}
            />
          </label>
          <label>
            联系方式
            <select value={channel} onChange={(e) => Channel(e.target.value)}>
              {["到访", "电话", "线上", "其他"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            本次沟通
            <textarea
              rows={3}
              maxLength={1600}
              value={body}
              onChange={(e) => Body(e.target.value)}
              placeholder="聊了什么？对方确认了什么？下一步由谁做？"
            />
          </label>
          <div className="actions">
            <button
              type="button"
              className="btn primary"
              disabled={busy || !day || !body.trim()}
              onClick={() => change()}
            >
              保存联系记录
            </button>
            <button
              type="button"
              className="textBtn"
              onClick={() => Edit(false)}
            >
              取消
            </button>
          </div>
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error}{" "}
          <button
            type="button"
            className="textBtn"
            onClick={() => Reload((n) => n + 1)}
          >
            重试
          </button>
        </p>
      )}
      {(rows || []).slice(0, expanded ? undefined : 3).map((r) => (
        <div key={r.id} className="historyItem">
          <div>
            <strong>{r.day}</strong> · {r.channel}
            <button
              type="button"
              className="textBtn"
              onClick={() => Confirm(r.id)}
            >
              删除
            </button>
          </div>
          <p>{r.body}</p>
          {confirm === r.id && (
            <div className="actions">
              <button
                type="button"
                className="textBtn"
                disabled={busy}
                onClick={() => change(r.id)}
              >
                确认删除记录
              </button>
              <button
                type="button"
                className="textBtn"
                onClick={() => Confirm("")}
              >
                保留
              </button>
            </div>
          )}
        </div>
      ))}
      {(rows?.length || 0) > 3 && (
        <button
          type="button"
          className="textBtn"
          onClick={() => Expand(!expanded)}
        >
          {expanded ? "收起历史" : "查看全部联系记录"}
        </button>
      )}
    </div>
  );
}
