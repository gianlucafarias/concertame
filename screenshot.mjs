import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('http://127.0.0.1:3000');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'homepage-screenshot.png', fullPage: true });
  await browser.close();
  console.log('Screenshot saved to homepage-screenshot.png');
})();
