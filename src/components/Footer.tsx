import { CATEGORIES } from "@/lib/categories";
import type { Category } from "@/lib/types";

interface FooterProps {
  onCategory: (c: Category) => void;
}

export default function Footer({ onCategory }: FooterProps) {
  return (
    <footer className="mt-16 border-t-2 border-ink dark:border-paper">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-serif text-3xl font-black">
            Citizen<span className="text-accent">.</span>
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft dark:text-stone-400">
            A college project from 2022, rebuilt in 2026. Top headlines across seven sections —
            each one briefed here and linked to its original publisher.
          </p>
        </div>
        <nav aria-label="Footer categories">
          <p className="text-xs font-bold tracking-widest uppercase">Sections</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onCategory(c.id)}
                  className="text-ink-soft transition hover:text-accent dark:text-stone-300"
                >
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="text-xs font-bold tracking-widest uppercase">Sources &amp; honesty</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft dark:text-stone-400">
            Headlines via NewsAPI and public news wires (BBC, Al Jazeera). Citizen never
            republishes full articles — briefs link straight to the publisher. If a feed is
            unreachable, a clearly labelled demo edition takes its place.
          </p>
        </div>
      </div>
      <div className="border-t border-line dark:border-line-dark">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-ink-soft sm:px-6 dark:text-stone-500">
          <span>© {new Date().getFullYear()} Citizen News · Originally by Abdullah Siddiqui</span>
          <span>Terms apply to linked publishers&apos; content.</span>
        </div>
      </div>
    </footer>
  );
}
