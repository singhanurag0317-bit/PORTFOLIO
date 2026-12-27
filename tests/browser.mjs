/* global document, innerWidth, window */
import { notes, publishedNotes } from "../src/content/notes.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { env } from "node:process";
import { chromium } from "playwright";
import { supportingProjects } from "../src/content/projects.ts";
import { profile } from "../src/content/profile.ts";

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
  assert.equal(await phone.locator(".product-preview").count(), 0);
  for (const item of await phone.locator(".work-grid .work-item").all()) {
    const button = item.locator(".preview-toggle");
    const cover = item.locator(".work-cover");
    const start = await cover.boundingBox();
    assert.ok((await button.boundingBox()).y >= start.y + start.height);
    await item.getByRole("button", { name: /^Preview / }).tap();
    await item.locator('[data-preview="true"]').waitFor();
    assert.equal(phone.url(), new globalThis.URL("/", baseURL).href);
    assert.equal((await cover.boundingBox()).height, start.height);
    await item.getByRole("button", { name: /^Cover / }).tap();
    await item.locator('[data-preview="false"]').waitFor();
  }
  await phone.locator(".menu").tap();
  await phone.getByRole("button", { name: "Open command palette", exact: true }).tap();
  await phone.locator("#navigation").waitFor({ state: "hidden" });
  await phone.getByRole("combobox", { name: "Search commands" }).fill("cert");
  await phone.getByRole("option").tap();
  await phone.locator("#cert-title:focus").waitFor();
  await phone.close();

  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const quick = await context.newPage();
  quick.on("pageerror", error => errors.push(error.message));
  quick.setDefaultTimeout(8000);
  await quick.goto("/", { waitUntil: "networkidle" });
  await quick.getByRole("button", { name: /Open command palette (Ctrl|⌘) K/ }).waitFor();
  const palette = quick.getByRole("dialog", { name: "Command palette" });
  const field = palette.getByRole("combobox", { name: "Search commands" });
  const options = palette.getByRole("option");
  const draft = quick.locator("textarea");
  await draft.fill("Unsent draft");
  await quick.keyboard.press("Meta+k");
  await palette.locator("input:focus").waitFor();
  await field.press("Shift+Tab");
  await palette.locator(".quick-close:focus").waitFor();
  await quick.keyboard.press("Tab");
  await palette.locator("input:focus").waitFor();
  await field.press("ArrowUp");
  assert.equal(await options.last().getAttribute("aria-selected"), "true");
  await field.press("ArrowDown");
  assert.equal(await options.first().getAttribute("aria-selected"), "true");
  await field.fill("resume");
  assert.match(await options.innerText(), /View résumé/);
  await field.fill("nonexistent-command");
  await field.press("Enter");
  await palette.getByText(/No matches/).waitFor();
  assert.equal(await field.getAttribute("aria-activedescendant"), null);
  await field.press("Escape");
  await quick.locator("textarea:focus").waitFor();
  assert.equal(await draft.inputValue(), "Unsent draft");

  async function command(query) {
    await quick.keyboard.press("Control+k");
    await field.fill(query);
    assert.equal(await options.count(), 1, query);
    await field.press("Enter");
  }
  await quick.evaluate(() => {
    Object.defineProperty(window.navigator, "clipboard", {
      configurable: true, value: { writeText: async text => { window.copied = text; } },
    });
  });
  await command("copy");
  await palette.getByText("Email copied").waitFor();
  assert.equal(await quick.evaluate(() => window.copied), profile.email);
  await quick.evaluate(() => { Object.defineProperty(window.navigator, "clipboard", { value: undefined }); });
  await field.press("Enter");
  await palette.getByText(profile.email).waitFor();
  await quick.keyboard.press("Control+k");
  await palette.waitFor({ state: "hidden" });
  await command("eng dev");
  await quick.waitForURL("**/work/devconnect#engineering");
  await quick.locator('#Engineering-tab[aria-selected="true"]:focus').waitFor();
  await command("product dev");
  await quick.locator('#Product-tab[aria-selected="true"]:focus').waitFor();
  await command("contact");
  await quick.locator("#contact:focus").waitFor();
  await command("home");
  await quick.locator("#content:focus").waitFor();
  await quick.close();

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
  // A previously saved light preference must not override the charcoal palette.
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => window.localStorage.setItem("portfolio-theme", "light"));
  async function assertDark() {
    assert.equal(await page.locator(".theme-switch").count(), 0);
    assert.equal(await page.locator("html").evaluate(el => el.ownerDocument.defaultView.getComputedStyle(el).colorScheme), "dark");
  }

  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/", { waitUntil: "networkidle" });
    await images();
    await assertDark();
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
      await page.locator(`nav a[href="#${anchor}"][aria-current="location"]`).waitFor({ state: "attached" });
      const header = await page.locator("header").boundingBox();
      assert.equal(header.y, 0);
      assert.ok((await page.locator("#" + anchor).boundingBox()).y >= header.height - 1);
      if (width < 741) assert.equal(await menu.getAttribute("aria-expanded"), "false");
    }
    const cards = page.locator(".work-grid a");
    assert.equal(await cards.count(), 4);
    if (width > 740) assert.ok((await cards.first().boundingBox()).y < 850);
    for (const [i, project] of supportingProjects.entries()) {
      await cards.nth(i).press("Enter");
      await page.waitForURL("**/work/" + project.slug);
      await images();
      await assertDark();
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
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  const firstCard = page.locator(".work-grid .work-item").first();
  await firstCard.locator("a").hover();
  await firstCard.locator('[data-preview="true"]').waitFor();
  await page.mouse.move(1, 1);
  await firstCard.locator('[data-preview="false"]').waitFor();
  await page.locator(".work-link").first().press("Tab");
  await firstCard.locator('[data-preview="true"]').waitFor();
  await page.keyboard.press("Escape");
  await firstCard.locator('[data-preview="false"]').waitFor();
  const lastLink = page.locator(".work-grid a").last();
  await lastLink.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const originalY = await page.evaluate(() => window.scrollY);
  await lastLink.click();
  await page.waitForURL("**/work/noctratech");
  await page.getByRole("heading", { name: "NoctraTech", level: 1 }).waitFor();
  await page.goBack();
  await lastLink.waitFor();
  await page.waitForFunction(y => Math.abs(window.scrollY - y) <= 1, originalY);
  await page.goto("/work/devconnect", { waitUntil: "networkidle" });
  const tabs = page.getByRole("tab");
  assert.equal(await tabs.first().getAttribute("aria-selected"), "true");
  await tabs.first().press("ArrowRight");
  await page.waitForURL("**/devconnect#engineering");
  await page.reload();
  const output = page.locator(".breakdown output");
  await output.waitFor();
  assert.match(await output.innerText(), /^60%/);
  await page.getByLabel("Hours per week").selectOption("0");
  assert.match(await output.innerText(), /^55%/);
  await page.getByLabel("Hours per week").selectOption("");
  assert.match(await output.innerText(), /^61.1%/);
  const press = name => page.getByRole("button", { name, exact: true }).click();
  await press("Reset preferences");
  await press("CSS");
  assert.match(await output.innerText(), /^95%/);
  await press("Matching");
  assert.match(await page.locator(".stage").textContent(), /sorts teams/);
  await press("Run approvals");
  const trace = page.locator(".trace");
  assert.match(await trace.innerText(), /Ira Accepted · 303/);
  await press("Replay in reverse order");
  assert.match(await trace.innerText(), /Ira Still pending · 409/);
  await press("Separate read and write");
  await press("Run approvals");
  assert.match(await trace.innerText(), /2 accepted/);
  await press("Reset");
  await page.getByRole("checkbox").uncheck();
  await press("Run approvals");
  assert.match(await trace.innerText(), /0 accepted · 1 open/);
  await tabs.last().press("ArrowLeft");
  await page.locator(".case-image").first().waitFor();
  await page.goBack();
  await output.waitFor();
  async function openLab(slug) {
    await page.goto("/work/" + slug, { waitUntil: "networkidle" });
    await tabs.first().press("End");
    await page.waitForURL("**/" + slug + "#engineering");
    await page.locator(".lab").waitFor();
  }
  await openLab("hostel-manager");
  await press("102 · Bed 2");
  await press("Run assignments");
  assert.match(await trace.innerText(), /409 conflict/);
  await press("Ravi");
  assert.match(await trace.innerText(), /Unassigned/);
  assert.equal(await page.locator(".lab-actions").count(), 0);
  await press("Administrator");
  await press("Replay in reverse order");
  await press("Ravi");
  assert.match(await trace.innerText(), /102 · Bed 2/);
  await press("Administrator");
  await press("Check first");
  await press("Run assignments");
  assert.match(await trace.innerText(), /Hypothetical/);
  await press("Reset");
  await openLab("mailpulse");
  assert.equal(await page.locator(".lab-grid h3").innerText(), "Delivery failed");
  await press("Receipt first");
  assert.equal(await page.locator(".lab-grid h3").innerText(), "Application received");
  await press("Sync sample");
  await press("Replay sync");
  assert.match(await page.locator(".lab").innerText(), /Updated existing thread · Stored threads 1/);
  await press("Interview");
  assert.match(await output.innerText(), /^85/);
  await press("Reset");
  await openLab("noctratech");
  const writes = [];
  await page.route("**/*", route => {
    if (route.request().method() === "GET") return route.continue();
    writes.push(route.request().method());
    return route.abort();
  });
  for (const [condition, status] of [["Available", 200], ["Mail rejected", 502], ["Missing setup", 503], ["Try invalid email", 400]]) {
    await press(condition);
    await press("Run check");
    assert.equal(await page.locator(".lab h3").innerText(), "HTTP " + status);
  }
  await press("Replay check");
  await press("Reset");
  assert.deepEqual(writes, []);
  await page.unroute("**/*");
  await page.goto("/", { waitUntil: "networkidle" });
  const details = page.locator(".bio details");
  assert.equal(await details.count(), 4);
  for (const summary of await details.locator("summary").all()) {
    await summary.press("Enter");
    assert.equal(await summary.evaluate(el => el.parentElement.open), true);
    await summary.press("Space");
    assert.equal(await summary.evaluate(el => el.parentElement.open), false);
  }
  await page.locator(".certificates summary").click();
  assert.equal(await page.locator('.certificates a[href$=".pdf"]:visible').count(), 6);
  assert.equal(await page.locator(".current-list dt").count(), 4);
  assert.equal(await page.locator(".contributions a").count(), 3);
  const privatePaths = notes.filter(n => !publishedNotes.includes(n)).map(n => "/notes/" + n.slug);
  if (!publishedNotes.length) privatePaths.push("/notes");
  const sitemap = await (await context.request.get("/sitemap.xml")).text();
  // Production-like builds must agree on the canonical, social URL and sitemap.
  // A preview without a configured public origin should not be indexed.
  const canonical = await page.evaluate(() => document.querySelector('link[rel="canonical"]')?.href);
  if (canonical) {
    const metadataPage = await context.newPage();
    const titles = new Set();
    const descriptions = new Set();
    for (const path of ["/", ...supportingProjects.map(project => "/work/" + project.slug)]) {
      await metadataPage.goto(path);
      const expected = new globalThis.URL(path, canonical).href;
      const social = property => metadataPage.locator(`meta[property="og:${property}"]`).getAttribute("content");
      const title = await metadataPage.title();
      const description = await metadataPage.locator('meta[name="description"]').getAttribute("content");
      assert.ok(title && description && !titles.has(title) && !descriptions.has(description));
      titles.add(title);
      descriptions.add(description);
      assert.equal(await metadataPage.locator("h1").count(), 1);
      assert.equal(await metadataPage.locator('link[rel="canonical"]').evaluate(el => el.href), expected);
      assert.equal(new globalThis.URL(await social("url")).href, expected);
      assert.equal(await social("title"), title);
      assert.equal(await social("description"), description);
      assert.ok(sitemap.includes("<loc>" + expected + "</loc>"));
    }
    await metadataPage.close();
  } else {
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    assert.ok(!sitemap.includes("<loc>"));
  }
  for (const path of privatePaths) {
    assert.equal((await context.request.get(path)).status(), 404, path);
    assert.equal(sitemap.includes(path + "<"), false);
    assert.equal(await page.locator('a[href="' + path + '"]').count(), 0);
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
