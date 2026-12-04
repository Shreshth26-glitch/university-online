import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import siteData from "@/data/site.json";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${siteData.site.name} | ${siteData.site.tagline}`,
  description: siteData.site.description,
  metadataBase: new URL(siteData.site.url),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--primary)] focus:text-[var(--primary-contrast)] focus:font-semibold focus:rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:shadow-lg"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
