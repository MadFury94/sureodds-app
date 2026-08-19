import { NextResponse } from "next/server";
import { getLiveMatches } from "@/lib/footballdata";

// No static revalidate — this route must always return fresh data
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const matches = await getLiveMatches();
        return NextResponse.json({ matches }, {
            headers: {
                // No CDN caching — scores must be live
                "Cache-Control": "no-store, no-cache, must-revalidate",
            },
        });
    } catch (error) {
        console.error("Error fetching live matches:", error);
        return NextResponse.json({ matches: [] }, { status: 500 });
    }
}
