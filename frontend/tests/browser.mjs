import { chromium } from "playwright";

const APP_URL = "http://localhost:5173";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on("pageerror", (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        // Ignore Turnstile external script blocked in offline sandboxes
        if (!text.includes("challenges.cloudflare.com") && !text.includes("fonts.googleapis")) {
          errors.push(`CONSOLE ERROR: ${text}`);
        }
      }
    });

    // 1. Desktop Landing Page
    await page.goto(APP_URL, { waitUntil: "networkidle" });
    await page.getByText("MPSC व तलाठी भरती", { exact: false }).first().waitFor({ timeout: 10000 });
    await page.getByText("90 प्रश्न", { exact: false }).first().waitFor({ timeout: 10000 });
    await page.getByText("180", { exact: false }).first().waitFor({ timeout: 10000 });
    await page.screenshot({ path: "/tmp/mpsc-landing-desktop.png", fullPage: false });

    // Check zero horizontal overflow on desktop
    const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (desktopOverflow) throw new Error("Horizontal overflow detected on desktop landing page");

    // 2. Dark mode toggle
    await page.getByRole("button", { name: "Toggle theme" }).click();
    const hasDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    if (!hasDark) throw new Error("Dark mode toggle did not activate .dark class");
    await page.getByRole("button", { name: "Toggle theme" }).click();

    // 3. Navigate to Login & Register pages
    await page.getByRole("link", { name: "लॉगिन" }).click();
    await page.getByText("पुन्हा स्वागत आहे").waitFor({ timeout: 8000 });

    await page.getByRole("link", { name: "नोंदणी करा" }).click();
    await page.getByText("विद्यार्थी नोंदणी").waitFor({ timeout: 8000 });

    // 4. Mobile viewport (375x812) overflow check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(APP_URL, { waitUntil: "networkidle" });
    await page.getByText("MPSC व तलाठी भरती", { exact: false }).first().waitFor({ timeout: 10000 });
    await page.screenshot({ path: "/tmp/mpsc-landing-mobile.png", fullPage: false });
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (mobileOverflow) throw new Error("Horizontal overflow detected on mobile landing page (375px)");

    if (errors.length > 0) {
      throw new Error(`Browser errors encountered:\n${errors.join("\n")}`);
    }
    console.log("PLAYWRIGHT DESKTOP + MOBILE VERIFICATION PASSED!");
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("PLAYWRIGHT TEST FAILED:", err);
  process.exit(1);
});
