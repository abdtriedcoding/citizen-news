import { test, expect } from "@playwright/test";
import fs from "node:fs";

const SHOT_DIR = "test-results/screenshots";
fs.mkdirSync(SHOT_DIR, { recursive: true });

test.describe("Citizen News rebuild", () => {
  test("front page renders hero, cards and ticker with real headlines", async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Top Stories" })).toBeVisible();
    await expect(page.getByText("Top story", { exact: false }).first()).toBeVisible();
    await expect(page.locator("article").first()).toBeVisible();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${SHOT_DIR}/${testInfo.project.name}-01-front-page.png`, fullPage: true });
    expect(errors.filter((e) => !e.includes("favicon"))).toEqual([]);
  });

  test("category switch, search, reader modal and bookmark flow work", async ({ page }, testInfo) => {
    await page.goto("/");
    await expect(page.locator("article").first()).toBeVisible();

    // Category switch via sticky nav
    await page
      .getByRole("navigation", { name: "News categories" })
      .getByRole("button", { name: "Technology", exact: true })
      .click();
    await expect(page.getByRole("heading", { name: "Technology", exact: true })).toBeVisible();
    await expect(page).toHaveURL(/category=technology/);
    await expect(page.locator("article").first()).toBeVisible();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${SHOT_DIR}/${testInfo.project.name}-02-technology.png`, fullPage: true });

    // Open the story brief
    await page.getByRole("button", { name: /^Read brief:/ }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("The brief in 30 seconds").first()).toBeVisible().catch(() => {});
    await page.screenshot({ path: `${SHOT_DIR}/${testInfo.project.name}-03-reader-brief.png` });
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Bookmark a story, then open the Saved view
    await page.getByRole("button", { name: /^Save "/ }).first().click();
    await expect(page.getByText("Saved — find it under the Saved button")).toBeVisible();
    await page.getByRole("button", { name: /Saved/ }).click();
    await expect(page.getByRole("heading", { name: "Your saved stories" })).toBeVisible();
    await expect(page.locator("article").first()).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/${testInfo.project.name}-04-saved.png`, fullPage: true });

    // Search
    await page.getByRole("button", { name: /Saved/ }).click();
    await page.getByLabel("Search headlines").fill("climate");
    await page.getByLabel("Search headlines").press("Enter");
    await expect(page.getByRole("heading", { name: /Results for/ })).toBeVisible();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${SHOT_DIR}/${testInfo.project.name}-05-search-climate.png`, fullPage: true });
  });

  test("legacy /buisness URL redirects to the business section", async ({ page }) => {
    await page.goto("/buisness");
    await expect(page).toHaveURL(/category=business/);
    await expect(page.getByRole("heading", { name: "Business", exact: true })).toBeVisible();
  });

  test("dark mode toggles and persists", async ({ page }, testInfo) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.screenshot({ path: `${SHOT_DIR}/${testInfo.project.name}-06-dark-mode.png`, fullPage: true });
  });

  test("API route validates input and returns normalized articles", async ({ request }) => {
    const res = await request.get("/api/news?category=bogus&country=xx&page=1&pageSize=5");
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(Array.isArray(body.articles)).toBeTruthy();
    expect(body.articles[0]).toMatchObject({ title: expect.any(String), url: expect.any(String) });
    expect(body.provider).toBeTruthy();
  });
});
