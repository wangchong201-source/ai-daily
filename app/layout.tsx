import type { Metadata } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono, Noto_Sans_SC } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { getArchive } from "@/lib/data";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
});

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host =
    incoming.get("x-forwarded-host") ??
    incoming.get("host") ??
    "127.0.0.1:3000";
  const protocol =
    incoming.get("x-forwarded-proto") ??
    (host.startsWith("127.0.0.1") || host.startsWith("localhost")
      ? "http"
      : "https");
  const metadataBase = new URL(`${protocol}://${host}`);
  const title = "AI 日报｜AI 热点与 Agent 技术";
  const description =
    "每日从 GitHub 与官方来源筛选 AI 热点、Agent 技术、开源项目和工具更新。";
  const image = new URL("/og.png", metadataBase).toString();

  return {
    metadataBase,
    title: {
      default: title,
      template: "%s｜AI 日报",
    },
    description,
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "zh_CN",
      siteName: "AI 日报",
      images: [{ url: image, width: 1731, height: 877, alt: "AI 日报" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const archive = await getArchive();

  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoSansSC.variable}`}
      >
        <SiteHeader issues={archive.issues} />
        {children}
        <footer className="site-footer">
          <div>
            <strong>AI 日报</strong>
            <p>每天 08:00，把真正值得关注的 AI 信号交到你手上。</p>
          </div>
          <div className="footer-note">
            <span>保留原始标题与简介</span>
            <span>来源可追溯</span>
            <span>规则自动审核</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
