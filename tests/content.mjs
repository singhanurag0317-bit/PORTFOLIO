import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { flagship, teaser, supportingProjects } from "../src/content/projects.ts";
import { profile } from "../src/content/profile.ts";
import { contributions, primaryCertificates, courses } from "../src/content/credentials.ts";

test("the four supporting projects stay out of the flagship slot", () => {
  const slugs = supportingProjects.map(project => project.slug);
  assert.deepEqual(slugs, ["mailpulse", "hostel-manager", "devconnect", "noctratech"]);
  assert.ok(supportingProjects.every(project => project.placement === "supporting"));
  if (flagship.status === "ready") {
    assert.ok(!slugs.includes(flagship.project.slug));
    assert.ok(!supportingProjects.some(p => p.repository === flagship.project.repository));
  } else {
    assert.deepEqual(flagship, { status: "pending" });
  }
});

test("contributions link directly to distinct pull requests", () => {
  assert.equal(new Set(contributions.map(c => c.url)).size, 3);
  for (const {url} of contributions) assert.match(url, /^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/);
});

test("configured files exist in public", () => {
  const projects = flagship.status === "ready" ? [...supportingProjects, flagship.project] : supportingProjects;
  const files = [
    "/as.svg", ...(flagship.status === "pending" ? [teaser.image] : []), profile.portrait?.src,
    ...supportingProjects.map(project => project.cover),
    ...projects.flatMap(p => p.screenshots.map(image => image.src)),
  ];
  for (const file of files.filter(Boolean)) assert.ok(existsSync("public" + file), file);
});

test("each credential and the résumé has a distinct local PDF slot", () => {
  assert.equal(primaryCertificates.length, 2);
  assert.equal(courses.length, 4);
  const paths = [profile.resume, ...[...primaryCertificates, ...courses].map(c => c.pdf)];
  assert.equal(new Set(paths).size, 7);
  for (const path of paths) assert.match(path, /^\/documents\/[^/]+\.pdf$/);
});

test("all linked documents are PDFs", () => {
  for (const { pdf } of [...primaryCertificates, ...courses, { pdf: profile.resume }]) {
    assert.equal(readFileSync("public" + pdf).toString("ascii", 0, 5), "%PDF-", pdf);
  }
  assert.ok(!existsSync("public/documents/Anurag Singh - Master Resume.pdf"));
});

test("conceptual covers are separate from the application screenshots", () => {
  for (const { slug, cover, screenshots } of supportingProjects) {
    assert.equal(cover, "/images/covers/" + slug + ".png");
    assert.ok(screenshots.length >= 2 && screenshots.every(s => s.src.startsWith("/images/projects/")));
  }
});

test("every walkthrough cue has a genuine screenshot and both video formats", () => {
  for (const project of supportingProjects.filter(p => p.walkthrough)) {
    const path = "public/walkthroughs/" + project.slug;
    for (const suffix of [".mp4", ".webm"]) assert.ok(existsSync(path + suffix));
    const cues = readFileSync(path + ".vtt", "utf8").trim().split("\n\n").slice(1);
    assert.ok(cues.length > 0);
    cues.forEach((cue, i) => {
      assert.ok(cue.includes("-->") && existsSync(path + "/" + i + ".png"));
    });
  }
});

test("gallery metadata uses project technologies and every case study cites source", () => {
  for (const project of supportingProjects) {
    assert.ok(project.highlights.length >= 2 && project.highlights.length <= 3);
    assert.ok(project.highlights.every(item => project.stack.includes(item)));
    assert.ok(project.availability && project.flow.length === 4 && project.testCommand);
    assert.ok(project.sources.length >= 2);
  }
});
