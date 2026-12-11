"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Clipboard,
  Download,
  FileText,
  Link2,
  Search,
  X,
} from "lucide-react";
import { copyText, readJson } from "@/lib/atlas/helpers";
import {caseCompanies} from "@/lib/atlas/case-companies";
import {sourceName,type Case} from "@/lib/model";
import { Dialog, Empty } from "./common";

const stages = [
  "访前准备",
  "现场访谈",
  "试点设计",
  "上线验收",
  "交接复盘",
] as const;
type Stage = (typeof stages)[number];
type Note = {
  id: string;
  kind: "案例" | "方法";
  stage: Stage;
  title: string;
  summary: string;
  evidence: string;
  documentedFde?: boolean;
  delivery?:Pick<Case,"source"|"department"|"industry"|"tech"|"solution"|"outcome"|"transfer"|"publisher"|"pain">;
  steps: { label: string; text: string }[];
  question: string;
  deliverable: string;
  tags: string[];
  sources: {
    publisher: string;
    title: string;
    language: string;
    date?: string;
    url: string;
  }[];
};
type Collection = { reviewedOn: string; articles: Note[] };
const bookPath = "/atlas/methods/field-notes.json?v=workbench-2";
const indexPath = "/atlas/methods/reading-index.csv";
let pending: Promise<Collection> | undefined;
let saved: Collection | undefined;
function collection() {
  if (!pending)
    pending = readJson<Collection>(bookPath)
      .then((book) => {
        if (
          !book?.reviewedOn ||
          !Array.isArray(book.articles) ||
          !book.articles.length
        )
          throw new Error("资料暂未就绪");
        saved = book;
        return book;
      })
      .catch((error) => {
        pending = undefined;
        throw error;
      });
  return pending;
}
export function useFieldNotes(enabled: boolean) {
  const [data, setData] = useState<Collection | undefined>(saved),
    [error, fail] = useState(false),
    [attempt, again] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fail(false);
    collection()
      .then((book) => {
        if (active) setData(book);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [enabled, attempt]);
  const retry = useCallback(() => again((n) => n + 1), []);
  return { data, error, retry };
}
export type FieldNotes = ReturnType<typeof useFieldNotes>;
type Section = "research" | "start" | "members";
type Kind = "" | "method" | "case" | "fde";
type Options = {
  section: Section;
  kind: Kind;
  stage: Stage | "";
  q: string;
  page: number;
  industry:string;department:string;source:string;
};
const defaults: Options = {
  industry:"",department:"",source:"",
  section: "research",
  kind: "",
  stage: "",
  q: "",
  page: 1,
};
const nPerPage = 8;
function parseLocation(hash: string): Options {
  if (!/^#?methods(?:\?|$)/.test(hash)) return defaults;
  const q = new URLSearchParams(hash.split("?")[1] || ""),
    stage = q.get("stage") || "",
    kind = q.get("kind") || "",
    section = q.get("section");
  return {
    industry:q.get("industry")||"",department:q.get("department")||"",source:q.get("source")||"",
    section:
      section === "start" || section === "members" ? section : "research",
    stage: stages.find((s) => s === stage) || "",
    kind: kind === "case" || kind === "method" || kind === "fde" ? kind : "",
    q: (q.get("q") || "").slice(0, 160),
    page: Math.max(1, Math.trunc(Number(q.get("page"))) || 1),
  };
}
function locationFor(state: Options) {
  const query = new URLSearchParams();
  if (state.section !== "research") query.set("section", state.section);
  if (state.kind) query.set("kind", state.kind);
  if (state.stage) query.set("stage", state.stage);
  for(const field of ["industry","department","source"] as const)if(state[field])query.set(field,state[field]);
  if (state.q) query.set("q", state.q);
  if (state.page > 1) query.set("page", String(state.page));
  return "#methods" + (query.size ? "?" + query.toString() : "");
}
function useReadingOptions() {
  const [state, setState] = useState<Options>(() =>
    typeof window === "undefined" ? defaults : parseLocation(location.hash),
  );
  useEffect(() => {
    const follow = () => {
      if (/^#methods(?:\?|$)/.test(location.hash))
        setState(parseLocation(location.hash));
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  const update = (values: Partial<Options>) => {
    const next = { ...state, page: 1, ...values };
    setState(next);
    if (/^#methods(?:\?|$)/.test(location.hash))
      history.replaceState(history.state, "", locationFor(next));
  };
  return { state, update };
}
function simplify(text: string) {
  return text.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, "");
}
function searchable(n: Note) {
  return simplify(
    [
      n.title,n.delivery?.industry,n.delivery?.department,n.delivery?.publisher,...(n.delivery?.tech||[]),
      n.summary,
      n.stage,
      n.kind,
      n.evidence,
      ...n.tags,
      n.question,
      n.deliverable,
      ...n.steps.flatMap((s) => [s.label, s.text]),
      ...n.sources.flatMap((s) => [s.publisher, s.title]),
      n.documentedFde
        ? "FDE Forward Deployed Engineer 驻场工程师 前线部署工程师"
        : "",
    ].join(" "),
  );
}
const kindLabel = (n: Note) =>
  n.delivery && n.delivery.source!=="third_party" ? sourceName[n.delivery.source] : n.documentedFde
    ? "FDE 参与案例"
    : n.kind === "案例"
      ? "企业案例"
      : "走访方法";
function ResearchShelf({
  notes,
  state,
  update,
}: {
  notes: FieldNotes;
  state: Options;
  update: (v: Partial<Options>) => void;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const books = useMemo(
    () => (notes.data?.articles || []).map((n) => [n, searchable(n)] as const),
    [notes.data],
  );
  const tokens = state.q
    .trim()
    .split(/[\s,，、]+/)
    .map(simplify)
    .filter(Boolean);
  const filtered = books
    .filter(
      ([n, hay]) =>
        (!state.stage || n.stage === state.stage) &&
        (!state.kind ||
          (state.kind === "case" && n.kind === "案例") ||
          (state.kind === "method" && n.kind === "方法") ||
          (state.kind === "fde" && n.documentedFde)) &&
        (["industry","department","source"] as const).every(k=>!state[k]||n.delivery?.[k]===state[k]) &&
        tokens.every((t) => hay.includes(t)),
    )
    .map(([n]) => n);
  const pages = Math.max(1, Math.ceil(filtered.length / nPerPage)),
    page = Math.min(state.page, pages);
  const dirty = !!(state.q || state.kind || state.stage || state.industry || state.department || state.source);
  function changePage(n: number) {
    update({ page: n });
    requestAnimationFrame(() =>
      anchor.current?.scrollIntoView({ block: "start" }),
    );
  }
  return (
    <section className="readingShelf" aria-label="检索经验与方法">
      <div className="readingTools">
        <label className="readingSearch">
          <Search size={18} />
          <input
            aria-label="搜索经验与方法"
            type="search"
            maxLength={160}
            value={state.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="搜企业、工作难题或原文机构"
          />
          {state.q && (
            <button
              type="button"
              aria-label="清空资料搜索"
              onClick={() => update({ q: "" })}
            >
              <X size={16} />
            </button>
          )}
        </label>
        <label className="readingSelect">
          <span>资料类型</span>
          <select
            value={state.kind}
            onChange={(e) => update({ kind: e.target.value as Kind, industry:"",department:"",source:"" })}
          >
            <option value="">全部类型</option>
            <option value="method">走访方法</option>
            <option value="case">企业案例</option>
            <option value="fde">FDE 参与案例</option>
          </select>
        </label>
        <label className="readingSelect">
          <span>走访阶段</span>
          <select
            value={state.stage}
            onChange={(e) =>
              update({ stage: e.target.value as Options["stage"] })
            }
          >
            <option value="">全部阶段</option>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      {(state.kind==="case"||state.kind==="fde")&&<div className="case-facets">{([["industry","全部行业"],["department","全部部门"],["source","全部来源"]] as const).map(([key,title])=><select key={key} aria-label={title} value={state[key]} onChange={e=>update({[key]:e.target.value})}><option value="">{title}</option>{[...new Set(books.flatMap(([n])=>n.delivery?.[key]?[n.delivery[key]]:[]))].sort().map(x=><option key={x} value={x}>{key==="source"?sourceName[x]:x}</option>)}</select>)}</div>}
      <div className="readingSubjects">
        <span>常用主题</span>
        {["珠海", "质检", "仓储", "工单", "验收"].map((tag) => (
          <button
            key={tag}
            onClick={() => update({ q: state.q === tag ? "" : tag })}
            aria-pressed={state.q === tag}
          >
            {tag}
          </button>
        ))}
      </div>
      <div className="readingResult" ref={anchor}>
        <span role="status">
          {notes.data
            ? "共 " +
              filtered.length +
              " 篇" +
              (dirty ? "匹配资料" : "收录资料")
            : notes.error
              ? "暂时无法读取资料"
              : "正在读取资料…"}
        </span>
        {dirty && (
          <button className="textBtn" onClick={() => update(defaults)}>
            清除条件
          </button>
        )}
        {notes.data && (
          <a
            className="readingDownload"
            href={indexPath}
            download="工作台-走访资料与来源.csv"
          >
            <Download size={15} />
            下载全部资料索引
          </a>
        )}
      </div>
      {notes.error ? (
        <p className="error" role="alert">
          资料暂时无法载入。{" "}
          <button className="textBtn" onClick={notes.retry}>
            重新载入资料
          </button>
        </p>
      ) : !notes.data ? null : !filtered.length ? (
        <Empty title="没有找到匹配资料">
          <button className="btn" onClick={() => update(defaults)}>
            显示全部资料
          </button>
        </Empty>
      ) : (
        <>
          <div className="readingList">
            {filtered.slice((page - 1) * nPerPage, page * nPerPage).map((n) => (
              <a className="readingRow" href={"#guide/" + n.id} key={n.id}>
                <span
                  className={
                    "readingKind " + (n.kind === "案例" ? "exampleKind" : "")
                  }
                >
                  <span>
                    {n.kind === "案例" ? (
                      <BookOpen size={15} />
                    ) : (
                      <FileText size={15} />
                    )}{" "}
                    {kindLabel(n)}
                  </span>
                  <small>{n.stage}</small>
                </span>
                <div className="readingRowText">
                  <h2>{n.title}</h2>
                  <p>{n.summary}</p>
                  <small>
                    {n.sources[0]?.publisher||n.delivery?.publisher} <span aria-hidden="true">·</span>{" "}
                    {n.tags.slice(0, 2).join(" / ")}
                  </small>
                </div>
              </a>
            ))}
          </div>
          {pages > 1 && (
            <div className="pager readingPager">
              <span>
                第 {page} / {pages} 页
              </span>
              <button
                className="btn"
                disabled={page === 1}
                onClick={() => changePage(page - 1)}
              >
                上一页资料
              </button>
              <button
                className="btn"
                disabled={page === pages}
                onClick={() => changePage(page + 1)}
              >
                下一页资料
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
export function ReadingLibrary({
  notes,
  starter,
  community,
}: {
  notes: FieldNotes;
  starter: React.ReactNode;
  community: React.ReactNode;
}) {
  const { state, update } = useReadingOptions();
  const sections: [Section, string][] = [
    ["research", "收录资料"],
    ["start", "本站入门"],
    ["members", "成员分享"],
  ];
  const stats = useMemo(() => {
    const ns = notes.data?.articles || [];
    return {
      cases: ns.filter((n) => n.kind === "案例").length,
      methods: ns.filter((n) => n.kind === "方法").length,
      sources: new Set(ns.flatMap((n) => n.sources.map((s) => s.url))).size,
    };
  }, [notes.data]);
  return (
    <>
      <nav className="readingTabs" aria-label="方法库栏目">
        {sections.map(([section, label]) => (
          <a
            key={section}
            href={locationFor({ ...state, section, page: state.page })}
            aria-current={state.section === section ? "page" : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
      {state.section === "members" ? (
        community
      ) : state.section === "start" ? (
        starter
      ) : (
        <>
          {notes.data && (
            <div className="readingCoverage">
              <span>
                <strong>{stats.cases}</strong> 个企业案例
              </span>
              <span>
                <strong>{stats.methods}</strong> 种走访方法
              </span>
              <span>
                <strong>{stats.sources}</strong> 份原文
              </span>
              <small>公开原文核对于 {notes.data.reviewedOn}</small>
            </div>
          )}
          <ResearchShelf state={state} update={update} notes={notes} />
        </>
      )}
    </>
  );
}
function visitText(note: Note) {
  return [
    note.title,
    "现场提问",
    note.question,
    "现场做法",
    ...note.steps.map((s, i) => i + 1 + ". " + s.label + "　" + s.text),
    "建议带走",
    note.deliverable,
    "原始出处",
    ...note.sources.map((s) => s.publisher + " · " + s.title + "\n" + s.url),
  ].join("\n");
}
export function ReadingPanel({
  id,
  close,
  notes,
}: {
  id: string;
  close: () => void;
  notes: FieldNotes;
}) {
  const n = notes.data?.articles.find((n) => n.id === id);
  const [message, notify] = useState("");
  async function copy(s: string, success: string) {
    try {
      await copyText(s);
      notify(success);
    } catch (e) {
      notify((e as Error).message);
    }
  }
  return (
    <Dialog
      title={
        n?.title ||
        (notes.error
          ? "资料读取失败"
          : notes.data
            ? "未找到这篇资料"
            : "正在读取资料…")
      }
      caption={n ? kindLabel(n) + " · " + n.stage : "收录资料"}
      close={close}
    >
      {n ? (
        <article className="articleBody researchArticle">
          <p className="articleLead">{n.summary}</p>
          {caseCompanies.filter(x=>x.guide===n.id).map(x=><a className="btn soft" key={x.company} href={"/#company/"+x.company}>查看企业档案 · {x.name}</a>)}
          <section className="researchEvidence">
            <h3>{n.kind === "案例" ? "案例记录" : "原文方法要点"}</h3>
            <p>{n.evidence}</p>
            {n.delivery&&<details><summary>{sourceName[n.delivery.source]} · {n.delivery.industry} · {n.delivery.department}</summary>{[["现场痛点",n.delivery.pain],["实施方案",n.delivery.solution],["成效与量化口径",n.delivery.outcome],["中国企业迁移场景",n.delivery.transfer],["技术与方法",n.delivery.tech.join("、")]].map(([label,value])=><div key={label}><h4>{label}</h4><p>{value}</p></div>)}</details>}
            <button
              className="sourceJump"
              onClick={() =>
                document
                  .getElementById("reading-sources")
                  ?.scrollIntoView({ block: "start" })
              }
            >
              {n.sources.length?"查看原始出处（"+n.sources.length+"）":"查看资料来源"}
            </button>
          </section>
          <section>
            <h3>走访时可以这样做</h3>
            <ol className="researchSteps">
              {n.steps.map((s) => (
                <li key={s.label}>
                  <strong>{s.label}</strong>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </section>
          <section className="researchPrompt">
            <h3>现场提问</h3>
            <p>{n.question}</p>
            <h3>建议带走</h3>
            <p>{n.deliverable}</p>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => copy(visitText(n), "走访提纲和出处已复制")}
              >
                <Clipboard size={15} />
                复制走访提纲
              </button>
              <button
                className="btn"
                onClick={() =>
                  copy(
                    new URL("/#guide/" + n.id, location.origin).href,
                    "这篇资料的链接已复制",
                  )
                }
              >
                <Link2 size={15} />
                复制这篇链接
              </button>
            </div>
            <small role="status" className="readingFeedback">
              {message}
            </small>
          </section>
          <section id="reading-sources">
            <h3>原始出处</h3>
            {!n.sources.length&&<p>{n.delivery?.publisher} · {sourceName[n.delivery?.source||""]}</p>}
            <ul className="readingSources">
              {n.sources.map((s) => (
                <li key={s.url}>
                  <span>
                    {s.publisher} · {s.language}
                    {s.date && " · " + s.date}
                  </span>
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
            <small className="readingAttribution">
              原文要点由粤访整理。现场做法、提问和交付物供你准备走访时选用。
            </small>
          </section>
        </article>
      ) : (
        <div className="articleBody">
          {notes.error ? (
            <button className="btn" onClick={notes.retry}>
              重新载入资料
            </button>
          ) : notes.data ? (
            <a href="#methods" className="btn">
              返回经验与方法
            </a>
          ) : (
            <p role="status">正在打开收录资料…</p>
          )}
        </div>
      )}
    </Dialog>
  );
}
