import { NextResponse } from "next/server";
import { CATEGORY_IDS, COUNTRY_CODES } from "@/lib/categories";
import { getNews } from "@/lib/news";
import type { Category } from "@/lib/types";

export const runtime = "nodejs";

/**
 * GET /api/news?category=general&country=in&q=&page=1&pageSize=12
 * Proxies upstream news so no API key ever reaches the browser.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const categoryRaw = searchParams.get("category") ?? "general";
  const category: Category = (CATEGORY_IDS.has(categoryRaw) ? categoryRaw : "general") as Category;

  const countryRaw = (searchParams.get("country") ?? "in").toLowerCase();
  const country = COUNTRY_CODES.has(countryRaw) ? countryRaw : "in";

  const q = (searchParams.get("q") ?? "").slice(0, 80);
  const page = Math.min(10, Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1));
  const pageSize = Math.min(
    24,
    Math.max(1, Number.parseInt(searchParams.get("pageSize") ?? "12", 10) || 12),
  );

  try {
    const result = await getNews({ category, country, q, page, pageSize });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load headlines right now. Please try again." },
      { status: 502 },
    );
  }
}
