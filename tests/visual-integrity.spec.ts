import { test, expect } from "@playwright/test";

test.describe("Visual Integrity", () => {
  test("Homepage should have a navbar and footer", async ({ page }) => {
    await page.goto("/");

    const navbar = page.locator("nav.navbar");
    await expect(navbar).toBeVisible();

    const footer = page.locator("footer");
    await expect(footer).toBeVisible();
  });

  test("Navbar should contain the author name", async ({ page }) => {
    await page.goto("/");
    const title = page.locator('.navbar-brand [itemprop="name"]');
    await expect(title).toContainText("Andrew Brampton");
  });

  test("Main content area should be present", async ({ page }) => {
    await page.goto("/");
    const main = page.locator("main");
    await expect(main).toBeVisible();
  });

  test("Post pages should have a title and date", async ({ page }) => {
    await page.goto(
      "/post/2015/09/09/unrolling-loops-at-runtime-with-byte-buddy/",
    );

    const h1 = page.locator("h1");
    await expect(h1).toBeVisible();
    await expect(h1).not.toBeEmpty();

    const date = page.locator("time");
    await expect(date).toBeVisible();
  });

  test("Mobile navbar toggle should show and hide navigation menu", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    const toggle = page.locator(".navbar-toggle");
    const collapse = page.locator(".navbar-collapse");
    const aboutLink = collapse.getByRole("link", { name: "About Me" });

    await expect(toggle).toBeVisible();
    await expect(collapse).not.toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    await expect(collapse).toBeVisible();
    await expect(aboutLink).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    await toggle.click();
    await expect(collapse).not.toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("Top-level navbar links should navigate correctly", async ({ page }) => {
    await page.goto("/");
    await page
      .locator(".navbar-collapse")
      .getByRole("link", { name: "About Me" })
      .click();
    await expect(page).toHaveURL(/\/about-me\/$/);
    await expect(page.locator("h1")).toBeVisible();
  });
});
