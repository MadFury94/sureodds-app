"use client";
import { useEffect, useState } from "react";
import type { MatchCard } from "@/lib/footballdata";
import TickerScroll from "./TickerScroll";

// Poll interval: 30 seconds keeps scores reasonably live without hammering the API
const POLL_MS = 30_000;

export default function ScoresTicker() {
    const [matches, setMatches] = useState<MatchCard[]>([]);

    async function fetchTicker() {
        try {
            const res = await fetch("/api/scores-ticker", { cache: "no-store" });
            if (res.ok) {
                const data = await res.json();
                setMatches(data.matches ?? []);
            }
        } catch {
            // silently fail — stale data is fine
        }
    }

    useEffect(() => {
        fetchTicker();
        const id = setInterval(fetchTicker, POLL_MS);
        return () => clearInterval(id);
    }, []);

    if (matches.length === 0) return null;

    return (
        <div style={{ backgroundColor: "#f2f5f6", borderBottom: "1px solid #ddd", overflow: "hidden" }}>
            <div style={{ maxWidth: "132.48rem", margin: "0 auto" }}>
                <TickerScroll matches={matches} />
            </div>
            <style>{`@keyframes livePulse{0%,100%{box-shadow:0 0 0 0 rgba(233,23,61,.5)}50%{box-shadow:0 0 0 5px rgba(233,23,61,0)}}`}</style>
        </div>
    );
}
