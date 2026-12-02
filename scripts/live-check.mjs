import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];

page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(error.message));

await page.goto("https://amigosecreto.delfostrading.com/", { waitUntil: "load" });
await page.waitForTimeout(3000);

const card = page.locator("div.max-w-sm").first();
const box1 = await card.boundingBox();
const text1 = await card.innerText();

await page.screenshot({
  path: `${process.env.LOCALAPPDATA}\\Temp\\opencode\\live-3s.png`,
  clip: { x: 0, y: 0, width: 1440, height: 900 },
});

await page.waitForTimeout(19000);

const box2 = await card.boundingBox();
const text2 = await card.innerText();

await page.screenshot({
  path: `${process.env.LOCALAPPDATA}\\Temp\\opencode\\live-22s.png`,
  clip: { x: 0, y: 0, width: 1440, height: 900 },
});

console.log(JSON.stringify({ box1, box2, sameText: text1 === text2, errors }, null, 2));

await browser.close();
