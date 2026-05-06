import AllureReporter from "@wdio/allure-reporter";
import { mkdirSync } from "fs";
import { join } from "path";

export const config: WebdriverIO.Config = {
  // @wdio/reporter uses the package name (@wdio/allure-reporter) as part of the
  // log filename, and the "/" in the scoped name creates a subdirectory that must
  // exist before the worker starts.
  onWorkerStart: function (cid) {
    mkdirSync(join("allure-results", `wdio-${cid}-@wdio`), { recursive: true });
  },

  runner: "local",

  specs: ["./test/specs/**/*.spec.ts"],
  exclude: [],

  maxInstances: 1,

  capabilities: [
    {
      platformName: "Android",
      browserName: "Chrome",
      "appium:automationName": "UiAutomator2",
      // ADB serial from: adb devices (e.g. emulator-5554 or R3CN90XXXXX for a physical device)
      "appium:udid": "emulator-5554",
      // Pin to a specific API level if needed, e.g. "appium:platformVersion": "14"
      "appium:chromedriverAutodownload": true,
      "appium:newCommandTimeout": 90,
    } as WebdriverIO.Capabilities,
  ],

  // Appium server is started automatically by the service below
  services: [
    [
      "@wdio/appium-service",
      {
        command: "appium",
        args: {
          relaxedSecurity: true,
          log: "./logs/appium.log",
        },
      },
    ],
  ],

  framework: "mocha",
  reporters: [
    "spec",
    [
      "@wdio/allure-reporter",
      {
        outputDir: "allure-results",
        disableWebdriverStepsReporting: false,
        disableWebdriverScreenshotsReporting: false,
      },
    ],
  ],

  afterTest: async function (_test, _context, { error }) {
    if (error) {
      const screenshot = await browser.takeScreenshot();
      AllureReporter.addAttachment(
        "Screenshot on failure",
        Buffer.from(screenshot, "base64"),
        "image/png"
      );
    }
  },

  mochaOpts: {
    ui: "bdd",
    timeout: 60000,
    retries: 1,
  },
};
