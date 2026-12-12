"use client";

import { ArrowUpRight, Bookmark, Flame } from "lucide-react";
import type { Article } from "@/lib/types";
import { cn, readingMinutes, timeAgo } from "@/lib/utils";
import NewsImage from "./NewsImage";

interface HeroStoryProps {
  article: Article;
  saved: boolean;
  onToggleSave: (a: Article) => void;
  onOpen: (a: Article) => void;
}

export default function HeroStory({ article, saved, onToggleSave, onOpen }: HeroStoryProps) {
  return (
    <article className="group grid overflow-hidden rounded-3xl border border-line bg-white shadow-sm lg:grid-cols-5 dark:border-line-dark dark:bg-stone-900/70">
      <button
        type="button"
        onClick={() => onOpen(article)}
        aria-label={`Read brief: ${article.title}`}
        className="relative block aspect-[16/10] cursor-pointer overflow-hidden lg:col-span-3 lg:aspect-auto lg:min-h-[380px]"
      >
        <NewsImage
          src={article.imageUrl}
          alt={article.title}
          priority
          className="transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase shadow">
          <Flame className="h-3.5 w-3.5" aria-hidden /> Top story
        </span>
      </button>

      <div className="flex flex-col justify-center gap-3 p-6 sm:p-8 lg:col-span-2">
        <p className="text-[11px] font-semibold tracking-wider text-accent uppercase dark:text-accent-dark">
          {article.source} · <time dateTime={article.publishedAt} suppressHydrationWarning>{timeAgo(article.publishedAt)}</time>
        </p>
        <h2 className="font-serif text-3xl leading-tight font-black text-balance sm:text-4xl">
          <button type="button" onClick={() => onOpen(article)} className="cursor-pointer text-left hover:underline hover:decoration-accent hover:underline-offset-4">
            {article.title}
          </button>
        </h2>
        {article.description && (
          <p className="line-clamp-4 leading-relaxed text-ink-soft dark:text-stone-300">
            {article.description}
          </p>
        )}
        <p className="text-sm text-ink-soft dark:text-stone-400">
          {article.author ? `By ${article.author} · ` : ""}
          {readingMinutes(article)} min brief
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpen(article)}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-accent/90"
          >
            Read the brief <ArrowUpRight className="h-4 w-4" aria-hidden />
          </button>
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
            {saved ? "Saved" : "Save story"}
          </button>
        </div>
      </div>
    </article>
  );
}
