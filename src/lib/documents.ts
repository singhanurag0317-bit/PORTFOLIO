import { existsSync } from "node:fs";
import type { Pdf } from "@/content/profile";

// Only approved documents belong in public. Static pages resolve these at build time.
export function availablePdf(path: Pdf) {
  return existsSync("public" + path) ? path : null;
}
