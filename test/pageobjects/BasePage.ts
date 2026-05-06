/// <reference lib="dom" />

export default class BasePage {
  protected url: string = "";

  async open(): Promise<void> {
    await browser.url(this.url);
  }

  async getTitle(): Promise<string> {
    return browser.getTitle();
  }

  async waitForPageLoad(): Promise<void> {
    await browser.waitUntil(
      async () => {
        const state = await browser.execute(() => document.readyState);
        return state === "complete";
      },
      { timeout: 15000, timeoutMsg: "Page did not finish loading" }
    );
  }
}
