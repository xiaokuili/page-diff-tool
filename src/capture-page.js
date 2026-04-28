const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { getNumberArg, parseArgs, requireArg, resolveFromCwd } = require("./cli");

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const url = requireArg(args, "url");
  const output = resolveFromCwd(requireArg(args, "output"));
  const width = getNumberArg(args, "width", 1920);
  const height = getNumberArg(args, "height", 1080);
  const waitMs = getNumberArg(args, "wait-ms", 3000);

  fs.mkdirSync(path.dirname(output), { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    await page.setViewportSize({ width, height });
    await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(waitMs);
    await page.screenshot({ path: output, fullPage: true, timeout: 90000 });
    console.log(`Saved screenshot: ${output}`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
