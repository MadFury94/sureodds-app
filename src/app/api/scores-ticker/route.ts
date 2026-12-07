import { NextResponse } from "next/server";
import { getLiveMatches, getMatchesByDateRange, type MatchCard } from "@/lib/footballdata";

// Never cache — ticker data must be real-time
export const dynamic = "force-dynamic";

function daysAgo(n: number): string {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
}

function daysFromNow(n: number): string {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
}

export async function GET() {
    try {
        // Fetch in parallel: live now + recent (last 3 days) + upcoming (next 4 days)
        // The date-range endpoint covers ALL competitions — PL, La Liga, UCL, Serie A,
        // Bundesliga, Community Shield, friendlies, AFCON, Copa America, etc.
        const [liveMatches, recentAndUpcoming] = await Promise.all([
            getLiveMatches(),
            getMatchesByDateRange(daysAgo(3), daysFromNow(4)),
        ]);

        // Separate recent finished from upcoming scheduled
        const recent = recentAndUpcoming
            .filter(m => m.status === "FT")
            .sort((a, b) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime());

        const upcoming = recentAndUpcoming
            .filter(m => m.status === "NS")
            .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());

        // Priority: live first → then recent results (newest first) → then upcoming fixtures
        const combined: MatchCard[] = [...liveMatches, ...recent, ...upcoming];

        // Deduplicate by id (live matches may already appear in the date range)
        const seen = new Set<number>();
        const matches = combined.filter(m =>
            seen.has(m.id) ? false : (seen.add(m.id), true)
        );

        return NextResponse.json({ matches }, {
            headers: {
                // Edge-cache for 60s, stale-while-revalidate for another 30s.
                // Scores update at most every minute anyway; no need to hit a function per user.
                "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
            },
        });
    } catch (error) {
        console.error("Error fetching scores ticker:", error);
        return NextResponse.json({ matches: [] }, { status: 500 });
    }
}
