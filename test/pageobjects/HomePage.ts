import BasePage from "./BasePage.js";

class HomePage extends BasePage {
  protected url = "https://rmercer.dev";

  get heading() {
    return $("h1");
  }

  get navLinks() {
    return $$("nav a");
  }

  get mainContent() {
    return $("main");
  }

  async getNavLinkTexts(): Promise<string[]> {
    const links = await this.navLinks;
    return await links.map((el) => el.getText());
  }

  async isNavVisible(): Promise<boolean> {
    const nav = await $("nav");
    return nav.isDisplayed();
  }

  async getViewportWidth(): Promise<number> {
    return browser.execute(() => window.innerWidth);
  }
}

export default new HomePage();
