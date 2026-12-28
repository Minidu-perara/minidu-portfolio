import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { OpeningScript } from "@/components/home/opening";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";
import { profile } from "@/content/profile";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: profile.seo.title, template: `%s · ${profile.name}` },
  description: profile.seo.description,
  authors: [{ name: profile.name, url: profile.website }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title: profile.seo.title,
    description: profile.seo.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#07080f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={schibsted.variable} suppressHydrationWarning>
      <body>
        <OpeningScript />
        <a
          href="#main"
          className="button sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:px-5 focus:py-2.5"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <SiteHeader />
        <div className="flex min-h-dvh flex-col">{children}</div>
      </body>
    </html>
  );
}
