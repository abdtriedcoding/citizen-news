export type Category =
  | "general"
  | "business"
  | "entertainment"
  | "health"
  | "science"
  | "sports"
  | "technology";

export interface Article {
  /** Stable id derived from the article URL. */
  id: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string | null;
  source: string;
  author: string | null;
  publishedAt: string; // ISO 8601
  category: Category;
}

export type Provider = "newsapi" | "rss" | "sample";

export interface NewsResult {
  articles: Article[];
  totalResults: number;
  provider: Provider;
  /** Human-readable note when we fell back to a secondary source. */
  notice?: string;
  page: number;
  pageSize: number;
}

export interface NewsQuery {
  category: Category;
  country: string;
  q: string;
  page: number;
  pageSize: number;
}
