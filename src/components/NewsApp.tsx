"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Loader2,
  Newspaper,
  RotateCcw,
  SearchX,
} from "lucide-react";
import type { Article, Category, NewsResult } from "@/lib/types";
import { CATEGORIES, countryLabel } from "@/lib/categories";
import Header from "./Header";
import HeroStory from "./HeroStory";
import NewsCard from "./NewsCard";
import ArticleReader from "./ArticleReader";
import Footer from "./Footer";

const PAGE_SIZE = 12;
const SAVED_KEY = "citizen-saved-v1";

interface NewsAppProps {
  initialCategory: Category;
  initialCountry: string;
  initialQuery: string;
  initialResult: NewsResult;
}

function loadSaved(): Article[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Article[]) : [];
  } catch {
    return [];
  }
}

function SkeletonCard() {
  return (
    <div aria-hidden className="overflow-hidden rounded-2xl border border-line bg-white dark:border-line-dark dark:bg-stone-900/70">
      <div className="aspect-[16/10] animate-pulse bg-stone-200 dark:bg-stone-800" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-5 w-full animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-4 w-full animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
      </div>
    </div>
  );
}

export default function NewsApp({
  initialCategory,
  initialCountry,
  initialQuery,
  initialResult,
}: NewsAppProps) {
  const [category, setCategory] = useState<Category>(initialCategory);
  const [country, setCountry] = useState(initialCountry);
  const [appliedQuery, setAppliedQuery] = useState(initialQuery);
  const [articles, setArticles] = useState<Article[]>(initialResult.articles);
  const [totalResults, setTotalResults] = useState(initialResult.totalResults);
  const [provider, setProvider] = useState(initialResult.provider);
  const [notice, setNotice] = useState<string | undefined>(initialResult.notice);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [savedArticles, setSavedArticles] = useState<Article[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [reader, setReader] = useState<Article | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const seqRef = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSavedArticles(loadSaved());
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const savedIds = useMemo(() => new Set(savedArticles.map((a) => a.id)), [savedArticles]);

  const toggleSave = useCallback(
    (article: Article) => {
      setSavedArticles((prev) => {
        const exists = prev.some((a) => a.id === article.id);
        const next = exists ? prev.filter((a) => a.id !== article.id) : [article, ...prev];
        try {
          localStorage.setItem(SAVED_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        showToast(exists ? "Removed from saved stories" : "Saved — find it under the Saved button");
        return next;
      });
    },
    [showToast],
  );

  const shareArticle = useCallback(
    async (article: Article) => {
      try {
        if (navigator.share) {
          await navigator.share({ title: article.title, url: article.url });
          return;
        }
        throw new Error("no-native-share");
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        try {
          await navigator.clipboard.writeText(article.url);
          showToast("Link copied to clipboard");
        } catch {
          showToast("Copy failed — open the source link to share");
        }
      }
    },
    [showToast],
  );

  const syncUrl = useCallback((next: { category: Category; country: string; q: string }) => {
    const params = new URLSearchParams();
    if (next.category !== "general") params.set("category", next.category);
    if (next.country !== "in") params.set("country", next.country);
    if (next.q.trim()) params.set("q", next.q.trim());
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/?${qs}` : "/");
  }, []);

  const fetchFeed = useCallback(
    async (next: { category: Category; country: string; q: string; page: number; append: boolean }) => {
      const seq = ++seqRef.current;
      if (next.append) setLoadingMore(true);
      else {
        setLoading(true);
        setError(null);
      }
      try {
        const params = new URLSearchParams({
          category: next.category,
          country: next.country,
          q: next.q,
          page: String(next.page),
          pageSize: String(PAGE_SIZE),
        });
        const res = await fetch(`/api/news?${params}`, { signal: AbortSignal.timeout(20000) });
        if (!res.ok) throw new Error("request-failed");
        const data = (await res.json()) as NewsResult;
        if (seq !== seqRef.current) return; // stale response
        setProvider(data.provider);
        setNotice(data.notice);
        setTotalResults(data.totalResults);
        setPage(data.page);
        setArticles((prev) => {
          if (!next.append) return data.articles;
          const seen = new Set(prev.map((a) => a.id));
          return [...prev, ...data.articles.filter((a) => !seen.has(a.id))];
        });
      } catch {
        if (seq !== seqRef.current) return;
        if (!next.append) {
          setArticles([]);
          setError("We couldn't load headlines right now. Check your connection and try again.");
        } else {
          showToast("Couldn't load more stories — please retry");
        }
      } finally {
        if (seq === seqRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [showToast],
  );

  const goToCategory = useCallback(
    (nextCategory: Category) => {
      setSavedOnly(false);
      setCategory(nextCategory);
      setAppliedQuery("");
      setArticles([]);
      syncUrl({ category: nextCategory, country, q: "" });
      void fetchFeed({ category: nextCategory, country, q: "", page: 1, append: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [country, fetchFeed, syncUrl],
  );

  const goToCountry = useCallback(
    (nextCountry: string) => {
      setCountry(nextCountry);
      setArticles([]);
      syncUrl({ category, country: nextCountry, q: appliedQuery });
      void fetchFeed({ category, country: nextCountry, q: appliedQuery, page: 1, append: false });
    },
    [appliedQuery, category, fetchFeed, syncUrl],
  );

  const goToSearch = useCallback(
    (q: string) => {
      setSavedOnly(false);
      setAppliedQuery(q);
      setArticles([]);
      syncUrl({ category, country, q });
      void fetchFeed({ category, country, q, page: 1, append: false });
    },
    [category, country, fetchFeed, syncUrl],
  );

  const retry = useCallback(() => {
    setArticles([]);
    void fetchFeed({ category, country, q: appliedQuery, page: 1, append: false });
  }, [appliedQuery, category, country, fetchFeed]);

  const loadMore = useCallback(() => {
    void fetchFeed({ category, country, q: appliedQuery, page: page + 1, append: true });
  }, [appliedQuery, category, country, fetchFeed, page]);

  const categoryMeta = CATEGORIES.find((c) => c.id === category);
  const showHero = !savedOnly && !appliedQuery.trim() && articles.length > 0;
  const hero = showHero ? articles[0] : null;
  const secondary = showHero ? articles.slice(1, 4) : [];
  const gridArticles = savedOnly
    ? savedArticles
    : showHero
      ? articles.slice(4)
      : articles;
  const hasMore = !savedOnly && !loading && articles.length < totalResults && articles.length > 0;
  const tickerItems = !savedOnly && !appliedQuery.trim() ? articles.slice(0, 8) : [];

  const heading = savedOnly
    ? "Your saved stories"
    : appliedQuery.trim()
      ? `Results for “${appliedQuery.trim()}”`
      : (categoryMeta?.label ?? "Top Stories");

  const subheading = savedOnly
    ? "Stored only in this browser — no account, no tracking."
    : appliedQuery.trim()
      ? `${totalResults} ${totalResults === 1 ? "story" : "stories"} matching your search in the ${countryLabel(country)} wire.`
      : `${categoryMeta?.blurb ?? ""} · ${countryLabel(country)} edition · ${totalResults} stories`;

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#stories"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to stories
      </a>

      <Header
        category={category}
        onCategory={goToCategory}
        country={country}
        onCountry={goToCountry}
        query={appliedQuery}
        onSearch={goToSearch}
        savedCount={savedArticles.length}
        savedOnly={savedOnly}
        onToggleSaved={() => setSavedOnly((v) => !v)}
      />

      {/* Headline ticker */}
      {tickerItems.length > 1 && (
        <div className="flex items-stretch border-b border-line bg-ink text-paper dark:border-line-dark dark:bg-stone-900" aria-label="Latest headlines ticker">
          <span className="flex shrink-0 items-center bg-accent px-3 py-2 text-[11px] font-bold tracking-widest uppercase">
            Latest
          </span>
          <div className="relative flex-1 overflow-hidden">
            <div className="ticker-track flex w-max animate-ticker items-center gap-10 px-4 py-2 text-sm whitespace-nowrap">
              {[...tickerItems, ...tickerItems].map((a, i) => (
                <button
                  key={`${a.id}-${i}`}
                  type="button"
                  onClick={() => setReader(a)}
                  aria-hidden={i >= tickerItems.length}
                  tabIndex={i >= tickerItems.length ? -1 : 0}
                  className="cursor-pointer hover:text-amber-200"
                >
                  {a.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <main id="stories" className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">
        {/* Section heading */}
        <div className="flex flex-wrap items-end justify-between gap-3 py-7">
          <div>
            <h1 className="font-serif text-4xl font-black tracking-tight sm:text-5xl">{heading}</h1>
            <p aria-live="polite" className="mt-2 text-sm text-ink-soft dark:text-stone-400">
              {loading && !articles.length ? "Gathering the latest headlines…" : subheading}
            </p>
          </div>
          {!savedOnly && provider !== "newsapi" && articles.length > 0 && (
            <span
              className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
              title={notice}
            >
              {provider === "rss" ? "Wire edition" : "Demo edition (offline)"}
            </span>
          )}
        </div>

        {notice && !savedOnly && provider !== "newsapi" && !loading && articles.length > 0 && (
          <p className="mb-6 flex items-start gap-2 rounded-xl border border-line bg-white/60 px-4 py-3 text-sm text-ink-soft dark:border-line-dark dark:bg-white/5 dark:text-stone-300">
            <Newspaper className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
            {notice}
          </p>
        )}

        {/* Loading skeletons */}
        {loading && articles.length === 0 && !savedOnly && (
          <div aria-busy="true" aria-label="Loading headlines" className="grid gap-5 pb-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div role="alert" className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center dark:border-red-900 dark:bg-red-950/30">
            <AlertTriangle className="mx-auto h-10 w-10 text-accent" aria-hidden />
            <h2 className="mt-3 font-serif text-2xl font-bold">The presses stalled</h2>
            <p className="mt-2 text-sm text-ink-soft dark:text-stone-300">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent/90"
            >
              <RotateCcw className="h-4 w-4" aria-hidden /> Try again
            </button>
          </div>
        )}

        {/* Hero + secondary rail */}
        {!loading && hero && (
          <div className="grid gap-5 pb-8 xl:grid-cols-4">
            <div className="xl:col-span-3">
              <HeroStory
                article={hero}
                saved={savedIds.has(hero.id)}
                onToggleSave={toggleSave}
                onOpen={setReader}
              />
            </div>
            {secondary.length > 0 && (
              <aside aria-label="More top stories" className="flex flex-col divide-y divide-line rounded-3xl border border-line bg-white/60 dark:divide-line-dark dark:border-line-dark dark:bg-stone-900/50">
                <p className="px-5 pt-4 pb-1 text-[11px] font-bold tracking-widest text-accent uppercase dark:text-accent-dark">
                  Also developing
                </p>
                {secondary.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setReader(a)}
                    className="flex-1 px-5 py-4 text-left transition hover:bg-white dark:hover:bg-white/5"
                  >
                    <span className="text-[11px] font-semibold tracking-wider text-ink-soft uppercase dark:text-stone-400">
                      {a.source}
                    </span>
                    <span className="mt-1 line-clamp-3 font-serif text-base leading-snug font-bold">
                      {a.title}
                    </span>
                  </button>
                ))}
              </aside>
            )}
          </div>
        )}

        {/* Empty states */}
        {!loading && !error && !savedOnly && articles.length === 0 && (
          <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-stone-300 px-6 py-12 text-center dark:border-stone-700">
            <SearchX className="mx-auto h-10 w-10 text-stone-400" aria-hidden />
            <h2 className="mt-3 font-serif text-2xl font-bold">No stories found</h2>
            <p className="mt-2 text-sm text-ink-soft dark:text-stone-400">
              {appliedQuery.trim()
                ? `Nothing matched “${appliedQuery.trim()}”. Try a broader term or another section.`
                : "This section is quiet right now. Try another section or edition."}
            </p>
            <button
              type="button"
              onClick={() => goToCategory("general")}
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-accent dark:bg-paper dark:text-ink"
            >
              Browse top stories
            </button>
          </div>
        )}

        {savedOnly && savedArticles.length === 0 && (
          <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-stone-300 px-6 py-12 text-center dark:border-stone-700">
            <Bookmark className="mx-auto h-10 w-10 text-stone-400" aria-hidden />
            <h2 className="mt-3 font-serif text-2xl font-bold">Nothing saved yet</h2>
            <p className="mt-2 text-sm text-ink-soft dark:text-stone-400">
              Tap the bookmark on any story and it will wait for you here — stored only in this
              browser.
            </p>
            <button
              type="button"
              onClick={() => setSavedOnly(false)}
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-accent dark:bg-paper dark:text-ink"
            >
              Discover stories
            </button>
          </div>
        )}

        {/* Card grid */}
        {gridArticles.length > 0 && (
          <section aria-label="Stories" className="grid gap-5 pb-4 sm:grid-cols-2 lg:grid-cols-3">
            {gridArticles.map((a) => (
              <NewsCard
                key={a.id}
                article={a}
                saved={savedIds.has(a.id)}
                badgeLabel={!savedOnly && appliedQuery.trim() ? "Search result" : undefined}
                onToggleSave={toggleSave}
                onOpen={setReader}
              />
            ))}
          </section>
        )}

        {/* Pagination */}
        {!savedOnly && articles.length > 0 && (
          <div className="flex flex-col items-center gap-2 pt-6 pb-2">
            {hasMore ? (
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper shadow transition hover:bg-accent disabled:opacity-60 dark:bg-paper dark:text-ink dark:hover:bg-accent dark:hover:text-white"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading more…
                  </>
                ) : (
                  "Load more stories"
                )}
              </button>
            ) : (
              !loading && (
                <p className="text-sm text-ink-soft dark:text-stone-500">
                  You&apos;re all caught up in this section.
                </p>
              )
            )}
            <p className="text-xs text-ink-soft dark:text-stone-500">
              Showing {articles.length} of {totalResults} stories
            </p>
          </div>
        )}
      </main>

      <Footer onCategory={goToCategory} />

      <ArticleReader
        article={reader}
        saved={reader ? savedIds.has(reader.id) : false}
        badgeLabel={!savedOnly && appliedQuery.trim() ? "Search result" : undefined}
        onClose={() => setReader(null)}
        onToggleSave={toggleSave}
        onShare={shareArticle}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-paper shadow-xl dark:bg-paper dark:text-ink"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 dark:text-emerald-600" aria-hidden />
          {toast}
        </div>
      )}
    </div>
  );
}
