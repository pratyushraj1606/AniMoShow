/**
 * AniMoShow E2E Smoke Tests
 * 
 * Setup:
 *   npm install -D playwright @playwright/test
 *   npx playwright install
 * 
 * Run:
 *   npx playwright test e2e/smoke.test.ts
 * 
 * These tests verify critical user flows work end-to-end.
 */

import { test, expect } from "@playwright/test";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

test.describe("AniMoShow Smoke Tests", () => {
  test("Homepage loads with content", async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle(/AniMoShow/);
    // Check that trending section exists
    await expect(page.locator("main")).toBeVisible();
  });

  test("Navigation links work", async ({ page }) => {
    await page.goto(BASE_URL);

    // Movies page
    await page.click('a[href="/movies"]');
    await expect(page).toHaveURL(`${BASE_URL}/movies`);

    // TV Shows page
    await page.click('a[href="/tv-shows"]');
    await expect(page).toHaveURL(`${BASE_URL}/tv-shows`);

    // Anime page
    await page.click('a[href="/anime"]');
    await expect(page).toHaveURL(`${BASE_URL}/anime`);

    // Schedule page
    await page.click('a[href="/schedule"]');
    await expect(page).toHaveURL(`${BASE_URL}/schedule`);
  });

  test("Search works", async ({ page }) => {
    await page.goto(`${BASE_URL}/search?q=inception`);
    await expect(page.locator("main")).toBeVisible();
    // Should show results or empty state
    await page.waitForTimeout(2000);
  });

  test("Login page renders", async ({ page }) => {
    await page.goto(`${BASE_URL}/auth/login`);
    await expect(page.locator("text=Login")).toBeVisible();
    await expect(page.locator("text=Signup")).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("Signup page renders", async ({ page }) => {
    await page.goto(`${BASE_URL}/auth/signup`);
    await expect(page.locator("text=Signup")).toBeVisible();
    await expect(page.locator('input[placeholder="johndoe"]')).toBeVisible();
  });

  test("404 page shows for invalid routes", async ({ page }) => {
    await page.goto(`${BASE_URL}/this-page-does-not-exist`);
    await expect(page.locator("main")).toBeVisible();
  });

  test("API health - trending endpoint", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/trending?type=movie`);
    expect(res.status()).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty("results");
  });

  test("API health - search endpoint", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/search?q=naruto&type=all`);
    expect(res.status()).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty("results");
  });

  test("Protected routes redirect to login", async ({ page }) => {
    await page.goto(`${BASE_URL}/profile`);
    // Should redirect to login
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toContain("/auth/login");
  });

  test("Schedule page loads", async ({ page }) => {
    await page.goto(`${BASE_URL}/schedule`);
    await expect(page.locator("main")).toBeVisible();
  });

  test("Community page loads", async ({ page }) => {
    await page.goto(`${BASE_URL}/community`);
    await expect(page.locator("main")).toBeVisible();
  });

  test("Legal pages exist", async ({ page }) => {
    await page.goto(`${BASE_URL}/privacy`);
    await expect(page.locator("text=Privacy Policy")).toBeVisible();

    await page.goto(`${BASE_URL}/terms`);
    await expect(page.locator("text=Terms of Service")).toBeVisible();

    await page.goto(`${BASE_URL}/contact`);
    await expect(page.locator("text=Contact Us")).toBeVisible();
  });
});
