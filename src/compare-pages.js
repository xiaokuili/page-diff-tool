const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { PNG } = require("pngjs");
const pixelmatch = require("pixelmatch").default || require("pixelmatch");
const { getNumberArg, parseArgs, requireArg, resolveFromCwd } = require("./cli");

async function capturePage(page, url, outputPath, width, height, waitMs) {
  await page.setViewportSize({ width, height });
  await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(waitMs);
  const buffer = await page.screenshot({ fullPage: true, timeout: 90000 });
  fs.writeFileSync(outputPath, buffer);
  return buffer;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const source = requireArg(args, "source");
  const clone = requireArg(args, "clone");
  const outputDir = resolveFromCwd(requireArg(args, "output-dir"));
  const width = getNumberArg(args, "width", 1920);
  const height = getNumberArg(args, "height", 1080);
  const sourceWaitMs = getNumberArg(args, "source-wait-ms", 5000);
  const cloneWaitMs = getNumberArg(args, "clone-wait-ms", 1000);

  fs.mkdirSync(outputDir, { recursive: true });
  const sourcePath = path.join(outputDir, "source.png");
  const clonePath = path.join(outputDir, "clone.png");
  const diffPath = path.join(outputDir, "diff.png");

  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    console.log(`Capturing source: ${source}`);
    const sourceBuffer = await capturePage(page, source, sourcePath, width, height, sourceWaitMs);

    console.log(`Capturing clone: ${clone}`);
    const cloneBuffer = await capturePage(page, clone, clonePath, width, height, cloneWaitMs);

    const sourceImage = PNG.sync.read(sourceBuffer);
    const cloneImage = PNG.sync.read(cloneBuffer);
    const compareWidth = Math.min(sourceImage.width, cloneImage.width);
    const compareHeight = Math.min(sourceImage.height, cloneImage.height);
    const diff = new PNG({ width: compareWidth, height: compareHeight });

    const diffPixels = pixelmatch(
      sourceImage.data.slice(0, compareWidth * compareHeight * 4),
      cloneImage.data.slice(0, compareWidth * compareHeight * 4),
      diff.data,
      compareWidth,
      compareHeight,
      { threshold: 0.1 }
    );

    fs.writeFileSync(diffPath, PNG.sync.write(diff));

    const totalPixels = compareWidth * compareHeight;
    const similarity = ((totalPixels - diffPixels) / totalPixels) * 100;
    const score = similarity / 10;

    console.log("");
    console.log(`Source image: ${sourceImage.width}x${sourceImage.height}`);
    console.log(`Clone image: ${cloneImage.width}x${cloneImage.height}`);
    console.log(`Diff image: ${diffPath}`);
    console.log(`Similarity: ${similarity.toFixed(2)}%`);
    console.log(`Score: ${score.toFixed(1)}/10`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
