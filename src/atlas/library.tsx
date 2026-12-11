"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Clock3,
  Feather,
  ChevronRight,
  Plus,
  NotebookPen,
} from "lucide-react";
import { ReadingLibrary, ReadingPanel, type FieldNotes } from "./field-reading";
import { guides } from "@/lib/atlas/guide";
import { readJson, mutate, date } from "@/lib/atlas/helpers";
import type { Story, Mine, Company, Summary } from "@/lib/atlas/types";
import { useEntries } from "./catalog";
import { type TripTools } from "./itinerary";
import { BackupPanel } from "./backup";
import { PrivateClientPanel } from "./private-client";
import { PersonalBoard } from "./followups";
import { Dialog, Login, Empty } from "./common";

export function Library({
  signed,
  rev,
  notes,
}: {
  signed: boolean;
  rev: number;
  notes: FieldNotes;
}) {
  return (
    <div className="altPage methodPage">
      <header className="altTitle">
        <div>
          <h1>案例与走访方法</h1>
          <p>
            找一个跟客户相似的案例，带着具体问题进现场。试点结束后，再回来核对验收与交接。
          </p>
        </div>
        {signed ? (
          <a href="#write" className="btn primary">
            <Plus size={16} />
            写走访经验
          </a>
        ) : (
          <Login where="#write" label="登录写经验" />
        )}
      </header>
      <ReadingLibrary
        notes={notes}
        starter={<StarterGuides />}
        community={<CommunityShelf rev={rev} />}
      />
    </div>
  );
}
function StarterGuides() {
  return (
    <div className="guideGrid">
      {guides.map((g) => (
        <a className="guide" key={g.id} href={"#guide/" + g.id}>
          <div className="guideMeta">
            <span>{g.topic}</span>
            <span>
              <Clock3 size={13} />
              {g.time}
            </span>
          </div>
          <h2>{g.title}</h2>
          <p>{g.lead}</p>
          <span className="guideLink">
            阅读方法 <ArrowUpRight size={15} />
          </span>
        </a>
      ))}
    </div>
  );
}
function CommunityShelf({ rev }: { rev: number }) {
  const [page, setPage] = useState(0),
    [items, setItems] = useState<Story[]>([]),
    [more, setMore] = useState(false),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    readJson<{ rows: Story[]; more: boolean }>(
      "/api/field?view=stories&offset=" + page * 12,
    )
      .then((d) => {
        if (active) {
          setItems(d.rows);
          setMore(d.more);
          setError("");
        }
      })
      .catch(() => active && setError("暂时无法读取社区经验。"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, rev]);
  return (
    <div className="communityShelf">
      <div className="sectionTitle libraryTitle">
        <h2>成员公开的走访经验</h2>
        <Feather size={20} />
      </div>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : loading ? (
        <p>正在读取…</p>
      ) : !items.length ? (
        <Empty title="暂无公开经验">
          完成一次走访后，可以把可公开的做法留给下一位成员。
        </Empty>
      ) : (
        <div className="storyList">
          {items.map((s) => (
            <a key={s.id} href={"#story/" + s.id}>
              <span className="storyIcon">
                <NotebookPen size={21} />
              </span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <small>
                  {s.byline || "匿名贡献"} · {date(s.created)}
                </small>
              </div>
              <ChevronRight size={16} />
            </a>
          ))}
        </div>
      )}
      {(page > 0 || more) && (
        <div className="pager">
          <button
            className="btn"
            disabled={!page}
            onClick={() => setPage(page - 1)}
          >
            上一页
          </button>
          <button
            className="btn"
            disabled={!more}
            onClick={() => setPage(page + 1)}
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
export function GuidePanel({
  id,
  close,
  notes,
}: {
  id: string;
  close: () => void;
  notes: FieldNotes;
}) {
  const guide = guides.find((g) => g.id === id);
  if (!guide)
    return <ReadingPanel key={id} id={id} close={close} notes={notes} />;
  return (
    <Dialog title={guide.title} caption="编辑方法 · 免费阅读" close={close}>
      {guide && (
        <article className="articleBody">
          <p className="articleLead">{guide.lead}</p>
          {guide.sections.map(([title, p]) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>{p}</p>
            </section>
          ))}
        </article>
      )}
    </Dialog>
  );
}
export function StoryPanel({
  id,
  close,
  changed,
}: {
  id: string;
  close: () => void;
  changed: () => void;
}) {
  const [story, setStory] = useState<Story | null>(null),
    [err, setErr] = useState(""),
    [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    readJson<Story>("/api/field?view=stories&id=" + encodeURIComponent(id))
      .then((v) => active && setStory(v))
      .catch(() => active && setErr("这篇分享已撤下或暂时不可用。"));
    return () => {
      active = false;
    };
  }, [id]);
  async function withdraw() {
    setBusy(true);
    try {
      await mutate({ action: "unpublish", id });
      changed();
      close();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={story?.title || "社区走访经验"}
      caption="成员分享 · 免费阅读"
      close={close}
    >
      <article className="articleBody">
        {err && <p className="error">{err}</p>}
        {story && (
          <>
            <small>
              {story.byline || "匿名贡献"} · {date(story.created)}
            </small>
            <p className="prewrap">{story.body}</p>
            {story.company && (
              <a className="textBtn" href={"#company/" + story.company}>
                查看关联企业 <ChevronRight size={14} />
              </a>
            )}
            {!!story.mine && (
              <div className="actions">
                {confirm ? (
                  <>
                    <button className="btn" disabled={busy} onClick={withdraw}>
                      确认撤下
                    </button>
                    <button
                      className="textBtn"
                      onClick={() => setConfirm(false)}
                    >
                      取消
                    </button>
                  </>
                ) : (
                  <button className="textBtn" onClick={() => setConfirm(true)}>
                    撤下我的分享
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </article>
    </Dialog>
  );
}
export function WritePanel({
  signed,
  company,
  close,
  published,
}: {
  signed: boolean;
  company?: Company;
  close: () => void;
  published: (id: string) => void;
}) {
  const [title, T] = useState(""),
    [body, B] = useState(""),
    [byline, N] = useState(""),
    [show, S] = useState(false),
    [consent, C] = useState(false),
    [err, E] = useState(""),
    [busy, Q] = useState(false),
    [sid] = useState(() => globalThis.crypto?.randomUUID?.() || "");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    Q(true);
    E("");
    try {
      const r = await mutate({
        action: "publish",
        id: sid,
        title,
        body,
        company: company?.id || "",
        showName: show,
        byline,
        consent,
      });
      published(r.id || sid);
    } catch (e) {
      E((e as Error).message);
    } finally {
      Q(false);
    }
  }
  return (
    <Dialog title="分享走访经验" caption="社区方法库" close={close}>
      {signed ? (
        <form className="articleBody fieldForm" onSubmit={submit}>
          {company && <p>关联企业　{company.n}</p>}
          <label>
            标题
            <input
              required
              minLength={4}
              maxLength={64}
              value={title}
              onChange={(e) => T(e.target.value)}
              placeholder="例如 怎样和质量负责人确定试点样本"
            />
          </label>
          <label>
            正文
            <textarea
              rows={8}
              required
              minLength={40}
              maxLength={4000}
              value={body}
              onChange={(e) => B(e.target.value)}
              placeholder="写下背景、做法和可复用的经验，至少 40 个字。"
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => S(e.target.checked)}
            />
            公开团队名或昵称
          </label>
          {show && (
            <label>
              公开署名
              <input
                required
                maxLength={32}
                value={byline}
                onChange={(e) => N(e.target.value)}
              />
            </label>
          )}
          <label className="check">
            <input
              required
              type="checkbox"
              checked={consent}
              onChange={(e) => C(e.target.checked)}
            />
            我有权公开这些内容，同意所有人免费阅读
          </label>
          <p className="sub">
            请去除客户个人联系方式、报价和保密信息。发布后可在「我的走访」撤下。
          </p>
          {err && (
            <p className="error" role="alert">
              {err}
            </p>
          )}
          <button className="btn primary" disabled={busy}>
            {busy ? "正在发布" : "公开发表"}
          </button>
        </form>
      ) : (
        <div className="articleBody">
          <p>登录后可以发表经验，并在其他设备管理自己的分享。</p>
          <Login
            where={"#write" + (company ? "/" + company.id : "")}
            label="登录发表"
          />
        </div>
      )}
    </Dialog>
  );
}
export function MinePage({
  signed,
  names: currentNames,
  tools,
  rev,
  meta,
  editor,
}: {
  meta: Summary;
  editor: string;
  signed: boolean;
  names: Map<string, Company>;
  tools: TripTools;
  rev: number;
}) {
  const [data, setData] = useState<Mine | null>(null),
    [error, setError] = useState("");
  const reload = useCallback(() => {
    readJson<Mine>("/api/field?view=mine")
      .then((x) => {
        setData(x);
        setError("");
      })
      .catch(() => setError("当前无法读取你的记录。"));
  }, []);
  useEffect(() => {
    if (signed) reload();
  }, [signed, rev, reload]);
  const entries = useEntries(
    data
      ? [...data.plans, ...data.visits, ...data.followups, ...data.history].map(
          (r) => r.company,
        )
      : [],
  );
  const names = useMemo(() => {
    const map = new Map(currentNames);
    for (const [id, entry] of Object.entries(entries.data || {}))
      map.set(id, entry.card);
    return map;
  }, [currentNames, entries.data]);
  return (
    <div className="altPage">
      <header className="altTitle">
        <div>
          <div className="overline">
            <NotebookPen size={15} /> 个人工作区
          </div>
          <h1>客户跟进</h1>
          <p>安排下一次联系，查看自己的走访计划和项目进度。</p>
        </div>
      </header>
      {!signed ? (
        <div className="welcome">
          <BookOpen size={30} />
          <h2>登录后查看自己的走访</h2>
          <p>同一账号的记录会在手机和电脑间同步。</p>
          <Login where="#mine" label="登录我的走访" />
        </div>
      ) : error ? (
        <p className="error">
          {error}{" "}
          <button className="textBtn" onClick={reload}>
            重试
          </button>
        </p>
      ) : data ? (
        <>
          <PersonalBoard data={data} names={names} />
          {entries.error && (
            <button className="textBtn" onClick={entries.retry}>
              重试读取企业名称
            </button>
          )}
          {data.history.length > 0 && (
            <section className="mineBlock">
              <h2>
                最近联系 <small>{data.history.length}</small>
              </h2>
              {data.history.slice(0, 8).map((h) => {
                const custom = data.clients.find((c) => c.id === h.company);
                return (
                  <a
                    key={h.id}
                    className="mineRow recentContact"
                    href={
                      custom
                        ? "#mine/client/" + custom.id
                        : "#company/" + h.company + "/history"
                    }
                  >
                    <strong>
                      {custom?.name || names.get(h.company)?.n || "打开档案"}
                    </strong>
                    <span>
                      {h.day} · {h.channel}
                    </span>
                    <small>{h.body}</small>
                  </a>
                );
              })}
            </section>
          )}
          <BackupPanel tools={tools} done={reload} />
          {editor &&
            (editor === "new" || data.clients.some((c) => c.id === editor)) && (
              <PrivateClientPanel
                key={editor}
                client={data.clients.find((c) => c.id === editor)}
                tools={tools}
                onHistory={reload}
                meta={meta}
                done={() => {
                  location.hash = "mine";
                  reload();
                  tools.reload();
                }}
              />
            )}
          {editor &&
            editor !== "new" &&
            !data.clients.some((c) => c.id === editor) && (
              <Dialog
                title="未在你的清单中找到这个客户"
                close={() => {
                  location.hash = "mine";
                }}
              >
                <div className="articleBody">
                  <a className="btn" href="#mine">
                    返回我的走访
                  </a>
                </div>
              </Dialog>
            )}
          {[
            {
              name: "有效计划",
              rows: data.plans.map((p) => ({
                id: p.company,
                label: "有效至 " + date(p.expires),
              })),
            },
            {
              name: "走访记录",
              rows: data.visits.map((p) => ({
                id: p.company,
                label: p.stage + " · " + date(p.updated),
              })),
            },
          ].map((group) => (
            <section className="mineBlock" key={group.name}>
              <h2>
                {group.name} <small>{group.rows.length}</small>
              </h2>
              {group.rows.length ? (
                group.rows.map((r) => (
                  <a key={r.id} className="mineRow" href={"#company/" + r.id}>
                    <strong>{names.get(r.id)?.n || "查看企业"}</strong>
                    <span>{r.label}</span>
                    <ChevronRight size={15} />
                  </a>
                ))
              ) : (
                <p className="sub">这里还没有记录。</p>
              )}
            </section>
          ))}
          <section className="mineBlock">
            <h2>
              我的公开经验 <small>{data.stories.length}</small>
            </h2>
            {data.stories.map((s) => (
              <a key={s.id} href={"#story/" + s.id} className="mineRow">
                <strong>{s.title}</strong>
                <span>{date(s.created)}</span>
                <ChevronRight size={15} />
              </a>
            ))}
            {!data.stories.length && (
              <a className="textBtn" href="#write">
                写下第一篇方法 <ChevronRight size={14} />
              </a>
            )}
          </section>
        </>
      ) : (
        <p>正在加载…</p>
      )}
    </div>
  );
}
