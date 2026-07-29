"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type AdFormat = "auto" | "fluid" | "rectangle" | "vertical" | "horizontal";

interface AdUnitProps {
    slot: string;
    format?: AdFormat;
    style?: React.CSSProperties;
    className?: string;
    label?: boolean;
    // Optional layout for fluid ads
    layout?: string;
}

declare global {
    interface Window {
        adsbygoogle: unknown[];
    }
}

/**
 * Routes where AdSense ads must not appear due to Google's gambling policy.
 * Pages that provide betting tips, odds, or bet codes are excluded.
 */
const NO_ADS_ROUTES = [
    "/betting",
    "/bet-codes",
    "/betslip",
    "/predictions",
    "/h2h",
];

function isNoAdsRoute(pathname: string): boolean {
    return NO_ADS_ROUTES.some(route => pathname === route || pathname.startsWith(route + "/"));
}

export default function AdUnit({
    slot,
    format = "auto",
    style,
    className,
    label = true,
    layout,
}: AdUnitProps) {
    const pubId = process.env.NEXT_PUBLIC_ADSENSE_PUB_ID;
    const pushed = useRef(false);
    const insRef = useRef<HTMLModElement>(null);
    const pathname = usePathname();

    useEffect(() => {
        // Don't push if no pub ID, already pushed, or slot is placeholder
        if (!pubId || pushed.current || slot === "0000000000") return;
        // Don't push on gambling/betting pages (AdSense policy)
        if (isNoAdsRoute(pathname)) return;
        // Don't push if the ins element has already been filled by AdSense
        if (insRef.current?.getAttribute("data-adsbygoogle-status")) return;
        try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            pushed.current = true;
        } catch { /* AdSense not loaded yet */ }
    }, [pubId, slot, pathname]);

    // Render nothing if no pub ID, placeholder slot, or gambling/betting page
    if (!pubId || slot === "0000000000" || isNoAdsRoute(pathname)) return null;

    return (
        <div
            className={className}
            style={{ textAlign: "center", overflow: "hidden", minHeight: "1px", ...style }}
            aria-label="Advertisement"
        >
            {label && (
                <p style={{
                    fontSize: "0.9rem",
                    color: "#bbb",
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    margin: "0 0 0.4rem",
                    fontFamily: "Arial, sans-serif",
                    borderTop: "1px solid #e8ebed",
                    paddingTop: "0.4rem",
                    display: "inline-block",
                }}>
                    Ad
                </p>
            )}
            <ins
                ref={insRef}
                className="adsbygoogle"
                style={{ display: "block" }}
                data-ad-client={pubId}
                data-ad-slot={slot}
                data-ad-format={format}
                data-full-width-responsive="true"
                {...(layout ? { "data-ad-layout": layout } : {})}
            />
        </div>
    );
}
