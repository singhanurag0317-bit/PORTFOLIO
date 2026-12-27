import { notes, publishedNotes } from "../src/content/notes.ts";
import { assignBed } from "../src/lib/assignment.ts";
import { messages, classify, syncThread } from "../src/lib/mail-samples.ts";
import { sampleEnquiry, simulateEnquiry } from "../src/lib/enquiry.ts";
import { matchCampus, reviewPair } from "../src/lib/devconnect.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { flagship, teaser, supportingProjects } from "../src/content/projects.ts";
import { profile } from "../src/content/profile.ts";
import { contributions, primaryCertificates, courses } from "../src/content/credentials.ts";

test("the four supporting projects stay out of the flagship slot", () => {
  const slugs = supportingProjects.map(project => project.slug);
  assert.deepEqual(slugs, ["devconnect", "mailpulse", "hostel-manager", "noctratech"]);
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
    assert.ok(project.engineering.length > 0 && project.engineering.length <= 90);
    assert.ok(project.availability && project.flow.length === 4 && project.testCommand);
    assert.ok(project.sources.length >= 2);
  }
});

test("Campus atlas distinguishes omitted factors, zero hours and capped hours", () => {
  const fit = hours => matchCampus(["React"], "Frontend", hours).score;
  assert.equal(fit(2), 60);
  assert.equal(fit(0), 55);
  assert.equal(fit(40), 65);
  assert.equal(fit(null).toFixed(1), "61.1");
  assert.equal(matchCampus([], "", null).score, null);
  assert.equal(matchCampus(["Node.js"], "", null).score, 0);
  assert.equal(matchCampus(["React", "CSS"], "Frontend", 4).score, 100);
});

test("one conditional approval wins in either order and only the owner can write", () => {
  for (const reverse of [true, false]) {
    const guarded = reviewPair(true, true, reverse);
    assert.equal(guarded.slots, 0);
    assert.equal(guarded.accepted, 1);
    assert.equal(guarded.results.find(r => r.accepted).name, reverse ? "Sam" : "Ira");
    assert.equal(reviewPair(false, true, reverse).accepted, 2);
    assert.equal(reviewPair(true, false, reverse).accepted, 0);
    assert.equal(reviewPair(true, false, reverse).slots, 1);
  }
});

test("the second bed write conflicts in either order only with uniqueness", () => {
  for (const reverse of [false, true]) {
    for (const strategy of ["Check first", "Disable submit", "Unique constraint"]) {
      const rows = assignBed(strategy, reverse);
      assert.equal(rows[0].student, reverse ? "Ravi" : "Mira");
      assert.deepEqual(rows.map(row => row.conflict), [false, strategy === "Unique constraint"]);
    }
  }
});

test("hiring order and default priority remain independent", () => {
  assert.deepEqual(messages.map(m => classify(m, true).hint), ["Delivery failed", "Application received", "Interview"]);
  assert.deepEqual(messages.map(m => classify(m, true).score), [36, 36, 85]);
  assert.equal(classify(messages[0], false).hint, "Application received");
  assert.equal(classify(messages[0], false).score, 36);
});

test("thread retries deduplicate within an account", () => {
  const first = syncThread([], "a", "1");
  assert.deepEqual(syncThread(first, "a", "1"), first);
  assert.equal(syncThread(first, "b", "1").length, 2);
  assert.equal(syncThread(first, "a", "2").length, 2);
});

test("invalid input takes precedence over mail configuration and transport", () => {
  for (const field of Object.keys(sampleEnquiry)) {
    assert.equal(simulateEnquiry({...sampleEnquiry, [field]: " "}, "Missing setup").status, 400);
  }
  assert.equal(simulateEnquiry({...sampleEnquiry, email:"bad@"}, "Available").status, 400);
  assert.equal(simulateEnquiry(sampleEnquiry, "Missing setup").status, 503);
  assert.equal(simulateEnquiry(sampleEnquiry, "Mail rejected").status, 502);
  assert.equal(simulateEnquiry(sampleEnquiry, "Available").status, 200);
});

test("engineering notes cite real case studies and respect editorial review", () => {
  assert.deepEqual(notes, publishedNotes, "Keep unapproved drafts out of the release source");
  assert.equal(new Set(notes.map(note => note.slug)).size, notes.length);
  for (const note of notes) {
    const project = supportingProjects.find(p => p.slug === note.project);
    assert.ok(project && note.evidence.length);
    assert.ok(note.evidence.every(([, url]) => url.startsWith(project.repository + "/blob/")));
    if (note.status === "draft" || note.confirm) assert.ok(!publishedNotes.includes(note));
  }
});
