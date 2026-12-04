import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";
import os from "os";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const outDir = "./public/screenshots";

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Exactly the 6 widths required: 360, 768, 1024, 1440, 1920, 2560px
const viewports = [
  { name: "mobile-360", width: 360, height: 740 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1024", width: 1024, height: 768 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-2560", width: 2560, height: 1440 },
];

async function run() {
  console.log("Launching Chrome headless verification across 6 viewports...");
  const tempUserDir = path.join(os.tmpdir(), `pup_layout_${Date.now()}`);
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    userDataDir: tempUserDir,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  const results = [];

  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto("http://localhost:3000", { waitUntil: "networkidle0" });

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
      const clientWidth = doc.clientWidth;
      const hasHorizontalOverflow = scrollWidth > clientWidth;

      let overflowingElements = [];
      if (hasHorizontalOverflow) {
        const all = document.querySelectorAll("*");
        for (const el of all) {
          const rect = el.getBoundingClientRect();
          if (rect.right > clientWidth + 1) {
            overflowingElements.push({
              tag: el.tagName,
              id: el.id,
              class: el.className,
              right: rect.right,
              clientWidth,
            });
          }
        }
      }

      // Check section presence
      const hasRankings = !!document.querySelector("#rankings");
      const hasWhy = !!document.querySelector("#why");
      const hasBenefits = !!document.querySelector("#benefits");
      const hasPrograms = !!document.querySelector("#programs");
      const hasPartners = !!document.querySelector("#partners");
      const hasReviews = !!document.querySelector("#reviews");
      const hasInstitutions = !!document.querySelector("#institutions");
      const hasFaqs = !!document.querySelector("#faqs");

      // Check card counts
      const rankingCards = document.querySelectorAll("#rankings [class*='rounded-[12px]']").length;
      const whyCards = document.querySelectorAll("#why [class*='rounded-[12px]']").length;
      const benefitCards = document.querySelectorAll("#benefits [class*='rounded-[12px]']").length;
      const programCards = document.querySelectorAll("#programs article").length;
      const marqueeExists = !!document.querySelector("#partners .animate-marquee");
      const reviewCards = document.querySelectorAll("#reviews article").length;

      return {
        clientWidth,
        scrollWidth,
        hasHorizontalOverflow,
        overflowingElements: overflowingElements.slice(0, 5),
        hasRankings,
        hasWhy,
        hasBenefits,
        hasPrograms,
        hasPartners,
        hasReviews,
        rankingCards,
        whyCards,
        benefitCards,
        programCards,
        marqueeExists,
        reviewCards,
      };
    });

    const screenshotPath = path.join(outDir, `${vp.name}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });

    results.push({
      viewport: `${vp.width}x${vp.height} (${vp.name})`,
      ...metrics,
      screenshot: screenshotPath,
    });
  }

  await browser.close();
  console.log("\n=== 6-VIEWPORT LAYOUT VERIFICATION RESULTS ===");
  console.table(
    results.map((r) => ({
      Viewport: r.viewport,
      ClientWidth: r.clientWidth,
      ScrollWidth: r.scrollWidth,
      "No Horizontal Scroll": !r.hasHorizontalOverflow ? "PASS" : "FAIL",
      "Rankings (8+ cards)": r.rankingCards >= 8 ? `PASS (${r.rankingCards})` : `FAIL (${r.rankingCards})`,
      "Programs Cards": r.programCards > 0 ? `PASS (${r.programCards})` : `FAIL (${r.programCards})`,
      "Partners Marquee": r.marqueeExists ? "PASS" : "FAIL",
      "Reviews Carousel": r.reviewCards > 0 ? `PASS (${r.reviewCards})` : `FAIL (${r.reviewCards})`,
    }))
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
