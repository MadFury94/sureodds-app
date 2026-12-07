import { NextResponse } from "next/server";
import { getLiveMatches } from "@/lib/footballdata";

// No static revalidate — this route must always return fresh data
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const matches = await getLiveMatches();
        return NextResponse.json({ matches }, {
            headers: {
                // Edge-cache for 60s, stale-while-revalidate for another 30s.
                // Keeps scores fresh enough while dramatically cutting function invocations.
                "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
            },
        });
    } catch (error) {
        console.error("Error fetching live matches:", error);
        return NextResponse.json({ matches: [] }, { status: 500 });
    }
}
