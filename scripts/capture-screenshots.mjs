import fs from "node:fs/promises";
import path from "node:path";
import { chromium, webkit } from "playwright";

const output = path.resolve("evidence/capturas");
const baseUrl = "http://127.0.0.1:4173";
await fs.mkdir(output, { recursive: true });

const shots = [
  {
    engine: chromium,
    name: "movil-390x844.png",
    viewport: { width: 390, height: 844 },
    route: "#/guide",
    colorScheme: "dark",
  },
  {
    engine: webkit,
    name: "ipad-vertical-820x1180.png",
    viewport: { width: 820, height: 1180 },
    route: "#/route",
    colorScheme: "light",
  },
  {
    engine: webkit,
    name: "ipad-horizontal-1180x820.png",
    viewport: { width: 1180, height: 820 },
    route: "#/dashboard",
    colorScheme: "dark",
  },
  {
    engine: chromium,
    name: "escritorio-1440x900.png",
    viewport: { width: 1440, height: 900 },
    route: "#/dashboard",
    colorScheme: "dark",
  },
];

for (const shot of shots) {
  const browser = await shot.engine.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: shot.viewport,
      colorScheme: shot.colorScheme,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/${shot.route}`, { waitUntil: "networkidle" });
    await page.locator("#app-main section").first().waitFor();
    await page.screenshot({ path: path.join(output, shot.name), fullPage: false });
    await context.close();
  } finally {
    await browser.close();
  }
}
