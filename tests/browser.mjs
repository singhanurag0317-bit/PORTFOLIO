/* global document, innerWidth */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { env } from "node:process";
import { chromium } from "playwright";
import { supportingProjects } from "../src/content/projects.ts";

const baseURL = env.BASE_URL || "http://localhost:3000";
const browser = await chromium.launch({ executablePath: env.CHROMIUM_PATH });
try {
  const context = await browser.newContext({ baseURL, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  async function images() {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, image => {
        image.loading = "eager";
        return image.decode();
      }));
    });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/", { waitUntil: "networkidle" });
    await images();
    const menu = page.locator(".menu");
    await page.keyboard.press("Tab");
    assert.ok(await page.locator(".skip-link:focus-visible").count());
    if (width < 741) {
      await menu.click();
      await menu.press("Escape");
      assert.equal(await menu.getAttribute("aria-expanded"), "false");
    }
    for (const anchor of ["about", "contact", "work"]) {
      if (width < 741) await menu.click();
      await page.locator(`nav a[href="#${anchor}"]`).click();
      await page.waitForURL("**/#" + anchor);
      if (width < 741) assert.equal(await menu.getAttribute("aria-expanded"), "false");
    }
    const cards = page.locator(".work-grid a");
    assert.equal(await cards.count(), 4);
    if (width > 740) assert.ok((await cards.first().boundingBox()).y < 850);
    for (const [i, project] of supportingProjects.entries()) {
      await cards.nth(i).press("Enter");
      await page.waitForURL("**/work/" + project.slug);
      await images();
      assert.equal(await page.locator("h1").textContent(), project.title);
      assert.equal(await page.locator(".case-image").count(), 2);
      if (project.walkthrough) {
        const viewer = page.locator("#walkthrough");
        await viewer.getByRole("button", { name: "Next" }).click();
        assert.match(await viewer.getByRole("status").innerText(), /^Step 2 of/);
        await viewer.getByRole("button", { name: "Previous" }).click();
        assert.match(await viewer.getByRole("status").innerText(), /^Step 1 of/);
      }
      await page.locator("footer a").last().click();
      await page.waitForURL("**/work/" + supportingProjects[(i + 1) % 4].slug);
      await page.locator("header a").last().click();
      await page.waitForURL("**/#work");
    }
  }
  const files = await page.locator('a[href$=".pdf"]').evaluateAll(links => links.map(a => a.pathname));
  assert.equal(files.length, 8);
  assert.equal(new Set(files).size, 7);
  for (const path of new Set(files)) {
    const response = await context.request.get(path);
    assert.equal(response.status(), 200);
    assert.equal(response.headers()["content-type"], "application/pdf");
    assert.equal(response.headers()["x-robots-tag"], "noindex");
    assert.deepEqual(await response.body(), readFileSync("public" + decodeURIComponent(path)));
  }
  for (const path of ["/missing", "/work/missing"]) assert.equal((await context.request.get(path)).status(), 404);
  for (const [file, target] of Object.entries({ index:"", about:"#about", projects:"#work", certificates:"#cert-title", skills:"#skills-title", contact:"#contact" })) {
    const response = await context.request.get("/" + file + ".html", { maxRedirects: 0 });
    assert.equal(response.status(), 308);
    assert.equal(response.headers().location, "/" + target);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
