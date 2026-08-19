import { WP_API_BASE, FALLBACK_IMAGE } from "@/lib/config";

const BASE = WP_API_BASE;

export interface WPPost {
    id: number;
    slug: string;
    date: string;
    modified: string;
    title: { rendered: string };
    excerpt: { rendered: string };
    content: { rendered: string };
    featured_media: number;
    jetpack_featured_media_url?: string;
    categories: number[];
    tags: number[];
    _embedded?: {
        "wp:featuredmedia"?: Array<{ source_url: string; alt_text: string }>;
        "wp:term"?: Array<Array<{ id: number; name: string; slug: string }>>;
        author?: Array<{ name: string }>;
    };
}

export interface WPCategory {
    id: number;
    name: string;
    slug: string;
    count: number;
}


async function wpFetch<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
        // Default: always fetch fresh content so new posts appear immediately.
        // Callers can pass options to override (e.g. revalidate for stable data).
        cache: "no-store",
        ...options,
    });
    if (!res.ok) throw new Error(`WP API error: ${res.status} ${path}`);
    return res.json();
}

export async function getPosts(opts: {
    perPage?: number;
    page?: number;
    categoryId?: number;
    search?: string;
    slug?: string;
} = {}): Promise<WPPost[]> {
    const params = new URLSearchParams();
    params.set("_embed", "1");
    params.set("per_page", String(opts.perPage ?? 10));
    if (opts.page) params.set("page", String(opts.page));
    if (opts.categoryId) params.set("categories", String(opts.categoryId));
    if (opts.search) params.set("search", opts.search);
    if (opts.slug) params.set("slug", opts.slug);

    // Slug lookups must never be cached — each slug is unique
    const fetchOpts = opts.slug ? { cache: "no-store" as const } : undefined;
    return wpFetch<WPPost[]>(`/posts?${params}`, fetchOpts);
}

/** Fetch a single page of posts, returning posts + total page count */
export async function getPostsPage(page: number, perPage = 50): Promise<{ posts: WPPost[]; totalPages: number }> {
    const params = new URLSearchParams({ _embed: "1", per_page: String(perPage), page: String(page) });
    const res = await fetch(`${BASE}/posts?${params}`, { cache: "no-store" });
    if (!res.ok) {
        if (res.status === 400) return { posts: [], totalPages: 0 }; // page out of range
        throw new Error(`WP API error: ${res.status}`);
    }
    const totalPages = Number(res.headers.get("X-WP-TotalPages") ?? "1");
    const posts: WPPost[] = await res.json();
    return { posts, totalPages };
}

/** Fetch ALL posts by looping through every page */
export async function getAllPosts(): Promise<WPPost[]> {
    const first = await getPostsPage(1, 100);
    if (first.totalPages <= 1) return first.posts;
    const rest = await Promise.all(
        Array.from({ length: first.totalPages - 1 }, (_, i) => getPostsPage(i + 2, 100))
    );
    return [first.posts, ...rest.map(r => r.posts)].flat();
}

export async function getPostBySlug(slug: string): Promise<WPPost | null> {
    const params = new URLSearchParams({ _embed: "1", per_page: "1", slug });
    const res = await fetch(`${BASE}/posts?${params}`, { cache: "no-store" });
    if (!res.ok) return null;
    const posts: WPPost[] = await res.json();
    return posts[0] ?? null;
}

export async function getCategories(): Promise<WPCategory[]> {
    // Categories list changes rarely — revalidate every 5 minutes
    return wpFetch<WPCategory[]>("/categories?per_page=100", { next: { revalidate: 300 } } as RequestInit);
}

export async function getCategoryBySlug(slug: string): Promise<WPCategory | null> {
    const cats = await wpFetch<WPCategory[]>(`/categories?slug=${slug}`);
    return cats[0] ?? null;
}

/** Get featured image — prefers jetpack_featured_media_url, falls back to _embedded */
export function getFeaturedImage(post: WPPost): string {
    // 1. Jetpack CDN URL (fastest, Jetpack-optimised)
    const jetpack = post.jetpack_featured_media_url;
    if (jetpack && jetpack.trim() !== "") return jetpack;

    // 2. Embedded WP featured media (standard REST API with ?_embed=1)
    const embedded = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
    if (embedded && embedded.trim() !== "") return embedded;

    // 3. Hard fallback
    return FALLBACK_IMAGE;
}

/** Get the alt text for a post's featured image — improves SEO image indexing */
export function getFeaturedImageAlt(post: WPPost): string {
    return post._embedded?.["wp:featuredmedia"]?.[0]?.alt_text?.trim()
        || decodeTitle(post.title.rendered);
}

/** Get category name from embedded terms */
export function getPostCategory(post: WPPost): string {
    return post._embedded?.["wp:term"]?.[0]?.[0]?.name ?? "Sports";
}

/** Get category slug directly from embedded terms — more reliable than deriving from name */
export function getPostCategorySlug(post: WPPost): string {
    return post._embedded?.["wp:term"]?.[0]?.[0]?.slug ?? "";
}

/** Get category ID directly from embedded terms */
export function getPostCategoryId(post: WPPost): number | null {
    return post._embedded?.["wp:term"]?.[0]?.[0]?.id ?? null;
}

/** Get author name */
export function getPostAuthor(post: WPPost): string {
    return post._embedded?.author?.[0]?.name ?? "Sureodds Staff";
}

/** Decode common HTML entities from WP rendered titles */
export function decodeTitle(html: string): string {
    return html
        .replace(/&amp;/g, "&")
        .replace(/&#8217;/g, "'")
        .replace(/&#8216;/g, "'")
        .replace(/&#8220;/g, '"')
        .replace(/&#8221;/g, '"')
        .replace(/&#8211;/g, "–")
        .replace(/&#8212;/g, "—")
        .replace(/&hellip;/g, "…")
        .replace(/&nbsp;/g, " ");
}

/** Strip HTML tags */
export function stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, "").trim();
}

/** Format WP date */
export function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric",
    });
}
