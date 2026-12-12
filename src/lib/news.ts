import Parser from "rss-parser";
import type { Article, Category, NewsQuery, NewsResult } from "./types";
import { stripHtml } from "./utils";
import { sampleFor } from "./sample-data";

/**
 * Server-side news fetching. Resolution order:
 *  1. NewsAPI top-headlines / everything (when a key is configured)
 *  2. Public RSS wires (BBC sections + Al Jazeera) — keyless, always works
 *  3. Bundled demo stories (only when the machine is fully offline)
 *
 * The 2022 version called NewsAPI directly from the browser with the key in
 * source. The key now exists only on the server (NEWS_API_KEY), with the
 * legacy public demo key as a last-resort fallback so a fresh clone still
 * runs. Rotate/revoke that key — it was published in the original repo.
 */
const LEGACY_DEMO_KEY = "da9096c47fb9412c9a425700ec8d7433";

function apiKey(): string {
  return process.env.NEWS_API_KEY?.trim() || LEGACY_DEMO_KEY;
}

const BBC = "https://feeds.bbci.co.uk/news";
const RSS_FEEDS: Record<Category, { url: string; source: string }[]> = {
  general: [
    { url: `${BBC}/world/rss.xml`, source: "BBC World" },
    { url: "https://www.aljazeera.com/xml/rss/all.xml", source: "Al Jazeera" },
    { url: `${BBC}/rss.xml`, source: "BBC News" },
  ],
  business: [{ url: `${BBC}/business/rss.xml`, source: "BBC Business" }],
  entertainment: [{ url: `${BBC}/entertainment_and_arts/rss.xml`, source: "BBC Culture" }],
  health: [{ url: `${BBC}/health/rss.xml`, source: "BBC Health" }],
  science: [{ url: `${BBC}/science_and_environment/rss.xml`, source: "BBC Science" }],
  sports: [{ url: "https://www.bbc.co.uk/sport/rss.xml", source: "BBC Sport" }],
  technology: [{ url: `${BBC}/technology/rss.xml`, source: "BBC Technology" }],
};

interface NewsApiArticle {
  title?: string;
  description?: string | null;
  url?: string;
  urlToImage?: string | null;
  author?: string | null;
  publishedAt?: string;
  source?: { name?: string };
}

function cleanUrl(raw?: string): string {
  return (raw ?? "").trim();
}

function normalize(a: NewsApiArticle, category: Category): Article | null {
  const url = cleanUrl(a.url);
  const title = (a.title ?? "").replace(/ - [^-]+$/, "").trim();
  if (!url || !title || title === "[Removed]") return null;
  return {
    id: url,
    title,
    description: stripHtml(a.description ?? ""),
    url,
    imageUrl: a.urlToImage?.startsWith("http") ? a.urlToImage : null,
    source: a.source?.name?.trim() || "NewsAPI",
    author: a.author?.trim() || null,
    publishedAt: a.publishedAt ?? new Date().toISOString(),
    category,
  };
}

async function fetchNewsApi(query: NewsQuery): Promise<Article[] | null> {
  const key = apiKey();
  const params = new URLSearchParams({
    apiKey: key,
    page: String(query.page),
    pageSize: String(query.pageSize),
    language: "en",
  });
  let url: string;
  if (query.q.trim()) {
    params.set("q", query.q.trim());
    params.set("sortBy", "publishedAt");
    url = `https://newsapi.org/v2/everything?${params}`;
  } else {
    params.set("country", query.country);
    params.set("category", query.category === "general" ? "general" : query.category);
    url = `https://newsapi.org/v2/top-headlines?${params}`;
  }
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { status?: string; articles?: NewsApiArticle[] };
    if (data.status !== "ok" || !Array.isArray(data.articles)) return null;
    const articles = data.articles
      .map((a) => normalize(a, query.category))
      .filter((a): a is Article => a !== null);
    return articles;
  } catch {
    return null;
  }
}

