# e2e-mobile

End-to-end mobile browser test suite for [rmercer.dev](https://rmercer.dev), built with [WebdriverIO](https://webdriver.io/) v9, [Appium](https://appium.io/) v2, and TypeScript.

Tests run against Android Chrome via the UiAutomator2 driver, validating the site's layout, navigation, and behaviour on a real mobile viewport.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Running Tests](#running-tests)
- [Test Suites](#test-suites)
- [Page Objects](#page-objects)
- [Logs](#logs)
- [Extending the Suite](#extending-the-suite)

---

## Prerequisites

The following tools must be installed and available on your `PATH` before running any tests. "Available on your PATH" means your terminal can find the command from any directory — not just where the tool is installed.

You can run each verification command below in your terminal. A working installation prints a version number; a missing or misconfigured one prints `command not found` or similar.

### Node.js

Version 18 or later is required (Appium v2 minimum).

```bash
node --version
npm --version
```

Expected output:

```
v20.11.0
10.2.4
```

If `command not found`, download and install Node from [nodejs.org](https://nodejs.org) or via a version manager like `nvm`:

```bash
# via nvm (recommended — lets you switch Node versions)
nvm install 20
nvm use 20
```

### Java Development Kit (JDK)

Required by the Android SDK build tools.

```bash
java -version
```

Expected output:

```
openjdk version "17.0.9" ...
```

If missing, install via Homebrew on macOS:

```bash
brew install openjdk@17
```

Then follow the printed instructions to symlink it onto your PATH (Homebrew will tell you the exact command).

### Android SDK + ADB

Install [Android Studio](https://developer.android.com/studio), then add the SDK tools to your shell profile (`~/.zshrc` or `~/.bash_profile`):

```bash
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
```

After saving, reload your shell:

```bash
source ~/.zshrc   # or source ~/.bash_profile
```

Verify both tools are reachable:

```bash
adb --version
emulator -version
```

Expected output (versions will vary):

```
Android Debug Bridge version 1.0.41
...
Android emulator version 33.1.24
```

If `adb` is found but `emulator` is not, the `emulator` directory is missing from your PATH — double-check the export above.

### Appium v2

Install globally:

```bash
npm install -g appium
```

Verify:

```bash
appium --version
```

Expected output:

```
2.x.x
```

Install the UiAutomator2 driver (skip if already installed):

```bash
appium driver install uiautomator2
```

Confirm it is listed:

```bash
appium driver list --installed
```

Expected output:

```
✔ uiautomator2@x.x.x [installed]
```

### Quick full check

Run all verifications in one go to get a snapshot of your environment:

```bash
echo "Node:    $(node --version)" && \
echo "npm:     $(npm --version)" && \
echo "Java:    $(java -version 2>&1 | head -1)" && \
echo "ADB:     $(adb --version | head -1)" && \
echo "Appium:  $(appium --version)"
```

If every line prints a version number you are ready to proceed.

---

## Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone <repo-url>
   cd e2e-mobile
   npm install
   ```

2. Start an Android emulator, or connect a physical device via USB.

   **Enabling USB debugging on a physical device:**

   1. Open **Settings** on the device.
   2. Scroll to **About phone** (on some devices it's under **About device** or **About tablet**).
   3. Tap **Build number** 7 times in a row — you will see a toast saying *"You are now a developer!"*
   4. Go back to **Settings** → **System** → **Developer options** (on some devices it appears directly under **Settings**).
   5. Toggle **USB debugging** on and confirm the prompt.
   6. Connect the device to your Mac via USB. When prompted on the device, tap **Allow** to trust the computer.

   > On Android 11+, you can also enable **Wireless debugging** from the same Developer options screen and pair via Wi-Fi instead of USB.

   **Creating an emulator (AVD):**

   If `emulator -list-avds` returns nothing, you have no virtual devices yet. Create one in Android Studio:

   1. Open **Android Studio**.
   2. Go to **Tools** → **Device Manager** (or click the phone icon in the right sidebar).
   3. Click **Create Device**.
   4. Select a hardware profile — **Pixel 6** is a safe choice → click **Next**.
   5. Select a system image — pick **API 34 (Android 14)**, download it if prompted → click **Next**.
   6. Leave the defaults → click **Finish**.

   Confirm the AVD was created and note its name — you need it to start the emulator:

   ```bash
   emulator -list-avds
   # Pixel_6_API_34
   ```

   Start it:

   ```bash
   emulator -avd Pixel_6_API_34 &
   ```

3. Once the emulator is booted, confirm it is visible to ADB and note the ADB serial — you need it for `wdio.conf.ts`:

   ```bash
   adb devices
   # List of devices attached
   # emulator-5554   device   ← this is the ADB serial
   ```

   Update `"appium:udid"` in `wdio.conf.ts` with that value (see [Configuration](#configuration)).

---

## Project Structure

```
e2e-mobile/
├── wdio.conf.ts                  # WebdriverIO runner config
├── tsconfig.json                 # TypeScript compiler config
├── package.json
├── logs/                         # Appium server logs (generated at runtime)
└── test/
    ├── globals.d.ts              # Triple-slash refs: @wdio/globals, mocha types
    ├── pageobjects/
    │   ├── BasePage.ts           # Shared open / waitForPageLoad / getTitle helpers
    │   └── HomePage.ts           # Selectors and actions for rmercer.dev home
    └── specs/
        ├── home.spec.ts          # Page load, heading, nav, content, viewport width
        ├── navigation.spec.ts    # Nav link existence, labels, internal navigation
        └── gestures.spec.ts      # Scroll down, scroll to top, content persistence
```

---

## Configuration

All device and capability settings live in `wdio.conf.ts`.

### Set your device

There are two Appium capabilities for identifying a device — they are different things:

| Capability | What it is | Where to get it |
|---|---|---|
| `appium:deviceName` | The AVD name — used to **launch** an emulator that isn't running yet | `emulator -list-avds` |
| `appium:udid` | The ADB serial — used to **connect** to a device or emulator that is already running | `adb devices` |

This project uses `appium:udid` because you start the emulator yourself before running the tests. The emulator must already be running and visible in `adb devices`.

```bash
adb devices
# List of devices attached
# emulator-5554   device   ← copy this value
```

Update `"appium:udid"` in `wdio.conf.ts`:

```ts
"appium:udid": "emulator-5554",  // emulator → ADB serial from: adb devices
                                  // physical device → e.g. R3CN90XXXXX
```

### Pin to a specific Android version (optional)

Uncomment and set `"appium:platformVersion"` if you need to target a specific API level:

```ts
"appium:platformVersion": "14",
```

### Appium server

The WebdriverIO `@wdio/appium-service` starts and stops Appium automatically. No need to run `appium` manually. Logs are written to `./logs/appium.log`.

---

## Running Tests

Run the full suite:

```bash
npm test
```

Run a single spec file:

```bash
npx wdio run wdio.conf.ts --spec test/specs/home.spec.ts
```

Run multiple specific specs:

```bash
npx wdio run wdio.conf.ts --spec test/specs/home.spec.ts --spec test/specs/navigation.spec.ts
```

### Debugging

Appium logs are written to `./logs/appium.log` during every run. To watch them live while tests are executing, open a second terminal and run:

```bash
tail -f logs/appium.log
```

---

## Test Suites

### `home.spec.ts` — Page Load

Verifies the homepage renders correctly on a mobile viewport.

| Test | What it checks |
|------|----------------|
| loads with a valid page title | `document.title` is non-empty |
| renders the main heading | `<h1>` is visible in the DOM |
| displays navigation | `<nav>` element is visible |
| renders main content area | `<main>` element is visible |
| fits a mobile viewport (≤ 480px wide) | `window.innerWidth` is within mobile range |

### `navigation.spec.ts` — Navigation

Validates nav links are functional on a mobile device.

| Test | What it checks |
|------|----------------|
| has at least one nav link | `nav a` elements exist |
| nav links have non-empty text labels | Each link has visible label text |
| navigates to an internal page and returns | Clicks first internal link, verifies URL, navigates back |

### `gestures.spec.ts` — Mobile Gestures

Confirms the page responds to touch-scroll interactions.

| Test | What it checks |
|------|----------------|
| can scroll down the page | `scrollY` increases after a wheel scroll action |
| can scroll back to the top | `scrollTo(0,0)` resets `scrollY` to 0 |
| page content remains intact after scrolling | `<h1>` is still displayed after a scroll round-trip |

---

## Page Objects

### `BasePage`

Base class inherited by all page objects.

| Member | Description |
|--------|-------------|
| `url` | Override in subclasses to set the target URL |
| `open()` | Navigates to `this.url` |
| `getTitle()` | Returns `document.title` |
| `waitForPageLoad()` | Polls `document.readyState` until `"complete"` (15 s timeout) |

### `HomePage`

Extends `BasePage` with selectors and actions for `https://rmercer.dev`.

| Member | Description |
|--------|-------------|
| `heading` | `<h1>` element |
| `navLinks` | All `<nav> a` anchor elements |
| `mainContent` | `<main>` element |
| `getNavLinkTexts()` | Returns an array of visible link text strings |
| `isNavVisible()` | Returns `true` if `<nav>` is displayed |
| `getViewportWidth()` | Returns `window.innerWidth` via JS execution |

---

## Logs

Appium server logs are written to `./logs/appium.log` during each test run. The file is overwritten on each run. Add it to `.gitignore` (already included) to avoid committing noise.

To tail logs while tests run:

```bash
tail -f logs/appium.log
```

---

## Reports

After a test run, an Allure report can be generated and opened in the browser:

```bash
npm run report
```

This builds an HTML report from the raw results in `allure-results/` and opens it automatically. The report includes:

- **Pass / fail status** per test and suite
- **Timeline** showing how long each step took
- **Screenshot** automatically captured and attached when a test fails
- **Full logs** for each test

The emulator itself is also useful during a run — you can watch every tap, scroll, and navigation happen live on screen as the tests execute.

---

## Extending the Suite

### Add a new page object

1. Create `test/pageobjects/MyPage.ts` extending `BasePage`.
2. Set `protected url = "https://rmercer.dev/my-page"`.
3. Add element getters and action methods.

### Add a new spec

Create `test/specs/my-feature.spec.ts`. WebdriverIO picks it up automatically via the `specs: ["./test/specs/**/*.spec.ts"]` glob in `wdio.conf.ts`.

### Add iOS support

Duplicate the capability block in `wdio.conf.ts` and swap in XCUITest values:

```ts
{
  platformName: "iOS",
  browserName: "Safari",
  "appium:automationName": "XCUITest",
  "appium:deviceName": "iPhone 15",
  "appium:platformVersion": "17",
}
```

Install the XCUITest driver first:

```bash
appium driver install xcuitest
```
