import { test, expect } from "@playwright/test";

test.describe("Table Integrity", () => {
  test("Tables should be rendered with the correct class", async ({ page }) => {
    // Visit a post with a table (Unrolling Loops)
    await page.goto(
      "/post/2015/09/09/unrolling-loops-at-runtime-with-byte-buddy/",
    );

    const table = page.locator("table.table");
    await expect(table).toBeVisible();

    // Verify it doesn't have sortable attributes by default
    const sortable = await table.getAttribute("data-sortable");
    expect(sortable).toBeNull();
  });

  test("Table content should be in the expected order", async ({ page }) => {
    await page.goto(
      "/post/2015/09/09/unrolling-loops-at-runtime-with-byte-buddy/",
    );

    const table = page.locator("table.table");
    const firstCell = await table
      .locator("tbody tr")
      .first()
      .locator("td")
      .first()
      .textContent();

    // In the markdown, the first row is "Loop"
    expect(firstCell).toContain("Loop");
  });

  test("Sortable table should sort rows when clicking a column header", async ({
    page,
  }) => {
    await page.goto("/post/2021/04/03/alternative-milks/");

    const table = page.locator("table[data-sortable]");
    await expect(table).toBeVisible();
    await expect(table).toHaveAttribute("data-sortable-initialized", "true");

    const rowCount = await table.locator("tbody tr").count();
    expect(rowCount).toBeGreaterThan(5);

    const firstRowBefore = await table
      .locator("tbody tr")
      .first()
      .textContent();

    const caloriesHeader = table.locator("thead th", { hasText: "Calories" });
    await caloriesHeader.click();
    await expect(caloriesHeader).toHaveAttribute("data-sorted", "true");

    const firstRowAsc = await table.locator("tbody tr").first().textContent();
    await caloriesHeader.click();
    const firstRowDesc = await table.locator("tbody tr").first().textContent();

    expect(firstRowAsc).not.toBe(firstRowDesc);
    expect(firstRowBefore).not.toBeNull();

    const waterHeader = table.locator("thead th", { hasText: "Water Usage" });
    await waterHeader.click();
    await expect(waterHeader).toHaveAttribute("data-sorted", "true");

    const waterRowAsc = await table.locator("tbody tr").first().textContent();
    await waterHeader.click();
    const waterRowDesc = await table.locator("tbody tr").first().textContent();

    expect(waterRowAsc).not.toBe(waterRowDesc);
  });
});
