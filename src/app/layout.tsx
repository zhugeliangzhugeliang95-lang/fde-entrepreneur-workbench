import "./globals.css";
import "@/atlas/yuefang.css";
import "@/workbench/fielddesk/fielddesk.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";


export const metadata: Metadata = {
  title: "FDE 创业者工作台",
  description: "查企业、排走访行程、记录客户跟进与项目交付。",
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
