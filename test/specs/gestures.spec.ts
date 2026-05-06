import HomePage from "../pageobjects/HomePage.js";

describe("rmercer.dev — Mobile Gestures", () => {
  before(async () => {
    await HomePage.open();
    await HomePage.waitForPageLoad();
  });

  it("can scroll down the page", async () => {
    const beforeY: number = await browser.execute(() => window.scrollY);

    await browser.action("wheel").scroll({ deltaY: 500, duration: 500 }).perform();
    await browser.pause(600);

    const afterY: number = await browser.execute(() => window.scrollY);
    expect(afterY).toBeGreaterThan(beforeY);
  });

  it("can scroll back to the top", async () => {
    await browser.execute(() => window.scrollTo(0, 0));
    await browser.pause(300);

    const scrollY: number = await browser.execute(() => window.scrollY);
    expect(scrollY).toBe(0);
  });

  it("page content remains intact after scrolling", async () => {
    await browser.execute(() => window.scrollTo(0, 500));
    await browser.pause(400);
    await browser.execute(() => window.scrollTo(0, 0));
    await browser.pause(400);

    const heading = await HomePage.heading;
    await expect(heading).toBeDisplayed();
  });
});
