// Decodes hero video/poster from base64 text assets into public/ before the Vite build.
// The GitHub connector used for this preview branch only pushes UTF-8 text, so the
// binary hero assets are stored as .b64 and materialised here at build time.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jobs = [
  ["assets/hero/hero-loop.mp4.b64", "public/hero-loop.mp4"],
  ["assets/hero/hero-poster.jpg.b64", "public/hero-poster.jpg"],
];
for (const [from, to] of jobs) {
  const b64 = readFileSync(join(root, from), "utf8");
  const buf = Buffer.from(b64, "base64");
  mkdirSync(join(root, dirname(to)), { recursive: true });
  writeFileSync(join(root, to), buf);
  console.log(`decoded ${from} -> ${to} (${buf.length} bytes)`);
}
