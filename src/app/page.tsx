import type { Metadata } from "next";
import NewsApp from "@/components/NewsApp";
import { CATEGORY_IDS, COUNTRY_CODES, categoryLabel, countryLabel } from "@/lib/categories";
import { getNews } from "@/lib/news";
import type { Category } from "@/lib/types";

interface PageProps {
  searchParams: Promise<{ category?: string; country?: string; q?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const rawCategory = params.category ?? "general";
  const category = (CATEGORY_IDS.has(rawCategory) ? rawCategory : "general") as Category;
  const country = (params.country ?? "in").toLowerCase();
  const label = categoryLabel(category);
  const title = params.q
    ? `“${params.q}” headlines`
    : category === "general"
      ? undefined
      : `${label} news (${countryLabel(country)})`;
  return {
    title,
    description: `${label} headlines from the ${countryLabel(country)} edition — briefed by Citizen, linked to the original publisher.`,
  };
}

export const revalidate = 300;

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const rawCategory = params.category ?? "general";
  const category = (CATEGORY_IDS.has(rawCategory) ? rawCategory : "general") as Category;
  const countryRaw = (params.country ?? "in").toLowerCase();
  const country = COUNTRY_CODES.has(countryRaw) ? countryRaw : "in";
  const q = (params.q ?? "").slice(0, 80);

  const initialResult = await getNews({ category, country, q, page: 1, pageSize: 12 });

  return (
    <NewsApp
      initialCategory={category}
      initialCountry={country}
      initialQuery={q}
      initialResult={initialResult}
    />
  );
}
