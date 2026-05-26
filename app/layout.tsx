import type { Metadata } from "next";
import { Noto_Serif_KR, Noto_Sans_KR } from "next/font/google";
import { Providers } from "@/components/Providers";
import { SiteFooter } from "@/components/SiteFooter";
import { cn } from "@/lib/utils";
import "./globals.css";

const notoSans = Noto_Sans_KR({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoSerif = Noto_Serif_KR({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: "작가 되기 습관 만들기 | 웹 집필 습관",
  description:
    "노트북 브라우저에서 바로 쓰는 웹소설 집필 습관 만들기. 100일 × 3작품, 로그라인과 메인글 습관.",
  metadataBase: new URL("http://localhost:3000"),
  openGraph: {
    title: "작가 되기 습관 만들기",
    description: "브라우저에서 매일 쌓는 100일 집필 습관",
    type: "website",
    locale: "ko_KR",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#EA580C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={cn("h-full", notoSans.variable, notoSerif.variable)}>
      <body className="min-h-full flex flex-col antialiased bg-background text-foreground">
        <Providers>
          {children}
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
