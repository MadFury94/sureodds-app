import type { MetadataRoute } from "next";
import { getAllPosts, getFeaturedImage } from "@/lib/wordpress";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sureodds.ng";

// Breaking-news categories get daily frequency; evergreen get weekly
const BREAKING_SLUGS = new Set(["breaking-news", "transfer", "news"]);

const CATEGORY_SLUGS = [
    "news", "transfer", "breaking-news", "football-stories",
    "la-liga", "epl", "ucl", "afcon", "serie-a", "international-football",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const now = new Date();

    // Static pages — ordered by importance
    const staticPages: MetadataRoute.Sitemap = [
        { url: SITE_URL, lastModified: now, changeFrequency: "hourly", priority: 1.0 },
        { url: `${SITE_URL}/betting`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
        { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
        { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
        { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
        { url: `${SITE_URL}/terms-of-use`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    ];

    // Category pages
    const categoryPages: MetadataRoute.Sitemap = CATEGORY_SLUGS.map(slug => ({
        url: `${SITE_URL}/category/${slug}`,
        lastModified: now,
        changeFrequency: "hourly" as const,
        priority: 0.9,
    }));

    // Article pages — fetch ALL posts with correct change frequency per category
    let articlePages: MetadataRoute.Sitemap = [];
    try {
        const posts = await getAllPosts();
        articlePages = posts.map(post => {
            // Determine if this is a breaking/news article for change frequency
            const catSlugs = post._embedded?.["wp:term"]?.[0]?.map(t => t.slug) ?? [];
            const isBreaking = catSlugs.some(s => BREAKING_SLUGS.has(s));
            const image = getFeaturedImage(post);

            return {
                url: `${SITE_URL}/article/${post.slug}`,
                lastModified: new Date(post.modified || post.date),
                changeFrequency: (isBreaking ? "daily" : "weekly") as "daily" | "weekly",
                priority: isBreaking ? 0.8 : 0.7,
                // images array helps Google Discover pick up article thumbnails
                ...(image && image !== "" ? {
                    images: [image],
                } : {}),
            };
        });
    } catch { /* skip if WP is down */ }

    return [...staticPages, ...categoryPages, ...articlePages];
}
