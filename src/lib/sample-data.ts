import type { Article, Category } from "./types";

/**
 * Offline / last-resort stories. Only used when both NewsAPI and the RSS
 * wires are unreachable (e.g. no network). Headlines are evergreen explainers
 * so the demo edition never presents invented breaking news as real.
 */
const img = (seed: string) => `https://picsum.photos/seed/${seed}/1200/800`;
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

function a(
  seed: string,
  category: Category,
  title: string,
  description: string,
  source: string,
  author: string,
  hours: number,
): Article {
  const url = `https://example.org/citizen-demo/${seed}`;
  return {
    id: url,
    title,
    description,
    url,
    imageUrl: img(seed),
    source,
    author,
    publishedAt: hoursAgo(hours),
    category,
  };
}

export const SAMPLE_ARTICLES: Article[] = [
  a("citizen-city", "general", "Why cities are redesigning streets for people, not just cars", "From parklets to pedestrian-first crossings, a growing number of cities are treating street space as public space — and the results are easier to measure than the debates suggest.", "Citizen Desk", "Ayesha Rahman", 2),
  a("citizen-monsoon", "general", "Reading the sky: how weather forecasts got dramatically better in a decade", "Denser satellite coverage and machine-learning models now predict storm tracks days earlier. Meteorologists explain what changed — and what still surprises them.", "Citizen Desk", "Rohan Mehta", 5),
  a("citizen-markets", "business", "Small businesses are quietly adopting AI bookkeeping", "The tools promise hours saved every week. Owners say the real win is finally understanding their own cash flow in plain language instead of spreadsheets.", "Citizen Desk", "Priya Nair", 3),
  a("citizen-phone", "business", "The mid-range phone became the most interesting gadget of the year", "Flagship prices kept climbing while mid-range phones absorbed last year's best features. Buyers rewarded the value — and manufacturers noticed.", "Citizen Desk", "Arjun Shah", 7),
  a("citizen-cinema", "entertainment", "The return of the three-hour film is a gift to patient audiences", "Directors are reclaiming long runtimes, and audiences are showing up for them. Inside the economics of the unhurried epic.", "Citizen Desk", "Meera Kapoor", 4),
  a("citizen-festival", "entertainment", "Community festivals are becoming year-round creative hubs", "What began as an annual weekend now hosts workshops, residencies and open studios all year. The festival model is evolving.", "Citizen Desk", "Kabir Anand", 9),
  a("citizen-sleep", "health", "Sleep scientists say consistency beats duration for most people", "A regular wake time may matter more than chasing eight hours. Researchers break down what the latest studies actually support.", "Citizen Desk", "Dr. Sana Iqbal", 6),
  a("citizen-walk", "health", "The humble after-dinner walk, re-examined by researchers", "Short walks after meals keep showing measurable benefits for blood sugar and mood. Simple habits rarely get this much evidence.", "Citizen Desk", "Dr. Sana Iqbal", 11),
  a("citizen-telescope", "science", "A new generation of telescopes is mapping the sky at dawn", "Twilight surveys catch asteroids and transient events other observatories miss. The early shift is paying off.", "Citizen Desk", "Vikram Rao", 8),
  a("citizen-reef", "science", "Reef restoration teams report cautious signs of recovery", "Nursery-grown coral fragments, planted by hand, are surviving at encouraging rates in monitored sites.", "Citizen Desk", "Leah Fernandes", 14),
  a("citizen-chess", "sports", "Chess engines changed training. Human coaches changed them back", "Top players now blend engine preparation with old-school endgame drills. The synthesis is producing more inventive games.", "Citizen Desk", "Dev Patel", 10),
  a("citizen-climb", "sports", "Climbing's next frontier is old routes, climbed faster", "Speed specialists are redefining what established lines are capable of — with safety margins rethought from scratch.", "Citizen Desk", "Nina Thomas", 16),
  a("citizen-ai", "technology", "AI assistants are getting smaller, faster and more private", "On-device models now handle everyday tasks without sending data to the cloud. The trade-offs are getting interesting.", "Citizen Desk", "Ishaan Verma", 1),
  a("citizen-chip", "technology", "Why chip designers obsess over heat more than speed", "Every generation of silicon runs into the same wall: getting energy out. New packaging tricks are buying precious headroom.", "Citizen Desk", "Ishaan Verma", 12),
  a("citizen-library", "general", "Public libraries are lending far more than books these days", "Tools, seeds, streaming passes and quiet rooms: the modern library card is a surprisingly powerful civic subscription.", "Citizen Desk", "Ayesha Rahman", 20),
  a("citizen-startup", "business", "Bootstrapped founders explain why they skipped venture capital", "Slower growth, steadier sleep. A small but vocal cohort of profitable companies is making the case for staying unfunded.", "Citizen Desk", "Priya Nair", 22),
  a("citizen-vaccine", "health", "How mRNA platforms are being tested beyond infectious disease", "Researchers are exploring the same delivery technology for personalised cancer treatments and rare-disease therapies.", "Citizen Desk", "Dr. Sana Iqbal", 26),
  a("citizen-rover", "science", "Rovers are asking better questions of the Martian surface", "Smarter instruments and autonomous driving are extending what a six-wheeled geologist can do alone on another planet.", "Citizen Desk", "Vikram Rao", 30),
  a("citizen-stream", "entertainment", "Sound designers are the secret stars of modern streaming drama", "Whisper-quiet dialogue mixes and location-recorded ambience are reshaping how series sound — and how we watch them.", "Citizen Desk", "Meera Kapoor", 34),
  a("citizen-marathon", "sports", "Marathon training science is moving from mileage to timing", "When you run may matter almost as much as how far. Coaches are redesigning plans around circadian performance.", "Citizen Desk", "Dev Patel", 40),
  a("citizen-os", "technology", "Open-source operating systems are winning the classroom", "Cheap, repairable laptops running free software are quietly becoming the default school computer in many regions.", "Citizen Desk", "Nina Thomas", 48),
];

export function sampleFor(category: string, q: string): Article[] {
  let list = SAMPLE_ARTICLES;
  if (q.trim()) {
    const needle = q.trim().toLowerCase();
    list = list.filter((art) =>
      `${art.title} ${art.description} ${art.source}`.toLowerCase().includes(needle),
    );
  } else if (category !== "general") {
    const inCategory = list.filter((art) => art.category === category);
    if (inCategory.length >= 2) list = [...inCategory, ...list.filter((art) => art.category !== category)];
  }
  return list;
}
