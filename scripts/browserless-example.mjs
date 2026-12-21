// Minimal workflow: open a public page in a Browserless managed browser
// over CDP and print its title.
//
// Usage:
//   BROWSERLESS_TOKEN=... npm run browserless:example
// or put BROWSERLESS_TOKEN in .env.local (git-ignored) and run the same command.
import { chromium } from "playwright-core";

const token = process.env.BROWSERLESS_TOKEN;
if (!token) {
  console.error(
    "Missing BROWSERLESS_TOKEN. Copy .env.example to .env.local and set your token.",
  );
  process.exit(1);
}

const endpoint =
  process.env.BROWSERLESS_ENDPOINT ?? "wss://production-sfo.browserless.io";
const targetUrl = process.argv[2] ?? "https://example.com/";

const browser = await chromium.connectOverCDP(`${endpoint}?token=${token}`);

try {
  // Use the default context. newContext() does not inherit launch settings.
  const context = browser.contexts()[0];
  const page = await context.newPage();

  await page.goto(targetUrl, { waitUntil: "domcontentloaded" });
  console.log(`The page's title is: ${await page.title()}`);
} finally {
  await browser.close();
}
