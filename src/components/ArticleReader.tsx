"use client";

import { useEffect, useMemo, useRef } from "react";
import { Bookmark, Clock3, ExternalLink, Share2, X } from "lucide-react";
import type { Article } from "@/lib/types";
import { categoryLabel } from "@/lib/categories";
import { cn, formatDate, readingMinutes } from "@/lib/utils";
import NewsImage from "./NewsImage";

interface ArticleReaderProps {
  article: Article | null;
  saved: boolean;
  badgeLabel?: string;
  onClose: () => void;
  onToggleSave: (a: Article) => void;
  onShare: (a: Article) => void;
}

export default function ArticleReader({
  article,
  saved,
  badgeLabel,
  onClose,
  onToggleSave,
  onShare,
}: ArticleReaderProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!article) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [article, onClose]);

  const keyPoints = useMemo(() => {
    if (!article) return [];
    const sentences = article.description
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 30);
    return sentences.slice(0, 3);
  }, [article]);

  if (!article) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Story brief: ${article.title}`}
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
    >
      <button
        type="button"
        aria-label="Close story brief"
        onClick={onClose}
        className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
      />
      <div className="reader-scroll relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-paper shadow-2xl sm:rounded-3xl dark:bg-stone-900">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-paper/95 px-5 py-3 backdrop-blur dark:border-line-dark dark:bg-stone-900/95">
          <p className="text-[11px] font-bold tracking-wider text-accent uppercase dark:text-accent-dark">
            {badgeLabel ?? categoryLabel(article.category)} · {article.source}
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line transition hover:border-accent hover:text-accent dark:border-line-dark"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="relative aspect-[16/8]">
          <NewsImage src={article.imageUrl} alt={article.title} priority />
        </div>

        <div className="px-5 py-6 sm:px-8">
          <h2 className="font-serif text-3xl leading-tight font-black text-balance sm:text-4xl">
            {article.title}
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft dark:text-stone-400">
            {article.author && <span>By {article.author}</span>}
            <span aria-hidden>·</span>
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5" aria-hidden /> {readingMinutes(article)} min brief
            </span>
          </p>

          {keyPoints.length > 0 && (
            <section aria-labelledby="key-points" className="mt-6 rounded-2xl border border-line bg-white/70 p-5 dark:border-line-dark dark:bg-white/5">
              <h3 id="key-points" className="text-xs font-bold tracking-widest text-accent uppercase dark:text-accent-dark">
                The brief in 30 seconds
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-stone-700 dark:text-stone-200">
                {keyPoints.map((point) => (
                  <li key={point.slice(0, 48)}>{point}</li>
                ))}
              </ul>
            </section>
          )}

          <p className="mt-6 leading-relaxed text-stone-700 dark:text-stone-200">
            {article.description ||
              "Citizen publishes a short brief for this story and links directly to the publisher for the full report. Nothing is rewritten or republished verbatim — the original reporting belongs to the source named above."}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft dark:text-stone-400">
            This brief summarises the publisher&apos;s own introduction to the story. For full
            reporting, analysis and multimedia, continue at the source.
          </p>

          <div className="sticky bottom-0 mt-8 flex flex-wrap gap-2 border-t border-line bg-paper/95 py-4 backdrop-blur dark:border-line-dark dark:bg-stone-900/95">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-accent/90"
            >
              Read full story at {article.source} <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
            <button
              type="button"
              onClick={() => onToggleSave(article)}
              aria-pressed={saved}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-medium transition",
                saved
                  ? "border-accent bg-accent/10 text-accent dark:text-accent-dark"
                  : "border-line hover:border-accent hover:text-accent dark:border-line-dark",
              )}
            >
              <Bookmark className={cn("h-4 w-4", saved && "fill-current")} aria-hidden />
              {saved ? "Saved" : "Save for later"}
            </button>
            <button
              type="button"
              onClick={() => onShare(article)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2.5 text-sm font-medium transition hover:border-accent hover:text-accent dark:border-line-dark"
            >
              <Share2 className="h-4 w-4" aria-hidden /> Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