// --- RSS fallback (in-memory cache, 5 min) -----------------------------------
const parser = new Parser({
  timeout: 8000,
  headers: { "user-agent": "CitizenNews/2.0 (reader)" },
  customFields: { item: [["media:thumbnail", "mediaThumbnail", { keepArray: false }]] },
});

type RssCacheEntry = { at: number; articles: Article[] };
const rssCache = new Map<string, RssCacheEntry>();

async function fetchRssCategory(category: Category): Promise<Article[]> {
  const cached = rssCache.get(category);
  if (cached && Date.now() - cached.at < 5 * 60_000) return cached.articles;

  const feeds = RSS_FEEDS[category];
  const settled = await Promise.allSettled(
    feeds.map(async (feed) => {
      const parsed = await parser.parseURL(feed.url);
      return parsed.items.map((item): Article | null => {
        const url = cleanUrl(item.link);
        const title = stripHtml(item.title ?? "");
        if (!url || !title) return null;
        const image =
          (item as unknown as { mediaThumbnail?: { $?: { url?: string } } }).mediaThumbnail?.$?.url ??
          item.enclosure?.url ??
          null;
        const description = stripHtml(item.contentSnippet ?? item.summary ?? "");
        return {
          id: url,
          title,
          description,
          url,
          imageUrl: image?.startsWith("http") ? image : null,
          source: feed.source,
          author: item.creator?.trim() || null,
          publishedAt: item.isoDate ?? item.pubDate ?? new Date().toISOString(),
          category,
        };
      });
    }),
  );

  const seen = new Set<string>();
  const articles: Article[] = [];
  for (const result of settled) {
    if (result.status !== "fulfilled") continue;
    for (const art of result.value) {
      if (art && !seen.has(art.id)) {
        seen.add(art.id);
        articles.push(art);
      }
    }
  }
  articles.sort((x, y) => +new Date(y.publishedAt) - +new Date(x.publishedAt));
  rssCache.set(category, { at: Date.now(), articles });
  return articles;
}

function matchesQuery(articles: Article[], q: string): Article[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return articles;
  const terms = needle.split(/\s+/);
  return articles.filter((a) => {
    const hay = `${a.title} ${a.description} ${a.source}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
}

/**
 * Main entry point used by both the page (SSR) and /api/news.
 * Never throws for upstream failures — degrades gracefully instead.
 */
export async function getNews(query: NewsQuery): Promise<NewsResult> {
  const { page, pageSize } = query;

  const fromApi = await fetchNewsApi(query);
  if (fromApi && fromApi.length > 0) {
    // NewsAPI returns a full page; total is approximate for "load more".
    const hasMore = fromApi.length >= pageSize;
    return {
      articles: fromApi,
      totalResults: hasMore ? page * pageSize + pageSize : (page - 1) * pageSize + fromApi.length,
      provider: "newsapi",
      page,
      pageSize,
    };
  }

  // RSS fallback. For searches we scan the general wire.
  const rssCategory = query.q.trim() ? "general" : query.category;
  const rssAll = await fetchRssCategory(rssCategory).catch(() => []);
  const filtered = matchesQuery(rssAll, query.q);
  if (filtered.length > 0) {
    const start = (page - 1) * pageSize;
    const slice = filtered.slice(start, start + pageSize);
    if (slice.length > 0 || page === 1) {
      return {
        articles: slice,
        totalResults: filtered.length,
        provider: "rss",
        notice: query.q.trim()
          ? "Showing matching stories from our news wires."
          : fromApi
            ? "Live wire edition — the regional headlines feed returned no stories right now."
            : "Live wire edition — regional headlines are unavailable, showing world wires.",
        page,
        pageSize,
      };
    }
  }

  // Last resort: bundled demo stories (offline).
  const sample = sampleFor(query.category, query.q);
  const start = (page - 1) * pageSize;
  return {
    articles: sample.slice(start, start + pageSize),
    totalResults: sample.length,
    provider: "sample",
    notice: "Offline demo edition — connect to the internet for live headlines.",
    page,
    pageSize,
  };
}
