import HomePage from "../pageobjects/HomePage.js";

describe("rmercer.dev — Home", () => {
  before(async () => {
    await HomePage.open();
    await HomePage.waitForPageLoad();
  });

  it("loads with a valid page title", async () => {
    const title = await HomePage.getTitle();
    expect(title).toBeTruthy();
    expect(title.length).toBeGreaterThan(0);
  });

  it("renders the main heading", async () => {
    const heading = await HomePage.heading;
    await expect(heading).toBeDisplayed();
  });

  it("displays navigation", async () => {
    const navVisible = await HomePage.isNavVisible();
    expect(navVisible).toBe(true);
  });

  it("renders main content area", async () => {
    const main = await HomePage.mainContent;
    await expect(main).toBeDisplayed();
  });

  it("fits a mobile viewport (≤ 480px wide)", async () => {
    const width = await HomePage.getViewportWidth();
    expect(width).toBeLessThanOrEqual(480);
  });
});
