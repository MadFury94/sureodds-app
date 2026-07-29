"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";

/**
 * Routes where AdSense must not load — gambling/betting content
 * violates Google AdSense programme policies.
 */
const NO_ADS_ROUTES = [
    "/betting",
    "/bet-codes",
    "/betslip",
    "/predictions",
    "/h2h",
];

function isNoAdsRoute(pathname: string): boolean {
    return NO_ADS_ROUTES.some(
        route => pathname === route || pathname.startsWith(route + "/")
    );
}

export default function AdSenseScript({ pubId }: { pubId: string }) {
    const pathname = usePathname();

    if (isNoAdsRoute(pathname)) return null;

    return (
        <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
        />
    );
}
