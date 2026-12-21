import { test, expect } from "@playwright/test";

test.describe("CSS and Visual Integrity", () => {
  test.beforeEach(async ({ page }) => {
    // Fail test if any local asset fails to load
    page.on("requestfailed", (request) => {
      if (request.url().startsWith("http://localhost")) {
        throw new Error(`Request failed: ${request.url()}`);
      }
    });
  });

  test("Bootstrap and Fonts should be applied to Homepage", async ({
    page,
  }) => {
    await page.goto("/");

    // Verify Bootstrap Grid (Container)
    const container = page.locator(".container.main");
    const box = await container.boundingBox();
    expect(box?.width).toBeGreaterThan(500); // Should be wide on desktop

    // Verify Fonts (Raleway from fonts.css)
    const h2 = page.locator("h2").first();
    const fontFamily = await h2.evaluate(
      (el) => window.getComputedStyle(el).fontFamily,
    );
    // Case-insensitive check to be robust
    expect(fontFamily.toLowerCase()).toContain("raleway");
  });

  test("Chroma Syntax Highlighting should be styled", async ({ page }) => {
    // Visit a post known to have code
    await page.goto("/post/2010/08/31/persec-python-script/");

    const codeBlock = page.locator("pre.chroma").first();
    await expect(codeBlock).toBeVisible();

    // Verify Hack monospace font stylesheet is linked and applied
    await expect(
      page.locator('head link[rel="stylesheet"][href*="hack-font"]'),
    ).toHaveCount(1);

    // Check specific Chroma color, Hack font, and syntax token spans
    const styles = await codeBlock.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        color: computed.color,
        backgroundColor: computed.backgroundColor,
        fontFamily: computed.fontFamily,
      };
    });
    expect(styles.color).not.toBe("");
    expect(styles.backgroundColor).not.toBe("transparent");
    expect(styles.fontFamily.toLowerCase()).toContain("hack");

    const tokenCount = await codeBlock.locator("span").count();
    expect(tokenCount).toBeGreaterThan(0);
  });

  test("Social Buttons should have Bootstrap-Social styles", async ({
    page,
  }) => {
    await page.goto("/post/2010/08/31/persec-python-script/");

    const rssBtn = page.locator(".btn-soundcloud");
    await expect(rssBtn).toBeVisible();
    await expect(rssBtn).toHaveAttribute("href", "/index.xml");

    // Verify background color (RSS/SoundCloud orange: rgb(255, 85, 0))
    const bgColor = await rssBtn.evaluate(
      (el) => window.getComputedStyle(el).backgroundColor,
    );
    expect(bgColor).toBe("rgb(255, 85, 0)");

    // "Follow on Twitter" button should be removed
    await expect(page.locator(".btn-twitter")).toHaveCount(0);
  });

  test("Custom Blog Styles (bramp.css) should be applied", async ({ page }) => {
    await page.goto("/");

    const jumbotron = page.locator(".jumbotron");
    const padding = await jumbotron.evaluate(
      (el) => window.getComputedStyle(el).paddingTop,
    );
    expect(padding).not.toBe("0px"); // Verify bootstrap/custom padding is applied
  });

  test("Icons should render (icons.css)", async ({ page }) => {
    await page.goto("/post/2010/08/31/persec-python-script/");

    const calendarIcon = page.locator(".icon-calendar").first();
    await expect(calendarIcon).toBeVisible();

    // Icons often have specific dimensions
    const box = await calendarIcon.boundingBox();
    expect(box?.width).toBeGreaterThan(5);
  });

  test("Homepage social links and SVG icons should render", async ({
    page,
  }) => {
    await page.goto("/");

    const socialLinks = page.locator("#social-wrapper a");
    const hrefs = await socialLinks.evaluateAll((els) =>
      els.map((el) => el.getAttribute("href")),
    );

    expect(hrefs).toContain("https://github.com/bramp");
    expect(hrefs).toContain("https://x.com/TheBramp");
    expect(hrefs).toContain("https://www.linkedin.com/in/bramp");
    expect(hrefs).toContain("/index.xml");
    expect(hrefs.some((href) => href?.includes("twitter.com"))).toBe(false);
    expect(hrefs.some((href) => href?.includes("feedburner.com"))).toBe(false);

    const iconCount = await page.locator("#social-wrapper svg.icon").count();
    expect(iconCount).toBe(hrefs.length);

    const iconHrefs = await page
      .locator("#social-wrapper svg.icon use")
      .evaluateAll((els) => els.map((el) => el.getAttribute("xlink:href")));
    expect(iconHrefs).toContain("/images/icons.svg#icon-x-square");
    expect(iconHrefs).toContain("/images/icons.svg#icon-rss-square");
  });
});
