import HomePage from "../pageobjects/HomePage.js";

describe("rmercer.dev — Navigation", () => {
  before(async () => {
    await HomePage.open();
    await HomePage.waitForPageLoad();
  });

  it("has at least one nav link", async () => {
    const links = await HomePage.navLinks;
    expect(await links.length).toBeGreaterThan(0);
  });

  it("nav links have non-empty text labels", async () => {
    const texts = await HomePage.getNavLinkTexts();
    for (const text of texts) {
      expect(text.trim().length).toBeGreaterThan(0);
    }
  });

  it("navigates to an internal page and returns successfully", async () => {
    const links = await HomePage.navLinks;
    if ((await links.length) === 0) {
      return; // skip if no nav links present
    }

    const firstLink = links[0];
    const href = await firstLink.getAttribute("href");
    const isInternal =
      href && (href.startsWith("/") || href.includes("rmercer.dev"));

    if (!isInternal) {
      return; // skip external links
    }

    await firstLink.click();
    await HomePage.waitForPageLoad();

    const currentUrl = await browser.getUrl();
    expect(currentUrl).toContain("rmercer.dev");

    await browser.back();
    await HomePage.waitForPageLoad();
  });
});
