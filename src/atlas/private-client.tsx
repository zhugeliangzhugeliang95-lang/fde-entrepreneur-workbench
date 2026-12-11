"use client";
import { useState } from "react";
import type { Company, PrivateClient, Summary } from "@/lib/atlas/types";
import { area, copyText, mutate, norm } from "@/lib/atlas/helpers";
import { useIndex } from "./catalog";
import { TripButton, type TripTools } from "./itinerary";
import { ContactHistory } from "./history";
import { Dialog } from "./common";
export function PrivateClientPanel({
  client,
  tools,
  onHistory,
  meta,
  done,
}: {
  client?: PrivateClient;
  tools: TripTools;
  onHistory: () => void;
  meta: Summary;
  done: () => void;
}) {
  const [id] = useState(() => client?.id || crypto.randomUUID()),
    [name, Name] = useState(client?.name || ""),
    [province, Province] = useState(client?.province || "广东"),
    [city, City] = useState(client?.city || ""),
    [address, Address] = useState(client?.address || ""),
    [priority, Priority] = useState(client?.priority || "一般"),
    [due, Due] = useState(client?.due || ""),
    [note, Note] = useState(client?.note || ""),
    [error, ErrorMessage] = useState(""),
    [busy, Busy] = useState(false),
    [confirm, Confirm] = useState(false),
    [copied, Copied] = useState(false);
  const q = norm(name);
  const index = useIndex(
    q.length >= 2 ? meta.provinces[province]?.code || "" : "",
  );
  const matches: Company[] = [];
  let exact: Company | undefined;
  if (q.length >= 2)
    for (const c of index.rows) {
      if (c.v !== province && !c.also?.some((a) => a.v === province)) continue;
      const key = norm(c.n);
      if (key === q || c.aliases?.some((n) => norm(n) === q)) {
        exact = c;
        break;
      }
      if (matches.length < 3 && key.includes(q)) matches.push(c);
    }
  async function save(remove = false) {
    if (busy) return;
    Busy(true);
    ErrorMessage("");
    try {
      await mutate({
        action: remove ? "deleteClient" : "saveClient",
        id,
        name,
        province,
        city,
        address,
        priority,
        due,
        note,
      });
      done();
    } catch (e) {
      ErrorMessage((e as Error).message);
    } finally {
      Busy(false);
    }
  }
  const query = encodeURIComponent(address || name),
    region = encodeURIComponent(city || province);
  return (
    <Dialog
      title={client ? "编辑自建客户" : "添加客户"}
      caption="我的清单 · 仅自己可见"
      close={() => {
        location.hash = "mine";
      }}
    >
      <form
        className="articleBody fieldForm clientForm"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label>
          企业全称
          <input
            required
            maxLength={140}
            value={name}
            onChange={(e) => Name(e.target.value)}
            placeholder="输入企业全称，自动核对同省名录"
          />
        </label>
        <div className="followGrid">
          <label>
            省份
            <select
              value={province}
              onChange={(e) => {
                Province(e.target.value);
                City("");
              }}
            >
              {Object.keys(meta.provinces).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            地市
            <input
              maxLength={50}
              value={city}
              onChange={(e) => City(e.target.value)}
              placeholder="可稍后补充"
            />
          </label>
        </div>
        {index.error && (
          <small className="sub">同名提示暂未载入，保存时会再次核对。</small>
        )}
        {(exact || matches.length > 0) && (
          <div className="matchList">
            <strong>
              {exact ? "公开名录已有这家企业" : "名录里名称相近的企业"}
            </strong>
            {(exact ? [exact] : matches).map((c) => (
              <a key={c.id} href={"#company/" + c.id + "/followup"}>
                {c.n}
                <small>{area(c)} · 打开档案</small>
              </a>
            ))}
          </div>
        )}
        <label>
          走访地址
          <input
            value={address}
            maxLength={220}
            onChange={(e) => {
              Address(e.target.value);
              Copied(false);
            }}
            placeholder="按你掌握的信息填写，出发前确认"
          />
        </label>
        {client && (
          <div className="actions">
            <TripButton tools={tools} id={client.id} />
            <a
              className="textBtn"
              href={
                "https://www.qcc.com/web/search?key=" + encodeURIComponent(name)
              }
              rel="noreferrer"
              target="_blank"
            >
              企查查搜全称
            </a>
            <a
              className="textBtn"
              href={
                "https://uri.amap.com/search?keyword=" +
                query +
                "&city=" +
                region +
                "&view=list"
              }
              rel="noreferrer"
              target="_blank"
            >
              高德查找
            </a>
            <a
              className="textBtn"
              href={
                "https://api.map.baidu.com/place/search?query=" +
                query +
                "&region=" +
                region +
                "&output=html&src=webapp.guowen.atlas"
              }
              rel="noreferrer"
              target="_blank"
            >
              百度查找
            </a>
            <button
              type="button"
              className="textBtn"
              onClick={() =>
                copyText(
                  [name, province, city, address].filter(Boolean).join("\n"),
                )
                  .then(() => Copied(true))
                  .catch((e) => ErrorMessage(e.message))
              }
            >
              {copied ? "已复制" : "复制企业信息"}
            </button>
          </div>
        )}
        <div className="followGrid">
          <label>
            优先级
            <select value={priority} onChange={(e) => Priority(e.target.value)}>
              <option>一般</option>
              <option>重点</option>
            </select>
          </label>
          <label>
            下次跟进日期
            <input
              type="date"
              value={due}
              onChange={(e) => Due(e.target.value)}
            />
          </label>
        </div>
        <label>
          跟进备忘
          <textarea
            rows={3}
            maxLength={1200}
            value={note}
            onChange={(e) => Note(e.target.value)}
          />
        </label>
        <p className="sub">你和此客户的资料仅保存在自己的账户里。</p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <div className="actions">
          <button
            className="btn primary"
            disabled={busy || !!exact || q.length < 2}
          >
            {busy ? "保存中…" : "保存客户"}
          </button>
          {client && (
            <button
              type="button"
              className="textBtn"
              onClick={() => Confirm(true)}
            >
              删除客户
            </button>
          )}
        </div>
        {confirm && (
          <div className="confirmLine">
            删除这条客户、联系记录和对应行程站点？
            <button
              type="button"
              className="textBtn"
              disabled={busy}
              onClick={() => save(true)}
            >
              确认删除
            </button>
            <button
              type="button"
              className="textBtn"
              onClick={() => Confirm(false)}
            >
              保留
            </button>
          </div>
        )}
      </form>
      {client && (
        <div className="articleBody privateHistory">
          <ContactHistory id={client.id} saved={onHistory} />
        </div>
      )}
    </Dialog>
  );
}
