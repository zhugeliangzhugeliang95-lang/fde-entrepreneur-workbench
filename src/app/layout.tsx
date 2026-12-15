import "./globals.css";
import "@/atlas/yuefang.css";
import "@/workbench/fielddesk/fielddesk.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";


export const metadata: Metadata = {
  title: "FDE 创业者生态工作台",
  description: "双轨实战案例库（中小企业快赢样板 + 大厂迁移）、全国 FDE 招聘与面经库、72h 诊断敲门砖、26 项标准服务与 5.6 万家企业走访接单闭环。",
  manifest: "/manifest.json",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "FDE 工作台", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = {
  themeColor: "#101113", width: "device-width", initialScale: 1, viewportFit: "cover"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN" className="dark" suppressHydrationWarning><body>{children}<ServiceWorkerRegistration /></body></html>;
}
