import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <p className="font-serif text-7xl font-black text-accent">404</p>
      <h1 className="mt-3 font-serif text-3xl font-bold">This page went to press without us</h1>
      <p className="mt-2 text-ink-soft dark:text-stone-400">
        The story you&apos;re looking for isn&apos;t in this edition.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-accent dark:bg-paper dark:text-ink"
      >
        Back to the front page
      </Link>
    </div>
  );
}
