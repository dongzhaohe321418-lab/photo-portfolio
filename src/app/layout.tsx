import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import site from "../../content/site.json";
import "./globals.css";

const serif = localFont({ src: "../fonts/serif.woff2", weight: "400 700", variable: "--font-serif-sc", display: "swap" });
const pencil = localFont({ src: "../fonts/pencil.woff2", variable: "--font-pencil", display: "swap", preload: false });
const edge = localFont({ src: "../fonts/edge.woff2", weight: "600", variable: "--font-edge", display: "swap", preload: false });

const url = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const description = "新西兰、悉尼、日本与英国的照片，铺在看片台上，一格一格看。";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: `${site.title}，摄影集`,
  description,
  openGraph: { title: site.title, description, images: [`${url}/og.jpg`], locale: "zh_CN", type: "website" },
};

export const viewport: Viewport = { themeColor: "#262626" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className={`${serif.variable} ${pencil.variable} ${edge.variable}`}>
      <body>{children}</body>
    </html>
  );
}
