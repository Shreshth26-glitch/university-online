import puppeteer from "puppeteer-core";
import fs from "fs";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function scrape() {
  console.log("Navigating with realistic headers to https://www.onlinemanipal.com/ ...");
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-blink-features=AutomationControlled",
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
  );
  await page.setExtraHTTPHeaders({
    "accept-language": "en-US,en;q=0.9",
    accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
  });

  try {
    await page.goto("https://www.onlinemanipal.com/", {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    await new Promise((r) => setTimeout(r, 4000));
  } catch (e) {
    console.log("Error loading page:", e.message);
  }

  const title = await page.title();
  console.log("Page title:", title);

  const content = await page.evaluate(() => {
    return {
      title: document.title,
      text: document.body.innerText.slice(0, 15000),
      links: Array.from(document.querySelectorAll("a"))
        .map((a) => a.innerText.trim())
        .filter((t) => t.length > 2 && t.length < 50)
        .slice(0, 100),
    };
  });

  await page.screenshot({ path: "./public/screenshots/original-reference.png", fullPage: false });
  fs.writeFileSync("./public/screenshots/scraped-data.json", JSON.stringify(content, null, 2));
  console.log("Snippet length:", content.text.length);
  console.log("Sample text:\n", content.text.slice(0, 1000));

  await browser.close();
}

scrape().catch((err) => {
  console.error("Scrape error:", err);
  process.exit(1);
});
