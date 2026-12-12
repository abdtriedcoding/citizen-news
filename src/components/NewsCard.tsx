"use client";

import { ArrowUpRight, Bookmark, Clock3 } from "lucide-react";
import type { Article } from "@/lib/types";
import { categoryLabel } from "@/lib/categories";
import { cn, readingMinutes, timeAgo } from "@/lib/utils";
import NewsImage from "./NewsImage";

interface NewsCardProps {
  article: Article;
  saved: boolean;
  /** Overrides the category badge (e.g. "Search result" — search spans sections). */
  badgeLabel?: string;
  onToggleSave: (a: Article) => void;
  onOpen: (a: Article) => void;
}

export default function NewsCard({ article, saved, badgeLabel, onToggleSave, onOpen }: NewsCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(23,20,16,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgba(23,20,16,0.35)] dark:border-line-dark dark:bg-stone-900/70 dark:hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.8)]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpen(article)}
          aria-label={`Read brief: ${article.title}`}
          className="absolute inset-0 cursor-pointer"
        >
          <NewsImage
            src={article.imageUrl}
            alt={article.title}
            className="transition duration-500 group-hover:scale-[1.04]"
          />
        </button>
        <span className="absolute top-3 left-3 rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-paper uppercase backdrop-blur">
          {badgeLabel ?? categoryLabel(article.category)}
        </span>
        <button
          type="button"
          onClick={() => onToggleSave(article)}
          aria-pressed={saved}
          aria-label={saved ? `Remove "${article.title}" from saved` : `Save "${article.title}"`}
          className={cn(
            "absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full shadow transition",
            saved
              ? "bg-accent text-white"
              : "bg-white/90 text-ink hover:bg-white dark:bg-stone-900/90 dark:text-stone-100",
          )}
        >
          <Bookmark className={cn("h-4.5 w-4.5", saved && "fill-current")} aria-hidden />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <p className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-accent uppercase dark:text-accent-dark">
          <span className="truncate">{article.source}</span>
          <span aria-hidden className="text-stone-300 dark:text-stone-600">·</span>
          <time dateTime={article.publishedAt} suppressHydrationWarning className="shrink-0 text-ink-soft dark:text-stone-400">
            {timeAgo(article.publishedAt)}
          </time>
        </p>

        <h3 className="font-serif text-[1.35rem] leading-snug font-bold text-balance">
          <button type="button" onClick={() => onOpen(article)} className="cursor-pointer text-left hover:underline hover:decoration-accent hover:underline-offset-4">
            {article.title}
          </button>
        </h3>

        {article.description && (
          <p className="line-clamp-3 text-sm leading-relaxed text-ink-soft dark:text-stone-400">
            {article.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <p className="flex min-w-0 items-center gap-1.5 text-xs text-ink-soft dark:text-stone-400">
            <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">
              {article.author ? `By ${article.author} · ` : ""}
              {readingMinutes(article)} min brief
            </span>
          </p>
          <button
            type="button"
            onClick={() => onOpen(article)}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-paper transition hover:bg-accent dark:bg-paper dark:text-ink dark:hover:bg-accent dark:hover:text-white"
          >
            Read brief
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </article>
  );
}
