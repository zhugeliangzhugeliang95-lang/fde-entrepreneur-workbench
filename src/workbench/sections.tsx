import { href, fieldUrl } from "@/lib/navigate";
import {
  Library,
  ClipboardList,
  BookOpen,
  Building2,
  MapPinned,
  Route,
  Users,
  UserRound,
  NotebookPen,
  BriefcaseBusiness,
  Layers3,
  BadgeCheck,
  Globe2
} from "lucide-react";

export function SectionNav({ area, active }: { area: string; active: string }) {
  const groups = {
    opportunities: [
      ["cases", "双轨案例库", href("opportunities", "cases"), Layers3],
      ["jobs", "FDE 招聘库", href("opportunities", "jobs"), BadgeCheck],
      ["orders", "项目接单大厅", href("opportunities", "orders"), BriefcaseBusiness],
      ["benchmarks", "全球 40 标杆对标", href("opportunities", "benchmarks"), Globe2],
      ["directory", "5.6W 企业名录", fieldUrl("directory"), Building2],
      ["points", "点位地图", fieldUrl("points"), MapPinned],
      ["trip", "走访行程", fieldUrl("trip"), Route]
    ],
    learn: [
      ["resources", "课件 · 实验 · 面经", href("learn", "all"), NotebookPen],
      ["intel", "118条实战资料", href("learn", "intel"), Library],
      ["fieldkit", "陌拜手册", href("learn", "fieldkit"), ClipboardList],
      ["methods", "走访方法与故事", fieldUrl("methods"), BookOpen]
    ],
    me: [
      ["account", "会员 · 认证与探针底座", href("me"), UserRound],
      ["mine", "客户跟进 CRM", fieldUrl("mine"), Users],
      ["recap", "访后复盘", href("me", "recap"), NotebookPen]
    ]
  } as const;
  const links = groups[area as keyof typeof groups];
  if (!links) return null;
  return (
    <nav className="section-nav" aria-label="栏目导航">
      {links.map(([key, label, url, Icon]) => (
        <a key={key} href={url} aria-current={active === key ? "page" : undefined}>
          <Icon size={15} />
          {label}
        </a>
      ))}
    </nav>
  );
}
