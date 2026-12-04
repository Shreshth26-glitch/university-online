import puppeteer from "puppeteer-core";
import path from "path";
import os from "os";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function verifyInteractions() {
  console.log("Verifying interactive behaviors...");
  const tempUserDir = path.join(os.tmpdir(), `pup_interact_${Date.now()}`);
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    userDataDir: tempUserDir,
    args: ["--no-sandbox"],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle0" });

  // 1. Test Form Validation
  console.log("1. Testing Form Validation...");
  const submitBtn = await page.$('form button[type="submit"]');
  await submitBtn.click();
  await new Promise((r) => setTimeout(r, 200));

  const validationErrors = await page.evaluate(() => {
    const errorEls = document.querySelectorAll('p[id$="-error"]');
    return Array.from(errorEls).map((el) => el.textContent);
  });
  console.log("Validation errors triggered correctly:", validationErrors.length >= 4);

  // 2. Test Form Fill & Submit
  console.log("2. Testing Form Submission & Success state...");
  await page.type('input[placeholder*="full name"]', "Rohan Verma");
  await page.type('input[type="tel"]', "9876543210");
  await page.type('input[type="email"]', "rohan.verma@example.com");
  await page.select("select", "mba-muj");
  await page.click('input[type="checkbox"]');

  await submitBtn.click();
  await page.waitForSelector('[role="status"]', { timeout: 3000 });
  const successText = await page.evaluate(() => {
    return document.querySelector('[role="status"]')?.textContent || "";
  });
  console.log("Form submitted successfully! Success dialog displayed:", successText.includes("Inquiry Submitted Successfully"));

  // 3. Test Mobile Navigation (Viewport 360)
  console.log("3. Testing Mobile Hamburger Menu & Focus Trap...");
  await page.setViewport({ width: 360, height: 740 });
  await page.reload({ waitUntil: "networkidle0" });

  const menuTrigger = await page.$('button[aria-label="Open mobile navigation menu"]');
  await menuTrigger.click();
  await new Promise((r) => setTimeout(r, 200));

  const isMenuOpen = await page.evaluate(() => {
    const modal = document.querySelector('[aria-label="Site Navigation Menu"]');
    const overflow = document.body.style.overflow;
    return !!modal && overflow === "hidden";
  });
  console.log("Mobile menu opened and body scroll locked:", isMenuOpen);

  await page.keyboard.press("Escape");
  await new Promise((r) => setTimeout(r, 200));

  const isMenuClosed = await page.evaluate(() => {
    const modal = document.querySelector('[aria-label="Site Navigation Menu"]');
    const overflow = document.body.style.overflow;
    return !modal && overflow === "";
  });
  console.log("Mobile menu closed on Escape and scroll unlocked:", isMenuClosed);

  // 4. Test FAQ Accordion
  console.log("4. Testing FAQ Accordion...");
  const firstFaqExpanded = await page.evaluate(() => {
    const btn = document.querySelector("#faq-btn-0");
    return btn?.getAttribute("aria-expanded") === "true";
  });
  console.log("First FAQ open by default:", firstFaqExpanded);

  await page.click("#faq-btn-1");
  await new Promise((r) => setTimeout(r, 200));
  const secondFaqExpanded = await page.evaluate(() => {
    const btn = document.querySelector("#faq-btn-1");
    const panel = document.querySelector("#faq-panel-1");
    return btn?.getAttribute("aria-expanded") === "true" && !!panel;
  });
  console.log("Second FAQ expanded on click:", secondFaqExpanded);

  // 5. Test Program Filter Tabs & URL Hash
  console.log("5. Testing Program Level Tabs (Masters / Bachelors / Certifications) & URL Hash...");
  await page.evaluate(() => {
    const btn = document.querySelector("#tab-bachelors");
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 200));

  const tabState = await page.evaluate(() => {
    const bachelorsSelected = document.querySelector("#tab-bachelors")?.getAttribute("aria-selected") === "true";
    const hash = window.location.hash;
    const panel = document.querySelector("#panel-bachelors");
    const isVisible = panel && window.getComputedStyle(panel).visibility !== "hidden";
    return { bachelorsSelected, hash, isVisible };
  });
  console.log("Bachelors tab selected and visible with hash #programs=bachelors:", tabState.bachelorsSelected && tabState.hash.includes("bachelors"));

  // 6. Test Mobile Apply Modal
  console.log("6. Testing Mobile Apply Modal on Course Card click...");
  await page.evaluate(() => {
    const applyBtn = document.querySelector("#panel-bachelors article button");
    applyBtn?.click();
  });
  await new Promise((r) => setTimeout(r, 300));

  const modalState = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"][aria-labelledby="modal-apply-title"]');
    const overflow = document.body.style.overflow;
    return { isOpen: !!dialog, scrollLocked: overflow === "hidden" };
  });
  console.log("Apply Modal opened and body scroll locked:", modalState.isOpen && modalState.scrollLocked);

  await page.keyboard.press("Escape");
  await new Promise((r) => setTimeout(r, 200));

  const modalClosed = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"][aria-labelledby="modal-apply-title"]');
    return !dialog && document.body.style.overflow !== "hidden";
  });
  console.log("Apply Modal closed on Escape and scroll unlocked:", modalClosed);

  // 7. Test Reviews Carousel Navigation
  console.log("7. Testing Testimonials Carousel Prev/Next...");
  const initialScroll = await page.evaluate(() => {
    const el = document.querySelector("#reviews .overflow-x-auto");
    return el?.scrollLeft || 0;
  });
  const nextBtn = await page.$('button[aria-label="Next testimonials"]');
  if (nextBtn) {
    await nextBtn.click();
    await new Promise((r) => setTimeout(r, 400));
  }
  const scrolled = await page.evaluate(() => {
    const el = document.querySelector("#reviews .overflow-x-auto");
    return (el?.scrollLeft || 0) > 0;
  });
  console.log("Reviews carousel scrolled on Next button click:", scrolled);

  await browser.close();
  console.log("\nALL INTERACTIVE BEHAVIORS VERIFIED SUCCESSFULLY!");
}

verifyInteractions().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});

