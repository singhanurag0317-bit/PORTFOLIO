import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename, extname } from "node:path";
import sharp from "sharp";
import { profile } from "../src/content/profile.ts";
import { supportingProjects, teaser } from "../src/content/projects.ts";

// Prepare only the home page artwork. Keep the originals for fallback and replacement.
const files = [profile.portrait?.src, teaser.image, ...supportingProjects.map(p => p.cover)];
const sets = {};
await mkdir("public/optimized", { recursive: true });
for (const src of files.filter(Boolean)) {
  const input = sharp("public" + src);
  const { width } = await input.metadata();
  const portrait = src === profile.portrait?.src;
  const max = Math.min(width, portrait ? 1080 : 1600);
  const candidates = [];
  const widths = [384, 640, 768, 960, 1280].filter(w => w < max);
  for (const w of [...widths, max]) {
    const data = await input.clone().resize(w).avif({ quality: portrait ? 52 : 46, effort: 4 }).toBuffer();
    const hash = createHash("sha256").update(data).digest("hex").slice(0,12);
    const path = '/optimized/' + basename(src, extname(src)) + '-' + hash + '.avif';
    await writeFile('public' + path, data);
    candidates.push(path + ' ' + w + 'w');
  }
  sets[src] = candidates.join(', ');
}
await writeFile("public/optimized/images.json", JSON.stringify(sets));
