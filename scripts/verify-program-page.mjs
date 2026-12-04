import puppeteer from "puppeteer-core";
import path from "path";
import os from "os";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const viewports = [
  { name: "mobile-360", width: 360, height: 740 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1024", width: 1024, height: 768 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-2560", width: 2560, height: 1440 },
];

async function run() {
  const tempUserDir = path.join(os.tmpdir(), `pup_phase4_${Date.now()}`);
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    userDataDir: tempUserDir,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  const layoutResults = [];

  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto("http://localhost:3000/programs/online-mba-muj", {
      waitUntil: "networkidle0",
    });

    // Scroll to bottom to verify sticky card never overlaps footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await new Promise((r) => setTimeout(r, 250));

    const metrics = await page.evaluate((width) => {
      const doc = document.documentElement;
      const body = document.body;
      const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
      const clientWidth = doc.clientWidth;
      const noOverflow = scrollWidth <= clientWidth;

      const tableEl = document.querySelector("#fees table");
      const tableVisible = tableEl
        ? window.getComputedStyle(tableEl.parentElement).display !== "none"
        : false;

      let stickyOk = true;
      if (width >= 1024) {
        const card = document.querySelector("#course-apply-card");
        const footer = document.querySelector("#footer");
        if (card && footer) {
          const cardRect = card.getBoundingClientRect();
          const footerRect = footer.getBoundingClientRect();
          stickyOk = cardRect.bottom <= footerRect.top + 2;
        }
      }

      const h1Count = document.querySelectorAll("h1").length;
      const jsonLdCount = document.querySelectorAll('script[type="application/ld+json"]').length;

      return {
        clientWidth,
        scrollWidth,
        noOverflow,
        tableVisible,
        stickyOk,
        h1Count,
        jsonLdCount,
      };
    }, vp.width);

    layoutResults.push({
      Viewport: `${vp.width}x${vp.height} (${vp.name})`,
      ClientWidth: metrics.clientWidth,
      ScrollWidth: metrics.scrollWidth,
      "No Horizontal Scroll": metrics.noOverflow ? "PASS" : "FAIL",
      "Fee Display": vp.width < 768 ? (!metrics.tableVisible ? "PASS (Cards)" : "FAIL") : (metrics.tableVisible ? "PASS (Table)" : "FAIL"),
      "Sticky vs Footer": metrics.stickyOk ? "PASS" : "FAIL",
      "H1 / JSON-LD": `${metrics.h1Count} / ${metrics.jsonLdCount}`,
    });
  }

  console.log("\n=== PHASE 4 COURSE PAGE: 6-VIEWPORT VERIFICATION ===");
  console.table(layoutResults);

  // Interactive Checks on Course Page
  console.log("\n=== PHASE 4 INTERACTIVE & NAVIGATION VERIFICATION ===");

  // 1. Desktop (1280x800): Sticky Anchor offset, Curriculum Expand All, Sticky locked Apply Form, Brochure Modal, Share button
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto("http://localhost:3000/programs/online-mba-muj", {
    waitUntil: "networkidle0",
  });

  // Check sticky anchor scroll offset: click Fees in subnav
  await page.click('#program-subnav a[href="#fees"]');
  await new Promise((r) => setTimeout(r, 650));
  const headingClear = await page.evaluate(() => {
    const heading = document.querySelector("#fees-heading");
    const subnav = document.querySelector("#program-subnav");
    if (!heading || !subnav) return false;
    const hRect = heading.getBoundingClientRect();
    const sRect = subnav.getBoundingClientRect();
    return hRect.top >= sRect.bottom - 2;
  });
  console.log("Sticky anchor scroll keeps Fees heading clear below sticky bars:", headingClear);

  // Check Desktop Curriculum Expand All
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll("#curriculum button"));
    const expandAll = btns.find((b) => b.textContent?.includes("Expand all"));
    expandAll?.click();
  });
  await new Promise((r) => setTimeout(r, 250));
  const allExpanded = await page.evaluate(() => {
    const triggers = document.querySelectorAll("#curriculum h3 button");
    return Array.from(triggers).every((t) => t.getAttribute("aria-expanded") === "true");
  });
  console.log("Curriculum Desktop Expand All opens all semesters:", allExpanded);

  // Check Desktop locked sticky Apply Card submit
  await page.type('#course-apply-card input[placeholder*="full name"]', "Aarav Mehta");
  await page.type('#course-apply-card input[type="tel"]', "9876543210");
  await page.type('#course-apply-card input[type="email"]', "aarav@example.com");
  await page.click('#course-apply-card input[type="checkbox"]');
  await page.click('#course-apply-card button[type="submit"]');
  await page.waitForSelector('#course-apply-card [role="status"]', { timeout: 3000 });
  const stickySubmitOk = await page.evaluate(() => {
    return document.querySelector('#course-apply-card [role="status"]')?.textContent?.includes("Reference:");
  });
  console.log("Desktop sticky Apply Card submitted with reference placeholder:", stickySubmitOk);

  // Check Download Brochure Modal
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 200));
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Download Brochure")
    );
    btn?.click();
  });
  await page.waitForSelector('[role="dialog"][aria-labelledby="modal-brochure-title"]', { timeout: 2000 });
  await new Promise((r) => setTimeout(r, 150));
  await page.type('[aria-labelledby="modal-brochure-title"] input[placeholder*="full name"]', "Aarav Mehta");
  await page.type('[aria-labelledby="modal-brochure-title"] input[type="tel"]', "9876543210");
  await page.type('[aria-labelledby="modal-brochure-title"] input[type="email"]', "aarav@example.com");
  await page.click('[aria-labelledby="modal-brochure-title"] button[type="submit"]');
  await page.waitForSelector('[aria-labelledby="modal-brochure-title"] a[download]', { timeout: 2000 });
  console.log("Brochure Modal form submitted and placeholder download link shown: true");
  await page.keyboard.press("Escape");
  await new Promise((r) => setTimeout(r, 200));

  // Check Share button toast
  await page.click('button[aria-label*="Share"]');
  await new Promise((r) => setTimeout(r, 200));
  const shareToastShown = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('[role="status"]')).some((el) =>
      el.textContent?.includes("copied") || el.textContent?.includes("Copy this link")
    );
  });
  console.log("Share button shows confirmation toast:", shareToastShown);

  // 2. Mobile (360x740): Curriculum single-open accordion, Fixed Bottom Bar, Modal Apply
  await page.setViewport({ width: 360, height: 740 });
  await page.goto("http://localhost:3000/programs/online-mba-muj", {
    waitUntil: "networkidle0",
  });
  await page.click("#curriculum-trigger-1");
  await new Promise((r) => setTimeout(r, 250));
  const singleOpenMobile = await page.evaluate(() => {
    const t0 = document.querySelector("#curriculum-trigger-0")?.getAttribute("aria-expanded");
    const t1 = document.querySelector("#curriculum-trigger-1")?.getAttribute("aria-expanded");
    return t0 === "false" && t1 === "true";
  });
  console.log("Mobile Curriculum allows only 1 open at a time:", singleOpenMobile);

  // Check 404 route
  const res404 = await page.goto("http://localhost:3000/programs/unknown-slug-test", {
    waitUntil: "networkidle0",
  });
  const has404Link = await page.evaluate(() => {
    return Boolean(document.querySelector('a[href="/programs"]'));
  });
  console.log("Unknown slug returns 404 with /programs link:", res404.status() === 404 && has404Link);

  // Check /programs index filter
  await page.goto("http://localhost:3000/programs", { waitUntil: "networkidle0" });
  const indexCardsCount = await page.evaluate(() => document.querySelectorAll("article").length);
  console.log("/programs index page lists all programs:", indexCardsCount === 12);

  // Check back-button scroll preservation from homepage -> course detail -> back
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle0" });
  const linkEl = await page.$('a[href="/programs/online-mba-muj"]');
  await linkEl.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await new Promise((r) => setTimeout(r, 200));
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await Promise.all([
    page.waitForSelector("#overview-heading", { timeout: 5000 }),
    linkEl.click(),
  ]);
  await page.goBack({ waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 400));
  const scrollAfter = await page.evaluate(() => window.scrollY);
  console.log(`Browser Back preserved scroll position (before: ${scrollBefore}, after: ${scrollAfter}):`, Math.abs(scrollBefore - scrollAfter) < 150);

  await browser.close();

  const allLayoutPassed = layoutResults.every(
    (r) =>
      r["No Horizontal Scroll"] === "PASS" &&
      r["Fee Display"].startsWith("PASS") &&
      r["Sticky vs Footer"] === "PASS"
  );
  if (!allLayoutPassed) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
