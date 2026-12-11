import type { Archive, Company, Fact } from "@/lib/atlas/types";
import { Building2, ArrowUpRight } from "lucide-react";
export function CompanyFacts({ info }: { info: Archive }) {
  const f = info.facts;
  if (
    !f ||
    ![f.profile, f.industry, f.ticker, f.website, f.officialName].some(Boolean)
  )
    return null;
  const rows: [string, Fact | undefined][] = [
    ["公开全称", f.officialName],
    ["所属行业", f.industry],
    ["证券代码", f.ticker],
    ["企业网站", f.website],
  ];
  return (
    <section className="factsPanel">
      <h3>
        <Building2 size={18} />
        公司资料
      </h3>
      {f.profile && (
        <p>
          {f.profile.value}{" "}
          <a
            className="factRef"
            href={f.profile.url}
            target="_blank"
            rel="noreferrer"
          >
            出处 ↗
          </a>
        </p>
      )}
      <dl>
        {rows.map(
          ([k, v]) =>
            v && (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  {k === "企业网站" ? (
                    <a href={v.value} rel="noreferrer" target="_blank">
                      {new URL(v.value).hostname.replace(/^www\./, "")}{" "}
                      <ArrowUpRight size={12} />
                    </a>
                  ) : (
                    v.value
                  )}{" "}
                  <a
                    className="factRef"
                    title={v.date + " 资料来源"}
                    href={v.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    出处 ↗
                  </a>
                </dd>
              </div>
            ),
        )}
      </dl>
    </section>
  );
}
export function industryQuestion(c: Company, d?: Archive) {
  const s = [c.n, c.i, d?.facts?.industry?.value, d?.facts?.profile?.value]
    .filter(Boolean)
    .join(" ");
  if (/印制电路|线路板|电路板|PCB/i.test(s))
    return "请质量或制造负责人选一批出现异常的线路板，从检测报告倒查工序、批次和参数。哪些记录要跨系统核对？可以用脱敏历史批次试做检索，并比较追溯用时。";
  if (/物流|货运|供应链管理|仓储/.test(s))
    return "可以请调度或仓库负责人拿一票最近的异常订单，跟着它走一遍签收、补单和对账。哪些信息要再次录入？先选一个环节测量处理时长。";
  if (/齿轮|电磁阀|轴承|机械制造|精密机械/.test(s))
    return "请生产负责人挑一张返工单，看看图纸版本、机台记录与质检结论怎样关联。能否先在一个工位验证减少查找和复核时间？";
  if (/软件开发|软件和信息技术|信息系统集成/.test(s))
    return "可请交付负责人回顾一张最近的客户工单。从受理到上线，哪个交接环节最常等待资料？先选一类工单，用脱敏记录检验分类和检索效果。";
  return "";
}
