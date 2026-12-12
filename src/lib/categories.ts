import type { Category } from "./types";

export const CATEGORIES: { id: Category; label: string; blurb: string }[] = [
  { id: "general", label: "Top Stories", blurb: "The day's most important headlines" },
  { id: "business", label: "Business", blurb: "Markets, money and companies" },
  { id: "entertainment", label: "Entertainment", blurb: "Film, music, arts and culture" },
  { id: "health", label: "Health", blurb: "Medicine, wellness and wellbeing" },
  { id: "science", label: "Science", blurb: "Discovery, space and the natural world" },
  { id: "sports", label: "Sports", blurb: "Results, analysis and rivalry" },
  { id: "technology", label: "Technology", blurb: "Gadgets, AI and the wider tech story" },
];

export const COUNTRIES: { code: string; label: string }[] = [
  { code: "in", label: "India" },
  { code: "us", label: "United States" },
  { code: "gb", label: "United Kingdom" },
  { code: "au", label: "Australia" },
  { code: "ca", label: "Canada" },
];

export const CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));
export const COUNTRY_CODES = new Set<string>(COUNTRIES.map((c) => c.code));

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? "Top Stories";
}

export function countryLabel(code: string): string {
  return COUNTRIES.find((c) => c.code === code)?.label ?? code.toUpperCase();
}
