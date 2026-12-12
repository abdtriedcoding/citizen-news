"use client";

import { useEffect, useState } from "react";
import { Bookmark, Moon, Search, Sun, X } from "lucide-react";
import { CATEGORIES, COUNTRIES } from "@/lib/categories";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

interface HeaderProps {
  category: Category;
  onCategory: (c: Category) => void;
  country: string;
  onCountry: (c: string) => void;
  query: string;
  onSearch: (q: string) => void;
  savedCount: number;
  savedOnly: boolean;
  onToggleSaved: () => void;
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("citizen-theme", next ? "dark" : "light");
    } catch {
      /* private mode */
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-accent hover:text-accent dark:border-line-dark dark:text-stone-300 dark:hover:text-accent-dark"
    >
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

export default function Header({
  category,
  onCategory,
  country,
  onCountry,
  query,
  onSearch,
  savedCount,
  savedOnly,
  onToggleSaved,
}: HeaderProps) {
  const [draft, setDraft] = useState(query);
  useEffect(() => setDraft(query), [query]);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header>
      {/* Dateline strip */}
      <div className="border-b border-line dark:border-line-dark">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-[11px] tracking-wide text-ink-soft uppercase sm:px-6 dark:text-stone-400">
          <span className="truncate" suppressHydrationWarning>{today}</span>
          <span className="hidden items-center gap-2 md:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Live wire · Updated continuously
          </span>
          <span className="shrink-0">Est. 2022 · Rebuilt 2026</span>
        </div>
      </div>

      {/* Masthead */}
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 pt-5 pb-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-serif text-5xl font-black tracking-tight sm:text-6xl">
            Citizen<span className="text-accent">.</span>
          </p>
          <p className="mt-1 text-sm text-ink-soft dark:text-stone-400">
            Headlines that matter — every story linked to its original source.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form
            role="search"
            className="flex min-w-52 flex-1 items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-2 shadow-sm focus-within:border-accent sm:flex-none dark:border-line-dark dark:bg-white/5"
            onSubmit={(e) => {
              e.preventDefault();
              onSearch(draft.trim());
            }}
          >
            <Search className="h-4 w-4 shrink-0 text-ink-soft" aria-hidden />
            <label htmlFor="site-search" className="sr-only">
              Search headlines
            </label>
            <input
              id="site-search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search headlines…"
              className="w-36 bg-transparent text-sm outline-none placeholder:text-stone-400 sm:w-44"
            />
            {draft && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setDraft("");
                  onSearch("");
                }}
                className="text-ink-soft hover:text-accent"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          <label className="sr-only" htmlFor="edition">
            Country edition
          </label>
          <select
            id="edition"
            value={country}
            onChange={(e) => onCountry(e.target.value)}
            className="h-10 cursor-pointer rounded-full border border-line bg-white/70 px-3 text-sm shadow-sm outline-none focus:border-accent dark:border-line-dark dark:bg-stone-900 dark:text-stone-100"
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label} edition
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onToggleSaved}
            aria-pressed={savedOnly}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium shadow-sm transition",
              savedOnly
                ? "border-accent bg-accent text-white hover:bg-accent/90"
                : "border-line bg-white/70 text-ink hover:border-accent hover:text-accent dark:border-line-dark dark:bg-white/5 dark:text-stone-100",
            )}
          >
            <Bookmark className={cn("h-4 w-4", savedOnly && "fill-current")} aria-hidden />
            Saved
            {savedCount > 0 && (
              <span
                className={cn(
                  "inline-flex min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold",
                  savedOnly ? "bg-white text-accent" : "bg-accent text-white",
                )}
              >
                {savedCount}
              </span>
            )}
          </button>

          <ThemeToggle />
        </div>
      </div>

      {/* Category nav — sticky */}
      <nav
        aria-label="News categories"
        className="sticky top-0 z-40 border-y border-line bg-paper/90 backdrop-blur-md dark:border-line-dark dark:bg-paper-dark/90"
      >
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((c) => {
            const active = category === c.id && !savedOnly;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onCategory(c.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition",
                  active
                    ? "bg-ink text-paper shadow dark:bg-paper dark:text-ink"
                    : "text-ink-soft hover:bg-stone-200/70 hover:text-ink dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-white",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
