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
  // Dismissing the overlay must not activate the résumé link underneath.
  const phone = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
  await phone.goto("/", { waitUntil: "networkidle" });
  const resumeButton = await phone.locator(".action.secondary").boundingBox();
  await phone.locator(".menu").tap();
  await phone.locator("#navigation").waitFor({ state: "visible" });
  await phone.touchscreen.tap(resumeButton.x + 20, resumeButton.y + 20);
  await phone.locator("#navigation").waitFor({ state: "hidden" });
  assert.equal(phone.url(), new globalThis.URL("/", baseURL).href);
  await phone.close();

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
      const links = page.locator("#navigation");
      const work = links.getByRole("link", { name: "Work" });
      assert.ok((await work.boundingBox()).width >= (await links.boundingBox()).width - 2);
      await page.mouse.click(4, 320);
      await links.waitFor({ state: "hidden" });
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
  const resume = await page.locator(".nav-resume").getAttribute("href");
  assert.equal(await page.locator(".action.secondary").getAttribute("href"), resume);
  const legacy = await context.request.get("/documents/anurag-singh-resume.pdf");
  assert.equal(new globalThis.URL(legacy.url()).pathname, resume);
  assert.deepEqual(await legacy.body(), readFileSync("public" + resume));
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
  // Intercept every provider request so tests never send mail.
  const attempts = [];
  await page.route(/(formspree\.io\/f\/|\/api\/contact)/, route => {
    if (route.request().url().startsWith("https://formspree.io/")) {
      const data = route.request().postData();
      assert.match(data, /name="message"\r\n\r\nPortfolio enquiry test/);
      assert.match(data, /name="email"\r\n\r\nvisitor@example.com/);
      attempts.push({ email: "visitor@example.com" });
    } else {
      attempts.push(route.request().postDataJSON());
    }
    if (attempts.length === 1) return route.abort("failed");
    if (attempts.length === 2) return route.fulfill({ status: 400, body: "" });
    if (attempts.length === 3) return route.fulfill({ status: 429, body: "" });
    return route.fulfill({ json: { ok: attempts.length === 5, success: attempts.length === 5 } });
  });
  const contact = page.locator("#contact form");
  const send = contact.getByRole("button", { name: /Send message|Continue in Gmail/ });
  const message = contact.getByLabel("Message", { exact: true });
  await send.click();
  assert.equal(attempts.length, 0);
  await contact.getByLabel("Name").fill("Test visitor");
  assert.equal(await message.evaluate(field => field.maxLength), 3000);
  await message.fill("Portfolio enquiry test");
  await contact.getByLabel("Email").fill("visitor@example");
  await send.click();
  assert.equal(attempts.length, 0);
  await contact.getByLabel("Email").fill("visitor@example.com");
  await message.fill("   ");
  await send.click();
  await contact.getByText(/Please enter/).waitFor();
  await message.fill("Portfolio enquiry test");
  if ((await send.innerText()).includes("Gmail")) {
    await page.evaluate(() => { globalThis.open = url => { globalThis.draft = url; }; });
    await send.click();
    const draft = new globalThis.URL(await page.evaluate(() => globalThis.draft));
    assert.equal(draft.origin, "https://mail.google.com");
    assert.equal(draft.searchParams.get("to"), await contact.locator("xpath=..").locator(".email").innerText());
    assert.match(draft.searchParams.get("body"), /Portfolio enquiry test/);
    assert.equal(attempts.length, 0);
  } else {
    await send.click();
    await contact.getByText(/confirm delivery/).waitFor();
    await contact.getByRole("button", { name: /Open in email app/ }).waitFor();
    for (const pattern of [/Check your name/, /wait a moment/, /confirm delivery/]) {
      await send.click();
      await contact.getByText(pattern).waitFor();
    }
    assert.equal(await message.inputValue(), "Portfolio enquiry test");
    // Two submissions in the same task must produce just one request.
    await contact.evaluate(form => { form.requestSubmit(); form.requestSubmit(); });
    await contact.getByText(/Message sent/).waitFor();
    assert.equal(await message.inputValue(), "");
    assert.equal(attempts.length, 5);
    assert.equal(attempts[1].email, "visitor@example.com");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
