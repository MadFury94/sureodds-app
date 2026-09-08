import type { Metadata } from "next";
import "./globals.css";
import "./globals-responsive.css";
import Navbar from "@/components/Navbar";
import TrendingBar from "@/components/TrendingBar";
import Footer from "@/components/Footer";
import AdSenseScript from "@/components/AdSenseScript";
import { SITE_URL, SITE_NAME } from "@/lib/config";
import { headers } from "next/headers";

const DEFAULT_DESCRIPTION =
  "Sureodds — expert football analysis, transfer news, match previews, betting tips, La Liga, EPL, UCL and AFCON coverage. Stay ahead of the game.";
const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sureodds | Football News, Betting Tips & Match Analysis",
    template: "%s | Sureodds",
  },
  description: DEFAULT_DESCRIPTION,
  // No keywords meta — Google ignores it, Bing barely weighs it, and it
  // signals keyword stuffing to auditors. Remove entirely.
  authors: [{ name: "Sureodds Editorial Team", url: SITE_URL }],
  creator: "Sureodds",
  publisher: "Sureodds",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" }
    ],
    apple: "/apple-touch-icon.png",
    shortcut: "/favicon.ico",
  },
  manifest: "/site.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Sureodds | Football News, Betting Tips & Match Analysis",
    description: DEFAULT_DESCRIPTION,
    // No hardcoded dimensions — let scrapers read the actual image
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Sureodds — Football News & Betting Tips" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@sureoddsng",
    creator: "@sureoddsng",
    title: "Sureodds | Football News, Betting Tips & Match Analysis",
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  alternates: {
    canonical: SITE_URL,
    types: {
      "application/rss+xml": `${SITE_URL}/feed.xml`,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION ?? "",
  },
  category: "sports",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") ?? headersList.get("x-invoke-path") ?? "";
  const isAdmin = pathname.startsWith("/admin-dashboard") || pathname.startsWith("/admin-login") || pathname.startsWith("/dashboard");
  const isAuth = pathname.startsWith("/login") || pathname.startsWith("/register") || pathname.startsWith("/auth/magic") || pathname.startsWith("/subscribe");

  return (
    <html lang="en">
      <head>
        {/* AdSense auto-ads — suppressed on betting/gambling pages per policy */}
        {process.env.NEXT_PUBLIC_ADSENSE_PUB_ID && (
          <AdSenseScript pubId={process.env.NEXT_PUBLIC_ADSENSE_PUB_ID} />
        )}
        {/* Google Analytics */}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${process.env.NEXT_PUBLIC_GA_ID}');` }} />
          </>
        )}
        {/* JSON-LD: Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE_NAME,
              url: SITE_URL,
              logo: `${SITE_URL}/logo.png`,
              sameAs: [
                "https://twitter.com/sureoddsng",
                "https://facebook.com/sureoddsng",
                "https://instagram.com/sureoddsng",
                "https://tiktok.com/@sureoddsng",
              ],
              contactPoint: {
                "@type": "ContactPoint",
                email: "info@sureodds.ng",
                contactType: "customer support",
              },
            }),
          }}
        />
        {/* JSON-LD: WebSite with SearchAction */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              url: SITE_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      </head>
      <body style={{ minHeight: "100vh", backgroundColor: "#f2f5f6" }}>
        {!isAdmin && !isAuth && <Navbar />}
        {!isAdmin && !isAuth && <TrendingBar />}
        {children}
        {!isAdmin && !isAuth && <Footer />}
      </body>
    </html>
  );
}
