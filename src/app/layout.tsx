import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import "./globals.css";

const description =
  "Backend Python developer building APIs, async pipelines and LLM apps, and measuring whether they actually work. SWE intern, 2027 batch.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://aayushshrma.me"),
  title: "Aayush Sharma · Backend Python Developer",
  description,
  openGraph: {
    title: "Aayush Sharma · Backend Python Developer",
    description,
    images: ["/og-avatar.jpg"],
  },
  twitter: { card: "summary", creator: "@Aayush9139" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
