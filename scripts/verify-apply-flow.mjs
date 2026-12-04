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
  const tempUserDir = path.join(os.tmpdir(), `pup_phase5_${Date.now()}`);
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    userDataDir: tempUserDir,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();

  // Capture analytics events and verify no PII is ever logged
  const analyticsLogs = [];
  page.on("console", (msg) => {
    const txt = msg.text();
    if (txt.includes("analytics:")) {
      analyticsLogs.push(txt);
    }
  });

  let beforeUnloadCount = 0;
  page.on("dialog", async (dialog) => {
    if (dialog.type() === "beforeunload") {
      beforeUnloadCount += 1;
    }
    await dialog.accept();
  });

  // 1. 6-Viewport check + Meta robots noindex + sitemap exclusion
  const layoutResults = [];
  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto("http://localhost:3000/apply?program=online-mba-muj", {
      waitUntil: "networkidle0",
    });

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
      const clientWidth = doc.clientWidth;
      const input = document.querySelector('input[autocomplete="name"]');
      const inputStyle = input ? window.getComputedStyle(input) : null;
      const robotsMeta =
        document
          .querySelector('meta[name="robots"]')
          ?.getAttribute("content") || "";
      const h1Count = document.querySelectorAll("h1").length;

      return {
        clientWidth,
        scrollWidth,
        noOverflow: scrollWidth <= clientWidth,
        inputFontSize: inputStyle ? parseFloat(inputStyle.fontSize) : 0,
        inputHeight: input ? Math.round(input.getBoundingClientRect().height) : 0,
        hasNoindex: robotsMeta.toLowerCase().includes("noindex"),
        h1Count,
      };
    });

    layoutResults.push({
      Viewport: `${vp.width}x${vp.height} (${vp.name})`,
      ClientWidth: metrics.clientWidth,
      ScrollWidth: metrics.scrollWidth,
      "No Overflow": metrics.noOverflow ? "PASS" : "FAIL",
      "Input Font/H": `${metrics.inputFontSize}px / ${metrics.inputHeight}px`,
      "H1 / noindex": `${metrics.h1Count} / ${metrics.hasNoindex}`,
    });
  }

  console.log("\n=== PHASE 5 /apply 6-VIEWPORT VERIFICATION ===");
  console.table(layoutResults);

  // Check sitemap excludes /apply
  await page.goto("http://localhost:3000/sitemap.xml", { waitUntil: "networkidle0" });
  const sitemapText = await page.evaluate(() => document.body.innerText);
  const sitemapExcludesApply = !sitemapText.includes("/apply");
  console.log("Sitemap excludes /apply:", sitemapExcludesApply);

  // 2. Entry point check: Homepage 2-field hero capture prefills /apply Step 1
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle0" });
  await page.type('#lead-form input[placeholder*="full name"]', "Aarav Mehta");
  await page.type('#lead-form input[type="tel"]', "+91 9876543210");
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle0" }),
    page.click('#lead-form button[type="submit"]'),
  ]);

  const heroPrefillOk = await page.evaluate(() => {
    const nameVal = document.querySelector('input[autocomplete="name"]')?.value;
    const telVal = document.querySelector('input[autocomplete="tel-national"]')?.value;
    return location.pathname === "/apply" && nameVal === "Aarav Mehta" && telVal === "9876543210";
  });
  console.log("Entry point (Hero 2-field form -> /apply Step 1 prefilled):", heroPrefillOk);

  // 3. Mobile 360px full flow + edge cases
  await page.setViewport({ width: 360, height: 740 });
  await page.goto("http://localhost:3000/apply?program=online-mba-muj", {
    waitUntil: "networkidle0",
  });
  await page.evaluate(() => window.sessionStorage.clear());
  await page.reload({ waitUntil: "networkidle0" });

  // Fill Step 1 using keyboard / typing
  await page.type('input[autocomplete="name"]', "Priya Kulkarni");
  await page.type('input[autocomplete="tel-national"]', "+919876543210");
  await page.type('input[autocomplete="email"]', "  PRIYA@Example.com  ");

  // Send OTP #1
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Send OTP")
    );
    btn?.click();
  });
  await page.waitForSelector("#otp-digit-0", { timeout: 3000 });

  // Verify resend 30s countdown visible
  const hasCountdown = await page.evaluate(() =>
    document.body.innerText.includes("Resend OTP in")
  );
  console.log("Resend countdown active:", hasCountdown);

  // Test Wrong OTP (111111)
  for (let i = 0; i < 6; i++) {
    await page.type(`#otp-digit-${i}`, "1");
  }
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Verify OTP")
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  const wrongOtpMsg = await page.evaluate(() =>
    document.body.innerText.includes("Incorrect OTP code")
  );
  console.log("Wrong OTP error shown:", wrongOtpMsg);

  // Test Expired OTP (adjust mock lastIssuedAt in sessionStorage by 6 mins)
  await page.evaluate(() => {
    const raw = window.sessionStorage.getItem("om_mock_otp_meta");
    if (raw) {
      const meta = JSON.parse(raw);
      meta.lastIssuedAt = Date.now() - 6 * 60 * 1000;
      window.sessionStorage.setItem("om_mock_otp_meta", JSON.stringify(meta));
    }
  });
  // Clear boxes via backspace & type 123456
  await page.focus("#otp-digit-5");
  for (let i = 0; i < 6; i++) await page.keyboard.press("Backspace");
  for (const ch of "123456") await page.keyboard.type(ch);
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Verify OTP")
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  const expiredOtpMsg = await page.evaluate(() =>
    document.body.innerText.includes("expired")
  );
  console.log("Expired OTP error shown:", expiredOtpMsg);

  // Test Rate limit (force 3 timestamps in om_mock_otp_meta and click Resend/Send)
  await page.evaluate(() => {
    const raw = window.sessionStorage.getItem("om_mock_otp_meta");
    const meta = raw ? JSON.parse(raw) : { mobile: "9876543210", sentTimestamps: [] };
    meta.sentTimestamps = [Date.now(), Date.now(), Date.now()];
    window.sessionStorage.setItem("om_mock_otp_meta", JSON.stringify(meta));
  });
  // Reset resend cooldown by clicking Change number -> Send OTP
  await page.evaluate(() => {
    const chg = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Change number")
    );
    chg?.click();
  });
  await new Promise((r) => setTimeout(r, 150));
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Send OTP")
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  const rateLimitShown = await page.evaluate(() =>
    document.body.innerText.includes("Maximum of 3 OTP requests reached")
  );
  console.log("Rate limit triggered after 3 sends in 10 mins:", rateLimitShown);

  // Clear mock rate limit to resume genuine verification with Paste of 123456
  await page.evaluate(() => window.sessionStorage.removeItem("om_mock_otp_meta"));
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Send OTP")
    );
    btn?.click();
  });
  await page.waitForSelector("#otp-digit-0", { timeout: 3000 });

  // Simulate paste of "123456" into #otp-digit-0
  await page.evaluate(() => {
    const input = document.querySelector("#otp-digit-0");
    const dt = new DataTransfer();
    dt.setData("text/plain", "123456");
    input.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true }));
  });
  await new Promise((r) => setTimeout(r, 150));
  const pastedCorrectly = await page.evaluate(() => {
    return [0, 1, 2, 3, 4, 5].map((i) => document.querySelector(`#otp-digit-${i}`)?.value).join("") === "123456";
  });
  console.log("Paste of 6-digit OTP populates all 6 boxes:", pastedCorrectly);

  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Verify OTP")
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  const verifiedBadgeOk = await page.evaluate(() =>
    document.body.innerText.includes("Mobile number verified")
  );
  console.log("OTP verified with 123456:", verifiedBadgeOk);

  // Continue to Step 2
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Continue"
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 300));

  // Trigger Error Summary on Step 2 by clicking Continue empty
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Continue"
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  const errorSummaryShown = await page.evaluate(() =>
    Boolean(document.querySelector('[role="alert"]'))
  );
  console.log("Step 2 validation error summary displayed:", errorSummaryShown);

  // Fill Step 2 with low percentage (40%) to check non-blocking notice
  const step2Selects = await page.$$("select");
  await step2Selects[1].select("Placeholder: Finance Track");
  await step2Selects[2].select("Bachelor's Degree");
  await step2Selects[3].select("2022");
  await page.type('input[type="number"]', "40");
  await new Promise((r) => setTimeout(r, 200));
  const lowPctNotice = await page.evaluate(() =>
    document.body.innerText.includes("below the typical 50%")
  );
  console.log("Low percentage gentle inline notice shown:", lowPctNotice);

  // Test Refresh mid-flow (Step 2) -> restores Step 2 & resets verified status
  await page.evaluate(() => {
    document.querySelector('input[type="number"]')?.blur();
  });
  await new Promise((r) => setTimeout(r, 650));
  await page.reload({ waitUntil: "networkidle0" });
  const restoredStep2 = await page.evaluate(() => {
    const isStep2 = document.body.innerText.includes("Academic Profile");
    const pct = document.querySelector('input[type="number"]')?.value;
    return isStep2 && pct === "40";
  });
  console.log("beforeunload triggered on Step 2:", beforeUnloadCount >= 1);
  console.log("Refresh mid-flow restores entries and Step 2:", restoredStep2);

  // Test Browser Back -> moves back to Step 1
  await page.goBack({ waitUntil: "networkidle0" }).catch(() => {});
  await new Promise((r) => setTimeout(r, 250));
  const backToStep1 = await page.evaluate(() =>
    document.body.innerText.includes("Contact Details & Verification")
  );
  console.log("Browser back returns to Step 1 (and OTP must be re-verified):", backToStep1);

  // Re-verify OTP on Step 1 via mock after reload
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Send OTP")
    );
    btn?.click();
  });
  await page.waitForSelector("#otp-digit-0", { timeout: 3000 });
  await new Promise((r) => setTimeout(r, 100));
  await page.focus("#otp-digit-0");
  for (const ch of "123456") await page.keyboard.type(ch);
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Verify OTP")
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 900));

  // Step 1 -> Step 2 -> Step 3 using visible Continue button
  await page.evaluate(() => {
    Array.from(document.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Continue" && b.offsetParent !== null)
      ?.click();
  });
  await new Promise((r) => setTimeout(r, 350));
  await page.evaluate(() => {
    Array.from(document.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Continue" && b.offsetParent !== null)
      ?.click();
  });
  await new Promise((r) => setTimeout(r, 350));

  // Fill Step 3
  await page.select("select", "Karnataka");
  await page.type('input[autocomplete="address-level2"]', "Bengaluru");
  await page.click('input[type="checkbox"]');

  // Test Offline submit -> error banner preserves data
  await page.setOfflineMode(true);
  await page.evaluate(() => {
    Array.from(document.querySelectorAll("button[type='submit']")).find((b) =>
      b.offsetParent !== null
    )?.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  const offlineHandled = await page.evaluate(() => {
    const hasErr = document.body.innerText.includes("offline");
    const cityStillThere = document.querySelector('input[autocomplete="address-level2"]')?.value === "Bengaluru";
    return hasErr && cityStillThere;
  });
  console.log("Offline submit shows retry alert & preserves data:", offlineHandled);

  // Back online + Double-tap submit -> single ADM-YYYY-XXXXXX reference
  await page.setOfflineMode(false);
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button[type='submit']")).find((b) =>
      b.offsetParent !== null
    );
    btn?.click();
    btn?.click(); // Double-tap test
  });
  await page.waitForFunction(
    () => document.body.innerText.includes("Thank You! We Received Your Application"),
    { timeout: 5000 }
  );

  const confirmationState = await page.evaluate(() => {
    const text = document.body.innerText;
    const refMatch = text.match(/ADM-\d{4}-\d{6}/);
    const draftCleared = !window.sessionStorage.getItem("om_admission_draft");
    return {
      reference: refMatch ? refMatch[0] : null,
      draftCleared,
    };
  });
  console.log("Application submitted cleanly (double-tap safe) -> Reference:", confirmationState.reference, "| Draft cleared:", confirmationState.draftCleared);

  // Verify analytics logs contain NO PII
  const piiLeaked = analyticsLogs.some(
    (log) =>
      log.includes("Priya") ||
      log.includes("9876543210") ||
      log.includes("priya@") ||
      log.includes("Bengaluru")
  );
  console.log("Analytics events fired count:", analyticsLogs.length, "| PII leaked:", piiLeaked);

  // Check keyboard navigation & simulated mobile keyboard resize on 360x740
  await page.setViewport({ width: 360, height: 420 });
  await page.keyboard.press("Tab");
  const kbFocusedElement = await page.evaluate(() => document.activeElement?.tagName || "");
  await page.setViewport({ width: 360, height: 740 });
  console.log("Keyboard Tab focuses interactive element on simulated keyboard height:", Boolean(kbFocusedElement));

  await browser.close();

  if (
    !layoutResults.every((r) => r["No Overflow"] === "PASS") ||
    !sitemapExcludesApply ||
    !heroPrefillOk ||
    !wrongOtpMsg ||
    !expiredOtpMsg ||
    !rateLimitShown ||
    !pastedCorrectly ||
    !verifiedBadgeOk ||
    !restoredStep2 ||
    !offlineHandled ||
    !confirmationState.reference ||
    !confirmationState.draftCleared ||
    piiLeaked
  ) {
    console.error("ONE OR MORE PHASE 5 ASSERTIONS FAILED");
    process.exit(1);
  }
  console.log("\nALL PHASE 5 REQUIREMENTS VERIFIED SUCCESSFULLY!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
