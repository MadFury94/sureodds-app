"use client";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { fonts, LEAGUE_LOGOS, CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/config";

const f = fonts.body;
const fd = fonts.display;

const navItems = [
    { label: "News", slug: "news" },
    { label: "Transfer", slug: "transfer" },
    { label: "Breaking News", slug: "breaking-news" },
    { label: "Football Stories", slug: "football-stories" },
    { label: "La Liga", slug: "la-liga" },
    { label: "Premier League", slug: "epl" },
    { label: "Champions League", slug: "ucl" },
    { label: "Africa Cup of Nations", slug: "afcon" },
    { label: "Serie A", slug: "serie-a" },
    { label: "International Football", slug: "international-football" },
];

type DrawerState = "closed" | "opening" | "open" | "closing";

export default function Navbar() {
    const [drawerState, setDrawerState] = useState<DrawerState>("closed");
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [scrolled, setScrolled] = useState(false);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const pathname = usePathname();

    const isOpen = drawerState === "open" || drawerState === "opening";
    const isVisible = drawerState === "open" || drawerState === "opening";
    const isMounted = drawerState !== "closed";

    // Add shadow on scroll
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 4);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    function openDrawer() {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setDrawerState("opening");
        requestAnimationFrame(() => requestAnimationFrame(() => setDrawerState("open")));
        document.body.style.overflow = "hidden";
    }

    function closeDrawer() {
        setDrawerState("closing");
        document.body.style.overflow = "";
        closeTimer.current = setTimeout(() => setDrawerState("closed"), 280);
    }

    function toggleDrawer() { if (isOpen) closeDrawer(); else openDrawer(); }

    function toggleSearch() {
        setSearchOpen(v => { if (!v) setTimeout(() => searchRef.current?.focus(), 60); return !v; });
    }

    function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        if (searchQuery.trim()) window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }

    const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

    return (
        <>
            <header style={{
                position: "sticky", top: 0, zIndex: 50,
                boxShadow: scrolled ? "0 2px 20px rgba(0,0,0,0.45)" : "none",
                transition: "box-shadow 0.2s ease",
            }}>

                {/* ── MAIN NAV ── */}
                <div style={{ backgroundColor: "#0a0a0a", borderBottom: "1px solid #1c1c1c" }}>
                    <div style={{
                        maxWidth: "132.48rem", margin: "0 auto",
                        display: "flex", alignItems: "center",
                        height: "5.6rem", padding: "0 1.6rem", gap: "0",
                    }} className="navbar-inner">

                        {/* Logo — anchors the left */}
                        <a href="/" style={{ flexShrink: 0, lineHeight: 0 }} className="navbar-logo">
                            <img src="/logo.png" alt="Sureodds" style={{ height: "3.2rem", width: "auto", display: "block" }} />
                        </a>

                        {/* Divider — desktop only */}
                        <span className="navbar-divider" style={{ width: "1px", height: "2.4rem", backgroundColor: "#2a2a2a", flexShrink: 0, margin: "0 2rem" }} />

                        {/* Nav links — desktop only, scrollable on mid-size screens */}
                        <nav aria-label="Main navigation" className="navbar-links scrollbar-hide" style={{ flex: 1, overflowX: "auto", display: "flex", alignItems: "center", scrollbarWidth: "none" }}>
                            {navItems.map(item => {
                                const href = `/category/${item.slug}`;
                                const active = isActive(href);
                                const accent = CATEGORY_COLORS[item.slug];
                                return (
                                    <a
                                        key={item.slug}
                                        href={href}
                                        style={{
                                            display: "flex", alignItems: "center",
                                            padding: "0 1.2rem", height: "5.6rem",
                                            fontFamily: f, fontWeight: 700, fontSize: "1.35rem",
                                            color: active ? "#fff" : "#9a9a9a",
                                            whiteSpace: "nowrap",
                                            borderBottom: active ? `3px solid ${accent ?? "#ff6b00"}` : "3px solid transparent",
                                            borderTop: "3px solid transparent",
                                            textDecoration: "none",
                                            transition: "color 0.15s, border-color 0.15s",
                                            letterSpacing: "0.01em",
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.color = "#fff";
                                            if (!active) e.currentTarget.style.borderBottomColor = accent ?? "#ff6b00";
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.color = active ? "#fff" : "#9a9a9a";
                                            if (!active) e.currentTarget.style.borderBottomColor = "transparent";
                                        }}
                                    >
                                        {item.label}
                                    </a>
                                );
                            })}
                        </nav>

                        {/* Right controls — desktop */}
                        <div className="navbar-right-desktop" style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexShrink: 0, marginLeft: "1.2rem" }}>

                            {/* Live dot */}
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0 1rem", borderRight: "1px solid #2a2a2a", marginRight: "0.4rem" }}>
                                <span style={{
                                    width: "0.6rem", height: "0.6rem", borderRadius: "50%",
                                    backgroundColor: "#22c55e", display: "inline-block",
                                    animation: "navPulse 2s ease-in-out infinite",
                                    flexShrink: 0,
                                }} />
                                <span style={{ fontFamily: f, fontSize: "1.1rem", fontWeight: 700, color: "#22c55e", textTransform: "uppercase", letterSpacing: "0.1em" }}>Live</span>
                            </div>

                            {/* Utility links */}
                            <a href="/about" style={{ fontFamily: f, fontSize: "1.2rem", fontWeight: 600, color: "#777", padding: "0.4rem 0.7rem", textDecoration: "none", transition: "color 0.15s" }}
                                onMouseEnter={e => e.currentTarget.style.color = "#fff"}
                                onMouseLeave={e => e.currentTarget.style.color = "#777"}
                            >About</a>
                            <a href="/contact" style={{ fontFamily: f, fontSize: "1.2rem", fontWeight: 600, color: "#777", padding: "0.4rem 0.7rem", textDecoration: "none", transition: "color 0.15s" }}
                                onMouseEnter={e => e.currentTarget.style.color = "#fff"}
                                onMouseLeave={e => e.currentTarget.style.color = "#777"}
                            >Contact</a>

                            {/* Betting Tips CTA */}
                            <a href="/betting" style={{
                                display: "inline-flex", alignItems: "center", gap: "0.5rem",
                                padding: "0.55rem 1.2rem",
                                backgroundColor: "#ff6b00",
                                color: "#fff",
                                fontFamily: f, fontSize: "1.2rem", fontWeight: 700,
                                textDecoration: "none",
                                borderRadius: "0.3rem",
                                letterSpacing: "0.02em",
                                marginLeft: "0.4rem",
                                transition: "background 0.15s",
                                flexShrink: 0,
                            }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = "#cc5500"}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = "#ff6b00"}
                            >
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                                Betting Tips
                            </a>

                            {/* Search */}
                            <button
                                onClick={toggleSearch}
                                aria-label="Search"
                                style={{
                                    background: searchOpen ? "#1e1e1e" : "none",
                                    border: "1px solid",
                                    borderColor: searchOpen ? "#333" : "transparent",
                                    cursor: "pointer",
                                    color: searchOpen ? "#fff" : "#777",
                                    padding: "0.55rem 0.7rem",
                                    borderRadius: "0.3rem",
                                    lineHeight: 0,
                                    marginLeft: "0.2rem",
                                    transition: "color 0.15s, background 0.15s",
                                }}
                                onMouseEnter={e => { e.currentTarget.style.color = "#fff"; }}
                                onMouseLeave={e => { if (!searchOpen) e.currentTarget.style.color = "#777"; }}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                                </svg>
                            </button>

                            {/* Hamburger — desktop */}
                            <button
                                onClick={toggleDrawer}
                                aria-label="Toggle menu"
                                aria-expanded={isOpen}
                                style={{
                                    marginLeft: "0.4rem", flexShrink: 0,
                                    padding: "0.55rem 0.6rem",
                                    background: isOpen ? "#1e1e1e" : "none",
                                    border: "1px solid",
                                    borderColor: isOpen ? "#333" : "transparent",
                                    cursor: "pointer",
                                    borderRadius: "0.3rem",
                                    lineHeight: 0,
                                    display: "flex", flexDirection: "column", gap: "4.5px",
                                    transition: "background 0.15s",
                                }}
                            >
                                {[0, 1, 2].map(i => (
                                    <span key={i} style={{
                                        display: "block", width: "20px", height: "2px",
                                        backgroundColor: "#fff", borderRadius: "2px",
                                        transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease",
                                        transform: isOpen
                                            ? i === 0 ? "translateY(6.5px) rotate(45deg)"
                                                : i === 1 ? "scaleX(0)" : "translateY(-6.5px) rotate(-45deg)"
                                            : "none",
                                        opacity: (isOpen && i === 1) ? 0 : 1,
                                    }} />
                                ))}
                            </button>
                        </div>

                        {/* ── MOBILE RIGHT — search + hamburger only ── */}
                        <div className="navbar-right-mobile" style={{ display: "none", alignItems: "center", gap: "0.4rem", marginLeft: "auto" }}>
                            {/* Betting Tips pill — compact */}
                            <a href="/betting" aria-label="Betting Tips" style={{
                                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                                padding: "0.5rem 1rem",
                                backgroundColor: "#ff6b00",
                                color: "#fff",
                                fontFamily: f, fontSize: "1.15rem", fontWeight: 700,
                                textDecoration: "none",
                                borderRadius: "0.3rem",
                                flexShrink: 0,
                            }}>
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                                Tips
                            </a>

                            {/* Search */}
                            <button
                                onClick={toggleSearch}
                                aria-label="Search"
                                style={{
                                    background: searchOpen ? "#1e1e1e" : "none",
                                    border: "1px solid",
                                    borderColor: searchOpen ? "#333" : "transparent",
                                    cursor: "pointer",
                                    color: searchOpen ? "#fff" : "#aaa",
                                    padding: "0.6rem",
                                    borderRadius: "0.3rem",
                                    lineHeight: 0,
                                    transition: "color 0.15s, background 0.15s",
                                }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                                </svg>
                            </button>

                            {/* Hamburger — mobile */}
                            <button
                                onClick={toggleDrawer}
                                aria-label="Toggle menu"
                                aria-expanded={isOpen}
                                style={{
                                    padding: "0.6rem",
                                    background: isOpen ? "#1e1e1e" : "none",
                                    border: "1px solid",
                                    borderColor: isOpen ? "#333" : "transparent",
                                    cursor: "pointer",
                                    borderRadius: "0.3rem",
                                    lineHeight: 0,
                                    display: "flex", flexDirection: "column", gap: "5px",
                                    transition: "background 0.15s",
                                }}
                            >
                                {[0, 1, 2].map(i => (
                                    <span key={i} style={{
                                        display: "block", width: "22px", height: "2px",
                                        backgroundColor: "#fff", borderRadius: "2px",
                                        transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease",
                                        transform: isOpen
                                            ? i === 0 ? "translateY(7px) rotate(45deg)"
                                                : i === 1 ? "scaleX(0)" : "translateY(-7px) rotate(-45deg)"
                                            : "none",
                                        opacity: (isOpen && i === 1) ? 0 : 1,
                                    }} />
                                ))}
                            </button>
                        </div>
                    </div>

                    {/* Search bar slide-down */}
                    <div style={{
                        overflow: "hidden",
                        maxHeight: searchOpen ? "6rem" : "0",
                        transition: "max-height 0.22s ease",
                        borderTop: searchOpen ? "1px solid #1c1c1c" : "none",
                    }}>
                        <form onSubmit={handleSearch} style={{
                            maxWidth: "132.48rem", margin: "0 auto",
                            padding: "0.9rem 1.6rem",
                            display: "flex", gap: "0.8rem",
                        }}>
                            <input
                                ref={searchRef}
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search articles, teams, leagues…"
                                style={{
                                    flex: 1, padding: "0.7rem 1.4rem",
                                    backgroundColor: "#141414",
                                    border: "1px solid #2a2a2a",
                                    borderRadius: "0.3rem",
                                    color: "#fff", fontFamily: f, fontSize: "1.4rem",
                                    outline: "none",
                                }}
                            />
                            <button type="submit" style={{
                                padding: "0.7rem 1.8rem",
                                backgroundColor: "#ff6b00", border: "none",
                                borderRadius: "0.3rem",
                                fontFamily: f, fontSize: "1.3rem", fontWeight: 700,
                                color: "#fff", cursor: "pointer",
                            }}>
                                Search
                            </button>
                        </form>
                    </div>
                </div>

            </header>

            {/* ── BACKDROP ── */}
            {isMounted && (
                <div
                    onClick={closeDrawer}
                    style={{
                        position: "fixed", inset: 0, top: "5.6rem",
                        backgroundColor: "rgba(0,0,0,0.65)",
                        zIndex: 40,
                        opacity: isVisible ? 1 : 0,
                        transition: "opacity 0.28s ease",
                        backdropFilter: "blur(4px)",
                    }}
                />
            )}

            {/* ── DRAWER ── desktop: mega dropdown, mobile: full-height side sheet ── */}
            {isMounted && (
                <div className="navbar-drawer" style={{
                    position: "fixed", top: "5.6rem", left: 0, right: 0,
                    zIndex: 49,
                    backgroundColor: "#fff",
                    borderBottom: "3px solid #ff6b00",
                    boxShadow: "0 16px 48px rgba(0,0,0,0.35)",
                    transform: isVisible ? "translateY(0)" : "translateY(-0.8rem)",
                    opacity: isVisible ? 1 : 0,
                    transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1), opacity 0.22s ease",
                    overflowY: "auto",
                    maxHeight: "calc(100dvh - 5.6rem)",
                }}>
                    <div style={{ maxWidth: "132.48rem", margin: "0 auto", padding: "2rem 1.6rem 2rem" }}>

                        {/* Grid of categories */}
                        <div className="navbar-drawer-grid" style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fill, minmax(20rem, 1fr))",
                            gap: "0.4rem",
                        }}>
                            {navItems.map((item, idx) => {
                                const logo = LEAGUE_LOGOS[item.slug];
                                const accent = CATEGORY_COLORS[item.slug] ?? "#68676d";
                                const isLocal = logo?.startsWith("/");
                                const href = `/category/${item.slug}`;
                                const active = isActive(href);
                                return (
                                    <a
                                        key={item.slug}
                                        href={href}
                                        onClick={closeDrawer}
                                        style={{
                                            display: "flex", alignItems: "center", gap: "1.2rem",
                                            padding: "1.2rem 1.4rem",
                                            fontFamily: f, fontWeight: 600, fontSize: "1.45rem",
                                            color: active ? "#ff6b00" : "#1a1a1a",
                                            backgroundColor: active ? "#fff7f0" : "transparent",
                                            borderRadius: "0.4rem",
                                            textDecoration: "none",
                                            borderLeft: `3px solid ${active ? "#ff6b00" : "transparent"}`,
                                            transform: isVisible ? "translateY(0)" : "translateY(-0.8rem)",
                                            opacity: isVisible ? 1 : 0,
                                            transition: `transform 0.26s ease ${idx * 18}ms, opacity 0.2s ease ${idx * 18}ms, color 0.15s, background 0.15s`,
                                        }}
                                        onMouseEnter={e => {
                                            if (!active) {
                                                e.currentTarget.style.color = "#ff6b00";
                                                e.currentTarget.style.backgroundColor = "#fff7f0";
                                                e.currentTarget.style.borderLeftColor = "#ff6b00";
                                            }
                                        }}
                                        onMouseLeave={e => {
                                            if (!active) {
                                                e.currentTarget.style.color = "#1a1a1a";
                                                e.currentTarget.style.backgroundColor = "transparent";
                                                e.currentTarget.style.borderLeftColor = "transparent";
                                            }
                                        }}
                                    >
                                        {/* Category icon */}
                                        {logo ? (
                                            <div style={{
                                                width: "3.2rem", height: "3.2rem", flexShrink: 0,
                                                display: "flex", alignItems: "center", justifyContent: "center",
                                                borderRadius: "0.4rem",
                                                backgroundColor: isLocal ? accent : "transparent",
                                                padding: isLocal ? "0.35rem" : "0",
                                            }}>
                                                <img src={logo} alt={item.label} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                                            </div>
                                        ) : (
                                            <div style={{
                                                width: "3.2rem", height: "3.2rem", flexShrink: 0,
                                                borderRadius: "0.4rem",
                                                backgroundColor: accent,
                                                display: "flex", alignItems: "center", justifyContent: "center",
                                            }}>
                                                <span style={{ fontFamily: fd, fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>
                                                    {item.label.slice(0, 2).toUpperCase()}
                                                </span>
                                            </div>
                                        )}
                                        <span>{CATEGORY_LABELS[item.slug] ?? item.label}</span>
                                        {active && (
                                            <svg style={{ marginLeft: "auto", flexShrink: 0 }} width="6" height="10" viewBox="0 0 6 10" fill="none" stroke="#ff6b00" strokeWidth="2">
                                                <path d="M1 1l4 4-4 4" />
                                            </svg>
                                        )}
                                    </a>
                                );
                            })}
                        </div>

                        {/* Bottom strip */}
                        <div style={{
                            marginTop: "2rem", paddingTop: "1.4rem",
                            borderTop: "1px solid #ebebeb",
                            display: "flex", alignItems: "center", flexWrap: "wrap", gap: "1.6rem",
                        }}>
                            <a href="/betting" onClick={closeDrawer} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontFamily: f, fontSize: "1.35rem", fontWeight: 700, color: "#ff6b00", textDecoration: "none" }}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="#ff6b00"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                                Betting Tips
                            </a>
                            <a href="/about" onClick={closeDrawer} style={{ fontFamily: f, fontSize: "1.3rem", fontWeight: 600, color: "#68676d", textDecoration: "none" }}>About</a>
                            <a href="/contact" onClick={closeDrawer} style={{ fontFamily: f, fontSize: "1.3rem", fontWeight: 600, color: "#68676d", textDecoration: "none" }}>Contact</a>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes navPulse {
                    0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.6); }
                    50%       { box-shadow: 0 0 0 5px rgba(34,197,94,0); }
                }

                /* ── Mobile nav ── */
                @media (max-width: 768px) {
                    .navbar-inner {
                        height: 5.6rem !important;
                        padding: 0 1.2rem !important;
                    }
                    .navbar-logo img {
                        height: 2.8rem !important;
                    }
                    .navbar-divider,
                    .navbar-links,
                    .navbar-right-desktop {
                        display: none !important;
                    }
                    .navbar-right-mobile {
                        display: flex !important;
                    }
                    /* Drawer becomes full-screen sheet on mobile */
                    .navbar-drawer {
                        top: 5.6rem !important;
                        bottom: 0 !important;
                        max-height: calc(100dvh - 5.6rem) !important;
                        overflow-y: auto !important;
                        border-bottom: none !important;
                        border-top: 3px solid #ff6b00 !important;
                    }
                    /* Single column category list on mobile */
                    .navbar-drawer-grid {
                        grid-template-columns: 1fr !important;
                        gap: 0.2rem !important;
                    }
                    /* Bigger touch targets in drawer */
                    .navbar-drawer-grid a {
                        padding: 1.4rem 1.2rem !important;
                        font-size: 1.5rem !important;
                        min-height: 5.2rem;
                    }
                }

                /* ── Scrollbar hide ── */
                .scrollbar-hide::-webkit-scrollbar { display: none; }
                .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </>
    );
}
